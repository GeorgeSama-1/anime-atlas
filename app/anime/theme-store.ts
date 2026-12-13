"use client";

export type AtlasTheme = "light" | "dark";

const ATLAS_THEME_KEY = "anime-atlas-theme";
const ATLAS_THEME_EVENT = "anime-atlas:theme-changed";

export function readAtlasTheme(): AtlasTheme {
  if (typeof window === "undefined") return "light";
  try {
    if (document.documentElement.classList.contains("dark")) {
      return "dark";
    }
    const saved = window.localStorage.getItem(ATLAS_THEME_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // ignore browser API restrictions
  }
  return "light";
}

export function subscribeAtlasTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(ATLAS_THEME_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(ATLAS_THEME_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function writeAtlasTheme(next: AtlasTheme): void {
  if (typeof window === "undefined") return;
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    window.localStorage.setItem(ATLAS_THEME_KEY, next);
  } catch {
    // ignore storage write errors
  }
  window.dispatchEvent(new CustomEvent(ATLAS_THEME_EVENT, { detail: { theme: next } }));
}
