import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimeAtlas } from "../anime-atlas";
import { events, works } from "../chronicle-data";
import { places, pilgrimageRoutes } from "../place-data";
import {
  addTripStop,
  clearTrip,
  exportPassportJson,
  importPassportState,
  moveTripStop,
  parseAndValidatePassportJson,
  PASSPORT_STORAGE_KEY,
  readPassportSnapshot,
  resetPassport,
  setPlaceMark,
  setTripName,
  setTripStops,
  setWorkMark,
  togglePlaceMark,
  toggleWorkMark,
} from "../passport-store";
import {
  buildGoogleMapsTripUrl,
  buildTripGpx,
  buildTripKml,
  computeTripStats,
  formatTripDuration,
  optimizeTripOrder,
} from "../trip-export";
import { buildAtlasShareUrl, parseAtlasUrl } from "../url-state";
import {
  computeCrossPlatformMetrics,
  computeDecadeTrends,
  computePrefectureStats,
  computeWorkPassportStats,
  filterAndSortCatalogWorks,
  getOnThisDayWorks,
  getPlacePrefectureIndex,
} from "../chronicle-insights";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: () => ({
        matches: false,
        media: "",
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
  }
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => null,
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

beforeEach(() => {
  window.localStorage.removeItem("anime-atlas-locale");
  window.localStorage.removeItem(PASSPORT_STORAGE_KEY);
  resetPassport();
  window.history.replaceState(null, "", "http://localhost:3000/");
});

describe("Optimization #1: URL Deep Linking & Share State", () => {
  it("builds and parses unified /anime/{lang} deep links for work, place, route, story, creator, catalog, and shared trips", () => {
    const placeUrl = buildAtlasShareUrl(
      "https://geohu.com/anime",
      { mode: "pilgrimage", place: "uji-bridge" },
      "ja",
    );
    expect(placeUrl).toContain("https://geohu.com/anime/ja?");
    expect(placeUrl).not.toContain("lang=");
    expect(placeUrl).toContain("mode=pilgrimage");
    expect(placeUrl).toContain("place=uji-bridge");
    expect(parseAtlasUrl(new URL(placeUrl).search)).toEqual({
      mode: "pilgrimage",
      place: "uji-bridge",
    });

    const routeUrl = buildAtlasShareUrl(
      "https://geohu.com/anime/zh?work=old",
      { route: "uji", place: "kumiko-bench" },
      "en",
    );
    expect(routeUrl).toContain("https://geohu.com/anime/en?");
    expect(routeUrl).not.toContain("work=old");
    expect(routeUrl).not.toContain("lang=");
    expect(parseAtlasUrl(new URL(routeUrl).search)).toEqual({
      mode: "pilgrimage",
      route: "uji",
      place: "kumiko-bench",
    });

    const tripUrl = buildAtlasShareUrl(
      "https://geohu.com/anime",
      { trip: ["keihan-uji", "uji-bridge", "asagiri"], tripName: "Uji Day" },
      "zh",
    );
    expect(parseAtlasUrl(new URL(tripUrl).search)).toEqual({
      mode: "pilgrimage",
      trip: ["keihan-uji", "uji-bridge", "asagiri"],
      tripName: "Uji Day",
    });

    const storyUrl = buildAtlasShareUrl(
      "https://geohu.com/anime",
      { story: "1995-new-wave", ch: 2 },
      "zh",
    );
    expect(parseAtlasUrl(new URL(storyUrl).search)).toEqual({
      story: "1995-new-wave",
      ch: 2,
    });
  });

  it("hydrates UI directly from URL deep link (?mode=pilgrimage&route=uji)", async () => {
    window.history.replaceState(null, "", "http://localhost:3000/?mode=pilgrimage&route=uji");
    render(<AnimeAtlas />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("button", { name: "地图 · 圣地巡礼" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("宇治川路线 · 4 站")).toBeInTheDocument();
  });
});

describe("City walk planning and navigation (P0 / P1 / P2)", () => {
  it("opens Discover, switches works/plans, toggles optional Daikichiyama climb, previews scene match, and starts on map", async () => {
    render(<AnimeAtlas />);
    const nav = screen.getByRole("navigation", { name: "主导航" });
    fireEvent.click(within(nav).getByText("发现"));
    fireEvent.click(within(nav).getByRole("button", { name: /按作品安排行程/ }));
    const preview = within(screen.getByRole("dialog", { name: "跟着作品去巡礼" }));

    // Default Rascal Does Not Dream plan: Fujisawa short + Enoshima independent half-day
    expect(preview.getByText("七里滨启程 · 藤泽日常短线")).toBeInTheDocument();
    expect(preview.getByText("公共交通＋步行")).toBeInTheDocument();
    fireEvent.click(preview.getByRole("button", { name: /江之岛半日/ }));
    expect(preview.getByText("七里滨到江之岛 · 独立半日深游")).toBeInTheDocument();

    // Switch to Sound! Euphonium: flat riverside short, Keihan line, and suburban drive
    fireEvent.change(preview.getByRole("combobox"), { target: { value: "euphonium" } });
    expect(preview.getByText("宇治川沿岸轻松巡礼（大吉山可选）")).toBeInTheDocument();
    expect(preview.getByRole("button", { name: /京阪沿线/ })).toBeInTheDocument();
    expect(preview.getByRole("button", { name: /市郊自驾/ })).toBeInTheDocument();

    // Toggle optional Daikichiyama Observatory climb on and watch stops grow from 4 to 5
    const optCheckbox = preview.getByRole("checkbox");
    expect(optCheckbox).not.toBeChecked();
    fireEvent.click(optCheckbox);
    expect(optCheckbox).toBeChecked();
    expect(preview.getByText(/5 站/)).toBeInTheDocument();

    // Flip preview card to P1 Scene Match mode
    fireEvent.click(preview.getByRole("button", { name: "场景对照" }));
    expect(preview.getByText(/京阪宇治站前圆弧天窗/)).toBeInTheDocument();

    // Switch to Keihan Uji Line plan, select Kumiko's bench, and start from there
    fireEvent.click(preview.getByRole("button", { name: /京阪沿线/ }));
    expect(preview.getByText(/京阪黄檗站 · 中路面包店/)).toBeInTheDocument();
    fireEvent.click(preview.getByRole("button", { name: /久美子长椅/ }));
    fireEvent.click(preview.getByRole("button", { name: "从此站开始" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "久美子长椅" })).toBeVisible();
    expect(screen.getByRole("link", { name: /导航下一站/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/destination=34\.890208,135\.80941&travelmode=walking/),
    );
    fireEvent.click(screen.getByRole("button", { name: "下一站" }));
    expect(await screen.findByRole("heading", { name: "朝雾桥" })).toBeInTheDocument();
    // Next stop after Asagiri Bridge on the Keihan line is Obaku (Nakaji Bakery) via rail
    expect(screen.getByRole("link", { name: /导航下一站/ })).toHaveAttribute(
      "href",
      expect.stringContaining("travelmode=transit"),
    );
    await waitFor(() => expect(window.location.search).toContain("place=asagiri"));
    expect(window.location.search).toContain("route=uji-keihan-line-halfday");
  });

  it("supports legacy ?route=kamakura-180 links, switches from rail to walking, and preserves existing trip", async () => {
    setTripStops(["keihan-uji", "shichirigahama-coast"], "既有行程");
    window.history.replaceState(null, "", "/anime?route=kamakura-180&place=shichirigahama-coast");
    render(<AnimeAtlas />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("heading", { name: "七里滨海岸与七里滨站" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /导航下一站/ })).toHaveAttribute(
      "href",
      expect.stringContaining("travelmode=transit"),
    );
    expect(readPassportSnapshot().trip).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "下一站" }));
    expect(screen.getByRole("link", { name: /导航下一站/ })).toHaveAttribute(
      "href",
      expect.stringContaining("travelmode=walking"),
    );
    fireEvent.click(screen.getByRole("button", { name: "追加到我的行程" }));
    expect(readPassportSnapshot().trip).toEqual([
      "keihan-uji",
      "shichirigahama-coast",
      "enoden-enoshima-station",
      "enoshima-benten-bridge",
      "enoshima-benzaiten-nakamise",
    ]);
    expect(readPassportSnapshot().tripName).toBe("既有行程");
  });

  it("supports suburban drive+walk navigation with driving travelmode and progressive P2 field intel", async () => {
    window.history.replaceState(null, "", "/anime?route=uji-suburbs-drive&place=uji-taiyogaoka");
    render(<AnimeAtlas />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("heading", { name: /太阳之丘/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /导航下一站/ })).toHaveAttribute(
      "href",
      expect.stringContaining("travelmode=driving"),
    );
    // Progressive P2 panel renders collapsed by default and opens on click
    const intelToggle = screen.getByText("巡礼实用情报");
    expect(intelToggle).toBeInTheDocument();
    fireEvent.click(intelToggle);
    expect(screen.getByText(/水上乐园（Family Pool）仅夏季营业/)).toBeInTheDocument();
  });

  it("opens a work-specific plan from a dossier and keeps it open after closing the preview", async () => {
    window.history.replaceState(null, "", "/anime?work=yourname");
    render(<AnimeAtlas />);
    // Flush the URL hydration microtask before querying the work drawer. Searching
    // every map marker while it opens can exhaust the async query timeout on CI.
    await act(async () => {
      await Promise.resolve();
    });
    const dossier = screen.getByRole("dialog");
    const plan = within(dossier).getByRole("button", { name: /查看本作巡礼路线/ });
    fireEvent.click(plan);
    const dialog = screen.getByRole("dialog", { name: "跟着作品去巡礼" });
    expect(within(dialog).getByRole("combobox")).toHaveValue("yourname");
    fireEvent.click(within(dialog).getByRole("button", { name: "关闭路线预览" }));
    expect(dossier).toHaveAttribute("open");
    expect(plan).toBeVisible();
  });

  it("finds a walk by a local place name and supports all three sheet sizes", () => {
    const { container } = render(<AnimeAtlas />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "四谷" } });
    fireEvent.click(screen.getByRole("button", { name: /东京 · 四谷的黄昏/ }));
    fireEvent.click(screen.getByRole("button", { name: "在地图上开始巡礼" }));
    const spread = container.querySelector("[data-sheet]");
    expect(spread).toHaveAttribute("data-sheet", "peek");
    fireEvent.click(screen.getByRole("button", { name: /信浓町站前天桥.*详情/ }));
    expect(spread).toHaveAttribute("data-sheet", "half");
    fireEvent.click(screen.getByRole("button", { name: "展开全部" }));
    expect(spread).toHaveAttribute("data-sheet", "full");
    fireEvent.click(screen.getByRole("button", { name: "收起" }));
    expect(spread).toHaveAttribute("data-sheet", "peek");
  });
});

