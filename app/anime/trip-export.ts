import type { AtlasLocale } from "./era-meta";
import type { AnimePlace } from "./place-data";
import { haversineKm } from "./quiz-data";

export type TripStats = {
  stopCount: number;
  totalKm: number;
  segmentKms: number[];
  estimatedMinutes: number;
  prefectureCount: number;
  isIntercity: boolean;
};

function parsePlaceDurationMinutes(place: AnimePlace): number {
  const text = place.durationEn || place.durationZh || "";
  const hourRange = text.match(/(\d+(?:\.\d+)?)\s*[-–—~]\s*(\d+(?:\.\d+)?)\s*(?:h|hr|hours?|小时)/i);
  if (hourRange) {
    return Math.round(((Number(hourRange[1]) + Number(hourRange[2])) / 2) * 60);
  }
  const singleHour = text.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hours?|小时)/i);
  if (singleHour) {
    return Math.round(Number(singleHour[1]) * 60);
  }
  const minRange = text.match(/(\d+)\s*[-–—~]\s*(\d+)\s*(?:m|min|minutes?|分钟)/i);
  if (minRange) {
    return Math.round((Number(minRange[1]) + Number(minRange[2])) / 2);
  }
  const singleMin = text.match(/(\d+)\s*(?:m|min|minutes?|分钟)/i);
  if (singleMin) {
    return Number(singleMin[1]);
  }
  return place.precision === "site" ? 45 : place.precision === "district" ? 90 : 120;
}

export function computeTripStats(stops: AnimePlace[]): TripStats {
  if (stops.length === 0) {
    return {
      stopCount: 0,
      totalKm: 0,
      segmentKms: [],
      estimatedMinutes: 0,
      prefectureCount: 0,
      isIntercity: false,
    };
  }
  const segmentKms: number[] = [];
  let totalKm = 0;
  let transitMinutes = 0;
  for (let i = 1; i < stops.length; i++) {
    const km = haversineKm(stops[i - 1].coords, stops[i].coords);
    segmentKms.push(km);
    totalKm += km;
    // Estimate transit: walking (< 2.5km @ 4km/h), urban rail (< 30km @ 25km/h + 10m), intercity rail (>= 30km @ 85km/h + 20m)
    if (km < 2.5) {
      transitMinutes += Math.max(5, Math.round((km / 4) * 60));
    } else if (km < 30) {
      transitMinutes += Math.round(10 + (km / 25) * 60);
    } else {
      transitMinutes += Math.round(20 + (km / 85) * 60);
    }
  }
  const visitMinutes = stops.reduce((sum, p) => sum + parsePlaceDurationMinutes(p), 0);
  const prefectures = new Set(stops.map((s) => s.regionEn));
  const cities = new Set(stops.map((s) => s.cityEn));
  const isIntercity = totalKm > 22 || cities.size > 1;

  return {
    stopCount: stops.length,
    totalKm,
    segmentKms,
    estimatedMinutes: visitMinutes + transitMinutes,
    prefectureCount: prefectures.size,
    isIntercity,
  };
}

export function formatTripDuration(minutes: number, locale: AtlasLocale): string {
  if (minutes <= 0) {
    return locale === "zh" ? "0 分钟" : locale === "ja" ? "0分" : "0m";
  }
  const hours = Math.floor(minutes / 60);
  const rem = Math.round((minutes % 60) / 10) * 10;
  const adjH = rem === 60 ? hours + 1 : hours;
  const adjM = rem === 60 ? 0 : rem;
  if (adjH >= 10) {
    const days = Math.max(1, Math.round(adjH / 8));
    return locale === "zh"
      ? `约 ${days} 天（${adjH} 小时）`
      : locale === "ja"
        ? `約${days}日（${adjH}時間）`
        : `~${days}d (${adjH}h)`;
  }
  if (adjH === 0) {
    return locale === "zh" ? `约 ${adjM} 分钟` : locale === "ja" ? `約${adjM}分` : `~${adjM}m`;
  }
  if (adjM === 0) {
    return locale === "zh" ? `约 ${adjH} 小时` : locale === "ja" ? `約${adjH}時間` : `~${adjH}h`;
  }
  return locale === "zh"
    ? `约 ${adjH} 小时 ${adjM} 分`
    : locale === "ja"
      ? `約${adjH}時間${adjM}分`
      : `~${adjH}h ${adjM}m`;
}

