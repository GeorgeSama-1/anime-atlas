import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { AtlasLocale } from "../../../era-meta";
import { ROUTE_CATEGORY_LABELS } from "../../../place-meta";
import {
  DIFFICULTY_LABELS,
  TRANSPORT_MODE_LABELS,
  type Visit,
} from "../../../city-trails";
import { getCommonsFileUrl, getPlacePhotos } from "../../../place-photos";
import {
  buildRouteJsonLd,
  buildRouteSeoMetadata,
  getAllRouteStaticParams,
  getRoutePlanForLocale,
  getRouteSeoRecord,
} from "../../../route-city-seo";
import { SeoPageLangSync } from "../../../seo-lang-sync";
import { localizeStudio } from "../../../studio-names";
import { SEO_LOCALES, parseSeoLocale } from "../../../work-seo";
import styles from "../../../work-seo.module.css";

export const revalidate = 86400;
export const dynamicParams = true;

type RouteParams = {
  lang: string;
  id: string;
};

export function generateStaticParams(): RouteParams[] {
  return getAllRouteStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) return {};
  const record = getRouteSeoRecord(decodeURIComponent(id));
  if (!record) return {};
  return buildRouteSeoMetadata(record, locale);
}

const LANG_LABELS: Record<AtlasLocale, string> = {
  zh: "中文",
  ja: "日本語",
  en: "English",
};

