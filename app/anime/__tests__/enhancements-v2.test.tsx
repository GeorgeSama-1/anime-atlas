import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimeAtlas } from "../anime-atlas";
import {
  ATLAS_LANG_KEY,
  normalizeAtlasLocale,
  persistDeepLinkLocaleIfUnset,
  readAtlasLocaleSnapshot,
} from "../locale-sync";
import {
  normalizeUrlLocale,
  parseAtlasSearchParams,
  resolveInitialModeFromUrl,
} from "../url-state";
import {
  DEFAULT_NEARBY_RADIUS_KM,
  findNearbyPlaces,
  formatNearbyDistance,
} from "../nearby-places";
import { places, pilgrimageRoutes } from "../place-data";
import { cityTrails, trailStops } from "../city-trails";
import {
  buildRouteExecutionPlan,
  buildRouteGoogleMapsAction,
} from "../route-planner";
import {
  buildWorkJsonLd,
  buildWorkLocalizedOverview,
  buildWorkSeoMetadata,
  getIndexableSeoWorkIds,
  getWorkSeoRecord,
} from "../work-seo";
import { litePlaces, liteWorks } from "../atlas-client-data";
import { works } from "../chronicle-data";
import { placePhotosById } from "../place-photos";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: () => ({
        matches: false,
        media: "",
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
  }
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

beforeEach(() => {
  window.localStorage.removeItem(ATLAS_LANG_KEY);
  window.history.replaceState(null, "", "http://localhost:3000/anime");
});

describe("Deep-link language & SSR/hydration consistency", () => {
  it("normalizes lang query params and resolves initial mode without Chronicle flash", () => {
    expect(normalizeAtlasLocale("ja-JP")).toBe("ja");
    expect(normalizeUrlLocale("ja")).toBe("ja");
    const parsed = parseAtlasSearchParams({ lang: "ja", mode: "pilgrimage" });
    expect(parsed).toEqual({ mode: "pilgrimage" });
    expect(resolveInitialModeFromUrl(parsed)).toBe("pilgrimage");
  });

  it("renders Japanese Pilgrimage immediately for new visitors landing on ?lang=ja&mode=pilgrimage and persists preference", () => {
    window.history.replaceState(null, "", "http://localhost:3000/anime?lang=ja&mode=pilgrimage");
    render(
      <AnimeAtlas
        initialLocale="ja"
        initialUrlState={{ mode: "pilgrimage" }}
      />,
    );
    expect(screen.getByRole("button", { name: "地図 · 聖地巡礼" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe("ja");
  });

  it("does not overwrite an existing saved preference when visiting a different-language link", () => {
    window.localStorage.setItem(ATLAS_LANG_KEY, "zh");
    persistDeepLinkLocaleIfUnset("ja");
    expect(window.localStorage.getItem(ATLAS_LANG_KEY)).toBe("zh");
    window.history.replaceState(null, "", "http://localhost:3000/anime?lang=ja");
    expect(readAtlasLocaleSnapshot()).toBe("ja");
  });
});

describe("Issue #1: Nearby pilgrimage sites within 3 km", () => {
  it("returns only places strictly within 3 km, excludes self, and sorts ascending", () => {
    const ujiBridge = places.find((p) => p.id === "uji-bridge")!;
    const nearby = findNearbyPlaces(ujiBridge, places, {
      radiusKm: DEFAULT_NEARBY_RADIUS_KM,
    });
    expect(nearby.length).toBeGreaterThanOrEqual(3);
    expect(nearby.every((item) => item.place.id !== ujiBridge.id)).toBe(true);
    expect(nearby.every((item) => item.km <= 3)).toBe(true);
    for (let i = 1; i < nearby.length; i++) {
      expect(nearby[i].km).toBeGreaterThanOrEqual(nearby[i - 1].km);
    }
    expect(formatNearbyDistance(0.35, "zh")).toBe("350 米");
    expect(formatNearbyDistance(0.35, "ja")).toBe("350m");
    expect(formatNearbyDistance(1.42, "en")).toBe("1.4 km");
  });

  it("returns empty array for remote locations with zero neighbors within 3 km", () => {
    const toya = places.find((p) => p.id === "toyako-hokkaido")!;
    expect(findNearbyPlaces(toya, places, { radiusKm: 3 })).toEqual([]);
  });
});

describe("Route execution planner & Google Maps navigation", () => {
  it("produces multi-stop Google Maps links, dining spots, and skip hints for walking & themed routes", () => {
    const ujiShort = cityTrails.find((t) => t.id === "uji-riverside-short")!;
    const stops = trailStops(ujiShort);
    const plan = buildRouteExecutionPlan(ujiShort, stops, "ja", ujiShort);
    expect(plan.durationLabel.length).toBeGreaterThan(0);
    expect(plan.walkDistanceLabel.length).toBeGreaterThan(0);
    expect(plan.googleMaps.multiStop).toBe(true);
    expect(plan.googleMaps.url).toContain("https://www.google.com/maps/dir/");
    expect(plan.skipSuggestions.length).toBeGreaterThanOrEqual(1);
    expect(plan.diningSpots.length).toBeGreaterThanOrEqual(1);

    const transitRoute = pilgrimageRoutes.find((r) => r.id === "hokkaido-north")!;
    const transitStops = transitRoute.stops.flatMap((id) => places.find((p) => p.id === id) ?? []);
    const transitAction = buildRouteGoogleMapsAction(transitRoute, transitStops);
    expect(transitAction.mode).toBe("transit");
    expect(transitAction.transitWaypointNote?.ja).toContain("Googleマップ");
  });
});

describe("Work SEO pages, hreflang metadata, JSON-LD, and data quality", () => {
  it("generates trilingual SEO metadata, clean Japanese overview, hreflang alternates, and JSON-LD", () => {
    const record = getWorkSeoRecord("yourname");
    expect(record).not.toBeNull();
    expect(record!.places.length).toBeGreaterThanOrEqual(3);
    expect(record!.indexable).toBe(true);

    const jaMeta = buildWorkSeoMetadata(record!, "ja");
    expect(String(jaMeta.title)).toContain("君の名は。");
    expect(jaMeta.alternates?.languages).toMatchObject({
      "zh-Hans": expect.stringContaining("/anime/zh/works/yourname"),
      ja: expect.stringContaining("/anime/ja/works/yourname"),
      en: expect.stringContaining("/anime/en/works/yourname"),
    });

    const jaOverview = buildWorkLocalizedOverview(record!, "ja");
    expect(jaOverview).toContain("君の名は。");
    expect(jaOverview).not.toContain("你的名字");

    const jsonLd = buildWorkJsonLd(record!, "en");
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(Array.isArray(jsonLd["@graph"])).toBe(true);

    expect(getIndexableSeoWorkIds().length).toBeGreaterThanOrEqual(2785);
  });

  it("keeps lite client packs in sync with canonical JSON and ensures all place photos have credits", () => {
    expect(liteWorks.length).toBe(works.length);
    expect(litePlaces.length).toBe(places.length);
    const allPhotos = Object.values(placePhotosById).flat();
    expect(allPhotos.length).toBeGreaterThanOrEqual(700);
    expect(allPhotos.every((ph) => typeof ph.credit === "string" && ph.credit.length > 0)).toBe(true);
  });
});
