import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { works, events, decodeBgmArchivePack } from "../chronicle-data";
import { places, pilgrimageRoutes, ujiWalk } from "../place-data";

const VALID_REGIONS = new Set([
  "Hokkaido",
  "Tohoku",
  "Kanto",
  "Chubu",
  "Kansai",
  "Chugoku",
  "Shikoku",
  "Kyushu",
  "Okinawa",
]);

describe("anime atlas catalogue", () => {
  it("contains at least a hundred distinct titles with sourced events", () => {
    const ids = new Set(works.map((work) => work.id));
    expect(ids.size).toBe(works.length);
    expect(ids.size).toBeGreaterThanOrEqual(100);
    expect(new Set(events.map((event) => event.work))).toEqual(ids);
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length);
    expect(events.every((event) => event.year >= 1917 && /^https:\/\//.test(event.source))).toBe(true);
    expect(
      works.every(
        (w) =>
          (w.premiere === undefined || typeof w.premiere === "string") &&
          (w.endDate === undefined || typeof w.endDate === "string"),
      ),
    ).toBe(true);
  });

  it("includes the enriched v2 Bangumi archive pack with cross-platform metadata for over 10,000 extra titles", () => {
    const raw = readFileSync(join(process.cwd(), "public/data/anime-bgm-archive.json"), "utf8");
    const pack = JSON.parse(raw);
    const existingBgmIds = new Set(works.map((w) => w.bgmId).filter(Boolean));
    expect(pack.v).toBe(2);
    expect(pack.source).toContain("bangumi/Archive");
    expect(pack.rows.length).toBeGreaterThanOrEqual(10000);

    const decoded = decodeBgmArchivePack(pack);
    expect(decoded.works.length).toBe(pack.rows.length);
    expect(decoded.events.length).toBe(pack.rows.length);

    const archiveBgmIds = new Set(decoded.works.map((w) => w.bgmId));
    expect(archiveBgmIds.size).toBe(decoded.works.length);
    expect(decoded.works.every((w) => w.bgmId && !existingBgmIds.has(w.bgmId) && w.zh.length > 0)).toBe(true);

    // Verify cross-platform web enrichment depth across the expanded Bangumi pack
    expect(decoded.works.filter((w) => Boolean(w.imdbScore)).length).toBeGreaterThan(5500);
    expect(decoded.works.filter((w) => Boolean(w.dbId)).length).toBeGreaterThan(8500);
    expect(decoded.works.filter((w) => Boolean(w.alScore)).length).toBeGreaterThan(6000);
    expect(decoded.works.filter((w) => Boolean(w.cast && w.cast.length > 0)).length).toBeGreaterThan(5500);
    expect(decoded.works.filter((w) => Boolean(w.studio)).length).toBeGreaterThan(8500);

    // Spot-check Ghost Hound (bgmId=244) enrichment
    const ghostHound = decoded.works.find((w) => w.bgmId === 244);
    expect(ghostHound).toBeDefined();
    expect(ghostHound?.imdbScore).toBeGreaterThan(0);
    expect(ghostHound?.dbId).toBeTruthy();
    expect(ghostHound?.alScore).toBeGreaterThan(0);
    expect(ghostHound?.cast?.length).toBeGreaterThan(0);
    expect(ghostHound?.wikiZh).toContain("zh.wikipedia.org/wiki/");
  });

  it("validates expanded places, sourced relations, 30 routes, coordinates, and cross-references across all 13,169 works", () => {
    const raw = readFileSync(join(process.cwd(), "public/data/anime-bgm-archive.json"), "utf8");
    const decoded = decodeBgmArchivePack(JSON.parse(raw));
    const allWorkIds = new Set([
      ...works.map((work) => work.id),
      ...decoded.works.map((work) => work.id),
    ]);

    // Place uniqueness & scale
    const byPlace = new Map(places.map((place) => [place.id, place]));
    expect(byPlace.size).toBe(places.length);
    expect(places.length).toBeGreaterThanOrEqual(450);

    // Every chronicle event place reference resolves cleanly
    for (const event of events) {
      if (event.place) {
        expect(byPlace.get(event.place)?.workIds).toContain(event.work);
      }
    }

    // Validate every place's coords, region, multilingual fallbacks, workIds, relations & zero boilerplate
    let sourcedRelationsCount = 0;
    const distinctWorks = new Set<string>();
    const kinds = new Set<string>();
    for (const place of places) {
      kinds.add(place.kind);
      const [lon, lat] = place.coords;
      expect(lon).toBeGreaterThanOrEqual(122.9);
      expect(lon).toBeLessThanOrEqual(146.0);
      expect(lat).toBeGreaterThanOrEqual(24.0);
      expect(lat).toBeLessThanOrEqual(45.7);

      const majorRegion = place.regionEn.split("·")[0]?.trim() ?? "";
      expect(VALID_REGIONS.has(majorRegion)).toBe(true);
      if (place.regionEn.includes("Mie")) {
        expect(majorRegion).toBe("Kansai");
      }

      expect(place.zh.length).toBeGreaterThan(0);
      expect(place.ja.length).toBeGreaterThan(0);
      expect(place.en.length).toBeGreaterThan(0);
      expect(place.detailZh.length).toBeGreaterThan(0);
      expect(place.detailJa.length).toBeGreaterThan(0);
      expect(place.detailEn.length).toBeGreaterThan(0);
      expect(place.seasonZh).not.toContain("四季皆宜");
      expect(place.seasonZh).not.toContain("全年皆宜");
      expect(/^https?:\/\//.test(place.source)).toBe(true);

      for (const id of place.workIds) {
        expect(allWorkIds.has(id)).toBe(true);
        distinctWorks.add(id);
      }
      for (const rel of place.relations ?? []) {
        sourcedRelationsCount += 1;
        expect(allWorkIds.has(rel.workId)).toBe(true);
        expect(/^https?:\/\//.test(rel.source)).toBe(true);
        distinctWorks.add(rel.workId);
      }
    }

    expect(kinds).toEqual(new Set(["stage", "creation", "culture"]));
    expect(sourcedRelationsCount).toBeGreaterThanOrEqual(800);
    expect(distinctWorks.size).toBeGreaterThanOrEqual(250);

    // Validate all 30 curated routes & Uji walking geometry
    const routeIds = new Set(pilgrimageRoutes.map((r) => r.id));
    expect(routeIds.size).toBe(pilgrimageRoutes.length);
    expect(pilgrimageRoutes.length).toBe(30);
    expect(new Set(pilgrimageRoutes.map((r) => r.category))).toEqual(
      new Set(["walk", "transit", "production"]),
    );
    for (const rt of pilgrimageRoutes) {
      expect(rt.stops.length).toBeGreaterThanOrEqual(3);
      expect(rt.zh.length).toBeGreaterThan(0);
      expect(rt.ja.length).toBeGreaterThan(0);
      expect(rt.en.length).toBeGreaterThan(0);
      expect(rt.transitZh.length).toBeGreaterThan(0);
      for (const sid of rt.stops) {
        expect(byPlace.has(sid)).toBe(true);
      }
    }

    for (const id of ujiWalk.stops) {
      const place = byPlace.get(id)!;
      expect(place.public && place.precision === "site").toBe(true);
      expect(
        ujiWalk.path.some(
          ([lon, lat]) => Math.hypot(lon - place.coords[0], lat - place.coords[1]) < 0.00015,
        ),
      ).toBe(true);
    }
  });
});
