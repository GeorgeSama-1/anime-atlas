import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import sitemap from "../../sitemap";
import { AnimeAtlas } from "../anime-atlas";
import {
  ATLAS_LANG_KEY,
  normalizeAtlasLocale,
  persistDeepLinkLocaleIfUnset,
  readAtlasLocaleSnapshot,
  readPathAtlasLocale,
  writeAtlasLocale,
} from "../locale-sync";
import {
  buildAtlasShareUrl,
  buildLegacyLangRedirectPath,
  extractLocaleFromPathname,
  normalizeUrlLocale,
  parseAtlasSearchParams,
  resolveInitialModeFromUrl,
} from "../url-state";
import {
  DEFAULT_NEARBY_RADIUS_KM,
  findNearbyPlaces,
  formatNearbyDistance,
} from "../nearby-places";
import { places, pilgrimageRoutes } from "../place-data";
import { cityTrails, trailStops } from "../city-trails";
import {
  buildRouteExecutionPlan,
  buildRouteGoogleMapsAction,
} from "../route-planner";
import {
  buildWorkJsonLd,
  buildWorkLocalizedOverview,
  buildWorkSeoMetadata,
  getIndexableSeoWorkIds,
  getWorkSeoRecord,
} from "../work-seo";
import {
  ATLAS_YEARS,
  buildYearJsonLd,
  buildYearSeoMetadata,
  getAllYearStaticParams,
  getYearSeoRecord,
} from "../year-seo";
import {
  buildCityJsonLd,
  buildCitySeoMetadata,
  buildRouteJsonLd,
  buildRouteSeoMetadata,
  getAllCityStaticParams,
  getAllRouteStaticParams,
  getCitySeoRecord,
  getRouteSeoRecord,
} from "../route-city-seo";
import { litePlaces, liteWorks } from "../atlas-client-data";
import { works } from "../chronicle-data";
import { placePhotosById } from "../place-photos";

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
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

beforeEach(() => {
  window.localStorage.removeItem(ATLAS_LANG_KEY);
  window.history.replaceState(null, "", "http://localhost:3000/anime");
});

describe("Issues #6 & #7: Unified /anime/{lang} URLs & reliable deep-link language", () => {
  it("normalizes path/query locales and converts legacy ?lang= URLs into /anime/{lang} redirects", () => {
    expect(normalizeAtlasLocale("ja-JP")).toBe("ja");
    expect(normalizeUrlLocale("ja")).toBe("ja");
    expect(extractLocaleFromPathname("/anime/ja")).toBe("ja");
    expect(extractLocaleFromPathname("/anime/zh/years/1995")).toBe("zh");
    expect(extractLocaleFromPathname("/anime/en/routes/uji-riverside-short")).toBe("en");
    expect(extractLocaleFromPathname("/anime")).toBeUndefined();

    expect(
      buildLegacyLangRedirectPath(
        { lang: "ja", mode: "pilgrimage", route: "uji" },
        "ja",
      ),
    ).toBe("/anime/ja?mode=pilgrimage&route=uji");

    const shareUrl = buildAtlasShareUrl(
      "https://geohu.com/anime/zh?lang=zh",
      { mode: "pilgrimage", place: "uji-bridge" },
      "ja",
    );
    expect(shareUrl).toBe("https://geohu.com/anime/ja?mode=pilgrimage&place=uji-bridge");
    expect(shareUrl).not.toContain("lang=");

    const parsed = parseAtlasSearchParams({ lang: "ja", mode: "pilgrimage" });
    expect(parsed).toEqual({ mode: "pilgrimage" });
    expect(resolveInitialModeFromUrl(parsed)).toBe("pilgrimage");
  });

  it("reliably renders zh, ja, and en deep links even when localStorage has a different saved language", () => {
    const cases: Array<{
      locale: "zh" | "ja" | "en";
      stored: "zh" | "ja" | "en";
      pilgrimageBtn: string;
    }> = [
      { locale: "zh", stored: "en", pilgrimageBtn: "地图 · 圣地巡礼" },
      { locale: "ja", stored: "en", pilgrimageBtn: "地図 · 聖地巡礼" },
      { locale: "en", stored: "ja", pilgrimageBtn: "Map · Pilgrimage" },
    ];

    for (const c of cases) {
      window.localStorage.setItem(ATLAS_LANG_KEY, c.stored);
      window.history.replaceState(
        null,
        "",
        `http://localhost:3000/anime/${c.locale}?mode=pilgrimage`,
      );
      expect(readPathAtlasLocale()).toBe(c.locale);
      expect(readAtlasLocaleSnapshot()).toBe(c.locale);

      render(
        <AnimeAtlas
          initialLocale={c.locale}
          initialUrlState={{ mode: "pilgrimage" }}
        />,
      );
      expect(
        screen.getByRole("button", { name: c.pilgrimageBtn }),
      ).toHaveAttribute("aria-pressed", "true");
      // Existing saved preference is not clobbered by visiting another-language link
      expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe(c.stored);
      cleanup();
    }
  });

  it("persists first-visit deep-link language and rewrites path cleanly on writeAtlasLocale", () => {
    window.history.replaceState(null, "", "http://localhost:3000/anime/ja?mode=pilgrimage");
    render(
      <AnimeAtlas
        initialLocale="ja"
        initialUrlState={{ mode: "pilgrimage" }}
      />,
    );
    expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe("ja");

    persistDeepLinkLocaleIfUnset("en");
    expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe("ja");

    act(() => {
      writeAtlasLocale("zh");
    });
    expect(window.location.pathname).toBe("/anime/zh");
    expect(window.location.search).toBe("?mode=pilgrimage");
    expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe("zh");
  });
});

