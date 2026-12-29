import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimeAtlas } from "../anime-atlas";
import { WorkHeader } from "../work-header";
import { events, works } from "../chronicle-data";
import { CREATOR_CHRONICLES } from "../creator-chronicles";
import { STORY_CHRONICLES } from "../story-chronicles";
import {
  formatBroadcastSpan,
  formatJapaneseEraYear,
  getAnimeEra,
  getEraPhaseIndex,
} from "../era-meta";
import {
  getPrefectureHistoricalStatus,
  getTerritorySnapshot,
  HOKKAIDO_INDEX,
  KAGOSHIMA_INDEX,
  OKINAWA_INDEX,
  SHINKANSEN_CORRIDORS,
  TOKYO_INDEX,
} from "../japan-geo-history";
import { pilgrimageRoutes, places } from "../place-data";
import { getPlacePhotos } from "../place-photos";
import {
  ANIME_QUIZ_DECK,
  getQuizRank,
  haversineKm,
  scoreFromDistanceKm,
} from "../quiz-data";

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
  window.localStorage.removeItem("anime-atlas-locale");
  window.history.replaceState(null, "", "http://localhost:3000/");
});

describe("AnimeAtlas UI, trilingual data & historical geography", () => {
  it("formats Japanese imperial era years across ZH, JA, and EN and maps eras accurately", () => {
    expect(formatJapaneseEraYear(1917, "zh")).toBe("大正六年");
    expect(formatJapaneseEraYear(1963, "zh")).toBe("昭和三十八年");
    expect(formatJapaneseEraYear(1963, "ja")).toBe("昭和38年");
    expect(formatJapaneseEraYear(1989, "zh")).toBe("平成元年");
    expect(formatJapaneseEraYear(1989, "ja")).toBe("平成元年");
    expect(formatJapaneseEraYear(2026, "ja")).toBe("令和8年");
    expect(formatJapaneseEraYear(2026, "en")).toBe("Reiwa 8");
    expect(getAnimeEra(1963).seal).toBe("映");
    expect(getAnimeEra(1979).fxTheme).toBe("mecha");
    expect(getAnimeEra(2016).fxTheme).toBe("sakura");
  });

  it("prioritizes titles and city locations, then keeps the library when closing a title", () => {
    render(<AnimeAtlas />);
    const search = screen.getByRole("searchbox", { name: "搜索动漫志" });
    fireEvent.change(search, { target: { value: "你的名字" } });
    const first = () => screen.getByRole("region", { name: "搜索结果" }).querySelector("button")!;
    expect(first()).toHaveTextContent("你的名字。");
    expect(first()).toHaveTextContent("2016-08-26");
    fireEvent.change(search, { target: { value: "宇治" } });
    expect(first()).toHaveTextContent("宇治");
    expect(first()).toHaveTextContent("京都");
    fireEvent.click(screen.getByRole("button", { name: "作品馆" }));
    const filter = screen.getByRole("searchbox", { name: "筛选作品目录" });
    fireEvent.change(filter, { target: { value: "葬送的芙莉莲" } });
    expect(screen.getByRole("button", { name: "葬送的芙莉莲 · 2023" })).toBeInTheDocument();
    fireEvent.change(filter, { target: { value: "你的名字" } });
    fireEvent.click(screen.getByRole("button", { name: "你的名字。 · 2016" }));
    expect(screen.getByRole("dialog", { name: "你的名字。" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭档案" }));
    expect(filter).toHaveValue("你的名字");
    expect(screen.getByRole("button", { name: "作品馆" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "编年史" }));
    expect(screen.getByRole("button", { name: "播放年表" })).toBeInTheDocument();
  });

  it("renders segmented mode switch, FX toggle, and expands search to studios/locations like 京都", () => {
    render(<AnimeAtlas />);

    const chronicleBtn = screen.getByRole("button", { name: "编年史" });
    const pilgrimageBtn = screen.getByRole("button", { name: "地图 · 圣地巡礼" });
    expect(chronicleBtn).toHaveAttribute("aria-pressed", "true");
    expect(pilgrimageBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(screen.getByText("图层"));
    const fxBtn = screen.getByRole("button", { name: "特效" });
    expect(fxBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(fxBtn);
    expect(fxBtn).toHaveAttribute("aria-pressed", "false");

    const searchInput = screen.getByRole("searchbox", { name: "搜索动漫志" });
    fireEvent.focus(searchInput);
    fireEvent.change(searchInput, { target: { value: "京都" } });
    expect(screen.queryByText("未找到相关结果。")).not.toBeInTheDocument();
    expect(screen.queryByText(/滚轮缩放/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/宇治/).length).toBeGreaterThan(0);

    // Verify rich archival metadata, expanded movies/new releases, multi-platform ratings & 110+ pilgrimage places
    expect(works.length).toBeGreaterThanOrEqual(2750);
    expect(events.length).toBeGreaterThanOrEqual(2800);
    expect(works.filter((w) => w.format === "Movie").length).toBeGreaterThanOrEqual(650);
    expect(works.filter((w) => w.format === "Movie" && /柯南/.test(w.zh)).length).toBeGreaterThanOrEqual(30);
    expect(works.filter((w) => w.format === "Movie" && /航海王|海贼王/.test(w.zh)).length).toBeGreaterThanOrEqual(14);
    expect(works.filter((w) => w.format === "Movie" && /死神/.test(w.zh)).length).toBeGreaterThanOrEqual(4);
    expect(events.every((ev) => Boolean(ev.ja))).toBe(true);
    expect(places.length).toBeGreaterThanOrEqual(500);
    expect(pilgrimageRoutes.length).toBe(30);
    expect(
      places.every((pl) => {
        const photos = getPlacePhotos(pl.id);
        return (
          Boolean(
            pl.cityJa &&
              pl.detailJa &&
              pl.regionZh &&
              pl.accessZh &&
              pl.durationZh &&
              pl.seasonZh &&
              pl.sceneNoteZh &&
              pl.tipsZh &&
              (pl.public ? pl.spotsZh.length >= 2 : pl.spotsZh.length >= 1),
          ) &&
          (photos.length === 0 ||
            (photos.length >= 3 && photos.every(ph => ph.url.startsWith("https://") && Boolean(ph.zh))) ||
            photos.every(ph =>
              ph.url.startsWith("/assets/anime/city-walks/") && Boolean(ph.credit && ph.zh && ph.ja && ph.en),
            ))
        );
      }),
    ).toBe(true);
    expect(places.filter((pl) => getPlacePhotos(pl.id).length >= 3).length).toBeGreaterThanOrEqual(175);
    expect(works.filter((w) => Boolean(w.dbId && w.dbScore)).length).toBeGreaterThanOrEqual(1750);
    expect(works.filter((w) => Boolean(w.imdbId && w.imdbScore)).length).toBeGreaterThanOrEqual(2300);
    expect(works.every((w) => Boolean(w.summaryZh && w.summaryZh.length >= 40))).toBe(true);

    fireEvent.change(searchInput, { target: { value: "新世纪福音战士" } });
    expect(screen.getAllByText(/新世纪福音战士/).length).toBeGreaterThan(0);

    // Mushi Production renders strictly in pure Chinese ("虫制作") in Chinese mode
    const studioBtns = screen.getAllByRole("button", { name: "虫制作" });
    expect(studioBtns.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(studioBtns[0]);
    expect(screen.getByRole("button", { name: "虫制作 ×" })).toBeInTheDocument();
  });

  it("switches seamlessly between Chinese (中), Japanese (日), and English (EN) versions", () => {
    render(<AnimeAtlas />);

    // Switch to Japanese (日本語)
    const jaBtn = screen.getByRole("button", { name: "日本語" });
    fireEvent.click(jaBtn);
    expect(jaBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("アニメ誌")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "年表" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "歴史特集" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "巨匠軌跡" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "地図クイズ" })).toBeInTheDocument();
    expect(screen.getAllByText(/昭和38年/).length).toBeGreaterThan(0);

    // Switch to English (EN)
    const enBtn = screen.getByRole("button", { name: "English" });
    fireEvent.click(enBtn);
    expect(enBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Anime Atlas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chronicle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Epics" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Masters" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quiz" })).toBeInTheDocument();
    expect(screen.getAllByText(/Shōwa 38/).length).toBeGreaterThan(0);

    // Switch back to Chinese (中文)
    const zhBtn = screen.getByRole("button", { name: "中文" });
    fireEvent.click(zhBtn);
    expect(zhBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("动漫志")).toBeInTheDocument();
  });

  it("models historical changes in Japan territory, prefectures, and Shinkansen corridors across 1917–2026 in ZH/JA/EN", () => {
    const prewar = getTerritorySnapshot(1935);
    expect(prewar.id).toBe("prewar");
    expect(prewar.pre1945Context).toBe(true);
    expect(prewar.okinawaUsAdmin).toBe(false);

    const occ = getTerritorySnapshot(1948);
    expect(occ.id).toBe("occupation");
    expect(occ.alliedOccupation).toBe(true);
    expect(occ.okinawaUsAdmin).toBe(true);
    expect(occ.demarcationLat).toBe(30.0);

    const sf = getTerritorySnapshot(1952);
    expect(sf.id).toBe("san-francisco");
    expect(sf.demarcationLat).toBe(29.0);

    const growth = getTerritorySnapshot(1963);
    expect(growth.id).toBe("postwar-growth");
    expect(growth.okinawaUsAdmin).toBe(true);
    expect(growth.demarcationLat).toBe(27.0);

    const modern = getTerritorySnapshot(1972);
    expect(modern.id).toBe("modern-47");
    expect(modern.okinawaUsAdmin).toBe(false);
    expect(modern.demarcationLat).toBeNull();

    // Historical prefecture renamings & territorial administration status in ZH, JA, EN
    expect(getPrefectureHistoricalStatus(TOKYO_INDEX, 1930, "zh").name).toContain("东京府");
    expect(getPrefectureHistoricalStatus(TOKYO_INDEX, 1930, "ja").name).toContain("東京府");
    expect(getPrefectureHistoricalStatus(TOKYO_INDEX, 1948, "zh").name).toContain("盟军占领期");
    expect(getPrefectureHistoricalStatus(TOKYO_INDEX, 1995, "en").name).toBe("Tokyo");

    expect(getPrefectureHistoricalStatus(OKINAWA_INDEX, 1963, "zh").name).toContain("琉球列岛");
    expect(getPrefectureHistoricalStatus(OKINAWA_INDEX, 1963, "ja").name).toContain("米国施政権下");
    expect(getPrefectureHistoricalStatus(OKINAWA_INDEX, 1972, "zh").name).toBe("冲绳县");

    expect(getPrefectureHistoricalStatus(HOKKAIDO_INDEX, 1940, "ja").name).toContain("北海道庁");
    expect(getPrefectureHistoricalStatus(KAGOSHIMA_INDEX, 1950, "zh").name).toContain("奄美分离");

    // Progressive Shinkansen opening timeline
    expect(SHINKANSEN_CORRIDORS.filter((c) => 1963 >= c.since)).toHaveLength(0);
    expect(SHINKANSEN_CORRIDORS.filter((c) => 1964 >= c.since)).toHaveLength(1);
    expect(SHINKANSEN_CORRIDORS.filter((c) => 2016 >= c.since)).toHaveLength(
      SHINKANSEN_CORRIDORS.length,
    );
  });

  it("formats exact broadcast spans, era phases, and evaluates pinpoint quiz geometry", () => {
    expect(formatBroadcastSpan("1995-10-04", "1996-03-27", "FINISHED", "zh")).toBe(
      "1995-10-04 → 1996-03-27",
    );
    expect(formatBroadcastSpan("2016-08-26", "2016-08-26", "FINISHED", "ja")).toBe("2016-08-26");
    expect(formatBroadcastSpan("1999-10-20", undefined, "RELEASING", "ja")).toBe("1999-10-20 → 放送・連載中");
    expect(formatBroadcastSpan("1999-10-20", undefined, "RELEASING", "en")).toBe("1999-10-20 → Ongoing");

    const goldenEra = getAnimeEra(1995);
    expect(goldenEra.phases.length).toBeGreaterThanOrEqual(2);
    expect(getEraPhaseIndex(goldenEra, 1995)).toBeGreaterThanOrEqual(0);

    // Tokyo to Kyoto geodesic distance (~360–380 km)
    const dist = haversineKm([139.767, 35.681], [135.758, 34.986]);
    expect(dist).toBeGreaterThan(350);
    expect(dist).toBeLessThan(390);
    expect(haversineKm([139.025, 35.232], [139.025, 35.232])).toBe(0);
    expect(scoreFromDistanceKm(10)).toBe(100);
    expect(scoreFromDistanceKm(500)).toBeLessThan(20);
    expect(getQuizRank(1100, 1200, "zh")).toContain("动漫太史令");
    expect(getQuizRank(1100, 1200, "ja")).toContain("アニメ太史令");
    expect(getQuizRank(1100, 1200, "en")).toContain("Grand Anime Cartographer");
    expect(ANIME_QUIZ_DECK.length).toBe(12);
    expect(CREATOR_CHRONICLES.length).toBe(10);
    expect(STORY_CHRONICLES.length).toBe(6);
  });

  it("supports Landmark Story Chronicles (史诗专题), 10 Master Creators (大师行迹), 12-round Quiz, and concurrent airing", () => {
    render(<AnimeAtlas />);

    // Concurrent airing filter toggle
    const airingBtn = screen.getByRole("button", { name: /同期在映/ });
    expect(airingBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(airingBtn);
    expect(airingBtn).toHaveAttribute("aria-pressed", "true");

    // Open Landmark Story Chronicle (史诗专题)
    fireEvent.click(screen.getByText("发现"));
    const storyBtn = screen.getByRole("button", { name: "史诗专题" });
    fireEvent.click(storyBtn);
    expect(storyBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("历史专题")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /1995 世纪末作者新浪潮/ })).toBeInTheDocument();

    // Advance chapter & toggle auto-tour
    fireEvent.click(screen.getByRole("button", { name: "下一章" }));
    const autoTourBtn = screen.getByRole("button", { name: "自动播放" });
    fireEvent.click(autoTourBtn);
    expect(autoTourBtn).toHaveAttribute("aria-pressed", "true");
    expect(autoTourBtn).toHaveTextContent("暂停");
    fireEvent.click(screen.getByRole("button", { name: "圣地巡礼浪潮与地方振兴奇迹" }));
    expect(screen.getByRole("heading", { name: /圣地巡礼浪潮与地方振兴奇迹/ })).toBeInTheDocument();

    // Open Master Creator Trajectory card (大师行迹)
    fireEvent.click(screen.getByText("发现"));
    const mastersBtn = screen.getByRole("button", { name: "大师行迹" });
    fireEvent.click(mastersBtn);
    expect(mastersBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: /宫崎骏/ })).toBeInTheDocument();

    // Advance stop along trajectory & switch to newly added Takahata / Hosoda
    fireEvent.click(screen.getByRole("button", { name: "下一站" }));
    expect(screen.getByText(/2 \/ 8/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "高畑勋" }));
    expect(screen.getByRole("heading", { name: /高畑勋/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "细田守" }));
    expect(screen.getByRole("heading", { name: /细田守/ })).toBeInTheDocument();

    // Switch to Anime Geography Pinpoint Quiz (舆图小试 · 12 rounds)
    fireEvent.click(screen.getByText("发现"));
    const quizBtn = screen.getByRole("button", { name: "舆图小试" });
    fireEvent.click(quizBtn);
    expect(quizBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("圣地寻址")).toBeInTheDocument();
    expect(screen.getByText("第 1 / 12 题")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认位置" })).toBeDisabled();

    // Exit quiz back to chronicle
    fireEvent.click(screen.getByRole("button", { name: "关闭测验" }));
    expect(quizBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("distinguishes unrated entries from scores and never borrows a score for MAL", () => {
    const work = { ...works.find((item) => item.id === "akira")!, dbScore: undefined, alScore: 79 };
    render(<WorkHeader work={work} locale="zh" onStudio={vi.fn()} />);
    const douban = screen.getByRole("link", { name: /豆瓣/ });
    expect(douban).toHaveTextContent("暂无评分");
    expect(douban.querySelector("strong")).toBeNull();
    const aniList = screen.getByRole("link", { name: /AniList/ });
    expect(aniList).toHaveTextContent("7.9");
    expect(aniList).toHaveTextContent("79 / 100");
    expect(screen.getByRole("link", { name: "MAL" })).toHaveTextContent(/^MAL$/);
  });

  it("renders official key-visual posters in lead card, dossier drawer, and fullscreen lightbox", () => {
    const withPosters = works.filter((w) => /^https:\/\//.test(w.poster ?? ""));
    expect(withPosters.length).toBeGreaterThanOrEqual(2250);

    render(<AnimeAtlas />);

    const work = works.find((item) => item.id === "atom")!;
    const title = screen.getByRole("heading", { name: work.zh });
    const feature = within(title.closest("aside")!);
    const cover = feature.getByRole("img", { name: work.zh });
    expect(cover).toHaveAttribute("src", work.poster);
    expect(feature.getByText(work.ja)).toHaveAttribute("lang", "ja");
    expect(feature.getByText("导演")).toBeInTheDocument();
    expect(feature.getByRole("button", { name: "虫制作" })).toBeInTheDocument();
    expect(feature.getByText(work.summaryZh!)).toBeInTheDocument();

    // Scores must be comparable before and after opening the dossier.
    const verifyRatings = (panel: typeof feature) => {
      const links = within(panel.getByRole("region", { name: "评分与链接" }));
      const douban = links.getByRole("link", { name: /豆瓣/ });
      expect(douban).toHaveAttribute("href", `https://movie.douban.com/subject/${work.dbId}/`);
      expect(douban).toHaveTextContent(work.dbScore!.toFixed(1));
      const imdb = links.getByRole("link", { name: /IMDb/ });
      expect(imdb).toHaveAttribute("href", `https://www.imdb.com/title/${work.imdbId}/`);
      expect(imdb).toHaveTextContent(work.imdbScore!.toFixed(1));
      expect(links.getByRole("link", { name: /番组计划/ })).toHaveTextContent(work.score!.toFixed(1));
      expect(links.getByRole("link", { name: /AniList/ })).toHaveTextContent((work.alScore! / 10).toFixed(1));
      expect(links.getByRole("link", { name: "MAL" })).toHaveAttribute(
        "href", `https://myanimelist.net/anime/${work.malId}`,
      );
      expect(links.getByRole("link", { name: "TMDB" })).toHaveAttribute(
        "href", `https://www.themoviedb.org/${work.tmdb}`,
      );
    };
    verifyRatings(feature);
    fireEvent.click(feature.getByRole("button", { name: "作品详情" }));
    verifyRatings(within(screen.getByRole("dialog", { name: work.zh })));
    const heroPosterBtn = screen.getByRole("button", { name: /放大查看《铁臂阿童木》高清海报/ });
    expect(heroPosterBtn).toBeInTheDocument();
    fireEvent.click(heroPosterBtn);

    const closeLightboxBtn = screen.getByRole("button", { name: "关闭海报预览" });
    expect(closeLightboxBtn).toBeInTheDocument();
    fireEvent.click(closeLightboxBtn);
    expect(screen.queryByRole("button", { name: "关闭海报预览" })).not.toBeInTheDocument();
  });

  it("switches to Pilgrimage, filters by region, renders rich place dossier, and navigates nearby sites", async () => {
    render(<AnimeAtlas />);

    fireEvent.click(screen.getByRole("button", { name: "地图 · 圣地巡礼" }));
    expect(screen.getByRole("button", { name: "地图 · 圣地巡礼" })).toHaveAttribute("aria-pressed", "true");

    // Region filter narrows list to Hokkaido sites (including newly added Lake Toya)
    const regionSelect = screen.getByRole("combobox", { name: "选择地区" });
    fireEvent.change(regionSelect, { target: { value: "Hokkaido" } });
    const toyaBtn = screen.getByRole("button", { name: /洞爷湖 · 银魂木刀故乡与火山温泉湖/ });
    expect(toyaBtn).toBeInTheDocument();

    // Open rich Place Detail Drawer and inspect photo gallery + all upgraded sections
    fireEvent.click(toyaBtn);
    expect(screen.getByRole("heading", { name: /洞爷湖 · 银魂木刀故乡与火山温泉湖/ })).toBeInTheDocument();
    expect(screen.getByText("实景图集")).toBeInTheDocument();
    expect(screen.getByText("1 / 4")).toBeInTheDocument();
    const photoTabs = screen.getAllByRole("tab");
    expect(photoTabs.length).toBe(4);
    fireEvent.click(photoTabs[1]);
    expect(screen.getByText("2 / 4")).toBeInTheDocument();

    // Open fullscreen landscape photo lightbox, step to next photo, and close
    fireEvent.click(screen.getByRole("button", { name: /放大查看/ }));
    expect(screen.getByRole("button", { name: "关闭实景大图" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByText(/3 \/ 4/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭实景大图" }));
    expect(screen.queryByRole("button", { name: "关闭实景大图" })).not.toBeInTheDocument();

    expect(await screen.findByText("实景考据")).toBeInTheDocument();
    expect(screen.getByText("交通方式")).toBeInTheDocument();
    expect(screen.getByText("建议时长")).toBeInTheDocument();
    expect(screen.getByText("最佳季节")).toBeInTheDocument();
    expect(screen.getByText("打卡机位")).toBeInTheDocument();
    expect(screen.getByText("风物与贴士")).toBeInTheDocument();
    expect(screen.getByText("所属巡礼路线")).toBeInTheDocument();
    // Remote Lake Toya has no other sites within 3km, so nearby section is hidden cleanly (Issue #1)
    expect(screen.queryByText(/附近圣地/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "复制坐标" })).toBeInTheDocument();

    // Close drawer and verify Uji walk stops via route chip + 3km nearby sites
    fireEvent.click(screen.getByRole("button", { name: "关闭档案" }));
    fireEvent.click(screen.getByRole("button", { name: /宇治川步行线/ }));
    expect(screen.getByText("宇治川路线 · 4 站")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "京阪宇治站前" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "下一站" }));
    expect(screen.getByRole("heading", { name: "宇治桥" })).toBeInTheDocument();

    // Open Place details for Uji Bridge and verify 3km nearby pilgrimage cards
    fireEvent.click(screen.getAllByRole("button", { name: "地点详情" })[0]);
    const nearbyRegion = await screen.findByRole("region", { name: /附近圣地/ });
    const nearbyCards = within(nearbyRegion).getAllByRole("button");
    expect(nearbyCards.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(nearbyCards[0]);
    expect(await screen.findByText("实景考据")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭档案" }));
  });

  it("supports kind filters (stage/creation/culture), public-only toggle, 30-route categories, and production dossiers", async () => {
    render(<AnimeAtlas />);

    fireEvent.click(screen.getByRole("button", { name: "地图 · 圣地巡礼" }));

    // Filter to production sites and inspect Asahi Production Miyagi Shiroishi Studio
    fireEvent.click(screen.getByRole("button", { name: "制作" }));
    const shiroishiBtn = screen.getByRole("button", { name: /旭制作.*外景/ });
    expect(shiroishiBtn).toBeInTheDocument();

    // Public-only filter hides non-public working studio
    fireEvent.click(screen.getByRole("button", { name: "仅公开可访" }));
    expect(screen.queryByRole("button", { name: /旭制作.*外景/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "仅公开可访" }));

    // Open regional studio dossier and verify production & history sections
    fireEvent.click(screen.getByRole("button", { name: /旭制作.*外景/ }));
    expect(await screen.findByText("创作与制作档案")).toBeInTheDocument();
    expect(screen.getByText("非公开 · 仅外部观察")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭档案" }));

    // Switch route category to production-history routes and launch nationwide studio route
    fireEvent.click(screen.getByRole("button", { name: "制作史专题" }));
    fireEvent.click(screen.getByRole("button", { name: /走出东京：日本地方动画工作室纵贯线/ }));
    expect(screen.getByText(/地图虚线仅示意站点顺序与交通衔接/)).toBeInTheDocument();
  });
});
