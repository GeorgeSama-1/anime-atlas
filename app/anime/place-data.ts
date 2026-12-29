import placesCatalog from "./places-catalog.json";
import { trailPinOverrides, type AnimePlace } from "./place-meta";

export * from "./place-meta";

export const places: AnimePlace[] = (placesCatalog as unknown as AnimePlace[]).map(
  (place) =>
    trailPinOverrides[place.id]
      ? { ...place, coords: trailPinOverrides[place.id] }
      : place,
);