describe("Issue #1: Nearby pilgrimage sites within 3 km", () => {
  it("returns only places strictly within 3 km, excludes self, and sorts ascending", () => {
    const ujiBridge = places.find((p) => p.id === "uji-bridge")!;
    const nearby = findNearbyPlaces(ujiBridge, places, {
      radiusKm: DEFAULT_NEARBY_RADIUS_KM,
    });
    expect(nearby.length).toBeGreaterThanOrEqual(3);
    expect(nearby.every((item) => item.place.id !== ujiBridge.id)).toBe(true);
    expect(nearby.every((item) => item.km <= 3)).toBe(true);
    for (let i = 1; i < nearby.length; i++) {
      expect(nearby[i].km).toBeGreaterThanOrEqual(nearby[i - 1].km);
    }
    expect(formatNearbyDistance(0.35, "zh")).toBe("350 米");
    expect(formatNearbyDistance(0.35, "ja")).toBe("350m");
    expect(formatNearbyDistance(1.42, "en")).toBe("1.4 km");
  });

  it("returns empty array for remote locations with zero neighbors within 3 km", () => {
    const toya = places.find((p) => p.id === "toyako-hokkaido")!;
    expect(findNearbyPlaces(toya, places, { radiusKm: 3 })).toEqual([]);
  });
});

describe("Issue #2: Year SEO pages (1917–2026 trilingual, 330 static pages)", () => {
  it("generates exactly 330 trilingual year params and valid metadata with x-default", () => {
    expect(ATLAS_YEARS).toHaveLength(110);
    expect(ATLAS_YEARS[0]).toBe(1917);
    expect(ATLAS_YEARS[ATLAS_YEARS.length - 1]).toBe(2026);
    expect(getAllYearStaticParams()).toHaveLength(330);

    for (const year of [1917, 1963, 1995, 2026]) {
      const record = getYearSeoRecord(year);
      expect(record).not.toBeNull();
      const meta = buildYearSeoMetadata(record!, "ja");
      expect(meta.alternates?.languages).toMatchObject({
        "zh-Hans": expect.stringContaining(`/anime/zh/years/${year}`),
        ja: expect.stringContaining(`/anime/ja/years/${year}`),
        en: expect.stringContaining(`/anime/en/years/${year}`),
        "x-default": expect.stringContaining(`/anime/en/years/${year}`),
      });
      const jsonLd = buildYearJsonLd(record!, "en");
      expect(jsonLd["@context"]).toBe("https://schema.org");
    }
  });
});

describe("Issue #3: Route and City SEO pages (90 static pages)", () => {
  it("generates exactly 30 route params + 60 city params = 90 total with x-default hreflang", () => {
    const routeParams = getAllRouteStaticParams();
    const cityParams = getAllCityStaticParams();
    expect(routeParams).toHaveLength(30);
    expect(cityParams).toHaveLength(60);
    expect(routeParams.length + cityParams.length).toBe(90);

    const routeRecord = getRouteSeoRecord("uji-riverside-short");
    expect(routeRecord).not.toBeNull();
    expect(routeRecord!.stops.length).toBeGreaterThanOrEqual(4);
    const routeMeta = buildRouteSeoMetadata(routeRecord!, "ja");
    expect(routeMeta.alternates?.languages).toMatchObject({
      "zh-Hans": expect.stringContaining("/anime/zh/routes/uji-riverside-short"),
      ja: expect.stringContaining("/anime/ja/routes/uji-riverside-short"),
      en: expect.stringContaining("/anime/en/routes/uji-riverside-short"),
      "x-default": expect.stringContaining("/anime/en/routes/uji-riverside-short"),
    });
    expect(buildRouteJsonLd(routeRecord!, "en")["@context"]).toBe("https://schema.org");

    const firstCitySlug = cityParams[0].slug;
    const cityRecord = getCitySeoRecord(firstCitySlug);
    expect(cityRecord).not.toBeNull();
    expect(cityRecord!.places.length).toBeGreaterThanOrEqual(5);
    const cityMeta = buildCitySeoMetadata(cityRecord!, "zh");
    expect(cityMeta.alternates?.languages).toMatchObject({
      "zh-Hans": expect.stringContaining(`/anime/zh/cities/${firstCitySlug}`),
      ja: expect.stringContaining(`/anime/ja/cities/${firstCitySlug}`),
      en: expect.stringContaining(`/anime/en/cities/${firstCitySlug}`),
      "x-default": expect.stringContaining(`/anime/en/cities/${firstCitySlug}`),
    });
    expect(buildCityJsonLd(cityRecord!, "ja")["@context"]).toBe("https://schema.org");
  });
});

