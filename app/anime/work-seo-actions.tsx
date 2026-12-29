"use client";

import { useEffect, useState } from "react";
import { Camera, Check, Share2 } from "lucide-react";
import type { ChronicleWork } from "./chronicle-archive";
import type { AtlasLocale } from "./era-meta";
import { ShareCardModal } from "./share-card-modal";
import styles from "./work-seo.module.css";

type Props = {
  work: ChronicleWork;
  year: number;
  placesCount: number;
  locale: AtlasLocale;
  canonicalUrl: string;
};

export function WorkSeoActions({
  work,
  year,
  placesCount,
  locale,
  canonicalUrl,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);

  useEffect(() => {
    const langAttr = locale === "zh" ? "zh-CN" : locale;
    document.documentElement.lang = langAttr;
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
        <span>{t("生成分享图", "共有カード生成", "Share Card")}</span>
      </button>
      {cardOpen && (
        <ShareCardModal
          target={{
            kind: "work",
            work,
            year,
            placesCount,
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
