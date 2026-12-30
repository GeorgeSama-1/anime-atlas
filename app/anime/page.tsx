import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { AnimeAtlas } from "./anime-atlas";
import {
  buildLegacyLangRedirectPath,
  normalizeUrlLocale,
  parseAtlasSearchParams,
  type RawSearchParams,
} from "./url-state";
import { getAtlasSiteBaseUrl } from "./work-seo";

type PageProps = {
  searchParams?: Promise<RawSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = getAtlasSiteBaseUrl();
  return {
    title: "动漫志 · Anime Atlas",
    description:
      "沿年表阅读日本动画与漫画百年史（1917–2026），查阅豆瓣、IMDb 等多平台评分与作品档案，在地图上探访日本 47 都道府县 549 处动画圣地。",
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
        "Interactive Japanese anime & manga chronology (1917–2026) and real-world pilgrimage atlas across 47 prefectures.",
      url: `${baseUrl}/anime`,
      locale: "zh_CN",
      type: "website",
    },
  };
}

export default async function AnimePage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};
  const legacyLang = normalizeUrlLocale(sp.lang);
  if (legacyLang) {
    permanentRedirect(buildLegacyLangRedirectPath(sp, legacyLang));
  }
  const initialUrlState = parseAtlasSearchParams(sp);
  return <AnimeAtlas initialUrlState={initialUrlState} />;
}
