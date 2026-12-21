"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  Film,
  Layers,
  SplitSquareHorizontal,
  Upload,
  X,
} from "lucide-react";
import type { AtlasLocale } from "./era-meta";
import { getCommonsFileUrl, getPlacePhotos } from "./place-photos";
import { getSceneComparisons, type SceneComparison } from "./scene-comparisons";
import st from "./pilgrimage-enhancements.module.css";

type CompareMode = "guide" | "split" | "overlay";

type Props = {
  placeId: string;
  locale: AtlasLocale;
  compact?: boolean;
  /** Optional workId filter to prioritize matching scene when a place appears in multiple anime */
  workId?: string;
};

export function SceneCompareCard({ placeId, locale, compact = false, workId }: Props) {
  const scenes = getSceneComparisons(placeId);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showFraming, setShowFraming] = useState(true);
  const [mode, setMode] = useState<CompareMode>("guide");
  const [splitPct, setSplitPct] = useState(50);
  const [opacityPct, setOpacityPct] = useState(55);
  const [localFrameUrl, setLocalFrameUrl] = useState<string | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  // Revoke object URL on change / unmount to avoid leaking memory
  useEffect(() => {
    return () => {
      if (localFrameUrl) URL.revokeObjectURL(localFrameUrl);
    };
  }, [localFrameUrl]);

  if (!scenes.length) return null;

  const preferredIdx = workId
    ? Math.max(0, scenes.findIndex((item) => item.workId === workId))
    : 0;
  const activeIdx = Math.min(selectedIdx || preferredIdx, scenes.length - 1);
  const scene: SceneComparison = scenes[activeIdx];
  const photos = getPlacePhotos(placeId);
  const realPhoto = photos[scene.photoIndex ?? 0] ?? photos[0];

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const handleSelectLocalFrame = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (localFrameUrl) URL.revokeObjectURL(localFrameUrl);
    const nextUrl = URL.createObjectURL(file);
    setLocalFrameUrl(nextUrl);
    setMode("split");
  };

  const clearLocalFrame = () => {
    if (localFrameUrl) URL.revokeObjectURL(localFrameUrl);
    setLocalFrameUrl(null);
    setMode("guide");
  };

  const updateSplitFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = Math.max(5, Math.min(95, Math.round(((clientX - rect.left) / rect.width) * 100)));
    setSplitPct(pct);
  };

  const [fx, fy] = scene.framingGuide.focal;

  return (
    <section
      className={`${st.compareCard} ${compact ? st.compareCardCompact : ""}`}
      aria-label={t("动画场景与实景对照", "アニメシーン・実景対照", "Anime scene & real-world comparison")}
    >
      <div className={st.compareHeader}>
        <div className={st.compareTitleWrap}>
          <Film size={13} aria-hidden="true" style={{ color: "var(--red)", flex: "none" }} />
          <strong>{t("场景对照", "シーン対照", "Scene Match")}</strong>
          <span className={st.compareEpPill}>{scene.episode[locale]}</span>
        </div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            fontSize: 11,
            color: "var(--muted)",
            whiteSpace: "nowrap",
          }}
        >
          <CheckCircle2 size={11} aria-hidden="true" style={{ color: "var(--red)" }} />
          {scene.confidence === "verified"
            ? t("已核实", "確認済", "Verified")
            : t("巡礼整理", "巡礼メモ", "Community")}
        </span>
      </div>

      {scenes.length > 1 && (
        <div className={st.compareModeBar}>
          <div className={st.compareModePills}>
            {scenes.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={st.compareBtn}
                aria-pressed={idx === activeIdx}
                onClick={() => setSelectedIdx(idx)}
              >
                {item.workTitle[locale]}
              </button>
            ))}
          </div>
        </div>
      )}

      {realPhoto && !photoFailed && (
        <>
          <div className={st.compareModeBar}>
            <div className={st.compareModePills}>
              <button
                type="button"
                className={st.compareBtn}
                aria-pressed={mode === "guide" && showFraming}
                onClick={() => {
                  if (mode === "guide") setShowFraming((v) => !v);
                  else {
                    setMode("guide");
                    setShowFraming(true);
                  }
                }}
              >
                <Compass size={12} />
                <span>
                  {showFraming && mode === "guide"
                    ? t("构图引导：开", "構図ガイド：ON", "Guide: On")
                    : t("构图引导", "構図ガイド", "Framing Guide")}
                </span>
              </button>

              {localFrameUrl && (
                <>
                  <button
                    type="button"
                    className={st.compareBtn}
                    aria-pressed={mode === "split"}
                    onClick={() => setMode("split")}
                  >
                    <SplitSquareHorizontal size={12} />
                    <span>{t("滑动对照", "スライダー", "Split")}</span>
                  </button>
                  <button
                    type="button"
                    className={st.compareBtn}
                    aria-pressed={mode === "overlay"}
                    onClick={() => setMode("overlay")}
                  >
                    <Layers size={12} />
                    <span>{t("叠图对照", "重ね合わせ", "Overlay")}</span>
                  </button>
                </>
              )}
            </div>

            <div className={st.compareModePills}>
              <button
                type="button"
                className={st.compareBtn}
                onClick={() => fileInputRef.current?.click()}
                title={t(
                  "仅在本地浏览器对比你自己的动画截图或实拍照片，不上传服务器",
                  "手元のアニメ画面や撮影写真をローカルだけで重ねて比較（送信なし）",
                  "Compare your own local anime frame or photo in-browser (never uploaded)",
                )}
              >
                <Upload size={12} />
                <span>
                  {localFrameUrl
                    ? t("更换截图", "画像変更", "Change frame")
                    : t("本地截图对比", "手元画像と比較", "Compare local frame")}
                </span>
              </button>
              {localFrameUrl && (
                <button
                  type="button"
                  className={st.compareBtn}
                  aria-label={t("清除本地对比图", "比較画像をクリア", "Clear local frame")}
                  onClick={clearLocalFrame}
                >
                  <X size={12} />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleSelectLocalFrame}
              />
            </div>
          </div>

          <div
            ref={stageRef}
            className={st.compareStage}
            onPointerDown={(e) => {
              if (mode !== "split" || !localFrameUrl) return;
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current || mode !== "split") return;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (!draggingRef.current) return;
              draggingRef.current = false;
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {
                // ignore if pointer already released
              }
            }}
          >
            {/* Base attributed real-world photograph */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={realPhoto.url}
              alt={realPhoto[locale]}
              className={st.comparePhoto}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
            />

            {/* Mode A: Copyright-safe SVG framing & camera guide overlay */}
            {mode === "guide" && showFraming && (
              <svg
                className={st.compareSvgOverlay}
                viewBox="0 0 100 56.25"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Viewfinder corner brackets */}
                <path
                  d="M6 12 V6 H13 M94 12 V6 H87 M6 44.25 V50.25 H13 M94 44.25 V50.25 H87"
                  fill="none"
                  stroke="rgba(255,250,240,0.85)"
                  strokeWidth="0.65"
                />
                {/* Horizon reference line */}
                <line
                  x1="6"
                  y1={(scene.framingGuide.horizonY / 100) * 56.25}
                  x2="94"
                  y2={(scene.framingGuide.horizonY / 100) * 56.25}
                  stroke="rgba(235,192,108,0.8)"
                  strokeWidth="0.4"
                  strokeDasharray="2 1.6"
                />
                {/* Focal alignment reticle */}
                <circle
                  cx={fx}
                  cy={(fy / 100) * 56.25}
                  r="4.2"
                  fill="rgba(181,69,47,0.18)"
                  stroke="#fff8eb"
                  strokeWidth="0.55"
                />
                <circle
                  cx={fx}
                  cy={(fy / 100) * 56.25}
                  r="0.9"
                  fill="#ef8a68"
                />
              </svg>
            )}

            {/* Mode B: Split-curtain interactive slider against user's local frame */}
            {mode === "split" && localFrameUrl && (
              <>
                <div
                  className={st.compareSplitClip}
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={localFrameUrl}
                    alt={t("本地对照截图", "ローカル比較画像", "Local reference frame")}
                    className={st.comparePhoto}
                  />
                </div>
                <div className={st.compareDivider} style={{ left: `${splitPct}%` }}>
                  <span className={st.compareHandle}>↔</span>
                </div>
                <span className={st.compareCornerTag}>
                  {t("本地截图", "ローカル画像", "Local frame")}
                </span>
                <span className={`${st.compareCornerTag} ${st.compareCornerRight}`}>
                  {t("实景照片", "実景写真", "Real photo")}
                </span>
              </>
            )}

            {/* Mode C: Translucent overlay blend */}
            {mode === "overlay" && localFrameUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={localFrameUrl}
                  alt={t("本地叠图对照", "重ね合わせ比較画像", "Overlay reference frame")}
                  className={st.compareOverlayImg}
                  style={{ opacity: opacityPct / 100 }}
                />
                <span className={st.compareCornerTag}>
                  <Eye size={10} style={{ display: "inline", marginRight: 3 }} />
                  {t(`叠图 ${opacityPct}%`, `透過 ${opacityPct}%`, `Blend ${opacityPct}%`)}
                </span>
              </>
            )}

            {mode === "guide" && (
              <>
                <span className={st.compareCornerTag}>
                  {scene.framingGuide.facing[locale]} · {scene.framingGuide.subjectTag[locale]}
                </span>
              </>
            )}
          </div>

          {mode === "split" && localFrameUrl && (
            <label className={st.compareRangeWrap}>
              <span>{t("对照位置", "比較位置", "Split")}</span>
              <input
                type="range"
                min={5}
                max={95}
                value={splitPct}
                aria-label={t("拖动对比动画与实景", "スライダーで比較", "Drag split comparison slider")}
                onChange={(e) => setSplitPct(Number(e.target.value))}
              />
              <span>{splitPct}%</span>
            </label>
          )}

          {mode === "overlay" && localFrameUrl && (
            <label className={st.compareRangeWrap}>
              <span>{t("叠图透明度", "重ね透明度", "Opacity")}</span>
              <input
                type="range"
                min={10}
                max={90}
                value={opacityPct}
                aria-label={t("调整叠图透明度", "透過率を調整", "Adjust overlay opacity")}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
              />
              <span>{opacityPct}%</span>
            </label>
          )}
        </>
      )}

      <div className={st.compareBody}>
        <h4 className={st.compareSceneTitle}>
          {scene.workTitle[locale]} · {scene.sceneTitle[locale]}
        </h4>
        <p className={st.compareText}>{scene.sceneSummary[locale]}</p>
        <div className={st.compareSpotRow}>
          <Camera size={13} aria-hidden="true" />
          <span>
            <strong>{t("拍摄站位：", "撮影位置：", "Stand here: ")}</strong>
            {scene.cameraSpot[locale]}
          </span>
        </div>
        <ul className={st.compareCues}>
          {scene.framingCues[locale].map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
        <div className={st.compareFoot}>
          <span>
            {realPhoto
              ? `${t("实景图：", "実景写真：", "Photo: ")}${realPhoto.credit ?? "Wikimedia Commons"}`
              : t("本点位暂缺 CC 授权实景图", "CCライセンス実景写真準備中", "CC-licensed real photo pending")}
          </span>
          <span style={{ display: "inline-flex", gap: 10 }}>
            {realPhoto && (
              <a href={getCommonsFileUrl(realPhoto.file)} target="_blank" rel="noreferrer">
                Wikimedia <ExternalLink size={10} />
              </a>
            )}
            <a href={scene.referenceUrl} target="_blank" rel="noreferrer">
              {scene.referenceLabel[locale]} <ExternalLink size={10} />
            </a>
          </span>
        </div>
      </div>
    </section>
  );
}
