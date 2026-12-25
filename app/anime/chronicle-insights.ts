import type { AnimeFormat, BroadcastSeason, ChronicleEvent, ChronicleWork } from "./chronicle-data";
import { ANIME_ERAS, type EraDescriptor } from "./era-meta";
import { PREFECTURE_NAMES } from "./japan-geo-history";
import type { AnimePlace } from "./place-data";
import type { PlaceMark, WorkMark } from "./passport-store";

/* -------------------------------------------------------------------------- */
/*  47-Prefecture Mapping & Passport Statistics                               */
/* -------------------------------------------------------------------------- */

const PREF_INDEX_BY_ZH = new Map<string, number>(
  PREFECTURE_NAMES.map(([zh], idx) => [zh, idx]),
);

export function getPlacePrefectureIndex(place: AnimePlace): number {
  const part = (place.regionZh.split("·")[1] ?? place.regionZh).trim();
  return PREF_INDEX_BY_ZH.get(part) ?? -1;
}

export type PrefecturePassportItem = {
  index: number;
  zh: string;
  ja: string;
  en: string;
  majorRegionKey: string;
  totalPlaces: number;
  visitedCount: number;
  wantCount: number;
  tripCount: number;
  samplePlaceId?: string;
};

export type PrefecturePassportSummary = {
  prefectures: PrefecturePassportItem[];
  visitedPrefectures: number;
  wantPrefectures: number;
  totalPrefectures: number;
  visitedPlaces: number;
  wantPlaces: number;
  totalPlaces: number;
  visitedPrefIndices: Set<number>;
  wantPrefIndices: Set<number>;
};

export function computePrefectureStats(
  allPlaces: AnimePlace[],
  placeMarks: Record<string, PlaceMark>,
  tripIds: string[],
): PrefecturePassportSummary {
  const tripSet = new Set(tripIds);
  const items: PrefecturePassportItem[] = PREFECTURE_NAMES.map(([zh, ja, en], index) => ({
    index,
    zh,
    ja,
    en,
    majorRegionKey: "",
    totalPlaces: 0,
    visitedCount: 0,
    wantCount: 0,
    tripCount: 0,
  }));

  let visitedPlaces = 0;
  let wantPlaces = 0;

  for (const place of allPlaces) {
    const idx = getPlacePrefectureIndex(place);
    const mark = placeMarks[place.id];
    if (mark === "visited") visitedPlaces += 1;
    else if (mark === "want") wantPlaces += 1;

    if (idx < 0 || idx >= items.length) continue;
    const item = items[idx];
    item.totalPlaces += 1;
    if (!item.majorRegionKey) {
      item.majorRegionKey = place.regionEn.split("·")[0]?.trim() || "";
    }
    if (!item.samplePlaceId) item.samplePlaceId = place.id;
    if (mark === "visited") item.visitedCount += 1;
    else if (mark === "want") item.wantCount += 1;
    if (tripSet.has(place.id)) item.tripCount += 1;
  }

  const visitedPrefIndices = new Set<number>();
  const wantPrefIndices = new Set<number>();
  for (const item of items) {
    if (item.visitedCount > 0) visitedPrefIndices.add(item.index);
    else if (item.wantCount > 0 || item.tripCount > 0) wantPrefIndices.add(item.index);
  }

  return {
    prefectures: items,
    visitedPrefectures: visitedPrefIndices.size,
    wantPrefectures: wantPrefIndices.size,
    totalPrefectures: PREFECTURE_NAMES.length,
    visitedPlaces,
    wantPlaces,
    totalPlaces: allPlaces.length,
    visitedPrefIndices,
    wantPrefIndices,
  };
}

/* -------------------------------------------------------------------------- */
/*  Watching Archive Statistics                                               */
/* -------------------------------------------------------------------------- */

export type EraWatchStat = {
  era: EraDescriptor;
  watched: number;
  plan: number;
  total: number;
};

