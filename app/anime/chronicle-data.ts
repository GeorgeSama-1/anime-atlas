import catalog from "./chronicle.json";

export type AnimeFormat = "TV" | "Movie" | "OVA" | "ONA" | "Short" | "Manga";
export type BroadcastSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

export type ChronicleWork = {
  id: string;
  zh: string;
  en: string;
  ja: string;
  premiere?: string;
  endDate?: string;
  season?: BroadcastSeason;
  status?: "RELEASING" | "FINISHED";
  format?: AnimeFormat;
  eps?: number;
  dur?: number;
  studio?: string;
  director?: string;
  genres?: string[];
  score?: number;
  summaryZh?: string;
  summaryJa?: string;
  summaryEn?: string;
  poster?: string;
  posterLarge?: string;
  /** Verified external IDs & authoritative community ratings */
  bgmId?: number;
  bgmVotes?: number;
  bgmRank?: number;
  dbId?: string;
  dbScore?: number;
  dbVotes?: number;
  dbHonors?: string[];
  imdbId?: string;
  imdbScore?: number;
  imdbVotes?: number;
  malId?: number;
  alId?: number;
  alScore?: number;
  tmdb?: string;
  wikiZh?: string;
  site?: string;
  /** Detailed archival credits & Chinese tags */
  sourceMat?: string;
  orig?: string;
  music?: string;
  cast?: string[];
  tags?: string[];
};

export type ChronicleEvent = {
  id: string;
  work: string;
  year: number;
  date?: string;
  zh: string;
  ja?: string;
  en: string;
  source: string;
  place?: string;
};

export const works: ChronicleWork[] = catalog.works as ChronicleWork[];
export const events: ChronicleEvent[] = catalog.events as ChronicleEvent[];

type CompactBgmExtTuple = [
  string?,   // 0: dbId
  number?,   // 1: dbScore * 10
  number?,   // 2: dbVotes
  string?,   // 3: imdbId
  number?,   // 4: imdbScore * 10
  number?,   // 5: imdbVotes
  number?,   // 6: malId
  number?,   // 7: alId
  number?,   // 8: alScore (0..100)
  string?,   // 9: tmdb
  string?,   // 10: site
  string?,   // 11: wikiZhSlug
  string[]?, // 12: dbHonors
];

type CompactBgmArchiveRowV2 = [
  number,            // 0: bgmId
  string,            // 1: zh
  string,            // 2: ja (empty if same as zh)
  string,            // 3: en (empty if unavailable)
  string,            // 4: premiere (YYYY-MM-DD)
  string,            // 5: endDate
  number,            // 6: format index
  number,            // 7: season index
  number,            // 8: status flag (0=none, 1=FINISHED, 2=RELEASING)
  number,            // 9: sourceMat index
  number,            // 10: eps
  number,            // 11: dur (minutes)
  number,            // 12: score * 10
  number,            // 13: bgmVotes
  number,            // 14: bgmRank
  number,            // 15: studio index
  number[],          // 16: director indices -> people
  number[],          // 17: orig indices -> people
  number[],          // 18: music indices -> people
  number[],          // 19: cast indices -> people
  number[],          // 20: genre indices
  string[],          // 21: tags
  CompactBgmExtTuple,// 22: external IDs, ratings, links
  string,            // 23: summaryZh
  string,            // 24: summaryEn
];

interface CompactBgmArchivePackV2 {
  v: 2;
  source: string;
  formats: AnimeFormat[];
  seasons: string[];
  sources: string[];
  genres: string[];
  studios: string[];
  people: string[];
  rows: CompactBgmArchiveRowV2[];
}

export interface BgmArchiveExpansion {
  source: string;
  works: ChronicleWork[];
  events: ChronicleEvent[];
}

const FMT_ZH: Record<string, string> = {
  TV: "电视动画",
  Movie: "剧场版",
  OVA: "OVA",
  ONA: "网络动画",
  Short: "动画短片",
};

const FMT_JA: Record<string, string> = {
  TV: "TVアニメ",
  Movie: "劇場版",
  OVA: "OVA",
  ONA: "Webアニメ",
  Short: "短編アニメ",
};

const FMT_EN: Record<string, string> = {
  TV: "TV anime",
  Movie: "anime film",
  OVA: "OVA",
  ONA: "ONA",
  Short: "anime short",
};

function joinPeople(indices: number[], table: string[]): string | undefined {
  if (!indices || !indices.length) return undefined;
  const names = indices.map((idx) => table[idx]).filter(Boolean);
  return names.length ? names.join(" / ") : undefined;
}

function encodeWikiZhUrl(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  if (slug.startsWith("http://") || slug.startsWith("https://")) return slug;
  return `https://zh.wikipedia.org/wiki/${encodeURIComponent(slug).replace(/%2F/gi, "/")}`;
}

