"use client";

export type PlaceMark = "visited" | "want";
export type WorkMark = "watched" | "plan";

export type PassportState = {
  v: 1;
  places: Record<string, PlaceMark>;
  works: Record<string, WorkMark>;
  trip: string[];
  tripName?: string;
};

export const PASSPORT_STORAGE_KEY = "anime-atlas-passport-v1";
const PASSPORT_EVENT = "anime-atlas:passport-changed";

export const EMPTY_PASSPORT: PassportState = Object.freeze({
  v: 1 as const,
  places: Object.freeze({}) as Record<string, PlaceMark>,
  works: Object.freeze({}) as Record<string, WorkMark>,
  trip: Object.freeze([]) as unknown as string[],
});

let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: PassportState = EMPTY_PASSPORT;

function sanitizeState(rawObj: unknown): PassportState {
  if (!rawObj || typeof rawObj !== "object") return EMPTY_PASSPORT;
  const obj = rawObj as Record<string, unknown>;
  const places: Record<string, PlaceMark> = {};
  if (obj.places && typeof obj.places === "object" && !Array.isArray(obj.places)) {
    for (const [k, v] of Object.entries(obj.places as Record<string, unknown>)) {
      if (typeof k === "string" && k.length > 0 && (v === "visited" || v === "want")) {
        places[k] = v;
      }
    }
  }
  const works: Record<string, WorkMark> = {};
  if (obj.works && typeof obj.works === "object" && !Array.isArray(obj.works)) {
    for (const [k, v] of Object.entries(obj.works as Record<string, unknown>)) {
      if (typeof k === "string" && k.length > 0 && (v === "watched" || v === "plan")) {
        works[k] = v;
      }
    }
  }
  const trip: string[] = [];
  const seen = new Set<string>();
  if (Array.isArray(obj.trip)) {
    for (const item of obj.trip) {
      if (typeof item === "string" && item.length > 0 && !seen.has(item)) {
        seen.add(item);
        trip.push(item);
      }
    }
  }
  const tripName =
    typeof obj.tripName === "string" && obj.tripName.trim().length > 0
      ? obj.tripName.trim().slice(0, 80)
      : undefined;

  return {
    v: 1,
    places,
    works,
    trip,
    ...(tripName ? { tripName } : {}),
  };
}

export function readPassportSnapshot(): PassportState {
  if (typeof window === "undefined") return EMPTY_PASSPORT;
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_PASSPORT;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = sanitizeState(parsed);
    return cachedSnapshot;
  } catch {
    cachedRaw = null;
    cachedSnapshot = EMPTY_PASSPORT;
    return cachedSnapshot;
  }
}

export function getServerPassportSnapshot(): PassportState {
  return EMPTY_PASSPORT;
}

