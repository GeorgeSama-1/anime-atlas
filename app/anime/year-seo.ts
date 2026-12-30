import type { Metadata } from "next";
import type { ChronicleEvent, ChronicleWork } from "./chronicle-archive";
import type { AnimePlace } from "./place-meta";
import {
  formatJapaneseEraYear,
  getAnimeEra,
  type AtlasLocale,
  type EraDescriptor,
} from "./era-meta";
import { getTerritorySnapshot, type TerritorySnapshot } from "./japan-geo-history";
import { localizeStudio } from "./studio-names";
import {
  SEO_LOCALES,
  getAtlasSiteBaseUrl,
  loadServerCatalog,
} from "./work-seo";

export const YEAR_MIN = 1917;
export const YEAR_MAX = 2026;

/** Exact 110 years (1917–2026) -> 110 × 3 languages = 330 trilingual year pages */
export const ATLAS_YEARS: readonly number[] = Array.from(
  { length: YEAR_MAX - YEAR_MIN + 1 },
  (_, idx) => YEAR_MIN + idx,
);

export function parseSeoYear(raw: string): number | null {
  if (!/^\d{4}$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < YEAR_MIN || num > YEAR_MAX) return null;
  return num;
}

export type YearSeoRecord = {
  year: number;
  era: EraDescriptor;
  territory: TerritorySnapshot;
  totalWorks: number;
  featuredWorks: ChronicleWork[];
  events: ChronicleEvent[];
  places: AnimePlace[];
  topStudios: Array<{ studio: string; count: number }>;
  nearbyYears: Array<{ year: number; count: number }>;
  prevYear: number | null;
  nextYear: number | null;
};

type YearIndexCache = {
  worksByYear: Map<number, ChronicleWork[]>;
  eventsByYear: Map<number, ChronicleEvent[]>;
};

let yearCache: YearIndexCache | null = null;

function getYearIndex(): YearIndexCache {
  if (yearCache) return yearCache;
  const catalog = loadServerCatalog();
  const worksByYear = new Map<number, ChronicleWork[]>();
  const eventsByYear = new Map<number, ChronicleEvent[]>();

  for (const w of catalog.allWorks) {
    const premYear = Number((w.premiere ?? "").slice(0, 4));
    const evs = catalog.eventsByWork.get(w.id) ?? [];
    const y = premYear >= YEAR_MIN && premYear <= YEAR_MAX ? premYear : evs[0]?.year;
    if (y && y >= YEAR_MIN && y <= YEAR_MAX) {
      const list = worksByYear.get(y);
      if (list) list.push(w);
      else worksByYear.set(y, [w]);
    }
  }

  for (const list of worksByYear.values()) {
    list.sort((a, b) => {
      const va = (a.dbVotes ?? 0) + (a.imdbVotes ?? 0) + (a.bgmVotes ?? 0);
      const vb = (b.dbVotes ?? 0) + (b.imdbVotes ?? 0) + (b.bgmVotes ?? 0);
      if (vb !== va) return vb - va;
      const sa = a.dbScore ?? a.imdbScore ?? a.score ?? 0;
      const sb = b.dbScore ?? b.imdbScore ?? b.score ?? 0;
      return sb - sa || a.id.localeCompare(b.id);
    });
  }

  for (const evList of catalog.eventsByWork.values()) {
    for (const ev of evList) {
      if (ev.year < YEAR_MIN || ev.year > YEAR_MAX) continue;
      const list = eventsByYear.get(ev.year);
      if (list) list.push(ev);
      else eventsByYear.set(ev.year, [ev]);
    }
  }

  for (const list of eventsByYear.values()) {
    list.sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id.localeCompare(b.id));
  }

  yearCache = { worksByYear, eventsByYear };
  return yearCache;
}

export function getYearSeoRecord(year: number): YearSeoRecord | null {
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) return null;
  const catalog = loadServerCatalog();
  const idx = getYearIndex();
  const era = getAnimeEra(year);
  const territory = getTerritorySnapshot(year);
  const yearWorks = idx.worksByYear.get(year) ?? [];
  const yearEvents = (idx.eventsByYear.get(year) ?? []).slice(0, 20);

  const studioCounts = new Map<string, number>();
  const placeMap = new Map<string, AnimePlace>();
  for (const w of yearWorks) {
    if (w.studio) {
      studioCounts.set(w.studio, (studioCounts.get(w.studio) ?? 0) + 1);
    }
    for (const pl of catalog.placesByWork.get(w.id) ?? []) {
      if (!placeMap.has(pl.id)) placeMap.set(pl.id, pl);
    }
  }

  const topStudios = [...studioCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([studio, count]) => ({ studio, count }));

  // Nearby populated years (helpful for sparse early cinema years 1918-1935)
  const nearbyYears: Array<{ year: number; count: number }> = [];
  for (let delta = -4; delta <= 4; delta++) {
    if (delta === 0) continue;
    const ny = year + delta;
    if (ny >= YEAR_MIN && ny <= YEAR_MAX) {
      const cnt = idx.worksByYear.get(ny)?.length ?? 0;
      if (cnt > 0) nearbyYears.push({ year: ny, count: cnt });
    }
  }

  return {
    year,
    era,
    territory,
    totalWorks: yearWorks.length,
    featuredWorks: yearWorks.slice(0, 24),
    events: yearEvents,
    places: [...placeMap.values()].slice(0, 12),
    topStudios,
    nearbyYears: nearbyYears.slice(0, 6),
    prevYear: year > YEAR_MIN ? year - 1 : null,
    nextYear: year < YEAR_MAX ? year + 1 : null,
  };
}

