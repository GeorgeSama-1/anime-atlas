"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, Clock, Footprints, MapPin, TrainFront, X } from "lucide-react";
import {
  cityTrails,
  legLabel,
  trailTitles,
  walkingDistance,
  type CityTrail,
  type TrailWork,
} from "./city-trails";
import { getCommonsFileUrl, getPlacePhotos } from "./place-photos";
import type { AtlasLocale } from "./era-meta";
import g from "./city-guide.module.css";

export type GuideSelection = { trail: CityTrail; work?: string; stop?: number };

type Props = {
  locale: AtlasLocale;
  initial: GuideSelection;
  onClose: () => void;
  onStart: (id: string, stop: number, work: TrailWork) => void;
};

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
  const t = (zh: string, ja: string, en: string) => ({ zh, ja, en })[locale];
  const choices = cityTrails.filter((item) => item.works.includes(work));
  const cities = [...new Map(choices.map((item) => [item.cityKey, item.city])).entries()];
  const times = choices.filter((item) => item.cityKey === trail.cityKey);
  const visit = trail.visits[stop];
  const unit = t(" 分", "分", " min");
  const change = (item: CityTrail) => {
    setStop(0);
    setTrail(item);
  };
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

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
          <h2 id="trail-heading">{t("跟着作品去散步", "作品と歩く街", "Walk the story")}</h2>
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
                  change(options.find((tr) => tr.minutes === trail.minutes) ?? options[0]);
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
                      onClick={() =>
                        change(
                          choices.find((item) => item.cityKey === id && item.minutes === trail.minutes)!,
                        )
                      }
                    >
                      {name[locale]}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className={g.field}>
              <span>{t("可用时间", "持ち時間", "Time available")}</span>
              <div className={g.pills}>
                {times.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={item.id === trail.id}
                    onClick={() => change(item)}
                  >
                    {item.minutes === 90
                      ? t("90 分钟", "90分", "90 min")
                      : t("3 小时", "3時間", "3 hours")}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className={g.bodyGrid}>
            <section className={g.list} aria-live="polite">
              <h3>{trail[locale]}</h3>
              <div className={g.summary}>
                <Footprints size={15} />
                {walkingDistance(trail.walkingMeters)}
                <span>·</span>
                {trail.visits.length} {t("站", "地点", "stops")}
                {trail.category === "transit" && (
                  <>
                    <span>·</span>
                    <TrainFront size={14} />
                    {t("含电车", "電車あり", "Rail")}
                  </>
                )}
              </div>
              <ol className={g.timeline}>
                {trail.visits.map((v, i) => (
                  <li key={v.id}>
                    {v.arrival && (
                      <div className={g.hop}>
                        {v.arrival.mode === "transit" ? (
                          <TrainFront size={13} />
                        ) : (
                          <Footprints size={13} />
                        )}
                        {legLabel(v.arrival, locale)}
                      </div>
                    )}
                    <button
                      type="button"
                      aria-pressed={i === stop}
                      onClick={() => {
                        setStop(i);
                        if (window.matchMedia("(max-width: 680px)").matches) {
                          requestAnimationFrame(() =>
                            scene.current?.scrollIntoView({ block: "nearest" }),
                          );
                        }
                      }}
                    >
                      <b>{i + 1}</b>
                      <span>{v.name[locale]}</span>
                      <small>
                        {v.stay}
                        {unit}
                      </small>
                      <ChevronRight size={14} />
                    </button>
                  </li>
                ))}
              </ol>
            </section>
            <section ref={scene} className={g.scene} aria-live="polite">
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
              </div>
            </section>
          </div>
          <div className={g.breakdown}>
            <div className={g.timebar} aria-hidden>
              <span style={{ flex: trail.stay }} />
              <span style={{ flex: trail.travel }} />
              <span style={{ flex: trail.spare }} />
            </div>
            <div className={g.times}>
              <b>
                <Clock size={14} />
                {trail.minutes}
                {unit}
              </b>
              <span>
                {t("停留", "滞在", "Visits")} {trail.stay}
                {unit}
              </span>
              <span>
                {t("交通", "移動", "Travel")} {trail.travel}
                {unit}
              </span>
              <span>
                {t("机动", "余裕", "Flex")} {trail.spare}
                {unit}
              </span>
            </div>
            <p>
              {t(
                "时间为估算，不含往返起终点的行程。请提前确认开放时间。",
                "所要時間は目安です。出発前と到着後の移動は含みません。開館時間をご確認ください。",
                "Estimates exclude travel to the start and back from the finish. Check opening hours before leaving.",
              )}
            </p>
          </div>
        </div>
        <footer className={g.footer}>
          {stop > 0 && (
            <button className={g.partial} type="button" onClick={() => onStart(trail.id, stop, work)}>
              <Check size={14} />
              {t("从此站开始", "ここから開始", "Start here")}
            </button>
          )}
          <button className={g.start} type="button" onClick={() => onStart(trail.id, 0, work)}>
            {t("在地图上开始巡礼", "地図で巡礼を始める", "Start on map")}
            <ArrowRight size={17} />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