export function subscribePassport(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedRaw = undefined;
    callback();
  };
  window.addEventListener(PASSPORT_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(PASSPORT_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function writePassportState(next: PassportState): void {
  const clean = sanitizeState(next);
  cachedSnapshot = clean;
  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(clean);
    cachedRaw = serialized;
    try {
      window.localStorage.setItem(PASSPORT_STORAGE_KEY, serialized);
    } catch {
      // ignore storage quota / privacy mode errors
    }
    window.dispatchEvent(new CustomEvent(PASSPORT_EVENT));
  }
}

export function setPlaceMark(placeId: string, mark: PlaceMark | null): void {
  const cur = readPassportSnapshot();
  const nextPlaces = { ...cur.places };
  if (mark === null) {
    delete nextPlaces[placeId];
  } else {
    nextPlaces[placeId] = mark;
  }
  writePassportState({ ...cur, places: nextPlaces });
}

export function togglePlaceMark(placeId: string, mark: PlaceMark): void {
  const cur = readPassportSnapshot();
  setPlaceMark(placeId, cur.places[placeId] === mark ? null : mark);
}

export function setWorkMark(workId: string, mark: WorkMark | null): void {
  const cur = readPassportSnapshot();
  const nextWorks = { ...cur.works };
  if (mark === null) {
    delete nextWorks[workId];
  } else {
    nextWorks[workId] = mark;
  }
  writePassportState({ ...cur, works: nextWorks });
}

export function toggleWorkMark(workId: string, mark: WorkMark): void {
  const cur = readPassportSnapshot();
  setWorkMark(workId, cur.works[workId] === mark ? null : mark);
}

export function addTripStop(placeId: string): void {
  const cur = readPassportSnapshot();
  if (cur.trip.includes(placeId)) return;
  writePassportState({ ...cur, trip: [...cur.trip, placeId] });
}

export function removeTripStop(placeId: string): void {
  const cur = readPassportSnapshot();
  if (!cur.trip.includes(placeId)) return;
  writePassportState({ ...cur, trip: cur.trip.filter((id) => id !== placeId) });
}

export function toggleTripStop(placeId: string): void {
  const cur = readPassportSnapshot();
  if (cur.trip.includes(placeId)) {
    removeTripStop(placeId);
  } else {
    addTripStop(placeId);
  }
}

export function setTripStops(placeIds: string[], tripName?: string): void {
  const cur = readPassportSnapshot();
  const seen = new Set<string>();
  const unique = placeIds.filter((id) => {
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  writePassportState({
    ...cur,
    trip: unique,
    ...(tripName !== undefined ? { tripName } : {}),
  });
}

export function setTripName(tripName: string): void {
  const cur = readPassportSnapshot();
  const trimmed = tripName.trim();
  const next: PassportState = { ...cur };
  if (trimmed) {
    next.tripName = trimmed.slice(0, 80);
  } else {
    delete next.tripName;
  }
  writePassportState(next);
}

export function moveTripStop(index: number, delta: -1 | 1): void {
  const cur = readPassportSnapshot();
  const target = index + delta;
  if (index < 0 || index >= cur.trip.length || target < 0 || target >= cur.trip.length) {
    return;
  }
  const next = [...cur.trip];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  writePassportState({ ...cur, trip: next });
}

export function clearTrip(): void {
  const cur = readPassportSnapshot();
  writePassportState({ ...cur, trip: [] });
}

export function exportPassportJson(state: PassportState = readPassportSnapshot()): string {
  return JSON.stringify(
    {
      app: "anime-atlas",
      exportedAt: new Date().toISOString(),
      ...sanitizeState(state),
    },
    null,
    2,
  );
}

export type PassportImportResult =
  | { ok: true; state: PassportState; stats: { places: number; works: number; trip: number } }
  | { ok: false; error: "invalid_json" | "invalid_schema" };

export function parseAndValidatePassportJson(
  raw: string,
  validPlaceIds?: Set<string>,
  validWorkIds?: Set<string>,
): PassportImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "invalid_json" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "invalid_schema" };
  }
  const obj = parsed as Record<string, unknown>;
  const hasKnownKey =
    "places" in obj || "works" in obj || "trip" in obj || obj.v === 1 || obj.app === "anime-atlas";
  if (!hasKnownKey) {
    return { ok: false, error: "invalid_schema" };
  }
  const clean = sanitizeState(obj);
  const filteredPlaces: Record<string, PlaceMark> = {};
  for (const [id, mark] of Object.entries(clean.places)) {
    if (!validPlaceIds || validPlaceIds.has(id)) filteredPlaces[id] = mark;
  }
  const filteredWorks: Record<string, WorkMark> = {};
  for (const [id, mark] of Object.entries(clean.works)) {
    if (!validWorkIds || validWorkIds.has(id)) filteredWorks[id] = mark;
  }
  const filteredTrip = validPlaceIds
    ? clean.trip.filter((id) => validPlaceIds.has(id))
    : clean.trip;

  const state: PassportState = {
    v: 1,
    places: filteredPlaces,
    works: filteredWorks,
    trip: filteredTrip,
    ...(clean.tripName ? { tripName: clean.tripName } : {}),
  };

  return {
    ok: true,
    state,
    stats: {
      places: Object.keys(filteredPlaces).length,
      works: Object.keys(filteredWorks).length,
      trip: filteredTrip.length,
    },
  };
}

export function importPassportState(
  incoming: PassportState,
  mode: "merge" | "replace" = "merge",
): void {
  if (mode === "replace") {
    writePassportState(incoming);
    return;
  }
  const cur = readPassportSnapshot();
  const mergedPlaces: Record<string, PlaceMark> = { ...cur.places, ...incoming.places };
  // Visited always supersedes "want" on merge
  for (const [id, mark] of Object.entries(cur.places)) {
    if (mark === "visited") mergedPlaces[id] = "visited";
  }
  const mergedWorks: Record<string, WorkMark> = { ...cur.works, ...incoming.works };
  for (const [id, mark] of Object.entries(cur.works)) {
    if (mark === "watched") mergedWorks[id] = "watched";
  }
  const seen = new Set(cur.trip);
  const mergedTrip = [...cur.trip];
  for (const id of incoming.trip) {
    if (!seen.has(id)) {
      seen.add(id);
      mergedTrip.push(id);
    }
  }
  writePassportState({
    v: 1,
    places: mergedPlaces,
    works: mergedWorks,
    trip: mergedTrip,
    ...(cur.tripName || incoming.tripName
      ? { tripName: cur.tripName ?? incoming.tripName }
      : {}),
  });
}

export function resetPassport(): void {
  writePassportState(EMPTY_PASSPORT);
}
