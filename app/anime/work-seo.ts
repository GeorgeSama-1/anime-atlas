import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import {
  decodeBgmArchivePack,
  events as curatedEvents,
  works as curatedWorks,
  type ChronicleEvent,
  type ChronicleWork,
  type CompactBgmArchivePackV2,
} from "./chronicle-data";
import {
  places,
  pilgrimageRoutes,
  type AnimePlace,
  type PilgrimageRoute,
} from "./place-data";
import {
  FORMAT_LABELS,
  GENRE_LABELS,
  formatJapaneseEraYear,
  getAnimeEra,
  type AtlasLocale,
} from "./era-meta";
import { localizePeople } from "./people-i18n";
import { localizeStudio } from "./studio-names";
import { cityTrails, type CityTrail } from "./city-trails";

export const SEO_LOCALES: readonly AtlasLocale[] = ["zh", "ja", "en"] as const;

export function parseSeoLocale(raw: string): AtlasLocale | null {
  if (raw === "zh" || raw === "ja" || raw === "en") return raw;
  return null;
}

export function getAtlasSiteBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//.test(envUrl)) {
    return envUrl.replace(/\/+$/, "");
  }
  return "https://geohu.com";
}

export type ServerCatalogCache = {
  allWorks: ChronicleWork[];
  workById: Map<string, ChronicleWork>;
  eventsByWork: Map<string, ChronicleEvent[]>;
  placesByWork: Map<string, AnimePlace[]>;
  curatedWorkIds: Set<string>;
  indexableWorkIds: string[];
  topPrebuildWorkIds: string[];
};

let serverCache: ServerCatalogCache | null = null;

export function loadServerCatalog(): ServerCatalogCache {
  if (serverCache) return serverCache;

  const curatedWorkIds = new Set(curatedWorks.map((w) => w.id));
  let archiveWorks: ChronicleWork[] = [];
  let archiveEvents: ChronicleEvent[] = [];

  try {
    const archivePath = join(process.cwd(), "public", "data", "anime-bgm-archive.json");
    const pack = JSON.parse(readFileSync(archivePath, "utf8")) as CompactBgmArchivePackV2;
    if (pack && pack.v === 2 && Array.isArray(pack.rows)) {
      const decoded = decodeBgmArchivePack(pack);
      archiveWorks = decoded.works;
      archiveEvents = decoded.events;
    }
  } catch {
    // Graceful fallback to curated works if archive file is absent in test env
  }

  const allWorks = [...curatedWorks, ...archiveWorks];
  const workById = new Map<string, ChronicleWork>(allWorks.map((w) => [w.id, w]));

  const eventsByWork = new Map<string, ChronicleEvent[]>();
  for (const ev of [...curatedEvents, ...archiveEvents]) {
    const list = eventsByWork.get(ev.work);
    if (list) list.push(ev);
    else eventsByWork.set(ev.work, [ev]);
  }
  for (const list of eventsByWork.values()) {
    list.sort((a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""));
  }

  const placesByWork = new Map<string, AnimePlace[]>();
  for (const place of places) {
    for (const wid of place.workIds) {
      const list = placesByWork.get(wid);
      if (list) list.push(place);
      else placesByWork.set(wid, [place]);
    }
  }

  // Tier-1 SEO indexable works: all curated works + any archive work with real pilgrimage spots
  const indexableSet = new Set<string>(curatedWorks.map((w) => w.id));
  for (const wid of placesByWork.keys()) {
    if (workById.has(wid)) indexableSet.add(wid);
  }
  const indexableWorkIds = [...indexableSet];

  // Top prebuild works: prioritize works with pilgrimage spots & highest community votes
  const topPrebuildWorkIds = [...indexableWorkIds]
    .sort((a, b) => {
      const pa = placesByWork.get(a)?.length ?? 0;
      const pb = placesByWork.get(b)?.length ?? 0;
      if ((pb > 0) !== (pa > 0)) return pb > 0 ? 1 : -1;
      const wa = workById.get(a);
      const wb = workById.get(b);
      const va = (wa?.dbVotes ?? 0) + (wa?.imdbVotes ?? 0) + (wa?.bgmVotes ?? 0);
      const vb = (wb?.dbVotes ?? 0) + (wb?.imdbVotes ?? 0) + (wb?.bgmVotes ?? 0);
      return vb - va;
    })
    .slice(0, 60);

  serverCache = {
    allWorks,
    workById,
    eventsByWork,
    placesByWork,
    curatedWorkIds,
    indexableWorkIds,
    topPrebuildWorkIds,
  };
  return serverCache;
}

