import type { AtlasLocale } from "./era-meta";

export type AtlasUrlMode = "history" | "pilgrimage";

export type ParsedAtlasUrl = {
  mode?: AtlasUrlMode;
  work?: string;
  place?: string;
  route?: string;
  year?: number;
  event?: string;
  story?: string;
  ch?: number;
  creator?: string;
  stop?: number;
  catalog?: boolean;
  trip?: string[];
  tripName?: string;
  passport?: "places" | "works" | "trip";
};

export type AtlasShareParams = ParsedAtlasUrl & {
  lang?: AtlasLocale;
};

const MANAGED_KEYS = [
  "lang",
  "mode",
  "work",
  "place",
  "route",
  "year",
  "event",
  "story",
  "ch",
  "creator",
  "stop",
  "catalog",
  "trip",
  "tripName",
  "passport",
] as const;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function normalizeUrlLocale(
  raw: string | string[] | null | undefined,
): AtlasLocale | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return undefined;
  const lower = value.trim().toLowerCase();
  if (lower === "zh" || lower.startsWith("zh-")) return "zh";
  if (lower === "ja" || lower.startsWith("ja-")) return "ja";
  if (lower === "en" || lower.startsWith("en-")) return "en";
  return undefined;
}

export function extractLocaleFromPathname(pathname: string): AtlasLocale | undefined {
  const match = pathname.match(/^\/anime\/(zh|ja|en)(?:\/|$)/i);
  return match?.[1] ? normalizeUrlLocale(match[1]) : undefined;
}

/**
 * Builds a unified path-prefixed Atlas URL (`/anime/{lang}` or `/anime/{lang}/{subpath}`).
 */
export function buildAtlasLocalePath(locale: AtlasLocale, subpath?: string): string {
  const trimmed = subpath?.replace(/^\/+/, "");
  return trimmed ? `/anime/${locale}/${trimmed}` : `/anime/${locale}`;
}

/**
 * Converts a legacy `?lang=ja&...` request into its canonical `/anime/ja?...` path
 * while preserving every other deep-link query parameter intact.
 */
export function buildLegacyLangRedirectPath(
  raw: RawSearchParams | undefined,
  locale: AtlasLocale,
): string {
  const params = new URLSearchParams();
  if (raw) {
    for (const [key, val] of Object.entries(raw)) {
      if (key.toLowerCase() === "lang") continue;
      if (Array.isArray(val)) {
        for (const item of val) {
          if (typeof item === "string" && item.length > 0) params.append(key, item);
        }
      } else if (typeof val === "string" && val.length > 0) {
        params.set(key, val);
      }
    }
  }
  const qs = params.toString();
  const base = buildAtlasLocalePath(locale);
  return qs ? `${base}?${qs}` : base;
}

export function parseAtlasSearchParams(raw?: RawSearchParams): ParsedAtlasUrl {
  if (!raw) return {};
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(raw)) {
    const first = Array.isArray(val) ? val[0] : val;
    if (typeof first === "string" && first.length > 0) {
      params.set(key, first);
    }
  }
  return parseAtlasUrl(params.toString());
}

export function resolveInitialModeFromUrl(
  parsed?: ParsedAtlasUrl,
): "history" | "pilgrimage" | "catalog" {
  if (!parsed) return "history";
  if (parsed.catalog) return "catalog";
  if (
    parsed.mode === "pilgrimage" ||
    Boolean(parsed.place) ||
    Boolean(parsed.route) ||
    Boolean(parsed.trip && parsed.trip.length > 0)
  ) {
    return "pilgrimage";
  }
  return "history";
}

