import type { Metadata } from "next";
import { AnimeAtlas } from "./anime/anime-atlas";

export const metadata: Metadata = {
  title: "动漫志 · Anime Atlas",
  description:
    "沿年表阅读日本动画与漫画百年史（1917–2026），查阅多平台评分与作品档案，并在日本地图上探索 546 处动画圣地与 30 条巡礼路线。",
};

export default function HomePage() {
  return <AnimeAtlas />;
}