describe("Issue #5 & #6: Sitemap x-default hreflang and zero ?lang= URLs", () => {
  it("emits x-default on every sitemap entry and uses unified /anime/{lang} paths only", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(4 + 330 + 90 + 2700 * 3);

    for (const entry of entries) {
      expect(entry.url).not.toContain("?lang=");
      expect(entry.url).not.toContain("&lang=");
      const langs = entry.alternates?.languages;
      expect(langs).toBeDefined();
      expect(langs?.["x-default"]).toBeTruthy();
      expect(langs?.["zh-Hans"]).toBeTruthy();
      expect(langs?.ja).toBeTruthy();
      expect(langs?.en).toBeTruthy();
      for (const altUrl of Object.values(langs ?? {})) {
        expect(String(altUrl)).not.toContain("?lang=");
      }
    }

    const yearEntries = entries.filter((e) => /\/anime\/(zh|ja|en)\/years\/\d{4}$/.test(e.url));
    const routeEntries = entries.filter((e) => /\/anime\/(zh|ja|en)\/routes\/[^/]+$/.test(e.url));
    const cityEntries = entries.filter((e) => /\/anime\/(zh|ja|en)\/cities\/[^/]+$/.test(e.url));
    expect(yearEntries).toHaveLength(330);
    expect(routeEntries).toHaveLength(30);
    expect(cityEntries).toHaveLength(60);
  });
});

describe("Route execution planner & Google Maps navigation", () => {
  it("produces multi-stop Google Maps links, dining spots, and skip hints for walking & themed routes", () => {
    const ujiShort = cityTrails.find((t) => t.id === "uji-riverside-short")!;
    const stops = trailStops(ujiShort);
    const plan = buildRouteExecutionPlan(ujiShort, stops, "ja", ujiShort);
    expect(plan.durationLabel.length).toBeGreaterThan(0);
    expect(plan.walkDistanceLabel.length).toBeGreaterThan(0);
    expect(plan.googleMaps.multiStop).toBe(true);
    expect(plan.googleMaps.url).toContain("https://www.google.com/maps/dir/");
    expect(plan.skipSuggestions.length).toBeGreaterThanOrEqual(1);
    expect(plan.diningSpots.length).toBeGreaterThanOrEqual(1);

    const transitRoute = pilgrimageRoutes.find((r) => r.id === "hokkaido-north")!;
    const transitStops = transitRoute.stops.flatMap((id) => places.find((p) => p.id === id) ?? []);
    const transitAction = buildRouteGoogleMapsAction(transitRoute, transitStops);
    expect(transitAction.mode).toBe("transit");
    expect(transitAction.transitWaypointNote?.ja).toContain("Googleマップ");
  });
});

describe("Work SEO pages, hreflang metadata, JSON-LD, and data quality", () => {
  it("generates trilingual SEO metadata, clean Japanese overview, hreflang alternates with x-default, and JSON-LD", () => {
    const record = getWorkSeoRecord("yourname");
    expect(record).not.toBeNull();
    expect(record!.places.length).toBeGreaterThanOrEqual(3);
    expect(record!.indexable).toBe(true);

    const jaMeta = buildWorkSeoMetadata(record!, "ja");
    expect(String(jaMeta.title)).toContain("君の名は。");
    expect(jaMeta.alternates?.languages).toMatchObject({
      "zh-Hans": expect.stringContaining("/anime/zh/works/yourname"),
      ja: expect.stringContaining("/anime/ja/works/yourname"),
      en: expect.stringContaining("/anime/en/works/yourname"),
      "x-default": expect.stringContaining("/anime/en/works/yourname"),
    });

    const jaOverview = buildWorkLocalizedOverview(record!, "ja");
    expect(jaOverview).toContain("君の名は。");
    expect(jaOverview).not.toContain("你的名字");

    const jsonLd = buildWorkJsonLd(record!, "en");
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(jsonLd["@graph"])).toBe(true);

    expect(getIndexableSeoWorkIds().length).toBeGreaterThanOrEqual(2785);
  });

  it("keeps lite client packs in sync with canonical JSON and ensures all place photos have credits", () => {
    expect(liteWorks.length).toBe(works.length);
    expect(litePlaces.length).toBe(places.length);
    const allPhotos = Object.values(placePhotosById).flat();
    expect(allPhotos.length).toBeGreaterThanOrEqual(700);
    expect(allPhotos.every((ph) => typeof ph.credit === "string" && ph.credit.length > 0)).toBe(true);
  });
});
