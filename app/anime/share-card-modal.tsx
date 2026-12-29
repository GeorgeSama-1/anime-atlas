"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, ExternalLink, Moon, Sun, X } from "lucide-react";
import type { ChronicleWork } from "./chronicle-data";
import type { AtlasLocale, EraDescriptor } from "./era-meta";
import type { AnimePlace } from "./place-data";
import type { PlacePhoto } from "./place-photos";
import {
  renderPlaceShareCard,
  renderWorkShareCard,
  renderYearShareCard,
  type ShareCardTheme,
} from "./share-card";
import { sanitizeFilename } from "./trip-export";
import s from "./atlas.module.css";

export type ShareCardTarget =
  | {
      kind: "work";
      work: ChronicleWork;
      year?: number;
      placesCount: number;
      shareUrl: string;
    }
  | {
      kind: "place";
      place: AnimePlace;
      workTitles: string[];
      photo?: PlacePhoto;
      shareUrl: string;
    }
  | {
      kind: "year";
      year: number;
      era: EraDescriptor;
      works: ChronicleWork[];
      totalCount: number;
      shareUrl: string;
    };

type Props = {
  target: ShareCardTarget;
  locale: AtlasLocale;
  initialTheme: ShareCardTheme;
  onClose: () => void;
};

export function ShareCardModal({ target, locale, initialTheme, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [cardTheme, setCardTheme] = useState<ShareCardTheme>(initialTheme);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();
    return () => {
      if (el?.open) el.close();
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const renderCard = async () => {
      let result: string | null = null;
      if (target.kind === "work") {
        result = await renderWorkShareCard({
          work: target.work,
          locale,
          theme: cardTheme,
          year: target.year,
          placesCount: target.placesCount,
          shareUrl: target.shareUrl,
        });
      } else if (target.kind === "place") {
        result = await renderPlaceShareCard({
          place: target.place,
          locale,
          theme: cardTheme,
          workTitles: target.workTitles,
          photo: target.photo,
          shareUrl: target.shareUrl,
        });
      } else {
        result = await renderYearShareCard({
          year: target.year,
          era: target.era,
          works: target.works,
          totalCount: target.totalCount,
          locale,
          theme: cardTheme,
          shareUrl: target.shareUrl,
        });
      }
      if (alive) {
        setDataUrl(result);
        setGenerating(false);
      }
    };
    void renderCard();
    return () => {
      alive = false;
    };
  }, [target, locale, cardTheme]);

  const titleLabel =
    target.kind === "work"
      ? target.work[locale]
      : target.kind === "place"
        ? target.place[locale]
        : t(`${target.year} 年动画编年`, `${target.year}年のアニメ史`, `${target.year} in Anime`);

  const fileSlug =
    target.kind === "work"
      ? `anime-atlas-work-${target.work.id}`
      : target.kind === "place"
        ? `anime-atlas-place-${target.place.id}`
        : `anime-atlas-year-${target.year}`;

  const xText =
    target.kind === "work"
      ? t(
          `《${target.work.zh}》作品档案与圣地巡礼地图 · 动漫志`,
          `『${target.work.ja}』聖地巡礼マップ＆評価比較｜アニメ誌`,
          `${target.work.en} — Pilgrimage Map & Ratings on Anime Atlas`,
        )
      : target.kind === "place"
        ? t(
            `${target.place.zh} · 日本动漫圣地巡礼地图`,
            `${target.place.ja}｜アニメ聖地巡礼マップ`,
            `${target.place.en} — Anime Pilgrimage Atlas`,
          )
        : t(
            `${target.year} 年日本动漫编年史 · 动漫志`,
            `${target.year}年の日本アニメ年表｜アニメ誌`,
            `${target.year} in Japanese Anime History — Anime Atlas`,
          );

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${sanitizeFilename(fileSlug)}-${cardTheme}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyImage = async () => {
    if (!dataUrl || typeof navigator === "undefined" || !navigator.clipboard?.write) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      if (typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedImg(true);
        window.setTimeout(() => setCopiedImg(false), 1800);
      }
    } catch {
      handleDownload();
    }
  };

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(target.shareUrl).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <dialog
      ref={dialogRef}
      className={s.shareModal}
      aria-labelledby="share-card-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={s.shareModalInner}>
        <header className={s.shareModalHead}>
          <div>
            <small>{t("分享图预览 · 1200×675 PNG", "共有カード・1200×675 PNG", "SHARE CARD · 1200×675 PNG")}</small>
            <h2 id="share-card-title">{titleLabel}</h2>
          </div>
          <div className={s.shareModalHeadActions}>
            <button
              type="button"
              className={s.shareThemeBtn}
              onClick={() => {
                setGenerating(true);
                setCardTheme((cur) => (cur === "light" ? "dark" : "light"));
              }}
              aria-label={t("切换卡片明暗主题", "カードの配色切替", "Toggle card theme")}
            >
              {cardTheme === "light" ? <Moon size={14} /> : <Sun size={14} />}
              <span>{cardTheme === "light" ? t("墨色版", "ダーク", "Dark") : t("纸面版", "ライト", "Light")}</span>
            </button>
            <button
              type="button"
              className={s.shareCloseBtn}
              onClick={onClose}
              aria-label={t("关闭分享图", "閉じる", "Close share card")}
            >
              <X size={16} />
            </button>
          </div>
        </header>

        <div className={s.sharePreviewStage}>
          {generating ? (
            <div className={s.sharePreviewPlaceholder}>
              {t("正在生成分享图…", "共有カードを生成中…", "Rendering share card…")}
            </div>
          ) : dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataUrl} alt={titleLabel} className={s.sharePreviewImg} />
          ) : (
            <div className={s.sharePreviewPlaceholder}>
              {t("当前浏览器暂不支持画布导出。", "このブラウザでは画像出力に対応していません。", "Canvas export is unavailable in this browser.")}
            </div>
          )}
        </div>

        <footer className={s.shareModalActions}>
          <button
            type="button"
            className={s.primaryAction}
            disabled={!dataUrl}
            onClick={handleDownload}
          >
            <Download size={14} />
            <span>{t("下载 PNG 图片", "PNGを保存", "Download PNG")}</span>
          </button>
          <button
            type="button"
            className={s.ghostAction}
            disabled={!dataUrl}
            onClick={() => void handleCopyImage()}
          >
            {copiedImg ? <Check size={14} /> : <Copy size={14} />}
            <span>
              {copiedImg
                ? t("已复制图片", "画像をコピー済", "Image Copied")
                : t("复制图片", "画像をコピー", "Copy Image")}
            </span>
          </button>
          <button type="button" className={s.ghostAction} onClick={handleCopyLink}>
            {copiedLink ? <Check size={14} /> : <Copy size={14} />}
            <span>
              {copiedLink
                ? t("已复制链接", "リンク済", "Link Copied")
                : t("复制直达链接", "リンクをコピー", "Copy Link")}
            </span>
          </button>
          <a
            className={s.ghostAction}
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(target.shareUrl)}`}
            target="_blank"
            rel="noreferrer"
          >
            <span>{t("分享到 X", "Xでポスト", "Post on X")}</span>
            <ExternalLink size={12} />
          </a>
        </footer>
      </div>
    </dialog>
  );
}
