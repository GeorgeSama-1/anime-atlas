import type { AtlasLocale } from "./era-meta";
import type { AnimePlace } from "./place-data";
import { getPlacePhotos, type PlacePhoto } from "./place-photos";
import { haversineKm } from "./quiz-data";

export const DEFAULT_NEARBY_RADIUS_KM = 3;
export const DEFAULT_NEARBY_VISIBLE_COUNT = 6;

export type NearbyPlaceItem = {
  place: AnimePlace;
  km: number;
  walkMinutes: number;
  sameWork: boolean;
  previewWorkIds: string[];
  photo?: PlacePhoto;
};

/**
 * Finds other pilgrimage sites strictly within `radiusKm` (default 3 km) of `current`,
 * excluding `current` itself and sorted strictly ascending by geodesic distance.
 */
export function findNearbyPlaces(
  current: AnimePlace,
  allPlaces: readonly AnimePlace[],
  options?: { radiusKm?: number; limit?: number },
): NearbyPlaceItem[] {
  const radiusKm = options?.radiusKm ?? DEFAULT_NEARBY_RADIUS_KM;
  const currentWorkSet = new Set(current.workIds);

  const matches: NearbyPlaceItem[] = [];
  for (const other of allPlaces) {
    if (other.id === current.id) continue;
    const km = haversineKm(current.coords, other.coords);
    if (!Number.isFinite(km) || km > radiusKm) continue;

    const shared = other.workIds.filter((wid) => currentWorkSet.has(wid));
    const distinct = other.workIds.filter((wid) => !currentWorkSet.has(wid));
    const sameWork = shared.length > 0;
    const previewWorkIds = [...(distinct.length > 0 ? distinct : shared), ...shared]
      .filter((wid, idx, arr) => arr.indexOf(wid) === idx)
      .slice(0, 2);

    const walkMinutes = Math.max(1, Math.round((km / 4.5) * 60));
    const photos = getPlacePhotos(other.id);

    matches.push({
      place: other,
      km,
      walkMinutes,
      sameWork,
      previewWorkIds,
      photo: photos[0],
    });
  }

  matches.sort((a, b) => a.km - b.km || a.place.id.localeCompare(b.place.id));
  if (typeof options?.limit === "number" && options.limit >= 0) {
    return matches.slice(0, options.limit);
  }
  return matches;
}

export function formatNearbyDistance(km: number, locale: AtlasLocale): string {
  if (km < 0.05) {
    return locale === "zh" ? "< 50 米" : locale === "ja" ? "50m未満" : "< 50 m";
  }
  if (km < 1) {
    const meters = Math.round((km * 1000) / 10) * 10;
    return locale === "zh" ? `${meters} 米` : locale === "ja" ? `${meters}m` : `${meters} m`;
  }
  const rounded = km.toFixed(1);
  return locale === "zh" ? `${rounded} 公里` : locale === "ja" ? `${rounded}km` : `${rounded} km`;
}
