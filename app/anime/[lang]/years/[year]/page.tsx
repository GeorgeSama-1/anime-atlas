import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatJapaneseEraYear,
  getEraSeal,
  type AtlasLocale,
} from "../../../era-meta";
import { PLACE_KIND_LABELS } from "../../../place-meta";
import { localizeStudio } from "../../../studio-names";
import {
  SEO_LOCALES,
  getAtlasSiteBaseUrl,
  parseSeoLocale,
} from "../../../work-seo";
import {
  buildYearJsonLd,
  buildYearOverview,
  buildYearSeoMetadata,
  getAllYearStaticParams,
  getYearSeoRecord,
  parseSeoYear,
} from "../../../year-seo";
import { YearSeoActions } from "../../../year-seo-actions";
import styles from "../../../work-seo.module.css";

export const revalidate = 86400;
export const dynamicParams = false;

type RouteParams = {
  lang: string;
  year: string;
};

export function generateStaticParams(): RouteParams[] {
  return getAllYearStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { lang, year } = await params;
  const locale = parseSeoLocale(lang);
  const parsedYear = parseSeoYear(year);
  if (!locale || parsedYear === null) return {};
  const record = getYearSeoRecord(parsedYear);
  if (!record) return {};
  return buildYearSeoMetadata(record, locale);
}

const LANG_LABELS: Record<AtlasLocale, string> = {
  zh: "中文",
  ja: "日本語",
  en: "English",
};