export type WorkPassportStats = {
  watchedCount: number;
  planCount: number;
  avgScore: number | null;
  byEra: EraWatchStat[];
  topStudios: { studio: string; count: number }[];
  oldestWatchedYear: number | null;
  newestWatchedYear: number | null;
};

export function computeWorkPassportStats(
  allWorks: ChronicleWork[],
  earliestYear: Map<string, number>,
  workMarks: Record<string, WorkMark>,
): WorkPassportStats {
  const eraTotals = new Map<string, { watched: number; plan: number; total: number }>();
  for (const era of ANIME_ERAS) {
    eraTotals.set(era.id, { watched: 0, plan: 0, total: 0 });
  }

  let watchedCount = 0;
  let planCount = 0;
  let scoreSum = 0;
  let scoreCount = 0;
  let oldestWatchedYear: number | null = null;
  let newestWatchedYear: number | null = null;
  const studioCounts = new Map<string, number>();

  for (const w of allWorks) {
    const year = earliestYear.get(w.id) ?? (Number(w.premiere?.slice(0, 4)) || 2000);
    const era =
      ANIME_ERAS.find((e) => year >= e.start && year <= e.end) ??
      ANIME_ERAS[ANIME_ERAS.length - 1];
    const bucket = eraTotals.get(era.id)!;
    bucket.total += 1;

    const mark = workMarks[w.id];
    if (mark === "watched") {
      watchedCount += 1;
      bucket.watched += 1;
      const sc = w.score ?? w.dbScore ?? w.imdbScore;
      if (sc) {
        scoreSum += sc;
        scoreCount += 1;
      }
      if (oldestWatchedYear === null || year < oldestWatchedYear) oldestWatchedYear = year;
      if (newestWatchedYear === null || year > newestWatchedYear) newestWatchedYear = year;
      if (w.studio) {
        studioCounts.set(w.studio, (studioCounts.get(w.studio) ?? 0) + 1);
      }
    } else if (mark === "plan") {
      planCount += 1;
      bucket.plan += 1;
    }
  }

  const byEra: EraWatchStat[] = ANIME_ERAS.map((era) => ({
    era,
    ...eraTotals.get(era.id)!,
  }));

  const topStudios = [...studioCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([studio, count]) => ({ studio, count }));

  return {
    watchedCount,
    planCount,
    avgScore: scoreCount > 0 ? scoreSum / scoreCount : null,
    byEra,
    topStudios,
    oldestWatchedYear,
    newestWatchedYear,
  };
}

/* -------------------------------------------------------------------------- */
/*  On This Day in Anime History (历史上的今天)                                */
/* -------------------------------------------------------------------------- */

export type OnThisDayItem = {
  work: ChronicleWork;
  event?: ChronicleEvent;
  year: number;
  monthDay: string;
};

export type OnThisDayResult = {
  month: number;
  day: number;
  isExact: boolean;
  items: OnThisDayItem[];
};

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function dayOfYear(month: number, day: number): number {
  let total = day;
  for (let m = 0; m < month - 1; m++) total += DAYS_IN_MONTH[m];
  return total;
}

function circularDayDiff(m1: number, d1: number, m2: number, d2: number): number {
  const a = dayOfYear(m1, d1);
  const b = dayOfYear(m2, d2);
  const diff = Math.abs(a - b);
  return Math.min(diff, 366 - diff);
}

