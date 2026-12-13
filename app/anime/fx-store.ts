"use client";

const ATLAS_FX_KEY = "anime-atlas-fx";
const ATLAS_FX_EVENT = "anime-atlas:fx-changed";

let memoryFxEnabled: boolean | null = null;

export function readAtlasFxEnabled(): boolean {
  if (typeof window === "undefined") return true;
  if (memoryFxEnabled !== null) return memoryFxEnabled;
  try {
    const saved = window.localStorage.getItem(ATLAS_FX_KEY);
    if (saved === "0" || saved === "false") {
      memoryFxEnabled = false;
      return false;
    }
    if (saved === "1" || saved === "true") {
      memoryFxEnabled = true;
      return true;
    }
  } catch {
    // ignore storage access errors
  }
  return true;
}

export function subscribeAtlasFx(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(ATLAS_FX_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(ATLAS_FX_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function writeAtlasFxEnabled(enabled: boolean): void {
  memoryFxEnabled = enabled;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ATLAS_FX_KEY, enabled ? "1" : "0");
    } catch {
      // ignore storage write errors
    }
    window.dispatchEvent(new CustomEvent(ATLAS_FX_EVENT, { detail: { enabled } }));
  }
}
