import type { Metadata } from "next";
import { AnimeAtlas } from "./anime-atlas";

export const metadata: Metadata = {
  title: "动漫志 · Anime Atlas",
  description:
    "沿年表阅读日本动画与漫画百年史，查阅豆瓣、IMDb 等多平台评分与详细作品档案，在地图上探访日本各地动画圣地巡礼。",
};

export default function AnimePage() {
  return <AnimeAtlas />;
}