export function getOnThisDayWorks(
  allWorks: ChronicleWork[],
  timeline: ChronicleEvent[],
  date: Date = new Date(),
  limit = 8,
): OnThisDayResult {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  const targetSuffix = `-${mm}-${dd}`;

  const firstEventByWork = new Map<string, ChronicleEvent>();
  for (const ev of timeline) {
    if (!firstEventByWork.has(ev.work)) firstEventByWork.set(ev.work, ev);
  }

  const exact: OnThisDayItem[] = [];
  for (const work of allWorks) {
    if (work.premiere && work.premiere.length >= 10 && work.premiere.slice(4, 10) === targetSuffix) {
      const year = Number(work.premiere.slice(0, 4)) || 2000;
      exact.push({
        work,
        event: firstEventByWork.get(work.id),
        year,
        monthDay: `${mm}-${dd}`,
      });
    }
  }

  const rankWork = (a: OnThisDayItem, b: OnThisDayItem) => {
    const scoreA =
      (a.work.dbVotes ?? 0) * 0.002 +
      (a.work.bgmVotes ?? 0) * 0.015 +
      (a.work.score ?? 0) * 14 +
      (a.work.dbScore ?? 0) * 10;
    const scoreB =
      (b.work.dbVotes ?? 0) * 0.002 +
      (b.work.bgmVotes ?? 0) * 0.015 +
      (b.work.score ?? 0) * 14 +
      (b.work.dbScore ?? 0) * 10;
    return scoreB - scoreA || a.year - b.year;
  };

  if (exact.length > 0) {
    exact.sort(rankWork);
    return { month, day, isExact: true, items: exact.slice(0, limit) };
  }

  // Fallback: nearest premiere dates within ±4 days
  const nearby: (OnThisDayItem & { diff: number })[] = [];
  for (const work of allWorks) {
    if (!work.premiere || !/^\d{4}-\d{2}-\d{2}$/.test(work.premiere)) continue;
    const wm = Number(work.premiere.slice(5, 7));
    const wd = Number(work.premiere.slice(8, 10));
    const diff = circularDayDiff(month, day, wm, wd);
    if (diff <= 4) {
      nearby.push({
        work,
        event: firstEventByWork.get(work.id),
        year: Number(work.premiere.slice(0, 4)) || 2000,
        monthDay: work.premiere.slice(5, 10),
        diff,
      });
    }
  }
  nearby.sort((a, b) => a.diff - b.diff || rankWork(a, b));
  return {
    month,
    day,
    isExact: false,
    items: nearby.slice(0, limit).map(({ work, event, year, monthDay }) => ({
      work,
      event,
      year,
      monthDay,
    })),
  };
}

/* -------------------------------------------------------------------------- */
/*  Century Production & Genre Trend (1917-2026)                              */
/* -------------------------------------------------------------------------- */

export type DecadeTrendPoint = {
  decade: number;
  total: number;
  tvCount: number;
  movieCount: number;
  otherCount: number;
  topGenres: { genre: string; count: number }[];
  avgScore: number | null;
};

export function computeDecadeTrends(
  allWorks: ChronicleWork[],
  earliestYear: Map<string, number>,
  genreFilter = "",
): DecadeTrendPoint[] {
  const buckets = new Map<
    number,
    {
      total: number;
      tvCount: number;
      movieCount: number;
      otherCount: number;
      genreCounts: Map<string, number>;
      scoreSum: number;
      scoreN: number;
    }
  >();

  for (let d = 1910; d <= 2020; d += 10) {
    buckets.set(d, {
      total: 0,
      tvCount: 0,
      movieCount: 0,
      otherCount: 0,
      genreCounts: new Map(),
      scoreSum: 0,
      scoreN: 0,
    });
  }

  for (const w of allWorks) {
    if (genreFilter && !(w.genres ?? []).includes(genreFilter)) continue;
    const y = earliestYear.get(w.id) ?? (Number(w.premiere?.slice(0, 4)) || 2000);
    const dec = Math.min(2020, Math.max(1910, Math.floor(y / 10) * 10));
    const b = buckets.get(dec)!;
    b.total += 1;
    if (w.format === "TV") b.tvCount += 1;
    else if (w.format === "Movie") b.movieCount += 1;
    else b.otherCount += 1;
    for (const g of w.genres ?? []) {
      b.genreCounts.set(g, (b.genreCounts.get(g) ?? 0) + 1);
    }
    if (w.score) {
      b.scoreSum += w.score;
      b.scoreN += 1;
    }
  }

  return [...buckets.entries()].map(([decade, b]) => ({
    decade,
    total: b.total,
    tvCount: b.tvCount,
    movieCount: b.movieCount,
    otherCount: b.otherCount,
    topGenres: [...b.genreCounts.entries()]
      .sort((a, b2) => b2[1] - a[1])
      .slice(0, 3)
      .map(([genre, count]) => ({ genre, count })),
    avgScore: b.scoreN > 0 ? b.scoreSum / b.scoreN : null,
  }));
}