export function buildYearOverview(record: YearSeoRecord, locale: AtlasLocale): string {
  const { year, era, totalWorks, featuredWorks, places, topStudios } = record;
  const imperial = formatJapaneseEraYear(year, locale);
  const sampleTitles = featuredWorks.slice(0, 3).map((w) => w[locale]);
  const leadStudio = topStudios[0] ? localizeStudio(topStudios[0].studio, locale) : "";

  if (locale === "ja") {
    const titleBit = sampleTitles.length
      ? `代表作に『${sampleTitles.join("』『")}』など。`
      : `${era.ja}期（${era.start}〜${era.end}年）の日本アニメ黎明・変遷の記録。`;
    const placeBit =
      places.length > 0 ? `関連する実在聖地・制作拠点 ${places.length} カ所も収録。` : "";
    return `${year}年（${imperial}）の日本アニメ年表アーカイブ。${totalWorks > 0 ? `全${totalWorks}作品を収録し、` : ""}${titleBit}${leadStudio ? `主な制作会社：${leadStudio}。` : ""}${placeBit}`;
  }

  if (locale === "en") {
    const titleBit = sampleTitles.length
      ? `Notable releases include ${sampleTitles.join(", ")}.`
      : `Part of the ${era.en} period (${era.start}–${era.end}) in Japanese animation history.`;
    const placeBit =
      places.length > 0 ? ` Features ${places.length} mapped pilgrimage and studio sites.` : "";
    return `Japanese anime chronology for ${year} (${imperial}). ${totalWorks > 0 ? `${totalWorks} archived titles. ` : ""}${titleBit}${placeBit}`;
  }

  const titleBit = sampleTitles.length
    ? `代表作包括《${sampleTitles.join("》《")}》等。`
    : `处于「${era.zh}」（${era.start}—${era.end}）历史时期。`;
  const placeBit =
    places.length > 0 ? `同步关联 ${places.length} 处真实取景与制作地点。` : "";
  return `${year} 年（${imperial}）日本动画与漫画编年史档案。${totalWorks > 0 ? `共收录 ${totalWorks} 部作品，` : ""}${titleBit}${leadStudio ? `代表制作社：${leadStudio}。` : ""}${placeBit}`;
}

export function buildYearSeoMetadata(
  record: YearSeoRecord,
  locale: AtlasLocale,
): Metadata {
  const { year, era } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const imperial = formatJapaneseEraYear(year, locale);
  const canonicalPath = `/anime/${locale}/years/${year}`;

  const title =
    locale === "zh"
      ? `${year}年日本动漫编年史（${imperial} · ${era.zh}）| 动漫志`
      : locale === "ja"
        ? `${year}年（${imperial}）日本アニメ年表・代表作 | アニメ誌`
        : `${year} in Japanese Anime (${imperial} · ${era.en}) | Anime Atlas`;

  const rawDesc = buildYearOverview(record, locale);
  const description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}…` : rawDesc;
  const ogLocale = locale === "zh" ? "zh_CN" : locale === "ja" ? "ja_JP" : "en_US";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}${canonicalPath}`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh/years/${year}`,
        ja: `${baseUrl}/anime/ja/years/${year}`,
        en: `${baseUrl}/anime/en/years/${year}`,
        "x-default": `${baseUrl}/anime/en/years/${year}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${canonicalPath}`,
      type: "website",
      locale: ogLocale,
      siteName:
        locale === "ja"
          ? "アニメ誌 · Anime Atlas"
          : locale === "zh"
            ? "动漫志 · Anime Atlas"
            : "Anime Atlas",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export function buildYearJsonLd(
  record: YearSeoRecord,
  locale: AtlasLocale,
): Record<string, unknown> {
  const { year, featuredWorks } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const pageUrl = `${baseUrl}/anime/${locale}/years/${year}`;
  const description = buildYearOverview(record, locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name:
          locale === "zh"
            ? `${year}年日本动漫编年史`
            : locale === "ja"
              ? `${year}年の日本アニメ年表`
              : `${year} in Japanese Anime`,
        description,
        inLanguage: locale === "zh" ? "zh-Hans" : locale,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: featuredWorks.length,
          itemListElement: featuredWorks.slice(0, 12).map((w, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: w[locale],
            url: `${baseUrl}/anime/${locale}/works/${encodeURIComponent(w.id)}`,
          })),
        },
      },
      {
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
            name: String(year),
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function getAllYearStaticParams(): Array<{ lang: AtlasLocale; year: string }> {
  const params: Array<{ lang: AtlasLocale; year: string }> = [];
  for (const lang of SEO_LOCALES) {
    for (const y of ATLAS_YEARS) {
      params.push({ lang, year: String(y) });
    }
  }
  return params;
}
