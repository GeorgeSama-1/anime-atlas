"use client";

import type { AtlasLocale } from "./era-meta";

export const ATLAS_LANG_KEY = "anime-atlas-locale";
export const ATLAS_LANG_EVENT = "anime-atlas:locale-changed";

let memoryAtlasLocale: AtlasLocale | null = null;

export function normalizeAtlasLocale(
  raw: string | string[] | null | undefined,
): AtlasLocale | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (lower === "zh" || lower.startsWith("zh-")) return "zh";
  if (lower === "ja" || lower.startsWith("ja-")) return "ja";
  if (lower === "en" || lower.startsWith("en-")) return "en";
  return null;
}

export function readPathAtlasLocale(pathname?: string): AtlasLocale | null {
  const path =
    pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  if (!path) return null;
  const match = path.match(/^\/anime\/(zh|ja|en)(?:\/|$)/i);
  if (!match?.[1]) return null;
  return normalizeAtlasLocale(match[1]);
}

function detectJapaneseBrowserLocale(): AtlasLocale | null {
  if (typeof navigator === "undefined") return null;
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];
  const primary = candidates[0]?.toLowerCase() ?? "";
  if (primary === "ja" || primary.startsWith("ja-")) return "ja";
  return null;
}

export function readUrlAtlasLocale(): AtlasLocale | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  return normalizeAtlasLocale(params.get("lang"));
}

/**
 * Reads an explicitly encoded URL language: path prefix `/anime/{lang}` takes
 * precedence over legacy `?lang=` query params.
 */
export function readExplicitUrlAtlasLocale(): AtlasLocale | null {
  return readPathAtlasLocale() ?? readUrlAtlasLocale();
}

export function readAtlasLocaleSnapshot(): AtlasLocale | null {
  if (typeof window === "undefined") return null;
  const explicit = readExplicitUrlAtlasLocale();
  if (explicit) return explicit;
  try {
    const saved = normalizeAtlasLocale(window.localStorage.getItem(ATLAS_LANG_KEY));
    if (saved) return saved;
  } catch {
    if (memoryAtlasLocale) return memoryAtlasLocale;
  }
  return detectJapaneseBrowserLocale();
}

export function persistDeepLinkLocaleIfUnset(lang: AtlasLocale): void {
  if (typeof window === "undefined") return;
  try {
    const existing = normalizeAtlasLocale(window.localStorage.getItem(ATLAS_LANG_KEY));
    if (!existing) {
      window.localStorage.setItem(ATLAS_LANG_KEY, lang);
      memoryAtlasLocale = lang;
    }
  } catch {
    if (!memoryAtlasLocale) memoryAtlasLocale = lang;
  }
}

export function subscribeAtlasLocale(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(ATLAS_LANG_EVENT, handler);
  window.addEventListener("storage", handler);
  window.addEventListener("popstate", handler);
  window.addEventListener("languagechange", handler);
  return () => {
    window.removeEventListener(ATLAS_LANG_EVENT, handler);
    window.removeEventListener("storage", handler);
    window.removeEventListener("popstate", handler);
    window.removeEventListener("languagechange", handler);
  };
}

export function rewritePathnameWithAtlasLocale(
  pathname: string,
  next: AtlasLocale,
): string {
  const localizedMatch = pathname.match(/^\/anime\/(?:zh|ja|en)(\/.*)?$/i);
  if (localizedMatch) {
    return `/anime/${next}${localizedMatch[1] ?? ""}`;
  }
  if (pathname === "/anime" || pathname === "/anime/") {
    return `/anime/${next}`;
  }
  return `/anime/${next}`;
}

export function writeAtlasLocale(next: AtlasLocale): void {
  memoryAtlasLocale = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ATLAS_LANG_KEY, next);
    } catch {
      // ignore storage write errors
    }
    try {
      const url = new URL(window.location.href);
      const hasPathLocale = readPathAtlasLocale(url.pathname) !== null;
      const hasQueryLang = url.searchParams.has("lang");
      const isAnimeBase = url.pathname === "/anime" || url.pathname === "/anime/";
      if (hasPathLocale || hasQueryLang || isAnimeBase) {
        url.pathname = rewritePathnameWithAtlasLocale(url.pathname, next);
        url.searchParams.delete("lang");
        const nextHref = url.toString();
        if (nextHref !== window.location.href) {
          window.history.replaceState(null, "", nextHref);
        }
      }
    } catch {
      // ignore history API errors in restricted environments
    }
    window.dispatchEvent(new CustomEvent(ATLAS_LANG_EVENT, { detail: { locale: next } }));
  }
}
