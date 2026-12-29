"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Car,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  Film,
  Footprints,
  MapPin,
  Mountain,
  Navigation,
  TrainFront,
  X,
} from "lucide-react";
import {
  cityTrails,
  computeTrailPlan,
  DIFFICULTY_LABELS,
  formatMinutesRange,
  legLabel,
  trailTitles,
  TRANSPORT_MODE_LABELS,
  walkingDistance,
  type CityTrail,
  type TrailTransportMode,
  type TrailWork,
} from "./city-trails";
import { litePlaces } from "./atlas-client-data";
import { buildRouteGoogleMapsAction } from "./route-planner";
import { getCommonsFileUrl, getPlacePhotos } from "./place-photos";
import type { AtlasLocale } from "./era-meta";
import { hasSceneComparison } from "./scene-comparisons";
import { SceneCompareCard } from "./scene-compare";
import { PilgrimageIntelPanel } from "./pilgrimage-intel-panel";
import g from "./city-guide.module.css";
import enh from "./pilgrimage-enhancements.module.css";

export type GuideSelection = {
  trail: CityTrail;
  work?: string;
  stop?: number;
  optionalStops?: string[];
};

type Props = {
  locale: AtlasLocale;
  initial: GuideSelection;
  onClose: () => void;
  onStart: (id: string, stop: number, work: TrailWork, optionalStops: string[]) => void;
};

function ModeIcon({ mode, size = 13 }: { mode: TrailTransportMode; size?: number }) {
  if (mode === "drive_walk") return <Car size={size} aria-hidden="true" />;
  if (mode === "transit_walk") return <TrainFront size={size} aria-hidden="true" />;
  return <Footprints size={size} aria-hidden="true" />;
}

function ScenePhoto({ placeId, locale }: { placeId: string; locale: AtlasLocale }) {
  const [failed, setFailed] = useState(false);
  const photo = getPlacePhotos(placeId)[0];
  if (!photo || failed)
    return (
      <div className={g.placeholder}>
        <Footprints size={34} />
      </div>
    );
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={g.photo}
        src={photo.url}
        alt={photo[locale]}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
      <a className={g.credit} href={getCommonsFileUrl(photo.file)} target="_blank" rel="noreferrer">
        {photo.credit ?? "Wikimedia Commons"} ↗
      </a>
    </>
  );
}