/**
 * Optimizes stop order keeping the first stop as anchor using Nearest Neighbor + 2-opt refinement.
 */
export function optimizeTripOrder(stops: AnimePlace[]): AnimePlace[] {
  if (stops.length <= 2) return [...stops];
  const remaining = stops.slice(1);
  const ordered: AnimePlace[] = [stops[0]];

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current.coords, remaining[i].coords);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  // Open-path 2-opt refinement (keeps index 0 fixed)
  if (ordered.length >= 4) {
    let improved = true;
    let guard = 0;
    while (improved && guard < 40) {
      improved = false;
      guard += 1;
      for (let i = 1; i < ordered.length - 1; i++) {
        for (let k = i + 1; k < ordered.length; k++) {
          const prev = ordered[i - 1];
          const curr = ordered[i];
          const end = ordered[k];
          const next = ordered[k + 1];
          const before =
            haversineKm(prev.coords, curr.coords) +
            (next ? haversineKm(end.coords, next.coords) : 0);
          const after =
            haversineKm(prev.coords, end.coords) +
            (next ? haversineKm(curr.coords, next.coords) : 0);
          if (after + 0.01 < before) {
            const reversed = ordered.slice(i, k + 1).reverse();
            ordered.splice(i, k - i + 1, ...reversed);
            improved = true;
          }
        }
      }
    }
  }

  return ordered;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function localizedPlaceDetail(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.detailZh : locale === "ja" ? place.detailJa : place.detailEn;
}

function localizedPlaceAccess(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.accessZh : locale === "ja" ? place.accessJa : place.accessEn;
}

function localizedPlaceCity(place: AnimePlace, locale: AtlasLocale): string {
  return locale === "zh" ? place.cityZh : locale === "ja" ? place.cityJa : place.cityEn;
}

export function buildTripGpx(
  stops: AnimePlace[],
  tripTitle: string,
  locale: AtlasLocale,
  tracks?: [number, number][][],
): string {
  const safeTitle = escapeXml(tripTitle || "Anime Atlas Pilgrimage");
  const nowIso = new Date().toISOString();

  const wpts = stops
    .map((stop, idx) => {
      const [lon, lat] = stop.coords;
      const name = `${idx + 1}. ${stop[locale]}`;
      const desc = `${localizedPlaceCity(stop, locale)} — ${localizedPlaceDetail(stop, locale)}`;
      const cmt = localizedPlaceAccess(stop, locale);
      return [
        `  <wpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}">`,
        `    <name>${escapeXml(name)}</name>`,
        `    <desc>${escapeXml(desc)}</desc>`,
        cmt ? `    <cmt>${escapeXml(cmt)}</cmt>` : "",
        `  </wpt>`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const rtepts = stops
    .map((stop, idx) => {
      const [lon, lat] = stop.coords;
      return `    <rtept lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}"><name>${escapeXml(`${idx + 1}. ${stop[locale]}`)}</name></rtept>`;
    })
    .join("\n");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<gpx version="1.1" creator="Anime Atlas (https://github.com/GeorgeSama-1/anime-atlas)" xmlns="http://www.topografix.com/GPX/1/1">`,
    `  <metadata>`,
    `    <name>${safeTitle}</name>`,
    `    <time>${nowIso}</time>`,
    `  </metadata>`,
    wpts,
    ...(tracks?.length ? [
      `  <trk>`,
      `    <name>${safeTitle}</name>`,
      `    <src>© OpenStreetMap contributors · https://www.openstreetmap.org/copyright</src>`,
      ...tracks.map(path => [
        "    <trkseg>",
        ...path.map(([lon, lat]) => `      <trkpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}"/>`),
        "    </trkseg>",
      ].join("\n")),
      `  </trk>`,
    ] : [
      `  <rte>`,
      `    <name>${safeTitle}</name>`,
      rtepts,
      `  </rte>`,
    ]),
    `</gpx>`,
    "",
  ].join("\n");
}

