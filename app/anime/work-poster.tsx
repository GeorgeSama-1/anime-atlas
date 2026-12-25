"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import type { ChronicleWork } from "./chronicle-data";
import { getAnimeEra, getEraSeal, type AtlasLocale } from "./era-meta";
import s from "./atlas.module.css";

type PosterSize = "thumb" | "lead" | "feature" | "hero" | "gallery";

type Props = {
  work: ChronicleWork;
  locale: AtlasLocale;
  year?: number;
  size: PosterSize;
  onClick?: () => void;
};

export function WorkPoster({ work, locale, year, size, onClick }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const derivedBgmSrc = work.bgmId
    ? `https://api.bgm.tv/v0/subjects/${work.bgmId}/image?type=${size === "hero" ? "large" : "common"}`
    : undefined;
  const sources = size === "hero"
    ? [work.posterLarge, work.poster, derivedBgmSrc]
    : [work.poster, work.posterLarge, derivedBgmSrc];
  const src = sources.find(url => url && !failed.includes(url));
  const displayYear = year ?? Number((work.premiere ?? "1963").slice(0, 4)) ?? 1963;
  const era = getAnimeEra(Number.isFinite(displayYear) ? displayYear : 1963);
  const title = work[locale];

  const sizeClass =
    size === "hero"
      ? s.posterHero
      : size === "lead" || size === "feature"
        ? s.posterLead
        : size === "gallery"
          ? s.posterGalleryItem
          : s.posterThumb;

  const inner = src ? (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={title}
        className={s.posterImg}
        referrerPolicy="no-referrer"
        loading={size === "thumb" || size === "gallery" ? "lazy" : "eager"}
        decoding="async"
        onError={() => setFailed(prev => [...prev, src])}
      />
      {size === "hero" && onClick && (
        <span className={s.posterZoomPill} aria-hidden="true">
          <Maximize2 size={12} />
        </span>
      )}
    </>
  ) : (
    <span
      className={s.posterPlate}
      style={{ borderColor: era.bandColor, color: era.bandColor }}
      aria-label={title}
    >
      <span className={s.posterPlateSeal} style={{ background: era.bandColor }}>
        {getEraSeal(era, locale)}
      </span>
      <span className={s.posterPlateYear}>{displayYear}</span>
      {size !== "thumb" && <span className={s.posterPlateTitle}>{title}</span>}
    </span>
  );

  if (onClick) {
    const button = (
      <button
        type="button"
        className={`${s.posterFrame} ${sizeClass} ${s.posterClickable}`}
        onClick={onClick}
        aria-label={
          size === "hero"
            ? locale === "zh"
              ? `放大查看《${title}》高清海报`
              : locale === "ja"
                ? `『${title}』の高画質ポスターを拡大表示`
                : `View full poster for ${title}`
            : title
        }
      >
        {inner}
      </button>
    );
    if (size !== "feature" || !src) return button;
    // Share the current cover (including fallbacks) without sampling cross-origin pixels.
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.featureTint} src={src} alt="" referrerPolicy="no-referrer" decoding="async" />
        {button}
      </>
    );
  }

  return <span className={`${s.posterFrame} ${sizeClass}`}>{inner}</span>;
}