export function CityGuide({ locale, initial, onClose, onStart }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scene = useRef<HTMLElement>(null);
  const [trail, setTrail] = useState(initial.trail);
  const [work, setWork] = useState<TrailWork>(
    () => initial.trail.works.find((id) => id === initial.work) ?? initial.trail.works[0],
  );
  const [stop, setStop] = useState(initial.stop ?? 0);
  const [enabledOptional, setEnabledOptional] = useState<string[]>(
    () => initial.optionalStops ?? [],
  );
  const [sceneView, setSceneView] = useState<"photo" | "compare">("photo");

  const t = (zh: string, ja: string, en: string) => ({ zh, ja, en })[locale];
  const choices = cityTrails.filter((item) => item.works.includes(work));
  const cities = [...new Map(choices.map((item) => [item.cityKey, item.city])).entries()];
  const plans = choices.filter((item) => item.cityKey === trail.cityKey);

  const optionalSet = useMemo(() => new Set(enabledOptional), [enabledOptional]);
  const activePlan = useMemo(
    () => computeTrailPlan(trail, optionalSet),
    [trail, optionalSet],
  );
  const optionalVisits = useMemo(
    () => trail.visits.filter((v) => v.priority === "optional"),
    [trail],
  );

  const safeStop = Math.min(stop, Math.max(0, activePlan.visits.length - 1));
  const visit = activePlan.visits[safeStop] ?? trail.visits[0];
  const canCompare = hasSceneComparison(visit.id);
  const effectiveSceneView = canCompare ? sceneView : "photo";
  const unit = t(" 分", "分", " min");

  const change = (item: CityTrail) => {
    setStop(0);
    setEnabledOptional([]);
    setSceneView("photo");
    setTrail(item);
  };

  const toggleOptionalStop = (id: string) => {
    setEnabledOptional((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const transitAndDriveMinutes = activePlan.transitMinutes + activePlan.driveMinutes;
  const routeStops = useMemo(() => {
    const byId = new Map(litePlaces.map((p) => [p.id, p]));
    return activePlan.visits
      .map((v) => byId.get(v.id))
      .filter((p): p is (typeof litePlaces)[number] => Boolean(p));
  }, [activePlan.visits]);
  const googleMapsAction = useMemo(
    () => buildRouteGoogleMapsAction(trail, routeStops, trail),
    [trail, routeStops],
  );

  return (
    <dialog
      className={g.book}
      ref={dialog}
      aria-labelledby="trail-heading"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={g.frame}>
        <header className={g.bar}>
          <span className={g.stamp} aria-hidden>
            巡
          </span>
          <h2 id="trail-heading">{t("跟着作品去巡礼", "作品と歩く巡礼ルート", "Plan a pilgrimage")}</h2>
          <button
            className={g.close}
            type="button"
            onClick={onClose}
            aria-label={t("关闭路线预览", "ルートプレビューを閉じる", "Close route preview")}
          >
            <X size={18} />
          </button>
        </header>
        <div className={g.body}>
          <div className={g.choices}>
            <label className={g.field}>
              <span>{t("作品", "作品", "Title")}</span>
              <select
                value={work}
                onChange={(e) => {
                  const id = e.target.value as TrailWork;
                  const options = cityTrails.filter((tr) => tr.works.includes(id));
                  setWork(id);
                  if (options[0]) change(options[0]);
                }}
              >
                {Object.entries(trailTitles).map(([id, name]) => (
                  <option value={id} key={id}>
                    {name[locale]}
                  </option>
                ))}
              </select>
            </label>
            <div className={g.field}>
              <span>{t("目的地", "エリア", "Area")}</span>
              <div className={g.pills}>
                {cities.map(([id, name]) =>
                  cities.length === 1 ? (
                    <strong key={id}>
                      <MapPin size={14} />
                      {name[locale]}
                    </strong>
                  ) : (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={trail.cityKey === id}
                      onClick={() => {
                        const match = choices.find((item) => item.cityKey === id);
                        if (match) change(match);
                      }}
                    >
                      {name[locale]}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className={g.field}>
              <span>{t("行程方案", "ルートプラン", "Plan")}</span>
              <div className={g.pills}>
                {plans.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={item.id === trail.id}
                    onClick={() => change(item)}
                  >
                    {item.tierLabel[locale]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={g.bodyGrid}>
            <section className={g.list} aria-live="polite">
              <h3>{trail[locale]}</h3>

              {/* P0: Transport mode, difficulty & distance metadata */}
              <div className={enh.metaStrip}>
                <span className={enh.modeBadge} data-mode={trail.transportMode}>
                  <ModeIcon mode={trail.transportMode} size={12} />
                  {TRANSPORT_MODE_LABELS[trail.transportMode][locale]}
                </span>
                <span className={enh.diffBadge} data-diff={trail.difficulty}>
                  {DIFFICULTY_LABELS[trail.difficulty][locale]}
                </span>
              </div>

              <div className={g.summary}>
                {trail.transportMode === "drive_walk" && activePlan.drivingKm > 0 ? (
                  <>
                    <Car size={15} />
                    {t(
                      `驾车约 ${activePlan.drivingKm.toFixed(0)} km`,
                      `車 約${activePlan.drivingKm.toFixed(0)} km`,
                      `~${activePlan.drivingKm.toFixed(0)} km drive`,
                    )}
                  </>
                ) : (
                  <>
                    <Footprints size={15} />
                    {activePlan.walkingMeters > 0
                      ? walkingDistance(activePlan.walkingMeters)
                      : t("短距步行", "短距離徒歩", "Short walk")}
                  </>
                )}
                <span>·</span>
                {activePlan.visits.length} {t("站", "地点", "stops")}
                <span>·</span>
                {formatMinutesRange(activePlan.durationRange, locale)}
              </div>

              {/* Slope / Terrain & Realistic Pacing Note */}
              <div className={enh.slopeBox}>
                <Mountain size={14} aria-hidden="true" />
                <div>
                  <div>{trail.slopeSummary[locale]}</div>
                  {trail.realisticNote && (
                    <div style={{ marginTop: 4, color: "var(--ink)" }}>
                      {trail.realisticNote[locale]}
                    </div>
                  )}
                </div>
              </div>

              <ol className={g.timeline}>
                {activePlan.visits.map((v, i) => (
                  <li key={v.id}>
                    {i > 0 && v.arrival && (
                      <div className={g.hop}>
                        {v.arrival.mode === "driving" ? (
                          <Car size={13} />
                        ) : v.arrival.mode === "transit" ? (
                          <TrainFront size={13} />
                        ) : (
                          <Footprints size={13} />
                        )}
                        {legLabel(v.arrival, locale)}
                      </div>
                    )}
                    <button
                      type="button"
                      aria-pressed={i === safeStop}
                      onClick={() => {
                        setStop(i);
                        setSceneView("photo");
                        if (window.matchMedia("(max-width: 680px)").matches) {
                          requestAnimationFrame(() =>
                            scene.current?.scrollIntoView({ block: "nearest" }),
                          );
                        }
                      }}
                    >
                      <b>{i + 1}</b>
                      <span>
                        {v.name[locale]}
                        {v.priority === "optional" && (
                          <span className={enh.optionalTag} style={{ marginLeft: 5 }}>
                            {t("已加入", "追加済", "Added")}
                          </span>
                        )}
                      </span>
                      <small>
                        {v.stay}
                        {unit}
                      </small>
                      <ChevronRight size={14} />
                    </button>
                  </li>
                ))}
              </ol>

              {/* P0: Optional Extension Stops */}
              {optionalVisits.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  {optionalVisits.map((opt) => {
                    const checked = optionalSet.has(opt.id);
                    const extraMin =
                      opt.stay + (opt.arrival?.minutes ?? 0) + (opt.returnMinutes ?? 0);
                    return (
                      <label key={opt.id} className={enh.optionalToggleRow}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOptionalStop(opt.id)}
                        />
                        <span className={enh.optionalToggleBody}>
                          <span className={enh.optionalToggleHead}>
                            <span>{opt.name[locale]}</span>
                            <span className={enh.optionalTag}>
                              +{extraMin}
                              {unit}
                            </span>
                          </span>
                          {opt.optionalHint && (
                            <span className={enh.optionalHintText}>
                              {opt.optionalHint[locale]}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            <section ref={scene} className={g.scene} aria-live="polite">
              {canCompare && (
                <div className={g.sceneTabs}>
                  <button
                    type="button"
                    aria-pressed={effectiveSceneView === "photo"}
                    onClick={() => setSceneView("photo")}
                  >
                    <Camera size={12} />
                    {t("实景概览", "実景写真", "Location")}
                  </button>
                  <button
                    type="button"
                    aria-pressed={effectiveSceneView === "compare"}
                    onClick={() => setSceneView("compare")}
                  >
                    <Film size={12} />
                    {t("场景对照", "シーン対照", "Scene Match")}
                  </button>
                </div>
              )}

              {effectiveSceneView === "compare" ? (
                <div style={{ padding: "0 10px 12px" }}>
                  <SceneCompareCard
                    key={`guide-sc-${visit.id}`}
                    placeId={visit.id}
                    locale={locale}
                    compact
                    workId={work}
                  />
                </div>
              ) : (
                <>
                  <div className={g.picture}>
                    <ScenePhoto key={visit.id} placeId={visit.id} locale={locale} />
                  </div>
                  <div className={g.caption}>
                    <div className={g.location}>
                      <MapPin size={16} />
                      {visit.name[locale]}
                    </div>
                    {locale !== "ja" && <small lang="ja">{visit.name.ja}</small>}
                    <p>{visit.note[locale]}</p>
                    <PilgrimageIntelPanel
                      key={`guide-intel-${visit.id}`}
                      placeId={visit.id}
                      locale={locale}
                    />
                  </div>
                </>
              )}
            </section>
          </div>

          {/* P0: Separate Sightseeing / Walking / Transit-or-Drive Time Breakdown */}
          <div className={g.breakdown}>
            <div className={g.timebar} aria-hidden>
              <span data-seg="stay" style={{ flex: Math.max(1, activePlan.stayMinutes) }} />
              {activePlan.walkMinutes > 0 && (
                <span data-seg="walk" style={{ flex: activePlan.walkMinutes }} />
              )}
              {transitAndDriveMinutes > 0 && (
                <span data-seg="transit" style={{ flex: transitAndDriveMinutes }} />
              )}
            </div>
            <div className={g.times}>
              <b>
                <Clock size={14} />
                {formatMinutesRange(activePlan.durationRange, locale)}
              </b>
              <span data-seg="stay">
                {t("游览停留", "見学・滞在", "Sightseeing")} {activePlan.stayMinutes}
                {unit}
              </span>
              {activePlan.walkMinutes > 0 && (
                <span data-seg="walk">
                  {t("步行", "徒歩", "Walk")} {activePlan.walkMinutes}
                  {unit}
                </span>
              )}
              {activePlan.transitMinutes > 0 && (
                <span data-seg="transit">
                  {t("电车/换乘", "電車・乗換", "Transit")} {activePlan.transitMinutes}
                  {unit}
                </span>
              )}
              {activePlan.driveMinutes > 0 && (
                <span data-seg="transit">
                  {t("驾车", "車移動", "Drive")} {activePlan.driveMinutes}
                  {unit}
                </span>
              )}
            </div>
            <p>
              {t(
                "时间为按真实步速/车程估算区间（不含往返起终点交通），具体以当日班次、排队与开放时间为准。",
                "所要時間は実測・目安の範囲です（出発前・解散後の移動を除く）。ダイヤや開館時間をご確認ください。",
                "Realistic duration range excluding travel to start/from finish. Verify live schedules and opening hours.",
              )}
            </p>
          </div>
        </div>
        <footer className={g.footer}>
          <a
            className={g.partial}
            href={googleMapsAction.url}
            target="_blank"
            rel="noreferrer"
          >
            <Navigation size={14} />
            {googleMapsAction.multiStop
              ? t("Google Maps 全程导航", "Googleマップで全経路を開く", "Open full route in Google Maps")
              : t("Google Maps 路线导航", "Googleマップで経路を開く", "Open in Google Maps")}
            <ExternalLink size={12} />
          </a>
          {safeStop > 0 && (
            <button
              className={g.partial}
              type="button"
              onClick={() => onStart(trail.id, safeStop, work, enabledOptional)}
            >
              <Check size={14} />
              {t("从此站开始", "ここから開始", "Start here")}
            </button>
          )}
          <button
            className={g.start}
            type="button"
            onClick={() => onStart(trail.id, 0, work, enabledOptional)}
          >
            {t("在地图上开始巡礼", "地図で巡礼を始める", "Start on map")}
            <ArrowRight size={17} />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
