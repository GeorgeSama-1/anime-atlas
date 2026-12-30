"use client";

import { useEffect, useState } from "react";
import { Camera, Check, Share2 } from "lucide-react";
import type { ChronicleWork } from "./chronicle-archive";
import type { AtlasLocale, EraDescriptor } from "./era-meta";
import { ShareCardModal } from "./share-card-modal";
import styles from "./work-seo.module.css";

type Props = {
  year: number;
  era: EraDescriptor;
  works: ChronicleWork[];
  totalCount: number;
  locale: AtlasLocale;
  canonicalUrl: string;
};

export function YearSeoActions({
  year,
  era,
  works,
  totalCount,
  locale,
  canonicalUrl,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);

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

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");

  return (
    <>
      <button
        type="button"
        className={styles.ghostCta}
        onClick={() => {
          if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(canonicalUrl).catch(() => {});
          }
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
      >
        {copied ? <Check size={14} /> : <Share2 size={14} />}
        <span>
          {copied
            ? t("已复制链接", "コピー済", "Link Copied")
            : t("复制链接", "リンクをコピー", "Copy Link")}
        </span>
      </button>
      <button
        type="button"
        className={styles.ghostCta}
        onClick={() => setCardOpen(true)}
      >
        <Camera size={14} />
        <span>{t("生成年份分享图", "年次共有カード", "Year Share Card")}</span>
      </button>
      {cardOpen && (
        <ShareCardModal
          target={{
            kind: "year",
            year,
            era,
            works,
            totalCount,
            shareUrl: canonicalUrl,
          }}
          locale={locale}
          initialTheme={isDark ? "dark" : "light"}
          onClose={() => setCardOpen(false)}
        />
      )}
    </>
  );
}
