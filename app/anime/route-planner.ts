import type { AtlasLocale } from "./era-meta";
import { ujiWalk, type AnimePlace, type PilgrimageRoute } from "./place-meta";
import {
  computeTrailPlan,
  formatMinutesRange,
  walkingDistance,
  type CityTrail,
  type LocalizedText,
} from "./city-trails";
import { getPilgrimageIntel, type NearbySpot } from "./pilgrimage-intel";
import {
  buildGoogleMapsTripUrl,
  computeTripStats,
  formatTripDuration,
} from "./trip-export";
import { haversineKm } from "./quiz-data";

export type RouteDiningSpot = {
  placeId: string;
  placeName: LocalizedText;
  spot: NearbySpot;
};

export type RouteSkipSuggestion = {
  placeId: string;
  placeName: LocalizedText;
  reason: LocalizedText;
  extraMinutes?: number;
};

export type RouteGoogleMapsAction = {
  url: string;
  mode: "walking" | "driving" | "transit";
  multiStop: boolean;
  truncated: boolean;
  transitWaypointNote?: LocalizedText;
};

export type RouteExecutionPlan = {
  durationLabel: string;
  walkDistanceLabel: string;
  stopCount: number;
  diningSpots: RouteDiningSpot[];
  skipSuggestions: RouteSkipSuggestion[];
  googleMaps: RouteGoogleMapsAction;
};

function localizedPlaceName(place: AnimePlace): LocalizedText {
  return { zh: place.zh, ja: place.ja, en: place.en };
}

/**
 * Builds a multi-waypoint Google Maps action for any route (curated trail,
 * 30 themed routes, or custom trip), respecting Google Maps URL limits:
 * - walking / driving support up to 11 stops (origin + 9 waypoints + destination)
 * - transit does not support intermediate waypoints on web URLs
 */
export function buildRouteGoogleMapsAction(
  route: PilgrimageRoute,
  stops: readonly AnimePlace[],
  activeTrail?: CityTrail | null,
): RouteGoogleMapsAction {
  if (route.useUjiPath && stops.length === ujiWalk.stops.length) {
    return {
      url: ujiWalk.directions,
      mode: "walking",
      multiStop: true,
      truncated: false,
    };
  }

  if (stops.length <= 1) {
    const single = buildGoogleMapsTripUrl([...stops], "walking");
    return {
      url: single.url,
      mode: "walking",
      multiStop: false,
      truncated: false,
    };
  }

  const stats = computeTripStats([...stops]);
  const isDrive = activeTrail?.transportMode === "drive_walk";
  const isWalkable =
    activeTrail?.transportMode === "walk" ||
    (!activeTrail && !route.isIntercity && stats.totalKm <= 8);

  if (isDrive) {
    const res = buildGoogleMapsTripUrl([...stops], "driving");
    return {
      url: res.url,
      mode: "driving",
      multiStop: true,
      truncated: res.truncated,
    };
  }

  if (isWalkable) {
    const res = buildGoogleMapsTripUrl([...stops], "walking");
    return {
      url: res.url,
      mode: "walking",
      multiStop: true,
      truncated: res.truncated,
    };
  }

  // Intercity or transit+walk routes: Google Maps transit ignores waypoints,
  // so link origin -> destination in transit mode and note leg-by-leg navigation.
  const first = stops[0];
  const last = stops[stops.length - 1];
  const params = new URLSearchParams({
    api: "1",
    origin: `${first.coords[1].toFixed(6)},${first.coords[0].toFixed(6)}`,
    destination: `${last.coords[1].toFixed(6)},${last.coords[0].toFixed(6)}`,
    travelmode: "transit",
  });
  return {
    url: `https://www.google.com/maps/dir/?${params.toString()}`,
    mode: "transit",
    multiStop: false,
    truncated: stops.length > 2,
    transitWaypointNote: {
      zh: "公共交通模式下 Google Maps 仅支持起终点，中间站点可点击各站「导航本站」或导出 GPX/KML。",
      ja: "公共交通モードではGoogleマップが出発地〜目的地のみ対応します。途中地点は各スポット案内またはGPX/KMLをご利用ください。",
      en: "Google Maps transit mode only links origin to destination; use per-stop navigation or GPX/KML for intermediate stops.",
    },
  };
}

/**
 * Computes an actionable pilgrimage plan (duration, walk distance, dining spots,
 * skip suggestions, and Google Maps navigation) for ANY route.
 */
