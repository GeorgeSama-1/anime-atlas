"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Compass,
  Download,
  ExternalLink,
  Footprints,
  Image as ImageIcon,
  MapPin,
  Route,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import shapes from "./map-shapes.json";
import type { ChronicleWork } from "./chronicle-data";
import { getEraSeal, type AtlasLocale } from "./era-meta";
import type { AnimePlace, PilgrimageRoute } from "./place-data";
import { localizeStudio } from "./studio-names";
import type { AtlasTheme } from "./theme-store";
import {
  clearTrip,
  exportPassportJson,
  importPassportState,
  moveTripStop,
  parseAndValidatePassportJson,
  removeTripStop,
  resetPassport,
  setPlaceMark,
  setTripName,
  setTripStops,
  setWorkMark,
  type PassportState,
} from "./passport-store";
import {
  computePrefectureStats,
  computeWorkPassportStats,
} from "./chronicle-insights";
import {
  buildGoogleMapsTripUrl,
  buildTripGpx,
  buildTripKml,
  computeTripStats,
  downloadTextFile,
  formatTripDuration,
  optimizeTripOrder,
  sanitizeFilename,
} from "./trip-export";
import { buildAtlasShareUrl } from "./url-state";
import styles from "./passport-extras.module.css";

export type PassportTab = "places" | "works" | "trip";

type Props = {
  open: boolean;
  tab: PassportTab;
  onTabChange: (tab: PassportTab) => void;
  onClose: () => void;
  locale: AtlasLocale;
  theme: AtlasTheme;
  passport: PassportState;
  places: AnimePlace[];
  works: ChronicleWork[];
  earliestYear: Map<string, number>;
  routes: PilgrimageRoute[];
  onSelectPlace: (place: AnimePlace) => void;
  onSelectWork: (workId: string) => void;
  onSelectStudio: (studio: string) => void;
  onSelectPrefecture: (regionKey: string, samplePlace?: AnimePlace) => void;
  onPreviewCustomTrip: () => void;
};

const MAJOR_REGION_ORDER: { key: string; zh: string; ja: string; en: string }[] = [
  { key: "Hokkaido", zh: "北海道", ja: "北海道", en: "Hokkaido" },
  { key: "Tohoku", zh: "东北", ja: "東北", en: "Tohoku" },
  { key: "Kanto", zh: "关东", ja: "関東", en: "Kanto" },
  { key: "Chubu", zh: "中部", ja: "中部", en: "Chubu" },
  { key: "Kansai", zh: "关西", ja: "関西", en: "Kansai" },
  { key: "Chugoku", zh: "中国", ja: "中国", en: "Chugoku" },
  { key: "Shikoku", zh: "四国", ja: "四国", en: "Shikoku" },
  { key: "Kyushu", zh: "九州", ja: "九州", en: "Kyushu" },
  { key: "Okinawa", zh: "冲绳", ja: "沖縄", en: "Okinawa" },
];

