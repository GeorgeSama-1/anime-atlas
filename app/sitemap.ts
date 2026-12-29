import type { MetadataRoute } from "next";
import {
  SEO_LOCALES,
  getAtlasSiteBaseUrl,
  getIndexableSeoWorkIds,
} from "./anime/work-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getAtlasSiteBaseUrl();
  const lastModified = new Date("2026-12-29");
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/anime`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: {
          "zh-Hans": `${baseUrl}/anime?lang=zh`,
          ja: `${baseUrl}/anime?lang=ja`,
          en: `${baseUrl}/anime?lang=en`,
        },
      },
    },
  ];

  const workIds = getIndexableSeoWorkIds();
  for (const id of workIds) {
    const encoded = encodeURIComponent(id);
    const languages = {
      "zh-Hans": `${baseUrl}/anime/zh/works/${encoded}`,
      ja: `${baseUrl}/anime/ja/works/${encoded}`,
      en: `${baseUrl}/anime/en/works/${encoded}`,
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
