import { ImageResponse } from "next/og";
import { FORMAT_LABELS, getAnimeEra, getEraSeal } from "../../../era-meta";
import { localizeStudio } from "../../../studio-names";
import { getWorkSeoRecord, parseSeoLocale } from "../../../work-seo";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

async function loadSubsetFont(text: string, family: string): Promise<ArrayBuffer | null> {
  const unique = Array.from(new Set(text)).join("").slice(0, 140);
  if (!unique) return null;
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700&text=${encodeURIComponent(unique)}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        // Legacy UA returns direct TTF URL supported by Satori
        "User-Agent":
          "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
      },
      signal: AbortSignal.timeout(1800),
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"](?:truetype|opentype)['"]\)/);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], { signal: AbortSignal.timeout(1800) });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function WorkOpenGraphImage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  const locale = parseSeoLocale(lang) ?? "en";
  const record = getWorkSeoRecord(decodeURIComponent(id));

  const title = record ? record.work[locale] : "Anime Atlas";
  const year = record?.year ?? 1963;
  const era = getAnimeEra(year);
  const seal = getEraSeal(era, locale);
  const studio = record ? localizeStudio(record.work.studio, locale) : "";
  const fmt = record?.work.format
    ? (FORMAT_LABELS[record.work.format]?.[locale] ?? record.work.format)
    : "";
  const placesCount = record?.places.length ?? 0;

  const brand =
    locale === "zh"
      ? "动漫志 · ANIME ATLAS"
      : locale === "ja"
        ? "アニメ誌 · ANIME ATLAS"
        : "ANIME ATLAS";

  const badge =
    placesCount > 0
      ? locale === "zh"
        ? `收录 ${placesCount} 处真实取景圣地`
        : locale === "ja"
          ? `実在聖地 ${placesCount} カ所を収録`
          : `${placesCount} Mapped Pilgrimage Locations`
      : locale === "zh"
        ? `${era.zh} · 1917—2026 日本动漫编年史`
        : locale === "ja"
          ? `${era.ja}・日本アニメ百年年表`
          : `${era.en} · 1917–2026 Anime Chronicle`;

  const scores = record
    ? [
        { k: locale === "zh" ? "豆瓣" : "Douban", v: record.work.dbScore },
        { k: "IMDb", v: record.work.imdbScore },
        { k: "Bangumi", v: record.work.score },
        {
          k: "AniList",
          v: record.work.alScore ? record.work.alScore / 10 : undefined,
        },
      ].filter((x) => typeof x.v === "number" && x.v > 0)
    : [];

  const allText = `${brand}${title}${record?.work.en ?? ""}${studio}${fmt}${badge}${seal}${scores.map((s) => s.k).join("")}`;
  const fontFamily =
    locale === "ja"
      ? "Noto Sans JP"
      : locale === "zh"
        ? "Noto Sans SC"
        : "Noto Sans";
  const fontData = await loadSubsetFont(allText, fontFamily);
  const displayTitle = !fontData && locale !== "en" && record?.work.en ? record.work.en : title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#faf6ee",
          color: "#2b241d",
          padding: "46px 56px",
          border: "14px solid #f0e8da",
          fontFamily: fontData ? "AtlasOG, sans-serif" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                background: era.bandColor || "#b5452f",
                color: "#fff8eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                borderRadius: 6,
              }}
            >
              {fontData || locale === "en" ? seal : "AA"}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: "#b5452f", letterSpacing: 1 }}>
                {fontData || locale === "en" ? brand : "ANIME ATLAS"}
              </span>
              <span style={{ fontSize: 16, color: "#6e6457" }}>
                {year} {fmt ? `· ${fontData || locale === "en" ? fmt : record?.work.format ?? ""}` : ""}
                {studio && (fontData || locale === "en") ? ` · ${studio}` : ""}
              </span>
            </div>
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "#f0e8da",
              border: "1px solid rgba(112,96,76,0.28)",
              fontSize: 16,
              fontWeight: 700,
              color: "#b5452f",
            }}
          >
            {fontData || locale === "en"
              ? badge
              : placesCount > 0
                ? `${placesCount} Pilgrimage Spots`
                : `Anime Chronicle · ${year}`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              fontSize: displayTitle.length > 26 ? 48 : 60,
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#2b241d",
            }}
          >
            {displayTitle}
          </div>
          {record?.work.en && record.work.en !== displayTitle && (
            <div style={{ fontSize: 22, color: "#6e6457" }}>{record.work.en}</div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 16 }}>
            {scores.slice(0, 4).map((sc) => (
              <div
                key={sc.k}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "12px 20px",
                  borderRadius: 10,
                  background: "#f0e8da",
                  border: "1px solid rgba(112,96,76,0.24)",
                  minWidth: 120,
                }}
              >
                <span style={{ fontSize: 14, color: "#6e6457", fontWeight: 700 }}>
                  {fontData || locale === "en" ? sc.k : sc.k === "豆瓣" ? "Douban" : sc.k}
                </span>
                <span style={{ fontSize: 32, fontWeight: 700, color: "#b5452f" }}>
                  {sc.v!.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 18, color: "#6e6457", fontWeight: 700 }}>
            geohu.com/anime
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fontData
        ? {
            fonts: [
              {
                name: "AtlasOG",
                data: fontData,
                style: "normal",
                weight: 700,
              },
            ],
          }
        : {}),
    },
  );
}
