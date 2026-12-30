import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { AtlasLocale } from "../../../era-meta";
import { PLACE_KIND_LABELS, ROUTE_CATEGORY_LABELS } from "../../../place-meta";
import { getCommonsFileUrl } from "../../../place-photos";
import {
  buildCityJsonLd,
  buildCitySeoMetadata,
  getAllCityStaticParams,
  getCitySeoRecord,
} from "../../../route-city-seo";
import { SeoPageLangSync } from "../../../seo-lang-sync";
import { localizeStudio } from "../../../studio-names";
import { SEO_LOCALES, parseSeoLocale } from "../../../work-seo";
import styles from "../../../work-seo.module.css";

export const revalidate = 86400;
export const dynamicParams = true;

type RouteParams = {
  lang: string;
  slug: string;
};

export function generateStaticParams(): RouteParams[] {
  return getAllCityStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) return {};
  const record = getCitySeoRecord(decodeURIComponent(slug));
  if (!record) return {};
  return buildCitySeoMetadata(record, locale);
}

const LANG_LABELS: Record<AtlasLocale, string> = {
  zh: "中文",
  ja: "日本語",
  en: "English",
};

export default async function CitySeoPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { lang, slug } = await params;
  const locale = parseSeoLocale(lang);
  if (!locale) notFound();

  const decodedSlug = decodeURIComponent(slug);
  const record = getCitySeoRecord(decodedSlug);
  if (!record) notFound();

  const {
    city,
    places,
    heroPhotos,
    works,
    routes,
    featuredOtherCities,
  } = record;
  const encodedSlug = encodeURIComponent(city.slug);
  const jsonLd = buildCityJsonLd(record, locale);
  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  const cityName =
    locale === "zh" ? city.cityZh : locale === "ja" ? city.cityJa : city.cityEn;
  const regionName =
    locale === "zh" ? city.regionZh : locale === "ja" ? city.regionJa : city.regionEn;
  const leadPlaceId = places[0]?.id;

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
              {t("巡礼城市", "聖地エリア", "Pilgrimage Cities")}
            </Link>
            <span>/</span>
            <span>{cityName}</span>
          </div>
          <div className={styles.langBar} aria-label={t("切换语言", "言語切替", "Language")}>
            {SEO_LOCALES.map((code) => (
              <Link
                key={code}
                href={`/anime/${code}/cities/${encodedSlug}`}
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
            {regionName} · {city.cityJa}
          </div>
          <h1 className={styles.title}>
            {t(
              `${cityName}动漫圣地巡礼地图`,
              `${cityName}のアニメ聖地巡礼マップ`,
              `${cityName} Anime Pilgrimage Guide`,
            )}
          </h1>
          <p className={styles.overview}>
            {t(
              `${regionName}・${cityName}共收录 ${places.length} 处真实动漫取景与制作地标，关联 ${works.length} 部代表作品${routes.length ? `与 ${routes.length} 条可执行巡礼路线` : ""}。`,
              `${regionName}・${cityName}エリアの実在アニメ聖地・制作関連スポット${places.length}カ所、関連作品${works.length}本${routes.length ? `、巡礼ルート${routes.length}本` : ""}を地図座標・アクセス情報付きで収録しています。`,
              `Verified field map of ${places.length} real-world anime pilgrimage and studio locations in ${cityName} (${regionName}), connected to ${works.length} titles${routes.length ? ` and ${routes.length} curated routes` : ""}.`,
            )}
          </p>

          <div className={styles.statRow}>
            <span className={styles.statChip}>
              {t(`${places.length} 处实景地标`, `収録スポット ${places.length}カ所`, `${places.length} mapped sites`)}
            </span>
            <span className={styles.statChip}>
              {t(`${works.length} 部相关作品`, `関連作品 ${works.length}本`, `${works.length} related titles`)}
            </span>
            {routes.length > 0 && (
              <span className={styles.statChip}>
                {t(`${routes.length} 条巡礼路线`, `巡礼ルート ${routes.length}本`, `${routes.length} routes`)}
              </span>
            )}
          </div>

          <div className={styles.ctaRow}>
            <Link
              href={
                leadPlaceId
                  ? `/anime/${locale}?mode=pilgrimage&place=${encodeURIComponent(leadPlaceId)}`
                  : `/anime/${locale}?mode=pilgrimage`
              }
              className={styles.primaryCta}
            >
              {t(
                `在交互地图中浏览 ${cityName} 圣地 →`,
                `インタラクティブ地図で${cityName}の聖地を見る →`,
                `Explore ${cityName} on interactive map →`,
              )}
            </Link>
          </div>
        </header>

        {heroPhotos.length > 0 && (
          <section className={styles.section}>
            <h2>{t("实景照片一览", "実景写真ギャラリー", "Field Photos")}</h2>
            <div className={styles.photoStrip}>
              {heroPhotos.map(({ place, photo }) => (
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

        {routes.length > 0 && (
          <section className={styles.section}>
            <h2>{t("经过本市的巡礼路线", "このエリアの聖地巡礼ルート", "Pilgrimage Routes in " + cityName)}</h2>
            <ul className={styles.list}>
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

        <section className={styles.section}>
          <h2>
            {t(
              `${cityName}全部收录地点（${places.length} 处）`,
              `${cityName}の全収録スポット（${places.length}カ所）`,
              `All Mapped Locations in ${cityName} (${places.length})`,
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
                  {pl.coords[1].toFixed(4)}°N, {pl.coords[0].toFixed(4)}°E
                  {!pl.public
                    ? ` · ${t("非公开/仅外观", "非公開・外観のみ", "Exterior only")}`
                    : ""}
                </div>
                <p>
                  {locale === "zh" ? pl.detailZh : locale === "ja" ? pl.detailJa : pl.detailEn}
                </p>
                <div className={styles.placeCardMeta}>
                  {t("交通：", "アクセス：", "Access: ")}
                  {locale === "zh" ? pl.accessZh : locale === "ja" ? pl.accessJa : pl.accessEn}
                </div>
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

        {works.length > 0 && (
          <section className={styles.section}>
            <h2>{t("本市关联动漫作品", "この街ゆかりの作品", "Anime Titles Linked to " + cityName)}</h2>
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

        {featuredOtherCities.length > 0 && (
          <section className={styles.section}>
            <h2>{t("其他热门巡礼城市", "その他の人気聖地エリア", "More Pilgrimage Cities")}</h2>
            <div className={styles.yearPills}>
              {featuredOtherCities.map((other) => (
                <Link
                  key={other.slug}
                  href={`/anime/${locale}/cities/${encodeURIComponent(other.slug)}`}
                  className={styles.yearPill}
                >
                  {locale === "zh" ? other.cityZh : locale === "ja" ? other.cityJa : other.cityEn} ({other.places.length})
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
