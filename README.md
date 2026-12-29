<div align="center">

# Anime Atlas · 动漫志

<p>
  <strong>English</strong> · <a href="README_ZH.md">简体中文 (Chinese)</a> · <a href="README_JA.md">日本語 (Japanese)</a>
</p>

<p><strong>An interactive chronology of Japanese animation &amp; manga (1917–2026) and real-world pilgrimage atlas across all 47 prefectures of Japan — scrub through a century of anime history, compare global ratings, stamp your 47-prefecture passport, and export custom GPX/KML trips.</strong></p>

<p><a href="https://geohu.com/anime?lang=en"><strong>Explore Live Demo (English UI) → geohu.com/anime</strong></a></p>

<p>
  <a href="https://geohu.com/anime?lang=en"><img src="https://img.shields.io/badge/Live%20Demo-geohu.com%2Fanime-b5452f" alt="Live Demo" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-c89132.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-111111" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149eca" alt="React 19" />
  <img src="https://img.shields.io/badge/Deploy-Zero%20Backend%20%2F%20Zero%20API%20Keys-3f6b53" alt="Pure Static Frontend" />
</p>

<p>
  <strong>Trailer · Japanese · 0:43</strong> ·
  <a href="https://www.youtube.com/watch?v=cUyktAjzHKY">Watch on YouTube</a> ·
  <a href="https://github.com/GeorgeSama-1/anime-atlas/raw/main/assets/anime-atlas-ja.mp4">Download MP4 (1080p · 9.9 MB)</a>
</p>

</div>

https://github.com/user-attachments/assets/a1d99ca3-7ee6-4a73-8cce-17b3a952bf04

---

## Why It's Fun to Explore

Have you ever wondered while watching anime or planning a trip to Japan:
- *"Where on today's map are Uji's Kumiko Bench, Kamakura's Enoden crossing, Hida-Furukawa's train footbridge, Akihabara's Radio Kaikan, Hakone's Tokyo-3, or the Nerima studio cradle where Astro Boy was born?"*
- *"How did Japanese animation evolve decade by decade—from 1917 celluloid shorts and 1963 weekly TV anime, through the 1970s mecha wave, 1980s Studio Ghibli & OVA boom, and 1995's Evangelion turning point, all the way to today's global cinema hits?"*
- *"Which anime classics are beloved in East Asia (Douban & Bangumi) yet overlooked on IMDb—or the other way around—and how can I bundle my favorite anime spots into an offline GPX/KML map for an actual trip to Japan?"*

**Anime Atlas (`anime-atlas`)** brings **13,169 anime & manga titles** (**2,785** curated core works + **10,384** on-demand Bangumi archive pack), **2,847 chronological milestones**, **549 verified locations across all 47 Japanese prefectures**, **708 real-world Wikimedia photos**, and **30 themed routes and 10 title-based itineraries** into a single paper-parchment & midnight-ink interactive atlas. Pure static frontend—zero backend, zero database, zero API keys.

---

## Core Features

Chronicle follows each era on the map. Open **Library** to search by title or browse posters, **Pilgrimage** for places and routes, and **Me** for saved works and trips. The compass opens special features, creator journeys and the quiz.

![Library highlights and poster grid](assets/preview-library.jpg)

### Plan a walk around a favorite title

Open **Pilgrimage → Plan a pilgrimage**, or search for a title, city, or stop. Select a walk to preview the photos and the time for travel, visits, and breaks. Start at the first stop or pick another one on the list.

![Plan a walk around a favorite title](assets/preview-city-walks.jpg)

| Area | Title | Route IDs |
| --- | --- | --- |
| Tokyo | Your Name. | `tokyo-yotsuya-short`, `tokyo-roppongi-halfday` |
| Hida-Furukawa | Your Name. | `hida-station-short`, `hida-foothills-walk` |
| Uji | Sound! Euphonium | `uji-riverside-short`, `uji-keihan-line-halfday`, `uji-suburbs-drive` |
| Kamakura | Slam Dunk | `kamakura-slumdunk-coastal` |
| Fujisawa & Enoshima | Rascal Does Not Dream | `aobuta-fujisawa-short`, `aobuta-enoshima-halfday` |

