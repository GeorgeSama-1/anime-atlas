"use client";

import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight, ExternalLink, Maximize2 } from "lucide-react";
import type { AtlasLocale } from "./era-meta";
import type { AnimePlace } from "./place-data";
import { getCommonsFileUrl, type PlacePhoto } from "./place-photos";
import s from "./atlas.module.css";

type PlaceGalleryProps = {
  place: AnimePlace;
  photos: PlacePhoto[];
  locale: AtlasLocale;
  compact?: boolean;
  onOpenLightbox: (photos: PlacePhoto[], index: number, place: AnimePlace) => void;
};

export function PlaceGallery({
  place,
  photos,
  locale,
  compact = false,
  onOpenLightbox,
}: PlaceGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const validPhotos = photos.filter((p) => !failedUrls.includes(p.url));
  if (!validPhotos.length) return null;

  const safeIdx = Math.min(activeIdx, validPhotos.length - 1);
  const current = validPhotos[safeIdx];

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const markFailed = (url: string) => {
    setFailedUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const step = (delta: number) => {
    setActiveIdx((cur) => (cur + delta + validPhotos.length) % validPhotos.length);
  };

  if (compact) {
    return (
      <div className={s.walkPhotoBanner}>
        <button
          type="button"
          className={s.walkPhotoTrigger}
          onClick={() => onOpenLightbox(validPhotos, 0, place)}
          aria-label={t(
            `查看 ${place.zh} 实景图集`,
            `${place.ja}の実景写真を見る`,
            `View ${place.en} photo gallery`,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.url}
            alt={current[locale]}
            className={s.walkPhotoImg}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => markFailed(current.url)}
          />
          <span className={s.walkPhotoScrim} aria-hidden="true" />
          <span className={s.walkPhotoBadge}>
            <Camera size={11} aria-hidden="true" />
            <span>
              {t(`实景 ${validPhotos.length} 张`, `写真 ${validPhotos.length} 枚`, validPhotos.length === 1 ? "1 photo" : `${validPhotos.length} photos`)}
            </span>
          </span>
          <span className={s.walkPhotoCaption}>{current[locale]}</span>
        </button>
        {current.credit && (
          <a href={getCommonsFileUrl(current.file)} className={s.walkCredit} target="_blank" rel="noreferrer">
            {current.credit} ↗
          </a>
        )}
      </div>
    );
  }

  return (
    <section
      className={s.placeGallery}
      aria-label={t("圣地实景图集", "聖地実景ギャラリー", "Real-world location photos")}
    >
      <div className={s.placeGalleryHead}>
        <span className={s.placeGalleryTitle}>
          <Camera size={13} aria-hidden="true" />
          <span>{t("实景图集", "実景ギャラリー", "LOCATION PHOTOS")}</span>
        </span>
        <span className={s.placeGalleryMeta}>
          <span className={s.placeGalleryCount}>
            {safeIdx + 1} / {validPhotos.length}
          </span>
          <a
            href={getCommonsFileUrl(current.file)}
            target="_blank"
            rel="noreferrer"
            className={s.placeGallerySource}
          >
            <span>{current.credit ?? t("维基共享资源", "Wikimedia", "Wikimedia")}</span>
            <ExternalLink size={10} aria-hidden="true" />
          </a>
        </span>
      </div>

      <div className={s.placeHeroStage}>
        <button
          type="button"
          className={s.placeHeroClick}
          onClick={() => onOpenLightbox(validPhotos, safeIdx, place)}
          aria-label={t(
            `放大查看 ${current.zh}`,
            `${current.ja}を拡大表示`,
            `Expand ${current.en}`,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.url}
            src={current.url}
            alt={current[locale]}
            className={s.placeHeroImg}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => markFailed(current.url)}
          />
          <span className={s.placeHeroScrim} aria-hidden="true" />
          <span className={s.placeHeroCaption}>{current[locale]}</span>
          <span className={s.placeHeroZoom} aria-hidden="true">
            <Maximize2 size={13} />
          </span>
        </button>

        {validPhotos.length > 1 && (
          <>
            <button
              type="button"
              className={`${s.placeHeroNav} ${s.placeHeroPrev}`}
              aria-label={t("上一张实景照", "前の写真", "Previous photo")}
              onClick={() => step(-1)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className={`${s.placeHeroNav} ${s.placeHeroNext}`}
              aria-label={t("下一张实景照", "次の写真", "Next photo")}
              onClick={() => step(1)}
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>

      {validPhotos.length > 1 && (
        <div
          className={s.placeThumbStrip}
          role="tablist"
          aria-label={t("切换实景照片", "実景写真を切替", "Choose photo")}
        >
          {validPhotos.map((ph, idx) => (
            <button
              key={ph.url}
              type="button"
              role="tab"
              aria-selected={idx === safeIdx}
              aria-label={`${idx + 1}. ${ph[locale]}`}
              className={s.placeThumbBtn}
              data-active={idx === safeIdx}
              onClick={() => setActiveIdx(idx)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ph.url}
                alt={ph[locale]}
                className={s.placeThumbImg}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => markFailed(ph.url)}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
