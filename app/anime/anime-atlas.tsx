"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  Award,
  BookOpen,
  Bookmark,
  Calendar,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  Film,
  Flame,
  Footprints,
  Info,
  Layers,
  ListFilter,
  MapPin,
  Moon,
  Navigation,
  Pause,
  Play,
  Plus,
  Route,
  Search,
  Share2,
  Sparkles,
  Star,
  Sun,
  TrainFront,
  Volume2,
  X,
} from "lucide-react";
import {
  readAtlasFxEnabled,
  subscribeAtlasFx,
  writeAtlasFxEnabled,
} from "./fx-store";
import {
  readAtlasTheme,
  subscribeAtlasTheme,
  writeAtlasTheme,
} from "./theme-store";
import {
  AnimeAtlasMap,
  type MapArc,
  type MapCallout,
  type MapFocus,
  type MapMarker,
} from "./atlas-map";
import {
  events as baseEvents,
  loadBgmArchivePack,
  works as baseWorks,
  type AnimeFormat,
  type BgmArchiveExpansion,
  type BroadcastSeason,
  type ChronicleEvent,
  type ChronicleWork,
} from "./chronicle-data";
import {
  places,
  pilgrimageRoutes,
  ujiWalk,
  PLACE_KIND_LABELS,
  RELATION_LABELS,
  ROUTE_CATEGORY_LABELS,
  type AnimePlace,
  type PilgrimageRoute,
  type PlaceKind,
  type PlaceWorkRelation,
  type RouteCategory,
} from "./place-data";
import {
  ANIME_ERAS,
  DECADE_COLORS,
  FORMAT_LABELS,
  GENRE_LABELS,
  QUICK_SEARCH_CHIPS,
  SEASON_LABELS,
  SOURCE_MATERIAL_LABELS,
  UJI_STOP_META,
  formatBroadcastSpan,
  formatJapaneseEraYear,
  getAnimeEra,
  getEraPhaseIndex,
  getEraSeal,
  type AtlasLocale,
} from "./era-meta";
import { localizeStudio, studioSearchTokens } from "./studio-names";
import { CREATOR_CHRONICLES } from "./creator-chronicles";
import { getStorySeal, STORY_CHRONICLES } from "./story-chronicles";
import { getTerritorySnapshot } from "./japan-geo-history";
import {
  ANIME_QUIZ_DECK,
  getQuizRank,
  haversineKm,
  scoreFromDistanceKm,
} from "./quiz-data";
import { WorkPoster } from "./work-poster";
import { PlaceGallery } from "./place-gallery";
import { getCommonsFileUrl, getPlacePhotos, type PlacePhoto } from "./place-photos";
import {
  readAtlasLocaleSnapshot,
  subscribeAtlasLocale,
  writeAtlasLocale,
} from "./locale-sync";
import {
  localizeCast,
  localizeDbHonor,
  localizeEventText,
  localizePeople,
} from "./people-i18n";
import {
  getServerPassportSnapshot,
  readPassportSnapshot,
  setTripStops,
  subscribePassport,
  togglePlaceMark,
  toggleTripStop,
  toggleWorkMark,
} from "./passport-store";
import {
  buildGoogleMapsTripUrl,
  buildTripGpx,
  buildTripKml,
  computeTripStats,
  downloadTextFile,
  formatTripDuration,
  sanitizeFilename,
} from "./trip-export";
import {
  buildAtlasShareUrl,
  parseAtlasUrl,
  syncAtlasUrl,
  type ParsedAtlasUrl,
} from "./url-state";
import {
  computePrefectureStats,
  filterAndSortCatalogWorks,
  getOnThisDayWorks,
  type CatalogFilterState,
  type CatalogPreset,
  type CatalogSortMode,
} from "./chronicle-insights";
import { PassportModal, type PassportTab } from "./passport-modal";
import {
  CatalogCrossBadges,
  CatalogInsightsPanel,
  OnThisDayBanner,
} from "./catalog-insights";
import { CityGuide, type GuideSelection } from "./city-guide";
import {
  cityTrails,
  computeTrailPlan,
  formatMinutesRange,
  legGoogleTravelMode,
  legLabel,
  resolveTrail,
  trailById,
  trailForWork,
  trailStops,
  trailTitles,
  TRANSPORT_MODE_LABELS,
  type TrailWork,
} from "./city-trails";
import { hasSceneComparison } from "./scene-comparisons";
import { SceneCompareCard } from "./scene-compare";
import { PilgrimageIntelPanel } from "./pilgrimage-intel-panel";
import enh from "./pilgrimage-enhancements.module.css";
import px from "./passport-extras.module.css";
import s from "./atlas.module.css";

type Mode = "history" | "pilgrimage";
type RecordView = { kind: "work" | "place" | "catalog"; id: string };
const CUSTOM_TRIP_ROUTE_ID = "__custom_trip__";

const baseTimeline = [...baseEvents].sort(
  (a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""),
);
const baseEarliestYear = new Map(
  [...baseTimeline].reverse().map((event) => [event.work, event.year]),
);
const baseWorkById = new Map(baseWorks.map((work) => [work.id, work]));
const placeById = new Map(places.map((place) => [place.id, place]));
const routesById = new Map(
  [...pilgrimageRoutes, ...cityTrails].map(route => [route.id, route]),
);
const firstEvent =
  baseTimeline.find((event) => event.work === "atom" && event.year === 1963) ??
  baseTimeline[0];

const precisionRank = { site: 3, district: 2, city: 1 } as const;
const workPrimaryPlace = new Map<string, string>();
{
  const bestScore = new Map<string, number>();
  for (const place of places) {
    for (const wid of place.workIds) {
      const rel = place.relations?.find((r) => r.workId === wid);
      const relBoost =
        rel?.relation === "on_screen" || rel?.relation === "production"
          ? 20
          : rel?.relation === "stage_model" || rel?.relation === "location_scout"
            ? 14
            : 8;
      const sc = relBoost + precisionRank[place.precision] * 3 + (place.public ? 1 : 0);
      if (sc > (bestScore.get(wid) ?? -1)) {
        bestScore.set(wid, sc);
        workPrimaryPlace.set(wid, place.id);
      }
    }
  }
}

const normalize = (str: string) => str.normalize("NFKC").toLocaleLowerCase().trim();
const lookupText = (values: (string | undefined)[], query: string) =>
  values.some((name) => name && normalize(name).includes(query));

function scoreWorkSearchMatch(work: ChronicleWork, q: string): number {
  if (!q) return 0;
  const zh = normalize(work.zh);
  const ja = normalize(work.ja);
  const en = normalize(work.en);

  let tier = 0;
  if (zh === q || ja === q || en === q) {
    tier = 1000;
  } else if (zh.startsWith(q) || ja.startsWith(q) || en.startsWith(q)) {
    tier = 650;
  } else if (zh.includes(q) || ja.includes(q) || en.includes(q)) {
    tier = 380;
  } else if (
    lookupText([...studioSearchTokens(work.studio), work.director, work.orig], q)
  ) {
    tier = 200;
  } else {
    const genreText = (work.genres ?? [])
      .flatMap((g) => [g, GENRE_LABELS[g]?.zh, GENRE_LABELS[g]?.ja])
      .filter(Boolean);
    if (lookupText([...(work.tags ?? []), ...genreText, work.premiere], q)) {
      tier = 110;
    } else if (q.length >= 2 && work.summaryZh && normalize(work.summaryZh).includes(q)) {
      tier = 40;
    }
  }
  if (!tier) return 0;
  const ratingBonus = (work.score ?? 0) * 6;
  const voteBonus = Math.min(28, Math.log10((work.bgmVotes ?? 0) + 1) * 7);
  return tier + ratingBonus + voteBonus;
}

function pickEventText(
  zh: string,
  ja: string | undefined,
  en: string,
  locale: AtlasLocale,
): string {
  return localizeEventText(zh, ja, en, locale);
}

function placeCity(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.cityZh : locale === "ja" ? place.cityJa : place.cityEn;
}

function placeRegion(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.regionZh : locale === "ja" ? place.regionJa : place.regionEn;
}

function placeMajorRegionKey(place: AnimePlace): string {
  return place.regionEn.split("·")[0].trim();
}

const JAPAN_REGIONS: readonly { key: string; zh: string; ja: string; en: string }[] = [
  { key: "Hokkaido", zh: "北海道", ja: "北海道", en: "Hokkaido" },
  { key: "Tohoku", zh: "东北", ja: "東北", en: "Tohoku" },
  { key: "Kanto", zh: "关东", ja: "関東", en: "Kanto" },
  { key: "Chubu", zh: "中部", ja: "中部", en: "Chubu" },
  { key: "Kansai", zh: "关西", ja: "関西", en: "Kansai" },
  { key: "Chugoku", zh: "中国地区", ja: "中国地方", en: "Chugoku" },
  { key: "Shikoku", zh: "四国", ja: "四国", en: "Shikoku" },
  { key: "Kyushu", zh: "九州", ja: "九州", en: "Kyushu" },
  { key: "Okinawa", zh: "冲绳", ja: "沖縄", en: "Okinawa" },
];

function placeDetail(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.detailZh : locale === "ja" ? place.detailJa : place.detailEn;
}

function placeAccess(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.accessZh : locale === "ja" ? place.accessJa : place.accessEn;
}

function placeDuration(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.durationZh : locale === "ja" ? place.durationJa : place.durationEn;
}

function placeSeason(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.seasonZh : locale === "ja" ? place.seasonJa : place.seasonEn;
}

function placeSceneNote(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.sceneNoteZh : locale === "ja" ? place.sceneNoteJa : place.sceneNoteEn;
}

function placeProductionNote(place: AnimePlace, locale: AtlasLocale): string {
  return (
    (locale === "zh"
      ? place.productionNoteZh
      : locale === "ja"
        ? place.productionNoteJa
        : place.productionNoteEn) ?? ""
  );
}

function placeHistoryNote(place: AnimePlace, locale: AtlasLocale): string {
  return (
    (locale === "zh"
      ? place.historyNoteZh
      : locale === "ja"
        ? place.historyNoteJa
        : place.historyNoteEn) ?? ""
  );
}

function getPlaceRelationForWork(
  place: AnimePlace,
  workId: string,
): PlaceWorkRelation | undefined {
  return place.relations?.find((r) => r.workId === workId);
}

function relationNote(rel: PlaceWorkRelation, locale: AtlasLocale): string {
  return locale === "zh" ? rel.noteZh : locale === "ja" ? rel.noteJa : rel.noteEn;
}

function routeTheme(route: PilgrimageRoute, locale: AtlasLocale): string {
  return locale === "zh" ? route.themeZh : locale === "ja" ? route.themeJa : route.themeEn;
}

function routeTransit(route: PilgrimageRoute, locale: AtlasLocale): string {
  return locale === "zh" ? route.transitZh : locale === "ja" ? route.transitJa : route.transitEn;
}

function placeTips(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.tipsZh : locale === "ja" ? place.tipsJa : place.tipsEn;
}

function placeSpots(place: AnimePlace, locale: AtlasLocale): string[] {
  return (
    (locale === "zh"
      ? place.spotsZh
      : locale === "ja"
        ? place.spotsJa
        : place.spotsEn) ?? []
  );
}

function formatDistanceLabel(km: number, locale: AtlasLocale): string {
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 50) * 50);
    return locale === "zh"
      ? `约 ${meters} 米`
      : locale === "ja"
        ? `約${meters}m`
        : `~${meters} m`;
  }
  const value = km < 10 ? km.toFixed(1) : String(Math.round(km));
  return locale === "zh"
    ? `${value} 公里`
    : locale === "ja"
      ? `${value}km`
      : `${value} km`;
}

function formatVotes(votes: number | undefined, locale: AtlasLocale): string {
  if (!votes || votes <= 0) return "";
  if (locale === "zh") {
    if (votes >= 10000) return `${(votes / 10000).toFixed(1)} 万人评`;
    return `${votes} 人评`;
  }
  if (locale === "ja") {
    if (votes >= 10000) return `${(votes / 10000).toFixed(1)}万件`;
    return `${votes}件`;
  }
  if (votes >= 1_000_000) return `${(votes / 1_000_000).toFixed(2)}M votes`;
  if (votes >= 1_000) return `${(votes / 1_000).toFixed(1)}K votes`;
  return `${votes} votes`;
}

function formatRouteDistance(route: PilgrimageRoute, locale: AtlasLocale): string {
  return locale === "zh"
    ? route.distanceZh
    : locale === "ja"
      ? route.distanceJa
      : route.distanceEn;
}

function parseYearNumber(dateStr?: string): number | null {
  if (!dateStr) return null;
  const n = Number(dateStr.slice(0, 4));
  return Number.isFinite(n) ? n : null;
}

function isWorkAiringInYear(
  work: ChronicleWork | undefined,
  year: number,
  earliestYearMap: Map<string, number>,
): boolean {
  if (!work) return false;
  const startY = parseYearNumber(work.premiere) ?? earliestYearMap.get(work.id) ?? 0;
  if (!startY) return false;
  if (work.status === "RELEASING") return year >= startY;
  const endY = parseYearNumber(work.endDate) ?? startY;
  return year >= startY && year <= endY;
}

function formatRuntimeSpec(work: ChronicleWork, locale: AtlasLocale): string {
  const parts: string[] = [];
  if (work.eps && work.eps > 1) {
    parts.push(
      locale === "zh"
        ? `${work.eps} 集`
        : locale === "ja"
          ? `全${work.eps}話`
          : `${work.eps} eps`,
    );
  } else if (work.format === "Movie") {
    parts.push(locale === "zh" ? "剧场版" : locale === "ja" ? "劇場長編" : "Feature");
  }
  if (work.dur) {
    parts.push(
      work.eps && work.eps > 1
        ? locale === "zh"
          ? `${work.dur} 分钟/集`
          : locale === "ja"
            ? `${work.dur}分/話`
            : `${work.dur} min/ep`
        : locale === "zh"
          ? `${work.dur} 分钟`
          : locale === "ja"
            ? `${work.dur}分`
            : `${work.dur} min`,
    );
  }
  return parts.join(" · ");
}