export function buildTripKml(
  stops: AnimePlace[],
  tripTitle: string,
  locale: AtlasLocale,
  tracks?: [number, number][][],
): string {
  const safeTitle = escapeXml(tripTitle || "Anime Atlas Pilgrimage");

  const placemarks = stops
    .map((stop, idx) => {
      const [lon, lat] = stop.coords;
      const name = `${idx + 1}. ${stop[locale]} (${stop.ja})`;
      const descParts = [
        localizedPlaceDetail(stop, locale),
        localizedPlaceAccess(stop, locale),
        stop.public
          ? ""
          : locale === "zh"
            ? "注：非公开设施，请仅作外部观察。"
            : locale === "ja"
              ? "注：非公開施設のため外観見学のみ。"
              : "Note: Non-public facility — exterior view only.",
      ].filter(Boolean);
      return [
        `    <Placemark>`,
        `      <name>${escapeXml(name)}</name>`,
        `      <description>${escapeXml(descParts.join("\n\n"))}</description>`,
        `      <styleUrl>#animePin</styleUrl>`,
        `      <Point>`,
        `        <coordinates>${lon.toFixed(6)},${lat.toFixed(6)},0</coordinates>`,
        `      </Point>`,
        `    </Placemark>`,
      ].join("\n");
    })
    .join("\n");

  const lines = tracks?.length ? tracks : [stops.map(stop => stop.coords)];
  const geometry = lines.map(path => [
    "      <LineString>",
    "        <tessellate>1</tessellate>",
    `        <coordinates>${path.map(([lon, lat]) => `${lon.toFixed(6)},${lat.toFixed(6)},0`).join(" ")}</coordinates>`,
    "      </LineString>",
  ].join("\n")).join("\n");

  const routePlacemark =
    stops.length >= 2
      ? [
          `    <Placemark>`,
          `      <name>${safeTitle}</name>`,
          ...(tracks?.length ? ["      <description>© OpenStreetMap contributors · https://www.openstreetmap.org/copyright</description>"] : []),
          `      <styleUrl>#animeRoute</styleUrl>`,
          lines.length > 1 ? `      <MultiGeometry>\n${geometry}\n      </MultiGeometry>` : geometry,
          `    </Placemark>`,
        ].join("\n")
      : "";

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<kml xmlns="http://www.opengis.net/kml/2.2">`,
    `  <Document>`,
    `    <name>${safeTitle}</name>`,
    `    <Style id="animePin">`,
    `      <IconStyle><color>ff2f45b5</color><scale>1.1</scale></IconStyle>`,
    `    </Style>`,
    `    <Style id="animeRoute">`,
    `      <LineStyle><color>cc2f45b5</color><width>3</width></LineStyle>`,
    `    </Style>`,
    placemarks,
    routePlacemark,
    `  </Document>`,
    `</kml>`,
    "",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Builds a multi-waypoint Google Maps Directions URL.
 * Google Maps supports up to 9 intermediate waypoints on web URLs (11 stops total).
 */
export function buildGoogleMapsTripUrl(
  stops: AnimePlace[],
  travelMode?: "walking" | "transit" | "driving",
): { url: string; truncated: boolean } {
  if (stops.length === 0) {
    return { url: "https://www.google.com/maps", truncated: false };
  }
  if (stops.length === 1) {
    const [lon, lat] = stops[0].coords;
    return {
      url: `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lon.toFixed(6)}`,
      truncated: false,
    };
  }
  const stats = computeTripStats(stops);
  const mode = travelMode ?? (stats.isIntercity ? "transit" : "walking");
  const capped = stops.slice(0, 11);
  const origin = `${capped[0].coords[1].toFixed(6)},${capped[0].coords[0].toFixed(6)}`;
  const destination = `${capped[capped.length - 1].coords[1].toFixed(6)},${capped[capped.length - 1].coords[0].toFixed(6)}`;
  const middle = capped
    .slice(1, -1)
    .map((s) => `${s.coords[1].toFixed(6)},${s.coords[0].toFixed(6)}`);
  const params = new URLSearchParams({
    api: "1",
    origin,
    destination,
    travelmode: mode,
  });
  if (middle.length > 0) {
    params.set("waypoints", middle.join("|"));
  }
  return {
    url: `https://www.google.com/maps/dir/?${params.toString()}`,
    truncated: stops.length > 11,
  };
}

export function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return cleaned || "anime-atlas-trip";
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
