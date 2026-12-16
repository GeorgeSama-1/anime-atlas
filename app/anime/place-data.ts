import walkGeometry from "./uji-path.json";
import placesCatalog from "./places-catalog.json";
import routesCatalog from "./routes-catalog.json";

export type PlaceKind = "stage" | "creation" | "culture";

export type PlaceRelationType =
  | "on_screen"
  | "stage_model"
  | "location_scout"
  | "production"
  | "memorial"
  | "collab";

export type PlaceWorkRelation = {
  workId: string;
  relation: PlaceRelationType;
  year?: number;
  noteZh: string;
  noteJa: string;
  noteEn: string;
  source: string;
  sourceTitle?: string;
};

export type AnimePlace = {
  id: string;
  workIds: string[];
  kind: PlaceKind;
  zh: string;
  en: string;
  ja: string;
  cityZh: string;
  cityJa: string;
  cityEn: string;
  regionZh: string;
  regionJa: string;
  regionEn: string;
  coords: [number, number];
  precision: "city" | "district" | "site";
  public: boolean;
  detailZh: string;
  detailJa: string;
  detailEn: string;
  accessZh: string;
  accessJa: string;
  accessEn: string;
  durationZh: string;
  durationJa: string;
  durationEn: string;
  seasonZh: string;
  seasonJa: string;
  seasonEn: string;
  sceneNoteZh: string;
  sceneNoteJa: string;
  sceneNoteEn: string;
  productionNoteZh?: string;
  productionNoteJa?: string;
  productionNoteEn?: string;
  historyNoteZh?: string;
  historyNoteJa?: string;
  historyNoteEn?: string;
  tipsZh: string;
  tipsJa: string;
  tipsEn: string;
  spotsZh: string[];
  spotsJa: string[];
  spotsEn: string[];
  source: string;
  relations?: PlaceWorkRelation[];
};

export type RouteCategory = "walk" | "transit" | "production";

export type RouteStopNote = {
  zh: string;
  ja: string;
  en: string;
};

export type PilgrimageRoute = {
  id: string;
  category: RouteCategory;
  isIntercity: boolean;
  zh: string;
  ja: string;
  en: string;
  themeZh: string;
  themeJa: string;
  themeEn: string;
  distanceZh: string;
  distanceJa: string;
  distanceEn: string;
  transitZh: string;
  transitJa: string;
  transitEn: string;
  stops: string[];
  useUjiPath?: boolean;
  stopNotes?: Record<string, RouteStopNote>;
};

export const PLACE_KIND_LABELS: Record<
  PlaceKind,
  { zh: string; ja: string; en: string }
> = {
  stage: { zh: "作品舞台", ja: "作品舞台", en: "Story Stage" },
  creation: { zh: "制作与采风", ja: "制作・取材地", en: "Production" },
  culture: { zh: "纪念与文化", ja: "記念・文化施設", en: "Culture & Archive" },
};

export const RELATION_LABELS: Record<
  PlaceRelationType,
  { zh: string; ja: string; en: string }
> = {
  on_screen: { zh: "镜头中出现", ja: "作中に登場", en: "On Screen" },
  stage_model: { zh: "官方舞台原型", ja: "公式舞台モデル", en: "Stage Model" },
  location_scout: { zh: "主创采风", ja: "ロケハン・取材", en: "Location Scout" },
  production: { zh: "实际参与制作", ja: "実制作拠点", en: "Produced Here" },
  memorial: { zh: "纪念展示", ja: "記念展示・顕彰", en: "Memorial & Exhibit" },
  collab: { zh: "地方联动", ja: "地域コラボ", en: "Local Collab" },
};

export const ROUTE_CATEGORY_LABELS: Record<
  RouteCategory,
  { zh: string; ja: string; en: string }
> = {
  walk: { zh: "城市步行", ja: "街歩き", en: "Urban Walk" },
  transit: { zh: "公共交通", ja: "鉄道・広域", en: "Rail & Transit" },
  production: { zh: "制作史专题", ja: "制作史特集", en: "Studio History" },
};

const guide = "https://www.keihan.co.jp/euphonium/assets/img/pamphlet.pdf";

// Align portrait pins and exported waypoints with the actual pedestrian entrances.
const trailPins: Record<string, [number, number]> = {
  "shinanomachi-pedestrian-bridge": [139.71973, 35.67952],
  shinjuku: [139.72336, 35.6851],
};

export const places: AnimePlace[] = (placesCatalog as unknown as AnimePlace[]).map(
  (place) => trailPins[place.id] ? { ...place, coords: trailPins[place.id] } : place,
);

export const pilgrimageRoutes: PilgrimageRoute[] =
  routesCatalog as unknown as PilgrimageRoute[];

export const ujiWalk = {
  stops: ["keihan-uji", "uji-bridge", "kumiko-bench", "asagiri"],
  path: walkGeometry.map(([lon, lat]): [number, number] => [lon, lat]),
  source: guide,
  directions:
    "https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=34.894304,135.806705&waypoints=34.892951,135.806245%7C34.889600,135.808384&destination=34.890208,135.809410",
};
