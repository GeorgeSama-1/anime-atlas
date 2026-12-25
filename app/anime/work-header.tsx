import { ArrowUpRight } from "lucide-react";
import type { ChronicleWork } from "./chronicle-data";
import { FORMAT_LABELS, GENRE_LABELS, SEASON_LABELS, formatBroadcastSpan, type AtlasLocale } from "./era-meta";
import { localizeCast, localizePeople } from "./people-i18n";
import { localizeStudio } from "./studio-names";
import { WorkPoster } from "./work-poster";
import s from "./atlas.module.css";

type Props = {
  work: ChronicleWork;
  locale: AtlasLocale;
  year?: number;
  detailed?: boolean;
  onPoster?: () => void;
  onStudio: (studio: string) => void;
};

type Rating = {
  platform: string;
  label: string;
  href: string;
  score?: number;
  votes?: number;
  note?: string;
};

function voteCount(votes: number, locale: AtlasLocale) {
  if (locale === "en") {
    if (votes >= 1_000_000) return `${(votes / 1_000_000).toFixed(2)}M votes`;
    if (votes >= 1_000) return `${(votes / 1_000).toFixed(1)}K votes`;
    return `${votes} votes`;
  }
  const count = votes >= 10000 ? `${(votes / 10000).toFixed(1)}万` : votes;
  return locale === "zh" ? `${count}人评分` : `${count}件`;
}

