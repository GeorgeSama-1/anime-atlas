import type { MetadataRoute } from "next";
import {
  SEO_LOCALES,
  getAtlasSiteBaseUrl,
  getIndexableSeoWorkIds,
} from "./anime/work-seo";
import { ATLAS_YEARS } from "./anime/year-seo";
import {
  getFeaturedCitySlugs,
  getFeaturedRouteIds,
} from "./anime/route-city-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getAtlasSiteBaseUrl();
  const lastModified = new Date("2026-12-30");

  const homeLanguages = {
    "zh-Hans": `${baseUrl}/anime/zh`,
    ja: `${baseUrl}/anime/ja`,
    en: `${baseUrl}/anime/en`,
    "x-default": `${baseUrl}/anime`,
  };

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/anime`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: homeLanguages },
    },
    ...SEO_LOCALES.map((locale) => ({
      url: `${baseUrl}/anime/${locale}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.95,
      alternates: { languages: homeLanguages },
    })),
  ];

  // Issue #2: 110 years (1917–2026) × 3 languages = 330 trilingual year pages
  for (const year of ATLAS_YEARS) {
    const languages = {
      "zh-Hans": `${baseUrl}/anime/zh/years/${year}`,
      ja: `${baseUrl}/anime/ja/years/${year}`,
      en: `${baseUrl}/anime/en/years/${year}`,
      "x-default": `${baseUrl}/anime/en/years/${year}`,
    };
    for (const locale of SEO_LOCALES) {
      entries.push({
        url: `${baseUrl}/anime/${locale}/years/${year}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.75,
        alternates: { languages },
      });
    }
  }

  // Issue #3: 10 curated pilgrimage routes × 3 languages = 30 pages
  for (const id of getFeaturedRouteIds()) {
    const encoded = encodeURIComponent(id);
    const languages = {
      "zh-Hans": `${baseUrl}/anime/zh/routes/${encoded}`,
      ja: `${baseUrl}/anime/ja/routes/${encoded}`,
      en: `${baseUrl}/anime/en/routes/${encoded}`,
      "x-default": `${baseUrl}/anime/en/routes/${encoded}`,
    };
    for (const locale of SEO_LOCALES) {
      entries.push({
        url: `${baseUrl}/anime/${locale}/routes/${encoded}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.85,
        alternates: { languages },
      });
    }
  }

  // Issue #3: 20 top pilgrimage cities × 3 languages = 60 pages (total 30 + 60 = 90)
  for (const slug of getFeaturedCitySlugs()) {
    const encoded = encodeURIComponent(slug);
    const languages = {
      "zh-Hans": `${baseUrl}/anime/zh/cities/${encoded}`,
      ja: `${baseUrl}/anime/ja/cities/${encoded}`,
      en: `${baseUrl}/anime/en/cities/${encoded}`,
      "x-default": `${baseUrl}/anime/en/cities/${encoded}`,
    };
    for (const locale of SEO_LOCALES) {
      entries.push({
        url: `${baseUrl}/anime/${locale}/cities/${encoded}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages },
      });
    }
  }

  // Tier-1 Indexable Work pages (trilingual + x-default)
  const workIds = getIndexableSeoWorkIds();
  for (const id of workIds) {
    const encoded = encodeURIComponent(id);
    const languages = {
      "zh-Hans": `${baseUrl}/anime/zh/works/${encoded}`,
      ja: `${baseUrl}/anime/ja/works/${encoded}`,
      en: `${baseUrl}/anime/en/works/${encoded}`,
      "x-default": `${baseUrl}/anime/en/works/${encoded}`,
    };
    for (const locale of SEO_LOCALES) {
      entries.push({
        url: `${baseUrl}/anime/${locale}/works/${encoded}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages },
      });
    }
  }

  return entries;
}
