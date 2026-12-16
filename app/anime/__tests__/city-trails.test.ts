import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cityTrails, trailById, trailStops, trailTitles } from "../city-trails";
import { pilgrimageRoutes } from "../place-data";
import { getPlacePhotos } from "../place-photos";
import { haversineKm } from "../quiz-data";
import { buildTripGpx, buildTripKml } from "../trip-export";

describe("Guided city walks", () => {
  it("pairs short and long walks per area without replacing legacy routes", () => {
    const cities = new Set(cityTrails.map((trail) => trail.cityKey));
    expect(cities.size).toBe(4);
    expect(trailById.size).toBe(8);
    expect(pilgrimageRoutes.every((route) => !trailById.has(route.id))).toBe(true);
    for (const city of cities) {
      expect(cityTrails.filter((t) => t.cityKey === city).map((t) => t.minutes)).toEqual([90, 180]);
    }
    for (const id of Object.keys(trailTitles)) {
      expect(cityTrails.some((t) => t.works.some((work) => work === id))).toBe(true);
    }
  });

  it.each(cityTrails)("keeps $id within budget and links only relevant public stops", (trail) => {
    const stops = trailStops(trail);
    expect(new Set(trail.stops).size).toEqual(stops.length);
    expect(trail.stay + trail.travel + trail.spare).toBe(trail.minutes);
    expect(trail.spare).toBeGreaterThan(0);
    expect(trail.legs.length).toBe(stops.length - 1);
    for (const stop of stops) {
      expect(stop.public).toBe(true);
      for (const work of trail.works) expect(stop.workIds).toContain(work);
      for (const locale of ["zh", "ja", "en"] as const) {
        expect(stop[locale]).toBeTruthy();
        expect(trail.stopNotes?.[stop.id]?.[locale]).toBeTruthy();
      }
    }
    trail.legs.forEach((leg, i) => {
      expect(leg.minutes).toBeGreaterThan(0);
      if (leg.mode === "transit") {
        expect(leg.path).toBeUndefined();
        expect(leg.meters).toBeUndefined();
        return;
      }
      const path = leg.path!;
      expect(path.length).toBeGreaterThan(2);
      expect(haversineKm(path[0], stops[i].coords)).toBeLessThan(0.055);
      expect(haversineKm(path.at(-1)!, stops[i + 1].coords)).toBeLessThan(0.055);
      const meters = path.slice(1).reduce((sum, point, j) => sum + 1000 * haversineKm(path[j], point), 0);
      expect(Math.abs(meters - leg.meters!)).toBeLessThan(10);
    });
  });

  it("ships attributed local photos for all 14 featured places", () => {
    const stops = new Set(cityTrails.flatMap((trail) => trail.stops));
    const credits = readFileSync("public/assets/anime/city-walks/CREDITS.md", "utf-8");
    expect(stops.size).toBe(14);
    for (const id of stops) {
      const photos = getPlacePhotos(id);
      expect(photos.length).toBeGreaterThan(0);
      for (const photo of photos) {
        expect(photo.credit).toContain("CC BY");
        expect(photo.url).toMatch(/^\/assets\/anime\/city-walks\//);
        expect(readFileSync("public" + photo.url).readUInt16BE(0)).toBe(0xffd8);
        expect(credits).toContain(
          encodeURIComponent(photo.file).replaceAll("(", "%28").replaceAll(")", "%29"),
        );
      }
    }
  });

  it("exports separate footpaths on both sides of the Enoden transfer", () => {
    const trail = trailById.get("kamakura-180")!;
    const stops = trailStops(trail);
    const paths = trail.legs.flatMap((leg) => (leg.path ? [leg.path] : []));
    const parse = (xml: string) => new DOMParser().parseFromString(xml, "application/xml");
    const gpx = parse(buildTripGpx(stops, trail.ja, "ja", paths));
    const kml = parse(buildTripKml(stops, trail.zh, "zh", paths));
    expect(gpx.querySelectorAll("wpt")).toHaveLength(4);
    expect(gpx.querySelectorAll("rtept, parsererror")).toHaveLength(0);
    expect(gpx.querySelectorAll("trkseg")).toHaveLength(2);
    expect(kml.querySelectorAll("Point")).toHaveLength(4);
    expect(kml.querySelectorAll("MultiGeometry LineString")).toHaveLength(2);
    for (const [i, path] of paths.entries()) {
      expect(gpx.querySelectorAll("trkseg")[i].children).toHaveLength(path.length);
      expect(kml.querySelectorAll("LineString coordinates")[i].textContent?.split(" ")).toHaveLength(
        path.length,
      );
    }
  });
});