export default async function RouteSeoPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { lang, id } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) notFound();

  const decodedId = decodeURIComponent(id);
  const record = getRouteSeoRecord(decodedId);
  if (!record) notFound();

  const { route, trail, stops, optionalStops, works, relatedCities } = record;
  const plan = getRoutePlanForLocale(record, locale);
  const encodedId = encodeURIComponent(route.id);
  const jsonLd = buildRouteJsonLd(record, locale);
  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const visitById = new Map<string, Visit>(
    trail ? trail.visits.map((v) => [v.id, v]) : [],
  );

  const routePhotos = stops
    .map((st) => ({ place: st, photo: getPlacePhotos(st.id)[0] }))
    .filter((item): item is { place: typeof stops[number]; photo: NonNullable<ReturnType<typeof getPlacePhotos>[number]> } => Boolean(item.photo))
    .slice(0, 6);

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
            <Link href={`/anime/${locale}?mode=pilgrimage`}>
              {t("圣地巡礼路线", "聖地巡礼ルート", "Pilgrimage Routes")}
            </Link>
            <span>/</span>
            <span>{route[locale]}</span>
          </div>
          <div className={styles.langBar} aria-label={t("切换语言", "言語切替", "Language")}>
            {SEO_LOCALES.map((code) => (
              <Link
                key={code}
                href={`/anime/${code}/routes/${encodedId}`}
                className={styles.langLink}
                aria-current={code === locale ? "page" : undefined}
              >
                {LANG_LABELS[code]}
              </Link>
            ))}
          </div>
        </nav>

        <header className={styles.heroCompact}>
          <div className={styles.kicker}>
            {trail
              ? `${trail.city[locale]} · ${trail.tierLabel[locale]}`
              : ROUTE_CATEGORY_LABELS[route.category][locale]}
          </div>
          <h1 className={styles.title}>{route[locale]}</h1>
          {(() => {
            const theme =
              locale === "zh" ? route.themeZh : locale === "ja" ? route.themeJa : route.themeEn;
            return theme && theme !== route[locale] ? (
              <p className={styles.overview}>{theme}</p>
            ) : null;
          })()}

          <div className={styles.statRow}>
            <span className={styles.statChip}>
              {t(`预计 ${plan.durationLabel}`, `目安 ${plan.durationLabel}`, plan.durationLabel)}
            </span>
            <span className={styles.statChip}>{plan.walkDistanceLabel}</span>
            <span className={styles.statChip}>
              {t(`${stops.length} 处主线站点`, `主要スポット ${stops.length}カ所`, `${stops.length} core stops`)}
            </span>
            {trail && (
              <>
                <span className={styles.statChip}>
                  {TRANSPORT_MODE_LABELS[trail.transportMode][locale]}
                </span>
                <span className={styles.statChip}>
                  {DIFFICULTY_LABELS[trail.difficulty][locale]}
                </span>
              </>
            )}
          </div>

          {trail && (
            <div className={styles.callout}>
              <strong>{t("地形与节奏提示：", "地形・ペース目安：", "Terrain & pacing: ")}</strong>
              {trail.slopeSummary[locale]}
              {trail.realisticNote ? ` ${trail.realisticNote[locale]}` : ""}
            </div>
          )}

          <div className={styles.ctaRow}>
            <Link
              href={`/anime/${locale}?mode=pilgrimage&route=${encodedId}`}
              className={styles.primaryCta}
            >
              {t(
                "在交互地图打开路线与 GPX/KML 导出 →",
                "インタラクティブ地図でルート・GPX/KMLを開く →",
                "Open route & GPX/KML in interactive map →",
              )}
            </Link>
            <a
              href={plan.googleMaps.url}
              target="_blank"
              rel="noreferrer"
              className={styles.ghostCta}
            >
              {t("Google Maps 一键导航 ↗", "Googleマップで経路案内 ↗", "Open in Google Maps ↗")}
            </a>
          </div>
          {plan.googleMaps.transitWaypointNote && (
            <p className={styles.placeCardMeta}>
              {plan.googleMaps.transitWaypointNote[locale]}
            </p>
          )}
        </header>

        {routePhotos.length > 0 && (
          <section className={styles.section}>
            <h2>{t("沿途实景参考", "ルート沿いの実景写真", "On-Route Field Photos")}</h2>
            <div className={styles.photoStrip}>
              {routePhotos.map(({ place, photo }) => (
                <figure key={place.id} className={styles.photoCard}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={place[locale]}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <figcaption>
                    <strong>{place[locale]}</strong>
                    <span>{photo[locale]}</span>
                    <small>
                      {photo.credit ? `${photo.credit} · ` : ""}
                      <a
                        href={getCommonsFileUrl(photo.file)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Wikimedia Commons ↗
                      </a>
                    </small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className={styles.section}>
          <h2>
            {t(
              `分站巡礼指南（共 ${stops.length} 站）`,
              `スポット別巡礼ガイド（全${stops.length}地点）`,
              `Stop-by-Stop Itinerary (${stops.length} Stops)`,
            )}
          </h2>
          <ol className={styles.stopList}>
            {stops.map((st, idx) => {
              const visit = visitById.get(st.id);
              const stopNote = route.stopNotes?.[st.id]?.[locale];
              return (
                <li key={st.id} className={styles.stopCard}>
                  <span className={styles.stopNum}>{idx + 1}</span>
                  <div className={styles.stopBody}>
                    <div className={styles.placeCardHead}>
                      <h3>{st[locale]}</h3>
                      {visit && (
                        <span className={styles.placeBadge}>
                          {t(`建议停留 ${visit.stay} 分钟`, `滞在目安 ${visit.stay}分`, `${visit.stay} min stay`)}
                        </span>
                      )}
                    </div>
                    <div className={styles.placeCardMeta}>
                      {locale === "zh" ? st.regionZh : locale === "ja" ? st.regionJa : st.regionEn} ·{" "}
                      {st.coords[1].toFixed(4)}°N, {st.coords[0].toFixed(4)}°E
                      {visit?.arrival
                        ? ` · ${
                            visit.arrival.note
                              ? visit.arrival.note[locale]
                              : t(
                                  `交通约 ${visit.arrival.minutes} 分钟`,
                                  `移動 約${visit.arrival.minutes}分`,
                                  `~${visit.arrival.minutes} min transit`,
                                )
                          }`
                        : ""}
                    </div>
                    <p>
                      {visit
                        ? visit.note[locale]
                        : stopNote ??
                          (locale === "zh" ? st.detailZh : locale === "ja" ? st.detailJa : st.detailEn)}
                    </p>
                    <div className={styles.placeCardLinks}>
                      <Link href={`/anime/${locale}?mode=pilgrimage&place=${encodeURIComponent(st.id)}`}>
                        {t("在地图定位 →", "地図で見る →", "Locate on map →")}
                      </Link>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${st.coords[1]},${st.coords[0]}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Google Maps ↗
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {optionalStops.length > 0 && (
          <section className={styles.section}>
            <h2>{t("可选扩展站点", "任意で追加できる拡張スポット", "Optional Extensions")}</h2>
            <div className={styles.placeGrid}>
              {optionalStops.map((st) => {
                const visit = visitById.get(st.id);
                return (
                  <div key={st.id} className={styles.placeCard}>
                    <div className={styles.placeCardHead}>
                      <h3>{st[locale]}</h3>
                      <span className={styles.placeBadge}>
                        {t("可选", "任意", "Optional")}
                      </span>
                    </div>
                    <p>
                      {visit?.optionalHint?.[locale] ??
                        visit?.note[locale] ??
                        (locale === "zh" ? st.detailZh : locale === "ja" ? st.detailJa : st.detailEn)}
                    </p>
                    <div className={styles.placeCardLinks}>
                      <Link href={`/anime/${locale}?mode=pilgrimage&place=${encodeURIComponent(st.id)}`}>
                        {t("在地图定位 →", "地図で見る →", "Locate on map →")}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {(plan.diningSpots.length > 0 || plan.skipSuggestions.length > 0) && (
          <section className={styles.section}>
            <h2>{t("餐饮补给与跳过建议", "沿線の飲食・ショップ＆省略アドバイス", "Dining Stops & Pacing Tips")}</h2>
            {plan.diningSpots.length > 0 && (
              <ul className={styles.list} style={{ marginBottom: plan.skipSuggestions.length ? 16 : 0 }}>
                {plan.diningSpots.map((d) => (
                  <li key={`${d.placeId}-${d.spot.name.en}`}>
                    <span>
                      <strong>{d.spot.name[locale]}</strong>（{d.placeName[locale]}）— {d.spot.note[locale]}
                      {d.spot.hours ? ` · ${d.spot.hours[locale]}` : ""}
                    </span>
                    {d.spot.sourceUrl && (
                      <a href={d.spot.sourceUrl} target="_blank" rel="noreferrer">
                        {t("参考 ↗", "詳細 ↗", "Info ↗")}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {plan.skipSuggestions.length > 0 && (
              <ul className={styles.list}>
                {plan.skipSuggestions.map((sk) => (
                  <li key={sk.placeId}>
                    <span>
                      <strong>{sk.placeName[locale]}</strong> — {sk.reason[locale]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {works.length > 0 && (
          <section className={styles.section}>
            <h2>{t("路线关联作品", "関連アニメ作品", "Featured Anime Titles")}</h2>
            <div className={styles.relatedGrid}>
              {works.map((w) => (
                <Link
                  key={w.id}
                  href={`/anime/${locale}/works/${encodeURIComponent(w.id)}`}
                  className={styles.relatedCard}
                >
                  <strong>{w[locale]}</strong>
                  <small>
                    {(w.premiere ?? "").slice(0, 4)}
                    {w.studio ? ` · ${localizeStudio(w.studio, locale)}` : ""}
                  </small>
                </Link>
              ))}
            </div>
          </section>
        )}

        {relatedCities.length > 0 && (
          <section className={styles.section}>
            <h2>{t("所在巡礼城市地图", "関連エリア・都市別マップ", "Explore City Guides")}</h2>
            <div className={styles.yearPills}>
              {relatedCities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/anime/${locale}/cities/${encodeURIComponent(c.slug)}`}
                  className={styles.yearPill}
                >
                  {locale === "zh" ? c.cityZh : locale === "ja" ? c.cityJa : c.cityEn} ({c.places.length}) →
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
