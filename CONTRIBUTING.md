# Contributing to Anime Atlas (动漫志 · アニメ誌)

Thank you for helping improve **Anime Atlas**! This is a pure static, open-source project documenting Japanese anime & manga history (1917–2026) and verified real-world pilgrimage locations across all 47 prefectures of Japan.

---

## What Contributions Are Most Welcome?

1. **Pilgrimage Location Fixes & Additions** (`app/anime/places-catalog.json`)
   - Correcting GPS coordinates (`[longitude, latitude]` — note longitude first!).
   - Updating transit access, opening hours, seasonal tips, or etiquette warnings.
   - Adding verified new real-world locations with authoritative sources.
2. **Trilingual Copy & Translations** (`zh` / `ja` / `en`)
   - Refining natural Japanese (`ja`), Simplified Chinese (`zh`), and English (`en`) copy.
   - Contributing Japanese synopses (`summaryJa`) for works in `app/anime/chronicle.json`.
3. **Photo Attribution & Wikimedia Commons Photos** (`app/anime/place-photos.json`)
   - All external location photos **must** come from Wikimedia Commons (or public-domain / CC-licensed sources) with explicit `file`, `credit`, and `license` fields.
   - Do **not** commit copyrighted anime screenshots directly into the repository.
4. **Curated Routes & Field Intel** (`app/anime/city-trails.ts`, `app/anime/routes-catalog.json`, `app/anime/pilgrimage-intel.ts`)
   - Verified cafes, bakeries, restaurants, slope/tide warnings, and realistic walking/transit durations.

---

## Data Schema Rules

### Adding or Editing a Location (`app/anime/places-catalog.json`)

```json
{
  "id": "kebab-case-unique-id",
  "workIds": ["euphonium"],
  "kind": "stage",
  "zh": "中文名称",
  "ja": "日本語名称",
  "en": "English Name",
  "cityZh": "宇治市",
  "cityJa": "宇治市",
  "cityEn": "Uji",
  "regionZh": "关西 · 京都府",
  "regionJa": "関西・京都府",
  "regionEn": "Kansai · Kyoto",
  "coords": [135.806245, 34.892951],
  "precision": "site",
  "public": true,
  "detailZh": "...",
  "detailJa": "...",
  "detailEn": "...",
  "accessZh": "...",
  "accessJa": "...",
  "accessEn": "...",
  "durationZh": "20–30 分钟",
  "durationJa": "20〜30分",
  "durationEn": "20–30 min",
  "seasonZh": "...",
  "seasonJa": "...",
  "seasonEn": "...",
  "sceneNoteZh": "...",
  "sceneNoteJa": "...",
  "sceneNoteEn": "...",
  "tipsZh": "...",
  "tipsJa": "...",
  "tipsEn": "...",
  "spotsZh": ["..."],
  "spotsJa": ["..."],
  "spotsEn": ["..."],
  "source": "https://official-or-authoritative-source.example/"
}
```

- **Coordinates**: Always `[longitude, latitude]` in WGS84 (`122.9 <= lon <= 146.0`, `24.0 <= lat <= 45.7`).
- **Privacy & Respect**: Active studios, schools, and private residences **must** set `"public": false` and include an exterior-only / respectful-pilgrimage note.
- **No Unverified Claims**: Every location and `relations` entry requires an authoritative `source` URL (official tourism map, official anime site, studio website, or encyclopedic reference).

---

## Local Verification Before Opening a PR

Whenever you edit `app/anime/chronicle.json` or `app/anime/places-catalog.json`, regenerate the slim client bundles and run the full validation suite:

```bash
npm run build:lite      # Regenerate chronicle-lite.json & places-lite.json
npm run validate:data   # Validate coords, work IDs, photo credits & routes
npm run lint            # ESLint (--max-warnings=0)
npm run typecheck       # Strict TypeScript check
npm run test:run        # Vitest unit & UI suite
npm run build           # Production Next.js build
```

---

## Data Sources & Licenses

- **Code**: [MIT License](./LICENSE)
- **Work metadata**: Bangumi (`bgm.tv` / `bangumi/Archive`), `bangumi-data`, AniList, Wikidata
- **Location photos**: Wikimedia Commons (CC BY / CC BY-SA / Public Domain, attributed per photo in `place-photos.json` & `city-photos.json`)
- **Map & walking geometry**: Geospatial Information Authority of Japan (GSI), Natural Earth, OpenStreetMap contributors & OSRM