Open the Yotsuya walk at the Suga Shrine steps · `/anime?lang=en&mode=pilgrimage&route=tokyo-yotsuya-short&place=shinjuku`

The mobile panel opens to half or full height. Use **Navigate next** to get directions in Google Maps. Times exclude the journey to the start and the return trip. Check venue hours, trains, and local conditions before leaving.

Walking segments in Tokyo, Hida and Kamakura use [OSRM](https://routing.openstreetmap.de/about.html) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Uji uses the existing river walk. GPX and KML include only the mapped walks as tracks. Dashed connections show transfers. [Photo credits and licenses for the 19 images included with these walks](public/assets/anime/city-walks/CREDITS.md)

### 1. Century Chronicle (1917–2026): Imperial Eras, Historical Geography & Voice Narration

- **9 Historical Eras & Imperial Calendar**: Scrub from *Celluloid Dawn* (1917) through *Birth of TV Anime* (1963), *Mecha & Masterpiece Wave*, *1995 Auteur New Wave*, and *Global Simulcasts* (2026) with automatic **Taishō / Shōwa / Heisei / Reiwa** era year conversion and era seals.
- **Historical Japan Territory & Shinkansen Corridors**: Watch Japan's administrative map evolve across 5 periods—from pre-1945 context and postwar Allied occupation (`30°N` / `27°N` Ryukyu demarcation lines) to Okinawa's 1972 reversion and the modern 47 prefectures—while **Shinkansen high-speed rail corridors** unlock progressively from 1964 to 2016.
- **On This Day & Concurrent Airing**: Expand the **On This Day** strip in the Chronicle sidebar to jump straight to classic anime that premiered on today's date, or toggle **Airing** to inspect everything broadcasting in the same year.
- **Zoomable Timeline, Studio Filtering & Read Aloud**: Drag timeline edge handles to isolate any year range, click any studio pill (e.g. *Mushi Production*, *Toei Animation*, *Kyoto Animation*, *Studio Ghibli*) to filter its filmography, toggle browser speech-synthesis narration, and switch between **Paper Parchment Light**, **Midnight Ink Dark**, and ambient seasonal FX.

> [Try It Live: 1963 · Birth of TV Anime & Astro Boy (Mushi Production) →](https://geohu.com/anime?year=1963&lang=en) · [1995 · Neon Genesis Evangelion Turning Point →](https://geohu.com/anime?year=1995&lang=en)

<p>
  <a href="https://geohu.com/anime?lang=en">
    <img src="assets/preview-hero-en.jpg" alt="Anime Atlas — Interactive Century Chronicle (1917–2026), Japanese Era Map, Multi-Platform Ratings & On This Day" width="100%" />
  </a>
</p>

### 2. Seichi Junrei Atlas: 549 Locations Across 47 Prefectures · 30 Themed Routes + 10 Title-Based Itineraries

- **Three Curated Location Categories**: Browse **436 Story Stages**, **51 Production & Scouting Sites**, and **62 Museums & Culture Archives** across all 47 prefectures—complete with region/city/type filters, public-access badges, and clear exterior-only notices for active working studios (`public: false`).
- **Rich Location Dossiers & 708 Real Photos**: Open any pin to inspect scene-to-reality notes, production & scouting history, access transit, suggested visit duration, best season, numbered camera check-in spots, nearby locations with geodesic distance, and a fullscreen **Wikimedia Commons** photo lightbox (708 photos across 187 locations).
- **30 Walking, Rail & Studio History Routes**: Step through curated routes across Japan—including **Uji River Walk (*Sound! Euphonium*)** with cached high-resolution local street tiles, **Kamakura & Shonan Enoden Coast**, **Gifu Hida & Shirakawa-go**, **Tokyo Shinkai Lights & Shimokitazawa Rock**, **Hokkaido North Trail**, and nationwide studio-history corridors.

> [Try It Live: Uji River Walk (*Sound! Euphonium*, 4 stops with local street tiles) →](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=en) · [Kamakura-Kokomae Crossing (*Slam Dunk*) →](https://geohu.com/anime?mode=pilgrimage&place=kamakura-kokomae-crossing&lang=en)

![Pilgrimage Mode · Uji River Walk with Local Street Tiles and Stop Highlights](assets/preview-pilgrimage-uji.jpg)

### 3. Pilgrimage Passport, 47-Prefecture Conquest & Custom Trip Planner (GPX / KML)

- **47-Prefecture Conquest Map & Footprint Layer**: Stamp any location as **Visited** or **Want to Visit** and watch Japan's 47 prefectures light up in vermilion and gold both inside the **Pilgrimage Passport** modal and directly on the main interactive map (toggleable via **Layers → My Footprint**).
- **Watching Archive, Canvas Share Card & JSON Backup**: Mark anime as **Watched** or **Plan to Watch** to track era stamps, average scores, and top watched studios. Generate a `1200×675` **PNG Passport Share Card** locally via HTML5 Canvas (adapting to your active language and Light/Dark theme), and export/import full **JSON backups** (merge or replace) with zero cloud account required.
- **Custom Trip Planner & Offline Export**: Add any of the 549 places—or clone one of the 30 curated routes—into **My Trip**. Reorder stops manually or click **Optimize Order** (Nearest Neighbor + 2-opt TSP refinement) to shorten travel distance, preview your custom route live on the main map, share it via `?trip=...`, and export standard **GPX 1.1 (`.gpx`)**, **KML 2.2 (`.kml` for Google My Maps / Organic Maps)**, or multi-waypoint **Google Maps** directions.

> [Try It Live: Open Pilgrimage Passport →](https://geohu.com/anime?passport=places&lang=en) · [Preview a Shared Uji Custom Trip →](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&lang=en)

![Pilgrimage Passport · 47-Prefecture Japan Conquest Map & Region Progress](assets/preview-passport.jpg)

### 4. Epic Story Chronicles, 10 Master Creators & 12-Round Geo-Quiz

- **6 Landmark Story Chronicles (`Epics`)**: Follow multi-chapter historical arcs step-by-step on the map with autoplay and animated flight paths—*Celluloid Dawn (1917–1945)*, *The TV Anime Revolution*, *Mecha Revolution & Hand-Drawn Peak*, *The 1995 Auteur New Wave*, *Rise of Anime Pilgrimage*, and *Conquering World Cinema*.
- **10 Master Creator Trajectories (`Masters`)**: Trace career geographies across studios and scouting destinations for **Hayao Miyazaki**, **Osamu Tezuka**, **Hideaki Anno**, **Makoto Shinkai**, **Kyoto Animation**, **Isao Takahata**, **Satoshi Kon**, **Mamoru Oshii**, **Yoshiyuki Tomino**, and **Mamoru Hosoda**.
- **12-Round Anime Geo-Quiz (`Quiz`)**: Drop a pin on the blind Japan map from anime stage clues (Hakone, Uji, Hida-Furukawa, Kamakura, Yakushima, Akihabara, Sendai, Obihiro, Oarai, Chichibu, Lake Motosu, Shimokitazawa), get scored by Haversine geodesic distance, and earn ranks up to *Grand Anime Cartographer*.

> Try It Live: [1995 Auteur New Wave →](https://geohu.com/anime?story=1995-new-wave&lang=en) · [Hayao Miyazaki's Journey →](https://geohu.com/anime?creator=miyazaki&lang=en) · [Kyoto Animation Atlas →](https://geohu.com/anime?creator=kyoani&lang=en)

### 5. Multi-Dimensional Catalog, Century Trends & Cross-Platform Ratings

- **13,169 Titles & Cross-Platform Dossiers**: Inspect multi-platform scores and direct links to **Douban**, **IMDb**, **Bangumi**, **AniList**, **MyAnimeList**, **TMDB**, and **Wikipedia**, alongside full archival staff, cast, broadcast spans, and key-visual poster lightboxes.
- **Interactive Century Output & Genre Trend Chart (1917–2026)**: Expand the 12-decade bar chart under **Library → Filter & sort** to inspect output volume and top genres per decade; combine with the **Genre** filter to trace the rise of Mecha, Fantasy, or Slice of Life, and click any decade bar to filter immediately.
- **Multi-Platform Consensus & East-vs-West Rankings**: Filter across **Format**, **Genre**, **Season**, **Source Material**, **Decade**, and personal **Watched / Plan** status—or switch to one-click presets: **Multi-Platform Consensus**, **East > West** (higher on Douban/Bangumi than IMDb), and **West > East** (higher on IMDb/AniList than East Asia).

> [Try It Live: Open Multi-Dimensional Catalog & Century Trends →](https://geohu.com/anime?catalog=1&lang=en)

![Midnight Ink Dark Mode · Multi-Platform Consensus Catalog & Century Trend Chart](assets/preview-catalog-dark.jpg)

---

## Keyboard Shortcuts & Shareable Deep Links

### Keyboard Shortcuts

| Key / Action | Effect |
| :--- | :--- |
| **`/`** or **`Cmd/Ctrl + K`** | Focus the **Universal Search Box** (search 13,169 titles, studios, directors, 549 places, 6 epics & 10 masters) |
| **`←` / `→`** | Step to previous / next chronicle event, pilgrimage route stop, story chapter, or creator stop (`Shift + ← / →` jumps `10` years) |
| **`Space`** | Auto-play / pause timeline evolution, story chronicle, or creator journey |
| **`Esc`** | Close active modals, lightboxes, search dropdown, quiz, or story/creator overlays |
| **`Enter`** | Confirm dropped pin during **Quiz** mode |
| **`Drag` / `Wheel` / `Pinch`** | Pan & zoom the vector + relief + GSI street-tile Japan map |

### Shareable Deep Links

Click the **Share** button in the header (or inside any Work, Place, Route, or Custom Trip view) to copy a canonical URL, or construct links directly:

- **Specific year or title dossier**: [`?year=1995&lang=en`](https://geohu.com/anime?year=1995&lang=en) · [`?work=atom&lang=en`](https://geohu.com/anime?work=atom&lang=en) · [`?work=ghibli-chihiro&lang=en`](https://geohu.com/anime?work=ghibli-chihiro&lang=en) · [`?work=yourname&lang=en`](https://geohu.com/anime?work=yourname&lang=en) · [`?work=frieren&lang=en`](https://geohu.com/anime?work=frieren&lang=en)
- **Pilgrimage spot or curated route**: [`?mode=pilgrimage&place=uji-bridge&lang=en`](https://geohu.com/anime?mode=pilgrimage&place=uji-bridge&lang=en) · [`?mode=pilgrimage&place=akihabara-radio-kaikan&lang=en`](https://geohu.com/anime?mode=pilgrimage&place=akihabara-radio-kaikan&lang=en) · [`?mode=pilgrimage&route=uji&lang=en`](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=en) · [`?mode=pilgrimage&route=shonan&lang=en`](https://geohu.com/anime?mode=pilgrimage&route=shonan&lang=en) · [`?mode=pilgrimage&route=gifu-alps&lang=en`](https://geohu.com/anime?mode=pilgrimage&route=gifu-alps&lang=en)
- **Share a custom multi-stop trip**: [`?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=Uji+Day+Trip&lang=en`](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=Uji+Day+Trip&lang=en)
- **Story chronicles & master creators**: [`?story=tv-revolution&lang=en`](https://geohu.com/anime?story=tv-revolution&lang=en) · [`?story=1995-new-wave&ch=1&lang=en`](https://geohu.com/anime?story=1995-new-wave&ch=1&lang=en) · [`?creator=miyazaki&lang=en`](https://geohu.com/anime?creator=miyazaki&lang=en) · [`?creator=shinkai&lang=en`](https://geohu.com/anime?creator=shinkai&lang=en) · [`?creator=anno&lang=en`](https://geohu.com/anime?creator=anno&lang=en)
- **Catalog, Passport & UI language**: [`?catalog=1&lang=en`](https://geohu.com/anime?catalog=1&lang=en) · [`?passport=places&lang=en`](https://geohu.com/anime?passport=places&lang=en) · [`?lang=zh`](https://geohu.com/anime?lang=zh) · [`?lang=ja`](https://geohu.com/anime?lang=ja) · [`?lang=en`](https://geohu.com/anime?lang=en)

| Parameter | Description |
| :--- | :--- |
| `lang` | UI language: `zh` (Chinese), `ja` (Japanese), or `en` (English) |
| `mode` | Main workspace mode: `history` (Chronicle) or `pilgrimage` (Pilgrimage Map) |
| `year` / `event` | Jump timeline to a specific year (`1917`–`2026`) or exact chronicle event ID |
| `work` | Open a title's full archival dossier (supports both core and archive pack IDs) |
| `place` | Focus and open a pilgrimage location dossier by ID |
| `route` | Launch a themed route or a city walk by ID |
| `trip` / `tripName` | Preview a comma-separated list of custom place IDs as a shareable itinerary |
| `story` / `ch` | Open a landmark Story Chronicle (optional 0-based chapter index `ch`) |
| `creator` / `stop` | Open a Master Creator trajectory (optional 0-based stop index `stop`) |
| `catalog=1` | Open the Library. Choose **Filter & sort** for rankings and decade trends. |
| `passport` | Open Pilgrimage Passport directly on `places`, `works`, or `trip` tab |

---

## Run Locally & Deploy

### Quick Start

Requires **Node.js >= 20.19** (recommended: Node 22 LTS). Zero `.env` variables or external services needed:

```bash
git clone https://github.com/GeorgeSama-1/anime-atlas.git
cd anime-atlas
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (also mounted at `/anime`).

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Next.js development server |
| `npm run build` | Build production static bundle (`/` and `/anime`) |
| `npm run start` | Serve production build locally |
| `npm run test:run` | Run Vitest unit, catalog, i18n & UI test suite |
| `npm run typecheck` | Run strict TypeScript checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint with `--max-warnings=0` |

### One-Click Deployment

Deploy out of the box on **Vercel**, **Netlify**, or any Node/Next.js host:
1. Import [`GeorgeSama-1/anime-atlas`](https://github.com/GeorgeSama-1/anime-atlas) into [Vercel](https://vercel.com/new).
2. Keep default Next.js build settings (`npm run build`).
3. Deploy — no environment variables or database setup required.

<details>
<summary>Project Structure</summary>

```text
anime-atlas/
├── app/
│   ├── layout.tsx                   # Root shell, anti-FOUC theme & trilingual locale init
│   ├── page.tsx                     # Root entry rendering <AnimeAtlas />
│   ├── globals.css                  # Typography tokens (--section-serif) & viewport rules
│   └── anime/
│       ├── anime-atlas.tsx          # Main interactive chronicle & pilgrimage workspace
│       ├── atlas-map.tsx            # Interactive SVG/canvas Japan map, arcs, routes & footprint
│       ├── atlas-fx-canvas.tsx      # Ambient seasonal particle & flight trail canvas
│       ├── passport-modal.tsx       # 47-prefecture passport, watch archive, share card & trip planner
│       ├── passport-store.ts        # Standalone localStorage passport & itinerary store
│       ├── trip-export.ts           # Route 2-opt optimizer, GPX 1.1, KML 2.2 & Google Maps export
│       ├── url-state.ts             # Deep-link query parser, builder & debounced history sync
│       ├── chronicle-insights.ts    # On This Day, century trends, 47-prefecture & cross-platform metrics
│       ├── catalog-insights.tsx     # On This Day strip, decade trend chart & cross-platform filters
│       ├── chronicle.json           # Core curated works (2,785) & events (2,847)
│       ├── places-catalog.json      # 549 curated Japanese anime locations across 47 prefectures
│       ├── routes-catalog.json      # 30 walking, rail & studio-history pilgrimage routes
│       ├── place-photos.json        # 709 Wikimedia Commons real-world photo entries
│       ├── map-shapes.json          # Japan 47-prefecture & regional vector geometry
│       ├── era-meta.ts              # Imperial eras, formats, genres, seasons & seals
│       ├── japan-geo-history.ts     # Historical Japanese territory phases & Shinkansen corridors
│       ├── creator-chronicles.ts    # 10 master director & studio trajectories
│       ├── story-chronicles.ts      # 6 landmark multi-chapter anime history chronicles
│       ├── quiz-data.ts             # 12-round geo-quiz deck & Haversine scoring
│       ├── fx-store.ts              # Standalone FX preference store
│       ├── theme-store.ts           # Standalone Light/Dark theme store
│       ├── locale-sync.ts           # Trilingual locale persistence & URL sync
│       └── __tests__/               # Vitest unit, catalog, i18n & feature UI test suites
├── assets/                          # README UI preview screenshots
├── public/
│   ├── assets/anime/                # Japan relief raster & 25 cached Uji street tiles
│   └── data/anime-bgm-archive.json  # Compact v2 on-demand 10,384-title archive pack
└── .github/workflows/ci.yml         # Lint, typecheck, test & build CI pipeline
```

</details>

---

## Data Sources, Attribution & License

The **source code** of this repository is released under the [MIT License](./LICENSE). Third-party metadata, external imagery, and geographic reference datasets remain the property of their respective authors under their original terms:

| Asset / Layer | Source | License / Notes |
| :--- | :--- | :--- |
| Source code & UI | This project | [MIT License](./LICENSE) |
| Anime & manga metadata | Compiled & cross-referenced from [Bangumi (`bgm.tv`)](https://bgm.tv/) / `bangumi/Archive`, [bangumi-data](https://github.com/bangumi-data/bangumi-data), [AniList](https://anilist.co/), and [Wikidata](https://www.wikidata.org/) | Subject to upstream community licenses; work posters load dynamically at runtime |
| Location photographs | [Wikimedia Commons](https://commons.wikimedia.org/) | All 709 entries in `place-photos.json` carry explicit `credit` & `license` metadata; [19 bundled city-walk photos](public/assets/anime/city-walks/CREDITS.md) |
| Map & street tiles | [Geospatial Information Authority of Japan (国土地理院 / GSI)](https://maps.gsi.go.jp/development/ichiran.html), Natural Earth & OpenStreetMap reference | Historical territorial phases are schematic educational overlays |

- **Respectful Pilgrimage Note**: Active production studios and private sites marked as non-public (`public: false`) are documented strictly for historical and geographic context. Please respect local residents and do not intrude on private workspaces.
- **Inspiration**: The parchment-atlas cartography, thematic story chronicles, creator trajectory arcs, and geo-quiz UX draw inspiration from [jiangshan-map (江山时序)](https://github.com/DeanChensj/jiangshan-map).
- **Contributing & Data Quality**: See [CONTRIBUTING.md](./CONTRIBUTING.md) for JSON schemas, photo attribution rules, and running `npm run validate:data` (plus a ready-to-enable weekly check workflow in `docs/workflows/data-quality.yml`). Issues and Pull Requests are warmly welcome!

Copyright © 2026 George Hu. Source code licensed under the [MIT License](./LICENSE).