describe("Optimization #2: Personal Pilgrimage Passport & 47-Prefecture Conquest", () => {
  it("maps every curated place to one of the 47 prefectures and persists passport stamps & JSON backup", () => {
    for (const p of places) {
      const idx = getPlacePrefectureIndex(p);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(47);
    }

    const secondWorkId = works.find((w) => w.id !== "atom")!.id;
    togglePlaceMark("uji-bridge", "visited");
    togglePlaceMark("keihan-uji", "want");
    toggleWorkMark("atom", "watched");
    setWorkMark(secondWorkId, "plan");
    addTripStop("keihan-uji");
    addTripStop("uji-bridge");
    setTripName("京阪宇治巡礼");

    const snap = readPassportSnapshot();
    expect(snap.places["uji-bridge"]).toBe("visited");
    expect(snap.places["keihan-uji"]).toBe("want");
    expect(snap.works["atom"]).toBe("watched");
    expect(snap.trip).toEqual(["keihan-uji", "uji-bridge"]);
    expect(snap.tripName).toBe("京阪宇治巡礼");

    // 47-prefecture summary
    const prefStats = computePrefectureStats(places, snap.places, snap.trip);
    expect(prefStats.totalPrefectures).toBe(47);
    expect(prefStats.visitedPrefectures).toBe(1);
    expect(prefStats.visitedPlaces).toBe(1);
    expect(prefStats.wantPlaces).toBe(1);

    // Watch archive summary
    const earliestYear = new Map<string, number>();
    for (const ev of events) {
      if (!earliestYear.has(ev.work) || ev.year < (earliestYear.get(ev.work) ?? 9999)) {
        earliestYear.set(ev.work, ev.year);
      }
    }
    const workStats = computeWorkPassportStats(works, earliestYear, snap.works);
    expect(workStats.watchedCount).toBe(1);
    expect(workStats.planCount).toBe(1);

    // JSON export & validated merge/replace import
    const exported = exportPassportJson(snap);
    const validPlaceIds = new Set(places.map((p) => p.id));
    const parsed = parseAndValidatePassportJson(exported, validPlaceIds);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.stats.places).toBe(2);
      expect(parsed.stats.works).toBe(2);
      expect(parsed.stats.trip).toBe(2);
    }

    // Invalid JSON / schema rejected safely
    expect(parseAndValidatePassportJson("{bad json").ok).toBe(false);
    expect(parseAndValidatePassportJson('{"foo":"bar"}').ok).toBe(false);

    // Merge preserves visited over incoming want
    resetPassport();
    setPlaceMark("uji-bridge", "visited");
    importPassportState(
      {
        v: 1,
        places: { "uji-bridge": "want", asagiri: "want" },
        works: { atom: "watched" },
        trip: ["asagiri"],
      },
      "merge",
    );
    const merged = readPassportSnapshot();
    expect(merged.places["uji-bridge"]).toBe("visited");
    expect(merged.places["asagiri"]).toBe("want");
    expect(merged.trip).toEqual(["asagiri"]);
  });

  it("supports stamping places/works and navigating Passport modal tabs in the UI", () => {
    render(<AnimeAtlas />);

    // Mark Astro Boy as watched from chronicle lead action
    const markWatchedBtn = screen.getByRole("button", { name: "标为已看" });
    fireEvent.click(markWatchedBtn);
    expect(screen.getByRole("button", { name: "已看" })).toHaveAttribute("aria-pressed", "true");

    // Open Passport modal
    fireEvent.click(screen.getByRole("button", { name: /巡礼护照与行程/ }));
    expect(screen.getByRole("heading", { name: "巡礼护照与行程规划" })).toBeInTheDocument();
    expect(screen.getByText("0 / 47")).toBeInTheDocument();

    // Switch to Watching Archive tab
    fireEvent.click(screen.getByRole("tab", { name: /观影印章簿/ }));
    const passportDialog = screen.getByRole("dialog", { name: "巡礼护照与行程规划" });
    expect(within(passportDialog).getByText("百年时代观影印章")).toBeInTheDocument();
    expect(within(passportDialog).getByText("铁臂阿童木")).toBeInTheDocument();

    // Switch to Custom Trip tab and clone Uji route
    fireEvent.click(screen.getByRole("tab", { name: /我的行程/ }));
    const cloneSelect = screen.getByRole("combobox", { name: "从精选路线导入" });
    fireEvent.change(cloneSelect, { target: { value: pilgrimageRoutes[0].id } });
    expect(screen.getByRole("button", { name: "导出 GPX" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /导出 KML/ })).toBeInTheDocument();

    // Preview cloned custom trip directly on main map
    fireEvent.click(screen.getByRole("button", { name: "在地图预览路线" }));
    expect(screen.getByRole("button", { name: "地图 · 圣地巡礼" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "编辑行程" })).toBeInTheDocument();
  });
});