export function parseAtlasUrl(search: string): ParsedAtlasUrl {
  const params = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
  const out: ParsedAtlasUrl = {};

  const mode = params.get("mode");
  if (mode === "history" || mode === "pilgrimage") out.mode = mode;

  const work = params.get("work")?.trim();
  if (work) out.work = work;

  const place = params.get("place")?.trim();
  if (place) out.place = place;

  const route = params.get("route")?.trim();
  if (route) out.route = route;

  const yearRaw = params.get("year")?.trim();
  if (yearRaw && /^\d{4}$/.test(yearRaw)) {
    const y = Number(yearRaw);
    if (y >= 1917 && y <= 2030) out.year = y;
  }

  const event = params.get("event")?.trim();
  if (event) out.event = event;

  const story = params.get("story")?.trim();
  if (story) out.story = story;

  const chRaw = params.get("ch")?.trim();
  if (chRaw && /^\d+$/.test(chRaw)) out.ch = Number(chRaw);

  const creator = params.get("creator")?.trim();
  if (creator) out.creator = creator;

  const stopRaw = params.get("stop")?.trim();
  if (stopRaw && /^\d+$/.test(stopRaw)) out.stop = Number(stopRaw);

  if (params.get("catalog") === "1") out.catalog = true;

  const tripRaw = params.get("trip")?.trim();
  if (tripRaw) {
    const ids = tripRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 40);
    if (ids.length > 0) out.trip = ids;
  }

  const tripName = params.get("tripName")?.trim();
  if (tripName) out.tripName = tripName.slice(0, 80);

  const passport = params.get("passport");
  if (passport === "places" || passport === "works" || passport === "trip") {
    out.passport = passport;
  }

  return out;
}

/**
 * Builds a canonical share URL using the unified `/anime/{lang}` path-prefix scheme
 * (zero `?lang=` query params).
 */
export function buildAtlasShareUrl(
  baseHref: string,
  state: AtlasShareParams,
  locale?: AtlasLocale,
): string {
  const url = new URL(baseHref);
  const existingPathLocale = extractLocaleFromPathname(url.pathname);
  const existingQueryLocale = normalizeUrlLocale(url.searchParams.get("lang"));

  for (const key of MANAGED_KEYS) {
    url.searchParams.delete(key);
  }

  const lang = state.lang ?? locale ?? existingPathLocale ?? existingQueryLocale;
  if (lang) {
    url.pathname = buildAtlasLocalePath(lang);
  }

  if (state.trip && state.trip.length > 0) {
    url.searchParams.set("mode", "pilgrimage");
    url.searchParams.set("trip", state.trip.slice(0, 40).join(","));
    if (state.tripName) url.searchParams.set("tripName", state.tripName.slice(0, 80));
    return url.toString();
  }

  if (state.passport) {
    url.searchParams.set("passport", state.passport);
    return url.toString();
  }

  if (state.catalog) {
    url.searchParams.set("catalog", "1");
    return url.toString();
  }

  if (state.story) {
    url.searchParams.set("story", state.story);
    if (state.ch && state.ch > 0) url.searchParams.set("ch", String(state.ch));
    return url.toString();
  }

  if (state.creator) {
    url.searchParams.set("creator", state.creator);
    if (state.stop && state.stop > 0) url.searchParams.set("stop", String(state.stop));
    return url.toString();
  }

  if (state.work) {
    url.searchParams.set("work", state.work);
    if (state.mode === "pilgrimage") url.searchParams.set("mode", "pilgrimage");
    return url.toString();
  }

  if (state.route) {
    url.searchParams.set("mode", "pilgrimage");
    url.searchParams.set("route", state.route);
    if (state.place) url.searchParams.set("place", state.place);
    return url.toString();
  }

  if (state.place) {
    url.searchParams.set("mode", "pilgrimage");
    url.searchParams.set("place", state.place);
    return url.toString();
  }

  if (state.mode === "pilgrimage") {
    url.searchParams.set("mode", "pilgrimage");
    return url.toString();
  }

  if (state.event) {
    url.searchParams.set("event", state.event);
  }
  if (state.year) {
    url.searchParams.set("year", String(state.year));
  }

  return url.toString();
}

export function syncAtlasUrl(state: ParsedAtlasUrl): void {
  if (typeof window === "undefined") return;
  try {
    const current = new URL(window.location.href);
    const keepLang =
      extractLocaleFromPathname(current.pathname) ??
      normalizeUrlLocale(current.searchParams.get("lang"));
    const nextHref = buildAtlasShareUrl(current.toString(), state, keepLang);
    if (nextHref !== current.toString()) {
      window.history.replaceState(null, "", nextHref);
    }
  } catch {
    // ignore history API errors in restricted environments
  }
}
