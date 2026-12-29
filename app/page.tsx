import type { Metadata } from "next";
import { AnimeAtlas } from "./anime/anime-atlas";
import {
  normalizeUrlLocale,
  parseAtlasSearchParams,
  type RawSearchParams,
} from "./anime/url-state";

type PageProps = {
  searchParams?: Promise<RawSearchParams>;
};

const HOME_META = {
  zh: {
    title: "动漫志 · Anime Atlas",
    description:
      "沿年表阅读日本动画与漫画百年史（1917–2026），查阅多平台评分与作品档案，并在日本地图上探索 549 处动画圣地与巡礼路线。",
    ogLocale: "zh_CN",
  },
  ja: {
    title: "アニメ誌 · Anime Atlas",
    description:
      "1917〜2026年の日本アニメ百年史と47都道府県549カ所の聖地巡礼マップ。作品別ルート計画やGoogleマップ連携・GPX出力に対応。",
    ogLocale: "ja_JP",
  },
  en: {
    title: "Anime Atlas",
    description:
      "Explore 100+ years of Japanese anime & manga history (1917–2026), multi-platform ratings, 549 real-world pilgrimage sites across 47 prefectures, and walking routes.",
    ogLocale: "en_US",
  },
} as const;

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const sp = (await searchParams) ?? {};
  const lang = normalizeUrlLocale(sp.lang) ?? "zh";
  const meta = HOME_META[lang];
  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: meta.ogLocale,
      type: "website",
    },
  };
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};
  const initialLocale = normalizeUrlLocale(sp.lang);
  const initialUrlState = parseAtlasSearchParams(sp);
  return <AnimeAtlas initialLocale={initialLocale} initialUrlState={initialUrlState} />;
}