describe("Optimization #3: Custom Trip Optimizer & GPX / KML Export", () => {
  it("optimizes crisscrossing Japan stops, calculates stats, and builds valid GPX, KML & Google Maps URLs", () => {
    const byId = new Map(places.map((p) => [p.id, p]));
    const pick = (predicate: (p: (typeof places)[number]) => boolean) =>
      places.find(predicate)!;

    // Deliberately zigzag order: Kyoto -> Hokkaido -> Tokyo -> Okinawa -> Osaka
    const kyoto = byId.get("uji-bridge")!;
    const hokkaido = pick((p) => p.regionEn.includes("Hokkaido"));
    const tokyo = pick((p) => p.regionEn.includes("Tokyo"));
    const okinawa = pick((p) => p.regionEn.includes("Okinawa"));
    const osaka = pick((p) => p.regionEn.includes("Osaka"));

    const zigzag = [kyoto, hokkaido, osaka, okinawa, tokyo];
    const beforeKm = computeTripStats(zigzag).totalKm;
    const optimized = optimizeTripOrder(zigzag);
    const afterStats = computeTripStats(optimized);
    expect(optimized[0].id).toBe(kyoto.id);
    expect(afterStats.totalKm).toBeLessThan(beforeKm);
    expect(afterStats.isIntercity).toBe(true);
    expect(formatTripDuration(afterStats.estimatedMinutes, "en")).toMatch(/d|h/);

    // Trip reorder & clear helpers
    setTripStops(zigzag.map((p) => p.id));
    moveTripStop(0, 1);
    expect(readPassportSnapshot().trip[0]).toBe(hokkaido.id);
    clearTrip();
    expect(readPassportSnapshot().trip).toEqual([]);

    // GPX 1.1 & KML 2.2 XML well-formed output with XML escaping
    const gpx = buildTripGpx(optimized, "Kyoto & Tokyo <Tour>", "en");
    expect(gpx).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(gpx).toContain("<gpx version=\"1.1\"");
    expect(gpx).toContain("Kyoto &amp; Tokyo &lt;Tour&gt;");
    expect(gpx).toContain("<wpt ");
    expect(gpx).toContain("<rtept ");

    const kml = buildTripKml(optimized, "京都&东京巡礼", "zh");
    expect(kml).toContain('xmlns="http://www.opengis.net/kml/2.2"');
    expect(kml).toContain("<Placemark>");
    expect(kml).toContain("<LineString>");
    expect(kml).toContain("京都&amp;东京巡礼");

    // Google Maps multi-waypoint URL & >11 truncation guard
    const mapsSmall = buildGoogleMapsTripUrl(optimized);
    expect(mapsSmall.truncated).toBe(false);
    expect(mapsSmall.url).toContain("https://www.google.com/maps/dir/");
    expect(mapsSmall.url).toContain("waypoints=");

    const mapsLarge = buildGoogleMapsTripUrl(places.slice(0, 14));
    expect(mapsLarge.truncated).toBe(true);
  });
});