/* -------------------------------------------------------------------------- */
/*  Cross-Platform Metrics & Multi-Dimensional Catalog Filtering              */
/* -------------------------------------------------------------------------- */

export type CrossPlatformMetrics = {
  /** Weighted consensus across available platforms (0..10), null if < 2 platforms */
  consensus: number | null;
  /** East Asia average (Douban & Bangumi) */
  eastAvg: number | null;
  /** Western / Global average (IMDb & AniList/10) */
  westAvg: number | null;
  /** eastAvg - westAvg (positive = East Asia rates higher; negative = West rates higher) */
  eastMinusWest: number | null;
  platformCount: number;
};

export function computeCrossPlatformMetrics(work: ChronicleWork): CrossPlatformMetrics {
  const scores: number[] = [];
  const east: number[] = [];
  const west: number[] = [];

  if (work.dbScore && work.dbScore > 0) {
    scores.push(work.dbScore);
    east.push(work.dbScore);
  }
  if (work.score && work.score > 0) {
    scores.push(work.score);
    east.push(work.score);
  }
  if (work.imdbScore && work.imdbScore > 0) {
    scores.push(work.imdbScore);
    west.push(work.imdbScore);
  }
  if (work.alScore && work.alScore > 0) {
    const alTen = work.alScore / 10;
    scores.push(alTen);
    west.push(alTen);
  }

  const eastAvg = east.length > 0 ? east.reduce((a, b) => a + b, 0) / east.length : null;
  const westAvg = west.length > 0 ? west.reduce((a, b) => a + b, 0) / west.length : null;
  const consensus =
    scores.length >= 2 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const eastMinusWest = eastAvg !== null && westAvg !== null ? eastAvg - westAvg : null;

  return {
    consensus,
    eastAvg,
    westAvg,
    eastMinusWest,
    platformCount: scores.length,
  };
}

export type CatalogSortMode =
  | "popular"
  | "year"
  | "score"
  | "consensus"
  | "east_higher"
  | "west_higher";

export type CatalogPreset =
  | "all"
  | "consensus"
  | "east_favorites"
  | "west_favorites"
  | "my_watched"
  | "my_plan";

export type CatalogFilterState = {
  query: string;
  format: "" | AnimeFormat;
  genre: string;
  season: "" | BroadcastSeason;
  sourceMat: string;
  decade: number | null;
  preset: CatalogPreset;
  sort: CatalogSortMode;
};