export default async function YearSeoPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { lang, year: rawYear } = await params;
  const locale = parseSeoLocale(lang);
  const parsedYear = parseSeoYear(rawYear);
  if (!locale || parsedYear === null) notFound();

  const record = getYearSeoRecord(parsedYear);
  if (!record) notFound();

  const {
    year,
    era,
    totalWorks,
    featuredWorks,
    events,
    places,
    topStudios,
    nearbyYears,
    prevYear,
    nextYear,
  } = record;

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const imperial = formatJapaneseEraYear(year, locale);
  const eraName = locale === "zh" ? era.zh : locale === "ja" ? era.ja : era.en;
  const overview = buildYearOverview(record, locale);
  const baseUrl = getAtlasSiteBaseUrl();
  const canonicalUrl = `${baseUrl}/anime/${locale}/years/${year}`;
  const jsonLd = buildYearJsonLd(record, locale);

  return (
    <div className={styles.page} lang={locale === "zh" ? "zh-CN" : locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className={styles.wrap}>
        <nav className={styles.topbar} aria-label={t("导航", "ナビゲーション", "Breadcrumb")}>
          <div className={styles.breadcrumbs}>
            <Link href={`/anime/${locale}`}>
              {t("动漫志", "アニメ誌", "Anime Atlas")}
            </Link>
            <span>/</span>
            <span>{t("编年史", "年表", "Chronicle")}</span>
            <span>/</span>
            <span>{year}</span>
          </div>
          <div className={styles.langBar} aria-label={t("切换语言", "言語切替", "Language")}>
            {SEO_LOCALES.map((code) => (
              <Link
                key={code}
                href={`/anime/${code}/years/${year}`}
                className={styles.langLink}
                aria-current={code === locale ? "page" : undefined}
              >
                {LANG_LABELS[code]}
              </Link>
            ))}
          </div>
        </nav>

        <header className={styles.hero}>
          <div className={styles.yearSealBox}>
            <span className={styles.eraSeal} style={{ background: era.bandColor }}>
              {getEraSeal(era, locale)}
            </span>
            <strong className={styles.yearNumber}>{year}</strong>
            <span className={styles.yearSub}>{imperial}</span>
          </div>

          <div className={styles.heroInfo}>
            <div className={styles.kicker}>
              {eraName} · {era.start}–{era.end}
            </div>
            <h1 className={styles.title}>
              {t(
                `${year}年日本动漫编年史`,
                `${year}年の日本アニメ年表`,
                `${year} in Japanese Anime`,
              )}
            </h1>
            <p className={styles.overview}>{overview}</p>

            <div className={styles.statRow}>
              <span className={styles.statChip}>
                {t(`${totalWorks} 部收录作品`, `収録作品 ${totalWorks}件`, `${totalWorks} archived titles`)}
              </span>
              {events.length > 0 && (
                <span className={styles.statChip}>
                  {t(`${events.length} 条历史节点`, `歴史トピック ${events.length}件`, `${events.length} milestones`)}
                </span>
              )}
              {places.length > 0 && (
                <span className={styles.statChip}>
                  {t(`${places.length} 处关联圣地`, `関連聖地 ${places.length}カ所`, `${places.length} mapped locations`)}
                </span>
              )}
            </div>

            <div className={styles.ctaRow}>
              <Link href={`/anime/${locale}?year=${year}`} className={styles.primaryCta}>
                {t(
                  `在交互地图与时间轴探索 ${year} 年 →`,
                  `インタラクティブ年表・地図で${year}年を見る →`,
                  `Explore ${year} on interactive map & timeline →`,
                )}
              </Link>
              <YearSeoActions
                year={year}
                era={era}
                works={featuredWorks}
                totalCount={totalWorks}
                locale={locale}
                canonicalUrl={canonicalUrl}
              />
            </div>
          </div>
        </header>

        {featuredWorks.length > 0 ? (
          <section className={styles.section}>
            <h2>
              {t(
                `${year}年代表作品（展示前 ${featuredWorks.length} / 共 ${totalWorks} 部）`,
                `${year}年の主な作品（上位${featuredWorks.length} / 全${totalWorks}作品）`,
                `Featured ${year} Releases (Top ${featuredWorks.length} of ${totalWorks})`,
              )}
            </h2>
            <div className={styles.relatedGrid}>
              {featuredWorks.map((w) => {
                const topScore = w.dbScore ?? w.imdbScore ?? w.score;
                return (
                  <Link
                    key={w.id}
                    href={`/anime/${locale}/works/${encodeURIComponent(w.id)}`}
                    className={styles.relatedCard}
                  >
                    <strong>{w[locale]}</strong>
                    <small>
                      {w.studio ? localizeStudio(w.studio, locale) : eraName}
                      {typeof topScore === "number" && topScore > 0
                        ? ` · ★ ${topScore.toFixed(1)}`
                        : ""}
                    </small>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : (
          <section className={styles.section}>
            <h2>{t("时期背景", "時代の背景", "Historical Context")}</h2>
            <div className={styles.callout}>
              {t(
                `${year}年（${imperial}）处于日本动画「${era.zh}」（${era.start}—${era.end}）阶段。当前档案库中该年份暂无独立建档条目，欢迎浏览相邻年份或返回主时间轴查看历史变迁。`,
                `${year}年（${imperial}）は日本アニメ「${era.ja}」期（${era.start}〜${era.end}年）にあたります。本年の単独収録作品はまだ登録されていませんが、前後の年次やメイン年表から流れを辿れます。`,
                `${year} (${imperial}) falls within the ${era.en} era (${era.start}–${era.end}) of Japanese animation. No standalone titles are currently archived for this exact year—explore neighboring years or open the full interactive timeline.`,
              )}
            </div>
          </section>
        )}

        {topStudios.length > 0 && (
          <section className={styles.section}>
            <h2>{t("当年活跃制作社", "この年の主な制作会社", "Active Studios in " + year)}</h2>
            <div className={styles.genreRow}>
              {topStudios.map((st) => (
                <span key={st.studio} className={styles.genreChip}>
                  {localizeStudio(st.studio, locale)} ({st.count})
                </span>
              ))}
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section className={styles.section}>
            <h2>{t("编年里程碑", "この年の出来事・トピック", "Historical Milestones")}</h2>
            <ul className={styles.list}>
              {events.map((ev) => (
                <li key={ev.id}>
                  <span>
                    <strong>{ev.date ?? ev.year}</strong>{" "}
                    {locale === "zh" ? ev.zh : locale === "ja" ? (ev.ja ?? ev.en) : ev.en}
                  </span>
                  <a href={ev.source} target="_blank" rel="noreferrer">
                    {t("资料来源 ↗", "出典 ↗", "Source ↗")}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {places.length > 0 && (
          <section className={styles.section}>
            <h2>
              {t(
                `${year}年作品关联圣地与制作拠点（${places.length} 处）`,
                `${year}年作品ゆかりの聖地・制作拠点（${places.length}カ所）`,
                `Real-World Pilgrimage & Studio Sites Linked to ${year} (${places.length})`,
              )}
            </h2>
            <div className={styles.placeGrid}>
              {places.map((pl) => (
                <div key={pl.id} className={styles.placeCard}>
                  <div className={styles.placeCardHead}>
                    <h3>{pl[locale]}</h3>
                    <span className={styles.placeBadge}>
                      {PLACE_KIND_LABELS[pl.kind][locale]}
                    </span>
                  </div>
                  <div className={styles.placeCardMeta}>
                    {locale === "zh" ? pl.regionZh : locale === "ja" ? pl.regionJa : pl.regionEn} ·{" "}
                    {pl.coords[1].toFixed(4)}°N, {pl.coords[0].toFixed(4)}°E
                  </div>
                  <p>
                    {locale === "zh" ? pl.detailZh : locale === "ja" ? pl.detailJa : pl.detailEn}
                  </p>
                  <div className={styles.placeCardLinks}>
                    <Link href={`/anime/${locale}?mode=pilgrimage&place=${encodeURIComponent(pl.id)}`}>
                      {t("在地图定位 →", "地図で見る →", "Locate on map →")}
                    </Link>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${pl.coords[1]},${pl.coords[0]}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Google Maps ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={styles.section}>
          <h2>{t("前后年份跳转", "前後の年次へ移動", "Browse Nearby Years")}</h2>
          <div className={styles.yearNav}>
            <div className={styles.yearPills}>
              {prevYear !== null && (
                <Link href={`/anime/${locale}/years/${prevYear}`} className={styles.yearPill}>
                  ← {prevYear}
                </Link>
              )}
              {nextYear !== null && (
                <Link href={`/anime/${locale}/years/${nextYear}`} className={styles.yearPill}>
                  {nextYear} →
                </Link>
              )}
            </div>
            {nearbyYears.length > 0 && (
              <div className={styles.yearPills}>
                {nearbyYears.map((ny) => (
                  <Link
                    key={ny.year}
                    href={`/anime/${locale}/years/${ny.year}`}
                    className={styles.yearPill}
                  >
                    {ny.year} ({ny.count})
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
