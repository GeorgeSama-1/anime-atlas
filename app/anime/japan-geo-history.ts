import type { AtlasLocale } from "./era-meta";

export type TerritoryPhaseId =
  | "prewar"
  | "occupation"
  | "san-francisco"
  | "postwar-growth"
  | "modern-47";

export type TerritorySnapshot = {
  id: TerritoryPhaseId;
  from: number;
  to: number;
  labelZh: string;
  labelJa: string;
  labelEn: string;
  noteZh: string;
  noteJa: string;
  noteEn: string;
  /** Okinawa (japan[12]) under US military administration (1945-1972) */
  okinawaUsAdmin: boolean;
  /** Show pre-1945 historical colonial-rule / outer-territory dashed context */
  pre1945Context: boolean;
  /** Allied GHQ occupation of mainland (1945-1951) */
  alliedOccupation: boolean;
  /** Demarcation latitude line in Ryukyu/Amami: 30°N (1945-1953) or 27°N (1954-1971) */
  demarcationLat: number | null;
  demarcationLabelZh?: string;
  demarcationLabelJa?: string;
  demarcationLabelEn?: string;
};

export const JAPAN_TERRITORY_SNAPSHOTS: TerritorySnapshot[] = [
  {
    id: "prewar",
    from: 1917,
    to: 1944,
    labelZh: "1917—1945 · 战前版图与内地府县",
    labelJa: "1917—1945 · 戦前期の版図と内地府県",
    labelEn: "1917–1945 · Pre-War Territory",
    noteZh:
      "1943年前设东京府，1943年改制东京都；南桦太（北纬50度以南）、千岛列岛及日治时期朝鲜半岛、台湾以虚线标注历史管辖范围。",
    noteJa:
      "1943年まで東京府（同年7月に東京都制施行）、1947年まで北海道庁。南樺太（北緯50度以南）・千島列島および当時の外地管轄圏を破線で示す。",
    noteEn:
      "Tokyo-fu became Tokyo-to in 1943; South Sakhalin, the Kurils, and pre-1945 colonial-rule areas are marked with dashed historical boundaries.",
    okinawaUsAdmin: false,
    pre1945Context: true,
    alliedOccupation: false,
    demarcationLat: null,
  },
  {
    id: "occupation",
    from: 1945,
    to: 1951,
    labelZh: "1945—1951 · 盟军占领期（北纬30°线分离）",
    labelJa: "1945—1951 · 連合国軍占領期（北緯30度線分離）",
    labelEn: "1945–1951 · Allied Occupation (30°N Line)",
    noteZh:
      "1945年日本战败，台湾光复、朝鲜半岛脱离；本土四岛由盟军最高司令部管治，北纬30度以南奄美与冲绳归美军直接施政。",
    noteJa:
      "1945年終戦により本土四島は連合国軍（GHQ）の占領下に入り、北緯30度以南の奄美群島・沖縄は米国軍政下に分離された。",
    noteEn:
      "After 1945, mainland Japan entered Allied (GHQ) occupation while islands south of 30°N (Amami & Okinawa) came under US military administration.",
    okinawaUsAdmin: true,
    pre1945Context: false,
    alliedOccupation: true,
    demarcationLat: 30.0,
    demarcationLabelZh: "北纬 30° 行政分离线（1946—1953）",
    demarcationLabelJa: "北緯30度 行政分離線（1946—1953）",
    demarcationLabelEn: "30°N Admin Demarcation (1946–1953)",
  },
  {
    id: "san-francisco",
    from: 1952,
    to: 1953,
    labelZh: "1952—1953 · 本土主权恢复（奄美1953归还）",
    labelJa: "1952—1953 · 本土主権回復（奄美1953年返還）",
    labelEn: "1952–1953 · Sovereignty Restored (Amami Return)",
    noteZh:
      "1952年旧金山和约生效、本土恢复主权；1953年12月奄美群岛归还鹿儿岛县，冲绳与小笠原仍处美军施政。",
    noteJa:
      "1952年サンフランシスコ平和条約発効で本土主権を回復。1953年12月に奄美群島が鹿児島県へ返還されたが、沖縄・小笠原は米国施政下に留まった。",
    noteEn:
      "Mainland sovereignty resumed in 1952; the Amami Islands returned to Kagoshima in Dec 1953 while Okinawa remained under US administration.",
    okinawaUsAdmin: true,
    pre1945Context: false,
    alliedOccupation: false,
    demarcationLat: 29.0,
    demarcationLabelZh: "奄美回归过渡线（1953年12月复归）",
    demarcationLabelJa: "奄美返還移行線（1953年12月復帰）",
    demarcationLabelEn: "Amami Reversion Line (Dec 1953)",
  },
  {
    id: "postwar-growth",
    from: 1954,
    to: 1971,
    labelZh: "1954—1971 · 高度成长期（北纬27°线 · 冲绳未复归）",
    labelJa: "1954—1971 · 高度成長期（北緯27度線・沖縄復帰前）",
    labelEn: "1954–1971 · High Growth (27°N · Pre-Reversion Okinawa)",
    noteZh:
      "1964年东海道新干线开通、1968年小笠原归还东京都；北纬27°以南冲绳仍由美军琉球列岛民政府管辖。",
    noteJa:
      "1964年東海道新幹線開業、1968年小笠原諸島が東京都へ返還。北緯27度以南の沖縄は1972年まで琉球列島米国民政府の施政下にあった。",
    noteEn:
      "Tokaido Shinkansen opened in 1964 and Ogasawara returned in 1968; Okinawa south of 27°N stayed under USCAR until 1972.",
    okinawaUsAdmin: true,
    pre1945Context: false,
    alliedOccupation: false,
    demarcationLat: 27.0,
    demarcationLabelZh: "北纬 27° 线 · 美军琉球施政区（1945—1972）",
    demarcationLabelJa: "北緯27度線・米国施政下琉球（1945—1972）",
    demarcationLabelEn: "27°N Line · US-Administered Ryukyu (1945–1972)",
  },
  {
    id: "modern-47",
    from: 1972,
    to: 2030,
    labelZh: "1972—今 · 冲绳复归与现代 47 都道府县",
    labelJa: "1972—現在 · 沖縄本土復帰と現代47都道府県",
    labelEn: "1972–Present · Modern 47 Prefectures",
    noteZh:
      "1972年5月15日冲绳正式复归日本，现代 47 都道府县版图定型；新干线网络由关东—关西逐步贯通至九州与北海道。",
    noteJa:
      "1972年5月15日沖縄が本土復帰し現代の47都道府県が確立。新幹線網は関東・関西から山陽・東北・北陸・九州・北海道へと延伸した。",
    noteEn:
      "Okinawa reverted to Japan on May 15, 1972, completing the modern 47 prefectures as Shinkansen lines linked Kyushu to Hokkaido.",
    okinawaUsAdmin: false,
    pre1945Context: false,
    alliedOccupation: false,
    demarcationLat: null,
  },
];