export function decodeBgmArchivePack(pack: CompactBgmArchivePackV2): BgmArchiveExpansion {
  const expandedWorks: ChronicleWork[] = new Array(pack.rows.length);
  const expandedEvents: ChronicleEvent[] = new Array(pack.rows.length);
  const people = pack.people ?? [];
  const seasons = pack.seasons ?? [];
  const sources = pack.sources ?? [];

  for (let i = 0; i < pack.rows.length; i++) {
    const r = pack.rows[i];
    const bgmId = r[0];
    const id = `bgm-arc-${bgmId}`;
    const zh = r[1];
    const ja = r[2] || zh;
    const en = r[3] || ja;
    const premiere = r[4];
    const endDate = r[5] || undefined;
    const year = Number(premiere.slice(0, 4)) || 2000;
    const format = pack.formats[r[6]] ?? "TV";
    const seasonRaw = seasons[r[7]];
    const season =
      seasonRaw === "WINTER" || seasonRaw === "SPRING" || seasonRaw === "SUMMER" || seasonRaw === "FALL"
        ? seasonRaw
        : undefined;
    const status = r[8] === 2 ? "RELEASING" : r[8] === 1 ? "FINISHED" : undefined;
    const sourceMat = sources[r[9]] || undefined;
    const eps = r[10] || undefined;
    const dur = r[11] || undefined;
    const score = r[12] > 0 ? r[12] / 10 : undefined;
    const bgmVotes = r[13] || undefined;
    const bgmRank = r[14] || undefined;
    const studio = pack.studios[r[15]] || undefined;
    const director = joinPeople(r[16], people);
    const orig = joinPeople(r[17], people);
    const music = joinPeople(r[18], people);
    const castNames = r[19]?.length ? r[19].map((pi) => people[pi]).filter(Boolean) : [];
    const cast = castNames.length ? castNames : undefined;
    const genres = r[20]?.length ? r[20].map((gi) => pack.genres[gi]).filter(Boolean) : undefined;
    const tags = r[21]?.length ? r[21] : undefined;

    const ext = r[22] ?? [];
    const dbId = ext[0] || undefined;
    const dbScore = ext[1] && ext[1] > 0 ? ext[1] / 10 : undefined;
    const dbVotes = ext[2] && ext[2] > 0 ? ext[2] : undefined;
    const imdbId = ext[3] || undefined;
    const imdbScore = ext[4] && ext[4] > 0 ? ext[4] / 10 : undefined;
    const imdbVotes = ext[5] && ext[5] > 0 ? ext[5] : undefined;
    const malId = ext[6] && ext[6] > 0 ? ext[6] : undefined;
    const alId = ext[7] && ext[7] > 0 ? ext[7] : undefined;
    const alScore = ext[8] && ext[8] > 0 ? ext[8] : undefined;
    const tmdb = ext[9] || undefined;
    const site = ext[10] || undefined;
    const wikiZh = encodeWikiZhUrl(ext[11]);
    const dbHonors = ext[12]?.length ? ext[12] : undefined;

    const summaryZh = r[23] || undefined;
    const summaryEn = r[24] || undefined;

    expandedWorks[i] = {
      id,
      zh,
      ja,
      en,
      premiere,
      endDate,
      season,
      status,
      format,
      eps,
      dur,
      studio,
      director,
      orig,
      music,
      cast,
      sourceMat,
      genres,
      score,
      bgmId,
      bgmVotes,
      bgmRank,
      dbId,
      dbScore,
      dbVotes,
      dbHonors,
      imdbId,
      imdbScore,
      imdbVotes,
      malId,
      alId,
      alScore,
      tmdb,
      site,
      wikiZh,
      tags,
      summaryZh,
      summaryEn,
      poster: `https://api.bgm.tv/v0/subjects/${bgmId}/image?type=common`,
      posterLarge: `https://api.bgm.tv/v0/subjects/${bgmId}/image?type=large`,
    };

    expandedEvents[i] = {
      id: `${id}-${year}`,
      work: id,
      year,
      date: premiere,
      zh: `${premiere} 首播（${FMT_ZH[format] ?? "动画"}）。`,
      ja: `${premiere} 公開・放送開始（${FMT_JA[format] ?? "アニメ"}）。`,
      en: `Premiered ${premiere} (${FMT_EN[format] ?? "anime"}).`,
      source: `https://bgm.tv/subject/${bgmId}`,
    };
  }

  return {
    source: pack.source,
    works: expandedWorks,
    events: expandedEvents,
  };
}

let cachedBgmArchivePromise: Promise<BgmArchiveExpansion | null> | null = null;

export function loadBgmArchivePack(): Promise<BgmArchiveExpansion | null> {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return Promise.resolve(null);
  }
  if (!cachedBgmArchivePromise) {
    cachedBgmArchivePromise = fetch("/data/anime-bgm-archive.json?v=2", { cache: "force-cache" })
      .then((res) => {
        if (!res.ok) return null;
        return res.json() as Promise<CompactBgmArchivePackV2>;
      })
      .then((pack) => (pack && pack.v === 2 && Array.isArray(pack.rows) ? decodeBgmArchivePack(pack) : null))
      .catch(() => null);
  }
  return cachedBgmArchivePromise;
}
