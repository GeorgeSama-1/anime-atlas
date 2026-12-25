"use client";

import { useMemo, useRef, useState, type ComponentProps, type RefObject } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { CatalogCrossBadges, CatalogInsightsPanel } from "./catalog-insights";
import { FORMAT_LABELS } from "./era-meta";
import { localizeStudio } from "./studio-names";
import { localizePeople } from "./people-i18n";
import { WorkPoster } from "./work-poster";
import type { ChronicleWork } from "./chronicle-data";
import s from "./gallery.module.css";

type GalleryProps = ComponentProps<typeof CatalogInsightsPanel> & {
  items: ChronicleWork[];
  limit: number;
  onMore: () => void;
  onOpen: (id: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
};

const shortFormats = { TV: "TV", Movie: "剧场版", OVA: "OVA", ONA: "网络", Short: "短片" };
const collection = ["ghibli-chihiro", "bebop", "yourname", "euphonium", "frieren", "ghibli-laputa"];

export function WorksGallery({ items, limit, onMore, onOpen, searchRef, ...panel }: GalleryProps) {
  const { works, locale, earliestYear, filters, onChangeFilters, onResetFilters, workMarks } = panel;
  const t = (zh: string, ja: string, en: string) => (locale === "zh" ? zh : locale === "ja" ? ja : en);
  const [slide, setSlide] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const picks = useMemo(() => collection.flatMap((id) => works.find((w) => w.id === id) ?? []), [works]);
  const feature = picks[slide];
  const advanced = Boolean(
    filters.genre ||
      filters.season ||
      filters.sourceMat ||
      filters.decade ||
      filters.preset !== "all" ||
      filters.sort !== "popular",
  );
  const browse = !advanced && !filters.query && !filters.format;
  const formatLabel = (key: keyof typeof shortFormats | "") =>
    key ? FORMAT_LABELS[key][locale] : t("全部", "すべて", "All");
  const heading = t("作品馆", "作品館", "Library");
  const filterLabel = t("筛选与排序", "絞り込みと並べ替え", "Filter & sort");
  const count = items.length.toLocaleString("en-US");
  return (
    <section className={s.gallery} aria-label={heading}>
      <div className={s.container}>
        <div className={s.heading}>
          <h2>{heading}</h2>
          <label className={s.search}>
            <Search size={17} />
            <input
              ref={searchRef}
              type="search"
              value={filters.query}
              onChange={(e) => onChangeFilters({ query: e.target.value })}
              aria-label={t("筛选作品目录", "作品目録を絞り込む", "Filter title catalogue")}
              placeholder={t(
                "搜索片名、导演或制作社",
                "作品名・監督・制作会社",
                "Title, director, studio",
              )}
            />
          </label>
          <button
            type="button"
            className={s.filters}
            data-active={advanced}
            aria-haspopup="dialog"
            aria-label={filterLabel}
            onClick={() => {
              setShowFilters(true);
              drawer.current?.showModal();
            }}
          >
            <SlidersHorizontal size={16} />
            <span>{filterLabel}</span>
          </button>
        </div>
        {feature && browse && (
          <section className={s.feature} aria-label={t("馆藏精选", "特選作品", "Featured titles")}>
            <div className={s.featureText} key={feature.id}>
              <div className={s.kicker}>
                {t("馆藏精选", "特選作品", "Spotlight")}　/　{String(slide + 1).padStart(2, "0")} —{" "}
                {String(picks.length).padStart(2, "0")}
              </div>
              <h3>{feature[locale]}</h3>
              <p>
                {[
                  earliestYear.get(feature.id),
                  localizePeople(feature.director, locale),
                  localizeStudio(feature.studio, locale),
                ]
                  .filter(Boolean)
                  .join("   ·   ")}
              </p>
              <button type="button" className={s.featureLink} onClick={() => onOpen(feature.id)}>
                {t("作品详情", "作品詳細", "Details")}
                <ChevronRight size={15} />
              </button>
            </div>
            <div className={s.stack} aria-hidden="true">
              {[1, 2, 0].map((offset) => {
                const work = picks[(slide + offset) % picks.length];
                return (
                  <WorkPoster
                    key={work.id}
                    work={work}
                    year={earliestYear.get(work.id)}
                    size="lead"
                    locale={locale}
                  />
                );
              })}
            </div>
            <div className={s.arrows}>
              <button
                type="button"
                aria-label={t("上一部精选", "前の特選", "Previous feature")}
                onClick={() => setSlide((slide + picks.length - 1) % picks.length)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label={t("下一部精选", "次の特選", "Next feature")}
                onClick={() => setSlide((slide + 1) % picks.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </section>
        )}
        <div className={s.shelf}>
          <div className={s.formats}>
            {(["", "TV", "Movie", "OVA", "ONA", "Short"] as const).map((fmt) => (
              <button
                type="button"
                key={fmt}
                aria-label={formatLabel(fmt)}
                aria-pressed={filters.format === fmt}
                onClick={() => onChangeFilters({ format: fmt })}
              >
                <span className={s.wide}>{formatLabel(fmt)}</span>
                <span className={s.compact}>
                  {fmt && locale === "zh"
                    ? shortFormats[fmt]
                    : fmt === "TV"
                      ? "TV"
                      : fmt === "ONA"
                        ? "ONA"
                        : formatLabel(fmt)}
                </span>
              </button>
            ))}
          </div>
          <div className={s.total} role="status">
            {advanced && (
              <button type="button" onClick={onResetFilters}>
                {t("清除筛选", "解除", "Clear filters")} <X size={13} />
              </button>
            )}
            {t(count + " 部", count + " 作品", count + " titles")}
          </div>
        </div>
        <div className={s.grid}>
          {items.slice(0, limit).map((work) => (
            <button
              type="button"
              className={s.work}
              key={work.id}
              onClick={() => onOpen(work.id)}
              aria-label={[work[locale], earliestYear.get(work.id)].filter(Boolean).join(" · ")}
            >
              <WorkPoster work={work} locale={locale} year={earliestYear.get(work.id)} size="gallery" />
              <strong title={work[locale]}>{work[locale]}</strong>
              <small>
                <span>
                  {[
                    earliestYear.get(work.id),
                    work.format &&
                      (locale === "zh"
                        ? shortFormats[work.format as keyof typeof shortFormats] ??
                          FORMAT_LABELS[work.format]?.[locale]
                        : work.format === "OVA" || work.format === "ONA" || work.format === "TV"
                          ? work.format
                          : FORMAT_LABELS[work.format]?.[locale]),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {work.score ? <em>★ {work.score.toFixed(1)}</em> : null}
              </small>
              {(workMarks[work.id] ||
                filters.sort === "consensus" ||
                filters.sort.endsWith("_higher")) && (
                <CatalogCrossBadges
                  work={work}
                  locale={locale}
                  sort={filters.sort}
                  mark={workMarks[work.id]}
                />
              )}
            </button>
          ))}
        </div>
        {items.length > limit && (
          <button type="button" className={s.more} onClick={onMore}>
            {t("加载更多", "さらに表示", "Load more")}
          </button>
        )}
        {!items.length && (
          <p className={s.empty}>
            {t("没有匹配的作品。", "該当する作品がありません。", "No matching titles.")}
          </p>
        )}
      </div>
      <dialog
        className={s.drawer}
        ref={drawer}
        aria-label={filterLabel}
        onClose={() => setShowFilters(false)}
        onClick={(event) => {
          if (event.target === drawer.current) drawer.current.close();
        }}
      >
        <div className={s.drawerBody}>
          <header>
            {filterLabel}
            <button
              type="button"
              aria-label={t("关闭筛选", "閉じる", "Close filters")}
              onClick={() => drawer.current?.close()}
            >
              <X size={18} />
            </button>
          </header>
          {showFilters && <CatalogInsightsPanel {...panel} />}
          <button type="button" className={s.apply} onClick={() => drawer.current?.close()}>
            {t("查看 " + count + " 部作品", count + " 作品を表示", "Show " + count + " titles")}
          </button>
        </div>
      </dialog>
    </section>
  );
}
