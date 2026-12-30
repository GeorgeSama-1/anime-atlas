"use client";

import { useEffect } from "react";
import type { AtlasLocale } from "./era-meta";

export function SeoPageLangSync({ locale }: { locale: AtlasLocale }) {
  useEffect(() => {
    const target = locale === "zh" ? "zh-CN" : locale;
    const enforce = () => {
      if (document.documentElement.lang !== target) {
        document.documentElement.lang = target;
      }
    };
    enforce();
    const observer = new MutationObserver(enforce);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    return () => observer.disconnect();
  }, [locale]);
  return null;
}