describe("Optimization #5: On This Day, Century Trends & Cross-Platform Catalog Insights", () => {
  const earliestYear = new Map<string, number>();
  for (const ev of events) {
    if (!earliestYear.has(ev.work) || ev.year < (earliestYear.get(ev.work) ?? 9999)) {
      earliestYear.set(ev.work, ev.year);
    }
  }

  it("finds On This Day premieres, computes decade/genre trends, and filters cross-platform rankings", () => {
    // Dec 13 exact matches exist in core catalog
    const dec13 = getOnThisDayWorks(works, events, new Date(2026, 11, 13), 8);
    expect(dec13.month).toBe(12);
    expect(dec13.day).toBe(13);
    expect(dec13.isExact).toBe(true);
    expect(dec13.items.length).toBeGreaterThanOrEqual(3);

    // Century decade trends sum cleanly
    const allTrends = computeDecadeTrends(works, earliestYear);
    expect(allTrends).toHaveLength(12);
    expect(allTrends.reduce((sum, pt) => sum + pt.total, 0)).toBe(works.length);

    const mechaTrends = computeDecadeTrends(works, earliestYear, "Mecha");
    const totalMecha = mechaTrends.reduce((sum, pt) => sum + pt.total, 0);
    expect(totalMecha).toBeGreaterThan(150);
    expect(totalMecha).toBeLessThan(works.length);

    // Cross-platform metrics & presets
    const consensusList = filterAndSortCatalogWorks(
      works,
      earliestYear,
      {
        query: "",
        format: "",
        genre: "",
        season: "",
        sourceMat: "",
        decade: null,
        preset: "consensus",
        sort: "consensus",
      },
      {},
      () => 1,
      (v) => v.trim().toLowerCase(),
    );
    expect(consensusList.length).toBeGreaterThan(100);
    const firstMetrics = computeCrossPlatformMetrics(consensusList[0]);
    const secondMetrics = computeCrossPlatformMetrics(consensusList[1]);
    expect(firstMetrics.platformCount).toBeGreaterThanOrEqual(3);
    expect(firstMetrics.consensus!).toBeGreaterThanOrEqual(secondMetrics.consensus!);

    const eastList = filterAndSortCatalogWorks(
      works,
      earliestYear,
      {
        query: "",
        format: "",
        genre: "",
        season: "",
        sourceMat: "",
        decade: null,
        preset: "east_favorites",
        sort: "east_higher",
      },
      {},
      () => 1,
      (v) => v.trim().toLowerCase(),
    );
    expect(eastList.length).toBeGreaterThan(20);
    expect(computeCrossPlatformMetrics(eastList[0]).eastMinusWest!).toBeGreaterThanOrEqual(0.5);

    const westList = filterAndSortCatalogWorks(
      works,
      earliestYear,
      {
        query: "",
        format: "",
        genre: "",
        season: "",
        sourceMat: "",
        decade: null,
        preset: "west_favorites",
        sort: "west_higher",
      },
      {},
      () => 1,
      (v) => v.trim().toLowerCase(),
    );
    expect(westList.length).toBeGreaterThan(20);
    expect(computeCrossPlatformMetrics(westList[0]).eastMinusWest!).toBeLessThanOrEqual(-0.4);
  });

  it("renders On This Day banner and multi-dimensional Catalog filters with Century Trend chart", () => {
    render(<AnimeAtlas />);

    // On This Day strip renders in Chronicle mode
    expect(screen.getByText(/历史上的今天|近期首播纪念/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "作品馆" }));
    expect(screen.getByRole("region", { name: "作品馆" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "播放年表" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "筛选与排序" }));
    expect(screen.getByRole("button", { name: "多平台共识榜" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "东亚口碑偏高" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "海外口碑偏高" })).toBeInTheDocument();

    // Activate consensus preset + filter by Genre=Mecha & Season=FALL
    fireEvent.click(screen.getByRole("button", { name: "多平台共识榜" }));
    expect(screen.getByRole("button", { name: "多平台共识榜" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const genreSelect = screen.getByRole("combobox", { name: "按题材筛选" });
    fireEvent.change(genreSelect, { target: { value: "Mecha" } });
    expect(screen.getByText(/百年趋势 · 机甲/)).toBeInTheDocument();

    // Click 1990s decade bar in Century Trend chart
    const bar90s = screen.getByRole("button", { name: /^1990年代:/ });
    fireEvent.click(bar90s);
    expect(bar90s).toHaveAttribute("aria-pressed", "true");

    // Reset filters
    fireEvent.click(screen.getByRole("button", { name: "重置高级筛选" }));
    expect(genreSelect).toHaveValue("");
  });
});