function WorkRatings({ work, locale, detailed }: Pick<Props, "work" | "locale" | "detailed">) {
  const title = { zh: "评分与链接", ja: "評価・外部リンク", en: "Ratings & links" }[locale];
  const unrated = { zh: "暂无评分", ja: "評価なし", en: "Unrated" }[locale];
  const ratings: Rating[] = [
    {
      platform: "douban",
      label: locale === "zh" ? "豆瓣" : "Douban",
      score: work.dbScore,
      votes: work.dbVotes,
      href: work.dbId
        ? `https://movie.douban.com/subject/${work.dbId}/`
        : `https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(work.zh)}`,
    },
    {
      platform: "imdb",
      label: "IMDb",
      score: work.imdbScore,
      votes: work.imdbVotes,
      href: work.imdbId
        ? `https://www.imdb.com/title/${work.imdbId}/`
        : `https://www.imdb.com/find/?q=${encodeURIComponent(work.en || work.ja)}`,
    },
  ];
  if (work.bgmId || work.score) {
    ratings.push({
      platform: "bangumi",
      label: locale === "zh" ? "番组计划" : "Bangumi",
      score: work.score,
      votes: work.bgmVotes,
      href: work.bgmId
        ? `https://bgm.tv/subject/${work.bgmId}`
        : `https://bgm.tv/subject_search/${encodeURIComponent(work.ja || work.zh)}`,
    });
  }
  if (work.alId) {
    // Only AniList uses a 100-point scale. MAL and TMDB IDs are links, not scores.
    ratings.push({
      platform: "anilist",
      label: "AniList",
      score: work.alScore ? work.alScore / 10 : undefined,
      note: work.alScore ? `${work.alScore} / 100` : undefined,
      href: `https://anilist.co/anime/${work.alId}`,
    });
  }
  return (
    <section className={s.ratingRail} aria-label={title}>
      {detailed && <h3>{title}</h3>}
      <div className={s.ratingMatrix}>
        {ratings.map(({ platform, label, href, score, votes, note }) => {
          const value = score && score > 0 && score <= 10 ? score : null;
          const sub = value && votes ? voteCount(votes, locale) : note;
          return (
            <a key={platform} className={s.ratingCard} data-platform={platform}
              href={href} target="_blank" rel="noreferrer">
              <span className={s.ratingBrand}>{label}</span>
              {value ? (
                <>
                  <strong>{value.toFixed(1)}</strong>
                  {sub && <small>{sub}</small>}
                  <span className={s.ratingBar} aria-hidden="true">
                    <span style={{ width: `${value * 10}%` }} />
                  </span>
                </>
              ) : (
                <small className={s.unrated}>{unrated}</small>
              )}
            </a>
          );
        })}
      </div>
      {(work.malId || work.tmdb) && (
        <div className={s.ratingLinks}>
          {work.malId && (
            <a href={`https://myanimelist.net/anime/${work.malId}`} target="_blank" rel="noreferrer" title="MyAnimeList">
              MAL<ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          {work.tmdb && (
            <a href={`https://www.themoviedb.org/${work.tmdb}`} target="_blank" rel="noreferrer">
              TMDB<ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </section>
  );
}

export function WorkHeader({ work, locale, year, detailed, onPoster, onStudio }: Props) {
  const t = (zh: string, ja: string, en: string) => locale === "zh" ? zh : locale === "ja" ? ja : en;
  const title = work[locale];
  const original = locale === "ja" ? work.en : work.ja;
  const director = localizePeople(work.director, locale);
  const studio = localizeStudio(work.studio, locale);
  const caption = [
    year,
    work.season && SEASON_LABELS[work.season]?.[locale],
    work.format && (FORMAT_LABELS[work.format]?.[locale] ?? work.format),
  ];
  const series = work.eps && work.eps > 1;
  const length = [
    series && t(`${work.eps} 集`, `${work.eps}話`, `${work.eps} eps`),
    work.dur && (series
      ? t(`${work.dur} 分钟/集`, `${work.dur}分/話`, `${work.dur} min/ep`)
      : t(`${work.dur} 分钟`, `${work.dur}分`, `${work.dur} min`)),
  ].filter(Boolean).join(" · ");
  const broadcast = detailed ? formatBroadcastSpan(work.premiere, work.endDate, work.status, locale) : work.premiere;
  const genres = work.genres?.map((genre) => GENRE_LABELS[genre]?.[locale] ?? genre).join(" / ");
  const cast = detailed && localizeCast(work.cast, locale).join(" / ");
  const longTitle = title.length > (locale === "en" ? 32 : 16);
  return (
    <div className={s.featureSpread} data-long={longTitle}>
      <WorkPoster work={work} locale={locale} year={year}
        size={detailed ? "hero" : "feature"} onClick={onPoster} />
      <div className={s.featureInfo}>
        <div className={s.featureHeading}>
          <div className={s.captionLine}>{caption.filter(Boolean).join(" · ")}</div>
          <h2 className={s.featureTitle} id={detailed ? "anime-record" : undefined} title={title}>{title}</h2>
          {original && original.toLowerCase() !== title.toLowerCase() && (
            <p className={s.featureOriginal} lang={locale === "ja" ? "en" : "ja"} title={original}>
              {original}
            </p>
          )}
        </div>
        <div className={s.byline}>
          {director && (
            <div>
              <span>{t("导演", "監督", "Director")}</span>
              <span title={director}>{director}</span>
            </div>
          )}
          {studio && work.studio && (
            <div>
              <span>{t("制作", "制作", "Studio")}</span>
              <button type="button" className={s.studioLink} title={studio}
                onClick={() => onStudio(work.studio!)}>
                {studio}
              </button>
            </div>
          )}
          {length && (
            <div>
              <span>{series ? t("集数", "話数", "Series") : t("片长", "尺", "Runtime")}</span>
              <span title={length}>{length}</span>
            </div>
          )}
          {detailed && broadcast && (
            <div>
              <span>{t(work.format === "Movie" ? "上映" : "播出", "公開", "Release")}</span>
              <span>{broadcast}</span>
            </div>
          )}
        </div>
        {(genres || cast || (!detailed && broadcast)) && (
          <div className={`${s.byline} ${s.featureCredits}`}>
            {genres && (
              <div>
                <span>{t("类型", "ジャンル", "Genre")}</span>
                <span title={genres}>{genres}</span>
              </div>
            )}
            {cast && (
              <div>
                <span>{t("声优", "声優", "Cast")}</span>
                <span>{cast}</span>
              </div>
            )}
            {!detailed && broadcast && (
              <div>
                <span>{t(work.format === "Movie" ? "上映" : "首播", "公開", "Release")}</span>
                <span>{broadcast}</span>
              </div>
            )}
          </div>
        )}
      </div>
      <WorkRatings work={work} locale={locale} detailed={detailed} />
    </div>
  );
}