export type WorkSeoRecord = {
  work: ChronicleWork;
  year: number;
  events: ChronicleEvent[];
  places: AnimePlace[];
  routes: PilgrimageRoute[];
  trails: CityTrail[];
  relatedWorks: ChronicleWork[];
  indexable: boolean;
};

export function getIndexableSeoWorkIds(): string[] {
  return loadServerCatalog().indexableWorkIds;
}

export function getTopPrebuildWorkIds(): string[] {
  return loadServerCatalog().topPrebuildWorkIds;
}

export function getWorkSeoRecord(workId: string): WorkSeoRecord | null {
  const cache = loadServerCatalog();
  const work = cache.workById.get(workId);
  if (!work) return null;

  const workEvents = cache.eventsByWork.get(workId) ?? [];
  const year =
    Number((work.premiere ?? "").slice(0, 4)) ||
    workEvents[0]?.year ||
    2000;
  const workPlaces = cache.placesByWork.get(workId) ?? [];
  const placeIds = new Set(workPlaces.map((p) => p.id));

  const routes = pilgrimageRoutes.filter((rt) =>
    rt.stops.some((sid) => placeIds.has(sid)),
  );
  const trails = cityTrails.filter((tr) =>
    tr.works.includes(workId as (typeof tr.works)[number]),
  );

  // Related works: share pilgrimage locations or same studio (up to 6)
  const relatedScore = new Map<string, number>();
  for (const pl of workPlaces) {
    for (const wid of pl.workIds) {
      if (wid !== workId && cache.curatedWorkIds.has(wid)) {
        relatedScore.set(wid, (relatedScore.get(wid) ?? 0) + 5);
      }
    }
  }
  if (work.studio) {
    for (const other of curatedWorks) {
      if (other.id !== workId && other.studio === work.studio) {
        relatedScore.set(other.id, (relatedScore.get(other.id) ?? 0) + 2);
      }
    }
  }
  const relatedWorks = [...relatedScore.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      const wa = cache.workById.get(a[0]);
      const wb = cache.workById.get(b[0]);
      return (wb?.dbVotes ?? wb?.bgmVotes ?? 0) - (wa?.dbVotes ?? wa?.bgmVotes ?? 0);
    })
    .slice(0, 6)
    .map(([id]) => cache.workById.get(id)!)
    .filter(Boolean);

  const indexable = cache.curatedWorkIds.has(workId) || workPlaces.length > 0;

  return {
    work,
    year,
    events: workEvents,
    places: workPlaces,
    routes,
    trails,
    relatedWorks,
    indexable,
  };
}

function uniqueCities(workPlaces: AnimePlace[], locale: AtlasLocale): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const pl of workPlaces) {
    const label = locale === "zh" ? pl.cityZh : locale === "ja" ? pl.cityJa : pl.cityEn;
    if (label && !seen.has(label)) {
      seen.add(label);
      out.push(label);
    }
  }
  return out;
}

/**
 * Generates clean, factual, language-pure synopsis / meta descriptions for all 3 locales.
 * Crucial: `chronicle.json` has 0 `summaryJa` entries today, so `ja` builds a natural
 * structured Japanese overview strictly from verified metadata (zero leaked ZH/EN copy).
 */
