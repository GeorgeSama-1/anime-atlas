import type { AtlasLocale } from "./era-meta";
import { places, ujiWalk, type PilgrimageRoute, type RouteStopNote } from "./place-data";
import paths from "./city-paths.json";

type Point = [number, number];
type Text = RouteStopNote;
const msg = (zh: string, ja: string, en: string) => ({ zh, ja, en });
const cities = {
  tokyo: msg("东京", "東京", "Tokyo"),
  hida: msg("飞驒古川", "飛騨古川", "Hida-Furukawa"),
  uji: msg("宇治", "宇治", "Uji"),
  kamakura: msg("镰仓", "鎌倉", "Kamakura"),
};
export const trailTitles = {
  yourname: msg("你的名字。", "君の名は。", "Your Name."),
  euphonium: msg("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
  "toei-movie_slumdunk": msg("灌篮高手", "スラムダンク", "Slam Dunk"),
  "bgm-240038": msg("青春猪头少年", "青春ブタ野郎", "Rascal Does Not Dream"),
};

export type TrailWork = keyof typeof trailTitles;
type City = keyof typeof cities;
type Leg = { mode: "walking" | "transit"; minutes: number; meters?: number; path?: Point[] };
type Visit = { id: string; name: Text; note: Text; stay: number; arrival?: Leg };
export type CityTrail = PilgrimageRoute & {
  city: Text;
  cityKey: City;
  works: TrailWork[];
  minutes: number;
  visits: Visit[];
  stay: number;
  travel: number;
  spare: number;
  walkingMeters: number;
  legs: Leg[];
};

function location(id: string, name: Text, note: Text) {
  return (stay: number, arrival?: Leg): Visit => ({ id, name, note, stay, arrival });
}

const bridge = location(
  "shinanomachi-pedestrian-bridge",
  msg("信浓町站前天桥", "信濃町駅前歩道橋", "Shinanomachi footbridge"),
  msg(
    "从天桥向西看，找到泷打电话时远处的尖顶大楼。桥上行人多，请靠边停留。",
    "瀧が電話をかけた歩道橋。西の尖塔を探しながら、通行の妨げにならないように。",
    "Look west for the spire behind Taki in the phone scene. Keep the footbridge clear.",
  ),
);
const stairs = location(
  "shinjuku",
  msg("四谷须贺神社阶梯", "四谷・須賀神社の男坂", "Suga Shrine steps"),
  msg(
    "沿朱红扶手望向坡顶，重温四谷的相遇。台阶紧邻民宅，请轻声慢行。",
    "赤い手すりの先に広がる再会の舞台。住宅街なので静かに歩こう。",
    "Look up past the red handrail at the setting of the reunion. Please keep voices low near homes.",
  ),
);
const museum = location(
  "national-art-center-rond",
  msg("国立新美术馆", "国立新美術館", "National Art Center"),
  msg(
    "在中庭找二楼的圆形咖啡厅。出发前查看休馆日，预留等位时间。",
    "吹き抜けの2階に浮かぶ円形カフェへ。休館日と待ち時間を確認しよう。",
    "Find the round café above the atrium. Check opening days and allow time for a queue.",
  ),
);
const station = location(
  "hida-furukawa-station",
  msg("飞驒古川站天桥", "飛騨古川駅の跨線橋", "Hida-Furukawa footbridge"),
  msg(
    "从跨线天桥的窗里看铁轨与山城，给通行的旅客留出空间。",
    "跨線橋の窓から線路と山並みを眺める。通路は空けておこう。",
    "Frame the tracks and mountains through the station footbridge windows. Leave room for passengers.",
  ),
);
const library = location(
  "hida-city-library",
  msg("飞驒市图书馆", "飛騨市図書館", "Hida City Library"),
  msg(
    "木梁下的乡土资料让人想起寻找糸守的片段。拍摄前先询问服务台。",
    "糸守を探す一行を思い出す郷土資料の棚。撮影は先に受付で確認を。",
    "Look for the local archives from the search for Itomori. Ask staff before taking photos.",
  ),
);
const hill = location(
  "hida-keta-wakamiya",
  msg("气多若宫神社", "気多若宮神社", "Keta Wakamiya Shrine"),
  msg(
    "从山麓石阶回望古川的屋顶。请为参拜者留出通道。",
    "石段から古川の屋根を振り返る。参拝者に道を譲ろう。",
    "Look back over the rooftops of Furukawa from the steps. Give worshippers space.",
  ),
);
const keihan = location(
  "keihan-uji",
  msg("京阪宇治站", "京阪宇治駅", "Keihan Uji Station"),
  msg(
    "从京阪车站前的广场回看屋檐和天窗。注意和 JR 宇治站区分。",
    "駅前広場から屋根と天窓を見上げよう。出発はJRではなく京阪の宇治駅。",
    "Look back at the roof and skylights from the forecourt. Start at Keihan Uji, distinct from JR Uji.",
  ),
);
const river = location(
  "uji-bridge",
  msg("宇治桥", "宇治橋", "Uji Bridge"),
  msg(
    "从人行道望向上游，回忆久美子跑过桥的一幕。",
    "歩道から上流を眺め、久美子が駆け抜けた場面を思い出そう。",
    "Look upstream from the walkway where Kumiko ran across the bridge.",
  ),
);
const bench = location(
  "kumiko-bench",
  msg("久美子长椅", "久美子ベンチ", "Kumiko’s bench"),
  msg(
    "井川用水机房前，面朝喜撰桥坐一会儿。拍完照请让座。",
    "井川用水機場前で喜撰橋を眺めてひと休み。ベンチは譲り合って。",
    "Rest by the pumping station facing Kisen Bridge. Share the bench with other visitors.",
  ),
);
const asagiri = location(
  "asagiri",
  msg("朝雾桥", "朝霧橋", "Asagiri Bridge"),
  msg(
    "从岸边看朱红桥身和水面倒影，再向橘岛走去。",
    "岸から朱色の橋と川面の反射を眺めて、橘島へ。",
    "Catch the reflection of the vermilion bridge before crossing to Tachibana Island.",
  ),
);
const crossing = location(
  "kamakura-kokomae-crossing",
  msg("镰仓高校前道口", "鎌倉高校前1号踏切", "Kamakurakōkōmae crossing"),
  msg(
    "海岸、坡道与江之电交汇。请遵从现场引导，远离车道与轨道，不在道口停留。",
    "坂の先に海と江ノ電。現地の案内に従い、踏切や車道に立ち止まらないで。",
    "The Enoden line meets the sea here. Follow local signs. Stay clear of tracks and roads and never stop on the crossing.",
  ),
);
const beach = location(
  "shichirigahama-coast",
  msg("七里滨海岸", "七里ヶ浜海岸", "Shichirigahama coast"),
  msg(
    "沿海岸寻找江之电与相模湾同框的角度。遇风浪时留在内侧步道。",
    "相模湾と江ノ電を一緒に眺める。波の高い日は内側の歩道から。",
    "Look for an angle with the train and Sagami Bay. Stay on the inland walkway in rough weather.",
  ),
);
const enoden = location(
  "enoden-enoshima-station",
  msg("江之电江之岛站", "江ノ電・江ノ島駅", "Enoshima Station"),
  msg(
    "从七里滨乘往藤泽方向的江之电到江之岛站，留意站前的小鸟栏杆。",
    "七里ヶ浜から藤沢方面の江ノ電で江ノ島駅へ。駅前の小鳥を探してみよう。",
    "Take the Fujisawa-bound Enoden from Shichirigahama to Enoshima. Look for the birds on the railings.",
  ),
);
const benten = location(
  "enoshima-benten-bridge",
  msg("江之岛弁天桥", "江の島弁天橋", "Enoshima Benten Bridge"),
  msg(
    "从步行桥望向岛上的展望灯塔，留出返程时间。",
    "歩行者用の橋から島の展望灯台を探そう。帰りの時間に余裕を。",
    "Look for the observation tower from the pedestrian bridge. Allow time for your return.",
  ),
);

const walk = (id: keyof typeof paths): Leg => {
  const leg = paths[id];
  return { ...leg, path: leg.path as Point[], mode: "walking" };
};
const rail = (minutes: number): Leg => ({ minutes, mode: "transit" });
// Segments of the existing Keihan Uji trail, cut at the vertices nearest each stop.
const ujiLeg = (start: number, end: number, meters: number, minutes: number): Leg => ({
  mode: "walking",
  path: ujiWalk.path.slice(start, end + 1),
  meters,
  minutes,
});

export function walkingDistance(meters: number) {
  return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : Math.round(meters / 10) * 10 + " m";
}

function trail(
  cityKey: City,
  works: TrailWork[],
  minutes: number,
  title: Text,
  visits: Visit[],
): CityTrail {
  const legs = visits.flatMap((v) => v.arrival ?? []);
  const stay = visits.reduce((sum, v) => sum + v.stay, 0);
  const travel = legs.reduce((sum, leg) => sum + leg.minutes, 0);
  const walkingMeters = legs.reduce((sum, leg) => sum + (leg.meters ?? 0), 0);
  const isRail = legs.some((leg) => leg.mode === "transit");
  const distance = walkingDistance(walkingMeters);
  const info = isRail
    ? msg(
        "步行与电车，换乘时间为估算。",
        "徒歩と電車。乗り換え時間は目安です。",
        "On foot and by train. Transfer times are estimates.",
      )
    : msg(
        "步行时间为估算，沿途以现场标识为准。",
        "徒歩時間は目安です。現地の案内を優先してください。",
        "Walking times are estimates. Follow local signs.",
      );
  return {
    id: cityKey + "-" + minutes,
    cityKey,
    city: cities[cityKey],
    works,
    minutes,
    visits,
    legs,
    stay,
    travel,
    spare: minutes - stay - travel,
    walkingMeters,
    ...title,
    isIntercity: false,
    category: isRail ? "transit" : "walk",
    themeZh: title.zh,
    themeJa: title.ja,
    themeEn: title.en,
    distanceZh: minutes + " 分钟 · 步行 " + distance,
    distanceJa: minutes + "分・徒歩 " + distance,
    distanceEn: minutes + " min · " + distance + " on foot",
    transitZh: info.zh,
    transitJa: info.ja,
    transitEn: info.en,
    stops: visits.map((v) => v.id),
    stopNotes: Object.fromEntries(visits.map((v) => [v.id, v.note])),
  };
}

export const cityTrails = [
  trail("tokyo", ["yourname"], 90, msg("四谷的黄昏", "四谷の夕暮れ", "Dusk in Yotsuya"), [
    bridge(20),
    stairs(25, walk("yotsuya")),
  ]),
  trail("tokyo", ["yourname"], 180, msg("四谷到六本木", "四谷から六本木へ", "Yotsuya to Roppongi"), [
    bridge(20),
    stairs(25, walk("yotsuya")),
    museum(55, rail(45)),
  ]),
  trail("hida", ["yourname"], 90, msg("古川的铁道与书架", "古川の線路と書棚", "Tracks and bookshelves"), [
    station(25),
    library(25, walk("hida")),
  ]),
  trail("hida", ["yourname"], 180, msg("从车站到山麓", "駅から山の麓へ", "Station to foothills"), [
    station(25),
    library(30, walk("hida")),
    hill(35, walk("hills")),
  ]),
  trail(
    "uji",
    ["euphonium"],
    90,
    msg("放学后，走到长椅", "放課後、ベンチまで", "After school by the river"),
    [keihan(15), river(20, ujiLeg(0, 16, 206, 3)), bench(25, ujiLeg(16, 55, 530, 7))],
  ),
  trail("uji", ["euphonium"], 180, msg("宇治川畔慢游", "宇治川のほとり", "Along the Uji River"), [
    keihan(25),
    river(30, ujiLeg(0, 16, 206, 3)),
    bench(35, ujiLeg(16, 55, 530, 7)),
    asagiri(25, ujiLeg(55, 89, 344, 5)),
  ]),
  trail(
    "kamakura",
    ["toei-movie_slumdunk", "bgm-240038"],
    90,
    msg("江之电与七里滨", "江ノ電と七里ヶ浜", "Enoden by the sea"),
    [crossing(15), beach(40, walk("shonan"))],
  ),
  trail(
    "kamakura",
    ["bgm-240038"],
    180,
    msg("七里滨到江之岛", "七里ヶ浜から江の島へ", "Shichirigahama to Enoshima"),
    [crossing(15), beach(30, walk("shonan")), enoden(15, rail(30)), benten(35, walk("island"))],
  ),
];

// The wider Shinjuku dossier also covers the station district. Keep this walk at the shrine.
// https://sugajinjya.or.jp/access/
const shrineAccess = {
  accessZh: "从丸之内线四谷三丁目站步行约 7 分钟，或从 JR 四谷站、信浓町站步行约 10 分钟到神社。",
  accessJa: "須賀神社までは丸ノ内線四谷三丁目駅から徒歩約7分、JR四ツ谷駅・信濃町駅から徒歩約10分。",
  accessEn: "Allow about 7 minutes on foot from Yotsuya-sanchōme or 10 minutes from JR Yotsuya or Shinanomachi to the shrine.",
  spotsZh: ["男坂的红色扶手", "从坡顶回望四谷街道"],
  spotsJa: ["男坂の赤い手すり", "坂の上から望む四谷の街並み"],
  spotsEn: ["The red handrail on Otokozaka", "Yotsuya rooftops from the top of the stairs"],
};

const stopIndex = new Map(places.map((p) => [p.id, p]));
export const trailById = new Map(cityTrails.map((trail) => [trail.id, trail]));
export const trailForWork = (id: string) => cityTrails.find((t) => t.works.some((w) => w === id));
export function trailStops(trail: CityTrail) {
  return trail.visits.map(({ id, name, stay, note }) => ({
    ...stopIndex.get(id)!,
    ...(id === "shinjuku" ? shrineAccess : {}),
    ...name,
    detailZh: note.zh,
    detailJa: note.ja,
    detailEn: note.en,
    durationZh: stay + " 分钟",
    durationJa: stay + "分",
    durationEn: stay + " min",
  }));
}

export function legLabel(leg: Leg, locale: AtlasLocale) {
  const distance = leg.meters ? walkingDistance(leg.meters) + " · " : "";
  const mode = leg.mode === "walking" ? msg("步行", "徒歩", "Walk") : msg("电车", "電車", "Rail");
  return distance + mode[locale] + " " + leg.minutes + msg(" 分钟", "分", " min")[locale];
}