export function AnimeAtlas() {
  const storedAtlasLocale = useSyncExternalStore(
    subscribeAtlasLocale,
    readAtlasLocaleSnapshot,
    () => null,
  );
  const locale: AtlasLocale = storedAtlasLocale ?? "zh";
  const theme = useSyncExternalStore(
    subscribeAtlasTheme,
    readAtlasTheme,
    () => "light" as const,
  );
  useEffect(() => {
    document.documentElement.lang =
      locale === "zh" ? "zh-CN" : locale === "ja" ? "ja" : "en";
    document.title =
      locale === "zh"
        ? "动漫志 · Anime Atlas"
        : locale === "ja"
          ? "アニメ誌 · Anime Atlas"
          : "Anime Atlas";
  }, [locale]);
  const t = useCallback(
    (zhText: string, jaText: string, enText: string) =>
      locale === "zh" ? zhText : locale === "ja" ? jaText : enText,
    [locale],
  );
  const selectLocale = useCallback((next: AtlasLocale) => {
    writeAtlasLocale(next);
  }, []);

  const [panelHidden, setPanelHidden] = useState(false);
  const [sheet, setSheet] = useState<"peek" | "half" | "full">("peek");
  const mobilePanel = sheet !== "peek";
  const sheetStart = useRef<number | null>(null);
  const ledger = useRef<HTMLElement>(null);
  const [guide, setGuide] = useState<GuideSelection | null>(null);
  const [guideWork, setGuideWork] = useState<TrailWork>();
  const discoverMenu = useRef<HTMLDetailsElement>(null);
  const [speed, setSpeed] = useState(1);
  const [narrating, setNarrating] = useState(false);
  const [relief, setRelief] = useState(true);
  const [labels, setLabels] = useState(true);
  const [showStages, setShowStages] = useState(true);
  const [showCreation, setShowCreation] = useState(true);
  const [showCulture, setShowCulture] = useState(true);
  const [publicOnly, setPublicOnly] = useState(false);
  const [placeKindFilter, setPlaceKindFilter] = useState<"all" | PlaceKind>("all");
  const [routeCategoryFilter, setRouteCategoryFilter] = useState<"all" | RouteCategory>("all");
  const [showArcs, setShowArcs] = useState(true);
  const [showCorridors, setShowCorridors] = useState(true);
  const [showFootprint, setShowFootprint] = useState(true);
  const fxEnabled = useSyncExternalStore(subscribeAtlasFx, readAtlasFxEnabled, () => true);
  const passport = useSyncExternalStore(
    subscribePassport,
    readPassportSnapshot,
    getServerPassportSnapshot,
  );
  const [passportOpen, setPassportOpen] = useState(false);
  const [passportTab, setPassportTab] = useState<PassportTab>("places");
  const [sharedTripIds, setSharedTripIds] = useState<string[] | null>(null);
  const [sharedTripName, setSharedTripName] = useState<string | undefined>(undefined);
  const [shareCopied, setShareCopied] = useState(false);
  const [recordLinkCopied, setRecordLinkCopied] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("history");
  const [eventId, setEventId] = useState(firstEvent.id);
  const [decade, setDecade] = useState<number | null>(null);
  const [formatFilter, setFormatFilter] = useState<"" | AnimeFormat>("");
  const [studioFilter, setStudioFilter] = useState("");
  const [airingOnly, setAiringOnly] = useState(false);
  const [crop, setCrop] = useState<[number, number] | null>(null);
  const [regionFilter, setRegionFilter] = useState("");
  const [city, setCity] = useState("");
  const [historyCity, setHistoryCity] = useState("");
  const [workFilter, setWorkFilter] = useState("");
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [copiedPlaceId, setCopiedPlaceId] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [activeRouteId, setActiveRouteId] = useState<string>("uji");
  const [activeOptionalStops, setActiveOptionalStops] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogFormat, setCatalogFormat] = useState<"" | AnimeFormat>("");
  const [catalogGenre, setCatalogGenre] = useState("");
  const [catalogSeason, setCatalogSeason] = useState<"" | BroadcastSeason>("");
  const [catalogSourceMat, setCatalogSourceMat] = useState("");
  const [catalogDecade, setCatalogDecade] = useState<number | null>(null);
  const [catalogPreset, setCatalogPreset] = useState<CatalogPreset>("all");
  const [catalogSort, setCatalogSort] = useState<CatalogSortMode>("year");
  const [catalogLimit, setCatalogLimit] = useState(80);
  const [listExtra, setListExtra] = useState(0);
  const [record, setRecord] = useState<RecordView | null>(null);
  const [lightboxWork, setLightboxWork] = useState<ChronicleWork | null>(null);
  const [photoLightbox, setPhotoLightbox] = useState<{
    photos: PlacePhoto[];
    index: number;
    place: AnimePlace;
  } | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);

  // Landmark Story Chronicle Mode (史诗专题 · 歴史特集)
  const [storyId, setStoryId] = useState<string | null>(null);
  const [storyChapterIdx, setStoryChapterIdx] = useState(0);

  // Master Creator Trajectory Mode (点人溯作 · 巨匠の軌跡)
  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [creatorStopIdx, setCreatorStopIdx] = useState(0);

  // Anime Geography Pinpoint Quiz Mode (舆图小试 · 地図クイズ)
  const [quizActive, setQuizActive] = useState(false);
  const [quizRound, setQuizRound] = useState(0);
  const [quizGuess, setQuizGuess] = useState<[number, number] | null>(null);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizLastKm, setQuizLastKm] = useState<number | null>(null);
  const [quizLastPts, setQuizLastPts] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const [lastMappedCoords, setLastMappedCoords] = useState<[number, number] | null>(
    firstEvent.place ? placeById.get(firstEvent.place)?.coords ?? null : null,
  );
  const [flightCoords, setFlightCoords] = useState<{
    from: [number, number];
    to: [number, number];
    key: number;
  } | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const lightboxDialog = useRef<HTMLDialogElement>(null);
  const photoLightboxDialog = useRef<HTMLDialogElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const layersMenu = useRef<HTMLDetailsElement>(null);
  const indexList = useRef<HTMLDivElement>(null);
  const urlHydratedRef = useRef(false);
  const pendingUrlWorkRef = useRef<string | null>(null);

  const [bgmArchive, setBgmArchive] = useState<BgmArchiveExpansion | null>(null);

  useEffect(() => {
    let alive = true;
    void loadBgmArchivePack().then((pack) => {
      if (alive && pack && pack.works.length > 0) {
        setBgmArchive(pack);
        const pendingWorkId = pendingUrlWorkRef.current;
        if (pendingWorkId && pack.works.some((w) => w.id === pendingWorkId)) {
          pendingUrlWorkRef.current = null;
          setRecord({ kind: "work", id: pendingWorkId });
        }
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const works = useMemo(
    () => (bgmArchive ? [...baseWorks, ...bgmArchive.works] : baseWorks),
    [bgmArchive],
  );
  const timeline = useMemo(() => {
    const attach = (ev: ChronicleEvent): ChronicleEvent =>
      ev.place ? ev : workPrimaryPlace.has(ev.work) ? { ...ev, place: workPrimaryPlace.get(ev.work) } : ev;
    const baseAttached = baseEvents.map(attach);
    if (!bgmArchive) {
      return baseAttached.sort(
        (a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""),
      );
    }
    return [...baseAttached, ...bgmArchive.events.map(attach)].sort(
      (a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""),
    );
  }, [bgmArchive]);
  const mappedTimeline = useMemo(
    () => timeline.filter((e) => e.place && placeById.has(e.place)),
    [timeline],
  );
  const workById = useMemo(
    () => (bgmArchive ? new Map(works.map((work) => [work.id, work])) : baseWorkById),
    [bgmArchive, works],
  );
  const earliestYear = useMemo(() => {
    if (!bgmArchive) return baseEarliestYear;
    const map = new Map<string, number>(baseEarliestYear);
    for (const ev of bgmArchive.events) {
      if (!map.has(ev.work) || ev.year < (map.get(ev.work) ?? 9999)) {
        map.set(ev.work, ev.year);
      }
    }
    return map;
  }, [bgmArchive]);
  const placeFirstYear = useMemo(() => {
    const map = new Map<string, number>();
    for (const place of places) {
      const ys: number[] = [];
      for (const id of place.workIds) {
        const y = earliestYear.get(id);
        if (y !== undefined) ys.push(y);
      }
      for (const rel of place.relations ?? []) {
        if (rel.year) ys.push(rel.year);
      }
      if (ys.length) map.set(place.id, Math.min(...ys));
    }
    return map;
  }, [earliestYear]);

  const filteredBaseEvents = useMemo(() => {
    let list = timeline;
    if (historyCity) {
      const ids = new Set(
        places
          .filter((place) => place.cityEn === historyCity)
          .flatMap((place) => place.workIds),
      );
      list = list.filter((event) => ids.has(event.work));
    }
    if (formatFilter) {
      list = list.filter((event) => workById.get(event.work)?.format === formatFilter);
    }
    if (studioFilter) {
      list = list.filter((event) => workById.get(event.work)?.studio === studioFilter);
    }
    return list.length ? list : timeline;
  }, [historyCity, formatFilter, studioFilter, timeline, workById]);

  const spanEvents = useMemo(() => {
    if (decade === null) return filteredBaseEvents;
    const sub = filteredBaseEvents.filter(
      (event) => Math.floor(event.year / 10) * 10 === decade,
    );
    return sub.length ? sub : filteredBaseEvents;
  }, [decade, filteredBaseEvents]);

  const period = useMemo(() => {
    if (!crop) return spanEvents;
    const sub = spanEvents.filter(
      (event) => event.year >= crop[0] && event.year <= crop[1],
    );
    return sub.length ? sub : spanEvents;
  }, [spanEvents, crop]);

  const activeStory = useMemo(
    () => (storyId ? STORY_CHRONICLES.find((st) => st.id === storyId) ?? null : null),
    [storyId],
  );
  const activeCreator = useMemo(
    () => (creatorId ? CREATOR_CHRONICLES.find((c) => c.id === creatorId) ?? null : null),
    [creatorId],
  );

  const active = useMemo(
    () =>
      period.find((event) => event.id === eventId) ??
      timeline.find((event) => event.id === eventId) ??
      period[0] ??
      firstEvent,
    [period, eventId, timeline],
  );
  const activeWork = workById.get(active.work)!;
  const activeYear = active.year;
  const activeId = active.id;
  const activeStoryChapter = activeStory
    ? activeStory.chapters[Math.min(storyChapterIdx, activeStory.chapters.length - 1)]
    : null;
  const activeCreatorStop = activeCreator
    ? activeCreator.stops[Math.min(creatorStopIdx, activeCreator.stops.length - 1)]
    : null;

  // Displayed year syncs with active Story chapter or Creator stop
  const displayYear = activeStoryChapter
    ? activeStoryChapter.year
    : activeCreatorStop
      ? activeCreatorStop.year
      : activeYear;
  const activeEra = getAnimeEra(displayYear);
  const activePhaseIdx = getEraPhaseIndex(activeEra, displayYear);
  const activePhase = activeEra.phases[activePhaseIdx] ?? activeEra.phases[0];
  const territorySnap = getTerritorySnapshot(displayYear);
  const imperialYear = formatJapaneseEraYear(displayYear, locale);
  const activeEventPlace = active.place ? placeById.get(active.place) ?? null : null;

  const concurrentAiringEvents = useMemo(() => {
    const seenW = new Set<string>();
    const list: ChronicleEvent[] = [];
    for (const ev of filteredBaseEvents) {
      if (seenW.has(ev.work)) continue;
      if (isWorkAiringInYear(workById.get(ev.work), activeYear, earliestYear)) {
        seenW.add(ev.work);
        list.push(ev);
      }
    }
    return list;
  }, [filteredBaseEvents, activeYear, workById, earliestYear]);

  const displayedIndexEvents = airingOnly ? concurrentAiringEvents : period;

  const decades = useMemo(
    () =>
      [...new Set(filteredBaseEvents.map((event) => Math.floor(event.year / 10) * 10))],
    [filteredBaseEvents],
  );

  const position = Math.max(
    0,
    period.findIndex((event) => event.id === active.id),
  );
  const indexPosition = Math.max(
    0,
    displayedIndexEvents.findIndex((event) => event.id === active.id),
  );
  const isHistory = mode === "history";
  const pilgrimagePool = useMemo(
    () =>
      places.filter((place) => {
        if (publicOnly && !place.public) return false;
        if (placeKindFilter !== "all" && place.kind !== placeKindFilter) return false;
        if (place.kind === "stage" && !showStages) return false;
        if (place.kind === "creation" && !showCreation) return false;
        if (place.kind === "culture" && !showCulture) return false;
        return true;
      }),
    [publicOnly, placeKindFilter, showStages, showCreation, showCulture],
  );
  const regionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pl of pilgrimagePool) {
      const key = placeMajorRegionKey(pl);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [pilgrimagePool]);
  const cities = useMemo(() => {
    const pool = regionFilter
      ? pilgrimagePool.filter((place) => placeMajorRegionKey(place) === regionFilter)
      : pilgrimagePool;
    return [...new Map(pool.map((place) => [place.cityEn, place])).values()];
  }, [pilgrimagePool, regionFilter]);

  const filteredRoutes = useMemo(
    () =>
      routeCategoryFilter === "all"
        ? pilgrimageRoutes
        : pilgrimageRoutes.filter((rt) => rt.category === routeCategoryFilter),
    [routeCategoryFilter],
  );

  const prefSummary = useMemo(
    () => computePrefectureStats(places, passport.places, passport.trip),
    [passport.places, passport.trip],
  );
  const visitedPlaceIds = useMemo(
    () =>
      new Set(
        Object.entries(passport.places)
          .filter(([, m]) => m === "visited")
          .map(([id]) => id),
      ),
    [passport.places],
  );
  const effectiveCustomTripIds = sharedTripIds ?? passport.trip;
  const customTripRoute = useMemo<PilgrimageRoute | null>(() => {
    const validStops = effectiveCustomTripIds.filter((id) => placeById.has(id));
    if (!validStops.length) return null;
    const stopObjs = validStops.map((id) => placeById.get(id)!);
    const stats = computeTripStats(stopObjs);
    const customLabel =
      (sharedTripIds ? sharedTripName : passport.tripName)?.trim() || "";
    const kmLabel =
      stats.totalKm >= 10
        ? `${stats.totalKm.toFixed(0)} km`
        : `${stats.totalKm.toFixed(1)} km`;
    return {
      id: CUSTOM_TRIP_ROUTE_ID,
      category: stats.isIntercity ? "transit" : "walk",
      isIntercity: stats.isIntercity,
      zh: customLabel || (sharedTripIds ? "分享的自定义行程" : "我的自定义巡礼行程"),
      ja: customLabel || (sharedTripIds ? "共有されたカスタム行程" : "マイ聖地巡礼ルート"),
      en: customLabel || (sharedTripIds ? "Shared Custom Trip" : "My Custom Pilgrimage Trip"),
      themeZh: `自选 ${validStops.length} 处地点 · ${formatTripDuration(stats.estimatedMinutes, "zh")}`,
      themeJa: `選択した${validStops.length}地点・${formatTripDuration(stats.estimatedMinutes, "ja")}`,
      themeEn: `${validStops.length} custom stops · ${formatTripDuration(stats.estimatedMinutes, "en")}`,
      distanceZh: `跨度约 ${kmLabel}`,
      distanceJa: `約 ${kmLabel}`,
      distanceEn: `~${kmLabel}`,
      transitZh: stats.isIntercity
        ? "多城市自选行程，建议导出 KML/GPX 后配合地图 App 规划铁道与步行衔接"
        : "同城自选行程，支持导出 GPX/KML 或打开 Google Maps 多点步行导航",
      transitJa: stats.isIntercity
        ? "複数都市にまたがるカスタム行程。GPX/KML出力してオフライン地図アプリでの利用が便利です"
        : "市内カスタム行程。GPX/KML出力やGoogleマップの複数地点案内に対応",
      transitEn: stats.isIntercity
        ? "Intercity custom itinerary — export GPX/KML for offline navigation apps."
        : "Local custom itinerary — export GPX/KML or open multi-stop directions.",
      stops: validStops,
    };
  }, [effectiveCustomTripIds, sharedTripIds, sharedTripName, passport.tripName]);

  const activeOptionalSet = useMemo(
    () => new Set(activeOptionalStops),
    [activeOptionalStops],
  );
  const activeRoute = useMemo(() => {
    if (activeRouteId === CUSTOM_TRIP_ROUTE_ID && customTripRoute) {
      return customTripRoute;
    }
    return routesById.get(activeRouteId) ?? resolveTrail(activeRouteId) ?? pilgrimageRoutes[0];
  }, [activeRouteId, customTripRoute]);
  const activeTrail = walking ? resolveTrail(activeRouteId) : undefined;
  const activeTrailPlan = useMemo(
    () => (activeTrail ? computeTrailPlan(activeTrail, activeOptionalSet) : undefined),
    [activeTrail, activeOptionalSet],
  );
  const activeRouteStops = useMemo(
    () =>
      activeTrail
        ? trailStops(activeTrail, activeOptionalSet)
        : activeRoute.stops.flatMap((id) => placeById.get(id) ?? []),
    [activeRoute, activeTrail, activeOptionalSet],
  );
  const walkTracks = useMemo(
    () =>
      activeTrailPlan
        ? activeTrailPlan.legs.flatMap((leg) => (leg.path ? [leg.path] : []))
        : activeRoute.useUjiPath
          ? [ujiWalk.path]
          : undefined,
    [activeTrailPlan, activeRoute],
  );
  const activeRoutePath = useMemo<[number, number][]>(
    () =>
      activeRoute.useUjiPath
        ? ujiWalk.path
        : activeRouteStops.map((st) => st.coords),
    [activeRoute, activeRouteStops],
  );

  const localPlaces = useMemo(
    () =>
      walking
        ? activeRouteStops
        : pilgrimagePool.filter(
            (place) =>
              (!regionFilter || placeMajorRegionKey(place) === regionFilter) &&
              (!city || place.cityEn === city) &&
              (!workFilter || place.workIds.includes(workFilter)),
          ),
    [walking, activeRouteStops, pilgrimagePool, regionFilter, city, workFilter],
  );

  const historicalPlaces = useMemo(
    () =>
      places.filter((place) => {
        if (publicOnly && !place.public) return false;
        if (place.kind === "creation") return showCreation;
        if (place.kind === "culture") return showCulture;
        return showStages;
      }),
    [showCreation, showCulture, showStages, publicOnly],
  );
  const mappedPlaces = useMemo(
    () => (isHistory ? historicalPlaces : localPlaces),
    [isHistory, historicalPlaces, localPlaces],
  );
  const markedId = isHistory ? (placeId ?? active.place ?? null) : placeId;

  const walkIndex = activeRouteStops.findIndex((place) => place.id === placeId);
  const activeWalkStop = walking
    ? activeRouteStops[Math.max(0, walkIndex)] ?? activeRouteStops[0]
    : null;
  const nextStop = walking ? activeRouteStops[walkIndex + 1] : undefined;
  const nextLeg = activeTrailPlan?.legs[walkIndex];
  const navigationStop = nextStop ?? activeWalkStop;
  useEffect(() => {
    if (ledger.current) ledger.current.scrollTop = 0;
  }, [mode, walking, walkIndex, activeRouteId]);

  const walkProgress =
    walking && activeRouteStops.length > 1
      ? Math.max(0, walkIndex) / (activeRouteStops.length - 1)
      : 0;

  const markers: MapMarker[] = useMemo(
    () =>
      mappedPlaces.map((place) => {
        if (walking && !isHistory) {
          const idx = activeRouteStops.findIndex((sStop) => sStop.id === place.id);
          const status =
            idx === walkIndex
              ? "current"
              : idx < walkIndex
                ? "passed"
                : "upcoming";
          return {
            id: place.id,
            label: place[locale],
            city: placeCity(place, locale),
            kind: place.kind,
            lon: place.coords[0],
            lat: place.coords[1],
            status,
            stepNumber: idx >= 0 ? idx + 1 : undefined,
          };
        }

        const debut = placeFirstYear.get(place.id) ?? 1917;
        const status =
          place.id === markedId
            ? "active"
            : isHistory && debut > displayYear
              ? "future"
              : "unlocked";

        return {
          id: place.id,
          label: place[locale],
          city: placeCity(place, locale),
          kind: place.kind,
          lon: place.coords[0],
          lat: place.coords[1],
          status,
        };
      }),
    [mappedPlaces, walking, isHistory, activeRouteStops, walkIndex, locale, markedId, displayYear, placeFirstYear],
  );

  const constellationArcs: MapArc[] = useMemo(() => {
    if (!isHistory || !showArcs) return [];
    const unlocked = mappedTimeline.filter((e) => e.year <= displayYear);
    const hops: { id: string; from: [number, number]; to: [number, number]; active: boolean }[] = [];
    for (let i = 1; i < unlocked.length; i++) {
      const fromPlace = placeById.get(unlocked[i - 1].place!);
      const toPlace = placeById.get(unlocked[i].place!);
      if (!fromPlace || !toPlace || fromPlace.id === toPlace.id) continue;
      hops.push({
        id: `${unlocked[i - 1].id}-${unlocked[i].id}`,
        from: fromPlace.coords,
        to: toPlace.coords,
        active: unlocked[i].id === activeId,
      });
    }
    const recent = hops.slice(-14);
    if (recent.length > 0 && !recent.some((h) => h.active)) {
      recent[recent.length - 1].active = true;
    }
    return recent;
  }, [isHistory, showArcs, displayYear, activeId, mappedTimeline]);

  // Universal Search: Stories + Master Creators + 2,310 Works + 63 Places
  const q = normalize(query);
  const foundTrails = useMemo(() => {
    if (q.length < 2) return [];
    return cityTrails.flatMap(trail => {
      const work = trail.works.find(id => lookupText(Object.values(trailTitles[id]), q));
      const matches = lookupText([
        trail.zh, trail.ja, trail.en, ...Object.values(trail.city),
        ...trail.visits.flatMap(visit => Object.values(visit.name)),
      ], q);
      return matches || work ? [{ trail, work }] : [];
    });
  }, [q]);

  const foundStories = useMemo(() => {
    if (!q) return [];
    return STORY_CHRONICLES.filter((st) =>
      lookupText([st.zh, st.ja, st.en, st.kickerZh, st.kickerJa, st.kickerEn, st.span], q),
    );
  }, [q]);

  const foundCreators = useMemo(() => {
    if (!q) return [];
    return CREATOR_CHRONICLES.filter((c) =>
      lookupText([c.zh, c.ja, c.en, c.roleZh, c.roleJa, c.roleEn, ...c.keywords], q),
    );
  }, [q]);

  const { foundWorks, foundWorksTotal } = useMemo(() => {
    if (!q) return { foundWorks: [] as ChronicleWork[], foundWorksTotal: 0 };
    const scored: { work: ChronicleWork; rank: number }[] = [];
    const seen = new Set<string>();
    for (const work of works) {
      const rank = scoreWorkSearchMatch(work, q);
      if (rank > 0) {
        scored.push({ work, rank });
        seen.add(work.id);
      }
    }
    if (scored.length < 24 && q.length >= 2) {
      for (const ev of timeline) {
        if (!seen.has(ev.work) && lookupText([String(ev.year), ev.zh, ev.ja, ev.en], q)) {
          const w = workById.get(ev.work);
          if (w) {
            scored.push({ work: w, rank: 20 + (w.score ?? 0) * 4 });
            seen.add(ev.work);
            if (scored.length >= 40) break;
          }
        }
      }
    }
    scored.sort(
      (a, b) =>
        b.rank - a.rank ||
        (b.work.bgmVotes ?? 0) - (a.work.bgmVotes ?? 0) ||
        (b.work.score ?? 0) - (a.work.score ?? 0),
    );
    return {
      foundWorks: scored.slice(0, 24).map((x) => x.work),
      foundWorksTotal: scored.length,
    };
  }, [q, works, timeline, workById]);

  const foundPlaces = useMemo(() => {
    if (!q) return [];
    return places
      .filter((place) =>
        lookupText(
          [
            place.zh,
            place.ja,
            place.en,
            place.cityZh,
            place.cityJa,
            place.cityEn,
            place.regionZh,
            place.regionJa,
            place.regionEn,
            place.detailZh,
            place.detailJa,
            place.detailEn,
            place.sceneNoteZh,
            place.sceneNoteJa,
            place.productionNoteZh,
            place.productionNoteJa,
            place.historyNoteZh,
            ...place.spotsZh,
            ...place.spotsJa,
            ...place.spotsEn,
          ],
          q,
        ),
      )
      .slice(0, 14);
  }, [q]);

  const onThisDay = useMemo(
    () => getOnThisDayWorks(works, timeline, new Date(), 8),
    [works, timeline],
  );

  const catalogFilterState = useMemo<CatalogFilterState>(
    () => ({
      query: catalogQuery,
      format: catalogFormat,
      genre: catalogGenre,
      season: catalogSeason,
      sourceMat: catalogSourceMat,
      decade: catalogDecade,
      preset: catalogPreset,
      sort: catalogSort,
    }),
    [
      catalogQuery,
      catalogFormat,
      catalogGenre,
      catalogSeason,
      catalogSourceMat,
      catalogDecade,
      catalogPreset,
      catalogSort,
    ],
  );

  const updateCatalogFilters = useCallback((patch: Partial<CatalogFilterState>) => {
    if (patch.query !== undefined) setCatalogQuery(patch.query);
    if (patch.format !== undefined) setCatalogFormat(patch.format);
    if (patch.genre !== undefined) setCatalogGenre(patch.genre);
    if (patch.season !== undefined) setCatalogSeason(patch.season);
    if (patch.sourceMat !== undefined) setCatalogSourceMat(patch.sourceMat);
    if (patch.decade !== undefined) setCatalogDecade(patch.decade);
    if (patch.preset !== undefined) setCatalogPreset(patch.preset);
    if (patch.sort !== undefined) setCatalogSort(patch.sort);
    setCatalogLimit(80);
  }, []);

  const resetCatalogFilters = useCallback(() => {
    setCatalogGenre("");
    setCatalogSeason("");
    setCatalogSourceMat("");
    setCatalogDecade(null);
    setCatalogPreset("all");
    setCatalogSort("year");
    setCatalogLimit(80);
  }, []);

  const catalogItems = useMemo(
    () =>
      filterAndSortCatalogWorks(
        works,
        earliestYear,
        catalogFilterState,
        passport.works,
        scoreWorkSearchMatch,
        normalize,
      ),
    [works, earliestYear, catalogFilterState, passport.works],
  );

  const currentWork = record?.kind === "work" ? workById.get(record.id) : undefined;
  const currentPlace = record?.kind === "place" ? placeById.get(record.id) : undefined;

  const currentWorkPlaces = useMemo(() => {
    if (!currentWork) return [];
    const kindOrder: Record<PlaceKind, number> = { stage: 0, creation: 1, culture: 2 };
    return places
      .filter((p) => p.workIds.includes(currentWork.id))
      .sort(
        (a, b) =>
          kindOrder[a.kind] - kindOrder[b.kind] ||
          precisionRank[b.precision] - precisionRank[a.precision],
      );
  }, [currentWork]);

  const currentWorkRoutes = useMemo(() => {
    if (!currentWorkPlaces.length) return [];
    const ids = new Set(currentWorkPlaces.map((p) => p.id));
    return pilgrimageRoutes
      .map((route) => {
        const matchedCount = route.stops.filter((sid) => ids.has(sid)).length;
        return matchedCount > 0 ? { route, matchedCount } : null;
      })
      .filter((x): x is { route: PilgrimageRoute; matchedCount: number } => Boolean(x))
      .sort((a, b) => b.matchedCount - a.matchedCount);
  }, [currentWorkPlaces]);

  const placeGenealogyByEra = useMemo(() => {
    if (!currentPlace) return [];
    const groups = new Map<string, { era: (typeof ANIME_ERAS)[number]; items: ChronicleWork[] }>();
    const linked = currentPlace.workIds
      .map((id) => workById.get(id))
      .filter((w): w is ChronicleWork => Boolean(w))
      .sort((a, b) => (earliestYear.get(a.id) ?? 0) - (earliestYear.get(b.id) ?? 0));
    for (const w of linked) {
      const y = earliestYear.get(w.id) ?? 2000;
      const e = getAnimeEra(y);
      if (!groups.has(e.id)) groups.set(e.id, { era: e, items: [] });
      groups.get(e.id)!.items.push(w);
    }
    return [...groups.values()];
  }, [currentPlace, workById, earliestYear]);

  const currentPlaceRoutes = useMemo(() => {
    if (!currentPlace) return [];
    const results: { route: PilgrimageRoute; stopIndex: number; optionalId?: string }[] = [];
    for (const trail of cityTrails) {
      const coreIdx = trail.stops.indexOf(currentPlace.id);
      if (coreIdx >= 0) {
        results.push({ route: trail, stopIndex: coreIdx });
      } else {
        const optVisit = trail.visits.find(
          (v) => v.id === currentPlace.id && v.priority === "optional",
        );
        if (optVisit) {
          const withOpt = computeTrailPlan(trail, new Set([optVisit.id])).visits;
          const idx = withOpt.findIndex((v) => v.id === optVisit.id);
          results.push({ route: trail, stopIndex: Math.max(0, idx), optionalId: optVisit.id });
        }
      }
    }
    for (const route of pilgrimageRoutes) {
      const stopIndex = route.stops.indexOf(currentPlace.id);
      if (stopIndex >= 0) results.push({ route, stopIndex });
    }
    return results;
  }, [currentPlace]);

  const nearbyPlaces = useMemo(() => {
    if (!currentPlace) return [];
    return places
      .filter((other) => other.id !== currentPlace.id)
      .map((other) => ({
        place: other,
        km: haversineKm(currentPlace.coords, other.coords),
      }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 4);
  }, [currentPlace]);

  const from = period[0]?.year ?? 1917;
  const to = period[period.length - 1]?.year ?? 2026;
  const yearRange = Math.max(1, to - from);
  const activePct = ((displayYear - from) / yearRange) * 100;

  const yearHistogram = useMemo(() => {
    const counts = new Map<number, number>();
    for (const ev of period) {
      counts.set(ev.year, (counts.get(ev.year) ?? 0) + 1);
    }
    const maxCount = Math.max(1, ...counts.values());
    return [...counts.entries()].map(([year, count]) => ({
      year,
      count,
      height: Math.round(3 + (Math.log1p(count) / Math.log1p(maxCount)) * 9),
    }));
  }, [period]);

  const windowRadius = 40 + listExtra;
  const windowStart =
    displayedIndexEvents.length > 120
      ? Math.max(0, indexPosition - windowRadius)
      : 0;
  const windowEnd =
    displayedIndexEvents.length > 120
      ? Math.min(displayedIndexEvents.length, indexPosition + windowRadius + 1)
      : displayedIndexEvents.length;
  const visibleEvents = useMemo(
    () => displayedIndexEvents.slice(windowStart, windowEnd),
    [displayedIndexEvents, windowStart, windowEnd],
  );

  const timelineTicks = useMemo(() => {
    if (to - from <= 12) return [from, to];
    const step = to - from > 70 ? 20 : to - from > 30 ? 10 : 5;
    const list: number[] = [from];
    const firstRounded = Math.ceil((from + 4) / step) * step;
    for (let y = firstRounded; y <= to - 4; y += step) list.push(y);
    list.push(to);
    return list;
  }, [from, to]);

  const triggerFlightTo = useCallback(
    (coords: [number, number]) => {
      if (
        lastMappedCoords &&
        (lastMappedCoords[0] !== coords[0] || lastMappedCoords[1] !== coords[1])
      ) {
        setFlightCoords((prev) => ({
          from: lastMappedCoords,
          to: coords,
          key: (prev?.key ?? 0) + 1,
        }));
      }
      setLastMappedCoords(coords);
    },
    [lastMappedCoords],
  );

  const center = useCallback(
    (place: AnimePlace, zoom = place.precision === "site" ? 15.2 : 11, fitRoute = false) => {
      triggerFlightTo(place.coords);
      setFocus((previous) => ({
        lon: place.coords[0],
        lat: place.coords[1],
        zoom,
        fitRoute,
        key: (previous?.key ?? 0) + 1,
      }));
    },
    [triggerFlightTo],
  );

  const flyToCoords = useCallback(
    (coords: [number, number], zoom = 6.2) => {
      triggerFlightTo(coords);
      setFocus((previous) => ({
        lon: coords[0],
        lat: coords[1],
        zoom,
        key: (previous?.key ?? 0) + 1,
      }));
    },
    [triggerFlightTo],
  );

  const overview = useCallback(() => {
    setFocus((previous) => ({
      lon: 136.6,
      lat: 35.4,
      zoom: 4.12,
      key: (previous?.key ?? 0) + 1,
    }));
  }, []);

  const showRecord = useCallback((value: RecordView) => {
    setRecord(value);
    setPlaying(false);
    setQuery("");
    setSearchOpen(false);
  }, []);

  const chooseEvent = useCallback(
    (event: ChronicleEvent, shouldFocusPlace = false) => {
      setPlaceId(null);
      setEventId(event.id);
      setPlaying(false);
      const pt = event.place ? placeById.get(event.place) : null;
      if (pt) {
        triggerFlightTo(pt.coords);
        if (shouldFocusPlace) center(pt, 9.2);
      }
    },
    [center, triggerFlightTo],
  );

  const jumpYear = useCallback(
    (year: number) => {
      if (year === active.year) return active;
      const nearest = period.reduce(
        (best, event) =>
          Math.abs(event.year - year) < Math.abs(best.year - year) ? event : best,
        period[0],
      );
      if (nearest) chooseEvent(nearest);
      return nearest ?? active;
    },
    [active, period, chooseEvent],
  );

  // Open / navigate Landmark Story Chronicles (史诗专题 · 歴史特集)
  const openStory = useCallback(
    (id: string, chapterIndex = 0) => {
      const st = STORY_CHRONICLES.find((item) => item.id === id);
      if (!st) return;
      setQuizActive(false);
      setCreatorId(null);
      setMode("history");
      setWalking(false);
      setStoryId(id);
      setStoryChapterIdx(chapterIndex);
      setPanelHidden(true);
      setSearchOpen(false);
      setQuery("");
      setPlaying(false);
      const ch = st.chapters[chapterIndex] ?? st.chapters[0];
      if (ch) {
        flyToCoords(ch.coords, 6.2);
        const nearest = timeline.reduce(
          (best, ev) =>
            Math.abs(ev.year - ch.year) < Math.abs(best.year - ch.year) ? ev : best,
          timeline[0],
        );
        if (nearest) setEventId(nearest.id);
      }
    },
    [flyToCoords, timeline],
  );

  const selectStoryChapter = useCallback(
    (idx: number) => {
      if (!activeStory) return;
      const clamped = Math.max(0, Math.min(activeStory.chapters.length - 1, idx));
      setStoryChapterIdx(clamped);
      const ch = activeStory.chapters[clamped];
      if (ch) {
        flyToCoords(ch.coords, 6.6);
        const nearest = timeline.reduce(
          (best, ev) =>
            Math.abs(ev.year - ch.year) < Math.abs(best.year - ch.year) ? ev : best,
          timeline[0],
        );
        if (nearest) setEventId(nearest.id);
      }
    },
    [activeStory, flyToCoords, timeline],
  );

  // Open / navigate Master Creator Trajectory (点人溯作 · 巨匠の軌跡)
  const openCreator = useCallback(
    (id: string, stopIndex = 0) => {
      const c = CREATOR_CHRONICLES.find((item) => item.id === id);
      if (!c) return;
      setQuizActive(false);
      setStoryId(null);
      setMode("history");
      setWalking(false);
      setCreatorId(id);
      setCreatorStopIdx(stopIndex);
      setPanelHidden(true);
      setSearchOpen(false);
      setQuery("");
      setPlaying(false);
      const st = c.stops[stopIndex] ?? c.stops[0];
      if (st) {
        flyToCoords(st.coords, 6.3);
        const nearest = timeline.reduce(
          (best, ev) =>
            Math.abs(ev.year - st.year) < Math.abs(best.year - st.year) ? ev : best,
          timeline[0],
        );
        if (nearest) setEventId(nearest.id);
      }
    },
    [flyToCoords, timeline],
  );

  const selectCreatorStop = useCallback(
    (idx: number) => {
      if (!activeCreator) return;
      const clamped = Math.max(0, Math.min(activeCreator.stops.length - 1, idx));
      setCreatorStopIdx(clamped);
      const st = activeCreator.stops[clamped];
      if (st) {
        flyToCoords(st.coords, 6.8);
        const nearest = timeline.reduce(
          (best, ev) =>
            Math.abs(ev.year - st.year) < Math.abs(best.year - st.year) ? ev : best,
          timeline[0],
        );
        if (nearest) setEventId(nearest.id);
      }
    },
    [activeCreator, flyToCoords, timeline],
  );

  // Quiz handlers (舆图小试 · 地図クイズ)
  const startQuiz = useCallback(() => {
    setCreatorId(null);
    setStoryId(null);
    setWalking(false);
    setMode("history");
    setPlaying(false);
    setPanelHidden(true);
    setQuizActive(true);
    setQuizRound(0);
    setQuizGuess(null);
    setQuizRevealed(false);
    setQuizScore(0);
    setQuizLastKm(null);
    setQuizLastPts(0);
    setQuizDone(false);
    overview();
  }, [overview]);

  const confirmQuizGuess = useCallback(() => {
    if (!quizGuess || quizRevealed) return;
    const qItem = ANIME_QUIZ_DECK[quizRound];
    const km = Math.round(haversineKm(quizGuess, qItem.coords));
    const pts = scoreFromDistanceKm(km);
    setQuizLastKm(km);
    setQuizLastPts(pts);
    setQuizScore((sVal) => sVal + pts);
    setQuizRevealed(true);
    flyToCoords(qItem.coords, 5.4);
  }, [quizGuess, quizRevealed, quizRound, flyToCoords]);

  const nextQuizRound = useCallback(() => {
    if (quizRound >= ANIME_QUIZ_DECK.length - 1) {
      setQuizDone(true);
      overview();
    } else {
      setQuizRound((r) => r + 1);
      setQuizGuess(null);
      setQuizRevealed(false);
      setQuizLastKm(null);
      overview();
    }
  }, [quizRound, overview]);

  const applyStudioFilter = useCallback((studio: string) => {
    setMode("history");
    setCreatorId(null);
    setStoryId(null);
    setQuizActive(false);
    setPanelHidden(false);
    setStudioFilter((cur) => (cur === studio ? "" : studio));
    setDecade(null);
    setCrop(null);
    setHistoryCity("");
    setAiringOnly(false);
    setListExtra(0);
    setRecord(null);
    setPlaying(false);
    const match = timeline.find((e) => workById.get(e.work)?.studio === studio);
    if (match) setEventId(match.id);
    if (indexList.current) indexList.current.scrollTop = 0;
  }, [timeline, workById]);

  const cropYear = useCallback(
    (side: "start" | "end", target: number) => {
      const candidates = spanEvents.filter((event) =>
        side === "start" ? event.year < to : event.year > from,
      );
      if (!candidates.length) return;
      const year = candidates.reduce((a, b) =>
        Math.abs(b.year - target) < Math.abs(a.year - target) ? b : a,
      ).year;
      const range: [number, number] = side === "start" ? [year, to] : [from, year];
      setCrop(range);
      if (activeYear < range[0] || activeYear > range[1]) {
        const match = spanEvents.find((event) => event.year === year);
        if (match) chooseEvent(match);
      }
      setPlaying(false);
    },
    [spanEvents, to, from, activeYear, chooseEvent],
  );

  const changeMode = useCallback(
    (next: Mode) => {
      setCreatorId(null);
      setStoryId(null);
      setQuizActive(false);
      setPanelHidden(false);
      setSheet(next === "pilgrimage" ? "half" : "peek");
      if (next === mode && !walking) return;
      setMode(next);
      setPlaceId(null);
      setWalking(false);
      setWorkFilter("");
      setRegionFilter("");
      setCity("");
      setQuery("");
      setSearchOpen(false);
      setPlaying(false);
      if (indexList.current) indexList.current.scrollTop = 0;
      overview();
    },
    [mode, overview, walking],
  );

  const openEvent = useCallback(
    (event: ChronicleEvent) => {
      setMode("history");
      setCreatorId(null);
      setStoryId(null);
      setQuizActive(false);
      setPanelHidden(false);
      setCrop(null);
      setDecade(null);
      setHistoryCity("");
      setFormatFilter("");
      setStudioFilter("");
      setAiringOnly(false);
      setListExtra(0);
      chooseEvent(event);
      setRecord(null);
      setQuery("");
      setSearchOpen(false);
      const point = event.place && placeById.get(event.place);
      if (point) center(point, 9.2);
      else overview();
    },
    [chooseEvent, center, overview],
  );

  const openPlace = useCallback(
    (place: AnimePlace, openDrawer = true) => {
      if (place.kind === "stage") setShowStages(true);
      else if (place.kind === "culture") setShowCulture(true);
      else setShowCreation(true);
      if (!place.public) setPublicOnly(false);
      setPlaceId(place.id);
      center(place);
      if (openDrawer) showRecord({ kind: "place", id: place.id });
    },
    [center, showRecord],
  );

  const exploreStages = useCallback(
    (work: ChronicleWork) => {
      setMode("pilgrimage");
      setCreatorId(null);
      setStoryId(null);
      setQuizActive(false);
      setPanelHidden(false);
      setWalking(false);
      setRegionFilter("");
      setCity("");
      setPlaceKindFilter("all");
      setPublicOnly(false);
      setWorkFilter(work.id);
      setShowStages(true);
      setShowCreation(true);
      setShowCulture(true);
      setSheet("half");
      setRecord(null);
      if (indexList.current) indexList.current.scrollTop = 0;
      const point = places.find((place) => place.workIds.includes(work.id));
      if (point) {
        setPlaceId(point.id);
        center(point, 12);
      }
    },
    [center],
  );

  const startRoute = useCallback(
    (routeId: string, startIndex = 0, optionalStops: string[] = []) => {
      if (routeId === CUSTOM_TRIP_ROUTE_ID) {
        const ids = (sharedTripIds ?? passport.trip).filter((id) => placeById.has(id));
        const stops = ids.map((id) => placeById.get(id)!);
        if (!stops.length) return;
        const stats = computeTripStats(stops);
        setMode("pilgrimage");
        setCreatorId(null);
        setStoryId(null);
        setQuizActive(false);
        setPanelHidden(false);
        setRegionFilter("");
        setCity("");
        setWorkFilter("");
        setActiveOptionalStops([]);
        setActiveRouteId(CUSTOM_TRIP_ROUTE_ID);
        setWalking(true);
        setShowStages(true);
        setShowCreation(true);
        setShowCulture(true);
        setSheet("peek");
        setRecord(null);
        setPassportOpen(false);
        setPlaying(false);
        if (indexList.current) indexList.current.scrollTop = 0;
        setPlaceId(stops[0].id);
        center(stops[0], stats.isIntercity ? 7.6 : 13.4);
        return;
      }
      setSharedTripIds(null);
      setSharedTripName(undefined);
      const resolvedTrail = resolveTrail(routeId);
      const target = resolvedTrail ?? routesById.get(routeId) ?? pilgrimageRoutes[0];
      const stops = resolvedTrail
        ? trailStops(resolvedTrail, new Set(optionalStops))
        : target.stops.flatMap((id) => placeById.get(id) ?? []);
      if (!stops.length) return;
      setMode("pilgrimage");
      setCreatorId(null);
      setStoryId(null);
      setQuizActive(false);
      setPanelHidden(false);
      setRegionFilter("");
      setCity("");
      setWorkFilter("");
      setActiveOptionalStops(resolvedTrail ? optionalStops : []);
      setActiveRouteId(target.id);
      setWalking(true);
      setShowStages(true);
      setShowCreation(true);
      setShowCulture(true);
      setSheet("peek");
      setRecord(null);
      setPlaying(false);
      if (indexList.current) indexList.current.scrollTop = 0;
      const start = stops[startIndex] ?? stops[0];
      setPlaceId(start.id);
      center(
        start,
        target.useUjiPath || (resolvedTrail && resolvedTrail.transportMode !== "drive_walk")
          ? 15.2
          : resolvedTrail?.transportMode === "drive_walk"
            ? 12.2
            : target.isIntercity
              ? 8.2
              : 13.4,
        startIndex === 0 && Boolean(resolvedTrail),
      );
    },
    [center, passport.trip, sharedTripIds],
  );

  const startWalk = useCallback(() => {
    startRoute("uji");
  }, [startRoute]);

  const selectStop = useCallback(
    (index: number) => {
      const place = activeRouteStops[index];
      if (!place) return;
      setPlaceId(place.id);
      center(
        place,
        activeRoute.useUjiPath || activeTrail
          ? 15.4
          : activeRoute.isIntercity
            ? 10.6
            : 14.2,
      );
    },
    [activeRouteStops, activeRoute.useUjiPath, activeRoute.isIntercity, activeTrail, center],
  );

  const selectRegion = useCallback(
    (value: string) => {
      setRegionFilter(value);
      setCity("");
      setWorkFilter("");
      setWalking(false);
      setPlaceId(null);
      if (indexList.current) indexList.current.scrollTop = 0;
      if (!value) {
        overview();
        return;
      }
      const matches = pilgrimagePool.filter((place) => placeMajorRegionKey(place) === value);
      if (matches.length) {
        const avgLon = matches.reduce((sum, p) => sum + p.coords[0], 0) / matches.length;
        const avgLat = matches.reduce((sum, p) => sum + p.coords[1], 0) / matches.length;
        flyToCoords([avgLon, avgLat], value === "Okinawa" || value === "Hokkaido" ? 6.2 : 7.0);
      }
    },
    [pilgrimagePool, flyToCoords, overview],
  );

  const selectCity = useCallback(
    (value: string) => {
      setCity(value);
      setWorkFilter("");
      setWalking(false);
      setPlaceId(null);
      if (indexList.current) indexList.current.scrollTop = 0;
      const match = pilgrimagePool.find((place) => place.cityEn === value);
      if (match) center(match, 11);
      else if (regionFilter) {
        const matches = pilgrimagePool.filter((place) => placeMajorRegionKey(place) === regionFilter);
        if (matches.length) {
          const avgLon = matches.reduce((sum, p) => sum + p.coords[0], 0) / matches.length;
          const avgLat = matches.reduce((sum, p) => sum + p.coords[1], 0) / matches.length;
          flyToCoords([avgLon, avgLat], 7.0);
        } else overview();
      } else overview();
    },
    [pilgrimagePool, regionFilter, center, flyToCoords, overview],
  );

  const copyPlaceCoords = useCallback((place: AnimePlace) => {
    const text = `${place.coords[1].toFixed(5)}, ${place.coords[0].toFixed(5)}`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedPlaceId(place.id);
    window.setTimeout(() => {
      setCopiedPlaceId((cur) => (cur === place.id ? null : cur));
    }, 1800);
  }, []);

  const currentUrlState = useMemo<ParsedAtlasUrl>(() => {
    if (passportOpen) {
      return { passport: passportTab };
    }
    if (record?.kind === "catalog") {
      return { catalog: true };
    }
    if (record?.kind === "work") {
      return { work: record.id, ...(isHistory ? {} : { mode: "pilgrimage" }) };
    }
    if (record?.kind === "place") {
      return { mode: "pilgrimage", place: record.id };
    }
    if (storyId) {
      return { story: storyId, ...(storyChapterIdx > 0 ? { ch: storyChapterIdx } : {}) };
    }
    if (creatorId) {
      return { creator: creatorId, ...(creatorStopIdx > 0 ? { stop: creatorStopIdx } : {}) };
    }
    if (!isHistory && walking) {
      if (activeRouteId === CUSTOM_TRIP_ROUTE_ID) {
        const ids = (sharedTripIds ?? passport.trip).filter((id) => placeById.has(id));
        if (ids.length > 0) {
          return {
            mode: "pilgrimage",
            trip: ids,
            tripName: sharedTripIds ? sharedTripName : passport.tripName,
          };
        }
      }
      return {
        mode: "pilgrimage",
        route: activeRouteId,
        ...(placeId ? { place: placeId } : {}),
      };
    }
    if (!isHistory) {
      return {
        mode: "pilgrimage",
        ...(placeId ? { place: placeId } : {}),
      };
    }
    if (active.id !== firstEvent.id) {
      return { mode: "history", event: active.id, year: active.year };
    }
    return {};
  }, [
    passportOpen,
    passportTab,
    record,
    isHistory,
    storyId,
    storyChapterIdx,
    creatorId,
    creatorStopIdx,
    walking,
    activeRouteId,
    sharedTripIds,
    sharedTripName,
    passport.trip,
    passport.tripName,
    placeId,
    active.id,
    active.year,
  ]);

  const copyShareUrl = useCallback(
    (override?: ParsedAtlasUrl, key?: string) => {
      if (typeof window === "undefined") return;
      const url = buildAtlasShareUrl(
        window.location.href,
        override ?? currentUrlState,
        locale,
      );
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      if (key) {
        setRecordLinkCopied(key);
        window.setTimeout(() => {
          setRecordLinkCopied((cur) => (cur === key ? null : cur));
        }, 1800);
      } else {
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 1800);
      }
    },
    [currentUrlState, locale],
  );

  // Hydrate initial deep-link state from URL query params once on mount
  useEffect(() => {
    if (typeof window === "undefined" || urlHydratedRef.current) return;
    const parsed = parseAtlasUrl(window.location.search);
    const hasParams = Object.keys(parsed).length > 0;
    if (!hasParams) {
      urlHydratedRef.current = true;
      return;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      urlHydratedRef.current = true;
      if (parsed.passport) {
        setPassportTab(parsed.passport);
        setPassportOpen(true);
        return;
      }
      if (parsed.catalog) {
        setRecord({ kind: "catalog", id: "all" });
        return;
      }
      if (parsed.story && STORY_CHRONICLES.some((st) => st.id === parsed.story)) {
        const st = STORY_CHRONICLES.find((item) => item.id === parsed.story)!;
        const ch = Math.max(0, Math.min(st.chapters.length - 1, parsed.ch ?? 0));
        setStoryId(st.id);
        setStoryChapterIdx(ch);
        setPanelHidden(true);
        const chapter = st.chapters[ch];
        if (chapter) {
          setFocus({ lon: chapter.coords[0], lat: chapter.coords[1], zoom: 6.4, key: 1 });
        }
        return;
      }
      if (parsed.creator && CREATOR_CHRONICLES.some((c) => c.id === parsed.creator)) {
        const cr = CREATOR_CHRONICLES.find((item) => item.id === parsed.creator)!;
        const stIdx = Math.max(0, Math.min(cr.stops.length - 1, parsed.stop ?? 0));
        setCreatorId(cr.id);
        setCreatorStopIdx(stIdx);
        setPanelHidden(true);
        const st = cr.stops[stIdx];
        if (st) {
          setFocus({ lon: st.coords[0], lat: st.coords[1], zoom: 6.4, key: 1 });
        }
        return;
      }
      if (parsed.trip && parsed.trip.length > 0) {
        const validIds = parsed.trip.filter((id) => placeById.has(id));
        if (validIds.length > 0) {
          const firstStop = placeById.get(validIds[0])!;
          setSharedTripIds(validIds);
          setSharedTripName(parsed.tripName);
          setMode("pilgrimage");
          setActiveRouteId(CUSTOM_TRIP_ROUTE_ID);
          setWalking(true);
          setPlaceId(firstStop.id);
          setFocus({ lon: firstStop.coords[0], lat: firstStop.coords[1], zoom: 9.2, key: 1 });
          return;
        }
      }
      if (parsed.route) {
        const target = routesById.get(parsed.route) ?? resolveTrail(parsed.route);
        if (target) {
          const stopId =
            parsed.place && target.stops.includes(parsed.place)
              ? parsed.place
              : target.stops[0];
          const stopPlace = stopId ? placeById.get(stopId) : undefined;
          setMode("pilgrimage");
          setActiveRouteId(target.id);
          setWalking(true);
          if (stopPlace) {
            setPlaceId(stopPlace.id);
            setFocus({
              lon: stopPlace.coords[0],
              lat: stopPlace.coords[1],
              fitRoute: stopId === target.stops[0] && trailById.has(target.id),
              zoom: target.useUjiPath || trailById.has(target.id) ? 15.2 : target.isIntercity ? 8.2 : 13.4,
              key: 1,
            });
          }
          return;
        }
      }
      if (parsed.place) {
        const pl = placeById.get(parsed.place);
        if (pl) {
          setMode("pilgrimage");
          setPlaceId(pl.id);
          setFocus({
            lon: pl.coords[0],
            lat: pl.coords[1],
            zoom: pl.precision === "site" ? 15.2 : 11,
            key: 1,
          });
          setRecord({ kind: "place", id: pl.id });
          return;
        }
      }
      if (parsed.work) {
        if (parsed.mode === "pilgrimage") setMode("pilgrimage");
        if (baseWorkById.has(parsed.work)) {
          const matchedEvent = baseTimeline.find((ev) => ev.work === parsed.work);
          if (matchedEvent) setEventId(matchedEvent.id);
          setRecord({ kind: "work", id: parsed.work });
        } else {
          pendingUrlWorkRef.current = parsed.work;
        }
        return;
      }
      if (parsed.mode === "pilgrimage") {
        setMode("pilgrimage");
        return;
      }
      if (parsed.event) {
        const ev = baseTimeline.find((item) => item.id === parsed.event);
        if (ev) {
          setEventId(ev.id);
          return;
        }
      }
      if (parsed.year) {
        const nearest = baseTimeline.reduce(
          (best, ev) =>
            Math.abs(ev.year - parsed.year!) < Math.abs(best.year - parsed.year!) ? ev : best,
          baseTimeline[0],
        );
        if (nearest) setEventId(nearest.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync URL query params cleanly (debounced to avoid Safari replaceState throttling during scrubbing/autoplay)
  useEffect(() => {
    if (!urlHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      syncAtlasUrl(currentUrlState);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [currentUrlState]);

  // Autoplay loop (supports Chronicle timeline, Story Chronicles, and Master Creator Trajectories)
  useEffect(() => {
    if (!playing || quizActive) return;
    if (activeStory) {
      const timer = window.setTimeout(() => {
        if (storyChapterIdx < activeStory.chapters.length - 1) {
          selectStoryChapter(storyChapterIdx + 1);
        } else {
          setPlaying(false);
        }
      }, 3400 / speed);
      return () => window.clearTimeout(timer);
    }
    if (activeCreator) {
      const timer = window.setTimeout(() => {
        if (creatorStopIdx < activeCreator.stops.length - 1) {
          selectCreatorStop(creatorStopIdx + 1);
        } else {
          setPlaying(false);
        }
      }, 3000 / speed);
      return () => window.clearTimeout(timer);
    }
    if (!isHistory) return;
    const timer = window.setTimeout(() => {
      if (position < period.length - 1) {
        const nextEv = period[position + 1];
        setEventId(nextEv.id);
        const pt = nextEv.place ? placeById.get(nextEv.place) : null;
        if (pt) triggerFlightTo(pt.coords);
      } else {
        setPlaying(false);
      }
    }, 2400 / speed);
    return () => window.clearTimeout(timer);
  }, [
    playing,
    quizActive,
    activeStory,
    storyChapterIdx,
    selectStoryChapter,
    activeCreator,
    creatorStopIdx,
    selectCreatorStop,
    isHistory,
    position,
    period,
    speed,
    triggerFlightTo,
  ]);

  useEffect(() => {
    if (!narrating || !isHistory || record || !("speechSynthesis" in window)) return;
    const body = activeStoryChapter
      ? t(activeStoryChapter.narrativeZh, activeStoryChapter.narrativeJa, activeStoryChapter.narrativeEn)
      : activeCreatorStop
        ? t(activeCreatorStop.noteZh, activeCreatorStop.noteJa, activeCreatorStop.noteEn)
        : pickEventText(active.zh, active.ja, active.en, locale);
    const title = activeStoryChapter
      ? t(activeStoryChapter.titleZh, activeStoryChapter.titleJa, activeStoryChapter.titleEn)
      : activeCreatorStop
        ? t(activeCreatorStop.workZh, activeCreatorStop.workJa, activeCreatorStop.workEn)
        : activeWork[locale];
    const speech = new SpeechSynthesisUtterance(`${displayYear}. ${title}. ${body}`);
    speech.lang = locale === "zh" ? "zh-CN" : locale === "ja" ? "ja-JP" : "en-US";
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [
    narrating,
    isHistory,
    record,
    displayYear,
    activeStoryChapter,
    activeCreatorStop,
    active,
    activeWork,
    locale,
    t,
  ]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (record && !element.open) element.showModal();
    if (!record && element.open) element.close();
  }, [record]);

  const openPhotoLightbox = useCallback(
    (photos: PlacePhoto[], index: number, place: AnimePlace) => {
      if (!photos.length) return;
      setPhotoLightbox({ photos, index: Math.max(0, Math.min(index, photos.length - 1)), place });
    },
    [],
  );

  const stepPhotoLightbox = useCallback((delta: number) => {
    setPhotoLightbox((cur) => {
      if (!cur || cur.photos.length <= 1) return cur;
      return {
        ...cur,
        index: (cur.index + delta + cur.photos.length) % cur.photos.length,
      };
    });
  }, []);

  useEffect(() => {
    const el = lightboxDialog.current;
    if (!el) return;
    if (lightboxWork && !el.open) el.showModal();
    if (!lightboxWork && el.open) el.close();
  }, [lightboxWork]);

  useEffect(() => {
    const el = photoLightboxDialog.current;
    if (!el) return;
    if (photoLightbox && !el.open) el.showModal();
    if (!photoLightbox && el.open) el.close();
  }, [photoLightbox]);

  useEffect(() => {
    if (!photoLightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPhotoLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepPhotoLightbox(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [photoLightbox, stepPhotoLightbox]);

  useEffect(() => {
    const list = indexList.current;
    const row = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (list && row) {
      const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (offset < 0 || offset + row.offsetHeight > list.clientHeight) {
        list.scrollTop += offset - 12;
      }
    }
  }, [eventId, placeId, mode, walking, decade, formatFilter, studioFilter, airingOnly]);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (searchBox.current && !searchBox.current.contains(target)) setSearchOpen(false);
      if (discoverMenu.current?.open && !discoverMenu.current.contains(target)) {
        discoverMenu.current.open = false;
      }
      if (layersMenu.current?.open && !layersMenu.current.contains(target)) {
        layersMenu.current.open = false;
      }
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (record || passportOpen || guide || photoLightbox) return;
      if (discoverMenu.current?.open) {
        if (e.key === "Escape") {
          discoverMenu.current.open = false;
          discoverMenu.current.querySelector("summary")?.focus();
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.current?.focus();
        setSearchOpen(true);
        return;
      }
      if (e.key === "/" && !isEditable) {
        e.preventDefault();
        searchInput.current?.focus();
        setSearchOpen(true);
        return;
      }
      if (e.key === "Escape") {
        if (quizActive) {
          setQuizActive(false);
          setPanelHidden(false);
        } else if (storyId) {
          setStoryId(null);
          setPanelHidden(false);
        } else if (creatorId) {
          setCreatorId(null);
          setPanelHidden(false);
        }
        return;
      }
      if (isEditable) return;

      if (e.key === "Enter" && quizActive && quizGuess && !quizRevealed) {
        e.preventDefault();
        confirmQuizGuess();
        return;
      }

      if (e.code === "Space" && (isHistory || activeCreator || activeStory) && !quizActive) {
        e.preventDefault();
        if (!activeCreator && !activeStory && !playing && position === period.length - 1) {
          setEventId(period[0].id);
        }
        setPlaying((cur) => !cur);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (activeStory) selectStoryChapter(storyChapterIdx + 1);
        else if (activeCreator) selectCreatorStop(creatorStopIdx + 1);
        else if (isHistory) {
          if (e.shiftKey) jumpYear(Math.min(to, active.year + 10));
          else if (position < period.length - 1) chooseEvent(period[position + 1]);
        } else if (walking && walkIndex < activeRouteStops.length - 1) {
          selectStop(walkIndex + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (activeStory) selectStoryChapter(storyChapterIdx - 1);
        else if (activeCreator) selectCreatorStop(creatorStopIdx - 1);
        else if (isHistory) {
          if (e.shiftKey) jumpYear(Math.max(from, active.year - 10));
          else if (position > 0) chooseEvent(period[position - 1]);
        } else if (walking && walkIndex > 0) {
          selectStop(walkIndex - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    record,
    passportOpen,
    guide,
    photoLightbox,
    quizActive,
    quizGuess,
    quizRevealed,
    confirmQuizGuess,
    storyId,
    activeStory,
    storyChapterIdx,
    selectStoryChapter,
    creatorId,
    activeCreator,
    creatorStopIdx,
    selectCreatorStop,
    isHistory,
    period,
    playing,
    position,
    to,
    from,
    active.year,
    walking,
    walkIndex,
    activeRouteStops.length,
    jumpYear,
    chooseEvent,
    selectStop,
  ]);

  const mapCallout: MapCallout | null = useMemo(() => {
    if (isHistory) {
      const studioText = localizeStudio(activeWork.studio, locale);
      const studioBit = studioText ? ` · ${studioText}` : "";
      const activeRel = activeEventPlace
        ? getPlaceRelationForWork(activeEventPlace, active.work)
        : undefined;
      const eventPlaceKindLabel = activeEventPlace
        ? activeRel
          ? RELATION_LABELS[activeRel.relation][locale]
          : PLACE_KIND_LABELS[activeEventPlace.kind][locale]
        : undefined;
      return {
        id: active.id,
        yearLabel: `${active.date ?? active.year} · ${imperialYear}`,
        badge: activeEventPlace
          ? `${eventPlaceKindLabel} · ${placeCity(activeEventPlace, locale)}`
          : activeWork.dbScore
            ? `${t("豆瓣", "Douban", "Douban")} ${activeWork.dbScore.toFixed(1)}`
            : activeWork.score
              ? `★ ${activeWork.score.toFixed(1)}`
              : undefined,
        title: `${activeWork[locale]}${studioBit}`,
        text: pickEventText(active.zh, active.ja, active.en, locale),
        actionLabel: t("查看详情", "詳細を見る", "View details"),
      };
    }
    if (walking && activeWalkStop) {
      const stopMeta = UJI_STOP_META[activeWalkStop.id];
      const stopHighlight = activeRoute.stopNotes?.[activeWalkStop.id]?.[locale];
      return {
        id: `walk-${activeRoute.id}-${activeWalkStop.id}`,
        yearLabel: `${t("第", "第", "Stop ")}${Math.max(1, walkIndex + 1)} / ${activeRouteStops.length}${t(" 站", "地点", "")}`,
        badge: stopMeta
          ? locale === "zh"
            ? stopMeta.kmZh
            : stopMeta.km
          : `${ROUTE_CATEGORY_LABELS[activeRoute.category][locale]} · ${placeCity(activeWalkStop, locale)}`,
        title: activeWalkStop[locale],
        text: stopHighlight ?? placeDetail(activeWalkStop, locale),
        actionLabel: t("地点详情", "スポット詳細", "Place details"),
      };
    }
    return null;
  }, [
    isHistory,
    active,
    imperialYear,
    activeEventPlace,
    activeWork,
    locale,
    t,
    walking,
    activeRoute,
    activeWalkStop,
    walkIndex,
    activeRouteStops.length,
  ]);

  const handleCalloutAction = () => {
    if (isHistory) showRecord({ kind: "work", id: active.work });
    else if (activeWalkStop) showRecord({ kind: "place", id: activeWalkStop.id });
  };

  const activeRuntime = formatRuntimeSpec(activeWork, locale);
  const activeFormatText = activeWork.format
    ? FORMAT_LABELS[activeWork.format]?.[locale] ?? activeWork.format
    : "";
  const activeSeasonText = activeWork.season
    ? SEASON_LABELS[activeWork.season]?.[locale] ?? ""
    : "";
  const activeBroadcastSpan = formatBroadcastSpan(
    activeWork.premiere,
    activeWork.endDate,
    activeWork.status,
    locale,
  );
  const currentQuizItem = ANIME_QUIZ_DECK[quizRound];
  const currentWorkTrail = currentWork && trailForWork(currentWork.id);
  const openGuide = (selection?: GuideSelection) => {
    setPlaying(false);
    setSearchOpen(false);
    setGuide(selection ?? {
      trail: activeTrail ?? cityTrails[0],
      stop: activeTrail ? Math.max(walkIndex, 0) : 0,
      work: activeTrail ? guideWork : undefined,
      optionalStops: activeTrail ? activeOptionalStops : [],
    });
  };

  const anyOverlayOpen = Boolean(creatorId || storyId || quizActive);

  return (
    <article
      className={s.atlas}
      lang={locale === "zh" ? "zh-CN" : locale === "ja" ? "ja" : "en"}
    >
      <header className={s.mast}>
        <div className={s.brand}>
          <span className={s.brandSeal} aria-hidden="true">
            {activeStory
              ? getStorySeal(activeStory, locale)
              : isHistory
                ? getEraSeal(activeEra, locale)
                : t("巡", "巡", "MAP")}
          </span>
          <h1 aria-label={t("日本动漫编年史", "日本アニメ編年史地図", "Anime & Manga Atlas")}>
            {t("动漫志", "アニメ誌", "Anime Atlas")}
          </h1>
          <span className={s.subtitle}>
            {isHistory
              ? `1917→2026 · ${works.length} ${t("部", "作品", "titles")}`
              : `${places.length} ${t("处地标", "聖地", "sites")}`}
          </span>
        </div>

        <div className={s.tools}>
          <nav className={s.modeSwitch} aria-label={t("主导航", "ナビゲーション", "Main navigation")}>
            <details ref={discoverMenu} className={s.discover} data-active={anyOverlayOpen}>
              <summary className={s.modeBtn}>
                <Compass size={15} />
                <span>{t("发现", "見つける", "Discover")}</span>
                <ChevronDown size={12} />
              </summary>
              <div className={s.discoverMenu}>
                <button type="button" className={s.planCta} onClick={() => {
                  if (discoverMenu.current) discoverMenu.current.open = false;
                  openGuide();
                }}>
                  <Footprints size={20} />
                  <span>
                    <strong>{t("按作品安排行程", "作品別巡礼プラン", "Plan a pilgrimage")}</strong>
                    <small>{t("步行 · 公共交通 · 自驾 · 可选扩展", "徒歩・公共交通・車・任意拡張", "Walk · Transit · Drive · Optional stops")}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className={s.toolBtn}
                  aria-pressed={Boolean(storyId)}
                  title={t(
                    "日本动漫史六大专题",
                    "日本アニメ史の6大特集",
                    "Six landmark anime chronicles",
                  )}
                  onClick={() => {
                    if (discoverMenu.current) discoverMenu.current.open = false;
                    if (storyId) {
                      setStoryId(null);
                      setPanelHidden(false);
                    } else {
                      openStory("1995-new-wave", 0);
                    }
                  }}
                >
                  <Flame size={13} />
                  <span>{t("史诗专题", "歴史特集", "Epics")}</span>
                </button>

                <button
                  type="button"
                  className={s.toolBtn}
                  aria-pressed={Boolean(creatorId)}
                  title={t(
                    "10 位动画大师创作行迹",
                    "10人の巨匠の創作軌跡",
                    "Ten master creator journeys",
                  )}
                  onClick={() => {
                    if (discoverMenu.current) discoverMenu.current.open = false;
                    if (creatorId) {
                      setCreatorId(null);
                      setPanelHidden(false);
                    } else {
                      openCreator("miyazaki", 0);
                    }
                  }}
                >
                  <Route size={13} />
                  <span>{t("大师行迹", "巨匠軌跡", "Masters")}</span>
                </button>

                <button
                  type="button"
                  className={s.toolBtn}
                  aria-pressed={quizActive}
                  title={t(
                    "动漫圣地地图测验",
                    "日本アニメ聖地クイズ",
                    "Anime geography quiz",
                  )}
                  onClick={() => {
                    if (discoverMenu.current) discoverMenu.current.open = false;
                    if (quizActive) {
                      setQuizActive(false);
                      setPanelHidden(false);
                    } else {
                      startQuiz();
                    }
                  }}
                >
                  <Crosshair size={13} />
                  <span>{t("舆图小试", "地図クイズ", "Quiz")}</span>
                </button>

                <button
                  type="button"
                  className={s.toolBtn}
                  aria-label={t("作品目录", "作品目録", "Title catalogue")}
                  onClick={() => {
                    if (discoverMenu.current) discoverMenu.current.open = false;
                    setCatalogQuery("");
                    setCatalogFormat("");
                    resetCatalogFilters();
                    setCatalogLimit(80);
                    showRecord({ kind: "catalog", id: "all" });
                  }}
                >
                  <BookOpen size={13} />
                  <span>{t("目录", "目録", "Catalog")}</span>
                  <em className={s.countBadge}>{works.length}</em>
                </button>
              </div>
            </details>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={!isHistory && !anyOverlayOpen}
              aria-label={t("地图 · 圣地巡礼", "地図 · 聖地巡礼", "Map · Pilgrimage")}
              onClick={() => changeMode("pilgrimage")}
            >
              <MapPin size={15} />
              <span>{t("地图", "地図", "Map")}</span>
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={isHistory && !anyOverlayOpen}
              onClick={() => changeMode("history")}
            >
              <BookOpen size={15} />
              <span>{t("编年史", "年表", "Chronicle")}</span>
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={passportOpen}
              aria-label={t("我的 · 巡礼护照与行程", "マイ · 巡礼手帳・マイ行程", "Me · Pilgrimage Passport & Trip")}
              title={t(
                "巡礼护照（47 都道府县制霸、观影印章、自定义行程与 GPX/KML 导出）",
                "聖地巡礼手帳（47都道府県制覇・視聴記録・マイ行程GPX/KML出力）",
                "Passport (47 prefectures, watch archive, custom trip & GPX/KML)",
              )}
              onClick={() => {
                setPassportTab(!isHistory && passport.trip.length > 0 ? "trip" : "places");
                setPassportOpen(true);
              }}
            >
              <Award size={13} />
              <span>{t("我的", "マイ", "Me")}</span>
              {(prefSummary.visitedPrefectures > 0 || passport.trip.length > 0) && (
                <em className={s.countBadge}>
                  {prefSummary.visitedPrefectures > 0
                    ? `${prefSummary.visitedPrefectures}/47`
                    : passport.trip.length}
                </em>
              )}
            </button>
          </nav>
          <details className={s.layers} ref={layersMenu}>
            <summary aria-label={t("图层", "層", "Layers")}>
              <Layers size={13} />
              <span>{t("图层", "層", "Layers")}</span>
            </summary>
            <div className={s.layersMenu}>
              <button
                type="button"
                className={`${s.toolBtn} ${s.fxBtn}`}
                aria-pressed={fxEnabled}
                title={t(
                  "切换氛围动效",
                  "演出エフェクト切替",
                  "Toggle ambient effects",
                )}
                onClick={() => writeAtlasFxEnabled(!fxEnabled)}
              >
                <Sparkles size={13} />
                <span>{t("特效", "演出", "FX")}</span>
              </button>

              <div className={s.layersHeading}>
                {t("地图图层", "地図レイヤー", "MAP LAYERS")}
              </div>
              <div className={s.layersGrid}>
                {(
                  [
                    [t("地形晕渲", "陰影起伏", "Relief"), relief, setRelief],
                    [t("地名标注", "地名表示", "Labels"), labels, setLabels],
                    [t("作品舞台", "作品舞台", "Story stages"), showStages, setShowStages],
                    [t("制作与采风", "制作・取材地", "Production"), showCreation, setShowCreation],
                    [t("纪念与文化", "記念・文化", "Culture"), showCulture, setShowCulture],
                    [t("仅公开可访", "公開施設のみ", "Public only"), publicOnly, setPublicOnly],
                    [t("时空连线", "時空弧線", "Arcs"), showArcs, setShowArcs],
                    [t("新干线", "新幹線", "Shinkansen"), showCorridors, setShowCorridors],
                    [t("巡礼足迹", "巡礼足跡", "My Footprint"), showFootprint, setShowFootprint],
                  ] as const
                ).map(([name, value, change]) => (
                  <label key={name} className={s.layerChip}>
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => change(e.target.checked)}
                    />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
            </div>
          </details>

          <button
            type="button"
            className={`${s.toolBtn} ${s.themeBtn}`}
            aria-label={
              shareCopied
                ? t("已复制当前页面链接", "URLをコピーしました", "Link copied")
                : t("复制当前视角直达链接", "現在ビューの共有URLをコピー", "Copy deep link")
            }
            title={
              shareCopied
                ? t("已复制直达链接", "URLコピー済", "Link copied!")
                : t("复制当前视角直达链接", "共有リンクをコピー", "Share deep link")
            }
            onClick={() => copyShareUrl()}
          >
            {shareCopied ? <Check size={13} /> : <Share2 size={13} />}
          </button>

          {/* Trilingual Segmented Language Switcher (中文 / 日本語 / English) */}
          <div
            className={s.langSwitch}
            role="group"
            aria-label={t("切换语言", "言語切替", "Switch language")}
          >
            {(
              [
                ["zh", "中", "中文"],
                ["ja", "日", "日本語"],
                ["en", "EN", "English"],
              ] as const
            ).map(([code, short, full]) => (
              <button
                key={code}
                type="button"
                className={s.langBtn}
                aria-pressed={locale === code}
                aria-label={full}
                title={full}
                onClick={() => selectLocale(code)}
              >
                {short}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`${s.toolBtn} ${s.themeBtn}`}
            aria-label={
              theme === "dark"
                ? t("切换浅色纸面", "ライトテーマに切替", "Switch to light theme")
                : t("切换夜间墨色", "ダークテーマに切替", "Switch to dark theme")
            }
            title={
              theme === "dark"
                ? t("切换浅色纸面", "ライトテーマ", "Light theme")
                : t("切换夜间墨色", "ダークテーマ", "Dark theme")
            }
            onClick={() => writeAtlasTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </div>
      </header>

      {guide && (
        <CityGuide
          locale={locale}
          initial={guide}
          onClose={() => setGuide(null)}
          onStart={(id, stop, work, optionalStops) => {
            setGuideWork(work);
            setGuide(null);
            setQuery("");
            startRoute(id, stop, optionalStops);
          }}
        />
      )}

      <div
        className={s.spread}
        data-sheet={sheet}
        data-panel-hidden={panelHidden}
        data-mobile-panel={mobilePanel}
      >
        <button
          type="button"
          className={s.sheetToggle}
          onClick={() => setSheet(mobilePanel ? "peek" : "half")}
          aria-expanded={mobilePanel}
        >
          <strong>
            {isHistory
              ? `${active.year} · ${activeWork[locale]}`
              : walking && activeWalkStop
                ? `${walkIndex + 1}/${activeRouteStops.length} · ${activeWalkStop[locale]}`
                : t("圣地巡礼", "聖地巡礼", "Pilgrimage")}
          </strong>
          <span>
            {mobilePanel
              ? t("收起 ▾", "閉じる ▾", "Close ▾")
              : t("详情 ▴", "詳細 ▴", "Details ▴")}
          </span>
          <small>
            {isHistory
              ? pickEventText(active.zh, active.ja, active.en, locale)
              : walking && activeWalkStop
                ? placeDetail(activeWalkStop, locale)
                : t(
                    "探索日本动画舞台与巡礼路线",
                    "アニメの舞台と巡礼ルートを探索",
                    "Explore story settings & pilgrimage routes",
                  )}
          </small>
        </button>

        <aside className={s.ledger} ref={ledger}>
          <div className={s.sheetHandle}
            onTouchStart={e => { sheetStart.current = e.touches[0].clientY; }}
            onTouchEnd={e => {
              if (sheetStart.current === null) return;
              const offset = e.changedTouches[0].clientY - sheetStart.current;
              sheetStart.current = null;
              if (offset < -30) setSheet("full");
              if (offset > 30) setSheet(sheet === "full" ? "half" : "peek");
            }}
            onTouchCancel={() => { sheetStart.current = null; }}>
            <button type="button" onClick={() => setSheet(sheet === "full" ? "half" : "full")}>
              {sheet === "full" ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              {sheet === "full" ? t("半屏", "半分に戻す", "Half screen") : t("展开全部", "全画面", "Expand")}
            </button>
            <i aria-hidden="true" />
            <button type="button" onClick={() => setSheet("peek")}>
              {t("收起", "閉じる", "Collapse")}<ChevronDown size={16}/>
            </button>
          </div>
          {/* Jiangshan-style Era Banner Strip */}
          {isHistory && (
            <details className={s.eraStrip}>
              <summary>
                <span>
                  {activeEra[locale]} ·{" "}
                  <small className={s.eraStripSpan}>
                    {activeEra.start}—{Math.min(2026, activeEra.end)}
                  </small>
                </span>
                <span className={s.eraStripSpan}>
                  {t("时代总述 ▾", "時代概説 ▾", "Era ▾")}
                </span>
              </summary>
              <div className={s.eraStripBody}>
                <div className={s.eraStripHub}>
                  {t("制作重镇：", "制作拠点：", "Hub: ")}
                  {t(activeEra.hubZh, activeEra.hubJa, activeEra.hubEn)}
                </div>
                <div>{t(activeEra.summaryZh, activeEra.summaryJa, activeEra.summaryEn)}</div>
                <div style={{ marginTop: 4, color: "var(--red)" }}>
                  {t(territorySnap.noteZh, territorySnap.noteJa, territorySnap.noteEn)}
                </div>
              </div>
            </details>
          )}

          {isHistory && (
            <OnThisDayBanner
              result={onThisDay}
              locale={locale}
              onJumpWork={(work, event) => {
                if (event) openEvent(event);
                else showRecord({ kind: "work", id: work.id });
              }}
            />
          )}

          <div
            key={isHistory ? active.id : walking ? activeWalkStop?.id ?? "walk" : "pilgrimage"}
            className={s.lead}
          >
            {isHistory ? (
              <>
                <div className={s.leadTopRow}>
                  <div className={s.leadTopBody}>
                    <div className={s.leadMetaRow}>
                      <span className={s.eraTag}>{imperialYear}</span>
                      {activeSeasonText && (
                        <span className={s.formatPill}>
                          {active.year} {activeSeasonText}
                        </span>
                      )}
                      {activeFormatText && (
                        <span className={s.formatPill}>{activeFormatText}</span>
                      )}
                      {activeWork.score && (
                        <span
                          className={s.scorePill}
                          title={t("番组计划评分", "Bangumi評価", "Bangumi score")}
                        >
                          <Star size={10} fill="currentColor" />
                          {activeWork.score.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <div className={s.titleLine}>
                      <h2>{activeWork[locale]}</h2>
                      <span>{active.year}</span>
                    </div>
                    {(() => {
                      const subTitle =
                        locale === "ja"
                          ? activeWork.en &&
                              activeWork.en !== activeWork.ja &&
                              !/[\u4e00-\u9fff\u3040-\u30ff]/.test(activeWork.en)
                            ? activeWork.en
                            : ""
                          : activeWork.ja && activeWork.ja !== activeWork[locale]
                            ? activeWork.ja
                            : "";
                      return subTitle ? (
                        <p className={s.original} lang={locale === "ja" ? "en" : "ja"}>
                          {subTitle}
                        </p>
                      ) : null;
                    })()}
                    {(activeWork.dbScore || activeWork.imdbScore || activeWork.score) && (
                      <div className={s.leadScoreStrip}>
                        {activeWork.dbScore && (
                          <span className={s.miniPlatformBadge} data-platform="douban">
                            {t("豆瓣", "Douban", "Douban")} {activeWork.dbScore.toFixed(1)}
                          </span>
                        )}
                        {activeWork.imdbScore && (
                          <span className={s.miniPlatformBadge} data-platform="imdb">
                            IMDb {activeWork.imdbScore.toFixed(1)}
                          </span>
                        )}
                        {activeWork.score && (
                          <span className={s.miniPlatformBadge} data-platform="bgm">
                            {t("番组", "Bangumi", "Bangumi")} {activeWork.score.toFixed(1)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <WorkPoster
                    work={activeWork}
                    locale={locale}
                    year={active.year}
                    size="lead"
                    onClick={() => showRecord({ kind: "work", id: active.work })}
                  />
                </div>

                {/* Archival Precision Fact Sheet with Full Broadcast Time Span */}
                {(activeBroadcastSpan ||
                  activeWork.studio ||
                  activeWork.director ||
                  activeRuntime) && (
                  <dl className={s.factGrid}>
                    {activeBroadcastSpan && (
                      <div className={s.factItem}>
                        <dt>{t("放送 / 公映时间", "放送・公開期間", "BROADCAST SPAN")}</dt>
                        <dd title={activeBroadcastSpan}>{activeBroadcastSpan}</dd>
                      </div>
                    )}
                    {activeRuntime && (
                      <div className={s.factItem}>
                        <dt>{t("规格 / 片长", "話数・尺", "LENGTH")}</dt>
                        <dd>{activeRuntime}</dd>
                      </div>
                    )}
                    {activeWork.studio && (
                      <div className={s.factItem}>
                        <dt>{t("制作公司", "制作会社", "STUDIO")}</dt>
                        <dd>
                          <button
                            type="button"
                            className={s.studioLink}
                            title={t(
                              `仅看${localizeStudio(activeWork.studio, locale)}作品`,
                              `${localizeStudio(activeWork.studio, locale)} の作品を表示`,
                              `Filter by ${localizeStudio(activeWork.studio, locale)}`,
                            )}
                            onClick={() => applyStudioFilter(activeWork.studio!)}
                          >
                            {localizeStudio(activeWork.studio, locale)}
                          </button>
                        </dd>
                      </div>
                    )}
                    {localizePeople(activeWork.director, locale) && (
                      <div className={s.factItem}>
                        <dt>{t("导演 / 监督", "監督", "DIRECTOR")}</dt>
                        <dd title={localizePeople(activeWork.director, locale)}>
                          {localizePeople(activeWork.director, locale)}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}

                {activeWork.genres && activeWork.genres.length > 0 && (
                  <div className={s.genreRow}>
                    {activeWork.genres.map((g) => (
                      <span key={g} className={s.genreChip}>
                        {GENRE_LABELS[g]?.[locale] ?? g}
                      </span>
                    ))}
                  </div>
                )}

                <p className={s.copy}>
                  {locale === "zh" && activeWork.summaryZh
                    ? activeWork.summaryZh
                    : locale === "en" && activeWork.summaryEn
                      ? activeWork.summaryEn
                      : pickEventText(active.zh, active.ja, active.en, locale)}
                </p>

                <div className={s.leadActions}>
                  <button
                    type="button"
                    className={s.primaryAction}
                    onClick={() => showRecord({ kind: "work", id: active.work })}
                  >
                    <BookOpen size={14} />
                    <span>{t("作品详情", "作品詳細", "Details")}</span>
                  </button>
                  <button
                    type="button"
                    className={s.ghostAction}
                    aria-pressed={passport.works[activeWork.id] === "watched"}
                    onClick={() => toggleWorkMark(activeWork.id, "watched")}
                  >
                    <Check size={13} />
                    <span>
                      {passport.works[activeWork.id] === "watched"
                        ? t("已看", "視聴済", "Watched")
                        : t("标为已看", "視聴済に", "Mark watched")}
                    </span>
                  </button>
                  {activeEventPlace && (
                    <button
                      type="button"
                      className={s.ghostAction}
                      onClick={() => openPlace(activeEventPlace, false)}
                    >
                      <MapPin size={13} />
                      <span>
                        {PLACE_KIND_LABELS[activeEventPlace.kind][locale]} ·{" "}
                        {placeCity(activeEventPlace, locale)}
                      </span>
                    </button>
                  )}
                </div>
              </>
            ) : walking && activeWalkStop ? (
              <>
                <div className={s.leadMetaRow}>
                  <span className={s.eraTag}>
                    {ROUTE_CATEGORY_LABELS[activeRoute.category][locale]} ·{" "}
                    {Math.max(1, walkIndex + 1)} / {activeRouteStops.length}
                  </span>
                  {activeTrail && activeTrailPlan ? (
                    <button type="button" className={s.trailEdit} onClick={() => openGuide()}>
                      {TRANSPORT_MODE_LABELS[activeTrail.transportMode][locale]} ·{" "}
                      {formatMinutesRange(activeTrailPlan.durationRange, locale)} ·{" "}
                      {t("调整行程", "変更", "Edit")}
                    </button>
                  ) : UJI_STOP_META[activeWalkStop.id] ? (
                    <span className={s.imperialPill}>
                      {locale === "zh"
                        ? UJI_STOP_META[activeWalkStop.id].kmZh
                        : UJI_STOP_META[activeWalkStop.id].km}{" "}
                      ·{" "}
                      {t(
                        UJI_STOP_META[activeWalkStop.id].walkMinZh,
                        UJI_STOP_META[activeWalkStop.id].walkMinJa,
                        UJI_STOP_META[activeWalkStop.id].walkMinEn,
                      )}
                    </span>
                  ) : (
                    <span className={s.imperialPill}>
                      {formatRouteDistance(activeRoute, locale)}
                    </span>
                  )}
                  <span className={s.kindBadge} data-kind={activeWalkStop.kind}>
                    {PLACE_KIND_LABELS[activeWalkStop.kind][locale]}
                  </span>
                </div>
                <div className={s.titleLine}>
                  <h2>{activeWalkStop[locale]}</h2>
                  <span>{String(Math.max(1, walkIndex + 1)).padStart(2, "0")}</span>
                </div>
                <p className={s.original} lang="ja">
                  {activeWalkStop.ja}
                  {!activeWalkStop.public && (
                    <> · {t("非公开 / 仅外部观察", "非公開・外観のみ", "Exterior view only")}</>
                  )}
                </p>
                <div className={s.walkMeter} aria-hidden="true">
                  {activeRouteStops.map((stop, idx) => (
                    <span
                      key={stop.id}
                      className={s.walkMeterStep}
                      data-state={
                        idx === walkIndex
                          ? "current"
                          : idx < walkIndex
                            ? "passed"
                            : "upcoming"
                      }
                    />
                  ))}
                </div>
                <PlaceGallery
                  key={`walk-${activeWalkStop.id}`}
                  place={activeWalkStop}
                  photos={getPlacePhotos(activeWalkStop.id)}
                  locale={locale}
                  compact
                  onOpenLightbox={openPhotoLightbox}
                />
                <p className={s.copy}>
                  {activeRoute.stopNotes?.[activeWalkStop.id]?.[locale] ??
                    placeDetail(activeWalkStop, locale)}
                </p>
                {activeTrail && activeTrailPlan && (
                  <div className={s.legCard}>
                    <strong>
                      <Clock size={14} />
                      {t("建议停留", "滞在目安", "Allow")}{" "}
                      {activeTrailPlan.visits[Math.max(0, walkIndex)]?.stay ?? 20}
                      {t(" 分钟", "分", " min")}
                    </strong>
                    {nextStop && nextLeg ? (
                      <button type="button" onClick={() => selectStop(walkIndex + 1)}>
                        {nextLeg.mode === "driving" ? (
                          <Car size={14} />
                        ) : nextLeg.mode === "walking" ? (
                          <Footprints size={14} />
                        ) : (
                          <TrainFront size={14} />
                        )}
                        <span>{legLabel(nextLeg, locale)} → {nextStop[locale]}</span>
                      </button>
                    ) : (
                      <span>{t("已到路线终点", "ルートの終点", "End of route")}</span>
                    )}
                    <small>
                      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
                      {activeTrail.cityKey !== "uji" && <> · <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noreferrer">OSRM</a></>}
                    </small>
                  </div>
                )}
                <p className={s.walkTransitHint}>
                  {activeTrail?.transportMode === "drive_walk" ? (
                    <Car size={12} />
                  ) : activeTrail?.transportMode === "walk" ? (
                    <Footprints size={12} />
                  ) : (
                    <TrainFront size={12} />
                  )}
                  <span>
                    {routeTransit(activeRoute, locale)}
                    {(activeTrail ? activeTrail.transportMode !== "walk" : !activeRoute.useUjiPath) && (
                      <>
                        {" "}
                        {t(
                          "（地图虚线仅示意站点顺序与交通衔接，实际路径请查看导航）",
                          "（破線は順序の目安です。実際の経路はナビでご確認ください）",
                          "(Dashes show stop order only. Check directions for the actual path.)",
                        )}
                      </>
                    )}
                  </span>
                </p>
                {placeAccess(activeWalkStop, locale) && (
                  <p className={s.walkTransitHint}>
                    <Navigation size={12} aria-hidden="true" />
                    <span>{placeAccess(activeWalkStop, locale)}</span>
                  </p>
                )}
                {placeSpots(activeWalkStop, locale).length > 0 && (
                  <div className={s.spotsBox}>
                    <div className={s.spotsTitle}>
                      {t("本站看点与机位", "この地点の見どころ", "STOP HIGHLIGHTS")}
                    </div>
                    <ul className={s.spotsList}>
                      {placeSpots(activeWalkStop, locale).slice(0, 3).map((sp) => (
                        <li key={sp}>{sp}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {hasSceneComparison(activeWalkStop.id) && (
                  <details className={enh.intelDetails}>
                    <summary className={enh.intelSummary}>
                      <span className={enh.intelSummaryLeft}>
                        <Film size={13} aria-hidden="true" />
                        <span>{t("动画场景与实景对照", "シーン対照・撮影ガイド", "Scene Match & Framing")}</span>
                      </span>
                      <ChevronDown size={14} aria-hidden="true" style={{ color: "var(--muted)", flex: "none" }} />
                    </summary>
                    <div style={{ padding: "0 8px 10px" }}>
                      <SceneCompareCard
                        key={`walk-sc-${activeWalkStop.id}`}
                        placeId={activeWalkStop.id}
                        locale={locale}
                        compact
                        workId={activeTrail?.works[0]}
                      />
                    </div>
                  </details>
                )}
                <PilgrimageIntelPanel
                  key={`walk-intel-${activeWalkStop.id}`}
                  placeId={activeWalkStop.id}
                  locale={locale}
                />
                <div className={s.leadActions}>
                  <a
                    className={s.primaryAction}
                    href={
                      activeRoute.useUjiPath
                        ? ujiWalk.directions
                        : activeRoute.id === CUSTOM_TRIP_ROUTE_ID
                          ? buildGoogleMapsTripUrl(activeRouteStops).url
                          : `https://www.google.com/maps/dir/?api=1&destination=${activeWalkStop.coords[1]},${activeWalkStop.coords[0]}&travelmode=${
                              activeTrail
                                ? activeTrail.transportMode === "drive_walk"
                                  ? "driving"
                                  : activeTrail.transportMode === "transit_walk"
                                    ? "transit"
                                    : "walking"
                                : activeRoute.isIntercity
                                  ? "transit"
                                  : "walking"
                            }`
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    {activeTrail?.transportMode === "drive_walk" ? (
                      <Car size={14} />
                    ) : (
                      <Footprints size={14} />
                    )}
                    <span>
                      {activeRoute.useUjiPath
                        ? t("打开步行导航", "徒歩ルート案内", "Walking directions")
                        : activeRoute.id === CUSTOM_TRIP_ROUTE_ID
                          ? t("打开多点导航", "Googleマップ経路", "Multi-stop directions")
                          : activeTrail?.transportMode === "drive_walk"
                            ? t("自驾导航本站", "車ルート案内", "Driving directions")
                            : t("地图导航本站", "この地点へ案内", "Navigate here")}
                    </span>
                    <ExternalLink size={12} />
                  </a>
                  <button
                    type="button"
                    className={s.ghostAction}
                    onClick={() => showRecord({ kind: "place", id: activeWalkStop.id })}
                  >
                    <BookOpen size={13} />
                    <span>{t("地点详情", "スポット詳細", "Place details")}</span>
                  </button>
                </div>

                {sharedTripIds && activeRoute.id === CUSTOM_TRIP_ROUTE_ID && (
                  <div className={px.sharedTripNotice}>
                    <span>
                      {t("正在预览分享行程", "共有された行程を表示中", "Viewing a shared trip")}
                    </span>
                    <button
                      type="button"
                      className={`${px.miniBtn} ${px.miniBtnPrimary}`}
                      onClick={() => {
                        setTripStops(sharedTripIds, sharedTripName);
                        setSharedTripIds(null);
                        setSharedTripName(undefined);
                      }}
                    >
                      <Check size={12} />
                      <span>{t("保存到我的行程", "マイ行程に保存", "Save to My Trip")}</span>
                    </button>
                  </div>
                )}

                <div className={px.stampBar}>
                  <button
                    type="button"
                    className={px.stampBtn}
                    aria-pressed={passport.places[activeWalkStop.id] === "visited"}
                    onClick={() => togglePlaceMark(activeWalkStop.id, "visited")}
                  >
                    <Check size={12} />
                    <span>
                      {passport.places[activeWalkStop.id] === "visited"
                        ? t("本站已打卡", "巡礼済", "Checked in")
                        : t("打卡本站", "巡礼スタンプ", "Check in")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={px.stampBtn}
                    onClick={() => {
                      const gpx = buildTripGpx(activeRouteStops, activeRoute[locale], locale, walkTracks);
                      downloadTextFile(
                        `${sanitizeFilename(activeRoute[locale])}.gpx`,
                        gpx,
                        "application/gpx+xml;charset=utf-8",
                      );
                    }}
                  >
                    <Download size={12} />
                    <span>GPX</span>
                  </button>
                  <button
                    type="button"
                    className={px.stampBtn}
                    onClick={() => {
                      const kml = buildTripKml(activeRouteStops, activeRoute[locale], locale, walkTracks);
                      downloadTextFile(
                        `${sanitizeFilename(activeRoute[locale])}.kml`,
                        kml,
                        "application/vnd.google-earth.kml+xml;charset=utf-8",
                      );
                    }}
                  >
                    <Download size={12} />
                    <span>KML</span>
                  </button>
                  {activeRoute.id !== CUSTOM_TRIP_ROUTE_ID ? (
                    <button
                      type="button"
                      className={px.stampBtn}
                      onClick={() => {
                        const stopIds = activeRouteStops.map((stop) => stop.id);
                        if (activeTrail && passport.trip.length) {
                          setTripStops([...passport.trip, ...stopIds]);
                        } else {
                          setTripStops(stopIds, activeRoute[locale]);
                        }
                        setPassportTab("trip");
                        setPassportOpen(true);
                      }}
                    >
                      <Plus size={12} />
                      <span>{activeTrail && passport.trip.length
                        ? t("追加到我的行程", "マイ行程に追加", "Add to My Trip")
                        : t("自定义此路线", "マイ行程へ複製", "Customize")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={px.stampBtn}
                      onClick={() => {
                        setPassportTab("trip");
                        setPassportOpen(true);
                      }}
                    >
                      <Route size={12} />
                      <span>{t("编辑行程", "行程を編集", "Edit trip")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className={px.stampBtn}
                    onClick={() =>
                      copyShareUrl(
                        activeRoute.id === CUSTOM_TRIP_ROUTE_ID
                          ? {
                              mode: "pilgrimage",
                              trip: activeRouteStops.map((st) => st.id),
                              tripName: activeRoute[locale],
                            }
                          : {
                              mode: "pilgrimage",
                              route: activeRoute.id,
                              place: activeWalkStop.id,
                            },
                        `route-${activeRoute.id}`,
                      )
                    }
                  >
                    {recordLinkCopied === `route-${activeRoute.id}` ? (
                      <Check size={12} />
                    ) : (
                      <Share2 size={12} />
                    )}
                    <span>
                      {recordLinkCopied === `route-${activeRoute.id}`
                        ? t("已复制", "コピー済", "Copied")
                        : t("分享路线", "共有", "Share")}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className={s.leadMetaRow}>
                  <span className={s.eraTag}>
                    {t("圣地与制作志", "聖地・制作史", "Atlas Explorer")} · {places.length}{" "}
                    {t("处地点", "地点", "places")}
                  </span>
                  <span className={s.imperialPill}>
                    {pilgrimageRoutes.length} {t("条主题路线", "ルート", "routes")}
                  </span>
                </div>
                <button type="button" className={s.planCta} onClick={() => openGuide()}>
                  <Footprints size={22} />
                  <span>
                    <strong>{t("按作品安排巡礼", "作品別巡礼プラン", "Plan a pilgrimage")}</strong>
                    <small>{t("宇治 · 湘南藤泽 · 东京 · 飞驒古川（步行 / 公共交通 / 自驾）", "宇治・湘南藤沢・東京・飛騨古川（徒歩・電車・車）", "Uji · Shonan & Fujisawa · Tokyo · Hida (Walk / Rail / Drive)")}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
                <div className={s.routeCatTabs} role="group" aria-label={t("路线分类", "ルート分類", "Route categories")}>
                  {(
                    [
                      ["all", t(`全部 ${pilgrimageRoutes.length}`, `全${pilgrimageRoutes.length}`, `All (${pilgrimageRoutes.length})`)],
                      ["walk", ROUTE_CATEGORY_LABELS.walk[locale]],
                      ["transit", ROUTE_CATEGORY_LABELS.transit[locale]],
                      ["production", ROUTE_CATEGORY_LABELS.production[locale]],
                    ] as const
                  ).map(([catKey, label]) => (
                    <button
                      key={catKey}
                      type="button"
                      aria-pressed={routeCategoryFilter === catKey}
                      className={s.routeCatBtn}
                      onClick={() => setRouteCategoryFilter(catKey)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className={s.routePicker} role="group" aria-label={t("精选主题路线", "厳選テーマ別ルート", "Curated routes")}>
                  {customTripRoute && (
                    <button
                      type="button"
                      className={s.routeChip}
                      data-cat="walk"
                      aria-pressed={walking && activeRouteId === CUSTOM_TRIP_ROUTE_ID}
                      onClick={() => startRoute(CUSTOM_TRIP_ROUTE_ID)}
                    >
                      ★ {customTripRoute[locale]} ({customTripRoute.stops.length}
                      {t("站", "地点", " stops")})
                    </button>
                  )}
                  {filteredRoutes.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      className={s.routeChip}
                      data-cat={rt.category}
                      aria-pressed={walking && activeRouteId === rt.id}
                      title={routeTheme(rt, locale)}
                      onClick={() => startRoute(rt.id)}
                    >
                      {rt[locale]} ({rt.stops.length}{t("站", "地点", " stops")})
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {!isHistory && !walking && (
            <div className={s.placeFilterBar} role="group" aria-label={t("筛选地点类型与开放状态", "地点区分と公開フィルター", "Filter place type and access")}>
              {(
                [
                  ["all", t("全部", "すべて", "All")],
                  ["stage", t("舞台", "舞台", "Stage")],
                  ["creation", t("制作", "制作", "Studio")],
                  ["culture", t("纪念", "文化", "Culture")],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={s.kindFilterPill}
                  data-kind={k}
                  aria-pressed={placeKindFilter === k}
                  onClick={() => {
                    setPlaceKindFilter(k);
                    if (k === "stage") setShowStages(true);
                    else if (k === "creation") setShowCreation(true);
                    else if (k === "culture") setShowCulture(true);
                    else {
                      setShowStages(true);
                      setShowCreation(true);
                      setShowCulture(true);
                    }
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className={s.publicFilterBtn}
                aria-pressed={publicOnly}
                onClick={() => setPublicOnly((v) => !v)}
              >
                {t("仅公开可访", "公開のみ", "Public only")}
              </button>
            </div>
          )}

          <div className={s.indexHeader}>
            <ListFilter size={14} aria-hidden="true" />
            {isHistory ? (
              <>
                <select
                  aria-label={t("选择年代", "年代を選択", "Choose a decade")}
                  value={decade ?? ""}
                  onChange={(e) => {
                    const value = e.target.value ? Number(e.target.value) : null;
                    setCrop(null);
                    setDecade(value);
                    setAiringOnly(false);
                    setListExtra(0);
                    setPlaying(false);
                    if (indexList.current) indexList.current.scrollTop = 0;
                    if (
                      value !== null &&
                      Math.floor(active.year / 10) * 10 !== value
                    ) {
                      const firstInDecade = filteredBaseEvents.find(
                        (event) => Math.floor(event.year / 10) * 10 === value,
                      );
                      if (firstInDecade) chooseEvent(firstInDecade);
                    }
                  }}
                >
                  <option value="">{t("全部年代", "全年代", "All decades")}</option>
                  {decades.map((year) => (
                    <option key={year} value={year}>
                      {year}
                      {t(" 年代", "年代", "s")}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={t("选择形式", "形式を選択", "Choose format")}
                  value={formatFilter}
                  onChange={(e) => {
                    const val = e.target.value as "" | AnimeFormat;
                    setFormatFilter(val);
                    setCrop(null);
                    setListExtra(0);
                    setPlaying(false);
                    if (indexList.current) indexList.current.scrollTop = 0;
                  }}
                >
                  <option value="">{t("全部形式", "全形式", "All formats")}</option>
                  {(["TV", "Movie", "OVA", "ONA", "Short"] as const).map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {FORMAT_LABELS[fmt]?.[locale] ?? fmt}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={s.airingBtn}
                  aria-pressed={airingOnly}
                  title={t(
                    `查看 ${active.year} 年在映作品`,
                    `${active.year}年に放送・公開中だった作品`,
                    `Show anime airing in ${active.year}`,
                  )}
                  onClick={() => {
                    setAiringOnly((v) => !v);
                    setListExtra(0);
                  }}
                >
                  {t(
                    `同期在映 ${concurrentAiringEvents.length}`,
                    `同年放送 ${concurrentAiringEvents.length}`,
                    `Airing ${concurrentAiringEvents.length}`,
                  )}
                </button>
              </>
            ) : walking ? (
              <span className={s.routeBadge}>
                <Footprints size={12} />
                {activeRoute.id === "uji"
                  ? t("宇治川路线 · 4 站", "宇治川ルート・全4地点", "Uji walk · 4 stops")
                  : `${activeRoute[locale]} · ${activeRouteStops.length} ${t("站", "地点", "stops")}`}
              </span>
            ) : (
              <>
                <select
                  aria-label={t("选择地区", "地域を選択", "Choose a region")}
                  value={regionFilter}
                  onChange={(e) => selectRegion(e.target.value)}
                >
                  <option value="">{t("全部地区", "全地域", "All regions")}</option>
                  {JAPAN_REGIONS.map((reg) => {
                    const count = regionCounts.get(reg.key) ?? 0;
                    if (!count) return null;
                    return (
                      <option key={reg.key} value={reg.key}>
                        {reg[locale]} ({count})
                      </option>
                    );
                  })}
                </select>
                <select
                  aria-label={t("选择城市", "都市を選択", "Choose a city")}
                  value={city}
                  onChange={(e) => selectCity(e.target.value)}
                >
                  <option value="">{t("全部城市", "全都市", "All cities")}</option>
                  {cities.map((place) => (
                    <option key={place.cityEn} value={place.cityEn}>
                      {placeCity(place, locale)}
                    </option>
                  ))}
                </select>
                <span className={s.filterCount}>
                  {localPlaces.length} {t("处", "件", "sites")}
                </span>
              </>
            )}

            {isHistory && (historyCity || studioFilter) && (
              <button
                type="button"
                className={s.reset}
                onClick={() => {
                  setHistoryCity("");
                  setStudioFilter("");
                  setCrop(null);
                  setDecade(null);
                  setAiringOnly(false);
                  setListExtra(0);
                }}
              >
                {studioFilter
                  ? `${localizeStudio(studioFilter, locale)} ×`
                  : t("清除城市筛选", "都市絞込解除", "Clear city")}
              </button>
            )}
            {(regionFilter || city || workFilter || walking || placeKindFilter !== "all" || publicOnly) && !isHistory && (
              <button
                type="button"
                className={s.reset}
                onClick={() => {
                  setPlaceKindFilter("all");
                  setPublicOnly(false);
                  selectRegion("");
                }}
              >
                {walking
                  ? t("退出路线", "ルート終了", "Exit walk")
                  : t("清除筛选", "絞込解除", "Clear filter")}
              </button>
            )}
          </div>

          <div
            ref={indexList}
            className={s.index}
            aria-label={
              isHistory
                ? t("事件索引", "出来事一覧", "Events index")
                : t("地点索引", "スポット一覧", "Places index")
            }
          >
            {isHistory ? (
              <>
                {windowStart > 0 && (
                  <button
                    type="button"
                    className={s.windowBtn}
                    onClick={() => setListExtra((n) => n + 60)}
                  >
                    {t(
                      `查看更早（${windowStart}）`,
                      `それ以前を表示（${windowStart}）`,
                      `Show earlier (${windowStart})`,
                    )}
                  </button>
                )}
                {visibleEvents.map((event) => {
                  const w = workById.get(event.work);
                  const evPlace = event.place ? placeById.get(event.place) : undefined;
                  return (
                    <button
                      type="button"
                      key={event.id}
                      aria-current={event.id === active.id}
                      onClick={() => chooseEvent(event, Boolean(event.place))}
                    >
                      <span>{event.date ? event.date.slice(0, 7) : event.year}</span>
                      <strong>
                        <span className={s.rowHead}>
                          <span>{w?.[locale]}</span>
                          {evPlace && (
                            <span
                              className={s.pinDot}
                              data-kind={evPlace.kind}
                              title={`${PLACE_KIND_LABELS[evPlace.kind][locale]} · ${evPlace[locale]}`}
                            >
                              <MapPin size={11} />
                            </span>
                          )}
                        </span>
                        <small className={s.rowNote}>
                          {[
                            localizeStudio(w?.studio, locale),
                            localizePeople(w?.director, locale),
                            w?.dbScore
                              ? `${t("豆瓣", "Douban", "Douban")} ${w.dbScore.toFixed(1)}`
                              : w?.score
                                ? `★${w.score.toFixed(1)}`
                                : undefined,
                          ]
                            .filter(Boolean)
                            .join(" · ") || pickEventText(event.zh, event.ja, event.en, locale)}
                        </small>
                      </strong>
                    </button>
                  );
                })}
                {windowEnd < displayedIndexEvents.length && (
                  <button
                    type="button"
                    className={s.windowBtn}
                    onClick={() => setListExtra((n) => n + 60)}
                  >
                    {t(
                      `查看更多（${displayedIndexEvents.length - windowEnd}）`,
                      `さらに表示（${displayedIndexEvents.length - windowEnd}）`,
                      `Show later (${displayedIndexEvents.length - windowEnd})`,
                    )}
                  </button>
                )}
              </>
            ) : (
              localPlaces.map((place, idx) => (
                <button
                  type="button"
                  key={place.id}
                  aria-current={place.id === placeId}
                  onClick={() => (walking ? selectStop(idx) : openPlace(place))}
                >
                  {walking ? (
                    <span className={s.stepCircle}>{idx + 1}</span>
                  ) : (
                    <span className={s.kindDot} data-kind={place.kind} aria-hidden="true" />
                  )}
                  <strong>
                    {place[locale]}
                    {passport.places[place.id] === "visited" ? " ✓" : passport.places[place.id] === "want" ? " ★" : ""}
                  </strong>
                  {activeTrail ? (
                    <small className={s.distLabel}>{activeTrail.visits[idx].stay}{t(" 分钟", "分", " min")}</small>
                  ) : walking && UJI_STOP_META[place.id] ? (
                    <small className={s.distLabel}>
                      {locale === "zh"
                        ? UJI_STOP_META[place.id].kmZh
                        : UJI_STOP_META[place.id].km}
                    </small>
                  ) : (
                    <small className={s.distLabel}>
                      {placeCity(place, locale)}
                      {!place.public ? ` · ${t("外景", "外観", "Ext")}` : ""}
                    </small>
                  )}
                </button>
              ))
            )}
          </div>
        </aside>

        <div className={s.mapFrame}>
          {/* Universal search across routes, stories, creators, titles, and places */}
          {!quizActive && (
            <div
              className={s.search}
              ref={searchBox}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  setSearchOpen(false);
                  searchInput.current?.blur();
                }
              }}
            >
              <Search size={15} aria-hidden="true" />
              <input
                ref={searchInput}
                type="search"
                value={query}
                onFocus={() => {
                  setSheet("peek");
                  setSearchOpen(true);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t(
                  "搜索作品、路线、地点或制作社",
                  "作品・ルート・聖地・制作会社",
                  "Titles, walks, places, studios",
                )}
                aria-label={t("搜索动漫志", "アニメ誌を検索", "Search the atlas")}
              />
              {query && (
                <button
                  type="button"
                  className={s.searchClear}
                  aria-label={t("清空搜索", "検索をクリア", "Clear search")}
                  onClick={() => {
                    setQuery("");
                    searchInput.current?.focus();
                  }}
                >
                  <X size={12} />
                </button>
              )}

              {searchOpen && (
                <div className={s.results}>
                  {!q ? (
                    <div className={s.quickSection}>
                      <div className={s.quickHeading}>
                        {t("热门搜索", "注目のキーワード", "POPULAR")}
                      </div>
                      <div className={s.quickChips}>
                        {QUICK_SEARCH_CHIPS.map((chip) => (
                          <button
                            key={chip.queryEn}
                            type="button"
                            className={s.quickChip}
                            onClick={() =>
                              setQuery(t(chip.queryZh, chip.queryJa, chip.queryEn))
                            }
                          >
                            {t(chip.zh, chip.ja, chip.en)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      {foundTrails.length > 0 && (
                        <>
                          <div className={s.resultGroupTitle}>
                            {t("作品巡礼路线", "作品別ルート", "STORY WALKS")} ({foundTrails.length})
                          </div>
                          {foundTrails.map(({ trail, work }) => (
                            <button key={trail.id} type="button" className={s.resultRow}
                              onClick={() => openGuide({ trail, work })}>
                              <Footprints size={16} />
                              <span>
                                {trail.city[locale]} · {trail[locale]}
                                <small>{trailTitles[work ?? trail.works[0]][locale]} · {formatRouteDistance(trail, locale)}</small>
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                      {foundStories.length > 0 && (
                        <>
                          <div className={s.resultGroupTitle}>
                            {t("专题", "特集", "CHRONICLES")} ({foundStories.length})
                          </div>
                          {foundStories.map((st) => (
                            <button
                              type="button"
                              key={st.id}
                              className={s.resultRow}
                              onClick={() => openStory(st.id, 0)}
                            >
                              <Flame size={15} />
                              <span>
                                {st[locale]} ({st.span})
                                <small>{t(st.kickerZh, st.kickerJa, st.kickerEn)}</small>
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                      {foundCreators.length > 0 && (
                        <>
                          <div className={s.resultGroupTitle}>
                            {t("大师", "巨匠", "MASTERS")} ({foundCreators.length})
                          </div>
                          {foundCreators.map((c) => (
                            <button
                              type="button"
                              key={c.id}
                              className={s.resultRow}
                              onClick={() => openCreator(c.id, 0)}
                            >
                              <Route size={15} />
                              <span>
                                {c[locale]} ({c.span})
                                <small>{t(c.roleZh, c.roleJa, c.roleEn)}</small>
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                      {foundWorks.length > 0 && (
                        <>
                          <div className={s.resultGroupTitle}>
                            {t("作品", "作品", "TITLES")} (
                            {foundWorksTotal > foundWorks.length
                              ? `${foundWorks.length} / ${foundWorksTotal}`
                              : foundWorks.length}
                            )
                          </div>
                          {foundWorks.map((work) => (
                            <button
                              type="button"
                              key={work.id}
                              className={s.resultRow}
                              onClick={() => showRecord({ kind: "work", id: work.id })}
                            >
                              <WorkPoster
                                work={work}
                                locale={locale}
                                year={earliestYear.get(work.id)}
                                size="thumb"
                              />
                              <span>
                                {work[locale]}
                                <small>
                                  {[
                                    work.premiere ?? earliestYear.get(work.id),
                                    localizeStudio(work.studio, locale),
                                    localizePeople(work.director, locale),
                                    work.dbScore
                                      ? `${t("豆瓣", "Douban", "Douban")} ${work.dbScore.toFixed(1)}`
                                      : work.score
                                        ? `★${work.score.toFixed(1)}`
                                        : undefined,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </small>
                              </span>
                            </button>
                          ))}
                          {foundWorksTotal > foundWorks.length && (
                            <button
                              type="button"
                              className={s.resultRow}
                              onClick={() => {
                                setCatalogQuery(query.trim());
                                setCatalogFormat("");
                                setCatalogLimit(80);
                                setSearchOpen(false);
                                showRecord({ kind: "catalog", id: "all" });
                              }}
                            >
                              <BookOpen size={15} />
                              <span>
                                {t(
                                  `在完整目录中查看全部 ${foundWorksTotal} 部匹配作品 →`,
                                  `全 ${foundWorksTotal} 件の該当作品をカタログで見る →`,
                                  `View all ${foundWorksTotal} matching titles in Catalog →`,
                                )}
                              </span>
                            </button>
                          )}
                        </>
                      )}
                      {foundPlaces.length > 0 && (
                        <>
                          <div className={s.resultGroupTitle}>
                            {t("地点", "スポット", "PLACES")} ({foundPlaces.length})
                          </div>
                          {foundPlaces.map((place) => (
                            <button
                              type="button"
                              key={place.id}
                              className={s.resultRow}
                              onClick={() => {
                                setMode(place.kind === "stage" ? "pilgrimage" : "history");
                                setRegionFilter("");
                                setCity("");
                                setWorkFilter("");
                                setWalking(false);
                                openPlace(place);
                              }}
                            >
                              <MapPin size={15} />
                              <span>
                                {place[locale]}
                                <small>{placeRegion(place, locale)}</small>
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                      {!foundTrails.length &&
                        !foundStories.length &&
                        !foundCreators.length &&
                        !foundPlaces.length &&
                        !foundWorks.length && (
                          <p role="status">
                            {t(
                              "未找到相关结果。",
                              "該当する結果が見つかりません。",
                              "No matching results.",
                            )}
                          </p>
                        )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Floating Landmark Story Chronicle Card (史诗专题 · 歴史特集) */}
          {activeStory && (
            <section
              className={s.creatorCard}
              aria-label={t(
                "史诗专题 · 动漫史大事件全脉络",
                "歴史特集・日本アニメ大事件の全貌",
                "Landmark Anime Story Chronicle",
              )}
            >
              <div className={s.creatorTop}>
                <div className={s.creatorKickerRow}>
                  <span className={s.creatorKicker}>
                    {t("历史专题", "歴史特集", "CHRONICLE")}
                  </span>
                  <button
                    type="button"
                    className={s.creatorClose}
                    aria-label={t("退出史诗专题", "特集を閉じる", "Close story chronicle")}
                    onClick={() => {
                      setStoryId(null);
                      setPlaying(false);
                      setPanelHidden(false);
                      overview();
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className={s.creatorTabs}>
                  {STORY_CHRONICLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={s.creatorTab}
                      aria-pressed={st.id === activeStory.id}
                      onClick={() => openStory(st.id, 0)}
                    >
                      {st[locale]}
                    </button>
                  ))}
                </div>
                <h2 className={s.creatorTitle}>
                  <span className={s.storySealInline} aria-hidden="true">
                    {getStorySeal(activeStory, locale)}
                  </span>
                  {activeStory[locale]}
                  <span>{activeStory.span}</span>
                </h2>
                <div className={s.creatorRole}>
                  {t(activeStory.kickerZh, activeStory.kickerJa, activeStory.kickerEn)}
                </div>
                <p className={s.creatorBio}>
                  {t(activeStory.overviewZh, activeStory.overviewJa, activeStory.overviewEn)}
                </p>
              </div>
              <div className={s.creatorStops}>
                {activeStory.chapters.map((ch, idx) => (
                  <button
                    key={`${activeStory.id}-${idx}`}
                    type="button"
                    className={s.creatorStopBtn}
                    aria-current={idx === storyChapterIdx}
                    onClick={() => selectStoryChapter(idx)}
                  >
                    <span className={s.creatorStopNum}>{idx + 1}</span>
                    <div className={s.creatorStopBody}>
                      <span className={s.storyTag}>
                        {t(ch.tagZh, ch.tagJa, ch.tagEn)}
                      </span>
                      <div className={s.creatorStopHead}>
                        <span>{t(ch.titleZh, ch.titleJa, ch.titleEn)}</span>
                        <em>{ch.date}</em>
                      </div>
                      <div className={s.creatorStopPlace}>
                        {t(ch.placeZh, ch.placeJa, ch.placeEn)}
                      </div>
                      <div className={s.creatorStopNote}>
                        {t(ch.narrativeZh, ch.narrativeJa, ch.narrativeEn)}
                      </div>
                      <div className={s.storyImpact}>
                        ★ {t(ch.impactZh, ch.impactJa, ch.impactEn)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className={s.creatorFoot}>
                <button
                  type="button"
                  className={s.ghostAction}
                  disabled={storyChapterIdx <= 0}
                  onClick={() => selectStoryChapter(storyChapterIdx - 1)}
                >
                  <ChevronLeft size={14} />
                  <span>{t("上一章", "前章", "Prev")}</span>
                </button>
                <button
                  type="button"
                  className={s.storyAutoBtn}
                  aria-pressed={playing}
                  onClick={() => {
                    if (!playing && storyChapterIdx >= activeStory.chapters.length - 1) {
                      selectStoryChapter(0);
                    }
                    setPlaying((v) => !v);
                  }}
                >
                  {playing ? <Pause size={12} /> : <Play size={12} />}
                  <span>
                    {playing
                      ? t("暂停", "一時停止", "Pause")
                      : t("自动播放", "自動再生", "Auto-play")}
                  </span>
                </button>
                <button
                  type="button"
                  className={s.primaryAction}
                  disabled={storyChapterIdx >= activeStory.chapters.length - 1}
                  onClick={() => selectStoryChapter(storyChapterIdx + 1)}
                >
                  <span>{t("下一章", "次章", "Next")}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </section>
          )}

          {/* Floating Master Creator Trajectory Card (点人溯作 · 巨匠の軌跡) */}
          {activeCreator && (
            <section
              className={s.creatorCard}
              aria-label={t(
                "点人溯作 · 创作行迹",
                "巨匠の軌跡・創作クロニクル",
                "Master Creator Trajectory",
              )}
            >
              <div className={s.creatorTop}>
                <div className={s.creatorKickerRow}>
                  <span className={s.creatorKicker}>
                    {t("大师行迹", "巨匠の軌跡", "CREATOR CHRONICLE")}
                  </span>
                  <button
                    type="button"
                    className={s.creatorClose}
                    aria-label={t("退出大师行迹", "巨匠の軌跡を閉じる", "Close creator chronicle")}
                    onClick={() => {
                      setCreatorId(null);
                      setPlaying(false);
                      setPanelHidden(false);
                      overview();
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className={s.creatorTabs}>
                  {CREATOR_CHRONICLES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={s.creatorTab}
                      aria-pressed={c.id === activeCreator.id}
                      onClick={() => openCreator(c.id, 0)}
                    >
                      {c[locale]}
                    </button>
                  ))}
                </div>
                <h2 className={s.creatorTitle}>
                  {activeCreator[locale]}
                  <span>{activeCreator.span}</span>
                </h2>
                <div className={s.creatorRole}>
                  {t(activeCreator.roleZh, activeCreator.roleJa, activeCreator.roleEn)}
                </div>
                <p className={s.creatorBio}>
                  {t(activeCreator.bioZh, activeCreator.bioJa, activeCreator.bioEn)}
                </p>
              </div>
              <div className={s.creatorStops}>
                {activeCreator.stops.map((stop, idx) => (
                  <button
                    key={`${activeCreator.id}-${idx}`}
                    type="button"
                    className={s.creatorStopBtn}
                    aria-current={idx === creatorStopIdx}
                    onClick={() => selectCreatorStop(idx)}
                  >
                    <span className={s.creatorStopNum}>{idx + 1}</span>
                    <div className={s.creatorStopBody}>
                      <div className={s.creatorStopHead}>
                        <span>{t(stop.workZh, stop.workJa, stop.workEn)}</span>
                        <em>{stop.date ?? stop.year}</em>
                      </div>
                      <div className={s.creatorStopPlace}>
                        {t(stop.placeZh, stop.placeJa, stop.placeEn)}
                      </div>
                      <div className={s.creatorStopNote}>
                        {t(stop.noteZh, stop.noteJa, stop.noteEn)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className={s.creatorFoot}>
                <button
                  type="button"
                  className={s.ghostAction}
                  disabled={creatorStopIdx <= 0}
                  onClick={() => selectCreatorStop(creatorStopIdx - 1)}
                >
                  <ChevronLeft size={14} />
                  <span>{t("上一站", "前へ", "Prev")}</span>
                </button>
                <span className={s.filterCount} style={{ marginLeft: 0 }}>
                  {creatorStopIdx + 1} / {activeCreator.stops.length}
                </span>
                <button
                  type="button"
                  className={s.primaryAction}
                  disabled={creatorStopIdx >= activeCreator.stops.length - 1}
                  onClick={() => selectCreatorStop(creatorStopIdx + 1)}
                >
                  <span>{t("下一站", "次へ", "Next")}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </section>
          )}

          {/* Floating Anime Geography Pinpoint Quiz Card (舆图小试 · 地図クイズ) */}
          {quizActive && currentQuizItem && (
            <section
              className={s.quizCard}
              aria-label={t(
                "舆图小试 · 动漫圣地寻址",
                "地図クイズ・アニメ聖地探索",
                "Anime Geography Quiz",
              )}
            >
              <div className={s.quizTop}>
                <span className={s.quizPill}>
                  {t("圣地寻址", "聖地クイズ", "GEOGRAPHY QUIZ")}
                </span>
                <span className={s.quizStep}>
                  {t(
                    `第 ${quizRound + 1} / ${ANIME_QUIZ_DECK.length} 题`,
                    `第${quizRound + 1} / ${ANIME_QUIZ_DECK.length}問`,
                    `Round ${quizRound + 1} / ${ANIME_QUIZ_DECK.length}`,
                  )}
                </span>
                <span className={s.quizScore}>
                  {t("得分", "スコア", "Score")} {quizScore}
                </span>
                <button
                  type="button"
                  className={s.creatorClose}
                  aria-label={t("关闭测验", "クイズ終了", "Exit quiz")}
                  onClick={() => {
                    setQuizActive(false);
                    setPanelHidden(false);
                  }}
                >
                  <X size={14} />
                </button>
              </div>

              {quizDone ? (
                <div className={s.quizRankBox}>
                  <div>
                    {t(
                      `${ANIME_QUIZ_DECK.length} 轮挑战完成 · 总分 ${quizScore} / ${ANIME_QUIZ_DECK.length * 100}`,
                      `全${ANIME_QUIZ_DECK.length}問完了・合計 ${quizScore} / ${ANIME_QUIZ_DECK.length * 100} 点`,
                      `Finished · ${quizScore} / ${ANIME_QUIZ_DECK.length * 100} pts`,
                    )}
                  </div>
                  <div className={s.quizRankTitle}>
                    {getQuizRank(quizScore, ANIME_QUIZ_DECK.length * 100, locale)}
                  </div>
                  <div className={s.leadActions} style={{ justifyContent: "center" }}>
                    <button
                      type="button"
                      className={s.primaryAction}
                      onClick={startQuiz}
                    >
                      {t("再来一局", "もう一度挑戦", "Play again")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className={s.quizPrompt}>
                    {t(
                      `找出《${currentQuizItem.workZh}》（${currentQuizItem.year}）的舞台：${currentQuizItem.targetZh}`,
                      `『${currentQuizItem.workJa}』（${currentQuizItem.year}年）の舞台「${currentQuizItem.targetJa}」を探す`,
                      `Find "${currentQuizItem.targetEn}" from ${currentQuizItem.workEn} (${currentQuizItem.year})`,
                    )}
                  </div>
                  <div className={s.quizClue}>
                    {t(currentQuizItem.clueZh, currentQuizItem.clueJa, currentQuizItem.clueEn)}
                  </div>
                  {quizRevealed && quizLastKm !== null && (
                    <div className={s.quizVerdict}>
                      <strong>
                        {t(
                          `距离偏差 ${quizLastKm} 公里 · 本题 +${quizLastPts} 分`,
                          `誤差 ${quizLastKm} km・獲得 +${quizLastPts} 点`,
                          `${quizLastKm} km away · +${quizLastPts} pts`,
                        )}
                      </strong>
                      <span>
                        {t(currentQuizItem.factZh, currentQuizItem.factJa, currentQuizItem.factEn)}
                      </span>
                    </div>
                  )}
                  <div className={s.quizActions}>
                    <span className={s.quizStep}>
                      {!quizGuess
                        ? t(
                            "点击地图标记位置",
                            "地図をクリックして位置を指定",
                            "Click the map to place a pin",
                          )
                        : !quizRevealed
                          ? t(
                              "已标记位置",
                              "位置を指定済",
                              "Pin placed",
                            )
                          : ""}
                    </span>
                    {!quizRevealed ? (
                      <button
                        type="button"
                        className={s.primaryAction}
                        disabled={!quizGuess}
                        onClick={confirmQuizGuess}
                      >
                        {t("确认位置", "確定", "Confirm")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={s.primaryAction}
                        onClick={nextQuizRound}
                      >
                        {quizRound >= ANIME_QUIZ_DECK.length - 1
                          ? t("查看结果", "結果を見る", "See result")
                          : t("下一题", "次の問題", "Next")}
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          <AnimeAtlasMap
            markers={markers}
            selectedId={markedId}
            onSelect={(id) => {
              const place = placeById.get(id);
              if (!place) return;
              if (walking) {
                const idx = activeRouteStops.findIndex((st) => st.id === id);
                if (idx >= 0) selectStop(idx);
                else openPlace(place);
              } else {
                openPlace(place);
              }
            }}
            focus={focus}
            relief={relief}
            labelsVisible={labels}
            arcsVisible={showArcs}
            corridorsVisible={showCorridors}
            fxEnabled={fxEnabled && !activeTrail}
            era={activeEra}
            activeYear={displayYear}
            imperialYear={imperialYear}
            isHistory={isHistory}
            callout={activeTrail ? null : mapCallout}
            arcs={constellationArcs}
            creatorJourney={
              activeCreator
                ? {
                    creator: activeCreator,
                    stopIndex: creatorStopIdx,
                    onSelectStop: selectCreatorStop,
                  }
                : null
            }
            storyJourney={
              activeStory
                ? {
                    story: activeStory,
                    chapterIndex: storyChapterIdx,
                    onSelectChapter: selectStoryChapter,
                  }
                : null
            }
            quizOverlay={
              quizActive && currentQuizItem
                ? {
                    active: true,
                    guess: quizGuess,
                    revealed: quizRevealed,
                    target: currentQuizItem.coords,
                    targetLabel: t(
                      currentQuizItem.targetZh,
                      currentQuizItem.targetJa,
                      currentQuizItem.targetEn,
                    ),
                    onDropPin: (coords) => setQuizGuess(coords),
                  }
                : null
            }
            flightCoords={flightCoords}
            onRecord={handleCalloutAction}
            route={walking && !isHistory ? activeRoutePath : []}
            routeDashed={!activeRoute.useUjiPath}
            routeLegs={walking && !isHistory ? activeTrail?.legs : undefined}
            walkProgress={walkProgress}
            showFootprint={showFootprint}
            visitedPrefIndices={prefSummary.visitedPrefIndices}
            wantPrefIndices={prefSummary.wantPrefIndices}
            visitedPlaceIds={visitedPlaceIds}
            locale={locale}
          />

          {/* Legend (#map-key) with Phase Progress Dots + Studio Swatches */}
          {!quizActive && (
            <details open={!activeTrail} className={s.legend}>
              <summary>
                <span className={s.legendPhaseHead}>
                  <span>
                    {isHistory
                      ? `${activeEra[locale]} · ${t("阶段", "第", "Phase ")}${activePhaseIdx + 1}/${activeEra.phases.length}${t("", "期", "")}`
                      : `${t("圣地巡礼", "聖地巡礼", "Pilgrimage")} · ${walking ? activeRoute[locale] : `${places.length} ${t("处地标", "地点", "sites")}`}`}
                  </span>
                  {isHistory && (
                    <span
                      className={s.phaseDots}
                      onClick={(e) => e.preventDefault()}
                    >
                      {activeEra.phases.map((ph, i) => (
                        <button
                          key={`${activeEra.id}-${ph.from}`}
                          type="button"
                          className={s.phaseDot}
                          data-active={i === activePhaseIdx}
                          title={`${ph.from}—${ph.to} · ${ph[locale]}`}
                          aria-label={`${ph.from}–${ph.to}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            jumpYear(ph.from);
                          }}
                        />
                      ))}
                    </span>
                  )}
                </span>
              </summary>
              <div className={s.legendSub}>
                {isHistory
                  ? `${activePhase.from}—${activePhase.to} · ${activePhase[locale]}`
                  : walking
                    ? `${activeRoute[locale]} · ${formatRouteDistance(activeRoute, locale)}`
                    : t(
                        `横跨北海道至冲绳 ${places.length} 处动画制作社与故事舞台`,
                        `北海道から沖縄まで${places.length}カ所の制作拠点と物語舞台`,
                        `${places.length} Japanese anime studios & settings nationwide`,
                      )}
              </div>
              {isHistory && (
                <div className={s.studioSwatches}>
                  {activeEra.featuredStudios.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={s.studioSwatch}
                      aria-pressed={studioFilter === st}
                      onClick={() => applyStudioFilter(st)}
                    >
                      {localizeStudio(st, locale)}
                    </button>
                  ))}
                </div>
              )}
              <ul>
                <li>
                  <i className={s.legendDotStudio} />
                  {t("制作与采风", "制作・取材", "Production")}
                </li>
                <li>
                  <i className={s.legendDotStage} />
                  {t("作品舞台", "作品舞台", "Stage")}
                </li>
                <li>
                  <i className={s.legendDotCulture} />
                  {t("纪念文化", "記念文化", "Culture")}
                </li>
                <li>
                  <i className={s.legendDotActive} />
                  {t("当前聚焦", "注目地点", "Active")}
                </li>
                {walking && !isHistory && (activeTrail ? activeTrail.category === "transit" : !activeRoute.useUjiPath) && (
                  <li>
                    <i className={s.legendRail} />
                    {t("站间示意（虚线）", "区間の概略（破線）", "Schematic link (dashed)")}
                  </li>
                )}
                {showCorridors && displayYear >= 1964 && (
                  <li>
                    <i className={s.legendRail} />
                    {t("新干线", "新幹線", "Shinkansen")}
                  </li>
                )}
              </ul>
            </details>
          )}

          <button
            type="button"
            className={s.fold}
            onClick={() => setPanelHidden(!panelHidden)}
            aria-expanded={!panelHidden}
          >
            <span className={s.foldArrow} aria-hidden="true">
              {panelHidden ? "‹" : "›"}
            </span>
            <span className={s.foldLabel}>
              {panelHidden
                ? t("史志", "年表", "Records")
                : t("全图", "全図", "Map")}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Timeline Scrubber or Uji Walk Bar */}
      {isHistory ? (
        <div className={s.transport}>
          <div className={s.controls}>
            <button
              type="button"
              className={s.play}
              aria-label={
                playing
                  ? t("暂停", "一時停止", "Pause")
                  : t("播放年表", "年表を再生", "Play timeline")
              }
              aria-pressed={playing}
              disabled={period.length < 2 || quizActive}
              onClick={() => {
                if (
                  !activeCreator &&
                  !activeStory &&
                  !playing &&
                  position === period.length - 1
                ) {
                  setEventId(period[0].id);
                }
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              type="button"
              className={s.speed}
              aria-label={t("切换播放速度", "再生速度を切替", "Change playback speed")}
              onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 0.5 : 1)}
            >
              {speed}×
            </button>
            <button
              type="button"
              aria-pressed={narrating}
              title={t("语音朗读", "音声読み上げ", "Read aloud")}
              aria-label={t("朗读事件", "音声読み上げ", "Read event aloud")}
              onClick={() => setNarrating(!narrating)}
            >
              <Volume2 size={14} />
            </button>
          </div>

          <div className={s.scrubber}>
            <div
              className={s.bubble}
              style={{
                left: `clamp(115px, ${activePct}%, calc(100% - 115px))`,
              }}
            >
              {activeStoryChapter
                ? `${activeStoryChapter.date} · ${imperialYear} · ${t(activeStoryChapter.titleZh, activeStoryChapter.titleJa, activeStoryChapter.titleEn)}`
                : activeCreatorStop
                  ? `${activeCreatorStop.date ?? activeCreatorStop.year} · ${imperialYear} · ${t(activeCreatorStop.workZh, activeCreatorStop.workJa, activeCreatorStop.workEn)}`
                  : `${active.date ?? active.year} · ${imperialYear} · ${activeWork[locale]}`}
            </div>

            <div className={s.bands} onDoubleClick={() => setCrop(null)}>
              <div className={s.bandsInner}>
                {decades
                  .filter((y) => y + 9 >= from && y <= to)
                  .map((y) => {
                    const spanYears = Math.min(to, y + 9) - Math.max(y, from) + 1;
                    const ratio = spanYears / (yearRange + 1);
                    const isActiveDecade = Math.floor(displayYear / 10) * 10 === y;
                    return (
                      <span
                        key={y}
                        className={s.bandCell}
                        data-active={isActiveDecade}
                        data-narrow={ratio < 0.045}
                        title={`${y}${t("年代", "年代", "s")}`}
                        style={{
                          flex: spanYears,
                          background: DECADE_COLORS[y] ?? "#8d6d53",
                        }}
                      >
                        {y}
                        {t("年代", "年代", "s")}
                      </span>
                    );
                  })}
              </div>

              {yearHistogram.map((bar) => (
                <i
                  key={bar.year}
                  className={s.eventDot}
                  data-active={bar.year === displayYear}
                  style={{
                    left: `${((bar.year - from) / yearRange) * 100}%`,
                    height: `${bar.height}px`,
                  }}
                />
              ))}

              <div
                className={s.playhead}
                style={{ left: `${activePct}%` }}
                aria-hidden="true"
              />

              <input
                type="range"
                min={from}
                max={to}
                value={displayYear}
                disabled={period.length < 2 || quizActive}
                aria-label={t("浏览编年事件", "編年イベントを移動", "Browse chronological events")}
                aria-valuetext={`${displayYear} · ${activeWork[locale]}`}
                onChange={(e) => {
                  if (creatorId) setCreatorId(null);
                  if (storyId) setStoryId(null);
                  jumpYear(Number(e.target.value));
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    const nextIdx = Math.min(
                      period.length - 1,
                      Math.max(0, position + (e.key === "ArrowRight" ? 1 : -1)),
                    );
                    chooseEvent(period[nextIdx]);
                  }
                }}
              />

              {from < to &&
                (["start", "end"] as const).map((side) => (
                  <TimeEdge
                    key={side}
                    side={side}
                    from={from}
                    to={to}
                    years={spanEvents.map((event) => event.year)}
                    locale={locale}
                    onCrop={(year) => cropYear(side, year)}
                    onReset={() => setCrop(null)}
                  />
                ))}
            </div>

            <div className={s.ticks}>
              {timelineTicks.map((yr) => (
                <span
                  key={yr}
                  style={{ left: `${((yr - from) / yearRange) * 100}%` }}
                >
                  {yr}
                </span>
              ))}
            </div>
          </div>

          <div className={s.stepper}>
            {crop && (
              <button
                type="button"
                aria-label={t("恢复完整时间轴", "全期間に戻す", "Reset timeline range")}
                onClick={() => setCrop(null)}
              >
                <X size={13} />
              </button>
            )}
            <button
              type="button"
              aria-label={t("上一个事件", "前の出来事", "Previous event")}
              disabled={position <= 0 || quizActive}
              onClick={() => chooseEvent(period[position - 1])}
            >
              <ChevronLeft size={18} />
            </button>
            <input
              aria-label={t("输入年份", "西暦年を入力", "Enter year")}
              type="number"
              key={displayYear}
              defaultValue={displayYear}
              min={from}
              max={to}
              disabled={quizActive}
              onBlur={(e) => {
                const target = jumpYear(Number(e.target.value));
                e.target.value = String(target.year);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />
            <button
              type="button"
              aria-label={t("下一个事件", "次の出来事", "Next event")}
              disabled={position >= period.length - 1 || quizActive}
              onClick={() => chooseEvent(period[position + 1])}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      ) : walking && activeWalkStop ? (
        <div className={s.walkControl}>
          <button
            type="button"
            aria-label={t("上一站", "前の地点", "Previous stop")}
            disabled={walkIndex <= 0}
            onClick={() => selectStop(walkIndex - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          {activeTrail && navigationStop ? (
            <button
              type="button"
              className={s.walkForward}
              aria-label={nextStop ? t("下一站", "次の地点", "Next stop") : t("查看终点详情", "終点の詳細", "View last stop")}
              onClick={() => nextStop ? selectStop(walkIndex + 1) : showRecord({ kind: "place", id: activeWalkStop.id })}
            >
              <span>
                <small>{nextStop ? t("下一站", "次の地点", "Next stop") : t("终点详情", "終点の詳細", "Last stop")}</small>
                <b>{navigationStop[locale]}</b>
              </span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <>
              <button
                type="button"
                className={s.walkStopPill}
                onClick={() => showRecord({ kind: "place", id: activeWalkStop.id })}
              >
                <span>
                  {Math.max(1, walkIndex + 1)} / {activeRouteStops.length}
                </span>
                <b>{activeWalkStop[locale]}</b>
                {UJI_STOP_META[activeWalkStop.id] && (
                  <small>
                    (
                    {locale === "zh"
                      ? UJI_STOP_META[activeWalkStop.id].kmZh
                      : UJI_STOP_META[activeWalkStop.id].km}
                    )
                  </small>
                )}
              </button>
              <button
                type="button"
                aria-label={t("下一站", "次の地点", "Next stop")}
                disabled={walkIndex >= activeRouteStops.length - 1}
                onClick={() => selectStop(walkIndex + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
          {activeTrail && navigationStop && (
            <a className={s.walkNav} target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/dir/?api=1&destination=${navigationStop.coords[1]},${navigationStop.coords[0]}&travelmode=${nextLeg ? legGoogleTravelMode(nextLeg) : activeTrail.transportMode === "drive_walk" ? "driving" : "walking"}`}>
              <Navigation size={15}/>
              <span>
                {nextStop ? t("导航下一站", "次へ案内", "Navigate next") : t("导航终点", "終点へ", "Navigate here")}
                {nextLeg && <small>{legLabel(nextLeg, locale)}</small>}
              </span>
            </a>
          )}
        </div>
      ) : null}

      {/* Opaque Frosted Glass Detail Drawer (Archive / Dossier / Place Genealogy) */}
      <dialog
        className={s.drawer}
        ref={dialog}
        aria-labelledby="anime-record"
        onCancel={(e) => {
          if (lightboxWork) {
            e.preventDefault();
            setLightboxWork(null);
          }
        }}
        onClose={() => {
          setLightboxWork(null);
          if (!dialog.current?.open) setRecord(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) {
            setLightboxWork(null);
            setRecord(null);
          }
        }}
      >
        <div className={s.drawerInner}>
          <div className={s.drawerBar}>
            <span className={s.drawerKicker}>
              {record?.kind === "catalog"
                ? `${t("作品目录", "作品目録", "CATALOGUE")} · ${catalogItems.length} / ${works.length}${bgmArchive ? " · Bangumi" : ""}`
                : currentWork
                  ? t("作品档案", "作品アーカイブ", "TITLE RECORD")
                  : t("地点档案", "スポット詳細", "PLACE ARCHIVE")}
            </span>
            <button
              type="button"
              autoFocus
              aria-label={t("关闭档案", "閉じる", "Close record")}
              onClick={() => setRecord(null)}
            >
              <X size={18} />
            </button>
          </div>

          {record?.kind === "catalog" && (
            <>
              <h2 id="anime-record">
                {t("全部作品", "作品一覧", "All Titles")}
              </h2>
              <input
                className={s.catalogSearch}
                type="search"
                value={catalogQuery}
                onChange={(e) => {
                  setCatalogQuery(e.target.value);
                  setCatalogLimit(80);
                }}
                aria-label={t("筛选作品目录", "作品目録を絞り込む", "Filter title catalogue")}
                placeholder={t(
                  "搜索片名、导演、制作公司或年份",
                  "作品名・監督・制作会社・年で検索",
                  "Filter by title, director, studio, or year",
                )}
              />
              <div className={s.catalogToolbar}>
                {(["", "TV", "Movie", "OVA", "ONA", "Short"] as const).map((fmt) => (
                  <button
                    key={fmt || "all"}
                    type="button"
                    className={s.catalogTab}
                    aria-pressed={catalogFormat === fmt}
                    onClick={() => {
                      setCatalogFormat(fmt);
                      setCatalogLimit(80);
                    }}
                  >
                    {fmt ? FORMAT_LABELS[fmt]?.[locale] ?? fmt : t("全部", "すべて", "All")}
                  </button>
                ))}
              </div>
              <CatalogInsightsPanel
                works={works}
                earliestYear={earliestYear}
                locale={locale}
                filters={catalogFilterState}
                workMarks={passport.works}
                onChangeFilters={updateCatalogFilters}
                onResetFilters={resetCatalogFilters}
              />
              {catalogItems.slice(0, catalogLimit).map((work) => (
                <button
                  type="button"
                  key={work.id}
                  className={s.placeRow}
                  onClick={() => showRecord({ kind: "work", id: work.id })}
                >
                  <WorkPoster
                    work={work}
                    locale={locale}
                    year={earliestYear.get(work.id)}
                    size="thumb"
                  />
                  <span>
                    {work[locale]}
                    <span className={s.catalogMeta}>
                      {[
                        localizeStudio(work.studio, locale),
                        localizePeople(work.director, locale),
                        work.format ? FORMAT_LABELS[work.format]?.[locale] : undefined,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <CatalogCrossBadges
                      work={work}
                      locale={locale}
                      sort={catalogSort}
                      mark={passport.works[work.id]}
                    />
                  </span>
                  <small>
                    {work.score ? `★${work.score.toFixed(1)} · ` : ""}
                    {earliestYear.get(work.id)}
                  </small>
                </button>
              ))}
              {catalogItems.length > catalogLimit && (
                <button
                  type="button"
                  className={s.windowBtn}
                  onClick={() => setCatalogLimit((n) => n + 100)}
                >
                  {t(
                    `加载更多（剩余 ${catalogItems.length - catalogLimit} 部）`,
                    `さらに読み込む（残り${catalogItems.length - catalogLimit}作品）`,
                    `Load more (${catalogItems.length - catalogLimit} remaining)`,
                  )}
                </button>
              )}
              {catalogItems.length === 0 && (
                <p role="status">
                  {t("没有匹配的作品。", "該当する作品がありません。", "No matching titles.")}
                </p>
              )}
            </>
          )}

          {currentWork && (
            <>
              {/* Cinema Hero Stage: Ambient Blurred Backdrop + Framed Key-Visual Poster */}
              <div className={s.dossierHero}>
                {(currentWork.posterLarge ?? currentWork.poster) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentWork.poster ?? currentWork.posterLarge}
                    alt=""
                    aria-hidden="true"
                    className={s.dossierBackdrop}
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className={s.dossierScrim} aria-hidden="true" />
                <WorkPoster
                  work={currentWork}
                  locale={locale}
                  year={earliestYear.get(currentWork.id)}
                  size="hero"
                  onClick={
                    currentWork.posterLarge ?? currentWork.poster
                      ? () => setLightboxWork(currentWork)
                      : undefined
                  }
                />
                <div className={s.dossierHeroMeta}>
                  <div className={s.leadMetaRow}>
                    {currentWork.format && (
                      <span className={s.formatPill}>
                        {FORMAT_LABELS[currentWork.format]?.[locale] ?? currentWork.format}
                      </span>
                    )}
                    {currentWork.season && (
                      <span className={s.formatPill}>
                        {SEASON_LABELS[currentWork.season]?.[locale]}
                      </span>
                    )}
                    {currentWork.score && (
                      <span className={s.scorePill}>
                        <Star size={10} fill="currentColor" />
                        {currentWork.score.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <h2 id="anime-record">{currentWork[locale]}</h2>
                  {(() => {
                    const sub =
                      locale === "zh"
                        ? currentWork.ja
                        : locale === "ja"
                          ? currentWork.en &&
                              currentWork.en !== currentWork.ja &&
                              !/[\u4e00-\u9fff\u3040-\u30ff]/.test(currentWork.en)
                            ? currentWork.en
                            : ""
                          : currentWork.ja && currentWork.ja !== currentWork.en
                            ? currentWork.ja
                            : "";
                    return sub ? (
                      <p className={s.original} lang={locale === "ja" ? "en" : "ja"} style={{ margin: 0 }}>
                        {sub}
                      </p>
                    ) : null;
                  })()}
                </div>
              </div>

              {currentWorkTrail && (
                <button type="button" className={s.planCta}
                  onClick={() => openGuide({ trail: currentWorkTrail, work: currentWork.id })}>
                  <Footprints size={20} />
                  <span>
                    <strong>{t("查看本作巡礼路线", "この作品の巡礼ルート", "Explore this title’s walks")}</strong>
                    <small>{currentWorkTrail.city[locale]} · {currentWorkTrail[locale]} · {formatRouteDistance(currentWorkTrail, locale)}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
              )}

              {/* Personal Watch Passport Stamps + Deep Link Share */}
              <div className={px.stampBar}>
                <button
                  type="button"
                  className={px.stampBtn}
                  aria-pressed={passport.works[currentWork.id] === "watched"}
                  onClick={() => toggleWorkMark(currentWork.id, "watched")}
                >
                  <Check size={13} />
                  <span>
                    {passport.works[currentWork.id] === "watched"
                      ? t("已看过 ✓", "視聴済 ✓", "Watched ✓")
                      : t("标为已看", "視聴済にする", "Mark Watched")}
                  </span>
                </button>
                <button
                  type="button"
                  className={`${px.stampBtn} ${px.stampBtnGold}`}
                  aria-pressed={passport.works[currentWork.id] === "plan"}
                  onClick={() => toggleWorkMark(currentWork.id, "plan")}
                >
                  <Bookmark size={13} />
                  <span>
                    {passport.works[currentWork.id] === "plan"
                      ? t("已在想看清单", "見たい登録済", "In Plan to Watch")
                      : t("加入想看", "見たいに追加", "Plan to Watch")}
                  </span>
                </button>
                <button
                  type="button"
                  className={px.stampBtn}
                  onClick={() => copyShareUrl({ work: currentWork.id }, `work-${currentWork.id}`)}
                >
                  {recordLinkCopied === `work-${currentWork.id}` ? (
                    <Check size={13} />
                  ) : (
                    <Share2 size={13} />
                  )}
                  <span>
                    {recordLinkCopied === `work-${currentWork.id}`
                      ? t("已复制作品链接", "リンクをコピー済", "Link Copied")
                      : t("复制直达链接", "作品リンクをコピー", "Copy Link")}
                  </span>
                </button>
              </div>

              {/* Multi-Platform Authoritative Ratings & Direct Links (Douban · IMDb · Bangumi · AniList · MAL · TMDB · Wiki) */}
              <h3>{t("评分与链接", "評価・外部リンク", "RATINGS & LINKS")}</h3>
              <div className={s.ratingMatrix}>
                <a
                  className={s.ratingCard}
                  href={
                    currentWork.dbId
                      ? `https://movie.douban.com/subject/${currentWork.dbId}/`
                      : `https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(currentWork.zh)}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className={s.ratingCardHead}>
                    <span className={s.ratingBrand}>
                      <i className={s.ratingDot} style={{ background: "#007722" }} />
                      {t("豆瓣", "Douban（中国）", "Douban")}
                    </span>
                    <ExternalLink size={11} />
                  </span>
                  <span className={s.ratingScoreRow}>
                    <strong className={s.ratingScoreNum}>
                      {currentWork.dbScore ? currentWork.dbScore.toFixed(1) : "—"}
                    </strong>
                    <span className={s.ratingScoreSub}>
                      {currentWork.dbVotes
                        ? formatVotes(currentWork.dbVotes, locale)
                        : currentWork.dbId
                          ? t("查看条目", "ページを見る", "View page")
                          : t("搜索条目", "検索する", "Search")}
                    </span>
                  </span>
                </a>

                <a
                  className={s.ratingCard}
                  href={
                    currentWork.imdbId
                      ? `https://www.imdb.com/title/${currentWork.imdbId}/`
                      : `https://www.imdb.com/find/?q=${encodeURIComponent(currentWork.en || currentWork.ja)}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className={s.ratingCardHead}>
                    <span className={s.ratingBrand}>
                      <i className={s.ratingDot} style={{ background: "#d6a400" }} />
                      IMDb
                    </span>
                    <ExternalLink size={11} />
                  </span>
                  <span className={s.ratingScoreRow}>
                    <strong className={s.ratingScoreNum}>
                      {currentWork.imdbScore ? currentWork.imdbScore.toFixed(1) : "—"}
                    </strong>
                    <span className={s.ratingScoreSub}>
                      {currentWork.imdbVotes
                        ? formatVotes(currentWork.imdbVotes, locale)
                        : currentWork.imdbId
                          ? t("查看条目", "ページを見る", "View page")
                          : t("搜索条目", "検索する", "Search")}
                    </span>
                  </span>
                </a>

                {currentWork.bgmId && (
                  <a
                    className={s.ratingCard}
                    href={`https://bgm.tv/subject/${currentWork.bgmId}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className={s.ratingCardHead}>
                      <span className={s.ratingBrand}>
                        <i className={s.ratingDot} style={{ background: "#f09199" }} />
                        {t("番组计划", "Bangumi", "Bangumi")}
                      </span>
                      <ExternalLink size={11} />
                    </span>
                    <span className={s.ratingScoreRow}>
                      <strong className={s.ratingScoreNum}>
                        {currentWork.score ? currentWork.score.toFixed(1) : "—"}
                      </strong>
                      <span className={s.ratingScoreSub}>
                        {currentWork.bgmRank
                          ? t(
                              `全站第 ${currentWork.bgmRank} 名`,
                              `順位 #${currentWork.bgmRank}`,
                              `Rank #${currentWork.bgmRank}`,
                            )
                          : formatVotes(currentWork.bgmVotes, locale) ||
                            t("查看条目", "ページを見る", "View page")}
                      </span>
                    </span>
                  </a>
                )}

                {currentWork.alId && (
                  <a
                    className={s.ratingCard}
                    href={`https://anilist.co/anime/${currentWork.alId}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className={s.ratingCardHead}>
                      <span className={s.ratingBrand}>
                        <i className={s.ratingDot} style={{ background: "#02a9ff" }} />
                        {t("动画资料库", "AniList", "AniList")}
                      </span>
                      <ExternalLink size={11} />
                    </span>
                    <span className={s.ratingScoreRow}>
                      <strong className={s.ratingScoreNum}>
                        {currentWork.alScore ? `${(currentWork.alScore / 10).toFixed(1)}` : "—"}
                      </strong>
                      <span className={s.ratingScoreSub}>
                        {currentWork.alScore
                          ? t(`好评率 ${currentWork.alScore}%`, `評価 ${currentWork.alScore}%`, `${currentWork.alScore}% score`)
                          : t("查看条目", "ページを見る", "View page")}
                      </span>
                    </span>
                  </a>
                )}
              </div>

              {currentWork.dbHonors && currentWork.dbHonors.length > 0 && (
                <div className={s.honorRibbon}>
                  {currentWork.dbHonors.map((honor) => (
                    <span key={honor} className={s.honorBadge}>
                      ★ {localizeDbHonor(honor, locale)}
                    </span>
                  ))}
                </div>
              )}

              {(currentWork.malId || currentWork.tmdb || currentWork.wikiZh || currentWork.site) && (
                <div className={s.extLinksRow}>
                  {currentWork.malId && (
                    <a
                      className={s.extLinkPill}
                      href={`https://myanimelist.net/anime/${currentWork.malId}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{t("国际动画榜", "MyAnimeList", "MyAnimeList")}</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                  {currentWork.tmdb && (
                    <a
                      className={s.extLinkPill}
                      href={`https://www.themoviedb.org/${currentWork.tmdb}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{t("影视库", "TMDB", "TMDB")}</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                  {currentWork.wikiZh && (
                    <a
                      className={s.extLinkPill}
                      href={currentWork.wikiZh}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{t("维基百科", "Wikipedia (中文)", "Wikipedia (ZH)")}</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                  {currentWork.site && (
                    <a
                      className={s.extLinkPill}
                      href={currentWork.site}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{t("官方网站", "公式サイト", "Official Site")}</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              )}

              <dl className={s.factGrid} style={{ marginTop: 14 }}>
                {formatBroadcastSpan(
                  currentWork.premiere,
                  currentWork.endDate,
                  currentWork.status,
                  locale,
                ) && (
                  <div className={s.factItem}>
                    <dt>{t("放送 / 公映", "放送・公開", "BROADCAST")}</dt>
                    <dd>
                      {formatBroadcastSpan(
                        currentWork.premiere,
                        currentWork.endDate,
                        currentWork.status,
                        locale,
                      )}
                    </dd>
                  </div>
                )}
                {formatRuntimeSpec(currentWork, locale) && (
                  <div className={s.factItem}>
                    <dt>{t("集数 / 片长", "話数・尺", "RUNTIME")}</dt>
                    <dd>{formatRuntimeSpec(currentWork, locale)}</dd>
                  </div>
                )}
                {currentWork.studio && (
                  <div className={s.factItem}>
                    <dt>{t("制作公司", "制作会社", "STUDIO")}</dt>
                    <dd>
                      <button
                        type="button"
                        className={s.studioLink}
                        onClick={() => applyStudioFilter(currentWork.studio!)}
                      >
                        {localizeStudio(currentWork.studio, locale)}
                      </button>
                    </dd>
                  </div>
                )}
                {localizePeople(currentWork.director, locale) && (
                  <div className={s.factItem}>
                    <dt>{t("导演", "監督", "DIRECTOR")}</dt>
                    <dd>{localizePeople(currentWork.director, locale)}</dd>
                  </div>
                )}
                {currentWork.sourceMat && SOURCE_MATERIAL_LABELS[currentWork.sourceMat] && (
                  <div className={s.factItem}>
                    <dt>{t("原作类型", "原作区分", "SOURCE")}</dt>
                    <dd>{SOURCE_MATERIAL_LABELS[currentWork.sourceMat][locale]}</dd>
                  </div>
                )}
                {localizePeople(currentWork.orig, locale) && (
                  <div className={s.factItem}>
                    <dt>{t("原作", "原作", "ORIGINAL")}</dt>
                    <dd title={localizePeople(currentWork.orig, locale)}>
                      {localizePeople(currentWork.orig, locale)}
                    </dd>
                  </div>
                )}
                {localizePeople(currentWork.music, locale) && (
                  <div className={s.factItem}>
                    <dt>{t("音乐", "音楽", "MUSIC")}</dt>
                    <dd title={localizePeople(currentWork.music, locale)}>
                      {localizePeople(currentWork.music, locale)}
                    </dd>
                  </div>
                )}
                {currentWork.bgmVotes && currentWork.bgmVotes > 0 && (
                  <div className={s.factItem}>
                    <dt>{t("评分人数", "Bangumi評価数", "BANGUMI VOTES")}</dt>
                    <dd>{formatVotes(currentWork.bgmVotes, locale)}</dd>
                  </div>
                )}
              </dl>

              {((currentWork.genres && currentWork.genres.length > 0) ||
                (locale === "zh" && currentWork.tags && currentWork.tags.length > 0)) && (
                <div className={s.genreRow} style={{ marginTop: 8 }}>
                  {(currentWork.genres ?? []).map((g) => (
                    <span key={g} className={s.genreChip}>
                      {GENRE_LABELS[g]?.[locale] ?? g}
                    </span>
                  ))}
                  {locale === "zh" &&
                    (currentWork.tags ?? [])
                      .filter(
                        (tg) =>
                          !(currentWork.genres ?? []).some(
                            (g) => GENRE_LABELS[g]?.zh === tg,
                          ),
                      )
                      .map((tg) => (
                        <span key={`tg-${tg}`} className={s.genreChip}>
                          #{tg}
                        </span>
                      ))}
                </div>
              )}

              {(() => {
                const localizedCast = localizeCast(currentWork.cast, locale);
                if (localizedCast.length === 0) return null;
                return (
                  <>
                    <h3>{t("主要声优", "主要キャスト", "VOICE CAST")}</h3>
                    <div className={s.castStrip}>
                      {localizedCast.map((actor) => (
                        <span key={actor} className={s.castChip}>
                          {actor}
                        </span>
                      ))}
                    </div>
                  </>
                );
              })()}

              {(() => {
                const synopsisText =
                  locale === "zh"
                    ? currentWork.summaryZh
                    : locale === "en"
                      ? currentWork.summaryEn
                      : currentWork.summaryJa ||
                        timeline
                          .filter((event) => event.work === currentWork.id && event.ja)
                          .map((event) => pickEventText(event.zh, event.ja, event.en, "ja"))
                          .slice(0, 2)
                          .join(" ");
                if (!synopsisText) return null;
                return (
                  <>
                    <h3>{t("剧情简介", "あらすじ", "SYNOPSIS")}</h3>
                    <p className={s.synopsisFull}>{synopsisText}</p>
                  </>
                );
              })()}

              <h3>{t("编年记录", "編年記録", "CHRONOLOGY")}</h3>
              {timeline
                .filter((event) => event.work === currentWork.id)
                .map((event) => (
                  <div key={event.id} className={s.entry}>
                    <button type="button" onClick={() => openEvent(event)}>
                      <b>{event.date ?? event.year}</b>{" "}
                      {pickEventText(event.zh, event.ja, event.en, locale)}
                    </button>
                    <Source href={event.source} locale={locale} />
                  </div>
                ))}
              {currentWorkPlaces.length > 0 && (
                <h3>
                  {t(
                    `关联地点 · ${currentWorkPlaces.length} 处`,
                    `関連スポット・${currentWorkPlaces.length}カ所`,
                    `PLACES (${currentWorkPlaces.length})`,
                  )}
                </h3>
              )}
              {currentWorkPlaces.map((place) => {
                const spots = placeSpots(place, locale);
                const rel = getPlaceRelationForWork(place, currentWork.id);
                return (
                  <div key={place.id} className={s.workPlaceBlock}>
                    <button
                      type="button"
                      className={s.placeRow}
                      onClick={() => {
                        setMode("pilgrimage");
                        setWalking(false);
                        setWorkFilter("");
                        setRegionFilter("");
                        setCity("");
                        setPlaceKindFilter("all");
                        openPlace(place);
                      }}
                    >
                      <span className={s.kindDot} data-kind={place.kind} aria-hidden="true" />
                      <span>
                        {place[locale]}
                        <span className={s.catalogMeta}>
                          {placeRegion(place, locale)} ·{" "}
                          {place.public
                            ? placeDuration(place, locale)
                            : t("非公开 / 仅外部观察", "非公開・外観のみ", "Exterior only")}
                        </span>
                      </span>
                      <small>
                        {rel
                          ? RELATION_LABELS[rel.relation][locale]
                          : PLACE_KIND_LABELS[place.kind][locale]}
                      </small>
                    </button>
                    {rel && (
                      <div className={s.relationEvidenceBar}>
                        <span className={s.relationPill} data-rel={rel.relation}>
                          {RELATION_LABELS[rel.relation][locale]}
                          {rel.year ? ` · ${rel.year}` : ""}
                        </span>
                        <span className={s.relationNoteText}>
                          {relationNote(rel, locale)}
                        </span>
                        <Source href={rel.source} locale={locale} />
                      </div>
                    )}
                    {spots.length > 0 && (
                      <div className={s.spotsBox} style={{ marginTop: 4, marginBottom: 8 }}>
                        <div className={s.spotsTitle}>
                          {t("打卡与观察点", "観察・立ち寄りポイント", "KEY SPOTS")}
                        </div>
                        <ul className={s.spotsList}>
                          {spots.slice(0, 4).map((sp) => (
                            <li key={sp}>{sp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
              {currentWorkRoutes.length > 0 && (
                <>
                  <h3>{t("可走的主题路线", "関連巡礼・制作史ルート", "CURATED ROUTES")}</h3>
                  <div className={s.placeRouteList}>
                    {currentWorkRoutes.map(({ route, matchedCount }) => (
                      <button
                        key={route.id}
                        type="button"
                        className={s.placeRouteBtn}
                        onClick={() => startRoute(route.id)}
                      >
                        <Route size={14} aria-hidden="true" />
                        <span className={s.placeRouteText}>
                          <strong>{route[locale]}</strong>
                          <small>
                            {ROUTE_CATEGORY_LABELS[route.category][locale]} ·{" "}
                            {t(
                              `含本作 ${matchedCount} 站 / 共 ${route.stops.length} 站`,
                              `本作${matchedCount}地点 / 全${route.stops.length}地点`,
                              `${matchedCount} of ${route.stops.length} stops`,
                            )}{" "}
                            · {formatRouteDistance(route, locale)}
                          </small>
                        </span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </>
              )}
              {currentWorkPlaces.length > 0 && (
                <div className={s.leadActions} style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className={s.primaryAction}
                    onClick={() => exploreStages(currentWork)}
                  >
                    <Compass size={15} />
                    <span>{t("在地图查看全部关联地点", "地図で関連地点を見る", "View all places on map")}</span>
                  </button>
                </div>
              )}
            </>
          )}

          {/* Pilgrimage Site & Studio Dossier */}
          {currentPlace && (
            <>
              <div className={s.placeBadgeRow}>
                <span className={s.placeRegionPill}>
                  <MapPin size={11} aria-hidden="true" />
                  {placeRegion(currentPlace, locale)}
                </span>
                <span className={s.kindBadge} data-kind={currentPlace.kind}>
                  {PLACE_KIND_LABELS[currentPlace.kind][locale]}
                </span>
                <span className={s.formatPill}>
                  {currentPlace.precision === "site"
                    ? t("精确点位", "ピンポイント", "Exact spot")
                    : currentPlace.precision === "district"
                      ? t("街区范围", "エリア範囲", "District")
                      : t("城市级参考", "都市レベル", "City-level")}
                </span>
                <span className={s.formatPill}>
                  {currentPlace.public
                    ? t("公开可访", "公開施設・公道", "Publicly accessible")
                    : t("非公开 · 仅外部观察", "非公開・外観のみ", "Non-public / exterior only")}
                </span>
              </div>

              {currentPlace.precision === "city" && (
                <div className={s.cityPrecisionNotice} role="note">
                  <Info size={13} aria-hidden="true" />
                  <span>
                    {t(
                      "城市级定位说明：当前公开证据仅确证至该市域，图钉标注为城市参考坐标，并非单一建筑物精确位置。",
                      "都市レベルの注記：現時点の公式根拠は市域単位のため、ピンは都市代表座標を示します。",
                      "City-level precision: Verified sources confirm this municipality rather than a single building; the pin marks a city reference point.",
                    )}
                  </span>
                </div>
              )}

              <h2 id="anime-record" className={s.placeDrawerTitle}>
                {currentPlace[locale]}
              </h2>

              <div className={s.placeCoordRow}>
                <span className={s.original} style={{ margin: 0 }}>
                  <span lang="ja">{currentPlace.ja}</span> ·{" "}
                  {t(
                    `东经 ${currentPlace.coords[0].toFixed(3)}° · 北纬 ${currentPlace.coords[1].toFixed(3)}°`,
                    `東経 ${currentPlace.coords[0].toFixed(3)}°・北緯 ${currentPlace.coords[1].toFixed(3)}°`,
                    `${currentPlace.coords[0].toFixed(3)}°E, ${currentPlace.coords[1].toFixed(3)}°N`,
                  )}
                </span>
                <button
                  type="button"
                  className={s.copyCoordBtn}
                  onClick={() => copyPlaceCoords(currentPlace)}
                >
                  {copiedPlaceId === currentPlace.id ? (
                    <>
                      <Check size={12} aria-hidden="true" />
                      <span>{t("已复制", "コピー済", "Copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} aria-hidden="true" />
                      <span>{t("复制坐标", "座標コピー", "Copy coords")}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Pilgrimage Passport Check-in, Wishlist, Custom Trip & Share Link */}
              <div className={px.stampBar}>
                <button
                  type="button"
                  className={px.stampBtn}
                  aria-pressed={passport.places[currentPlace.id] === "visited"}
                  onClick={() => togglePlaceMark(currentPlace.id, "visited")}
                >
                  <Check size={13} />
                  <span>
                    {passport.places[currentPlace.id] === "visited"
                      ? t("已巡礼打卡 ✓", "巡礼済 ✓", "Visited ✓")
                      : t("已巡礼打卡", "巡礼スタンプ", "Mark Visited")}
                  </span>
                </button>
                <button
                  type="button"
                  className={`${px.stampBtn} ${px.stampBtnGold}`}
                  aria-pressed={passport.places[currentPlace.id] === "want"}
                  onClick={() => togglePlaceMark(currentPlace.id, "want")}
                >
                  <Bookmark size={13} />
                  <span>
                    {passport.places[currentPlace.id] === "want"
                      ? t("已标记想去", "行きたい登録済", "Saved to Wishlist")
                      : t("标记想去", "行きたい", "Want to Visit")}
                  </span>
                </button>
                <button
                  type="button"
                  className={px.stampBtn}
                  aria-pressed={passport.trip.includes(currentPlace.id)}
                  onClick={() => toggleTripStop(currentPlace.id)}
                >
                  {passport.trip.includes(currentPlace.id) ? <Check size={13} /> : <Plus size={13} />}
                  <span>
                    {passport.trip.includes(currentPlace.id)
                      ? t("已在我的行程", "マイ行程登録済", "In My Trip")
                      : t("加入我的行程", "マイ行程に追加", "Add to My Trip")}
                  </span>
                </button>
                <button
                  type="button"
                  className={px.stampBtn}
                  onClick={() =>
                    copyShareUrl(
                      { mode: "pilgrimage", place: currentPlace.id },
                      `place-${currentPlace.id}`,
                    )
                  }
                >
                  {recordLinkCopied === `place-${currentPlace.id}` ? (
                    <Check size={13} />
                  ) : (
                    <Share2 size={13} />
                  )}
                  <span>
                    {recordLinkCopied === `place-${currentPlace.id}`
                      ? t("已复制链接", "コピー済", "Link Copied")
                      : t("复制地点链接", "地点リンク共有", "Share Place")}
                  </span>
                </button>
              </div>

              {/* Real-World Pilgrimage Photo Gallery */}
              <PlaceGallery
                key={`drawer-${currentPlace.id}`}
                place={currentPlace}
                photos={getPlacePhotos(currentPlace.id)}
                locale={locale}
                onOpenLightbox={openPhotoLightbox}
              />

              {/* Practical Travel Fact Grid */}
              <dl className={s.placeFactGrid}>
                <div className={`${s.placeFactItem} ${s.placeFactFull}`}>
                  <dt>
                    <TrainFront size={12} aria-hidden="true" />
                    <span>{t("交通方式", "アクセス", "ACCESS")}</span>
                  </dt>
                  <dd>{placeAccess(currentPlace, locale)}</dd>
                </div>
                <div className={s.placeFactItem}>
                  <dt>
                    <Clock size={12} aria-hidden="true" />
                    <span>{t("建议时长", "所要目安", "DURATION")}</span>
                  </dt>
                  <dd>{placeDuration(currentPlace, locale)}</dd>
                </div>
                <div className={s.placeFactItem}>
                  <dt>
                    <Calendar size={12} aria-hidden="true" />
                    <span>{t("最佳季节", "ベストシーズン", "BEST SEASON")}</span>
                  </dt>
                  <dd>{placeSeason(currentPlace, locale)}</dd>
                </div>
                <div className={s.placeFactItem}>
                  <dt>
                    <MapPin size={12} aria-hidden="true" />
                    <span>{t("所在城市", "所在都市", "CITY")}</span>
                  </dt>
                  <dd>{placeCity(currentPlace, locale)}</dd>
                </div>
                <div className={s.placeFactItem}>
                  <dt>
                    <BookOpen size={12} aria-hidden="true" />
                    <span>{t("收录作品", "関連作品", "TITLES")}</span>
                  </dt>
                  <dd>
                    {t(
                      `${currentPlace.workIds.length} 部关联作品`,
                      `${currentPlace.workIds.length} 作品`,
                      `${currentPlace.workIds.length} linked titles`,
                    )}
                  </dd>
                </div>
              </dl>

              {/* Quick Navigation & City Actions */}
              <div className={s.leadActions} style={{ marginTop: 12 }}>
                <a
                  className={s.primaryAction}
                  href={
                    currentPlace.public
                      ? `https://www.google.com/maps/dir/?api=1&destination=${currentPlace.coords[1]},${currentPlace.coords[0]}&travelmode=${currentPlace.precision === "site" ? "walking" : "transit"}`
                      : `https://www.google.com/maps/search/?api=1&query=${currentPlace.coords[1]},${currentPlace.coords[0]}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation size={14} />
                  <span>
                    {!currentPlace.public && currentPlace.kind === "creation"
                      ? t("查看街区位置", "周辺地図を見る", "View area on map")
                      : currentPlace.precision === "site"
                        ? t("步行导航", "徒歩ルート", "Walking directions")
                        : t("地图导航", "ルート案内", "Map directions")}
                  </span>
                  <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  className={s.ghostAction}
                  onClick={() => {
                    const ids = new Set(
                      places
                        .filter((place) => place.cityEn === currentPlace.cityEn)
                        .flatMap((place) => place.workIds),
                    );
                    const first = timeline.find((event) => ids.has(event.work));
                    if (first) {
                      openEvent(first);
                      setHistoryCity(currentPlace.cityEn);
                      center(currentPlace, 10.5);
                    }
                  }}
                >
                  <BookOpen size={14} />
                  <span>
                    {t("同城作品", "この都市の作品", "Same-city titles")}
                  </span>
                </button>
              </div>

              {/* Overview & Scene-to-Reality Research */}
              <p className={s.synopsisFull} style={{ marginTop: 14 }}>
                {placeDetail(currentPlace, locale)}
              </p>

              {/* P1: Anime Scene ↔ Real Photo Comparison */}
              <SceneCompareCard
                key={`drawer-sc-${currentPlace.id}`}
                placeId={currentPlace.id}
                locale={locale}
              />

              {/* P2: Progressive Pilgrimage Field Info (collapsed by default) */}
              <PilgrimageIntelPanel
                key={`drawer-intel-${currentPlace.id}`}
                placeId={currentPlace.id}
                locale={locale}
              />

              {placeSceneNote(currentPlace, locale) && (
                <section className={s.placeResearchCard}>
                  <div className={s.placeCardTitle}>
                    <Camera size={13} aria-hidden="true" />
                    <span>{t("实景考据", "実景考証・舞台メモ", "SCENE & LOCATION NOTES")}</span>
                  </div>
                  <p className={s.placeCardBody}>{placeSceneNote(currentPlace, locale)}</p>
                </section>
              )}

              {placeProductionNote(currentPlace, locale) && (
                <section className={s.placeProductionCard}>
                  <div className={s.placeCardTitle}>
                    <Sparkles size={13} aria-hidden="true" />
                    <span>{t("创作与制作档案", "制作・取材記録", "PRODUCTION & SCOUTING RECORD")}</span>
                  </div>
                  <p className={s.placeCardBody}>{placeProductionNote(currentPlace, locale)}</p>
                </section>
              )}

              {placeHistoryNote(currentPlace, locale) && (
                <section className={s.placeHistoryCard}>
                  <div className={s.placeCardTitle}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>{t("历史沿革与迁址记录", "沿革・移転・閉館記録", "HISTORICAL TIMELINE")}</span>
                  </div>
                  <p className={s.placeCardBody}>{placeHistoryNote(currentPlace, locale)}</p>
                </section>
              )}

              {/* Numbered Check-in Camera Spots with Direct Map Links */}
              {placeSpots(currentPlace, locale).length > 0 && (
                <section className={s.spotsBox} style={{ marginTop: 14 }}>
                  <div className={s.spotsHeadRow}>
                    <span className={s.spotsTitle} style={{ marginBottom: 0 }}>
                      {t("打卡机位", "立ち寄りスポット", "KEY CHECK-IN SPOTS")}
                    </span>
                    <span className={s.spotsCount}>
                      {placeSpots(currentPlace, locale).length} {t("处", "カ所", "spots")}
                    </span>
                  </div>
                  <ol className={s.spotCardList}>
                    {placeSpots(currentPlace, locale).map((sp, idx) => {
                      const jaSpot = currentPlace.spotsJa[idx] || sp;
                      const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${jaSpot} ${currentPlace.cityJa}`,
                      )}`;
                      return (
                        <li key={sp} className={s.spotCardRow}>
                          <span className={s.spotIdx}>
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className={s.spotLabel}>{sp}</span>
                          <a
                            href={mapHref}
                            target="_blank"
                            rel="noreferrer"
                            className={s.spotMapLink}
                            aria-label={`${sp} — ${t("地图定位", "地図で見る", "Open in maps")}`}
                          >
                            <MapPin size={12} aria-hidden="true" />
                            <span>{t("定位", "地図", "Map")}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {/* Local Food, Souvenirs & Pilgrimage Etiquette */}
              {placeTips(currentPlace, locale) && (
                <section className={s.placeTipsCard}>
                  <div className={s.placeCardTitle}>
                    <Info size={13} aria-hidden="true" />
                    <span>{t("风物与贴士", "ご当地名物・巡礼マナー", "LOCAL FLAVOR & ETIQUETTE")}</span>
                  </div>
                  <p className={s.placeCardBody}>{placeTips(currentPlace, locale)}</p>
                </section>
              )}

              <div style={{ marginTop: 10 }}>
                <Source href={currentPlace.source} locale={locale} />
              </div>

              {/* Curated Pilgrimage Routes Including This Place */}
              {currentPlaceRoutes.length > 0 && (
                <>
                  <h3>{t("所属巡礼路线", "収録巡礼ルート", "FEATURED ROUTES")}</h3>
                  <div className={s.placeRouteList}>
                    {currentPlaceRoutes.map(({ route, stopIndex, optionalId }) => (
                      <button
                        key={route.id}
                        type="button"
                        className={s.placeRouteBtn}
                        onClick={() => {
                          const trail = trailById.get(route.id);
                          if (trail) {
                            openGuide({
                              trail,
                              stop: stopIndex,
                              optionalStops: optionalId ? [optionalId] : [],
                            });
                          } else {
                            startRoute(route.id);
                          }
                        }}
                      >
                        {trailById.get(route.id)?.transportMode === "drive_walk" ? (
                          <Car size={14} aria-hidden="true" />
                        ) : (
                          <Footprints size={14} aria-hidden="true" />
                        )}
                        <span className={s.placeRouteText}>
                          <strong>{route[locale]}</strong>
                          <small>
                            {optionalId
                              ? t("可选扩展站", "任意追加地点", "Optional stop")
                              : t(
                                  `第 ${stopIndex + 1} / ${route.stops.length} 站`,
                                  `第${stopIndex + 1} / ${route.stops.length}地点`,
                                  `Stop ${stopIndex + 1} of ${route.stops.length}`,
                                )}{" "}
                            · {formatRouteDistance(route, locale)}
                          </small>
                        </span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* Nearby Pilgrimage Sites (周边顺游) */}
              {nearbyPlaces.length > 0 && (
                <>
                  <h3>{t("周边顺游", "周辺の聖地", "NEARBY PILGRIMAGE SITES")}</h3>
                  <div className={s.nearbyGrid}>
                    {nearbyPlaces.map(({ place: near, km }) => (
                      <button
                        key={near.id}
                        type="button"
                        className={s.nearbyCard}
                        onClick={() => openPlace(near)}
                      >
                        <span className={s.nearbyHead}>
                          <strong>{near[locale]}</strong>
                          <span className={s.nearbyDist}>
                            {formatDistanceLabel(km, locale)}
                          </span>
                        </span>
                        <span className={s.nearbyMeta}>
                          {placeCity(near, locale)} ·{" "}
                          {t(
                            `${near.workIds.length} 部作品`,
                            `${near.workIds.length}作品`,
                            `${near.workIds.length} titles`,
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {placeGenealogyByEra.length > 0 && (
                <>
                  <h3>
                    {t("相关作品", "ゆかりの作品", "RELATED TITLES")}
                  </h3>
                  <div className={s.posterStrip}>
                    {placeGenealogyByEra
                      .flatMap((g) => g.items)
                      .slice(0, 12)
                      .map((work) => (
                        <div key={`gal-${work.id}`} className={s.posterStripCard}>
                          <WorkPoster
                            work={work}
                            locale={locale}
                            year={earliestYear.get(work.id)}
                            size="gallery"
                            onClick={() => showRecord({ kind: "work", id: work.id })}
                          />
                          <span className={s.posterStripYear}>
                            {earliestYear.get(work.id)}
                          </span>
                          <span className={s.posterStripCaption}>{work[locale]}</span>
                        </div>
                      ))}
                  </div>
                </>
              )}

              <h3>
                {t("时代沿革", "時代別作品", "BY ERA")}
              </h3>
              {placeGenealogyByEra.map(({ era: gEra, items }) => (
                <div
                  key={gEra.id}
                  className={s.genealogyGroup}
                  data-current-era={gEra.id === activeEra.id}
                >
                  <div className={s.genealogyEraTitle}>
                    <span>{gEra[locale]}</span>
                    <span>
                      {gEra.start}—{Math.min(2026, gEra.end)}
                    </span>
                  </div>
                  {items.map((work) => {
                    const ev = timeline.find((e) => e.work === work.id);
                    const rel = getPlaceRelationForWork(currentPlace, work.id);
                    return (
                      <div key={work.id} className={s.workPlaceBlock}>
                        <button
                          type="button"
                          className={s.placeRow}
                          onClick={() =>
                            ev ? openEvent(ev) : showRecord({ kind: "work", id: work.id })
                          }
                        >
                          <WorkPoster
                            work={work}
                            locale={locale}
                            year={earliestYear.get(work.id)}
                            size="thumb"
                          />
                          <span>
                            {work[locale]}
                            {(work.studio || work.dbScore || work.imdbScore || work.score) && (
                              <span className={s.catalogMeta}>
                                {[
                                  localizeStudio(work.studio, locale),
                                  work.dbScore
                                    ? `${t("豆瓣", "豆瓣", "Douban")} ${work.dbScore.toFixed(1)}`
                                    : undefined,
                                  work.imdbScore
                                    ? `${t("国际影评", "IMDb", "IMDb")} ${work.imdbScore.toFixed(1)}`
                                    : work.score
                                      ? `★ ${work.score.toFixed(1)}`
                                      : undefined,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                          </span>
                          <small>{rel?.year ?? work.premiere ?? earliestYear.get(work.id)}</small>
                        </button>
                        {rel && (
                          <div className={s.relationEvidenceBar}>
                            <span className={s.relationPill} data-rel={rel.relation}>
                              {RELATION_LABELS[rel.relation][locale]}
                            </span>
                            <span className={s.relationNoteText}>
                              {relationNote(rel, locale)}
                            </span>
                            <Source href={rel.source} locale={locale} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          )}
        </div>
      </dialog>

      {/* Dedicated Top-Layer Fullscreen High-Res Poster Lightbox */}
      <dialog
        ref={lightboxDialog}
        className={s.lightboxDialog}
        aria-label={lightboxWork ? lightboxWork[locale] : t("高清海报预览", "ポスター拡大表示", "Full poster view")}
        onClose={() => {
          if (!lightboxDialog.current?.open) setLightboxWork(null);
        }}
      >
        {lightboxWork && (lightboxWork.posterLarge ?? lightboxWork.poster) && (
          <div className={s.lightbox} onClick={() => setLightboxWork(null)}>
            <button
              type="button"
              className={s.lightboxClose}
              aria-label={t("关闭海报预览", "ポスターを閉じる", "Close poster view")}
              onClick={() => setLightboxWork(null)}
            >
              <X size={20} />
            </button>
            <div className={s.lightboxCard} onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxWork.posterLarge ?? lightboxWork.poster}
                alt={lightboxWork[locale]}
                className={s.lightboxImg}
                referrerPolicy="no-referrer"
              />
              <div className={s.lightboxCaption}>
                <strong>{lightboxWork[locale]}</strong>
                <span>
                  {[
                    lightboxWork.ja !== lightboxWork[locale] ? lightboxWork.ja : undefined,
                    lightboxWork.premiere ?? earliestYear.get(lightboxWork.id),
                    localizeStudio(lightboxWork.studio, locale),
                    lightboxWork.dbScore
                      ? `${t("豆瓣", "豆瓣", "Douban")} ${lightboxWork.dbScore.toFixed(1)}`
                      : lightboxWork.score
                        ? `★ ${lightboxWork.score.toFixed(1)}`
                        : undefined,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* Dedicated Top-Layer Fullscreen Real-World Place Photo Lightbox */}
      <dialog
        ref={photoLightboxDialog}
        className={s.lightboxDialog}
        aria-label={
          photoLightbox
            ? `${photoLightbox.place[locale]} — ${t("实景大图预览", "実景写真プレビュー", "Full photo view")}`
            : t("实景大图预览", "実景写真プレビュー", "Full photo view")
        }
        onClose={() => {
          if (!photoLightboxDialog.current?.open) setPhotoLightbox(null);
        }}
      >
        {photoLightbox && photoLightbox.photos[photoLightbox.index] && (() => {
          const curPhoto = photoLightbox.photos[photoLightbox.index];
          return (
            <div className={s.lightbox} onClick={() => setPhotoLightbox(null)}>
              <button
                type="button"
                className={s.lightboxClose}
                aria-label={t("关闭实景大图", "写真を閉じる", "Close photo view")}
                onClick={() => setPhotoLightbox(null)}
              >
                <X size={20} />
              </button>

              {photoLightbox.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${s.photoLightboxNav} ${s.photoLightboxPrev}`}
                    aria-label={t("上一张", "前へ", "Previous")}
                    onClick={(e) => {
                      e.stopPropagation();
                      stepPhotoLightbox(-1);
                    }}
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    className={`${s.photoLightboxNav} ${s.photoLightboxNext}`}
                    aria-label={t("下一张", "次へ", "Next")}
                    onClick={(e) => {
                      e.stopPropagation();
                      stepPhotoLightbox(1);
                    }}
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}

              <div className={s.photoLightboxCard} onClick={(e) => e.stopPropagation()}>
                <div className={s.photoLightboxStage}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={curPhoto.url}
                    src={curPhoto.url}
                    alt={curPhoto[locale]}
                    className={s.photoLightboxImg}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className={s.lightboxCaption}>
                  <strong>{curPhoto[locale]}</strong>
                  <span>
                    {photoLightbox.place[locale]} · {photoLightbox.index + 1} /{" "}
                    {photoLightbox.photos.length}
                    <a
                      href={getCommonsFileUrl(curPhoto.file)}
                      target="_blank"
                      rel="noreferrer"
                      className={s.photoLightboxSource}
                    >
                      <span>{curPhoto.credit ?? t("维基共享资源原图", "Wikimedia Commons", "Wikimedia Commons")}</span>
                      <ExternalLink size={11} />
                    </a>
                  </span>
                </div>
                {photoLightbox.photos.length > 1 && (
                  <div className={s.photoLightboxThumbs}>
                    {photoLightbox.photos.map((ph, idx) => (
                      <button
                        key={ph.url}
                        type="button"
                        className={s.photoLightboxThumb}
                        data-active={idx === photoLightbox.index}
                        aria-label={`${idx + 1}. ${ph[locale]}`}
                        onClick={() =>
                          setPhotoLightbox((cur) => (cur ? { ...cur, index: idx } : cur))
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ph.url}
                          alt={ph[locale]}
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </dialog>

      {passportOpen && (
        <PassportModal
          open={passportOpen}
          tab={passportTab}
          onTabChange={setPassportTab}
          onClose={() => setPassportOpen(false)}
          locale={locale}
          theme={theme}
          passport={passport}
          places={places}
          works={works}
          earliestYear={earliestYear}
          routes={pilgrimageRoutes}
          onSelectPlace={(pl) => {
            setPassportOpen(false);
            setMode("pilgrimage");
            openPlace(pl, true);
          }}
          onSelectWork={(wid) => {
            setPassportOpen(false);
            showRecord({ kind: "work", id: wid });
          }}
          onSelectStudio={(studio) => {
            setPassportOpen(false);
            applyStudioFilter(studio);
          }}
          onSelectPrefecture={(regionKey, sample) => {
            setPassportOpen(false);
            setMode("pilgrimage");
            setWalking(false);
            setWorkFilter("");
            setRegionFilter(regionKey);
            setCity(sample?.cityEn ?? "");
            setSheet("half");
            if (sample) {
              setPlaceId(sample.id);
              center(sample, 10.2);
            }
          }}
          onPreviewCustomTrip={() => {
            setSharedTripIds(null);
            setSharedTripName(undefined);
            startRoute(CUSTOM_TRIP_ROUTE_ID);
          }}
        />
      )}
    </article>
  );
}

function TimeEdge({
  side,
  from,
  to,
  years,
  locale,
  onCrop,
  onReset,
}: {
  side: "start" | "end";
  from: number;
  to: number;
  years: number[];
  locale: AtlasLocale;
  onCrop: (year: number) => void;
  onReset: () => void;
}) {
  const gesture = useRef<{ x: number; width: number } | null>(null);
  const value = side === "start" ? from : to;
  const [pending, setPending] = useState<number | null>(null);
  const label =
    locale === "zh"
      ? side === "start"
        ? "调整起始年份"
        : "调整结束年份"
      : locale === "ja"
        ? side === "start"
          ? "開始年を調整"
          : "終了年を調整"
        : side === "start"
          ? "Adjust start year"
          : "Adjust end year";

  return (
    <button
      type="button"
      className={s.edge}
      data-side={side}
      role="slider"
      aria-label={label}
      aria-valuemin={years[0]}
      aria-valuemax={years[years.length - 1]}
      aria-valuenow={pending ?? value}
      onDoubleClick={onReset}
      onPointerDown={(e) => {
        gesture.current = {
          x: e.clientX,
          width: e.currentTarget.parentElement!.clientWidth,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const g = gesture.current;
        if (g) {
          const y = value + Math.round(((e.clientX - g.x) / g.width) * (to - from));
          setPending(
            Math.max(
              side === "end" ? from + 1 : years[0],
              Math.min(side === "start" ? to - 1 : years[years.length - 1], y),
            ),
          );
        }
      }}
      onPointerUp={() => {
        if (pending !== null) onCrop(pending);
        gesture.current = null;
        setPending(null);
      }}
      onPointerCancel={() => {
        gesture.current = null;
        setPending(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Home") {
          e.preventDefault();
          onReset();
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next =
            e.key === "ArrowRight"
              ? years.find((y) => y > value)
              : [...years].reverse().find((y) => y < value);
          if (next !== undefined) onCrop(next);
        }
      }}
    >
      {pending !== null && <span>{pending}</span>}
    </button>
  );
}

function Source({ href, locale }: { href: string; locale: AtlasLocale }) {
  return (
    <a className={s.source} href={href} target="_blank" rel="noreferrer">
      {locale === "zh" ? "资料来源" : locale === "ja" ? "出典" : "Source"}{" "}
      <ExternalLink size={12} />
    </a>
  );
}
