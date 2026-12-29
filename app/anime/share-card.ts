"use client";

import type { ChronicleWork } from "./chronicle-data";
import {
  FORMAT_LABELS,
  formatJapaneseEraYear,
  getAnimeEra,
  getEraSeal,
  type AtlasLocale,
  type EraDescriptor,
} from "./era-meta";
import { PLACE_KIND_LABELS, type AnimePlace } from "./place-meta";
import type { PlacePhoto } from "./place-photos";
import { localizePeople } from "./people-i18n";
import { localizeStudio } from "./studio-names";
import shapes from "./map-shapes.json";

export type ShareCardTheme = "light" | "dark";

type Palette = {
  bg: string;
  panel: string;
  ink: string;
  muted: string;
  red: string;
  gold: string;
  line: string;
  mapFill: string;
  mapStroke: string;
};

function getPalette(theme: ShareCardTheme): Palette {
  if (theme === "dark") {
    return {
      bg: "#0f1523",
      panel: "#161f33",
      ink: "#efe7d8",
      muted: "#a6b2c6",
      red: "#ef8a68",
      gold: "#ebc06c",
      line: "rgba(229,198,141,0.22)",
      mapFill: "#26324a",
      mapStroke: "rgba(255,255,255,0.22)",
    };
  }
  return {
    bg: "#faf6ee",
    panel: "#f0e8da",
    ink: "#2f2821",
    muted: "#6e6457",
    red: "#b5452f",
    gold: "#c89132",
    line: "rgba(112,96,76,0.24)",
    mapFill: "#e3d9c8",
    mapStroke: "rgba(72,58,42,0.28)",
  };
}