export function buildRouteExecutionPlan(
  route: PilgrimageRoute,
  stops: readonly AnimePlace[],
  locale: AtlasLocale,
  activeTrail?: CityTrail | null,
  enabledOptionalIds?: readonly string[],
): RouteExecutionPlan {
  const stats = computeTripStats([...stops]);
  let durationLabel: string;
  let walkDistanceLabel: string;

  if (activeTrail) {
    const plan = computeTrailPlan(activeTrail, new Set(enabledOptionalIds ?? []));
    durationLabel = formatMinutesRange(plan.durationRange, locale);
    if (activeTrail.transportMode === "drive_walk" && plan.drivingKm > 0) {
      walkDistanceLabel =
        locale === "zh"
          ? `驾车约 ${plan.drivingKm.toFixed(0)} km`
          : locale === "ja"
            ? `車 約${plan.drivingKm.toFixed(0)}km`
            : `~${plan.drivingKm.toFixed(0)} km drive`;
    } else if (plan.walkingMeters > 0) {
      walkDistanceLabel =
        locale === "zh"
          ? `步行 ${walkingDistance(plan.walkingMeters)}`
          : locale === "ja"
            ? `徒歩 ${walkingDistance(plan.walkingMeters)}`
            : `${walkingDistance(plan.walkingMeters)} walk`;
    } else {
      walkDistanceLabel =
        locale === "zh" ? "短距步行" : locale === "ja" ? "短距離徒歩" : "Short walk";
    }
  } else {
    durationLabel = formatTripDuration(stats.estimatedMinutes, locale);
    if (stats.totalKm < 1) {
      const m = Math.max(100, Math.round((stats.totalKm * 1000) / 50) * 50);
      walkDistanceLabel =
        locale === "zh" ? `直线约 ${m} 米` : locale === "ja" ? `約${m}m` : `~${m} m`;
    } else {
      const kmStr = stats.totalKm < 10 ? stats.totalKm.toFixed(1) : Math.round(stats.totalKm).toString();
      walkDistanceLabel = !route.isIntercity
        ? locale === "zh"
          ? `步行约 ${kmStr} km`
          : locale === "ja"
            ? `徒歩 約${kmStr}km`
            : `~${kmStr} km walk`
        : locale === "zh"
          ? `跨区约 ${kmStr} km`
          : locale === "ja"
            ? `総距離 約${kmStr}km`
            : `~${kmStr} km total`;
    }
  }

  // Aggregate dining/cafe/shop intel across all stops on the route (deduped by spot name)
  const diningSpots: RouteDiningSpot[] = [];
  const seenDining = new Set<string>();
  const allRelevantPlaceIds = new Set<string>(stops.map((s) => s.id));
  if (activeTrail) {
    for (const v of activeTrail.visits) allRelevantPlaceIds.add(v.id);
  }
  const stopById = new Map(stops.map((s) => [s.id, s]));

  for (const pid of allRelevantPlaceIds) {
    const intel = getPilgrimageIntel(pid);
    if (!intel?.nearbySpots?.length) continue;
    const place = stopById.get(pid);
    const placeName: LocalizedText = place
      ? localizedPlaceName(place)
      : activeTrail?.visits.find((v) => v.id === pid)?.name ?? { zh: pid, ja: pid, en: pid };
    for (const spot of intel.nearbySpots) {
      const key = `${pid}:${spot.name.en}`;
      if (seenDining.has(key)) continue;
      seenDining.add(key);
      diningSpots.push({ placeId: pid, placeName, spot });
    }
  }

  // Build skip / pacing suggestions
  const skipSuggestions: RouteSkipSuggestion[] = [];
  const seenSkip = new Set<string>();

  if (activeTrail) {
    for (const v of activeTrail.visits) {
      if (v.priority === "optional" && !seenSkip.has(v.id)) {
        seenSkip.add(v.id);
        const extra = v.stay + (v.arrival?.minutes ?? 0) + (v.returnMinutes ?? 0);
        skipSuggestions.push({
          placeId: v.id,
          placeName: v.name,
          extraMinutes: extra,
          reason: v.optionalHint ?? {
            zh: "可选扩展站：时间紧凑或体力有限时可跳过，不影响主线。",
            ja: "任意の拡張スポット：時間や体力に余裕がない場合は省略可能です。",
            en: "Optional extension: skip if short on time or energy without breaking the core loop.",
          },
        });
      }
    }
  }

  for (let i = 0; i < stops.length; i++) {
    const st = stops[i];
    if (seenSkip.has(st.id)) continue;
    if (!st.public) {
      seenSkip.add(st.id);
      skipSuggestions.push({
        placeId: st.id,
        placeName: localizedPlaceName(st),
        reason: {
          zh: "非公开场所（仅外部公道远观）：赶时间时可优先跳过，留给可入内或高机位圣地。",
          ja: "非公開施設（公道からの外観のみ）：時間がない場合は省略しても巡礼体験を損ねません。",
          en: "Exterior-only non-public site: easy stop to skip when tight on time.",
        },
      });
      continue;
    }
    if (i === stops.length - 1 && stops.length >= 4) {
      const prevDist = haversineKm(stops[i - 1].coords, st.coords);
      if (prevDist >= 12) {
        seenSkip.add(st.id);
        skipSuggestions.push({
          placeId: st.id,
          placeName: localizedPlaceName(st),
          reason: {
            zh: `距上一站约 ${Math.round(prevDist)} km：半日游可在此前收尾，留待次日顺游。`,
            ja: `前の地点から約${Math.round(prevDist)}km離れています：半日日程なら手前で切り上げ可能。`,
            en: `~${Math.round(prevDist)} km from the previous stop: good place to cut short on a half-day schedule.`,
          },
        });
      }
    }
  }

  return {
    durationLabel,
    walkDistanceLabel,
    stopCount: stops.length,
    diningSpots: diningSpots.slice(0, 6),
    skipSuggestions: skipSuggestions.slice(0, 4),
    googleMaps: buildRouteGoogleMapsAction(route, stops, activeTrail),
  };
}
