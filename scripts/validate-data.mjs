#!/usr/bin/env node
/**
 * Comprehensive data quality validator for Anime Atlas.
 * Checks:
 *  1. Coordinates within Japan bounds, non-NaN, no exact duplicates
 *  2. Work IDs and sourced relations resolve across all 13,169 works
 *  3. Photo attribution (credit + Wikimedia filename) across place-photos.json & city-photos.json
 *  4. Route stop referential integrity across routes-catalog.json
 *  5. Lite packs (`chronicle-lite.json` & `places-lite.json`) stay in sync with canonical JSON
 *  6. Optional `--check-links` mode samples external photo/source URLs via HTTP HEAD
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const animeDir = join(rootDir, "app", "anime");

const errors = [];
const warnings = [];

const chronicle = JSON.parse(readFileSync(join(animeDir, "chronicle.json"), "utf8"));
const chronicleLite = JSON.parse(readFileSync(join(animeDir, "chronicle-lite.json"), "utf8"));
const places = JSON.parse(readFileSync(join(animeDir, "places-catalog.json"), "utf8"));
const placesLite = JSON.parse(readFileSync(join(animeDir, "places-lite.json"), "utf8"));
const routes = JSON.parse(readFileSync(join(animeDir, "routes-catalog.json"), "utf8"));
const placePhotos = JSON.parse(readFileSync(join(animeDir, "place-photos.json"), "utf8"));
const cityPhotos = JSON.parse(readFileSync(join(animeDir, "city-photos.json"), "utf8"));
const bgmPack = JSON.parse(
  readFileSync(join(rootDir, "public", "data", "anime-bgm-archive.json"), "utf8"),
);

// 1. Work ID registry (curated + 10k archive)
const allWorkIds = new Set(chronicle.works.map((w) => w.id));
for (const row of bgmPack.rows ?? []) {
  allWorkIds.add(`bgm-arc-${row[0]}`);
}

// 2. Lite-pack parity check
if (chronicleLite.works.length !== chronicle.works.length) {
  errors.push(
    `chronicle-lite.json works count (${chronicleLite.works.length}) !== chronicle.json (${chronicle.works.length}). Run: node scripts/build-atlas-lite.mjs`,
  );
}
if (chronicleLite.events.length !== chronicle.events.length) {
  errors.push(
    `chronicle-lite.json events count (${chronicleLite.events.length}) !== chronicle.json (${chronicle.events.length}). Run: node scripts/build-atlas-lite.mjs`,
  );
}
if (placesLite.length !== places.length) {
  errors.push(
    `places-lite.json count (${placesLite.length}) !== places-catalog.json (${places.length}). Run: node scripts/build-atlas-lite.mjs`,
  );
}

// 3. Place coordinates, uniqueness, trilingual copy, work refs & relations
const placeById = new Map();
const coordMap = new Map();
for (const p of places) {
  if (placeById.has(p.id)) errors.push(`Duplicate place id: ${p.id}`);
  placeById.set(p.id, p);

  if (!Array.isArray(p.coords) || p.coords.length !== 2) {
    errors.push(`Place ${p.id} missing valid [lon, lat] coords`);
  } else {
    const [lon, lat] = p.coords;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      errors.push(`Place ${p.id} has non-finite coords`);
    } else if (lon < 122.9 || lon > 146.0 || lat < 24.0 || lat > 45.7) {
      errors.push(`Place ${p.id} coords out of Japan bounds: [${lon}, ${lat}]`);
    }
    const coordKey = `${lon.toFixed(5)},${lat.toFixed(5)}`;
    if (coordMap.has(coordKey)) {
      errors.push(`Exact duplicate coordinates between ${coordMap.get(coordKey)} and ${p.id}`);
    } else {
      coordMap.set(coordKey, p.id);
    }
  }

  for (const field of ["zh", "ja", "en", "detailZh", "detailJa", "detailEn"]) {
    if (!p[field] || typeof p[field] !== "string" || !p[field].trim()) {
      errors.push(`Place ${p.id} missing required trilingual field: ${field}`);
    }
  }
  if (!p.source || !/^https?:\/\//.test(p.source)) {
    errors.push(`Place ${p.id} missing valid http(s) source URL`);
  }
  for (const wid of p.workIds ?? []) {
    if (!allWorkIds.has(wid)) {
      errors.push(`Place ${p.id} references unknown workId: ${wid}`);
    }
  }
  for (const rel of p.relations ?? []) {
    if (!allWorkIds.has(rel.workId)) {
      errors.push(`Place ${p.id} relation references unknown workId: ${rel.workId}`);
    }
    if (!rel.source || !/^https?:\/\//.test(rel.source)) {
      errors.push(`Place ${p.id} relation (${rel.workId}) missing valid source URL`);
    }
  }
}

// 4. Photo attribution check (place-photos.json + city-photos.json)
let photoCount = 0;
let creditedCount = 0;
const photoUrls = [];
for (const [label, map] of [
  ["place-photos.json", placePhotos],
  ["city-photos.json", cityPhotos],
]) {
  for (const [pid, arr] of Object.entries(map)) {
    if (!placeById.has(pid)) {
      warnings.push(`${label} contains photo entry for unknown placeId: ${pid}`);
    }
    for (const item of arr) {
      photoCount += 1;
      if (!item.url || !item.file) {
        errors.push(`${label} [${pid}] photo missing url or file`);
      } else if (/^https?:\/\//.test(item.url)) {
        photoUrls.push({ pid, url: item.url });
      }
      if (item.credit && typeof item.credit === "string" && item.credit.trim().length > 0) {
        creditedCount += 1;
      } else {
        errors.push(`${label} [${pid}] photo (${item.file}) missing credit attribution`);
      }
    }
  }
}

// 5. Route integrity
const routeIds = new Set();
for (const rt of routes) {
  if (routeIds.has(rt.id)) errors.push(`Duplicate route id: ${rt.id}`);
  routeIds.add(rt.id);
  for (const sid of rt.stops ?? []) {
    if (!placeById.has(sid)) {
      errors.push(`Route ${rt.id} references unknown stop id: ${sid}`);
    }
  }
}

// 6. Optional live link sampling (--check-links)
async function checkSampleLinks() {
  if (!process.argv.includes("--check-links")) return;
  const sample = photoUrls.filter((_, idx) => idx % 20 === 0).slice(0, 35);
  let broken = 0;
  for (const { pid, url } of sample) {
    try {
      const res = await fetch(url, {
        method: "HEAD",
        headers: { "User-Agent": "AnimeAtlasCI/1.0 (https://github.com/GeorgeSama-1/anime-atlas)" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok && res.status !== 405 && res.status !== 429) {
        warnings.push(`Broken photo URL (${res.status}) for ${pid}: ${url}`);
        broken += 1;
      }
    } catch (err) {
      warnings.push(`Photo check timeout/error for ${pid}: ${err?.message ?? err}`);
    }
  }
  console.log(`Link check sampled ${sample.length} photo URLs (${broken} broken).`);
}

await checkSampleLinks();

console.log(
  `Validated ${allWorkIds.size} works, ${places.length} places, ${routes.length} routes, ${photoCount} photos (${creditedCount} credited).`,
);
if (warnings.length > 0) {
  console.warn(`Warnings (${warnings.length}):\n  - ${warnings.slice(0, 20).join("\n  - ")}`);
}
if (errors.length > 0) {
  console.error(`Errors (${errors.length}):\n  - ${errors.slice(0, 30).join("\n  - ")}`);
  process.exit(1);
}
console.log("Data quality validation passed with 0 errors.");