function drawEditorialFrame(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  sealText: string,
  kicker: string,
  siteLabel: string,
  footerUrl: string,
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, 1200, 675);
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 1152, 627);
  ctx.strokeStyle = p.red;
  ctx.lineWidth = 1;
  ctx.strokeRect(32, 32, 1136, 611);

  // Vermilion seal
  ctx.fillStyle = p.red;
  ctx.fillRect(60, 56, 52, 52);
  ctx.strokeStyle = "rgba(255,248,235,0.58)";
  ctx.strokeRect(65, 61, 42, 42);
  ctx.fillStyle = "#fff8eb";
  ctx.font = "700 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(sealText, 86, 83);

  // Top kicker & brand
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = p.red;
  ctx.font = "700 15px system-ui, -apple-system, sans-serif";
  ctx.fillText(kicker.toUpperCase(), 128, 78);
  ctx.fillStyle = p.muted;
  ctx.font = "500 15px system-ui, -apple-system, sans-serif";
  ctx.fillText(siteLabel, 128, 102);

  // Bottom footer bar
  ctx.strokeStyle = p.line;
  ctx.beginPath();
  ctx.moveTo(60, 594);
  ctx.lineTo(1140, 594);
  ctx.stroke();

  ctx.fillStyle = p.muted;
  ctx.font = "500 14px system-ui, -apple-system, sans-serif";
  ctx.fillText(footerUrl, 60, 622);

  ctx.textAlign = "right";
  ctx.fillText(`Anime Atlas · ${new Date().toISOString().slice(0, 10)}`, 1140, 622);
  ctx.textAlign = "left";
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const lines: string[] = [];
  let cur = "";
  for (const ch of Array.from(clean)) {
    const next = cur + ch;
    if (ctx.measureText(next).width > maxWidth && cur.length > 0) {
      lines.push(cur.trim());
      if (lines.length >= maxLines) {
        lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, -1)}…`;
        return lines;
      }
      cur = ch;
    } else {
      cur = next;
    }
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, maxLines);
}

function loadCorsImage(url: string, timeoutMs = 2400): Promise<HTMLImageElement | null> {
  if (typeof window === "undefined" || typeof Image === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    let settled = false;
    const done = (val: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(val);
    };
    const timer = window.setTimeout(() => done(null), timeoutMs);
    img.onload = () => done(img.naturalWidth > 0 ? img : null);
    img.onerror = () => done(null);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function drawJapanPinMap(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  box: { x: number; y: number; w: number; h: number },
  pinCoords?: [number, number],
) {
  ctx.fillStyle = p.panel;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = p.line;
  ctx.strokeRect(box.x, box.y, box.w, box.h);

  if (typeof Path2D === "undefined") return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x + 4, box.y + 4, box.w - 8, box.h - 8);
  ctx.clip();

  const vbX = 127.0;
  const vbY = -50.6;
  const vbW = 19.6;
  const vbH = 25.4;
  const scale = Math.min((box.w - 28) / vbW, (box.h - 28) / vbH);
  const offsetX = box.x + (box.w - vbW * scale) / 2 - vbX * scale;
  const offsetY = box.y + (box.h - vbH * scale) / 2 - vbY * scale;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  for (const d of shapes.japan) {
    const p2d = new Path2D(d);
    ctx.fillStyle = p.mapFill;
    ctx.fill(p2d);
    ctx.strokeStyle = p.mapStroke;
    ctx.lineWidth = 0.09;
    ctx.stroke(p2d);
  }
  ctx.restore();

  if (pinCoords) {
    const rad = Math.PI / 180;
    const projY = -Math.asinh(Math.tan(pinCoords[1] * rad)) / rad;
    const px = offsetX + pinCoords[0] * scale;
    const py = offsetY + projY * scale;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(181,69,47,0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = p.red;
    ctx.fill();
    ctx.strokeStyle = "#fff8eb";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

function safeCanvasToDataUrl(canvas: HTMLCanvasElement): string | null {
  try {
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function renderWorkShareCard(args: {
  work: ChronicleWork;
  locale: AtlasLocale;
  theme: ShareCardTheme;
  year?: number;
  placesCount: number;
  shareUrl: string;
}): Promise<string | null> {
  if (typeof document === "undefined") return null;
  const { work, locale, theme, placesCount, shareUrl } = args;
  const year = args.year ?? (Number((work.premiere ?? "").slice(0, 4)) || 2000);
  const era = getAnimeEra(year);
  const p = getPalette(theme);
  const t = (zh: string, ja: string, en: string) => (locale === "zh" ? zh : locale === "ja" ? ja : en);

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  drawEditorialFrame(
    ctx,
    p,
    getEraSeal(era, locale),
    t("动漫志 · 作品档案卡", "アニメ誌・作品アーカイブカード", "ANIME ATLAS · WORK CARD"),
    t("1917—2026 日本动漫编年与多平台评分", "1917—2026 日本アニメ年表＆評価比較", "1917–2026 Chronicle & Cross-Platform Ratings"),
    shareUrl.replace(/^https?:\/\//, "").slice(0, 72),
  );

  // Title & subtitle (left column)
  const leftW = 680;
  ctx.fillStyle = p.ink;
  ctx.font = "700 42px Georgia, serif";
  const titleLines = wrapTextLines(ctx, work[locale], leftW, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, 60, 178 + i * 52));

  const subY = 178 + titleLines.length * 52;
  const altTitle = locale === "ja" ? work.en : work.ja;
  if (altTitle && altTitle !== work[locale]) {
    ctx.fillStyle = p.muted;
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillText(altTitle.slice(0, 56), 60, subY);
  }

  // Metadata strip
  const metaParts = [
    String(year),
    formatJapaneseEraYear(year, locale),
    work.format ? (FORMAT_LABELS[work.format]?.[locale] ?? work.format) : "",
    localizeStudio(work.studio, locale),
    localizePeople(work.director, locale),
  ].filter(Boolean);
  ctx.fillStyle = p.ink;
  ctx.font = "600 16px system-ui, sans-serif";
  const metaLines = wrapTextLines(ctx, metaParts.join("  ·  "), leftW, 2);
  metaLines.forEach((line, i) => ctx.fillText(line, 60, subY + 42 + i * 24));

  // Ratings grid
  const ratings = [
    { label: t("豆瓣", "Douban", "Douban"), val: work.dbScore },
    { label: "IMDb", val: work.imdbScore },
    { label: t("番组计划", "Bangumi", "Bangumi"), val: work.score },
    { label: "AniList", val: work.alScore ? work.alScore / 10 : undefined },
  ].filter((r) => typeof r.val === "number" && r.val > 0);

  const ratingY = 394;
  ratings.forEach((r, idx) => {
    const rx = 60 + idx * 172;
    ctx.fillStyle = p.panel;
    ctx.fillRect(rx, ratingY, 158, 92);
    ctx.strokeStyle = p.line;
    ctx.strokeRect(rx, ratingY, 158, 92);
    ctx.fillStyle = p.muted;
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(r.label, rx + 14, ratingY + 26);
    ctx.fillStyle = p.red;
    ctx.font = "700 34px system-ui, sans-serif";
    ctx.fillText(r.val!.toFixed(1), rx + 14, ratingY + 68);
    // score bar
    ctx.fillStyle = p.line;
    ctx.fillRect(rx + 14, ratingY + 78, 130, 5);
    ctx.fillStyle = p.red;
    ctx.fillRect(rx + 14, ratingY + 78, Math.min(130, (r.val! / 10) * 130), 5);
  });

  // Pilgrimage badge
  ctx.fillStyle = p.panel;
  ctx.fillRect(60, 512, 680, 56);
  ctx.strokeStyle = p.line;
  ctx.strokeRect(60, 512, 680, 56);
  ctx.fillStyle = p.ink;
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText(
    placesCount > 0
      ? t(
          `收录真实取景地 / 制作地 ${placesCount} 处 · 支持日本地图探索与 GPX 导出`,
          `実在スポット ${placesCount} カ所を収録・地図＆GPXルート対応`,
          `${placesCount} verified pilgrimage locations mapped · GPX / KML ready`,
        )
      : t(
          `${era.zh}（${era.start}—${era.end}）· 百年动漫编年史档案`,
          `${era.ja}（${era.start}—${era.end}）・日本アニメ百年年表`,
          `${era.en} (${era.start}–${era.end}) · Century Anime Chronicle`,
        ),
    80,
    546,
  );

  // Right column: stylized era bookplate (CORS-safe, never taints canvas)
  const plateBox = { x: 800, y: 120, w: 340, h: 448 };
  ctx.fillStyle = p.panel;
  ctx.fillRect(plateBox.x, plateBox.y, plateBox.w, plateBox.h);
  ctx.strokeStyle = era.bandColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(plateBox.x + 12, plateBox.y + 12, plateBox.w - 24, plateBox.h - 24);
  ctx.lineWidth = 1;

  // Era seal badge inside plate
  ctx.fillStyle = era.bandColor;
  ctx.fillRect(plateBox.x + 130, plateBox.y + 72, 80, 80);
  ctx.fillStyle = "#fff8eb";
  ctx.font = "700 40px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(getEraSeal(era, locale), plateBox.x + 170, plateBox.y + 124);

  ctx.fillStyle = p.ink;
  ctx.font = "700 44px Georgia, serif";
  ctx.fillText(String(year), plateBox.x + 170, plateBox.y + 220);

  ctx.fillStyle = p.muted;
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText(formatJapaneseEraYear(year, locale), plateBox.x + 170, plateBox.y + 252);

  ctx.fillStyle = p.ink;
  ctx.font = "600 20px Georgia, serif";
  const plateTitle = wrapTextLines(ctx, work[locale], 270, 3);
  plateTitle.forEach((line, i) =>
    ctx.fillText(line, plateBox.x + 170, plateBox.y + 314 + i * 30),
  );
  ctx.textAlign = "left";

  return safeCanvasToDataUrl(canvas);
}

export async function renderPlaceShareCard(args: {
  place: AnimePlace;
  locale: AtlasLocale;
  theme: ShareCardTheme;
  workTitles: string[];
  photo?: PlacePhoto;
  shareUrl: string;
}): Promise<string | null> {
  if (typeof document === "undefined") return null;
  const { place, locale, theme, workTitles, photo, shareUrl } = args;
  const p = getPalette(theme);
  const t = (zh: string, ja: string, en: string) => (locale === "zh" ? zh : locale === "ja" ? ja : en);

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  drawEditorialFrame(
    ctx,
    p,
    t("巡", "巡", "SJ"),
    t("动漫志 · 圣地巡礼卡", "アニメ誌・聖地巡礼カード", "ANIME ATLAS · PILGRIMAGE SPOT"),
    `${locale === "zh" ? place.regionZh : locale === "ja" ? place.regionJa : place.regionEn} · ${PLACE_KIND_LABELS[place.kind][locale]}`,
    shareUrl.replace(/^https?:\/\//, "").slice(0, 72),
  );

  // Left column text
  const leftW = 580;
  ctx.fillStyle = p.ink;
  ctx.font = "700 38px Georgia, serif";
  const titleLines = wrapTextLines(ctx, place[locale], leftW, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, 60, 174 + i * 48));

  const yAfterTitle = 174 + titleLines.length * 48;
  ctx.fillStyle = p.muted;
  ctx.font = "500 16px system-ui, sans-serif";
  ctx.fillText(
    `${place.ja}  ·  ${place.coords[1].toFixed(4)}°N, ${place.coords[0].toFixed(4)}°E`,
    60,
    yAfterTitle,
  );

  // Detail excerpt
  const detail = locale === "zh" ? place.detailZh : locale === "ja" ? place.detailJa : place.detailEn;
  ctx.fillStyle = p.ink;
  ctx.font = "400 17px system-ui, sans-serif";
  const detailLines = wrapTextLines(ctx, detail, leftW, 4);
  detailLines.forEach((line, i) => ctx.fillText(line, 60, yAfterTitle + 42 + i * 27));

  // Linked works pills
  if (workTitles.length > 0) {
    ctx.fillStyle = p.red;
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(t("关联作品", "ゆかりの作品", "FEATURED ANIME"), 60, 444);
    ctx.fillStyle = p.ink;
    ctx.font = "600 17px Georgia, serif";
    const worksLine = wrapTextLines(ctx, workTitles.slice(0, 4).join("  /  "), leftW, 2);
    worksLine.forEach((line, i) => ctx.fillText(line, 60, 472 + i * 26));
  }

  // Access tip
  const access = locale === "zh" ? place.accessZh : locale === "ja" ? place.accessJa : place.accessEn;
  if (access) {
    ctx.fillStyle = p.panel;
    ctx.fillRect(60, 520, leftW, 52);
    ctx.strokeStyle = p.line;
    ctx.strokeRect(60, 520, leftW, 52);
    ctx.fillStyle = p.muted;
    ctx.font = "500 14px system-ui, sans-serif";
    const accLine = wrapTextLines(ctx, access, leftW - 28, 1)[0] ?? "";
    ctx.fillText(accLine, 74, 551);
  }

  // Right column: real-world photo (CORS-safe) or Japan map with location pin
  const rightBox = { x: 682, y: 120, w: 458, h: 452 };
  const loadedPhoto = photo?.url ? await loadCorsImage(photo.url) : null;
  if (loadedPhoto) {
    drawCoverImage(ctx, loadedPhoto, rightBox.x, rightBox.y, rightBox.w, rightBox.h);
    ctx.strokeStyle = p.line;
    ctx.strokeRect(rightBox.x, rightBox.y, rightBox.w, rightBox.h);
    if (photo?.credit) {
      ctx.fillStyle = "rgba(15,21,35,0.68)";
      ctx.fillRect(rightBox.x, rightBox.y + rightBox.h - 32, rightBox.w, 32);
      ctx.fillStyle = "#fff8eb";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(photo.credit.slice(0, 56), rightBox.x + 12, rightBox.y + rightBox.h - 11);
    }
    const check = safeCanvasToDataUrl(canvas);
    if (check) return check;
  }

  // Fallback (or if remote image tainted canvas): clean redraw with Japan vector pin map
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = 1200;
  fallbackCanvas.height = 675;
  const fctx = fallbackCanvas.getContext("2d");
  if (!fctx) return null;
  drawEditorialFrame(
    fctx,
    p,
    t("巡", "巡", "SJ"),
    t("动漫志 · 圣地巡礼卡", "アニメ誌・聖地巡礼カード", "ANIME ATLAS · PILGRIMAGE SPOT"),
    `${locale === "zh" ? place.regionZh : locale === "ja" ? place.regionJa : place.regionEn} · ${PLACE_KIND_LABELS[place.kind][locale]}`,
    shareUrl.replace(/^https?:\/\//, "").slice(0, 72),
  );
  fctx.fillStyle = p.ink;
  fctx.font = "700 38px Georgia, serif";
  titleLines.forEach((line, i) => fctx.fillText(line, 60, 174 + i * 48));
  fctx.fillStyle = p.muted;
  fctx.font = "500 16px system-ui, sans-serif";
  fctx.fillText(
    `${place.ja}  ·  ${place.coords[1].toFixed(4)}°N, ${place.coords[0].toFixed(4)}°E`,
    60,
    yAfterTitle,
  );
  fctx.fillStyle = p.ink;
  fctx.font = "400 17px system-ui, sans-serif";
  detailLines.forEach((line, i) => fctx.fillText(line, 60, yAfterTitle + 42 + i * 27));
  if (workTitles.length > 0) {
    fctx.fillStyle = p.red;
    fctx.font = "700 13px system-ui, sans-serif";
    fctx.fillText(t("关联作品", "ゆかりの作品", "FEATURED ANIME"), 60, 444);
    fctx.fillStyle = p.ink;
    fctx.font = "600 17px Georgia, serif";
    wrapTextLines(fctx, workTitles.slice(0, 4).join("  /  "), leftW, 2).forEach((line, i) =>
      fctx.fillText(line, 60, 472 + i * 26),
    );
  }
  drawJapanPinMap(fctx, p, rightBox, place.coords);
  return safeCanvasToDataUrl(fallbackCanvas);
}

export async function renderYearShareCard(args: {
  year: number;
  era: EraDescriptor;
  works: ChronicleWork[];
  totalCount: number;
  locale: AtlasLocale;
  theme: ShareCardTheme;
  shareUrl: string;
}): Promise<string | null> {
  if (typeof document === "undefined") return null;
  const { year, era, works, totalCount, locale, theme, shareUrl } = args;
  const p = getPalette(theme);
  const t = (zh: string, ja: string, en: string) => (locale === "zh" ? zh : locale === "ja" ? ja : en);

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  drawEditorialFrame(
    ctx,
    p,
    getEraSeal(era, locale),
    t("动漫志 · 年份编年卡", "アニメ誌・年次クロニクル", "ANIME ATLAS · YEAR IN ANIME"),
    `${locale === "zh" ? era.zh : locale === "ja" ? era.ja : era.en} (${era.start}–${era.end})`,
    shareUrl.replace(/^https?:\/\//, "").slice(0, 72),
  );

  // Big hero year on left
  ctx.fillStyle = p.red;
  ctx.font = "700 112px Georgia, serif";
  ctx.fillText(String(year), 60, 232);

  ctx.fillStyle = p.ink;
  ctx.font = "600 24px Georgia, serif";
  ctx.fillText(
    `${formatJapaneseEraYear(year, locale)}  ·  ${t(`收录 ${totalCount} 部作品`, `${totalCount}作品収録`, `${totalCount} titles archived`)}`,
    64,
    274,
  );

  // Era summary
  const eraSummary = locale === "zh" ? era.summaryZh : locale === "ja" ? era.summaryJa : era.summaryEn;
  ctx.fillStyle = p.muted;
  ctx.font = "400 16px system-ui, sans-serif";
  wrapTextLines(ctx, eraSummary, 640, 2).forEach((line, i) =>
    ctx.fillText(line, 64, 314 + i * 24),
  );

  // Top landmark titles list
  ctx.fillStyle = p.red;
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText(t("当年代表作", "この年の代表作", "LANDMARK TITLES"), 64, 384);

  works.slice(0, 5).forEach((w, idx) => {
    const rowY = 406 + idx * 34;
    ctx.fillStyle = p.ink;
    ctx.font = "600 17px Georgia, serif";
    const studio = localizeStudio(w.studio, locale);
    const score = w.dbScore ?? w.imdbScore ?? w.score;
    const label = `${idx + 1}.  ${w[locale]}${studio ? ` · ${studio}` : ""}`;
    ctx.fillText(label.slice(0, 52), 64, rowY + 14);
    if (score) {
      ctx.fillStyle = p.red;
      ctx.font = "700 15px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`★ ${score.toFixed(1)}`, 710, rowY + 14);
      ctx.textAlign = "left";
    }
  });

  // Right column: Japan silhouette
  drawJapanPinMap(ctx, p, { x: 752, y: 120, w: 388, h: 452 });
  return safeCanvasToDataUrl(canvas);
}