export function getTerritorySnapshot(year: number): TerritorySnapshot {
  return (
    JAPAN_TERRITORY_SNAPSHOTS.find((s) => year >= s.from && year <= s.to) ??
    JAPAN_TERRITORY_SNAPSHOTS[JAPAN_TERRITORY_SNAPSHOTS.length - 1]
  );
}

/** Exact mapping of shapes.japan[0..46] in map-shapes.json: [zh, ja, en] */
export const PREFECTURE_NAMES: [string, string, string][] = [
  ["京都府", "京都府", "Kyoto"],
  ["佐贺县", "佐賀県", "Saga"],
  ["熊本县", "熊本県", "Kumamoto"],
  ["香川县", "香川県", "Kagawa"],
  ["爱知县", "愛知県", "Aichi"],
  ["栃木县", "栃木県", "Tochigi"],
  ["山梨县", "山梨県", "Yamanashi"],
  ["滋贺县", "滋賀県", "Shiga"],
  ["群马县", "群馬県", "Gunma"],
  ["宫城县", "宮城県", "Miyagi"],
  ["静冈县", "静岡県", "Shizuoka"],
  ["茨城县", "茨城県", "Ibaraki"],
  ["冲绳县", "沖縄県", "Okinawa"],
  ["山形县", "山形県", "Yamagata"],
  ["和歌山县", "和歌山県", "Wakayama"],
  ["长崎县", "長崎県", "Nagasaki"],
  ["秋田县", "秋田県", "Akita"],
  ["冈山县", "岡山県", "Okayama"],
  ["福冈县", "福岡県", "Fukuoka"],
  ["岐阜县", "岐阜県", "Gifu"],
  ["青森县", "青森県", "Aomori"],
  ["大阪府", "大阪府", "Osaka"],
  ["长野县", "長野県", "Nagano"],
  ["大分县", "大分県", "Oita"],
  ["三重县", "三重県", "Mie"],
  ["广岛县", "広島県", "Hiroshima"],
  ["北海道", "北海道", "Hokkaido"],
  ["兵库县", "兵庫県", "Hyogo"],
  ["千叶县", "千葉県", "Chiba"],
  ["富山县", "富山県", "Toyama"],
  ["东京都", "東京都", "Tokyo"],
  ["埼玉县", "埼玉県", "Saitama"],
  ["山口县", "山口県", "Yamaguchi"],
  ["福岛县", "福島県", "Fukushima"],
  ["石川县", "石川県", "Ishikawa"],
  ["福井县", "福井県", "Fukui"],
  ["爱媛县", "愛媛県", "Ehime"],
  ["奈良县", "奈良県", "Nara"],
  ["岛根县", "島根県", "Shimane"],
  ["岩手县", "岩手県", "Iwate"],
  ["鸟取县", "鳥取県", "Tottori"],
  ["德岛县", "徳島県", "Tokushima"],
  ["鹿儿岛县", "鹿児島県", "Kagoshima"],
  ["新潟县", "新潟県", "Niigata"],
  ["高知县", "高知県", "Kochi"],
  ["宫崎县", "宮崎県", "Miyazaki"],
  ["神奈川县", "神奈川県", "Kanagawa"],
];

