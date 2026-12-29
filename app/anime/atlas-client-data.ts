import chronicleLite from "./chronicle-lite.json";
import placesLite from "./places-lite.json";
import type { ChronicleEvent, ChronicleWork } from "./chronicle-archive";
import { trailPinOverrides, type AnimePlace } from "./place-meta";

export type LiteAnimePlace = AnimePlace & {
  firstRelYear?: number;
  _lite?: true;
};

export const liteWorks: ChronicleWork[] = chronicleLite.works as ChronicleWork[];
export const liteEvents: ChronicleEvent[] = chronicleLite.events as ChronicleEvent[];

export const litePlaces: LiteAnimePlace[] = (
  placesLite as unknown as Array<Partial<LiteAnimePlace> & Pick<AnimePlace, "id" | "coords">>
).map((raw) => ({
  detailZh: "",
  detailJa: "",
  detailEn: "",
  accessZh: "",
  accessJa: "",
  accessEn: "",
  seasonZh: "",
  seasonJa: "",
  seasonEn: "",
  sceneNoteZh: "",
  sceneNoteJa: "",
  sceneNoteEn: "",
  tipsZh: "",
  tipsJa: "",
  tipsEn: "",
  spotsZh: [],
  spotsJa: [],
  spotsEn: [],
  ...raw,
  coords: trailPinOverrides[raw.id] ?? raw.coords,
  _lite: true,
}) as LiteAnimePlace);

let fullChroniclePromise: Promise<{ works: ChronicleWork[]; events: ChronicleEvent[] }> | null = null;
let fullPlacesPromise: Promise<AnimePlace[]> | null = null;

/**
 * Lazy-loads the full canonical chronicle.json (including synopses, cast, tags,
 * honors, orig/music credits, and large posters) in a separate async chunk.
 */
export function loadFullChronicle(): Promise<{
  works: ChronicleWork[];
  events: ChronicleEvent[];
}> {
  if (!fullChroniclePromise) {
    fullChroniclePromise = import("./chronicle.json").then((mod) => {
      const cat = (mod.default ?? mod) as {
        works: ChronicleWork[];
        events: ChronicleEvent[];
      };
      return { works: cat.works, events: cat.events };
    });
  }
  return fullChroniclePromise;
}

/**
 * Lazy-loads the full canonical places-catalog.json (including relations,
 * scene notes, access/season/tips copy, and camera spots) in a separate async chunk.
 */
export function loadFullPlaces(): Promise<AnimePlace[]> {
  if (!fullPlacesPromise) {
    fullPlacesPromise = import("./places-catalog.json").then((mod) => {
      const raw = (mod.default ?? mod) as unknown as AnimePlace[];
      return raw.map((place) =>
        trailPinOverrides[place.id]
          ? { ...place, coords: trailPinOverrides[place.id] }
          : place,
      );
    });
  }
  return fullPlacesPromise;
}
