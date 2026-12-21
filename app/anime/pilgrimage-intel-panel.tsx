"use client";

import {
  AlertTriangle,
  Calendar,
  Car,
  ChevronDown,
  Clock,
  Coffee,
  ExternalLink,
  Info,
  MessageSquareText,
  Mountain,
  Store,
  TrainFront,
  Utensils,
  Waves,
} from "lucide-react";
import type { AtlasLocale } from "./era-meta";
import {
  getPilgrimageIntel,
  type AlertCategory,
  type NearbySpotKind,
} from "./pilgrimage-intel";
import st from "./pilgrimage-enhancements.module.css";

type Props = {
  placeId: string;
  locale: AtlasLocale;
  defaultOpen?: boolean;
};

function SpotIcon({ kind }: { kind: NearbySpotKind }) {
  if (kind === "cafe") return <Coffee size={12} aria-hidden="true" />;
  if (kind === "restaurant") return <Utensils size={12} aria-hidden="true" />;
  return <Store size={12} aria-hidden="true" />;
}

function AlertIcon({ category }: { category: AlertCategory }) {
  if (category === "tide") return <Waves size={12} aria-hidden="true" />;
  if (category === "slope") return <Mountain size={12} aria-hidden="true" />;
  if (category === "parking") return <Car size={12} aria-hidden="true" />;
  if (category === "transit") return <TrainFront size={12} aria-hidden="true" />;
  if (category === "hours") return <Clock size={12} aria-hidden="true" />;
  return <AlertTriangle size={12} aria-hidden="true" />;
}

export function PilgrimageIntelPanel({ placeId, locale, defaultOpen = false }: Props) {
  const intel = getPilgrimageIntel(placeId);
  if (!intel) return null;

  const t = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  return (
    <details className={st.intelDetails} open={defaultOpen}>
      <summary className={st.intelSummary}>
        <span className={st.intelSummaryLeft}>
          {intel.hasHighAlert ? (
            <AlertTriangle size={13} aria-hidden="true" />
          ) : (
            <Info size={13} aria-hidden="true" />
          )}
          <span>{t("巡礼实用情报", "巡礼お役立ち情報", "Field Notes & Alerts")}</span>
        </span>
        <span className={st.intelPreviewPills}>
          {intel.summaryTags.slice(0, 2).map((tag, idx) => (
            <span
              key={tag.en}
              className={`${st.intelMiniPill} ${
                intel.hasHighAlert && idx === 0 ? st.intelMiniPillWarn : ""
              }`}
            >
              {tag[locale]}
            </span>
          ))}
        </span>
        <ChevronDown size={14} aria-hidden="true" style={{ color: "var(--muted)", flex: "none" }} />
      </summary>

      <div className={st.intelBody}>
        {/* Special Alerts: tides, slopes, opening hours, parking, wildlife, etiquette */}
        {intel.alerts && intel.alerts.length > 0 && (
          <div className={st.intelGroup}>
            <div className={st.intelGroupTitle}>
              <AlertTriangle size={11} aria-hidden="true" />
              <span>{t("游览提醒（坡道 / 潮汐 / 营业 / 停车）", "現地注意事項（坂・潮位・時間・駐車）", "LOCAL ALERTS & CONDITIONS")}</span>
            </div>
            <div className={st.intelList}>
              {intel.alerts.map((alert) => (
                <div
                  key={alert.title.en}
                  className={`${st.intelItem} ${st.intelAlertItem}`}
                  data-level={alert.level}
                >
                  <div className={st.intelItemHead}>
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <AlertIcon category={alert.category} />
                      {alert.title[locale]}
                    </strong>
                  </div>
                  <div>{alert.body[locale]}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Work-related shops, bakeries, cafés & restaurants */}
        {intel.nearbySpots && intel.nearbySpots.length > 0 && (
          <div className={st.intelGroup}>
            <div className={st.intelGroupTitle}>
              <Store size={11} aria-hidden="true" />
              <span>{t("作品相关店铺与餐饮", "作品ゆかりのお店・カフェ", "ANIME-LINKED SHOPS & CAFÉS")}</span>
            </div>
            <div className={st.intelList}>
              {intel.nearbySpots.map((spot) => (
                <div key={spot.name.en} className={st.intelItem}>
                  <div className={st.intelItemHead}>
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <SpotIcon kind={spot.kind} />
                      {spot.name[locale]}
                    </strong>
                    {spot.distanceHint && (
                      <span className={st.intelItemMeta}>{spot.distanceHint[locale]}</span>
                    )}
                  </div>
                  <div>{spot.note[locale]}</div>
                  {(spot.hours || spot.closed) && (
                    <div className={st.intelItemMeta} style={{ marginTop: 4 }}>
                      {spot.hours && <span>{spot.hours[locale]}</span>}
                      {spot.hours && spot.closed && <span> · </span>}
                      {spot.closed && <span>{spot.closed[locale]}</span>}
                    </div>
                  )}
                  {spot.sourceUrl && (
                    <div style={{ marginTop: 4 }}>
                      <a
                        className={st.intelLink}
                        href={spot.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t("查看官网最新营业", "公式サイトで確認", "Check official site")}
                        <ExternalLink size={10} />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Time-limited collabs, exhibitions, official maps */}
        {intel.events && intel.events.length > 0 && (
          <div className={st.intelGroup}>
            <div className={st.intelGroupTitle}>
              <Calendar size={11} aria-hidden="true" />
              <span>{t("联动企划与期间动态", "コラボ・期間限定情報", "COLLABS & LIMITED EVENTS")}</span>
            </div>
            <div className={st.intelList}>
              {intel.events.map((ev) => (
                <div key={ev.title.en} className={st.intelItem}>
                  <div className={st.intelItemHead}>
                    <strong>{ev.title[locale]}</strong>
                    <span className={st.intelItemMeta}>
                      {t("以官网最新为准", "公式要確認", "Verify live")}
                    </span>
                  </div>
                  <div>{ev.note[locale]}</div>
                  <div style={{ marginTop: 5 }}>
                    <a
                      className={st.intelLink}
                      href={ev.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {ev.urlLabel[locale]}
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* First-hand pilgrim notes */}
        {intel.pilgrimNotes && intel.pilgrimNotes.length > 0 && (
          <div className={st.intelGroup}>
            <div className={st.intelGroupTitle}>
              <MessageSquareText size={11} aria-hidden="true" />
              <span>{t("巡礼者实地经验", "巡礼者の実体験メモ", "PILGRIM FIELD NOTES")}</span>
            </div>
            <div className={st.intelList}>
              {intel.pilgrimNotes.map((entry) => (
                <div key={entry.note.en} className={st.intelItem}>
                  <div>{entry.note[locale]}</div>
                  <div className={st.intelItemMeta} style={{ marginTop: 4 }}>
                    {entry.sourceTag[locale]} · {t("整理于", "更新", "Updated")} {entry.updatedAt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={st.intelUpdated}>
          <span>
            {t("情报核实月份：", "情報確認月：", "Verified: ")}
            {intel.updatedAt}
          </span>
          <span>
            {t("营业时间与联动随时可能调整，请出发前核实", "営業時間・企画は変更される場合があります", "Hours & events change — verify before going")}
          </span>
        </div>
      </div>
    </details>
  );
}
