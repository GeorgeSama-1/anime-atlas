import type { Metadata } from "next";
import type { ChronicleWork } from "./chronicle-archive";
import { places, pilgrimageRoutes, type AnimePlace, type PilgrimageRoute } from "./place-data";
import { getPlacePhotos, type PlacePhoto } from "./place-photos";
import {
  cityTrails,
  resolveTrail,
  trailStops,
  TRANSPORT_MODE_LABELS,
  type CityTrail,
} from "./city-trails";
import { buildRouteExecutionPlan, type RouteExecutionPlan } from "./route-planner";
import type { AtlasLocale } from "./era-meta";
import {
  SEO_LOCALES,
  getAtlasSiteBaseUrl,
  loadServerCatalog,
} from "./work-seo";

export function slugifyCityEn(cityEn: string): string {
  return cityEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type CitySummary = {
  slug: string;
  cityEn: string;
  cityZh: string;
  cityJa: string;
  regionEn: string;
  regionZh: string;
  regionJa: string;
  places: AnimePlace[];
  photoCount: number;
};

type RouteCityCache = {
  placeById: Map<string, AnimePlace>;
  routeById: Map<string, PilgrimageRoute>;
  cityBySlug: Map<string, CitySummary>;
  featuredRouteIds: string[];
  featuredCitySlugs: string[];
};

let rcCache: RouteCityCache | null = null;

function getRouteCityCache(): RouteCityCache {
  if (rcCache) return rcCache;

  const placeById = new Map<string, AnimePlace>(places.map((p) => [p.id, p]));
  const routeById = new Map<string, PilgrimageRoute>();
  for (const tr of cityTrails) routeById.set(tr.id, tr);
  for (const rt of pilgrimageRoutes) {
    if (!routeById.has(rt.id)) routeById.set(rt.id, rt);
  }

  const cityBySlug = new Map<string, CitySummary>();
  for (const p of places) {
    const slug = slugifyCityEn(p.cityEn);
    const existing = cityBySlug.get(slug);
    const hasPhoto = getPlacePhotos(p.id).length > 0 ? 1 : 0;
    if (existing) {
      existing.places.push(p);
      existing.photoCount += hasPhoto;
    } else {
      cityBySlug.set(slug, {
        slug,
        cityEn: p.cityEn,
        cityZh: p.cityZh,
        cityJa: p.cityJa,
        regionEn: p.regionEn,
        regionZh: p.regionZh,
        regionJa: p.regionJa,
        places: [p],
        photoCount: hasPhoto,
      });
    }
  }

  // Scope for Issue #3: exactly 30 curated entities × 3 languages = 90 static pages
  // 10 curated title routes (30 pages) + 20 top pilgrimage cities (60 pages) = 90 pages
  const featuredRouteIds = cityTrails.map((tr) => tr.id);
  const targetCityCount = Math.max(0, 30 - featuredRouteIds.length);
  const featuredCitySlugs = [...cityBySlug.values()]
    .sort(
      (a, b) =>
        b.places.length - a.places.length ||
        b.photoCount - a.photoCount ||
        a.cityEn.localeCompare(b.cityEn),
    )
    .slice(0, targetCityCount)
    .map((c) => c.slug);

  rcCache = {
    placeById,
    routeById,
    cityBySlug,
    featuredRouteIds,
    featuredCitySlugs,
  };
  return rcCache;
}

export function getFeaturedRouteIds(): string[] {
  return getRouteCityCache().featuredRouteIds;
}

export function getFeaturedCitySlugs(): string[] {
  return getRouteCityCache().featuredCitySlugs;
}

export function getAllRouteStaticParams(): Array<{ lang: AtlasLocale; id: string }> {
  const ids = getFeaturedRouteIds();
  const out: Array<{ lang: AtlasLocale; id: string }> = [];
  for (const lang of SEO_LOCALES) {
    for (const id of ids) out.push({ lang, id });
  }
  return out;
}

export function getAllCityStaticParams(): Array<{ lang: AtlasLocale; slug: string }> {
  const slugs = getFeaturedCitySlugs();
  const out: Array<{ lang: AtlasLocale; slug: string }> = [];
  for (const lang of SEO_LOCALES) {
    for (const slug of slugs) out.push({ lang, slug });
  }
  return out;
}

export type RouteSeoRecord = {
  route: PilgrimageRoute;
  trail: CityTrail | null;
  stops: AnimePlace[];
  optionalStops: AnimePlace[];
  works: ChronicleWork[];
  relatedCities: CitySummary[];
  indexable: boolean;
};

export function getRouteSeoRecord(routeId: string): RouteSeoRecord | null {
  const cache = getRouteCityCache();
  const trail = resolveTrail(routeId) ?? null;
  const route = trail ?? cache.routeById.get(routeId);
  if (!route) return null;

  const stops = trail
    ? trailStops(trail)
    : route.stops
        .map((sid) => cache.placeById.get(sid))
        .filter((p): p is AnimePlace => Boolean(p));

  const optionalStops = trail
    ? trail.visits
        .filter((v) => v.priority === "optional")
        .map((v) => cache.placeById.get(v.id))
        .filter((p): p is AnimePlace => Boolean(p))
    : [];

  const catalog = loadServerCatalog();
  const workIds = new Set<string>();
  if (trail) {
    for (const wid of trail.works) workIds.add(wid);
  }
  for (const st of [...stops, ...optionalStops]) {
    for (const wid of st.workIds) workIds.add(wid);
  }
  const works = [...workIds]
    .map((id) => catalog.workById.get(id))
    .filter((w): w is ChronicleWork => Boolean(w))
    .sort(
      (a, b) =>
        (b.dbVotes ?? b.bgmVotes ?? 0) - (a.dbVotes ?? a.bgmVotes ?? 0),
    )
    .slice(0, 12);

  const cityMap = new Map<string, CitySummary>();
  for (const st of stops) {
    const slug = slugifyCityEn(st.cityEn);
    const city = cache.cityBySlug.get(slug);
    if (city && !cityMap.has(slug)) cityMap.set(slug, city);
  }

  return {
    route,
    trail,
    stops,
    optionalStops,
    works,
    relatedCities: [...cityMap.values()],
    indexable: cache.featuredRouteIds.includes(route.id) || cache.routeById.has(route.id),
  };
}

export function getRoutePlanForLocale(
  record: RouteSeoRecord,
  locale: AtlasLocale,
): RouteExecutionPlan {
  return buildRouteExecutionPlan(
    record.route,
    record.stops,
    locale,
    record.trail,
  );
}

export function buildRouteSeoMetadata(
  record: RouteSeoRecord,
  locale: AtlasLocale,
): Metadata {
  const { route, trail, stops } = record;
  const plan = getRoutePlanForLocale(record, locale);
  const baseUrl = getAtlasSiteBaseUrl();
  const encoded = encodeURIComponent(route.id);
  const canonicalPath = `/anime/${locale}/routes/${encoded}`;
  const modeLabel = trail ? TRANSPORT_MODE_LABELS[trail.transportMode][locale] : "";

  const title =
    locale === "zh"
      ? `${route.zh} · 圣地巡礼路线与地图导航 | 动漫志`
      : locale === "ja"
        ? `${route.ja}｜聖地巡礼ルート・所要時間・地図案内 | アニメ誌`
        : `${route.en} — Anime Pilgrimage Route & Map Guide | Anime Atlas`;

  const theme =
    locale === "zh" ? route.themeZh : locale === "ja" ? route.themeJa : route.themeEn;
  const rawDesc =
    locale === "zh"
      ? `${theme} 共 ${stops.length} 站，预计 ${plan.durationLabel}（${plan.walkDistanceLabel}），支持 Google Maps 导航与 GPX/KML 导出。`
      : locale === "ja"
        ? `${theme}${modeLabel ? `（${modeLabel}）` : ""} 全${stops.length}地点・目安${plan.durationLabel}（${plan.walkDistanceLabel}）。Googleマップ経路・GPX/KML出力対応。`
        : `${theme} ${stops.length} stops, ${plan.durationLabel} (${plan.walkDistanceLabel}). Google Maps directions and GPX/KML export included.`;
  const description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}…` : rawDesc;
  const ogLocale = locale === "zh" ? "zh_CN" : locale === "ja" ? "ja_JP" : "en_US";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}${canonicalPath}`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh/routes/${encoded}`,
        ja: `${baseUrl}/anime/ja/routes/${encoded}`,
        en: `${baseUrl}/anime/en/routes/${encoded}`,
        "x-default": `${baseUrl}/anime/en/routes/${encoded}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${canonicalPath}`,
      type: "article",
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

export function buildRouteJsonLd(
  record: RouteSeoRecord,
  locale: AtlasLocale,
): Record<string, unknown> {
  const { route, stops } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const encoded = encodeURIComponent(route.id);
  const pageUrl = `${baseUrl}/anime/${locale}/routes/${encoded}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristTrip",
        "@id": `${pageUrl}#trip`,
        url: pageUrl,
        name: route[locale],
        description:
          locale === "zh" ? route.themeZh : locale === "ja" ? route.themeJa : route.themeEn,
        itinerary: {
          "@type": "ItemList",
          numberOfItems: stops.length,
          itemListElement: stops.map((st, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            item: {
              "@type": "Place",
              name: st[locale],
              alternateName: st.ja,
              geo: {
                "@type": "GeoCoordinates",
                latitude: st.coords[1],
                longitude: st.coords[0],
              },
            },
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
            name: route[locale],
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export type CitySeoRecord = {
  city: CitySummary;
  places: AnimePlace[];
  heroPhotos: Array<{ place: AnimePlace; photo: PlacePhoto }>;
  works: ChronicleWork[];
  routes: PilgrimageRoute[];
  featuredOtherCities: CitySummary[];
  indexable: boolean;
};

export function getCitySeoRecord(slug: string): CitySeoRecord | null {
  const cache = getRouteCityCache();
  const city = cache.cityBySlug.get(slug.toLowerCase());
  if (!city) return null;

  const catalog = loadServerCatalog();
  const placeIds = new Set(city.places.map((p) => p.id));

  const heroPhotos: Array<{ place: AnimePlace; photo: PlacePhoto }> = [];
  for (const p of city.places) {
    const first = getPlacePhotos(p.id)[0];
    if (first) heroPhotos.push({ place: p, photo: first });
    if (heroPhotos.length >= 6) break;
  }

  const workFreq = new Map<string, number>();
  for (const p of city.places) {
    for (const wid of p.workIds) {
      workFreq.set(wid, (workFreq.get(wid) ?? 0) + 1);
    }
  }
  const works = [...workFreq.entries()]
    .map(([id, cnt]) => ({ work: catalog.workById.get(id), cnt }))
    .filter((x): x is { work: ChronicleWork; cnt: number } => Boolean(x.work))
    .sort(
      (a, b) =>
        b.cnt - a.cnt ||
        (b.work.dbVotes ?? b.work.bgmVotes ?? 0) -
          (a.work.dbVotes ?? a.work.bgmVotes ?? 0),
    )
    .slice(0, 18)
    .map((x) => x.work);

  const routes = [...cache.routeById.values()].filter((rt) =>
    rt.stops.some((sid) => placeIds.has(sid)),
  );

  const featuredOtherCities = cache.featuredCitySlugs
    .filter((s) => s !== city.slug)
    .slice(0, 8)
    .map((s) => cache.cityBySlug.get(s)!)
    .filter(Boolean);

  return {
    city,
    places: city.places,
    heroPhotos,
    works,
    routes,
    featuredOtherCities,
    indexable: cache.featuredCitySlugs.includes(city.slug) || city.places.length >= 3,
  };
}

export function buildCitySeoMetadata(
  record: CitySeoRecord,
  locale: AtlasLocale,
): Metadata {
  const { city, places: cityPlaces, works, routes } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const encoded = encodeURIComponent(city.slug);
  const canonicalPath = `/anime/${locale}/cities/${encoded}`;
  const cityName =
    locale === "zh" ? city.cityZh : locale === "ja" ? city.cityJa : city.cityEn;
  const regionName =
    locale === "zh" ? city.regionZh : locale === "ja" ? city.regionJa : city.regionEn;
  const topWorkNames = works.slice(0, 3).map((w) => w[locale]);

  const title =
    locale === "zh"
      ? `${cityName}动漫圣地巡礼地图（${cityPlaces.length} 处取景地与路线）| 动漫志`
      : locale === "ja"
        ? `${cityName}のアニメ聖地巡礼マップ（${cityPlaces.length}カ所・巡礼ルート）| アニメ誌`
        : `${cityName} Anime Pilgrimage Map (${cityPlaces.length} Locations & Routes) | Anime Atlas`;

  const rawDesc =
    locale === "zh"
      ? `${regionName}・${cityName}收录 ${cityPlaces.length} 处真实动漫取景地与制作地${routes.length ? `、${routes.length} 条巡礼路线` : ""}${topWorkNames.length ? `，涵盖《${topWorkNames.join("》《")}》等作品。` : "。"}`
      : locale === "ja"
        ? `${regionName}・${cityName}のアニメ聖地・関連スポット${cityPlaces.length}カ所${routes.length ? `と巡礼ルート${routes.length}本` : ""}を地図座標付きで収録${topWorkNames.length ? `（『${topWorkNames.join("』『")}』ほか）` : ""}。`
        : `Explore ${cityPlaces.length} verified anime pilgrimage locations${routes.length ? ` and ${routes.length} routes` : ""} in ${cityName} (${regionName})${topWorkNames.length ? `, featuring ${topWorkNames.join(", ")}` : ""}.`;
  const description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}…` : rawDesc;
  const ogLocale = locale === "zh" ? "zh_CN" : locale === "ja" ? "ja_JP" : "en_US";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}${canonicalPath}`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh/cities/${encoded}`,
        ja: `${baseUrl}/anime/ja/cities/${encoded}`,
        en: `${baseUrl}/anime/en/cities/${encoded}`,
        "x-default": `${baseUrl}/anime/en/cities/${encoded}`,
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

export function buildCityJsonLd(
  record: CitySeoRecord,
  locale: AtlasLocale,
): Record<string, unknown> {
  const { city, places: cityPlaces } = record;
  const baseUrl = getAtlasSiteBaseUrl();
  const encoded = encodeURIComponent(city.slug);
  const pageUrl = `${baseUrl}/anime/${locale}/cities/${encoded}`;
  const cityName =
    locale === "zh" ? city.cityZh : locale === "ja" ? city.cityJa : city.cityEn;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#city`,
        url: pageUrl,
        name:
          locale === "zh"
            ? `${cityName}动漫圣地巡礼地图`
            : locale === "ja"
              ? `${cityName}のアニメ聖地巡礼マップ`
              : `${cityName} Anime Pilgrimage Map`,
        about: {
          "@type": "City",
          name: cityName,
          alternateName: city.cityJa,
          addressCountry: "JP",
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: cityPlaces.length,
          itemListElement: cityPlaces.slice(0, 15).map((pl, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            item: {
              "@type": "Place",
              name: pl[locale],
              alternateName: pl.ja,
              geo: {
                "@type": "GeoCoordinates",
                latitude: pl.coords[1],
                longitude: pl.coords[0],
              },
            },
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
            name: cityName,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