export function buildWorkLocalizedOverview(
  record: WorkSeoRecord,
  locale: AtlasLocale,
): string {
  const { work, year, places: workPlaces } = record;
  const studio = localizeStudio(work.studio, locale);
  const director = localizePeople(work.director, locale);
  const fmt = work.format ? (FORMAT_LABELS[work.format]?.[locale] ?? work.format) : "";
  const cities = uniqueCities(workPlaces, locale).slice(0, 3);
  const eraYear = formatJapaneseEraYear(year, locale);

  if (locale === "ja") {
    if (work.summaryJa) return work.summaryJa;
    const headBits = [
      `${year}年（${eraYear}）`,
      fmt,
      studio ? `制作：${studio}` : "",
      director ? `監督：${director}` : "",
    ].filter(Boolean);
    const placeBit =
      workPlaces.length > 0
        ? `${cities.length ? `${cities.join("・")}など` : ""}実在する聖地・関連スポット${workPlaces.length}カ所の地図座標・アクセス・巡礼ルートを収録。`
        : "日本アニメ百年年表における位置づけと、多プラットフォーム（Douban・IMDb・Bangumi・AniList）の評価比較・主要スタッフ情報を収録。";
    const scoreBits = [
      work.score ? `Bangumi ${work.score.toFixed(1)}` : "",
      work.imdbScore ? `IMDb ${work.imdbScore.toFixed(1)}` : "",
      work.dbScore ? `Douban ${work.dbScore.toFixed(1)}` : "",
    ].filter(Boolean);
    return `『${work.ja}』（${headBits.join("・")}）。${placeBit}${scoreBits.length ? ` 評価目安：${scoreBits.join(" / ")}。` : ""}`;
  }

  if (locale === "en") {
    if (work.summaryEn) return work.summaryEn;
    const headBits = [
      String(year),
      fmt,
      studio ? `by ${studio}` : "",
      director ? `directed by ${director}` : "",
    ].filter(Boolean);
    const placeBit =
      workPlaces.length > 0
        ? `Includes ${workPlaces.length} mapped real-world pilgrimage sites${cities.length ? ` across ${cities.join(", ")}` : ""}, routes, and coordinates.`
        : "Explore broadcast history, studio credits, and multi-platform ratings (IMDb, Douban, Bangumi, AniList) in the Anime Atlas.";
    return `${work.en} (${headBits.join(" · ")}). ${placeBit}`;
  }

  if (work.summaryZh) return work.summaryZh;
  const headBits = [
    `${year}年（${eraYear}）`,
    fmt,
    studio ? `${studio}制作` : "",
    director ? `导演：${director}` : "",
  ].filter(Boolean);
  const placeBit =
    workPlaces.length > 0
      ? `收录${cities.length ? `${cities.join("、")}等` : ""} ${workPlaces.length} 处真实取景与制作地点坐标、路线与实景档案。`
      : "收录作品编年记录、主创档案与豆瓣、IMDb、Bangumi、AniList 多平台评分对比。";
  return `《${work.zh}》（${headBits.join(" · ")}）。${placeBit}`;
}

