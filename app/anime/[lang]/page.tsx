import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimeAtlas } from "../anime-atlas";
import {
  parseAtlasSearchParams,
  type RawSearchParams,
} from "../url-state";
import { getAtlasSiteBaseUrl, parseSeoLocale } from "../work-seo";

type PageProps = {
  params: Promise<{ lang: string }>;
  searchParams?: Promise<RawSearchParams>;
};

const PAGE_META = {
  zh: {
    title: "动漫志 · Anime Atlas",
    description:
      "沿年表阅读日本动画与漫画百年史（1917–2026），查阅豆瓣、IMDb 等多平台评分与作品档案，在地图上探访日本 47 都道府县 549 处动画圣地。",
    ogLocale: "zh_CN",
  },
  ja: {
    title: "アニメ誌 · Anime Atlas",
    description:
      "1917年から2026年までの日本アニメ・漫画百年年表と、全国47都道府県549カ所の聖地巡礼マップ。ルート計画・GPX出力・多プラットフォーム評価比較に対応。",
    ogLocale: "ja_JP",
  },
  en: {
    title: "Anime Atlas · 动漫志",
    description:
      "Interactive chronology of Japanese anime & manga (1917–2026) and real-world pilgrimage atlas across all 47 prefectures with 549 locations and routes.",
    ogLocale: "en_US",
  },
} as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) return {};
  const meta = PAGE_META[locale];
  const baseUrl = getAtlasSiteBaseUrl();
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `${baseUrl}/anime/${locale}`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh`,
        ja: `${baseUrl}/anime/ja`,
        en: `${baseUrl}/anime/en`,
        "x-default": `${baseUrl}/anime`,
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${baseUrl}/anime/${locale}`,
      locale: meta.ogLocale,
      type: "website",
    },
  };
}

export default async function LocalizedAnimePage({ params, searchParams }: PageProps) {
  const { lang } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) notFound();
  const sp = (await searchParams) ?? {};
  const initialUrlState = parseAtlasSearchParams(sp);
  return <AnimeAtlas initialLocale={locale} initialUrlState={initialUrlState} />;
}