export function filterAndSortCatalogWorks(
  allWorks: ChronicleWork[],
  earliestYear: Map<string, number>,
  filters: CatalogFilterState,
  workMarks: Record<string, WorkMark>,
  scoreSearch: (work: ChronicleWork, normalizedQuery: string) => number,
  normalizeQuery: (text: string) => string,
): ChronicleWork[] {
  const cq = normalizeQuery(filters.query);

  let list = allWorks.filter((w) => {
    if (filters.format && w.format !== filters.format) return false;
    if (filters.genre && !(w.genres ?? []).includes(filters.genre)) return false;
    if (filters.season && w.season !== filters.season) return false;
    if (filters.sourceMat && w.sourceMat !== filters.sourceMat) return false;
    if (filters.decade !== null) {
      const y = earliestYear.get(w.id) ?? (Number(w.premiere?.slice(0, 4)) || 2000);
      if (Math.floor(y / 10) * 10 !== filters.decade) return false;
    }

    if (filters.preset === "my_watched") {
      if (workMarks[w.id] !== "watched") return false;
    } else if (filters.preset === "my_plan") {
      if (workMarks[w.id] !== "plan") return false;
    } else if (filters.preset === "consensus") {
      const m = computeCrossPlatformMetrics(w);
      if (m.platformCount < 3 || m.consensus === null || m.consensus < 7.8) return false;
    } else if (filters.preset === "east_favorites") {
      const m = computeCrossPlatformMetrics(w);
      if (m.eastMinusWest === null || m.eastMinusWest < 0.5) return false;
    } else if (filters.preset === "west_favorites") {
      const m = computeCrossPlatformMetrics(w);
      if (m.eastMinusWest === null || m.eastMinusWest > -0.4) return false;
    }
    return true;
  });

  if (cq) {
    const scored = list
      .map((w) => ({ w, rank: scoreSearch(w, cq) }))
      .filter((x) => x.rank > 0);
    scored.sort((a, b) => {
      if (filters.sort === "score") {
        return (
          Math.floor(b.rank / 100) - Math.floor(a.rank / 100) ||
          (b.w.score ?? 0) - (a.w.score ?? 0) ||
          (b.w.bgmVotes ?? 0) - (a.w.bgmVotes ?? 0)
        );
      }
      if (filters.sort === "consensus") {
        return (
          Math.floor(b.rank / 100) - Math.floor(a.rank / 100) ||
          (computeCrossPlatformMetrics(b.w).consensus ?? 0) -
            (computeCrossPlatformMetrics(a.w).consensus ?? 0)
        );
      }
      return b.rank - a.rank || (earliestYear.get(a.w.id) ?? 0) - (earliestYear.get(b.w.id) ?? 0);
    });
    return scored.map((x) => x.w);
  }

  if (filters.sort === "year") {
    return list.sort((a, b) => (earliestYear.get(a.id) ?? Infinity) - (earliestYear.get(b.id) ?? Infinity));
  }
  if (filters.sort === "popular") {
    return list.sort((a, b) => (b.bgmVotes ?? 0) - (a.bgmVotes ?? 0));
  }

  if (filters.sort === "score") {
    return [...list].sort(
      (a, b) =>
        (b.score ?? 0) - (a.score ?? 0) ||
        (b.bgmVotes ?? 0) - (a.bgmVotes ?? 0) ||
        (earliestYear.get(a.id) ?? 0) - (earliestYear.get(b.id) ?? 0),
    );
  }

  if (filters.sort === "consensus") {
    const withMeta = list.map((w) => ({ w, m: computeCrossPlatformMetrics(w) }));
    withMeta.sort(
      (a, b) =>
        (b.m.consensus ?? -1) - (a.m.consensus ?? -1) ||
        b.m.platformCount - a.m.platformCount ||
        (b.w.dbVotes ?? 0) + (b.w.bgmVotes ?? 0) - ((a.w.dbVotes ?? 0) + (a.w.bgmVotes ?? 0)),
    );
    return withMeta.map((x) => x.w);
  }

  if (filters.sort === "east_higher") {
    const withMeta = list
      .map((w) => ({ w, m: computeCrossPlatformMetrics(w) }))
      .filter((x) => x.m.eastMinusWest !== null);
    withMeta.sort(
      (a, b) =>
        (b.m.eastMinusWest ?? -99) - (a.m.eastMinusWest ?? -99) ||
        (b.m.eastAvg ?? 0) - (a.m.eastAvg ?? 0),
    );
    return withMeta.map((x) => x.w);
  }

  if (filters.sort === "west_higher") {
    const withMeta = list
      .map((w) => ({ w, m: computeCrossPlatformMetrics(w) }))
      .filter((x) => x.m.eastMinusWest !== null);
    withMeta.sort(
      (a, b) =>
        (a.m.eastMinusWest ?? 99) - (b.m.eastMinusWest ?? 99) ||
        (b.m.westAvg ?? 0) - (a.m.westAvg ?? 0),
    );
    return withMeta.map((x) => x.w);
  }

  return list;
}
