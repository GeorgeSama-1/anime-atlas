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

function detectJapaneseBrowserLocale(): AtlasLocale | null {
  if (typeof navigator === "undefined") return null;
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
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

export function readAtlasLocaleSnapshot(): AtlasLocale | null {
  if (typeof window === "undefined") return null;
  const qLang = readUrlAtlasLocale();
  if (qLang) return qLang;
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

export function writeAtlasLocale(next: AtlasLocale): void {
  memoryAtlasLocale = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ATLAS_LANG_KEY, next);
    } catch {
      // ignore storage write errors
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", next);
      window.history.replaceState(null, "", url.toString());
    }
    window.dispatchEvent(new CustomEvent(ATLAS_LANG_EVENT, { detail: { locale: next } }));
  }
}
