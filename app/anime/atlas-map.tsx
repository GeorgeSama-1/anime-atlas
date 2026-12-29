"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, LocateFixed, Minus, Plus, X } from "lucide-react";
import shapes from "./map-shapes.json";
import cachedTiles from "./local-tiles.json";
import { AtlasFxCanvas, type FxBurst, type FxFlight } from "./atlas-fx-canvas";
import { getEraSeal, type AtlasLocale, type EraDescriptor } from "./era-meta";
import type { CreatorChronicle } from "./creator-chronicles";
import { getStorySeal, type AnimeStoryChronicle } from "./story-chronicles";
import {
  OKINAWA_INDEX,
  PRE1945_COLONIAL_COAST_INDICES,
  SHINKANSEN_CORRIDORS,
  getPrefectureHistoricalStatus,
  getTerritorySnapshot,
} from "./japan-geo-history";
import s from "./atlas-map.module.css";

export type MapMarker = {
  id: string;
  label: string;
  city: string;
  kind: "stage" | "creation" | "culture";
  lon: number;
  lat: number;
  status?: "active" | "unlocked" | "future" | "current" | "passed" | "upcoming";
  stepNumber?: number;
};

export type MapFocus = {
  lon: number;
  lat: number;
  zoom: number;
  fitRoute?: boolean;
  key: number;
};

export type MapCallout = {
  id: string;
  yearLabel: string;
  badge?: string;
  title: string;
  text: string;
  actionLabel: string;
};

export type MapArc = {
  id: string;
  from: [number, number];
  to: [number, number];
  active?: boolean;
};

export type MapQuizOverlay = {
  active: boolean;
  guess: [number, number] | null;
  revealed: boolean;
  target: [number, number];
  targetLabel: string;
  onDropPin: (coords: [number, number]) => void;
};

type Props = {
  markers: MapMarker[];
  focus: MapFocus | null;
  selectedId: string | null;
  relief: boolean;
  labelsVisible: boolean;
  arcsVisible: boolean;
  corridorsVisible: boolean;
  fxEnabled: boolean;
  era: EraDescriptor;
  activeYear: number;
  imperialYear: string;
  isHistory: boolean;
  callout: MapCallout | null;
  arcs: MapArc[];
  creatorJourney?: {
    creator: CreatorChronicle;
    stopIndex: number;
    onSelectStop: (idx: number) => void;
  } | null;
  storyJourney?: {
    story: AnimeStoryChronicle;
    chapterIndex: number;
    onSelectChapter: (idx: number) => void;
  } | null;
  quizOverlay?: MapQuizOverlay | null;
  flightCoords: { from: [number, number]; to: [number, number]; key: number } | null;
  onRecord: () => void;
  onSelect: (id: string) => void;
  route: [number, number][];
  routeDashed?: boolean;
  routeLegs?: { path?: [number, number][] }[];
  walkProgress?: number;
  showFootprint?: boolean;
  visitedPrefIndices?: Set<number>;
  wantPrefIndices?: Set<number>;
  visitedPlaceIds?: Set<string>;
  locale: AtlasLocale;
};

const cached = new Set(cachedTiles);
const rad = Math.PI / 180;
const project = (latitude: number) =>
  Number((-Math.asinh(Math.tan(latitude * rad)) / rad).toFixed(8));
const unproject = (y: number) =>
  Number((Math.atan(Math.sinh(-y * rad)) / rad).toFixed(5));
const home = { x: 136.6, y: project(35.4), zoom: 4.12 };

const regionLabels: [number, number, string, string, string, boolean][] = [
  [143, 43.7, "北海道", "北海道", "Hokkaido", false],
  [140.8, 39.4, "本州", "本州", "Honshu", false],
  [133.2, 33.65, "四国", "四国", "Shikoku", false],
  [130.65, 32.55, "九州", "九州", "Kyushu", false],
  [127.68, 26.38, "冲绳", "沖縄", "Okinawa", false],
  [133.5, 39.1, "日本海", "日本海", "Sea of Japan", true],
  [144.6, 33.2, "太平洋", "太平洋", "Pacific Ocean", true],
];

const towns: [number, number, string, string, string][] = [
  [141.35, 43.06, "札幌", "札幌", "Sapporo"],
  [140.74, 40.82, "青森", "青森", "Aomori"],
  [140.87, 38.27, "仙台", "仙台", "Sendai"],
  [139.04, 37.92, "新潟", "新潟", "Niigata"],
  [136.66, 36.56, "金泽", "金沢", "Kanazawa"],
  [136.91, 35.18, "名古屋", "名古屋", "Nagoya"],
  [135.5, 34.69, "大阪", "大阪", "Osaka"],
  [132.46, 34.39, "广岛", "広島", "Hiroshima"],
  [133.53, 33.56, "高知", "高知", "Kochi"],
  [130.4, 33.59, "福冈", "福岡", "Fukuoka"],
  [130.56, 31.6, "鹿儿岛", "鹿児島", "Kagoshima"],
];

const limitZoom = (z: number) => Math.min(17, Math.max(3.6, z));
const clampX = (x: number) => Math.min(154, Math.max(120, x));
const clampY = (y: number) => Math.min(project(20), Math.max(project(50), y));

function buildCurvedPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const lift = Math.min(72, Math.max(16, dist * 0.24));
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;
  const nx = -dy / dist;
  const ny = dx / dist;
  const sign = ny <= 0 ? 1 : -1;
  const cx = mx + nx * lift * sign;
  const cy = my + ny * lift * sign - lift * 0.18;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function AnimeAtlasMap({
  markers,
  focus,
  selectedId,
  onSelect,
  route,
  routeDashed = false,
  routeLegs,
  walkProgress = 0,
  showFootprint = true,
  visitedPrefIndices,
  wantPrefIndices,
  visitedPlaceIds,
  locale,
  relief,
  labelsVisible,
  arcsVisible,
  corridorsVisible,
  fxEnabled,
  era,
  activeYear,
  imperialYear,
  isHistory,
  callout,
  arcs,
  creatorJourney,
  storyJourney,
  quizOverlay,
  flightCoords,
  onRecord,
}: Props) {
  const tr = useCallback(
    (zhText: string, jaText: string, enText: string) =>
      locale === "zh" ? zhText : locale === "ja" ? jaText : enText,
    [locale],
  );
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredPref, setHoveredPref] = useState<{
    index: number;
    x: number;
    y: number;
  } | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [pauseTiles, setPauseTiles] = useState(false);
  const [tilesSettled, setTilesSettled] = useState(true);
  const tileSettleTimerRef = useRef<number | null>(null);
  const [burst, setBurst] = useState<FxBurst | null>(null);
  const [flight, setFlight] = useState<FxFlight | null>(null);
  const [stampBanner, setStampBanner] = useState<{
    key: number;
    seal: string;
    year: string;
    title: string;
    sub: string;
  } | null>(null);
  const surface = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 800, height: 480 });
  const [view, setView] = useState(home);
  const viewRef = useRef(home);
  const animRafRef = useRef<number | null>(null);
  const burstSeqRef = useRef(0);
  const prevEraIdRef = useRef(era.id);
  const prevStoryIdRef = useRef<string | null>(null);
  const stampSeqRef = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragMovedRef = useRef(false);

  const territory = getTerritorySnapshot(activeYear);
  const isQuizActive = Boolean(quizOverlay?.active);
  const hasJourney = Boolean(creatorJourney || storyJourney);

  useEffect(() => {
    viewRef.current = view;
    if (view.zoom < 8) return;
    if (tileSettleTimerRef.current !== null) {
      window.clearTimeout(tileSettleTimerRef.current);
    }
    if (isMoving) {
      tileSettleTimerRef.current = window.setTimeout(() => {
        setTilesSettled(true);
        tileSettleTimerRef.current = null;
      }, 150);
    }
    return () => {
      if (tileSettleTimerRef.current !== null) {
        window.clearTimeout(tileSettleTimerRef.current);
        tileSettleTimerRef.current = null;
      }
    };
  }, [view, isMoving]);

  const stopCameraAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      setPauseTiles(false);
      animRafRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target: { x: number; y: number; zoom: number }, durationMs = 680) => {
      stopCameraAnim();
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || durationMs <= 0) {
        viewRef.current = target;
        setView(target);
        return;
      }
      const start = { ...viewRef.current };
      const dist = Math.hypot(target.x - start.x, target.y - start.y);
      const zoomDip =
        dist > 1.8 && Math.min(start.zoom, target.zoom) > 5.5
          ? Math.min(2.1, dist * 0.28)
          : 0;
      const startTime = performance.now();

      const step = (now: number) => {
        const raw = Math.min(1, (now - startTime) / durationMs);
        const ease = 1 - (1 - raw) ** 3;
        const arcDip = zoomDip * Math.sin(raw * Math.PI);
        const next = {
          x: start.x + (target.x - start.x) * ease,
          y: start.y + (target.y - start.y) * ease,
          zoom: limitZoom(start.zoom + (target.zoom - start.zoom) * ease - arcDip),
        };
        // Avoid fetching street tiles for every intermediate city and zoom level.
        setPauseTiles(raw < 1 && (dist > 0.015 || Math.abs(target.zoom - start.zoom) > 0.6));
        viewRef.current = next;
        setView(next);
        if (raw < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [stopCameraAnim],
  );

  useEffect(() => () => stopCameraAnim(), [stopCameraAnim]);

  const base = Math.min(size.width / 13.5, size.height / 20);
  const routeView = useMemo(() => {
    if (!routeLegs || route.length < 2) return null;
    // Fit the road geometry too. A trail can wind well beyond its waypoints.
    const points = [...route, ...routeLegs.flatMap(leg => leg.path ?? [])];
    const xs = points.map(([x]) => x);
    const ys = points.map(([, lat]) => project(lat));
    const west = Math.min(...xs), east = Math.max(...xs);
    const north = Math.min(...ys), south = Math.max(...ys);
    const fitScale = Math.min(
      Math.max(size.width - 132, size.width * 0.55) / Math.max(0.0001, east - west),
      Math.max(size.height - 182, size.height * 0.45) / Math.max(0.0001, south - north),
    );
    return {
      x: (west + east) / 2,
      y: (north + south) / 2,
      zoom: Math.min(15.3, limitZoom(home.zoom + Math.log2(fitScale / base))),
    };
  }, [routeLegs, route, size.width, size.height, base]);

  useEffect(() => {
    if (!focus) return;
    const target = focus.fitRoute && routeView
      ? routeView : { x: focus.lon, y: project(focus.lat), zoom: focus.zoom };
    const dist = Math.hypot(target.x - viewRef.current.x, target.y - viewRef.current.y);
    const dur = Math.min(920, Math.max(460, 460 + dist * 65));
    animateCameraTo(target, dur);
  }, [focus, routeView, animateCameraTo]);

  useEffect(() => {
    const el = surface.current;
    if (!el) return;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  const scale = base * 2 ** (view.zoom - home.zoom);
  const left = view.x - size.width / (2 * scale);
  const top = view.y - size.height / (2 * scale);
  const px = useCallback((lon: number) => (lon - left) * scale, [left, scale]);
  const py = useCallback((lat: number) => (project(lat) - top) * scale, [top, scale]);

  const zoomAt = useCallback(
    (step: number, x = 0, y = 0, animate = false) => {
      stopCameraAnim();
      const v = viewRef.current;
      const zoom = limitZoom(v.zoom + step);
      const oldScale = base * 2 ** (v.zoom - home.zoom);
      const delta = 1 / oldScale - 1 / (base * 2 ** (zoom - home.zoom));
      const target = {
        x: clampX(v.x + x * delta),
        y: clampY(v.y + y * delta),
        zoom,
      };
      if (animate) animateCameraTo(target, 260);
      else {
        viewRef.current = target;
        setView(target);
      }
    },
    [base, animateCameraTo, stopCameraAnim],
  );

  useEffect(() => {
    const el = surface.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(
        Math.min(0.65, Math.max(-0.65, -e.deltaY * 0.0065)),
        e.clientX - rect.left - rect.width / 2,
        e.clientY - rect.top - rect.height / 2,
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  useEffect(() => {
    if (!fxEnabled) return;
    const activeMarker = markers.find((m) => m.id === selectedId);
    const v = viewRef.current;
    const sc = base * 2 ** (v.zoom - home.zoom);
    const l = v.x - size.width / (2 * sc);
    const t = v.y - size.height / (2 * sc);
    const targetX = activeMarker ? (activeMarker.lon - l) * sc : size.width * 0.54;
    const targetY = activeMarker ? (project(activeMarker.lat) - t) * sc : size.height * 0.48;
    const inBounds =
      targetX >= 0 && targetX <= size.width && targetY >= 0 && targetY <= size.height;
    if (!inBounds) return;
    const timer = window.setTimeout(() => {
      burstSeqRef.current += 1;
      setBurst({
        x: targetX,
        y: targetY,
        color: storyJourney?.story.accent ?? creatorJourney?.creator.accent ?? era.fxColor,
        key: burstSeqRef.current,
      });
    }, 120);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, callout?.id, creatorJourney?.stopIndex, storyJourney?.chapterIndex, fxEnabled]);

  // Cinematic Curtain Stamp when crossing eras or launching a Story Chronicle
  useEffect(() => {
    const storyId = storyJourney?.story.id ?? null;
    const eraChanged = prevEraIdRef.current !== era.id;
    const storyStarted = storyId !== null && prevStoryIdRef.current !== storyId;
    prevEraIdRef.current = era.id;
    prevStoryIdRef.current = storyId;

    if (!fxEnabled || isQuizActive || (!eraChanged && !storyStarted)) return;
    stampSeqRef.current += 1;
    const seq = stampSeqRef.current;
    const payload = storyStarted && storyJourney
      ? {
          key: seq,
          seal: getStorySeal(storyJourney.story, locale),
          year: storyJourney.story.span,
          title: storyJourney.story[locale],
          sub: tr(
            storyJourney.story.kickerZh,
            storyJourney.story.kickerJa,
            storyJourney.story.kickerEn,
          ),
        }
      : {
          key: seq,
          seal: getEraSeal(era, locale),
          year: `${activeYear} · ${imperialYear}`,
          title: era[locale],
          sub: tr(era.taglineZh, era.taglineJa, era.taglineEn),
        };
    const showTimer = window.setTimeout(() => setStampBanner(payload), 0);
    const clearTimer = window.setTimeout(() => {
      setStampBanner((cur) => (cur?.key === seq ? null : cur));
    }, 1700);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(clearTimer);
    };
  }, [era, activeYear, imperialYear, storyJourney, fxEnabled, isQuizActive, locale, tr]);

  useEffect(() => {
    if (!fxEnabled || !flightCoords) return;
    const v = viewRef.current;
    const sc = base * 2 ** (v.zoom - home.zoom);
    const l = v.x - size.width / (2 * sc);
    const t = v.y - size.height / (2 * sc);
    const fromX = (flightCoords.from[0] - l) * sc;
    const fromY = (project(flightCoords.from[1]) - t) * sc;
    const toX = (flightCoords.to[0] - l) * sc;
    const toY = (project(flightCoords.to[1]) - t) * sc;
    const timer = window.setTimeout(() => {
      setFlight({
        fromX,
        fromY,
        toX,
        toY,
        color: era.fxColor,
        key: flightCoords.key,
      });
    }, 40);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flightCoords?.key, fxEnabled]);

  const pixelZoom = Math.log2((scale * 360) / 256);
  const inUji =
    Math.abs(view.x - 135.807) < 0.024 && Math.abs(view.y - project(34.892)) < 0.024;
  const detailZoom = Math.min(17, Math.max(5, Math.round(pixelZoom)));
  // Keep the bundled Uji map visible underneath online, higher-resolution imagery.
  const tiles: React.ReactNode[] = [];
  const addTiles = (tileZoom: number, localOnly = false) => {
    const span = 360 / 2 ** tileZoom;
    const minX = Math.floor((left + 180) / span);
    const maxX = Math.floor((left + size.width / scale + 180) / span);
    const minY = Math.floor((top + 180) / span);
    const maxY = Math.floor((top + size.height / scale + 180) / span);
    // Guard against huge remote tile bursts on extreme aspect ratios
    const remoteLimit = 48;
    let remoteCount = 0;
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const key = `${x}-${y}`;
        const local = tileZoom === 15 && cached.has(key);
        if (localOnly && !local) continue;
        if (!local) {
          if (!tilesSettled || isMoving || remoteCount >= remoteLimit) continue;
          remoteCount += 1;
        }
        tiles.push(
          <image
            key={`${tileZoom}/${key}`}
            onError={event => { event.currentTarget.style.visibility = "hidden"; }}
            x={(x * span - 180 - left) * scale}
            y={(y * span - 180 - top) * scale}
            width={span * scale + 0.4}
            height={span * scale + 0.4}
            href={
              local
                ? `/assets/anime/streets/${key}.png`
                : `https://cyberjapandata.gsi.go.jp/xyz/pale/${tileZoom}/${x}/${y}.png`
            }
          />,
        );
      }
    }
  };
  if (view.zoom >= 8 && !pauseTiles) {
    if (inUji && detailZoom > 15) addTiles(15, true);
    addTiles(detailZoom, isMoving || !tilesSettled);
  }

  const visible = useMemo(
    () =>
      isQuizActive || hasJourney
        ? []
        : markers
            .map((marker) => ({ ...marker, x: px(marker.lon), y: py(marker.lat) }))
            .filter(
              (m) =>
                m.x >= -18 &&
                m.y >= -18 &&
                m.x <= size.width + 18 &&
                m.y <= size.height + 18,
            )
            .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId)),
    [markers, px, py, size.width, size.height, selectedId, isQuizActive, hasJourney],
  );

  const groups = useMemo(() => {
    const out: (typeof visible)[] = [];
    for (const marker of visible) {
      if (marker.stepNumber !== undefined) {
        out.push([marker]);
        continue;
      }
      const cluster = out.find(
        (g) =>
          g[0].stepNumber === undefined &&
          Math.hypot(g[0].x - marker.x, g[0].y - marker.y) <
            (view.zoom < 11 ? 30 : view.zoom < 14 ? 14 : 6),
      );
      if (cluster) cluster.push(marker);
      else out.push([marker]);
    }
    return out;
  }, [visible, view.zoom]);

  const { markerLabels, visibleTowns } = useMemo(() => {
    type Box = { x1: number; y1: number; x2: number; y2: number };
    type Placement = { dx: number; dy: number; anchor: "start" | "end" | "middle" };
    const overlaps = (a: Box, b: Box, padX = 5, padY = 3) =>
      a.x1 - padX < b.x2 && a.x2 + padX > b.x1 && a.y1 - padY < b.y2 && a.y2 + padY > b.y1;
    const estWidth = (text: string, fontSize: number) => {
      let w = 0;
      for (const ch of text) {
        w += /[\u2e80-\u9fff\u3040-\u30ff\uff00-\uffef]/.test(ch) ? fontSize * 1.06 : fontSize * 0.62;
      }
      return w + 8;
    };
    const makeLabelBox = (x: number, y: number, w: number, h: number, anchor: Placement["anchor"]): Box => {
      const x1 = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
      return { x1, y1: y - h * 0.78, x2: x1 + w, y2: y + h * 0.28 };
    };
    const inViewport = (b: Box) =>
      b.x1 >= 6 && b.x2 <= size.width - 6 && b.y1 >= 6 && b.y2 <= size.height - 6;

    const placedBoxes: Box[] = [];
    // Reserve HUD / legend zones on overview zoom so decorative labels don't tuck behind overlays
    const hudBoxes: Box[] = [];
    if (view.zoom < 8) {
      hudBoxes.push({ x1: 0, y1: 0, x2: Math.min(315, size.width * 0.62), y2: isHistory ? 195 : 74 });
      hudBoxes.push({ x1: 0, y1: size.height - 86, x2: Math.min(248, size.width * 0.56), y2: size.height });
      hudBoxes.push({ x1: size.width - 62, y1: 0, x2: size.width, y2: 120 });
    }

    // Seed island region labels (e.g. 本州 / 九州 / 四国 / 北海道) so city callouts & towns avoid them
    if (view.zoom < 8 && labelsVisible && !isQuizActive) {
      for (const [rx, ry, cn, ja, en, isSea] of regionLabels) {
        if (isSea) continue;
        const text = tr(cn, ja, en);
        const w = estWidth(text, 15);
        placedBoxes.push(makeLabelBox(px(rx), py(ry), w, 17, "middle"));
      }
    }

    const pinBoxes = groups.map((g) => ({
      id: g[0].id,
      box: {
        x1: g[0].x - (g.length > 1 ? 12 : 9),
        y1: g[0].y - (g.length > 1 ? 12 : 9),
        x2: g[0].x + (g.length > 1 ? 12 : 9),
        y2: g[0].y + (g.length > 1 ? 12 : 9),
      },
    }));

    const markerLabelsMap = new Map<string, Placement>();
    if (labelsVisible && !isQuizActive) {
      const ranked = [...groups].sort((a, b) => {
        const score = (g: typeof visible) => {
          const m = g[0];
          if (m.id === selectedId) return 10_000;
          if (m.stepNumber !== undefined) return 5_000 - m.stepNumber;
          return g.length * 10;
        };
        return score(b) - score(a);
      });

      for (const group of ranked) {
        const m = group[0];
        const isActive = m.id === selectedId;
        const hasStep = m.stepNumber !== undefined;
        if (!isActive && !hasStep && view.zoom >= 8) continue;

        const text = view.zoom < 8 && !hasStep ? m.city : m.label;
        const fontSize = isActive ? 13 : 12;
        const w = estWidth(text, fontSize);
        const h = fontSize + 3;
        const preferLeft = m.x > size.width * (routeView ? 0.52 : 0.68);

        const candidates: Placement[] = hasStep
          ? preferLeft
            ? [
                { dx: -17, dy: 4, anchor: "end" },
                { dx: 17, dy: 4, anchor: "start" },
                { dx: 0, dy: -16, anchor: "middle" },
                { dx: 0, dy: 22, anchor: "middle" },
              ]
            : [
                { dx: 17, dy: 4, anchor: "start" },
                { dx: -17, dy: 4, anchor: "end" },
                { dx: 0, dy: -16, anchor: "middle" },
                { dx: 0, dy: 22, anchor: "middle" },
              ]
          : preferLeft
            ? [
                { dx: -16, dy: -7, anchor: "end" },
                { dx: 16, dy: -7, anchor: "start" },
                { dx: -16, dy: 12, anchor: "end" },
                { dx: 16, dy: 12, anchor: "start" },
              ]
            : [
                { dx: 16, dy: -7, anchor: "start" },
                { dx: -16, dy: -7, anchor: "end" },
                { dx: 16, dy: 12, anchor: "start" },
                { dx: -16, dy: 12, anchor: "end" },
              ];

        const fits = (c: Placement, strictHud: boolean) => {
          const box = makeLabelBox(m.x + c.dx, m.y + c.dy, w, h, c.anchor);
          if (!inViewport(box)) return false;
          if (strictHud && hudBoxes.some((hb) => overlaps(box, hb, 2, 2))) return false;
          if (placedBoxes.some((pb) => overlaps(box, pb, 5, 3))) return false;
          if (pinBoxes.some((p) => p.id !== m.id && overlaps(box, p.box, 3, 2))) return false;
          return true;
        };

        const chosen = candidates.find((c) => fits(c, !isActive && !hasStep));
        if (chosen) {
          markerLabelsMap.set(m.id, chosen);
          placedBoxes.push(makeLabelBox(m.x + chosen.dx, m.y + chosen.dy, w, h, chosen.anchor));
        } else if (isActive || hasStep) {
          // Always show active / route-step labels, picking the slot with minimum collisions
          let best = candidates[0];
          let minHits = Infinity;
          for (const c of candidates) {
            const box = makeLabelBox(m.x + c.dx, m.y + c.dy, w, h, c.anchor);
            const hits =
              placedBoxes.filter((pb) => overlaps(box, pb, 4, 2)).length +
              (inViewport(box) ? 0 : 10);
            if (hits < minHits) {
              minHits = hits;
              best = c;
            }
          }
          markerLabelsMap.set(m.id, best);
          placedBoxes.push(makeLabelBox(m.x + best.dx, m.y + best.dy, w, h, best.anchor));
        }
      }
    }

    const townsKept: (typeof towns)[number][] = [];
    if (labelsVisible && !isQuizActive && view.zoom < 8) {
      for (const town of towns) {
        const [lon, lat, cn, ja, en] = town;
        const x = px(lon);
        const y = py(lat);
        if (x < 10 || x > size.width - 10 || y < 10 || y > size.height - 10) continue;
        if (groups.some(([m]) => Math.hypot(x - m.x, y - m.y) < 34)) continue;
        const text = tr(cn, ja, en);
        const box = makeLabelBox(x + 5.5, y + 4, estWidth(text, 11), 13, "start");
        const dotBox: Box = { x1: x - 4, y1: y - 4, x2: box.x2, y2: box.y2 };
        if (!inViewport(dotBox)) continue;
        if (hudBoxes.some((hb) => overlaps(dotBox, hb, 4, 4))) continue;
        if (placedBoxes.some((pb) => overlaps(dotBox, pb, 6, 4))) continue;
        if (pinBoxes.some((p) => overlaps(dotBox, p.box, 4, 4))) continue;
        placedBoxes.push(dotBox);
        townsKept.push(town);
      }
    }

    return { markerLabels: markerLabelsMap, visibleTowns: townsKept };
  }, [groups, labelsVisible, isQuizActive, view.zoom, size.width, size.height, isHistory, selectedId, routeView, px, py, tr]);

  const activate = (group: typeof visible) => {
    const m = group[0];
    burstSeqRef.current += 1;
    if (fxEnabled) {
      setBurst({ x: m.x, y: m.y, color: era.fxColor, key: burstSeqRef.current });
    }
    if (group.length > 1 && view.zoom < 14) {
      animateCameraTo(
        { x: m.lon, y: project(m.lat), zoom: Math.min(15, view.zoom + 3) },
        560,
      );
    } else {
      onSelect(m.id);
    }
  };

  const travelerPoint = useMemo(() => {
    if (route.length < 2) return null;
    const clamped = Math.min(1, Math.max(0, walkProgress));
    const idx = Math.min(route.length - 1, Math.round(clamped * (route.length - 1)));
    const pt = route[idx];
    return { x: px(pt[0]), y: py(pt[1]) };
  }, [route, walkProgress, px, py]);

  const activeCorridors = useMemo(
    () =>
      corridorsVisible && view.zoom < 11 && !isQuizActive
        ? SHINKANSEN_CORRIDORS.filter((c) => c.since <= activeYear)
        : [],
    [corridorsVisible, view.zoom, isQuizActive, activeYear],
  );

  const anchor = visible.find((marker) => marker.id === selectedId);
  const hoveredMarker = hoveredId ? visible.find((m) => m.id === hoveredId) : null;
  const kmPerPixel = 111.32 / Math.cosh(view.y * rad) / scale;
  const barKm =
    [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]
      .filter((km) => km / kmPerPixel <= 92)
      .at(-1) ?? 0.05;

  const balloonVisible = Boolean(
    !isQuizActive && !hasJourney && callout && anchor && dismissed !== callout.id,
  );
  const balloonPos = useMemo(() => {
    if (!anchor) return null;
    const bw = Math.min(296, size.width - 24);
    const bh = 136;
    const preferRight = anchor.x + 28 + bw < size.width - 54;
    const leftPx = preferRight
      ? Math.max(12, anchor.x + 28)
      : Math.max(12, anchor.x - bw - 28);
    const topPx = Math.min(size.height - bh - 56, Math.max(54, anchor.y - 16));
    return { left: leftPx, top: topPx };
  }, [anchor, size.width, size.height]);

  const prefTooltip = hoveredPref && !hoveredMarker && !isQuizActive
    ? getPrefectureHistoricalStatus(hoveredPref.index, activeYear, locale)
    : null;

  return (
    <div
      className={`${s.map} ${isMoving ? s.isMoving : ""}`}
      data-territory={territory.id}
      data-guided={Boolean(routeView)}
    >
      <svg
        ref={surface}
        tabIndex={0}
        role="group"
        aria-label={tr(
          "日本互动历史地图，使用方向键平移，加减键缩放",
          "日本のインタラクティブ歴史地図。矢印キーで移動、プラス・マイナスで拡大縮小",
          "Interactive historical map of Japan. Arrow keys pan. Plus and minus zoom.",
        )}
        className={`${s.canvas} ${isQuizActive && !quizOverlay?.revealed ? s.canvasQuiz : ""}`}
        viewBox={`0 0 ${size.width} ${size.height}`}
        onKeyDown={(e) => {
          if (e.target !== surface.current) return;
          const delta: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowDown: [0, 1],
            ArrowUp: [0, -1],
          };
          if (delta[e.key]) {
            e.preventDefault();
            stopCameraAnim();
            const [dx, dy] = delta[e.key];
            setView((v) => ({
              ...v,
              x: clampX(v.x + (dx * 55) / scale),
              y: clampY(v.y + (dy * 55) / scale),
            }));
          }
          if (["+", "=", "-"].includes(e.key)) {
            e.preventDefault();
            zoomAt(e.key === "-" ? -1 : 1, 0, 0, true);
          }
        }}
        onPointerDown={(e) => {
          if ((e.target as Element).closest('[role="button"]')) return;
          stopCameraAnim();
          dragMovedRef.current = false;
          setIsMoving(true);
          e.currentTarget.focus({ preventScroll: true });
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          const next = { x: e.clientX, y: e.clientY };
          const other = [...pointers.current.entries()].find(
            ([id]) => id !== e.pointerId,
          )?.[1];
          pointers.current.set(e.pointerId, next);
          if (other) {
            dragMovedRef.current = true;
            const oldDist = Math.hypot(prev.x - other.x, prev.y - other.y);
            const dist = Math.hypot(next.x - other.x, next.y - other.y);
            if (oldDist > 0 && dist > 0) zoomAt(Math.log2(dist / oldDist));
          } else {
            const dx = next.x - prev.x;
            const dy = next.y - prev.y;
            if (Math.hypot(dx, dy) > 3) dragMovedRef.current = true;
            if (dx || dy) {
              setView((v) => ({
                ...v,
                x: clampX(v.x - dx / scale),
                y: clampY(v.y - dy / scale),
              }));
            }
          }
        }}
        onPointerUp={(e) => {
          pointers.current.delete(e.pointerId);
          if (pointers.current.size === 0) setIsMoving(false);
          if (
            isQuizActive &&
            quizOverlay &&
            !quizOverlay.revealed &&
            !dragMovedRef.current &&
            surface.current
          ) {
            const rect = surface.current.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            const lon = Number((left + sx / scale).toFixed(4));
            const lat = unproject(top + sy / scale);
            quizOverlay.onDropPin([lon, lat]);
            if (fxEnabled) {
              burstSeqRef.current += 1;
              setBurst({ x: sx, y: sy, color: "#3d86ab", key: burstSeqRef.current });
            }
          }
        }}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          if (pointers.current.size === 0) setIsMoving(false);
        }}
        onLostPointerCapture={(e) => {
          pointers.current.delete(e.pointerId);
          if (pointers.current.size === 0) setIsMoving(false);
        }}
        onPointerLeave={() => setHoveredPref(null)}
      >
        <defs>
          <linearGradient id="anime-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e6a84c" />
            <stop offset="50%" stopColor="#c53d24" />
            <stop offset="100%" stopColor="#f2c46d" />
          </linearGradient>
          <pattern
            id="us-admin-hatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="6" fill="rgba(122, 155, 176, 0.34)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(64, 104, 132, 0.55)" strokeWidth="1.6" />
          </pattern>
          <pattern
            id="prewar-hatch"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-45)"
          >
            <rect width="7" height="7" fill="rgba(182, 142, 102, 0.2)" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(146, 98, 60, 0.38)" strokeWidth="1.4" />
          </pattern>
        </defs>

        <g transform={`scale(${scale}) translate(${-left} ${-top})`} className={s.land}>
          {shapes.coast.map((d, i) => (
            <path
              key={`c${i}`}
              className={
                territory.pre1945Context && PRE1945_COLONIAL_COAST_INDICES.has(i)
                  ? s.neighborPrewar
                  : s.neighbor
              }
              vectorEffect="non-scaling-stroke"
              d={d}
            />
          ))}
          {shapes.japan.map((d, i) => {
            const isOkinawaUs = i === OKINAWA_INDEX && territory.okinawaUsAdmin;
            const isVisitedPref =
              showFootprint && !isQuizActive && Boolean(visitedPrefIndices?.has(i));
            const isWantPref =
              showFootprint &&
              !isQuizActive &&
              !isVisitedPref &&
              Boolean(wantPrefIndices?.has(i));
            return (
              <path
                key={i}
                className={`${s.prefPath} ${isOkinawaUs ? s.prefUsAdmin : ""} ${isVisitedPref ? s.prefVisited : isWantPref ? s.prefWant : ""}`}
                vectorEffect="non-scaling-stroke"
                d={d}
                onPointerMove={(e) => {
                  if (isMoving || view.zoom >= 8 || isQuizActive) return;
                  const rect = surface.current?.getBoundingClientRect();
                  if (rect) {
                    setHoveredPref({
                      index: i,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }
                }}
                onPointerLeave={() =>
                  setHoveredPref((cur) => (cur?.index === i ? null : cur))
                }
              />
            );
          })}

          {/* Ghost Boundary Diff flash on Okinawa whenever territorial phase changes */}
          <path
            key={`ghost-${territory.id}`}
            className={s.ghostFlash}
            vectorEffect="non-scaling-stroke"
            d={shapes.japan[OKINAWA_INDEX]}
          />
        </g>

        {relief && view.zoom < 8 && (
          <image
            href="/assets/anime/japan-relief.webp"
            x={px(112.5)}
            y={(-61.875 - top) * scale}
            width={45 * scale}
            height={45 * scale}
            preserveAspectRatio="none"
            pointerEvents="none"
            className={s.relief}
          />
        )}

        <g className={s.tiles}>{tiles}</g>

        {/* Historical Demarcation Line (1945-1971 30°N / 27°N US Admin Ryukyu Line) */}
        {territory.demarcationLat !== null && view.zoom < 9 && (() => {
          const lineY = py(territory.demarcationLat);
          const narrow = size.width < 560;
          const labelX = narrow
            ? Math.max(12, Math.min(size.width - 180, px(124.2)))
            : Math.max(255, Math.min(size.width - 180, px(129.6)));
          const labelY = Math.min(size.height - (narrow ? 68 : 26), lineY - 7);
          return (
            <g>
              <line
                x1={px(122.5)}
                y1={lineY}
                x2={px(133.5)}
                y2={lineY}
                className={s.demarcationLine}
              />
              {labelsVisible && !isQuizActive && (
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={narrow || labelX <= 265 ? "start" : "middle"}
                  className={s.demarcationText}
                >
                  {tr(
                    territory.demarcationLabelZh ?? "",
                    territory.demarcationLabelJa ?? "",
                    territory.demarcationLabelEn ?? "",
                  )}
                </text>
              )}
            </g>
          );
        })()}

        {/* Pre-1945 historical territory context notes (1917-1944) */}
        {territory.pre1945Context && view.zoom < 7.5 && labelsVisible && !isQuizActive && (
          <g>
            <text x={px(127.6)} y={py(37.6)} textAnchor="middle" className={s.prewarNote}>
              {tr("朝鲜（1910—1945 日治期）", "朝鮮（1910—1945 日本統治期）", "Korea (1910–1945)")}
            </text>
            <text x={px(121.0)} y={py(23.8)} textAnchor="middle" className={s.prewarNote}>
              {tr("台湾（1895—1945 日治期）", "台湾（1895—1945 日本統治期）", "Taiwan (1895–1945)")}
            </text>
            <line
              x1={px(140.5)}
              y1={py(50.0)}
              x2={px(145.5)}
              y2={py(50.0)}
              className={s.demarcationLine}
            />
          </g>
        )}

        {/* Dynamic Shinkansen High-Speed Rail Corridors (1964 → 2016) + Animated Bullet-Train Light Pulses */}
        {activeCorridors.length > 0 && (
          <g>
            {activeCorridors.map((cor, ci) => {
              const pts = cor.coords.map(([lon, lat]) => `${px(lon)},${py(lat)}`).join(" ");
              return (
                <g key={cor.id}>
                  <polyline points={pts} className={s.railHalo} />
                  <polyline points={pts} className={s.railLine} />
                  {fxEnabled && (
                    <polyline
                      points={pts}
                      className={s.railPulse}
                      style={{ animationDelay: `${ci * 0.42}s` }}
                    />
                  )}
                </g>
              );
            })}
          </g>
        )}

        {view.zoom < 8 &&
          labelsVisible &&
          !isQuizActive &&
          regionLabels.map(([x, y, cn, ja, en, isSea]) => (
            <text
              key={en}
              x={px(x)}
              y={py(y)}
              textAnchor="middle"
              className={isSea ? s.seaLabel : s.label}
            >
              {tr(cn, ja, en)}
            </text>
          ))}

        {visibleTowns.map(([lon, lat, cn, ja, en]) => (
          <g key={en} transform={`translate(${px(lon)} ${py(lat)})`} className={s.town}>
            <circle r="2.1" />
            <text x="5.5" y="4">
              {tr(cn, ja, en)}
            </text>
          </g>
        ))}

        {/* Chronological constellation arcs */}
        {arcsVisible && isHistory && !hasJourney && !isQuizActive && view.zoom < 12 && (
          <g>
            {arcs.map((arc) => {
              const d = buildCurvedPath(
                px(arc.from[0]),
                py(arc.from[1]),
                px(arc.to[0]),
                py(arc.to[1]),
              );
              return (
                <g key={arc.id}>
                  <path d={d} className={arc.active ? s.arcActiveHalo : s.arcBackdrop} />
                  <path d={d} className={arc.active ? s.arcFlow : s.arcThread} />
                </g>
              );
            })}
          </g>
        )}

        {/* Unified Master Creator Trajectory (点人溯作) & Landmark Story Chronicle (史诗专题) Layer */}
        {hasJourney && (() => {
          const isStory = Boolean(storyJourney);
          const accent = storyJourney
            ? storyJourney.story.accent
            : creatorJourney!.creator.accent;
          const activeIdx = storyJourney
            ? storyJourney.chapterIndex
            : creatorJourney!.stopIndex;
          const onSelectIdx = storyJourney
            ? storyJourney.onSelectChapter
            : creatorJourney!.onSelectStop;
          const nodes = storyJourney
            ? storyJourney.story.chapters.map((ch) => ({
                coords: ch.coords,
                year: ch.year,
                aria: tr(ch.titleZh, ch.titleJa, ch.titleEn),
                shortPlace: tr(
                  ch.placeZh.split(" · ").at(-1) ?? ch.placeZh,
                  ch.placeJa.split("・").at(-1) ?? ch.placeJa,
                  ch.placeEn,
                ),
              }))
            : creatorJourney!.creator.stops.map((st) => ({
                coords: st.coords,
                year: st.year,
                aria: tr(st.workZh, st.workJa, st.workEn),
                shortPlace: tr(
                  st.placeZh.split(" · ").at(-1) ?? st.placeZh,
                  st.placeJa.split("・").at(-1) ?? st.placeJa,
                  st.placeEn,
                ),
              }));

          const projected = nodes.map((node, idx) => ({
            node,
            idx,
            sx: px(node.coords[0]),
            sy: py(node.coords[1]),
            isCurrent: idx === activeIdx,
            isPassed: idx < activeIdx,
          }));

          const labeled = new Set<number>();
          const placed: { x: number; y: number }[] = [];
          const activeItem = projected[activeIdx];
          if (activeItem) {
            labeled.add(activeItem.idx);
            placed.push({ x: activeItem.sx, y: activeItem.sy });
          }
          for (const item of projected) {
            if (labeled.has(item.idx)) continue;
            const tooClose = placed.some(
              (p) => Math.abs(p.x - item.sx) < 124 && Math.abs(p.y - item.sy) < 36,
            );
            if (!tooClose) {
              labeled.add(item.idx);
              placed.push({ x: item.sx, y: item.sy });
            }
          }
          const ordered = [
            ...projected.filter((item) => !item.isCurrent),
            ...projected.filter((item) => item.isCurrent),
          ];

          return (
            <g>
              {projected.map((item, idx) => {
                if (idx === 0) return null;
                const prev = projected[idx - 1];
                const d = buildCurvedPath(prev.sx, prev.sy, item.sx, item.sy);
                const isFocusSeg = idx === activeIdx;
                const isPassed = idx < activeIdx;
                return (
                  <g key={`jseg-${isStory ? "s" : "c"}-${idx}`}>
                    <path d={d} className={s.creatorArcHalo} />
                    <path
                      d={d}
                      stroke={accent}
                      className={
                        isFocusSeg
                          ? s.creatorArcFlow
                          : isPassed
                            ? s.creatorArcPassed
                            : s.creatorArcUpcoming
                      }
                    />
                  </g>
                );
              })}
              {ordered.map(({ node, idx, sx, sy, isCurrent, isPassed }) => (
                <g
                  key={`jnode-${isStory ? "s" : "c"}-${idx}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${idx + 1}. ${node.aria}`}
                  className={s.marker}
                  transform={`translate(${sx} ${sy})`}
                  onClick={() => onSelectIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectIdx(idx);
                    }
                  }}
                >
                  <circle r="18" fill="transparent" />
                  {isCurrent && (
                    <>
                      <circle r="11" className={s.pulseRing} />
                      <circle r="11" className={s.pulseRingDelay} />
                      <circle r="15" className={s.activeHaloRing} />
                    </>
                  )}
                  <g className={s.markerInner}>
                    <circle
                      r={isCurrent ? 12 : 9.2}
                      fill={
                        isCurrent
                          ? accent
                          : isPassed
                            ? "color-mix(in srgb, var(--paper) 60%, var(--gold))"
                            : "var(--paper)"
                      }
                      stroke={isCurrent ? "var(--outline)" : accent}
                      strokeWidth={isCurrent ? 2.5 : 2}
                    />
                    <text className={`${s.number} ${isCurrent ? "" : s.numberDark}`}>
                      {idx + 1}
                    </text>
                  </g>
                  {labeled.has(idx) && (
                    <text
                      x={sx > size.width * 0.6 ? -16 : 16}
                      y={isCurrent ? -12 : 4}
                      textAnchor={sx > size.width * 0.6 ? "end" : "start"}
                      className={`${s.callout} ${isCurrent ? s.calloutActive : ""}`}
                    >
                      {node.year} {node.shortPlace}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })()}

        {/* Quiz Overlay Layer (舆图小试) */}
        {isQuizActive && quizOverlay && (
          <g>
            {quizOverlay.revealed && (
              <>
                {[35, 100, 240].map((km) => (
                  <circle
                    key={km}
                    cx={px(quizOverlay.target[0])}
                    cy={py(quizOverlay.target[1])}
                    r={Math.max(8, km / kmPerPixel)}
                    className={s.quizRing}
                  />
                ))}
                {quizOverlay.guess && (
                  <line
                    x1={px(quizOverlay.guess[0])}
                    y1={py(quizOverlay.guess[1])}
                    x2={px(quizOverlay.target[0])}
                    y2={py(quizOverlay.target[1])}
                    className={s.quizLine}
                  />
                )}
                <g
                  transform={`translate(${px(quizOverlay.target[0])} ${py(quizOverlay.target[1])})`}
                >
                  <circle r="11" className={s.pulseRing} />
                  <circle r="9" className={s.quizTargetPin} />
                  <text x="14" y="4" className={`${s.callout} ${s.calloutActive}`}>
                    {quizOverlay.targetLabel}
                  </text>
                </g>
              </>
            )}
            {quizOverlay.guess && (
              <g
                transform={`translate(${px(quizOverlay.guess[0])} ${py(quizOverlay.guess[1])})`}
              >
                <circle r="8.5" className={s.quizGuessPin} />
                <text x="13" y="4" className={s.callout}>
                  {tr("你的标记", "あなたのピン", "Your pin")}
                </text>
              </g>
            )}
          </g>
        )}

        {/* Active Pilgrimage / Production Route (solid walking track vs dashed transit connector) */}
        {route.length > 1 && !hasJourney && !isQuizActive && (
          <g>
            {(routeLegs
              ? routeLegs.map((leg, index) => ({
                  path: leg.path ?? [route[index], route[index + 1]],
                  dashed: !leg.path,
                }))
              : [{ path: route, dashed: routeDashed }]
            ).map(({ path, dashed }, index) => {
              const points = path.map(([x, y]) => `${px(x)},${py(y)}`).join(" ");
              return (
                <g key={index}>
                  <polyline points={points} className={dashed ? s.routeTransitHalo : s.routeHalo} />
                  <polyline points={points} className={dashed ? s.routeTransitDash : s.routeBase} />
                  {!dashed && <polyline points={points} className={s.routeFlow} />}
                </g>
              );
            })}
            {travelerPoint && (
              <circle
                cx={travelerPoint.x}
                cy={travelerPoint.y}
                r={5.2}
                className={s.travelerOrb}
              />
            )}
          </g>
        )}

        {/* Standard Markers */}
        {groups.map((group) => {
          const m = group[0];
          const isActive = m.id === selectedId;
          const count = group.length;
          const isFuture = m.status === "future";
          const isUpcomingStop = m.status === "upcoming";
          const isPassedStop = m.status === "passed";
          const hasStep = m.stepNumber !== undefined;
          const ariaLabel =
            count > 1
              ? tr(
                  `${m.label}附近，${count}个地点，放大`,
                  `${m.label}周辺、${count}件のスポット、拡大`,
                  `${count} locations near ${m.label}, zoom in`,
                )
              : hasStep
                ? `${m.stepNumber}. ${m.label}`
                : m.label;

          const pinClass = isActive
            ? s.activePin
            : isUpcomingStop
              ? s.stopUpcoming
              : isPassedStop
                ? s.stopPassed
                : m.kind === "creation"
                  ? s.studio
                  : m.kind === "culture"
                    ? s.culture
                    : s.pin;

          return (
            <g
              key={m.id}
              role="button"
              tabIndex={0}
              aria-label={ariaLabel}
              className={`${s.marker} ${isFuture ? s.markerFuture : ""}`}
              transform={`translate(${m.x} ${m.y})`}
              onClick={() => activate(group)}
              onPointerEnter={() => setHoveredId(m.id)}
              onPointerLeave={() =>
                setHoveredId((cur) => (cur === m.id ? null : cur))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  activate(group);
                }
              }}
            >
              <title>{ariaLabel}</title>
              <circle r="18" fill="transparent" />
              {isActive && (
                <>
                  <circle r="11" className={s.pulseRing} />
                  <circle r="11" className={s.pulseRingDelay} />
                  <circle r="14" className={s.activeHaloRing} />
                </>
              )}
              {!isActive && count > 1 && <circle r="11.5" className={s.clusterHalo} />}
              {showFootprint &&
                !isActive &&
                group.some((item) => visitedPlaceIds?.has(item.id)) && (
                  <circle r={hasStep ? 12 : 10} className={s.visitedRing} />
                )}
              <g className={s.markerInner}>
                <circle r={isActive ? 10.5 : hasStep ? 9.5 : 7.5} className={pinClass} />
                {hasStep ? (
                  <text
                    className={`${s.number} ${isUpcomingStop && !isActive ? s.numberDark : ""}`}
                  >
                    {m.stepNumber}
                  </text>
                ) : isActive ? (
                  <path
                    d="M0 -5.6 1.6 -1.6 5.6 0 1.6 1.6 0 5.6 -1.6 1.6 -5.6 0 -1.6 -1.6Z"
                    className={s.sparkSpin}
                  />
                ) : count > 1 ? (
                  <text className={s.number}>{count}</text>
                ) : null}
              </g>
              {labelsVisible &&
                !(isActive && balloonVisible) &&
                markerLabels.has(m.id) && (() => {
                  const placement = markerLabels.get(m.id)!;
                  return (
                    <text
                      x={placement.dx}
                      y={placement.dy}
                      textAnchor={placement.anchor}
                      className={`${s.callout} ${isActive ? s.calloutActive : ""}`}
                    >
                      {view.zoom < 8 && !hasStep ? m.city : m.label}
                    </text>
                  );
                })()}
            </g>
          );
        })}
      </svg>

      {/* 60fps Ambient Sakura / Stardust / Mecha / Split Comet / Cursor Trail Canvas */}
      <AtlasFxCanvas
        enabled={fxEnabled}
        theme={isHistory ? era.fxTheme : "sakura"}
        accentColor={storyJourney?.story.accent ?? creatorJourney?.creator.accent ?? era.fxColor}
        burst={burst}
        flight={flight}
      />

      <div className={s.vignette} aria-hidden="true" />

      {/* Cinematic Curtain Stamp on Era Transition / Story Launch */}
      {fxEnabled && stampBanner && (
        <div key={stampBanner.key} className={s.eraStamp} aria-hidden="true">
          <span className={s.eraStampSeal}>{stampBanner.seal}</span>
          <div className={s.eraStampText}>
            <div className={s.eraStampTitle}>
              <em>{stampBanner.year}</em>
              {stampBanner.title}
            </div>
            <div className={s.eraStampSub}>{stampBanner.sub}</div>
          </div>
        </div>
      )}

      {/* Era + Territory Cartouche HUD */}
      {isHistory && !isQuizActive && (
        <div key={`${era.id}-${territory.id}`} className={s.eraBadge} aria-live="polite">
          <div className={s.eraSeal} aria-hidden="true">
            {getEraSeal(era, locale)}
          </div>
          <div className={s.eraBody}>
            <div className={s.eraTop}>
              <span className={s.eraYear}>{activeYear}</span>
              <span className={s.eraImperial}>{imperialYear}</span>
            </div>
            <span className={s.eraName}>{era[locale]}</span>
            <span className={s.territoryPill}>
              {tr(territory.labelZh, territory.labelJa, territory.labelEn)}
            </span>
          </div>
        </div>
      )}

      {/* Marker or Prefecture Historical Hover Tooltip */}
      {hoveredMarker && hoveredMarker.id !== selectedId && (
        <div
          className={s.hoverTip}
          style={{ left: hoveredMarker.x, top: hoveredMarker.y }}
          role="tooltip"
        >
          <strong>{hoveredMarker.label}</strong>
          <span>
            {hoveredMarker.city} ·{" "}
            {hoveredMarker.kind === "creation"
              ? tr("制作与采风", "制作・取材地", "Production site")
              : hoveredMarker.kind === "culture"
                ? tr("纪念与文化", "記念・文化施設", "Culture & archive")
                : tr("作品舞台", "作品舞台", "Story setting")}
          </span>
        </div>
      )}
      {prefTooltip && hoveredPref && (
        <div
          className={s.hoverTip}
          style={{ left: hoveredPref.x, top: hoveredPref.y }}
          role="tooltip"
        >
          <strong>{prefTooltip.name}</strong>
          <span>{prefTooltip.status}</span>
        </div>
      )}

      {/* Floating Event Callout Balloon */}
      {balloonVisible && callout && balloonPos && (
        <div
          key={callout.id}
          className={s.balloon}
          style={{ left: balloonPos.left, top: balloonPos.top }}
        >
          <div className={s.balloonHead}>
            <span className={s.balloonYear}>{callout.yearLabel}</span>
            {callout.badge && <span className={s.balloonBadge}>{callout.badge}</span>}
          </div>
          <div className={s.balloonTitle}>{callout.title}</div>
          <div className={s.balloonText}>{callout.text}</div>
          <div className={s.balloonFooter}>
            <button type="button" className={s.balloonAction} onClick={onRecord}>
              {callout.actionLabel}
              <ArrowRight size={13} />
            </button>
          </div>
          <button
            type="button"
            className={s.close}
            onClick={() => setDismissed(callout.id)}
            aria-label={tr("关闭事件提示", "吹き出しを閉じる", "Dismiss map note")}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Zoom Controls */}
      <div className={s.buttons}>
        <button
          type="button"
          aria-label={tr("放大地图", "地図を拡大", "Zoom in")}
          onClick={() => zoomAt(1, 0, 0, true)}
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          aria-label={tr("缩小地图", "地図を縮小", "Zoom out")}
          onClick={() => zoomAt(-1, 0, 0, true)}
        >
          <Minus size={16} />
        </button>
      </div>

      {/* Bottom-right Reset Camera + Scale Bar */}
      <div className={s.brDock}>
        <button
          type="button"
          className={s.resetCamBtn}
          aria-label={routeView ? tr("显示整条路线", "ルート全体を表示", "Fit entire route") :
            tr("复位日本全图", "日本全図へ戻す", "Reset Japan overview")}
          onClick={() => animateCameraTo(routeView ?? home, 620)}
        >
          <LocateFixed size={13} />
          <span>{routeView ? tr("路线全景", "ルート全体", "Fit route") : tr("复位视图", "全体表示", "Reset view")}</span>
        </button>
        <div
          className={s.scale}
          style={{ width: Number((barKm / kmPerPixel).toFixed(2)) }}
        >
          {barKm >= 1
            ? `${barKm} ${tr("公里", "km", "km")}`
            : `${Math.round(barKm * 1000)} ${tr("米", "m", "m")}`}
        </div>
      </div>

      <div className={s.credits}>
        <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">
          {tr("国土地理院", "地理院タイル", "GSI Japan")}
        </a>{" "}
        ·{" "}
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
          {tr("地理底图", "Natural Earth", "Natural Earth")}
        </a>{" "}
        ·{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          {tr("© 开放街图", "© OpenStreetMap", "© OpenStreetMap")}
        </a>
      </div>
    </div>
  );
}
