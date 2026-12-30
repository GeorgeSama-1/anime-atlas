import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { AnimeAtlas } from "./anime/anime-atlas";
import {
  buildLegacyLangRedirectPath,
  normalizeUrlLocale,
  parseAtlasSearchParams,
  type RawSearchParams,
} from "./anime/url-state";
import { getAtlasSiteBaseUrl } from "./anime/work-seo";

type PageProps = {
  searchParams?: Promise<RawSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = getAtlasSiteBaseUrl();
  return {
    title: "动漫志 · Anime Atlas",
    description:
      "沿年表阅读日本动画与漫画百年史（1917–2026），查阅多平台评分与作品档案，并在日本地图上探索 549 处动画圣地与巡礼路线。",
    alternates: {
      canonical: `${baseUrl}/anime`,
      languages: {
        "zh-Hans": `${baseUrl}/anime/zh`,
        ja: `${baseUrl}/anime/ja`,
        en: `${baseUrl}/anime/en`,
        "x-default": `${baseUrl}/anime`,
      },
    },
    openGraph: {
      title: "动漫志 · Anime Atlas",
      description:
        "Explore 100+ years of Japanese anime & manga history (1917–2026), multi-platform ratings, 549 real-world pilgrimage sites across 47 prefectures, and walking routes.",
      url: `${baseUrl}/anime`,
      type: "website",
    },
  };
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};
  const legacyLang = normalizeUrlLocale(sp.lang);
  if (legacyLang) {
    permanentRedirect(buildLegacyLangRedirectPath(sp, legacyLang));
  }
  const initialUrlState = parseAtlasSearchParams(sp);
  return <AnimeAtlas initialUrlState={initialUrlState} />;
}
