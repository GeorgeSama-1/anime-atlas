# 动漫志 · Anime Atlas

> **An interactive chronology of Japanese animation & manga (1917–2026) and real-world anime pilgrimage atlas across Japan.**  
> **日本动画与漫画百年编年史（1917–2026）与圣地巡礼交互地图图鉴。**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-geohu.com%2Fanime-b5452f)](https://geohu.com/anime)
[![License: MIT](https://img.shields.io/badge/License-MIT-c89132.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-111111)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca)](https://react.dev/)

**Live Demo / 在线体验**：https://geohu.com/anime

<p align="center">
  <a href="https://geohu.com/anime">
      <img src="docs/screenshots/hero-zh.jpg" alt="动漫志 · Anime Atlas — 百年编年史与圣地巡礼地图" width="760">
  </a>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/pilgrimage-map.jpg" alt="圣地巡礼图鉴：546 个地点与 30 条路线"></td>
    <td width="50%"><img src="docs/screenshots/uji-route.jpg" alt="宇治川步行线：圣地巡礼路线详情"></td>
    <tr>
    <td align="center"><sub>圣地巡礼图鉴 · 546 个地点 / 30 条路线</sub></td>
      <td align="center"><sub>巡礼路线详情 · 以宇治川步行线为例</sub></td>
  </tr>
</table>

---

## ✨ Features / 核心特性

- **Century Chronicle (百年编年史模式，1917–2026)**
  - **2,785** curated core works & **2,847** chronological milestone events (`app/anime/chronicle.json`), plus an on-demand archive pack of **10,384** titles (`public/data/anime-bgm-archive.json`).
  - Automatic Japanese imperial era formatting (**Taishō / Shōwa / Heisei / Reiwa**), studio & creator chronicles, multi-platform rating links (Bangumi / AniList / MAL / Douban / IMDb), and full-text search across titles, studios, staff, and locations.
- **Seichi Junrei / Pilgrimage Map (日本圣地巡礼图鉴)**
  - **546** curated Japanese locations categorized into **Story Stages (作品舞台)**, **Production & Scouting Sites (制作与采风)**, and **Museums & Culture (纪念与文化)** — with clear public-access notices for private/active studios.
  - **30** curated walking & intercity pilgrimage routes across Japan (Uji, Kamakura, Hida-Takayama, Tokyo, etc.) with Google Maps navigation links.
  - **709** real-world photographs across **178** locations via Wikimedia Commons.
  - Custom interactive Japan vector + relief map with local street-tile zoom, historical territory overlays, Shinkansen corridors, and spatiotemporal story arcs.
- **Interactive Geo-Quiz (舆图小试)**
  - Pinpoint famous anime landmarks on the map and get scored by Haversine distance.
- **Trilingual & Dual-Theme (三语 + 双色主题)**
  - Instant switching between **中文 / 日本語 / English** (persisted via `localStorage` and `?lang=zh|ja|en`).
  - **Paper Parchment Light** & **Midnight Ink Dark** themes plus toggleable ambient seasonal canvas effects.
- **Pure Static Frontend (纯前端零依赖部署)**
  - **Zero backend, zero database, zero API keys** — clone and run immediately.

---

## 🚀 Quick Start / 本地运行

Requires **Node.js >= 20.19** (recommended: Node 22 LTS).

```bash
git clone https://github.com/GeorgeSama-1/anime-atlas.git
cd anime-atlas
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (also accessible at `/anime`).

### Available Scripts / 常用命令

```bash
npm run dev        # Start local development server
npm run build      # Build production bundle
npm run start      # Run production server
npm run test:run   # Run Vitest unit & UI test suite
npm run typecheck  # TypeScript strict type check
npm run lint       # ESLint check (--max-warnings=0)
```

---

## ☁️ Deployment / 部署

Because Anime Atlas requires no environment variables or backend services, it deploys out of the box on **Vercel** (recommended), Netlify, or any Node/Next.js host:

1. Import this repository into [Vercel](https://vercel.com/new).
2. Keep the default Next.js build settings (`npm run build`).
3. Deploy — no `.env` configuration needed.

---

## 🗂️ Project Structure / 目录结构

```text
anime-atlas/
├── app/
│   ├── layout.tsx                   # Root HTML shell, anti-FOUC theme/locale init
│   ├── page.tsx                     # Root route rendering <AnimeAtlas />
│   ├── globals.css                  # Typography tokens (--section-serif) & viewport rules
│   └── anime/
│       ├── anime-atlas.tsx          # Main interactive chronicle & pilgrimage workspace
│       ├── atlas-map.tsx            # Interactive SVG/canvas Japan map, arcs & routes
│       ├── atlas-fx-canvas.tsx      # Ambient seasonal particle effects canvas
│       ├── chronicle.json           # Core curated works (2,785) & events (2,847)
│       ├── places-catalog.json      # 546 curated anime locations across Japan
│       ├── routes-catalog.json      # 30 walking & intercity pilgrimage routes
│       ├── place-photos.json        # 709 Wikimedia Commons location photo entries
│       ├── map-shapes.json          # Japan prefectural & regional vector geometry
│       ├── era-meta.ts              # Imperial eras, formats, genres & seals
│       ├── japan-geo-history.ts     # Historical Japanese territory & Shinkansen data
│       ├── creator-chronicles.ts    # Key directors, studios & creative lineages
│       ├── story-chronicles.ts      # Thematic & editorial history arcs
│       ├── quiz-data.ts             # Geo-quiz deck & Haversine distance scoring
│       ├── fx-store.ts              # Standalone FX preference store
│       ├── theme-store.ts           # Standalone Light/Dark theme store
│       ├── locale-sync.ts           # Trilingual locale persistence & URL sync
│       └── __tests__/               # Vitest unit, catalog & i18n tests
├── public/
│   ├── assets/anime/                # Japan relief raster & 25 local street map tiles
│   └── data/anime-bgm-archive.json  # Expandable 10,384-title archive pack
└── .github/workflows/ci.yml         # Lint, typecheck, test & build CI pipeline
```

---

## 📚 Data Sources & Attribution / 数据来源与版权声明

The **source code** of this repository is licensed under the [MIT License](./LICENSE).  
Third-party metadata, external imagery, and geographic data referenced by this project remain the property of their respective authors and are governed by their original licenses:

- **Anime & Manga Metadata**: Compiled and cross-referenced from open community databases including [Bangumi (`bgm.tv`)](https://bgm.tv/) / `bangumi/Archive`, [bangumi-data](https://github.com/bangumi-data/bangumi-data), [AniList](https://anilist.co/), and [Wikidata](https://www.wikidata.org/). Work posters are loaded dynamically from upstream public endpoints at runtime rather than redistributed in this repository.
- **Location Photographs**: Served directly from [Wikimedia Commons](https://commons.wikimedia.org/) with original Commons filenames preserved in `app/anime/place-photos.json` for attribution and licensing lookup.
- **Map & Geographic Reference**: References geographic data from the [Geospatial Information Authority of Japan (国土地理院 / GSI)](https://maps.gsi.go.jp/development/ichiran.html).
- **Respectful Pilgrimage Note**: Active production studios and private residences marked as non-public (`public: false`) are included strictly for historical/geographic context — please respect local residents and do not intrude on private studio workspaces.

---

## 🤝 Contributing / 参与贡献

Issues and Pull Requests are very welcome — especially for:
- Adding or correcting historical anime milestones, staff credits, or translations (中/日/EN)
- Refining pilgrimage coordinates, public-access notes, or transit tips
- Improving mobile ergonomics and map rendering performance

If you find this project helpful, feel free to leave a ⭐ on GitHub or visit the live site at [geohu.com/anime](https://geohu.com/anime).