export const OKINAWA_INDEX = 12;
export const HOKKAIDO_INDEX = 26;
export const TOKYO_INDEX = 30;
export const KAGOSHIMA_INDEX = 42;

/** Coast indices in map-shapes.json that were under Japanese colonial rule pre-1945 */
export const PRE1945_COLONIAL_COAST_INDICES = new Set([0, 1, 4]);

export function getPrefectureHistoricalStatus(
  index: number,
  year: number,
  locale: AtlasLocale,
): { name: string; status: string } {
  const [zhBase, jaBase, enBase] = PREFECTURE_NAMES[index] ?? ["日本", "日本", "Japan"];
  const pick = (zh: string, ja: string, en: string) =>
    locale === "zh" ? zh : locale === "ja" ? ja : en;

  if (index === TOKYO_INDEX) {
    if (year < 1943) {
      return {
        name: pick("东京府（东京市）", "東京府（東京市）", "Tokyo-fu (Tokyo City)"),
        status: pick(
          "1943年7月1日合并改制为东京都",
          "1943年7月1日に東京都制を施行",
          "Merged into Tokyo Metropolis in Jul 1943",
        ),
      };
    }
    if (year >= 1945 && year <= 1951) {
      return {
        name: pick("东京都（盟军占领期）", "東京都（GHQ占領期）", "Tokyo (Allied GHQ Period)"),
        status: pick(
          "小笠原群岛由美军管治至 1968 年",
          "小笠原諸島は1968年まで米国施政下",
          "Ogasawara under US admin until 1968",
        ),
      };
    }
    return {
      name: pick(zhBase, jaBase, enBase),
      status: pick(
        "日本动漫制作核心枢纽（练马·杉并·小金井·新宿）",
        "日本アニメ制作の中枢（練馬・杉並・小金井・新宿）",
        "Core hub of Japanese animation studios",
      ),
    };
  }

  if (index === OKINAWA_INDEX) {
    if (year < 1945) {
      return {
        name: pick("冲绳县（战前县治）", "沖縄県（戦前）", "Okinawa Prefecture (Pre-War)"),
        status: pick("1879年废藩置县设立冲绳县", "1879年琉球処分により沖縄県設置", "Prefecture established in 1879"),
      };
    }
    if (year < 1972) {
      return {
        name: pick("琉球列岛（美军施政期）", "琉球列島（米国施政権下）", "Ryukyu Islands (US Administration)"),
        status: pick(
          "1945—1972年美军施政，1972年5月15日复归日本",
          "1945—1972年米国施政下、1972年5月15日日本復帰",
          "Under USCAR 1945–1972; reverted May 15, 1972",
        ),
      };
    }
    return {
      name: pick("冲绳县", "沖縄県", "Okinawa Prefecture"),
      status: pick(
        "1972年5月15日正式本土复归",
        "1972年5月15日に本土復帰",
        "Reverted to Japan on May 15, 1972",
      ),
    };
  }

  if (index === HOKKAIDO_INDEX && year < 1947) {
    return {
      name: pick("北海道厅（战前内务省直辖）", "北海道庁（戦前内務省直轄）", "Hokkaido Agency (Pre-1947)"),
      status: pick(
        "1947年《地方自治法》施行后改制为北海道",
        "1947年地方自治法施行により北海道へ改組",
        "Became Hokkaido Prefecture under 1947 Local Autonomy Act",
      ),
    };
  }

  if (index === KAGOSHIMA_INDEX && year >= 1946 && year <= 1953) {
    return {
      name: pick("鹿儿岛县（奄美分离期）", "鹿児島県（奄美群島分離期）", "Kagoshima (Amami Separated)"),
      status: pick(
        "北纬30°以南奄美群岛于1953年12月25日归还",
        "北緯30度以南の奄美群島は1953年12月25日返還",
        "Amami Islands south of 30°N returned Dec 25, 1953",
      ),
    };
  }

  return {
    name: pick(zhBase, jaBase, enBase),
    status:
      year >= 1945 && year <= 1951
        ? pick("盟军占领期（1945—1951）", "連合国軍占領期（1945—1951）", "Allied Occupation Era (1945–1951)")
        : pick("日本 47 都道府县", "日本 47 都道府県", "Prefecture of Japan"),
  };
}

