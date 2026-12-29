#!/usr/bin/env node
/**
 * Generates slim client index JSON files (`chronicle-lite.json` & `places-lite.json`)
 * from the canonical `chronicle.json` and `places-catalog.json` sources.
 * Heavy prose fields (summaries, cast, tags, relations, tips, scene notes) stay in
 * the canonical files and are lazy-loaded via dynamic import() on demand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const animeDir = join(__dirname, "..", "app", "anime");

const WORK_DETAIL_KEYS = new Set([
  "summaryZh",
  "summaryJa",
  "summaryEn",
  "cast",
  "tags",
  "dbHonors",
  "orig",
  "music",
  "wikiZh",
  "site",
  "posterLarge",
]);

const PLACE_DETAIL_KEYS = new Set([
  "relations",
  "detailZh",
  "detailJa",
  "detailEn",
  "accessZh",
  "accessJa",
  "accessEn",
  "seasonZh",
  "seasonJa",
  "seasonEn",
  "sceneNoteZh",
  "sceneNoteJa",
  "sceneNoteEn",
  "productionNoteZh",
  "productionNoteJa",
  "productionNoteEn",
  "historyNoteZh",
  "historyNoteJa",
  "historyNoteEn",
  "tipsZh",
  "tipsJa",
  "tipsEn",
  "spotsZh",
  "spotsJa",
  "spotsEn",
]);

const chronicle = JSON.parse(readFileSync(join(animeDir, "chronicle.json"), "utf8"));
const HERO_SYNOPSIS_KEEP_IDS = new Set(["atom"]);
const liteWorks = chronicle.works.map((work) => {
  const out = {};
  const keepSynopsis = HERO_SYNOPSIS_KEEP_IDS.has(work.id);
  for (const [k, v] of Object.entries(work)) {
    if (!WORK_DETAIL_KEYS.has(k) || (keepSynopsis && (k === "summaryZh" || k === "summaryJa" || k === "summaryEn"))) {
      out[k] = v;
    }
  }
  return out;
});
const chronicleLite = { works: liteWorks, events: chronicle.events };
writeFileSync(
  join(animeDir, "chronicle-lite.json"),
  JSON.stringify(chronicleLite),
  "utf8",
);

const places = JSON.parse(readFileSync(join(animeDir, "places-catalog.json"), "utf8"));
const litePlaces = places.map((place) => {
  const out = {};
  for (const [k, v] of Object.entries(place)) {
    if (!PLACE_DETAIL_KEYS.has(k)) out[k] = v;
  }
  // Preserve earliest relation year if any so chronological place unlock stays exact
  const relYears = (place.relations ?? [])
    .map((r) => r.year)
    .filter((y) => typeof y === "number");
  if (relYears.length > 0) {
    out.firstRelYear = Math.min(...relYears);
  }
  return out;
});
writeFileSync(
  join(animeDir, "places-lite.json"),
  JSON.stringify(litePlaces),
  "utf8",
);

const chBytes = Buffer.byteLength(JSON.stringify(chronicleLite));
const plBytes = Buffer.byteLength(JSON.stringify(litePlaces));
console.log(
  `Built lite packs: chronicle-lite.json (${(chBytes / 1024).toFixed(0)} KB), places-lite.json (${(plBytes / 1024).toFixed(0)} KB)`,
);
