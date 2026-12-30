import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FORMAT_LABELS,
  GENRE_LABELS,
  formatBroadcastSpan,
  formatJapaneseEraYear,
  getAnimeEra,
  getEraSeal,
  type AtlasLocale,
} from "../../../era-meta";
import { PLACE_KIND_LABELS, ROUTE_CATEGORY_LABELS } from "../../../place-meta";
import { localizeCast, localizePeople } from "../../../people-i18n";
import { localizeStudio } from "../../../studio-names";
import {
  SEO_LOCALES,
  buildWorkJsonLd,
  buildWorkLocalizedOverview,
  buildWorkSeoMetadata,
  getAtlasSiteBaseUrl,
  getTopPrebuildWorkIds,
  getWorkSeoRecord,
  parseSeoLocale,
} from "../../../work-seo";
import { SeoPageLangSync } from "../../../seo-lang-sync";
import { WorkSeoActions } from "../../../work-seo-actions";
import styles from "../../../work-seo.module.css";

export const revalidate = 86400;
export const dynamicParams = true;

type RouteParams = {
  lang: string;
  id: string;
};

export function generateStaticParams(): RouteParams[] {
  const topIds = getTopPrebuildWorkIds();
  const params: RouteParams[] = [];
  for (const lang of SEO_LOCALES) {
    for (const id of topIds) {
      params.push({ lang, id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) return {};
  const record = getWorkSeoRecord(decodeURIComponent(id));
  if (!record) return {};
  return buildWorkSeoMetadata(record, locale);
}

const LANG_LABELS: Record<AtlasLocale, string> = {
  zh: "中文",
  ja: "日本語",
  en: "English",
};

export default async function WorkSeoPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { lang, id } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) notFound();

  const decodedId = decodeURIComponent(id);
  const record = getWorkSeoRecord(decodedId);
  if (!record) notFound();

  const { work, year, events, places, routes, trails, relatedWorks } = record;
  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const era = getAnimeEra(year);
  const studio = localizeStudio(work.studio, locale);
  const director = localizePeople(work.director, locale);
  const orig = localizePeople(work.orig, locale);
  const music = localizePeople(work.music, locale);
  const cast = localizeCast(work.cast, locale).slice(0, 8);
  const fmt = work.format ? (FORMAT_LABELS[work.format]?.[locale] ?? work.format) : "";
  const broadcast = formatBroadcastSpan(work.premiere, work.endDate, work.status, locale);
  const overview = buildWorkLocalizedOverview(record, locale);
  const baseUrl = getAtlasSiteBaseUrl();
  const encodedId = encodeURIComponent(work.id);
  const canonicalUrl = `${baseUrl}/anime/${locale}/works/${encodedId}`;
  const jsonLd = buildWorkJsonLd(record, locale);
  const altTitle = locale === "ja" ? work.en : work.ja;

  const ratings = [
    {
      label: locale === "zh" ? "豆瓣" : "Douban",
      score: work.dbScore,
      votes: work.dbVotes,
      href: work.dbId
        ? `https://movie.douban.com/subject/${work.dbId}/`
        : `https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(work.zh)}`,
    },
    {
      label: "IMDb",
      score: work.imdbScore,
      votes: work.imdbVotes,
      href: work.imdbId
        ? `https://www.imdb.com/title/${work.imdbId}/`
        : `https://www.imdb.com/find/?q=${encodeURIComponent(work.en || work.ja)}`,
    },
    {
      label: locale === "zh" ? "番组计划" : "Bangumi",
      score: work.score,
      votes: work.bgmVotes,
      href: work.bgmId
        ? `https://bgm.tv/subject/${work.bgmId}`
        : `https://bgm.tv/subject_search/${encodeURIComponent(work.ja || work.zh)}`,
    },
    ...(work.alId
      ? [
          {
            label: "AniList",
            score: work.alScore ? work.alScore / 10 : undefined,
            votes: undefined,
            href: `https://anilist.co/anime/${work.alId}`,
          },
        ]
      : []),
  ].filter((r) => typeof r.score === "number" && r.score > 0);

  return (
    <div className={styles.page} lang={locale === "zh" ? "zh-CN" : locale}>
      <SeoPageLangSync locale={locale} />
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
            <Link href={`/anime/${locale}/years/${year}`}>
              {year} · {locale === "zh" ? era.zh : locale === "ja" ? era.ja : era.en}
            </Link>
            <span>/</span>
            <span>{work[locale]}</span>
          </div>
          <div className={styles.langBar} aria-label={t("切换语言", "言語切替", "Language")}>
            {SEO_LOCALES.map((code) => (
              <Link
                key={code}
                href={`/anime/${code}/works/${encodedId}`}
                className={styles.langLink}
                aria-current={code === locale ? "page" : undefined}
              >
                {LANG_LABELS[code]}
              </Link>
            ))}
          </div>
        </nav>

        <header className={styles.hero}>
          <div className={styles.posterBox}>
            {work.poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={work.poster}
                alt={work[locale]}
                referrerPolicy="no-referrer"
                decoding="async"
              />
            ) : (
              <div className={styles.posterFallback}>
                <span className={styles.eraSeal} style={{ background: era.bandColor }}>
                  {getEraSeal(era, locale)}
                </span>
                <strong>{year}</strong>
              </div>
            )}
          </div>

          <div className={styles.heroInfo}>
            <div className={styles.kicker}>
              {year} · {formatJapaneseEraYear(year, locale)}
              {fmt ? ` · ${fmt}` : ""}
            </div>
            <h1 className={styles.title}>{work[locale]}</h1>
            {altTitle && altTitle.toLowerCase() !== work[locale].toLowerCase() && (
              <p className={styles.altTitle} lang={locale === "ja" ? "en" : "ja"}>
                {altTitle}
              </p>
            )}

            <div className={styles.metaRow}>
              {studio && (
                <span>
                  <strong>{t("制作", "制作", "Studio")}</strong>
                  {studio}
                </span>
              )}
              {director && (
                <span>
                  <strong>{t("导演", "監督", "Director")}</strong>
                  {director}
                </span>
              )}
              {broadcast && (
                <span>
                  <strong>{t("首播/上映", "公開・放送", "Release")}</strong>
                  {broadcast}
                </span>
              )}
              {work.eps && (
                <span>
                  <strong>{t("集数", "話数", "Episodes")}</strong>
                  {work.eps}
                </span>
              )}
            </div>

            {work.genres && work.genres.length > 0 && (
              <div className={styles.genreRow}>
                {work.genres.map((g) => (
                  <span key={g} className={styles.genreChip}>
                    {GENRE_LABELS[g]?.[locale] ?? g}
                  </span>
                ))}
              </div>
            )}

            <p className={styles.overview}>{overview}</p>

            <div className={styles.ctaRow}>
              <Link
                href={
                  places.length > 0
                    ? `/anime/${locale}?mode=pilgrimage&work=${encodedId}`
                    : `/anime/${locale}?work=${encodedId}`
                }
                className={styles.primaryCta}
              >
                {places.length > 0
                  ? t(
                      `在交互地图查看 ${places.length} 处圣地 →`,
                      `インタラクティブ地図で聖地${places.length}カ所を見る →`,
                      `Explore ${places.length} locations on interactive map →`,
                    )
                  : t(
                      "在动漫志年表中打开 →",
                      "アニメ誌の年表で開く →",
                      "Open in Anime Atlas timeline →",
                    )}
              </Link>
              <WorkSeoActions
                work={work}
                year={year}
                placesCount={places.length}
                locale={locale}
                canonicalUrl={canonicalUrl}
              />
            </div>
          </div>
        </header>

        {ratings.length > 0 && (
          <section className={styles.section}>
            <h2>{t("多平台评分对比", "多プラットフォーム評価比較", "Multi-Platform Ratings")}</h2>
            <div className={styles.ratingGrid}>
              {ratings.map((r) => (
                <a
                  key={r.label}
                  href={r.href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.ratingCard}
                >
                  <span>{r.label}</span>
                  <strong>{r.score!.toFixed(1)}</strong>
                  {r.votes ? (
                    <small>
                      {t(
                        `${r.votes.toLocaleString("en-US")} 人评分`,
                        `${r.votes.toLocaleString("en-US")}件`,
                        `${r.votes.toLocaleString("en-US")} votes`,
                      )}
                    </small>
                  ) : null}
                </a>
              ))}
            </div>
          </section>
        )}

        {places.length > 0 && (
          <section className={styles.section}>
            <h2>
              {t(
                `真实圣地与制作地点（${places.length} 处）`,
                `聖地・舞台モデル・関連スポット（${places.length}カ所）`,
                `Real-World Pilgrimage & Studio Locations (${places.length})`,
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
                    {!pl.public
                      ? ` · ${t("非公开/仅外观", "非公開・外観のみ", "Exterior only")}`
                      : ""}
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

        {(trails.length > 0 || routes.length > 0) && (
          <section className={styles.section}>
            <h2>{t("推荐圣地巡礼路线", "おすすめ聖地巡礼ルート", "Recommended Pilgrimage Routes")}</h2>
            <ul className={styles.list}>
              {trails.map((tr) => (
                <li key={tr.id}>
                  <span>
                    <strong>{tr[locale]}</strong> · {tr.tierLabel[locale]}
                  </span>
                  <Link href={`/anime/${locale}/routes/${encodeURIComponent(tr.id)}`}>
                    {t("路线详情 →", "ルート詳細 →", "Route guide →")}
                  </Link>
                </li>
              ))}
              {routes.map((rt) => (
                <li key={rt.id}>
                  <span>
                    <strong>{rt[locale]}</strong> · {ROUTE_CATEGORY_LABELS[rt.category][locale]} ·{" "}
                    {locale === "zh" ? rt.distanceZh : locale === "ja" ? rt.distanceJa : rt.distanceEn}
                  </span>
                  <Link href={`/anime/${locale}/routes/${encodeURIComponent(rt.id)}`}>
                    {t("路线详情 →", "ルート詳細 →", "Route guide →")}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(orig || music || cast.length > 0 || events.length > 0) && (
          <section className={styles.section}>
            <h2>{t("制作档案与编年记录", "スタッフ・編年記録", "Credits & Chronology")}</h2>
            <div className={styles.metaRow} style={{ marginBottom: 12 }}>
              {orig && (
                <span>
                  <strong>{t("原作", "原作", "Original")}</strong>
                  {orig}
                </span>
              )}
              {music && (
                <span>
                  <strong>{t("音乐", "音楽", "Music")}</strong>
                  {music}
                </span>
              )}
              {cast.length > 0 && (
                <span>
                  <strong>{t("主要声优", "主なキャスト", "Cast")}</strong>
                  {cast.join(" / ")}
                </span>
              )}
            </div>
            {events.length > 0 && (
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
            )}
          </section>
        )}

        {relatedWorks.length > 0 && (
          <section className={styles.section}>
            <h2>{t("同舞台 / 同制作社作品", "関連作品・同スタジオ作品", "Related Titles")}</h2>
            <div className={styles.relatedGrid}>
              {relatedWorks.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/anime/${locale}/works/${encodeURIComponent(rel.id)}`}
                  className={styles.relatedCard}
                >
                  <strong>{rel[locale]}</strong>
                  <small>
                    {(rel.premiere ?? "").slice(0, 4)}
                    {rel.studio ? ` · ${localizeStudio(rel.studio, locale)}` : ""}
                  </small>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