export function buildWorkSeoMetadata(
  record: WorkSeoRecord,
  locale: AtlasLocale,
): Metadata {
  const { work, year, places: workPlaces } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const encodedId = encodeURIComponent(work.id);
  const canonicalPath = `/anime/${locale}/works/${encodedId}`;
  const hasPlaces = workPlaces.length > 0;

  const title =
    locale === "zh"
      ? hasPlaces
        ? `《${work.zh}》(${year}) 圣地巡礼地图与评分档案 | 动漫志`
        : `《${work.zh}》(${year}) 动画档案与多平台评分 | 动漫志`
      : locale === "ja"
        ? hasPlaces
          ? `『${work.ja}』(${year}) 聖地巡礼マップ・評価比較 | アニメ誌`
          : `『${work.ja}』(${year}) 作品データ・評価比較 | アニメ誌`
        : hasPlaces
          ? `${work.en} (${year}) — Anime Pilgrimage Map & Ratings | Anime Atlas`
          : `${work.en} (${year}) — Anime Dossier & Ratings | Anime Atlas`;

  const rawDesc = buildWorkLocalizedOverview(record, locale);
  const description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}…` : rawDesc;

  const ogLocale =
    locale === "zh" ? "zh_CN" : locale === "ja" ? "ja_JP" : "en_US";

  return {
    title,
    description,
    robots: record.indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: {
      canonical: `${baseUrl}${canonicalPath}`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh/works/${encodedId}`,
        ja: `${baseUrl}/anime/ja/works/${encodedId}`,
        en: `${baseUrl}/anime/en/works/${encodedId}`,
        "x-default": `${baseUrl}/anime/en/works/${encodedId}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${canonicalPath}`,
      type: "article",
      locale: ogLocale,
      siteName: locale === "ja" ? "アニメ誌 · Anime Atlas" : locale === "zh" ? "动漫志 · Anime Atlas" : "Anime Atlas",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildWorkJsonLd(
  record: WorkSeoRecord,
  locale: AtlasLocale,
): Record<string, unknown> {
  const { work, year, places: workPlaces } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const encodedId = encodeURIComponent(work.id);
  const pageUrl = `${baseUrl}/anime/${locale}/works/${encodedId}`;
  const isMovie = work.format === "Movie";
  const studio = localizeStudio(work.studio, locale);
  const director = localizePeople(work.director, locale);
  const description = buildWorkLocalizedOverview(record, locale);

  const scores = [
    work.dbScore,
    work.imdbScore,
    work.score,
    work.alScore ? work.alScore / 10 : undefined,
  ].filter((v): v is number => typeof v === "number" && v > 0 && v <= 10);
  const totalVotes = (work.dbVotes ?? 0) + (work.imdbVotes ?? 0) + (work.bgmVotes ?? 0);

  const workEntity: Record<string, unknown> = {
    "@type": isMovie ? "Movie" : "TVSeries",
    "@id": `${pageUrl}#work`,
    url: pageUrl,
    name: work[locale],
    alternateName: [...new Set([work.ja, work.zh, work.en].filter((t) => t && t !== work[locale]))],
    description,
    datePublished: work.premiere ?? String(year),
    inLanguage: "ja",
    genre: (work.genres ?? []).map((g) => GENRE_LABELS[g]?.[locale] ?? g),
  };

  if (work.poster) workEntity.image = work.poster;
  if (studio) {
    workEntity.productionCompany = { "@type": "Organization", name: studio };
  }
  if (director) {
    workEntity.director = { "@type": "Person", name: director };
  }
  if (work.eps && !isMovie) {
    workEntity.numberOfEpisodes = work.eps;
  }
  if (scores.length > 0 && totalVotes > 0) {
    const avg = scores.reduce((sum, v) => sum + v, 0) / scores.length;
    workEntity.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(avg.toFixed(2)),
      bestRating: 10,
      worstRating: 1,
      ratingCount: totalVotes,
    };
  }
  if (workPlaces.length > 0) {
    workEntity.contentLocation = workPlaces.slice(0, 12).map((pl) => ({
      "@type": "Place",
      name: pl[locale],
      alternateName: pl.ja,
      address: {
        "@type": "PostalAddress",
        addressLocality: locale === "zh" ? pl.cityZh : locale === "ja" ? pl.cityJa : pl.cityEn,
        addressCountry: "JP",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: pl.coords[1],
        longitude: pl.coords[0],
      },
    }));
  }

  const era = getAnimeEra(year);

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "zh" ? "动漫志" : locale === "ja" ? "アニメ誌" : "Anime Atlas",
        item: `${baseUrl}/anime/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `${year} · ${locale === "zh" ? era.zh : locale === "ja" ? era.ja : era.en}`,
        item: `${baseUrl}/anime/${locale}/years/${year}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: work[locale],
        item: pageUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [workEntity, breadcrumb],
  };
}
