import type { MetadataRoute } from "next";
import { getAtlasSiteBaseUrl } from "./anime/work-seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAtlasSiteBaseUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
