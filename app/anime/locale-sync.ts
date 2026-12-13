"use client";

import type { AtlasLocale } from "./era-meta";

export const ATLAS_LANG_KEY = "anime-atlas-locale";
export const ATLAS_LANG_EVENT = "anime-atlas:locale-changed";

let memoryAtlasLocale: AtlasLocale | null = null;

export function readAtlasLocaleSnapshot(): AtlasLocale | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get("lang");
  if (qLang === "zh" || qLang === "ja" || qLang === "en") return qLang;
  if (memoryAtlasLocale) return memoryAtlasLocale;
  try {
    const saved = window.localStorage.getItem(ATLAS_LANG_KEY);
    if (saved === "zh" || saved === "ja" || saved === "en") {
      memoryAtlasLocale = saved;
      return saved;
    }
  } catch {
    // ignore storage access errors
  }
  return null;
}

export function subscribeAtlasLocale(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(ATLAS_LANG_EVENT, handler);
  window.addEventListener("storage", handler);
  window.addEventListener("popstate", handler);
  return () => {
    window.removeEventListener(ATLAS_LANG_EVENT, handler);
    window.removeEventListener("storage", handler);
    window.removeEventListener("popstate", handler);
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
