import type { Metadata } from "next";
import { AnimeAtlas } from "./anime-atlas";
import {
  normalizeUrlLocale,
  parseAtlasSearchParams,
  type RawSearchParams,
} from "./url-state";

type PageProps = {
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

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const sp = (await searchParams) ?? {};
  const lang = normalizeUrlLocale(sp.lang) ?? "zh";
  const meta = PAGE_META[lang];
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: lang === "zh" ? "/anime" : `/anime?lang=${lang}`,
      languages: {
        "zh-Hans": "/anime?lang=zh",
        ja: "/anime?lang=ja",
        en: "/anime?lang=en",
        "x-default": "/anime",
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: meta.ogLocale,
      type: "website",
    },
  };
}

export default async function AnimePage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};
  const initialLocale = normalizeUrlLocale(sp.lang);
  const initialUrlState = parseAtlasSearchParams(sp);
  return <AnimeAtlas initialLocale={initialLocale} initialUrlState={initialUrlState} />;
}
