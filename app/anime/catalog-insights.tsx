"use client";

import { useMemo, useState } from "react";
import { BarChart3, Calendar, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import type { BroadcastSeason, ChronicleEvent, ChronicleWork } from "./chronicle-data";
import {
  DECADE_COLORS,
  GENRE_LABELS,
  SEASON_LABELS,
  SOURCE_MATERIAL_LABELS,
  type AtlasLocale,
} from "./era-meta";
import type { WorkMark } from "./passport-store";
import {
  computeCrossPlatformMetrics,
  computeDecadeTrends,
  type CatalogFilterState,
  type CatalogPreset,
  type CatalogSortMode,
  type OnThisDayResult,
} from "./chronicle-insights";
import styles from "./passport-extras.module.css";

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* -------------------------------------------------------------------------- */
/*  1. On This Day in Anime History Banner                                    */
/* -------------------------------------------------------------------------- */

type OnThisDayProps = {
  result: OnThisDayResult;
  locale: AtlasLocale;
  onJumpWork: (work: ChronicleWork, event?: ChronicleEvent) => void;
};

export function OnThisDayBanner({ result, locale, onJumpWork }: OnThisDayProps) {
  if (!result.items.length) return null;

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const dateLabel =
    locale === "en"
      ? `${EN_MONTHS[result.month - 1]} ${result.day}`
      : `${result.month}月${result.day}日`;

  const top = result.items[0];

  return (
    <details className={styles.otdStrip}>
      <summary>
        <span className={styles.otdLead}>
          <Calendar size={12} aria-hidden="true" style={{ flex: "none" }} />
          <strong>{dateLabel}</strong>
          <span className={styles.otdKind}>
            {result.isExact
              ? t("历史上的今天", "今日は何の日", "On This Day")
              : t("近期首播纪念", "近日の初公開", "This Week in History")}
          </span>
          <span className={styles.otdPreview} title={`${top.year} ${top.work[locale]}`}>
            · {top.year} {top.work[locale]}
          </span>
        </span>
        <span style={{ fontSize: 11, color: "var(--muted)", flexShrink: 0, whiteSpace: "nowrap" }}>
          {result.items.length} {t("部 ▾", "作 ▾", "▾")}
        </span>
      </summary>
      <div className={styles.otdBody}>
        <div className={styles.otdList}>
          {result.items.map((item) => (
            <button
              key={item.work.id}
              type="button"
              className={styles.otdChip}
              onClick={() => onJumpWork(item.work, item.event)}
            >
              <em>{item.year}</em>
              <span>{item.work[locale]}</span>
              {!result.isExact && (
                <small style={{ opacity: 0.7 }}>({item.monthDay})</small>
              )}
            </button>
          ))}
        </div>
      </div>
    </details>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Century Trend Bar Chart + Multi-Dimensional Catalog Filter Panel       */
/* -------------------------------------------------------------------------- */

type CatalogInsightsPanelProps = {
  works: ChronicleWork[];
  earliestYear: Map<string, number>;
  locale: AtlasLocale;
  filters: CatalogFilterState;
  workMarks: Record<string, WorkMark>;
  onChangeFilters: (patch: Partial<CatalogFilterState>) => void;
  onResetFilters: () => void;
};

const GENRE_KEYS = Object.keys(GENRE_LABELS);
const SOURCE_KEYS = [
  "MANGA",
  "ORIGINAL",
  "LIGHT_NOVEL",
  "VIDEO_GAME",
  "VISUAL_NOVEL",
  "NOVEL",
  "OTHER",
] as const;

export function CatalogInsightsPanel({
  works,
  earliestYear,
  locale,
  filters,
  workMarks,
  onChangeFilters,
  onResetFilters,
}: CatalogInsightsPanelProps) {
  const [hoveredDecade, setHoveredDecade] = useState<number | null>(null);
  const [trendOpen, setTrendOpen] = useState(false);

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const trends = useMemo(
    () => computeDecadeTrends(works, earliestYear, filters.genre),
    [works, earliestYear, filters.genre],
  );

  const maxTrend = useMemo(
    () => Math.max(1, ...trends.map((d) => d.total)),
    [trends],
  );

  const activeTrend = useMemo(() => {
    const target = hoveredDecade ?? filters.decade;
    if (target === null) return null;
    return trends.find((d) => d.decade === target) ?? null;
  }, [hoveredDecade, filters.decade, trends]);

  const watchedCount = useMemo(
    () => Object.values(workMarks).filter((m) => m === "watched").length,
    [workMarks],
  );
  const planCount = useMemo(
    () => Object.values(workMarks).filter((m) => m === "plan").length,
    [workMarks],
  );

  const hasActiveExtraFilter = Boolean(
    filters.genre ||
      filters.season ||
      filters.sourceMat ||
      filters.decade !== null ||
      filters.preset !== "all" ||
      filters.sort !== "popular",
  );

  const presets: { id: CatalogPreset; label: string; autoSort?: CatalogSortMode }[] = [
    { id: "all", label: t("全部作品", "すべて", "All"), autoSort: "popular" },
    {
      id: "consensus",
      label: t("多平台共识榜", "複数サイト高評価", "Multi-Platform Consensus"),
      autoSort: "consensus",
    },
    {
      id: "east_favorites",
      label: t("东亚口碑偏高", "東アジア高評価", "East > West"),
      autoSort: "east_higher",
    },
    {
      id: "west_favorites",
      label: t("海外口碑偏高", "海外高評価", "West > East"),
      autoSort: "west_higher",
    },
    {
      id: "my_watched",
      label: `${t("已看", "視聴済", "Watched")} (${watchedCount})`,
    },
    {
      id: "my_plan",
      label: `${t("想看", "見たい", "Plan")} (${planCount})`,
    },
  ];

  return (
    <>
      <h3 className={styles.filterLabel}>{t("榜单与片单", "ランキングとリスト", "Rankings & lists")}</h3>
      <div
        className={styles.presetRow}
        role="group"
        aria-label={t("榜单与跨平台筛选", "ランキング・比較プリセット", "Ranking presets")}
      >
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.presetBtn}
            aria-pressed={filters.preset === p.id}
            onClick={() =>
              onChangeFilters({
                preset: p.id,
                ...(p.autoSort ? { sort: p.autoSort } : {}),
              })
            }
          >
            {p.id === "consensus" && <Sparkles size={11} aria-hidden="true" />}
            {(p.id === "east_favorites" || p.id === "west_favorites") && (
              <TrendingUp size={11} aria-hidden="true" />
            )}
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <h3 className={styles.filterLabel}>{t("作品分类与排序", "作品分類と並べ替え", "Categories & sorting")}</h3>
      <div className={styles.filterSelectRow}>
        <select
          className={styles.filterSelect}
          aria-label={t("按题材筛选", "ジャンル絞り込み", "Filter by genre")}
          value={filters.genre}
          onChange={(e) => onChangeFilters({ genre: e.target.value })}
        >
          <option value="">{t("全部题材", "全ジャンル", "All genres")}</option>
          {GENRE_KEYS.map((g) => (
            <option key={g} value={g}>
              {GENRE_LABELS[g][locale]}
            </option>
          ))}
        </select>

        <select
          className={styles.filterSelect}
          aria-label={t("按季度筛选", "季節絞り込み", "Filter by season")}
          value={filters.season}
          onChange={(e) =>
            onChangeFilters({ season: e.target.value as "" | BroadcastSeason })
          }
        >
          <option value="">{t("全部季度", "全季節", "All seasons")}</option>
          {(["WINTER", "SPRING", "SUMMER", "FALL"] as const).map((sn) => (
            <option key={sn} value={sn}>
              {SEASON_LABELS[sn][locale]}
            </option>
          ))}
        </select>

        <select
          className={styles.filterSelect}
          aria-label={t("按原作类型筛选", "原作区分絞り込み", "Filter by source")}
          value={filters.sourceMat}
          onChange={(e) => onChangeFilters({ sourceMat: e.target.value })}
        >
          <option value="">{t("全部原作", "全原作", "All sources")}</option>
          {SOURCE_KEYS.map((src) => (
            <option key={src} value={src}>
              {SOURCE_MATERIAL_LABELS[src]?.[locale] ?? src}
            </option>
          ))}
        </select>

        <select
          className={styles.filterSelect}
          aria-label={t("排序方式", "並び替え", "Sort order")}
          value={filters.sort}
          onChange={(e) => onChangeFilters({ sort: e.target.value as CatalogSortMode })}
        >
          <option value="popular">{t("按番组评价人数", "評価数順", "Bangumi votes")}</option>
          <option value="year">{t("按年份", "年代順", "By Year")}</option>
          <option value="score">{t("按番组评分", "BGM評価順", "Bangumi ★")}</option>
          <option value="consensus">{t("多平台共识", "総合評価順", "Consensus")}</option>
          <option value="east_higher">{t("东亚高于海外", "東亜優位順", "East > West")}</option>
          <option value="west_higher">{t("海外高于东亚", "海外優位順", "West > East")}</option>
        </select>
      </div>

      <h3 className={styles.filterLabel}>{t("上映年代", "公開年代", "Release decade")}</h3>
      <details
        className={styles.trendBox}
        open={trendOpen}
        onToggle={(e) => setTrendOpen(e.currentTarget.open)}
      >
        <summary>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
            <BarChart3 size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>
              {filters.genre
                ? t(
                    `百年趋势 · ${GENRE_LABELS[filters.genre]?.zh ?? filters.genre}（点击年代柱筛选）`,
                    `百年推移・${GENRE_LABELS[filters.genre]?.ja ?? filters.genre}（クリックで絞込）`,
                    `Century Trend · ${GENRE_LABELS[filters.genre]?.en ?? filters.genre} (click bar)`,
                  )
                : t(
                    "百年趋势 · 1917—2026",
                    "百年推移 · 1917—2026",
                    "Century trend · 1917–2026",
                  )}
            </span>
          </span>
          <span className={styles.trendToggleLabel}>
            {filters.decade !== null
              ? `${filters.decade}${t("年代", "年代", "s")}`
              : trendOpen
                ? t("收起 ▴", "閉じる ▴", "Close ▴")
                : t("展开 ▾", "開く ▾", "Open ▾")}
          </span>
        </summary>
        <div className={styles.trendChartWrap}>
          <div className={styles.trendBars}>
            {trends.map((pt) => {
              const pct = pt.total > 0 ? Math.max(8, Math.round((pt.total / maxTrend) * 100)) : 4;
              const active = filters.decade === pt.decade;
              return (
                <button
                  key={pt.decade}
                  type="button"
                  className={styles.trendBarBtn}
                  aria-pressed={active}
                  aria-label={`${pt.decade}${t("年代", "年代", "s")}: ${pt.total}`}
                  onMouseEnter={() => setHoveredDecade(pt.decade)}
                  onMouseLeave={() => setHoveredDecade((c) => (c === pt.decade ? null : c))}
                  onClick={() =>
                    onChangeFilters({ decade: active ? null : pt.decade })
                  }
                >
                  <span className={styles.trendBarCount}>{pt.total || ""}</span>
                  <span
                    className={styles.trendBarCol}
                    style={{
                      height: `${pct}%`,
                      background: DECADE_COLORS[pt.decade] ?? "var(--red)",
                    }}
                  />
                  <span className={styles.trendBarYear}>{String(pt.decade).slice(2)}s</span>
                </button>
              );
            })}
          </div>

          <div className={styles.trendCaption}>
            {activeTrend ? (
              <>
                <span>
                  <strong>
                    {activeTrend.decade}
                    {t(" 年代", "年代", "s")}
                  </strong>{" "}
                  · {activeTrend.total} {t("部", "作品", "titles")} (TV {activeTrend.tvCount} /{" "}
                  {t("剧场版", "劇場版", "Film")} {activeTrend.movieCount})
                </span>
                {activeTrend.topGenres.length > 0 && (
                  <span>
                    {t("代表题材：", "主要ジャンル：", "Top genres: ")}
                    {activeTrend.topGenres
                      .map((g) => GENRE_LABELS[g.genre]?.[locale] ?? g.genre)
                      .join(" · ")}
                  </span>
                )}
              </>
            ) : (
              <span>
                {t(
                  "悬停任意年代查看产量与代表题材；可配合上方题材筛选观察机甲、奇幻、日常等流派兴衰。",
                  "年代にカーソルを合わせて詳細表示。ジャンル選択と併用するとロボット・日常・ファンタジーの変遷が見えます。",
                  "Hover a decade for details; combine with the genre filter above to trace the rise of Mecha, Fantasy, or Slice of Life.",
                )}
              </span>
            )}
          </div>
        </div>
      </details>

      {hasActiveExtraFilter && (
        <div className={styles.btnRow} style={{ marginBottom: 10 }}>
          {filters.decade !== null && (
            <button
              type="button"
              className={`${styles.miniBtn} ${styles.miniBtnActive}`}
              onClick={() => onChangeFilters({ decade: null })}
            >
              {filters.decade}
              {t("年代 ×", "年代 ×", "s ×")}
            </button>
          )}
          <button type="button" className={styles.miniBtn} onClick={onResetFilters}>
            <RotateCcw size={11} />
            <span>{t("重置高级筛选", "フィルターをリセット", "Reset filters")}</span>
          </button>
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Cross-Platform Comparison Badges for Catalog Rows                      */
/* -------------------------------------------------------------------------- */

export function CatalogCrossBadges({
  work,
  locale,
  sort,
  mark,
}: {
  work: ChronicleWork;
  locale: AtlasLocale;
  sort: CatalogSortMode;
  mark?: WorkMark;
}) {
  const showCross =
    sort === "consensus" || sort === "east_higher" || sort === "west_higher";
  const metrics = showCross ? computeCrossPlatformMetrics(work) : null;

  if (!mark && !showCross) return null;

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  return (
    <span className={styles.crossBadgeRow}>
      {mark === "watched" && (
        <span className={`${styles.crossPill} ${styles.crossPillEast}`}>
          ✓ {t("已看", "視聴済", "Watched")}
        </span>
      )}
      {mark === "plan" && (
        <span className={styles.crossPill}>
          ★ {t("想看", "見たい", "Plan")}
        </span>
      )}
      {metrics && work.dbScore && (
        <span className={styles.crossPill}>
          {t("豆", "DB", "DB")} {work.dbScore.toFixed(1)}
        </span>
      )}
      {metrics && work.score && (
        <span className={styles.crossPill}>
          BGM {work.score.toFixed(1)}
        </span>
      )}
      {metrics && work.imdbScore && (
        <span className={styles.crossPill}>
          IMDb {work.imdbScore.toFixed(1)}
        </span>
      )}
      {metrics && sort === "consensus" && metrics.consensus !== null && (
        <span className={`${styles.crossPill} ${styles.crossPillEast}`}>
          {t("共识", "総合", "Avg")} {metrics.consensus.toFixed(2)}
        </span>
      )}
      {metrics &&
        (sort === "east_higher" || sort === "west_higher") &&
        metrics.eastMinusWest !== null && (
          <span
            className={`${styles.crossPill} ${
              metrics.eastMinusWest >= 0 ? styles.crossPillEast : styles.crossPillWest
            }`}
          >
            {metrics.eastMinusWest >= 0
              ? `${t("东亚", "東亜", "East")} +${metrics.eastMinusWest.toFixed(1)}`
              : `${t("海外", "海外", "West")} +${Math.abs(metrics.eastMinusWest).toFixed(1)}`}
          </span>
        )}
    </span>
  );
}