export type RailCorridor = {
  id: string;
  since: number;
  zh: string;
  ja: string;
  en: string;
  coords: [number, number][];
};

/** Dynamic Shinkansen high-speed rail corridors that appear on the map in their exact opening year */
export const SHINKANSEN_CORRIDORS: RailCorridor[] = [
  {
    id: "tokaido",
    since: 1964,
    zh: "东海道新干线（1964）",
    ja: "東海道新幹線（1964）",
    en: "Tokaido Shinkansen (1964)",
    coords: [
      [139.767, 35.681],
      [139.618, 35.507],
      [138.389, 34.972],
      [136.882, 35.171],
      [135.758, 34.986],
      [135.5, 34.733],
    ],
  },
  {
    id: "sanyo",
    since: 1975,
    zh: "山阳新干线（1975）",
    ja: "山陽新幹線（1975）",
    en: "Sanyo Shinkansen (1975)",
    coords: [
      [135.5, 34.733],
      [135.195, 34.706],
      [133.918, 34.666],
      [132.475, 34.398],
      [130.922, 33.95],
      [130.42, 33.59],
    ],
  },
  {
    id: "tohoku",
    since: 1982,
    zh: "东北·上越新干线（1982）",
    ja: "東北・上越新幹線（1982）",
    en: "Tohoku Shinkansen (1982)",
    coords: [
      [139.767, 35.681],
      [139.898, 36.559],
      [140.459, 37.754],
      [140.882, 38.26],
      [141.136, 39.702],
    ],
  },
  {
    id: "hokuriku",
    since: 1997,
    zh: "北陆新干线（1997—2015）",
    ja: "北陸新幹線（1997—2015）",
    en: "Hokuriku Shinkansen (1997–2015)",
    coords: [
      [139.767, 35.681],
      [139.013, 36.322],
      [138.189, 36.643],
      [137.213, 36.701],
      [136.648, 36.578],
    ],
  },
  {
    id: "kyushu",
    since: 2011,
    zh: "九州新干线（2011）",
    ja: "九州新幹線（2011）",
    en: "Kyushu Shinkansen (2011)",
    coords: [
      [130.42, 33.59],
      [130.689, 32.79],
      [130.541, 31.584],
    ],
  },
  {
    id: "hokkaido",
    since: 2016,
    zh: "北海道新干线（2016）",
    ja: "北海道新幹線（2016）",
    en: "Hokkaido Shinkansen (2016)",
    coords: [
      [141.136, 39.702],
      [140.693, 40.828],
      [140.648, 41.905],
    ],
  },
];