export function PassportModal({
  open,
  tab,
  onTabChange,
  onClose,
  locale,
  theme,
  passport,
  places,
  works,
  earliestYear,
  routes,
  onSelectPlace,
  onSelectWork,
  onSelectStudio,
  onSelectPrefecture,
  onPreviewCustomTrip,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hoveredPrefIdx, setHoveredPrefIdx] = useState<number | null>(null);
  const [placeListFilter, setPlaceListFilter] = useState<"visited" | "want">("visited");
  const [workListFilter, setWorkListFilter] = useState<"watched" | "plan">("watched");
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [tripCopied, setTripCopied] = useState(false);
  const [optimizeNote, setOptimizeNote] = useState<string | null>(null);

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  const placeById = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const workById = useMemo(() => new Map(works.map((w) => [w.id, w])), [works]);

  const prefSummary = useMemo(
    () => computePrefectureStats(places, passport.places, passport.trip),
    [places, passport.places, passport.trip],
  );

  const workStats = useMemo(
    () => computeWorkPassportStats(works, earliestYear, passport.works),
    [works, earliestYear, passport.works],
  );

  const regionBreakdown = useMemo(() => {
    const map = new Map<string, { visited: number; total: number }>();
    for (const r of MAJOR_REGION_ORDER) map.set(r.key, { visited: 0, total: 0 });
    for (const pref of prefSummary.prefectures) {
      const bucket = map.get(pref.majorRegionKey);
      if (!bucket) continue;
      bucket.total += 1;
      if (pref.visitedCount > 0) bucket.visited += 1;
    }
    return MAJOR_REGION_ORDER.map((r) => ({
      ...r,
      ...(map.get(r.key) ?? { visited: 0, total: 0 }),
    }));
  }, [prefSummary]);

  const markedPlaces = useMemo(() => {
    return Object.entries(passport.places)
      .filter(([, mark]) => mark === placeListFilter)
      .map(([id]) => placeById.get(id))
      .filter((p): p is AnimePlace => Boolean(p));
  }, [passport.places, placeListFilter, placeById]);

  const markedWorks = useMemo(() => {
    return Object.entries(passport.works)
      .filter(([, mark]) => mark === workListFilter)
      .map(([id]) => workById.get(id))
      .filter((w): w is ChronicleWork => Boolean(w))
      .sort((a, b) => (earliestYear.get(a.id) ?? 0) - (earliestYear.get(b.id) ?? 0));
  }, [passport.works, workListFilter, workById, earliestYear]);

  const tripStops = useMemo(
    () =>
      passport.trip
        .map((id) => placeById.get(id))
        .filter((p): p is AnimePlace => Boolean(p)),
    [passport.trip, placeById],
  );

  const tripStats = useMemo(() => computeTripStats(tripStops), [tripStops]);
  const googleMapsTrip = useMemo(() => buildGoogleMapsTripUrl(tripStops), [tripStops]);

  const effectiveTripTitle =
    passport.tripName?.trim() ||
    t("我的日本动漫巡礼行程", "マイアニメ聖地巡礼ルート", "My Anime Pilgrimage Trip");

  const hoveredPref =
    hoveredPrefIdx !== null ? prefSummary.prefectures[hoveredPrefIdx] : null;

  const handleGenerateShareCard = () => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDark = theme === "dark";
    const bg = isDark ? "#0f1523" : "#faf6ee";
    const panel = isDark ? "#161f33" : "#f0e8da";
    const ink = isDark ? "#efe7d8" : "#2f2821";
    const muted = isDark ? "#a6b2c6" : "#6e6457";
    const red = isDark ? "#ef8a68" : "#b5452f";
    const gold = isDark ? "#ebc06c" : "#c89132";
    const line = isDark ? "rgba(229,198,141,0.2)" : "rgba(112,96,76,0.22)";

    // Background & decorative editorial frame
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 675);
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 1148, 623);
    ctx.strokeStyle = red;
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, 1132, 607);

    // Brand vermilion seal
    ctx.fillStyle = red;
    ctx.fillRect(64, 62, 54, 54);
    ctx.strokeStyle = "rgba(255,248,235,0.6)";
    ctx.strokeRect(69, 67, 44, 44);
    ctx.fillStyle = "#fff8eb";
    ctx.font = "700 26px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t("印", "印", "AA"), 91, 90);

    // Header title
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = ink;
    ctx.font = "700 34px serif";
    ctx.fillText(
      t("动漫志 · 巡礼护照", "アニメ誌・聖地巡礼手帳", "ANIME ATLAS PASSPORT"),
      134,
      94,
    );
    ctx.fillStyle = muted;
    ctx.font = "500 17px system-ui, sans-serif";
    ctx.fillText(
      t(
        "1917—2026 日本动漫百年编年史与列岛巡礼足迹",
        "1917—2026 日本アニメ百年史・47都道府県巡礼記録",
        "1917–2026 Japanese Anime Chronicle & 47-Prefecture Pilgrimage Record",
      ),
      134,
      121,
    );

    // KPI Cards (left column)
    const kpis = [
      {
        val: `${prefSummary.visitedPrefectures} / 47`,
        label: t("都道府县制霸", "都道府県制覇", "Prefectures Conquered"),
      },
      {
        val: `${prefSummary.visitedPlaces}`,
        label: t("已巡礼圣地", "巡礼済スポット", "Pilgrimage Sites Visited"),
      },
      {
        val: `${workStats.watchedCount}`,
        label: t("已看动画作品", "視聴済アニメ", "Anime Titles Watched"),
      },
      {
        val: `${tripStops.length}`,
        label: t("自定义行程站点", "マイルート地点", "Custom Trip Stops"),
      },
    ];

    kpis.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 64 + col * 290;
      const y = 166 + row * 124;
      ctx.fillStyle = panel;
      ctx.fillRect(x, y, 270, 104);
      ctx.strokeStyle = line;
      ctx.strokeRect(x, y, 270, 104);
      ctx.fillStyle = red;
      ctx.font = "700 40px system-ui, sans-serif";
      ctx.fillText(item.val, x + 20, y + 54);
      ctx.fillStyle = muted;
      ctx.font = "600 15px system-ui, sans-serif";
      ctx.fillText(item.label, x + 20, y + 84);
    });

    // Era Seal Strip (bottom left)
    ctx.fillStyle = muted;
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(t("百年时代观影印记", "時代別視聴スタンプ", "CENTURY ERA STAMPS"), 64, 448);

    workStats.byEra.slice(0, 9).forEach((entry, idx) => {
      const x = 64 + idx * 62;
      const y = 464;
      const lit = entry.watched > 0;
      ctx.fillStyle = lit ? entry.era.bandColor : panel;
      ctx.fillRect(x, y, 52, 52);
      ctx.strokeStyle = lit ? gold : line;
      ctx.strokeRect(x, y, 52, 52);
      ctx.fillStyle = lit ? "#fffaf0" : muted;
      ctx.font = "700 18px serif";
      ctx.textAlign = "center";
      ctx.fillText(getEraSeal(entry.era, locale), x + 26, y + 29);
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText(String(entry.watched), x + 26, y + 46);
    });
    ctx.textAlign = "left";

    // Top studio / footer
    const topStudio = workStats.topStudios[0];
    ctx.fillStyle = ink;
    ctx.font = "500 16px system-ui, sans-serif";
    const subLine = topStudio
      ? t(
          `最常看制作社：${localizeStudio(topStudio.studio, locale)}（${topStudio.count} 部）`,
          `最多視聴スタジオ：${localizeStudio(topStudio.studio, locale)}（${topStudio.count}作品）`,
          `Top Studio: ${localizeStudio(topStudio.studio, locale)} (${topStudio.count} titles)`,
        )
      : t(
          "纯静态开源项目 · geohu.com/anime",
          "オープンソース・静的Webアプリ · geohu.com/anime",
          "Open-Source Interactive Atlas · geohu.com/anime",
        );
    ctx.fillText(subLine, 64, 566);

    ctx.fillStyle = muted;
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText(
      `Anime Atlas · ${new Date().toISOString().slice(0, 10)}`,
      64,
      604,
    );

    // Right column: 47-Prefecture Japan Silhouette
    ctx.fillStyle = panel;
    ctx.fillRect(664, 70, 472, 540);
    ctx.strokeStyle = line;
    ctx.strokeRect(664, 70, 472, 540);

    if (typeof Path2D !== "undefined") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(668, 74, 464, 532);
      ctx.clip();
      // Map shapes.japan viewBox (127.2 .. 146.2, -50.8 .. -25.2) into (686..1118, 92..590)
      const vbX = 127.0;
      const vbY = -50.6;
      const vbW = 19.6;
      const vbH = 25.4;
      const scale = Math.min(432 / vbW, 496 / vbH);
      const offsetX = 684 + (432 - vbW * scale) / 2 - vbX * scale;
      const offsetY = 92 + (496 - vbH * scale) / 2 - vbY * scale;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      shapes.japan.forEach((d, i) => {
        const p2d = new Path2D(d);
        if (prefSummary.visitedPrefIndices.has(i)) {
          ctx.fillStyle = red;
        } else if (prefSummary.wantPrefIndices.has(i)) {
          ctx.fillStyle = gold;
        } else {
          ctx.fillStyle = isDark ? "#28354d" : "#dfd5c3";
        }
        ctx.fill(p2d);
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.22)" : "rgba(72,58,42,0.3)";
        ctx.lineWidth = 0.09;
        ctx.stroke(p2d);
      });
      ctx.restore();
    }

    const dataUrl = canvas.toDataURL("image/png");
    setShareCardUrl(dataUrl);
  };

  const handleDownloadShareCard = () => {
    if (!shareCardUrl) return;
    const a = document.createElement("a");
    a.href = shareCardUrl;
    a.download = `anime-atlas-passport-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportJson = () => {
    const json = exportPassportJson(passport);
    downloadTextFile(
      `anime-atlas-passport-${new Date().toISOString().slice(0, 10)}.json`,
      json,
      "application/json;charset=utf-8",
    );
    setFeedback({
      kind: "ok",
      text: t("已导出巡礼护照备份文件。", "バックアップJSONを出力しました。", "Passport JSON exported."),
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const validPlaces = new Set(places.map((p) => p.id));
      const res = parseAndValidatePassportJson(text, validPlaces);
      if (!res.ok) {
        setFeedback({
          kind: "err",
          text: t(
            "文件格式无效，请选择动漫志导出的 JSON 备份。",
            "無効なJSONファイルです。アニメ誌のバックアップを選択してください。",
            "Invalid backup file. Please select an Anime Atlas JSON export.",
          ),
        });
        return;
      }
      importPassportState(res.state, importMode);
      setFeedback({
        kind: "ok",
        text: t(
          `已${importMode === "merge" ? "合并" : "覆盖"}导入：${res.stats.places} 处圣地 · ${res.stats.works} 部作品 · ${res.stats.trip} 站行程。`,
          `${importMode === "merge" ? "統合" : "上書き"}完了：聖地${res.stats.places}件・作品${res.stats.works}件・行程${res.stats.trip}地点。`,
          `Imported (${importMode}): ${res.stats.places} places · ${res.stats.works} titles · ${res.stats.trip} trip stops.`,
        ),
      });
    } catch {
      setFeedback({
        kind: "err",
        text: t("读取文件失败。", "ファイルの読み込みに失敗しました。", "Failed to read file."),
      });
    }
  };

  const handleOptimizeTrip = () => {
    if (tripStops.length < 3) return;
    const beforeKm = tripStats.totalKm;
    const optimized = optimizeTripOrder(tripStops);
    const afterKm = computeTripStats(optimized).totalKm;
    setTripStops(optimized.map((p) => p.id));
    const saved = Math.max(0, beforeKm - afterKm);
    setOptimizeNote(
      saved >= 0.2
        ? t(
            `已按地理距离重排，缩短约 ${saved.toFixed(1)} 公里`,
            `距離順に最適化し約${saved.toFixed(1)}km短縮しました`,
            `Optimized route order — saved ~${saved.toFixed(1)} km`,
          )
        : t(
            "当前顺序已接近地理最优路径",
            "現在のルートはすでにほぼ最短です",
            "Current order is already near-optimal",
          ),
    );
  };

  const handleCopyTripLink = () => {
    if (!tripStops.length || typeof window === "undefined") return;
    const url = buildAtlasShareUrl(
      window.location.href,
      {
        mode: "pilgrimage",
        trip: tripStops.map((s) => s.id),
        tripName: passport.tripName,
      },
      locale,
    );
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setTripCopied(true);
    window.setTimeout(() => setTripCopied(false), 1800);
  };

  const handleImportWantToTrip = () => {
    const wantIds = Object.entries(passport.places)
      .filter(([, m]) => m === "want")
      .map(([id]) => id)
      .filter((id) => placeById.has(id));
    if (!wantIds.length) return;
    setTripStops([...passport.trip, ...wantIds]);
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.passportDialog}
      aria-labelledby="passport-modal-title"
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={styles.passportShell}>
        <header className={styles.passportHead}>
          <div className={styles.passportTitleGroup}>
            <span className={styles.passportSeal} aria-hidden="true">
              {t("印", "印", "PP")}
            </span>
            <div>
              <h2 id="passport-modal-title">
                {t("巡礼护照与行程规划", "聖地巡礼手帳・マイ行程", "Pilgrimage Passport & Trip Planner")}
              </h2>
              <div className={styles.passportSub}>
                {t(
                  "数据仅保存在本地浏览器，支持 JSON 备份与 GPX/KML 离线导出",
                  "ローカル保存のみ・JSONバックアップとGPX/KML出力に対応",
                  "Stored locally in your browser · JSON backup & GPX/KML offline export",
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={t("关闭护照窗口", "閉じる", "Close passport")}
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </header>

        <div
          className={styles.tabBar}
          role="tablist"
          aria-label={t("护照分类", "手帳タブ", "Passport sections")}
        >
          <button
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={tab === "places"}
            onClick={() => onTabChange("places")}
          >
            <MapPin size={13} />
            <span>{t("47 都道府县制霸", "47都道府県制覇", "47 Prefectures")}</span>
            <em className={styles.tabBadge}>{prefSummary.visitedPrefectures}/47</em>
          </button>
          <button
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={tab === "works"}
            onClick={() => onTabChange("works")}
          >
            <BookOpen size={13} />
            <span>{t("观影印章簿", "視聴スタンプ帳", "Watch Archive")}</span>
            <em className={styles.tabBadge}>{workStats.watchedCount}</em>
          </button>
          <button
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={tab === "trip"}
            onClick={() => onTabChange("trip")}
          >
            <Route size={13} />
            <span>{t("我的行程 · GPX/KML", "マイ行程・GPX/KML", "My Trip · GPX/KML")}</span>
            <em className={styles.tabBadge}>{tripStops.length}</em>
          </button>
        </div>

        <div className={styles.passportBody}>
          {/* ======================== TAB 1: 47 PREFECTURES ======================== */}
          {tab === "places" && (
            <>
              <div className={styles.kpiRow}>
                <div className={styles.kpiCard}>
                  <strong>{prefSummary.visitedPrefectures} / 47</strong>
                  <span>{t("已制霸都道府县", "制覇した都道府県", "Prefectures Visited")}</span>
                  <small>
                    {Math.round((prefSummary.visitedPrefectures / 47) * 100)}%
                  </small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{prefSummary.visitedPlaces}</strong>
                  <span>{t("已打卡圣地", "巡礼済スポット", "Sites Checked In")}</span>
                  <small>/ {prefSummary.totalPlaces}</small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{prefSummary.wantPlaces}</strong>
                  <span>{t("想去清单", "行きたい聖地", "Want to Visit")}</span>
                  <small>
                    {prefSummary.wantPrefectures} {t("府县", "都道府県", "prefs")}
                  </small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{tripStops.length}</strong>
                  <span>{t("行程规划站点", "行程登録地点", "Stops in Trip")}</span>
                  <small>
                    {tripStats.totalKm > 0 ? `${tripStats.totalKm.toFixed(0)} km` : "—"}
                  </small>
                </div>
              </div>

              <div className={styles.conquestGrid}>
                <div className={styles.miniMapBox}>
                  <div className={styles.miniMapHeader}>
                    <span>{t("列岛制霸图鉴（点击府县直达）", "列島制覇マップ（クリックで移動）", "Japan Conquest Map (click prefecture)")}</span>
                    <div className={styles.miniLegend}>
                      <span className={styles.legendSwatch}>
                        <i style={{ background: "var(--red)" }} />
                        {t("已巡礼", "巡礼済", "Visited")}
                      </span>
                      <span className={styles.legendSwatch}>
                        <i style={{ background: "var(--gold)" }} />
                        {t("想去/行程", "計画中", "Planned")}
                      </span>
                    </div>
                  </div>

                  <svg
                    className={styles.miniMapSvg}
                    viewBox="126.5 -50.8 20.5 25.8"
                    role="img"
                    aria-label={t("日本 47 都道府县巡礼进度图", "日本47都道府県巡礼マップ", "Japan 47-prefecture pilgrimage map")}
                  >
                    {shapes.japan.map((d, i) => {
                      const pref = prefSummary.prefectures[i];
                      const isVisited = prefSummary.visitedPrefIndices.has(i);
                      const isWant = !isVisited && prefSummary.wantPrefIndices.has(i);
                      const prefLabel =
                        locale === "zh" ? pref?.zh : locale === "ja" ? pref?.ja : pref?.en;
                      return (
                        <path
                          key={i}
                          d={d}
                          className={`${styles.miniPref} ${
                            isVisited
                              ? styles.miniPrefVisited
                              : isWant
                                ? styles.miniPrefWant
                                : ""
                          }`}
                          onMouseEnter={() => setHoveredPrefIdx(i)}
                          onMouseLeave={() => setHoveredPrefIdx((cur) => (cur === i ? null : cur))}
                          onClick={() => {
                            if (!pref) return;
                            const sample = pref.samplePlaceId
                              ? placeById.get(pref.samplePlaceId)
                              : undefined;
                            onSelectPrefecture(pref.majorRegionKey, sample);
                          }}
                        >
                          <title>
                            {prefLabel} ({pref?.visitedCount ?? 0}/{pref?.totalPlaces ?? 0})
                          </title>
                        </path>
                      );
                    })}
                  </svg>

                  <div className={styles.hoverPrefBar}>
                    {hoveredPref ? (
                      <>
                        <strong>
                          {locale === "zh"
                            ? hoveredPref.zh
                            : locale === "ja"
                              ? hoveredPref.ja
                              : hoveredPref.en}
                        </strong>
                        <span>
                          {t(
                            `已巡礼 ${hoveredPref.visitedCount} / ${hoveredPref.totalPlaces} 处${hoveredPref.wantCount ? ` · 想去 ${hoveredPref.wantCount}` : ""}`,
                            `巡礼済 ${hoveredPref.visitedCount}/${hoveredPref.totalPlaces}件${hoveredPref.wantCount ? `・行きたい ${hoveredPref.wantCount}` : ""}`,
                            `${hoveredPref.visitedCount}/${hoveredPref.totalPlaces} visited${hoveredPref.wantCount ? ` · ${hoveredPref.wantCount} saved` : ""}`,
                          )}
                        </span>
                      </>
                    ) : (
                      <span>
                        {t(
                          "悬停查看各都道府县进度，点击直接前往探索",
                          "都道府県にカーソルを合わせて進捗を確認、クリックで探索",
                          "Hover a prefecture for stats, click to explore its spots",
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.regionBars}>
                  <h3 className={styles.sectionTitle}>
                    <span>{t("各地区制霸率", "地方別制覇率", "REGION COVERAGE")}</span>
                  </h3>
                  {regionBreakdown.map((reg) => {
                    const pct = reg.total > 0 ? Math.round((reg.visited / reg.total) * 100) : 0;
                    return (
                      <div key={reg.key} className={styles.regionRow}>
                        <span>{reg[locale]}</span>
                        <div className={styles.barTrack}>
                          <div className={styles.barFill} style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                          {reg.visited}/{reg.total}
                        </span>
                      </div>
                    );
                  })}

                  <h3 className={styles.sectionTitle} style={{ marginTop: 8 }}>
                    <span>{t("已点亮府县", "訪問・計画中の都道府県", "ACTIVE PREFECTURES")}</span>
                  </h3>
                  <div className={styles.prefChipCloud}>
                    {prefSummary.prefectures
                      .filter((p) => p.visitedCount > 0 || p.wantCount > 0 || p.tripCount > 0)
                      .map((p) => (
                        <button
                          key={p.index}
                          type="button"
                          className={styles.prefChip}
                          data-state={p.visitedCount > 0 ? "visited" : "want"}
                          onClick={() => {
                            const sample = p.samplePlaceId
                              ? placeById.get(p.samplePlaceId)
                              : undefined;
                            onSelectPrefecture(p.majorRegionKey, sample);
                          }}
                        >
                          {locale === "zh" ? p.zh : locale === "ja" ? p.ja : p.en} (
                          {p.visitedCount > 0 ? p.visitedCount : p.wantCount + p.tripCount})
                        </button>
                      ))}
                    {prefSummary.visitedPrefectures === 0 && prefSummary.wantPrefectures === 0 && (
                      <span style={{ fontSize: 12, color: "var(--muted)" }}>
                        {t(
                          "在任意地点档案中点击「已巡礼打卡」或「想去」即可点亮版图。",
                          "各地点詳細から「巡礼済」や「行きたい」を押すと地図が点灯します。",
                          "Stamp places as Visited or Want to Visit to light up the map.",
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.cardPanel}>
                <div className={styles.sectionTitle}>
                  <span>{t("我的圣地记录", "マイ聖地リスト", "MARKED LOCATIONS")}</span>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${placeListFilter === "visited" ? styles.miniBtnActive : ""}`}
                      onClick={() => setPlaceListFilter("visited")}
                    >
                      {t("已巡礼", "巡礼済", "Visited")} ({prefSummary.visitedPlaces})
                    </button>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${placeListFilter === "want" ? styles.miniBtnActive : ""}`}
                      onClick={() => setPlaceListFilter("want")}
                    >
                      {t("想去", "行きたい", "Want to go")} ({prefSummary.wantPlaces})
                    </button>
                  </div>
                </div>

                {markedPlaces.length > 0 ? (
                  <div className={styles.listBox}>
                    {markedPlaces.map((pl) => (
                      <div key={pl.id} className={styles.itemRow}>
                        <button
                          type="button"
                          className={styles.itemMain}
                          onClick={() => onSelectPlace(pl)}
                        >
                          <strong>{pl[locale]}</strong>
                          <small>
                            {locale === "zh"
                              ? pl.regionZh
                              : locale === "ja"
                                ? pl.regionJa
                                : pl.regionEn}{" "}
                            · {locale === "zh" ? pl.cityZh : locale === "ja" ? pl.cityJa : pl.cityEn}
                          </small>
                        </button>
                        <div className={styles.itemActions}>
                          <button
                            type="button"
                            className={styles.miniBtn}
                            onClick={() =>
                              setPlaceMark(pl.id, placeListFilter === "visited" ? "want" : "visited")
                            }
                          >
                            {placeListFilter === "visited"
                              ? t("移至想去", "行きたいへ", "Move to want")
                              : t("标为已巡礼", "巡礼済にする", "Mark visited")}
                          </button>
                          <button
                            type="button"
                            className={styles.miniBtn}
                            aria-label={t("移除标记", "解除", "Remove mark")}
                            onClick={() => setPlaceMark(pl.id, null)}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                    {placeListFilter === "visited"
                      ? t(
                          "尚未打卡任何圣地。前往「圣地巡礼」模式点击任意地点即可盖章记录。",
                          "まだ巡礼済スポットがありません。聖地巡礼モードからスタンプを記録しましょう。",
                          "No visited sites yet. Open any location in Pilgrimage mode to stamp it.",
                        )
                      : t(
                          "「想去」清单为空。收藏想去的圣地后可一键导入行程单。",
                          "「行きたい」リストは空です。保存した聖地はマイ行程へ一括追加できます。",
                          "Your wishlist is empty. Save places you want to visit to plan your trip.",
                        )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ======================== TAB 2: WATCHING ARCHIVE ======================== */}
          {tab === "works" && (
            <>
              <div className={styles.kpiRow}>
                <div className={styles.kpiCard}>
                  <strong>{workStats.watchedCount}</strong>
                  <span>{t("已看作品", "視聴済作品", "Watched")}</span>
                  <small>/ {works.length}</small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{workStats.planCount}</strong>
                  <span>{t("想看清单", "見たい作品", "Plan to Watch")}</span>
                  <small>{t("待补番", "視聴予定", "Queued")}</small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{workStats.avgScore ? workStats.avgScore.toFixed(2) : "—"}</strong>
                  <span>{t("已看均分", "視聴平均点", "Avg Score")}</span>
                  <small>Bangumi / DB</small>
                </div>
                <div className={styles.kpiCard}>
                  <strong>
                    {workStats.oldestWatchedYear && workStats.newestWatchedYear
                      ? `${workStats.oldestWatchedYear}→${workStats.newestWatchedYear}`
                      : "—"}
                  </strong>
                  <span>{t("观影年代跨度", "鑑賞年代幅", "Year Span")}</span>
                  <small>{t("百年轴覆盖", "年表レンジ", "Chronicle range")}</small>
                </div>
              </div>

              <div>
                <h3 className={styles.sectionTitle} style={{ marginBottom: 8 }}>
                  <span>{t("百年时代观影印章", "時代別視聴スタンプ", "ERA WATCHING STAMPS")}</span>
                </h3>
                <div className={styles.eraStampGrid}>
                  {workStats.byEra.map(({ era, watched, plan, total }) => (
                    <div
                      key={era.id}
                      className={styles.eraStampCard}
                      data-active={watched > 0}
                    >
                      <span
                        className={styles.eraSealMini}
                        style={{
                          background: watched > 0 ? era.bandColor : "var(--muted)",
                          opacity: watched > 0 ? 1 : 0.45,
                        }}
                      >
                        {getEraSeal(era, locale)}
                      </span>
                      <div className={styles.eraStampInfo}>
                        <strong>{era[locale]}</strong>
                        <small>
                          {t(
                            `已看 ${watched}${plan ? ` · 想看 ${plan}` : ""} / ${total}`,
                            `視聴 ${watched}${plan ? `・予定 ${plan}` : ""} / ${total}`,
                            `${watched} watched${plan ? ` · ${plan} plan` : ""} / ${total}`,
                          )}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {workStats.topStudios.length > 0 && (
                <div className={styles.cardPanel}>
                  <h3 className={styles.sectionTitle}>
                    <span>{t("最常看制作社", "よく見る制作会社", "TOP WATCHED STUDIOS")}</span>
                  </h3>
                  <div className={styles.btnRow}>
                    {workStats.topStudios.map(({ studio, count }) => (
                      <button
                        key={studio}
                        type="button"
                        className={styles.miniBtn}
                        onClick={() => onSelectStudio(studio)}
                      >
                        <span>{localizeStudio(studio, locale)}</span>
                        <strong>×{count}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.cardPanel}>
                <div className={styles.sectionTitle}>
                  <span>{t("我的作品印章", "マイ作品リスト", "MARKED TITLES")}</span>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${workListFilter === "watched" ? styles.miniBtnActive : ""}`}
                      onClick={() => setWorkListFilter("watched")}
                    >
                      {t("已看", "視聴済", "Watched")} ({workStats.watchedCount})
                    </button>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${workListFilter === "plan" ? styles.miniBtnActive : ""}`}
                      onClick={() => setWorkListFilter("plan")}
                    >
                      {t("想看", "見たい", "Plan to Watch")} ({workStats.planCount})
                    </button>
                  </div>
                </div>
                {markedWorks.length > 0 ? (
                  <div className={styles.listBox}>
                    {markedWorks.slice(0, 60).map((w) => (
                      <div key={w.id} className={styles.itemRow}>
                        <button
                          type="button"
                          className={styles.itemMain}
                          onClick={() => onSelectWork(w.id)}
                        >
                          <strong>{w[locale]}</strong>
                          <small>
                            {[
                              earliestYear.get(w.id),
                              localizeStudio(w.studio, locale),
                              w.score ? `★${w.score.toFixed(1)}` : undefined,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        </button>
                        <div className={styles.itemActions}>
                          <button
                            type="button"
                            className={styles.miniBtn}
                            onClick={() =>
                              setWorkMark(w.id, workListFilter === "watched" ? "plan" : "watched")
                            }
                          >
                            {workListFilter === "watched"
                              ? t("移至想看", "見たいへ", "Move to plan")
                              : t("标为已看", "視聴済にする", "Mark watched")}
                          </button>
                          <button
                            type="button"
                            className={styles.miniBtn}
                            aria-label={t("移除标记", "解除", "Remove mark")}
                            onClick={() => setWorkMark(w.id, null)}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                    {t(
                      "在任意作品详情或编年史中点击「已看」或「想看」即可记录观影足迹。",
                      "各作品の詳細から「視聴済」や「見たい」を押すと記録されます。",
                      "Mark titles as Watched or Plan to Watch from any title dossier.",
                    )}
                  </div>
                )}
              </div>

              {/* Share Card Generator + Local JSON Backup/Restore */}
              <div className={styles.cardPanel}>
                <h3 className={styles.sectionTitle}>
                  <span>{t("印章分享卡与数据备份", "シェアカード作成・JSONバックアップ", "SHARE CARD & JSON BACKUP")}</span>
                </h3>
                <div className={styles.btnRow}>
                  <button
                    type="button"
                    className={`${styles.miniBtn} ${styles.miniBtnPrimary}`}
                    onClick={handleGenerateShareCard}
                  >
                    <ImageIcon size={13} />
                    <span>{t("生成印章分享图", "シェアカード生成", "Generate Share Card")}</span>
                  </button>
                  {shareCardUrl && (
                    <button
                      type="button"
                      className={styles.miniBtn}
                      onClick={handleDownloadShareCard}
                    >
                      <Download size={13} />
                      <span>{t("下载 PNG", "PNG保存", "Download PNG")}</span>
                    </button>
                  )}
                  <button type="button" className={styles.miniBtn} onClick={handleExportJson}>
                    <Download size={13} />
                    <span>{t("导出 JSON 备份", "JSON書出", "Export JSON")}</span>
                  </button>
                  <select
                    className={styles.tripSelect}
                    aria-label={t("导入方式", "読込モード", "Import mode")}
                    value={importMode}
                    onChange={(e) => setImportMode(e.target.value as "merge" | "replace")}
                  >
                    <option value="merge">{t("导入时合并", "統合して読込", "Import: Merge")}</option>
                    <option value="replace">{t("导入时覆盖", "上書き読込", "Import: Replace")}</option>
                  </select>
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>{t("导入 JSON", "JSON読込", "Import JSON")}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    style={{ display: "none" }}
                    onChange={handleImportFile}
                  />
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={() => {
                      if (!confirmReset) {
                        setConfirmReset(true);
                        return;
                      }
                      resetPassport();
                      setConfirmReset(false);
                      setShareCardUrl(null);
                      setFeedback({
                        kind: "ok",
                        text: t("已清空本地护照记录。", "ローカル記録を初期化しました。", "Local passport cleared."),
                      });
                    }}
                  >
                    <Trash2 size={13} />
                    <span>
                      {confirmReset
                        ? t("再次点击确认清空", "もう一度押して確定", "Click again to confirm")
                        : t("清空数据", "初期化", "Reset")}
                    </span>
                  </button>
                </div>

                {feedback && (
                  <div className={feedback.kind === "ok" ? styles.statusMsg : styles.errorMsg}>
                    {feedback.text}
                  </div>
                )}

                {shareCardUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shareCardUrl}
                    alt={t("动漫志巡礼护照分享卡", "アニメ誌巡礼シェアカード", "Anime Atlas Passport Share Card")}
                    className={styles.sharePreviewImg}
                  />
                )}
              </div>
            </>
          )}

          {/* ======================== TAB 3: CUSTOM TRIP PLANNER ======================== */}
          {tab === "trip" && (
            <>
              <div className={styles.tripHeaderRow}>
                <input
                  type="text"
                  className={styles.tripNameInput}
                  value={passport.tripName ?? ""}
                  onChange={(e) => setTripName(e.target.value)}
                  aria-label={t("自定义行程名称", "マイ行程タイトル", "Custom trip name")}
                  placeholder={t(
                    "给你的行程起个名字（例如：2026 关西京阿尼巡礼）",
                    "行程タイトルを入力（例：2026 関西・宇治聖地巡礼）",
                    "Name your trip (e.g., 2026 Kansai Pilgrimage)",
                  )}
                />
                <select
                  className={styles.tripSelect}
                  aria-label={t("从精选路线导入", "厳選ルートから読込", "Import from curated route")}
                  value=""
                  onChange={(e) => {
                    const rt = routes.find((r) => r.id === e.target.value);
                    if (!rt) return;
                    setTripStops(rt.stops, rt[locale]);
                    setOptimizeNote(null);
                  }}
                >
                  <option value="">
                    {t("从 30 条精选路线导入…", "厳選30ルートから読込…", "Clone curated route…")}
                  </option>
                  {routes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt[locale]} ({rt.stops.length} {t("站", "地点", "stops")})
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.kpiRow}>
                <div className={styles.kpiCard}>
                  <strong>{tripStats.stopCount}</strong>
                  <span>{t("行程站点", "登録地点", "Stops")}</span>
                </div>
                <div className={styles.kpiCard}>
                  <strong>
                    {tripStats.totalKm >= 10
                      ? `${tripStats.totalKm.toFixed(0)} km`
                      : `${tripStats.totalKm.toFixed(1)} km`}
                  </strong>
                  <span>{t("直线总跨度", "総移動距離", "Total Span")}</span>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{formatTripDuration(tripStats.estimatedMinutes, locale)}</strong>
                  <span>{t("建议预留时长", "所要時間目安", "Est. Duration")}</span>
                </div>
                <div className={styles.kpiCard}>
                  <strong>{tripStats.prefectureCount}</strong>
                  <span>{t("跨越府县", "横断都道府県", "Prefectures")}</span>
                </div>
              </div>

              <div className={styles.btnRow}>
                <button
                  type="button"
                  className={`${styles.miniBtn} ${styles.miniBtnPrimary}`}
                  disabled={tripStops.length === 0}
                  onClick={onPreviewCustomTrip}
                >
                  <Compass size={13} />
                  <span>{t("在地图预览路线", "地図でプレビュー", "Preview on Map")}</span>
                </button>
                <button
                  type="button"
                  className={styles.miniBtn}
                  disabled={tripStops.length < 3}
                  onClick={handleOptimizeTrip}
                >
                  <Sparkles size={13} />
                  <span>{t("按距离优化顺序", "距離順に最適化", "Optimize Order")}</span>
                </button>
                <button
                  type="button"
                  className={styles.miniBtn}
                  disabled={tripStops.length === 0}
                  onClick={handleCopyTripLink}
                >
                  {tripCopied ? <Check size={13} /> : <Share2 size={13} />}
                  <span>
                    {tripCopied
                      ? t("已复制行程链接", "リンクをコピー済", "Trip link copied")
                      : t("分享行程链接", "行程リンク共有", "Share Trip Link")}
                  </span>
                </button>
                {prefSummary.wantPlaces > 0 && (
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={handleImportWantToTrip}
                  >
                    <MapPin size={13} />
                    <span>
                      {t(
                        `导入「想去」(${prefSummary.wantPlaces})`,
                        `「行きたい」を追加(${prefSummary.wantPlaces})`,
                        `Add Wishlist (${prefSummary.wantPlaces})`,
                      )}
                    </span>
                  </button>
                )}
              </div>

              {optimizeNote && <div className={styles.statusMsg}>{optimizeNote}</div>}

              {tripStops.length > 0 ? (
                <>
                  <div className={styles.listBox}>
                    {tripStops.map((stop, idx) => (
                      <div key={stop.id}>
                        {idx > 0 && (
                          <div className={styles.segmentDivider}>
                            <span>
                              {tripStats.segmentKms[idx - 1] < 1
                                ? `${Math.round(tripStats.segmentKms[idx - 1] * 1000)} m`
                                : `${tripStats.segmentKms[idx - 1].toFixed(1)} km`}
                            </span>
                          </div>
                        )}
                        <div className={styles.itemRow}>
                          <span className={styles.stepBadge}>
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <button
                            type="button"
                            className={styles.itemMain}
                            onClick={() => onSelectPlace(stop)}
                          >
                            <strong>{stop[locale]}</strong>
                            <small>
                              {locale === "zh"
                                ? stop.cityZh
                                : locale === "ja"
                                  ? stop.cityJa
                                  : stop.cityEn}{" "}
                              ·{" "}
                              {locale === "zh"
                                ? stop.durationZh
                                : locale === "ja"
                                  ? stop.durationJa
                                  : stop.durationEn}
                              {!stop.public
                                ? ` · ${t("仅外部观察", "外観のみ", "Exterior only")}`
                                : ""}
                            </small>
                          </button>
                          <div className={styles.itemActions}>
                            <button
                              type="button"
                              className={styles.miniBtn}
                              disabled={idx === 0}
                              aria-label={t("上移一站", "上へ移動", "Move up")}
                              onClick={() => moveTripStop(idx, -1)}
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              className={styles.miniBtn}
                              disabled={idx === tripStops.length - 1}
                              aria-label={t("下移一站", "下へ移動", "Move down")}
                              onClick={() => moveTripStop(idx, 1)}
                            >
                              <ArrowDown size={12} />
                            </button>
                            <button
                              type="button"
                              className={styles.miniBtn}
                              aria-label={t("移出行程", "行程から削除", "Remove stop")}
                              onClick={() => removeTripStop(stop.id)}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Offline GPX / KML & Google Maps Export */}
                  <div className={styles.cardPanel}>
                    <h3 className={styles.sectionTitle}>
                      <span>{t("离线地图与导航导出", "オフライン地図・ナビ出力", "OFFLINE MAP & NAVIGATION EXPORT")}</span>
                    </h3>
                    <div className={styles.btnRow}>
                      <button
                        type="button"
                        className={`${styles.miniBtn} ${styles.miniBtnPrimary}`}
                        onClick={() => {
                          const gpx = buildTripGpx(tripStops, effectiveTripTitle, locale);
                          downloadTextFile(
                            `${sanitizeFilename(effectiveTripTitle)}.gpx`,
                            gpx,
                            "application/gpx+xml;charset=utf-8",
                          );
                        }}
                      >
                        <Download size={13} />
                        <span>{t("导出 GPX", "GPX出力", "Export GPX")}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.miniBtn}
                        onClick={() => {
                          const kml = buildTripKml(tripStops, effectiveTripTitle, locale);
                          downloadTextFile(
                            `${sanitizeFilename(effectiveTripTitle)}.kml`,
                            kml,
                            "application/vnd.google-earth.kml+xml;charset=utf-8",
                          );
                        }}
                      >
                        <Download size={13} />
                        <span>{t("导出 KML（Google My Maps / Organic Maps）", "KML出力（Googleマイマップ対応）", "Export KML (Google My Maps)")}</span>
                      </button>
                      <a
                        className={styles.miniBtn}
                        href={googleMapsTrip.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Footprints size={13} />
                        <span>{t("Google Maps 多点导航", "Googleマップ経路案内", "Google Maps Route")}</span>
                        <ExternalLink size={11} />
                      </a>
                      <button
                        type="button"
                        className={styles.miniBtn}
                        onClick={() => {
                          clearTrip();
                          setOptimizeNote(null);
                        }}
                      >
                        <Trash2 size={12} />
                        <span>{t("清空行程", "行程をクリア", "Clear")}</span>
                      </button>
                    </div>
                    {googleMapsTrip.truncated && (
                      <small style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        {t(
                          "注：Google Maps 网页直连最多支持 11 个途经点，完整站点请使用上方 GPX / KML 导出。",
                          "注：GoogleマップURLは最大11地点まで対応。全地点はGPX/KML出力をご利用ください。",
                          "Note: Google Maps web links support up to 11 stops; use GPX/KML export for the full itinerary.",
                        )}
                      </small>
                    )}
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  {t(
                    "行程单还是空的。可以在任意圣地详情中点击「加入行程」，或从上方下拉框直接导入 30 条精选路线之一进行二次定制。",
                    "マイ行程はまだ空です。各地点詳細から「行程に追加」するか、上の厳選30ルートから読み込んでカスタマイズできます。",
                    "Your custom trip is empty. Click \"Add to Trip\" on any place, or clone one of the 30 curated routes above.",
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
