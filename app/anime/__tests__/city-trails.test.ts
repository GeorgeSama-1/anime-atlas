import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  cityTrails,
  computeTrailPlan,
  LEGACY_TRAIL_ALIASES,
  resolveTrail,
  trailById,
  trailStops,
  trailTitles,
} from "../city-trails";
import { pilgrimageRoutes, places } from "../place-data";
import { getPlacePhotos } from "../place-photos";
import { haversineKm } from "../quiz-data";
import { buildGoogleMapsTripUrl, buildTripGpx, buildTripKml } from "../trip-export";
import { SCENE_COMPARISONS } from "../scene-comparisons";
import { getPilgrimageIntel, PILGRIMAGE_INTEL_LIST } from "../pilgrimage-intel";

const placeById = new Map(places.map((p) => [p.id, p]));

describe("P0: Realistic multi-modal pilgrimage trails", () => {
  it("covers walk, transit+walk, and drive+walk modes with legacy URL compatibility", () => {
    expect(trailById.size).toBe(10);
    expect(pilgrimageRoutes.every((route) => !trailById.has(route.id))).toBe(true);

    const modes = new Set(cityTrails.map((t) => t.transportMode));
    expect(modes).toEqual(new Set(["walk", "transit_walk", "drive_walk"]));

    for (const id of Object.keys(trailTitles)) {
      expect(cityTrails.some((t) => t.works.some((work) => work === id))).toBe(true);
    }

    // Legacy 90/180 URLs still resolve cleanly
    for (const [legacyId, targetId] of Object.entries(LEGACY_TRAIL_ALIASES)) {
      expect(resolveTrail(legacyId)?.id).toBe(targetId);
    }
  });

  it("honors community feedback for Rascal Does Not Dream (Fujisawa short vs independent Enoshima half-day)", () => {
    const fujisawa = trailById.get("aobuta-fujisawa-short")!;
    expect(fujisawa.stops[0]).toBe("shichirigahama-coast");
    expect(fujisawa.stops).toContain("fujisawa-station");
    expect(fujisawa.stops).toContain("fujisawa-goshogaya-park");
    expect(fujisawa.stops).not.toContain("enoshima-benzaiten-nakamise");
    expect(fujisawa.transportMode).toBe("transit_walk");

    const enoshima = trailById.get("aobuta-enoshima-halfday")!;
    expect(enoshima.stops[0]).toBe("shichirigahama-coast");
    expect(enoshima.stops).toContain("enoden-enoshima-station");
    expect(enoshima.stops).toContain("enoshima-benten-bridge");
    expect(enoshima.stops).toContain("enoshima-benzaiten-nakamise");
    // Enoshima + dining realistically budgets ~3+ hours
    expect(enoshima.durationRange[0]).toBeGreaterThanOrEqual(180);
  });

  it("honors community feedback for Sound! Euphonium (flat riverside + optional Daikichiyama, Keihan line, suburban drive)", () => {
    const ujiShort = trailById.get("uji-riverside-short")!;
    expect(ujiShort.transportMode).toBe("walk");
    expect(ujiShort.difficulty).toBe("easy");
    expect(ujiShort.stops).not.toContain("daikichi");
    const daikichiOpt = ujiShort.visits.find((v) => v.id === "daikichi");
    expect(daikichiOpt?.priority).toBe("optional");

    const basePlan = computeTrailPlan(ujiShort);
    const expandedPlan = computeTrailPlan(ujiShort, new Set(["daikichi"]));
    expect(expandedPlan.visits.length).toBe(basePlan.visits.length + 1);
    expect(expandedPlan.totalMinutes).toBeGreaterThanOrEqual(basePlan.totalMinutes + 45);
    expect(expandedPlan.walkMinutes).toBeGreaterThan(basePlan.walkMinutes);

    const ujiKeihan = trailById.get("uji-keihan-line-halfday")!;
    expect(ujiKeihan.transportMode).toBe("transit_walk");
    expect(ujiKeihan.stops).toContain("uji-obaku-nakaji");
    expect(ujiKeihan.stops).toContain("uji-rokujizo-station");
    expect(ujiKeihan.transitMinutes).toBeGreaterThan(0);

    const ujiDrive = trailById.get("uji-suburbs-drive")!;
    expect(ujiDrive.transportMode).toBe("drive_walk");
    expect(ujiDrive.stops).toEqual(["uji-taiyogaoka", "uji-amagase-dam", "uji-actpal"]);
    expect(ujiDrive.driveMinutes).toBeGreaterThan(0);
    expect(ujiDrive.drivingKm).toBeGreaterThan(10);
    expect(ujiDrive.visits.some((v) => v.id === "uji-cultural-center" && v.priority === "optional")).toBe(
      true,
    );

    const driveStops = trailStops(ujiDrive);
    expect(buildGoogleMapsTripUrl(driveStops, "driving").url).toContain("travelmode=driving");
  });

  it.each(cityTrails)("validates $id stops, realistic time breakdown, trilingual copy & paths", (trail) => {
    const stops = trailStops(trail);
    expect(new Set(trail.stops).size).toEqual(stops.length);
    expect(trail.stay + trail.travel + trail.spare).toBe(trail.minutes);
    expect(trail.walkMinutes + trail.transitMinutes + trail.driveMinutes).toBe(trail.travel);
    expect(trail.durationRange[1]).toBeGreaterThan(trail.durationRange[0]);
    expect(trail.legs.length).toBe(stops.length - 1);

    for (const locale of ["zh", "ja", "en"] as const) {
      expect(trail.tierLabel[locale]).toBeTruthy();
      expect(trail.slopeSummary[locale]).toBeTruthy();
    }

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
      if (!leg.path) return;
      expect(leg.path.length).toBeGreaterThan(2);
      expect(haversineKm(leg.path[0], stops[i].coords)).toBeLessThan(0.055);
      expect(haversineKm(leg.path.at(-1)!, stops[i + 1].coords)).toBeLessThan(0.055);
      const meters = leg.path
        .slice(1)
        .reduce((sum, point, j) => sum + 1000 * haversineKm(leg.path![j], point), 0);
      expect(Math.abs(meters - leg.meters!)).toBeLessThan(10);
    });
  });

  it("ships attributed local CC photos for all 14 bundled city-walks spots", () => {
    const credits = readFileSync("public/assets/anime/city-walks/CREDITS.md", "utf-8");
    const localPhotoStopIds = [
      "shinanomachi-pedestrian-bridge",
      "shinjuku",
      "national-art-center-rond",
      "hida-furukawa-station",
      "hida-city-library",
      "hida-keta-wakamiya",
      "keihan-uji",
      "uji-bridge",
      "kumiko-bench",
      "asagiri",
      "kamakura-kokomae-crossing",
      "shichirigahama-coast",
      "enoden-enoshima-station",
      "enoshima-benten-bridge",
    ];
    for (const id of localPhotoStopIds) {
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

  it("exports valid GPX and KML with verified footpath tracks when present", () => {
    const trail = trailById.get("uji-riverside-short")!;
    const stops = trailStops(trail);
    const paths = trail.legs.flatMap((leg) => (leg.path ? [leg.path] : []));
    const parse = (xml: string) => new DOMParser().parseFromString(xml, "application/xml");
    const gpx = parse(buildTripGpx(stops, trail.ja, "ja", paths));
    const kml = parse(buildTripKml(stops, trail.zh, "zh", paths));
    expect(gpx.querySelectorAll("wpt")).toHaveLength(4);
    expect(gpx.querySelectorAll("rtept, parsererror")).toHaveLength(0);
    expect(gpx.querySelectorAll("trkseg")).toHaveLength(3);
    expect(kml.querySelectorAll("Point")).toHaveLength(4);
    expect(kml.querySelectorAll("MultiGeometry LineString")).toHaveLength(3);
  });
});

describe("P1 & P2: Scene Comparisons and Progressive Field Intel", () => {
  it("verifies all scene comparison entries link to valid places with trilingual framing guides", () => {
    expect(SCENE_COMPARISONS.length).toBeGreaterThanOrEqual(14);
    for (const sc of SCENE_COMPARISONS) {
      expect(placeById.has(sc.placeId)).toBe(true);
      expect(sc.referenceUrl).toMatch(/^https?:\/\//);
      expect(sc.framingGuide.horizonY).toBeGreaterThanOrEqual(0);
      expect(sc.framingGuide.horizonY).toBeLessThanOrEqual(100);
      for (const locale of ["zh", "ja", "en"] as const) {
        expect(sc.workTitle[locale]).toBeTruthy();
        expect(sc.episode[locale]).toBeTruthy();
        expect(sc.sceneTitle[locale]).toBeTruthy();
        expect(sc.sceneSummary[locale]).toBeTruthy();
        expect(sc.cameraSpot[locale]).toBeTruthy();
        expect(sc.framingCues[locale].length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("verifies progressive pilgrimage field intel covers key stops with verified metadata", () => {
    expect(PILGRIMAGE_INTEL_LIST.length).toBeGreaterThanOrEqual(12);
    for (const keyId of [
      "daikichi",
      "uji-obaku-nakaji",
      "uji-amagase-dam",
      "uji-actpal",
      "uji-taiyogaoka",
      "fujisawa-station",
      "enoshima-benzaiten-nakamise",
      "national-art-center-rond",
      "hida-city-library",
    ]) {
      expect(getPilgrimageIntel(keyId)).toBeDefined();
    }
    for (const intel of PILGRIMAGE_INTEL_LIST) {
      expect(placeById.has(intel.placeId)).toBe(true);
      expect(intel.updatedAt).toMatch(/^20\d\d-\d\d$/);
      expect(intel.summaryTags.length).toBeGreaterThan(0);
      for (const tag of intel.summaryTags) {
        expect(tag.zh && tag.ja && tag.en).toBeTruthy();
      }
    }
  });
});
