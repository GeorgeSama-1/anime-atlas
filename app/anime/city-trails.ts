import type { AtlasLocale } from "./era-meta";
import { ujiWalk, type PilgrimageRoute, type RouteStopNote } from "./place-meta";
import { litePlaces as places } from "./atlas-client-data";
import paths from "./city-paths.json";

type Point = [number, number];
export type LocalizedText = RouteStopNote;
const msg = (zh: string, ja: string, en: string): LocalizedText => ({ zh, ja, en });

const cities = {
  tokyo: msg("东京", "東京", "Tokyo"),
  hida: msg("飞驒古川", "飛騨古川", "Hida-Furukawa"),
  uji: msg("宇治", "宇治", "Uji"),
  kamakura: msg("镰仓", "鎌倉", "Kamakura"),
  shonan: msg("湘南 · 藤泽 · 江之岛", "湘南・藤沢・江の島", "Shonan · Fujisawa & Enoshima"),
};

export const trailTitles = {
  yourname: msg("你的名字。", "君の名は。", "Your Name."),
  euphonium: msg("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
  "toei-movie_slumdunk": msg("灌篮高手", "スラムダンク", "Slam Dunk"),
  "bgm-240038": msg("青春猪头少年", "青春ブタ野郎", "Rascal Does Not Dream"),
};

export type TrailWork = keyof typeof trailTitles;
export type TrailCity = keyof typeof cities;
export type TrailTransportMode = "walk" | "transit_walk" | "drive_walk";
export type TrailDifficulty = "easy" | "moderate" | "challenging";
export type VisitPriority = "must" | "optional";

export type LegMode = "walking" | "transit" | "driving";

export type Leg = {
  mode: LegMode;
  minutes: number;
  meters?: number;
  km?: number;
  path?: Point[];
  note?: LocalizedText;
};

export type Visit = {
  id: string;
  name: LocalizedText;
  note: LocalizedText;
  stay: number;
  priority: VisitPriority;
  optionalHint?: LocalizedText;
  arrival?: Leg;
  /** Optional return/extra leg minutes (e.g. out-and-back mountain climb) */
  returnMinutes?: number;
};

export type CityTrail = PilgrimageRoute & {
  city: LocalizedText;
  cityKey: TrailCity;
  works: TrailWork[];
  transportMode: TrailTransportMode;
  difficulty: TrailDifficulty;
  tierLabel: LocalizedText;
  durationRange: [number, number];
  slopeSummary: LocalizedText;
  realisticNote?: LocalizedText;
  /** Core total minutes (excluding default-off optional extensions) */
  minutes: number;
  visits: Visit[];
  /** Core sightseeing stay minutes */
  stay: number;
  /** Core walking minutes */
  walkMinutes: number;
  /** Core rail/bus transit minutes */
  transitMinutes: number;
  /** Core driving minutes */
  driveMinutes: number;
  /** Core combined travel minutes (walk + transit + drive) */
  travel: number;
  /** Core realistic buffer minutes */
  spare: number;
  walkingMeters: number;
  drivingKm: number;
  legs: Leg[];
};

export const TRANSPORT_MODE_LABELS: Record<TrailTransportMode, LocalizedText> = {
  walk: msg("纯步行", "徒歩のみ", "Walk only"),
  transit_walk: msg("公共交通＋步行", "公共交通＋徒歩", "Transit + Walk"),
  drive_walk: msg("自驾＋步行", "車＋徒歩", "Drive + Walk"),
};

export const DIFFICULTY_LABELS: Record<TrailDifficulty, LocalizedText> = {
  easy: msg("轻松平缓", "平坦・軽め", "Easy · Flat"),
  moderate: msg("中等体力", "標準・坂あり", "Moderate"),
  challenging: msg("体力较强", "健脚向け", "Challenging"),
};

function location(id: string, name: LocalizedText, note: LocalizedText) {
  return (
    stay: number,
    arrival?: Leg,
    opts?: {
      priority?: VisitPriority;
      optionalHint?: LocalizedText;
      returnMinutes?: number;
    },
  ): Visit => ({
    id,
    name,
    note,
    stay,
    priority: opts?.priority ?? "must",
    ...(opts?.optionalHint ? { optionalHint: opts.optionalHint } : {}),
    ...(opts?.returnMinutes ? { returnMinutes: opts.returnMinutes } : {}),
    ...(arrival ? { arrival } : {}),
  });
}

/* -------------------------------------------------------------------------- */
/*  Verified Stop Definitions                                                 */
/* -------------------------------------------------------------------------- */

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
    "在中庭找二楼的圆形咖啡厅 Salon de Thé Rond。周二闭馆，建议提前确认展览与等位时间。",
    "吹き抜けの2階に浮かぶ円形カフェ「サロン・ド・テ ロンド」へ。火曜休館と待ち時間に注意。",
    "Find the circular café Salon de Thé Rond above the atrium. Closed Tuesdays; allow queue time.",
  ),
);

const station = location(
  "hida-furukawa-station",
  msg("飞驒古川站天桥", "飛騨古川駅の跨線橋", "Hida-Furukawa footbridge"),
  msg(
    "从跨线天桥的窗里看铁轨与山城，注意高山本线列车时刻，给通行旅客留出空间。",
    "跨線橋の窓から線路と山並みを眺める。通路を空け、列車の停車時刻に合わせて訪れよう。",
    "Frame the tracks and mountains through the station footbridge windows. Leave room for passengers.",
  ),
);

const library = location(
  "hida-city-library",
  msg("飞驒市图书馆", "飛騨市図書館", "Hida City Library"),
  msg(
    "木梁下的乡土资料区对应寻找糸守的片段。馆内拍摄前须先在服务台申请许可。",
    "糸守を探す一行を思い出す郷土資料の棚。館内撮影は必ず先に受付で許可を取ろう。",
    "Look for the local archives from the search for Itomori. Ask the front desk before taking indoor photos.",
  ),
);

const hill = location(
  "hida-keta-wakamiya",
  msg("气多若宫神社", "気多若宮神社", "Keta Wakamiya Shrine"),
  msg(
    "沿山麓林荫石阶缓步上行，回望古川町屋顶。神社阶梯略有坡度，请礼让参拜者。",
    "山麓の石段を上り、古川の屋根並みを振り返る。参拝者に道を譲って静かに歩こう。",
    "Climb the hillside stone steps to look back over Furukawa's rooftops. Give worshippers space.",
  ),
);

const keihan = location(
  "keihan-uji",
  msg("京阪宇治站", "京阪宇治駅", "Keihan Uji Station"),
  msg(
    "从京阪车站前广场回看圆弧屋檐与天窗。注意与 JR 宇治站相距约 10 分钟步行。",
    "駅前広場から円弧の屋根と天窓を見上げよう。出発はJRではなく京阪の宇治駅。",
    "Look back at the arched roof and skylights from the forecourt. Distinct from JR Uji (~10 min away).",
  ),
);

const river = location(
  "uji-bridge",
  msg("宇治桥", "宇治橋", "Uji Bridge"),
  msg(
    "从南侧人行道与三之间望向上游，重温久美子跑过桥面的一幕。全程平缓好走。",
    "歩道と三の間から上流を眺め、久美子が駆け抜けた場面を思い出そう。平坦で歩きやすい。",
    "Look upstream from the pedestrian walkway where Kumiko ran across. Flat and easy walking.",
  ),
);

const bench = location(
  "kumiko-bench",
  msg("久美子长椅", "久美子ベンチ", "Kumiko’s bench"),
  msg(
    "井川用水机房前，面朝喜撰桥稍作歇脚。人气机位，拍完后请礼让其他巡礼者。",
    "井川用水機場前で喜撰橋を眺めてひと休み。人気スポットのためベンチは譲り合って。",
    "Rest by the pumping station facing Kisen Bridge. Popular spot—please share the bench.",
  ),
);

const asagiri = location(
  "asagiri",
  msg("朝雾桥", "朝霧橋", "Asagiri Bridge"),
  msg(
    "从东岸望向朱红桥身与宇治川水面倒影，可由此折返京阪宇治站，或衔接宇治上神社登山口。",
    "朱色の橋と川面の反射を眺める河畔のハイライト。ここで宇治駅へ戻るか大吉山へ向かえる。",
    "View the vermilion bridge reflecting on the Uji River—loop back to Keihan Uji or continue uphill.",
  ),
);

const daikichi = location(
  "daikichi",
  msg("大吉山展望台（可选爬坡）", "大吉山展望台（任意・登坂）", "Daikichiyama Observatory (Optional)"),
  msg(
    "第一季第 8 话久美子与丽奈合奏地。经宇治上神社旁「蕨之道」沿连续弯道上行约 15–20 分钟（高差约 70–80 米），体力消耗较明显；夜间全线无路灯，请勿单人夜登。",
    "第1期第8話の合奏舞台。宇治上神社脇からつづら折りの登り坂が約15〜20分（高低差約70〜80m）続き体力を消耗する。夜間は街灯がないため要注意。",
    "S1 Ep. 8 duet landmark. Expect 15–20 min of continuous winding switchbacks (~70–80m gain) past Ujigami Shrine. Unlit at night.",
  ),
);

const obakuNakaji = location(
  "uji-obaku-nakaji",
  msg("京阪黄檗站 · 中路面包店", "京阪黄檗駅・中路ベーカリー", "Keihan Obaku & Nakaji Bakery"),
  msg(
    "从京阪宇治乘宇治线仅约 5 分钟即达黄檗站，出站步行 2 分钟便是《上低音号》同款「法兰克福香肠酥皮面包（フランクデニッシュ）」老店中路ベーカリー（周二及第 2/4 周日定休，售完提早打烊）。",
    "京阪宇治駅から電車で約5分。駅徒歩2分の中路ベーカリーでは作中でおなじみの「フランクデニッシュ」を販売（火曜・第2/4日曜定休、売切終了に注意）。",
    "~5 min north from Uji on the Keihan Uji Line. 2 min walk to Nakaji Bakery, famous for the anime's Frank Danish (closed Tue & 2nd/4th Sun; sells out early).",
  ),
);

const rokujizo = location(
  "uji-rokujizo-station",
  msg("京阪六地藏站周边", "京阪六地蔵駅周辺", "Keihan Rokujizo Station"),
  msg(
    "从黄檗再乘京阪宇治线约 4 分钟至六地藏，沿山科川堤防与六地藏桥感受北宇治沿线通学风景，且便于换乘 JR 奈良线或京都地铁东西线返程。",
    "黄檗から京阪で約4分。山科川沿いの通学風景を眺めつつ、JR奈良線・地下鉄東西線への乗り換えにも便利な終点。",
    "~4 min north from Obaku by Keihan rail. Riverside commuter backdrop from the anime and convenient transfer to JR Nara Line or Kyoto Subway.",
  ),
);

const taiyogaoka = location(
  "uji-taiyogaoka",
  msg("山城综合运动公园（太阳之丘）", "山城総合運動公園（太陽が丘）", "Taiyogaoka Sports Park"),
  msg(
    "第二季第 2 话夏日泳池回等宇治郊外舞台。园区丘陵广阔，自驾停入园内收费停车场最省力（水上乐园仅夏季营业，其余季节可散步外景）。",
    "第2期第2話プール回などの舞台モデル。広大な丘陵公園のため車での来園が快適（有料駐車場あり、プールは夏季限定）。",
    "Season 2 Ep. 2 summer pool & hillside park setting. Large paid car park on site (Family Pool open summer only; grounds open year-round).",
  ),
);

const amagase = location(
  "uji-amagase-dam",
  msg("天濑水坝", "天ヶ瀬ダム", "Amagase Dam"),
  msg(
    "宇治川上游拱形大坝与峡谷步道，《誓言的终章》与第三季名场面舞台。注意：水坝本身无面向一般游客的专用停车场，请停放宇治市区或短暂会车观览，并留意坝顶 8:00–16:45 开放时间。",
    "劇場版『誓いのフィナーレ』や第3期で描かれたアーチ式ダム。一般向け専用駐車場はないため長時間駐車は不可。天端開放は目安8:00〜16:45（放流時閉鎖）。",
    "Arch dam & gorge from Finale and Season 3. Important: no general visitor parking lot at the dam itself; crest walkway typically open 8:00–16:45 (closed during discharge).",
  ),
);

const actpal = location(
  "uji-actpal",
  msg("Actpal 宇治（合宿所原型）", "アクトパル宇治（合宿所モデル）", "Actpal Uji (Training Camp)"),
  msg(
    "第二季第 2–3 话北宇治吹奏乐部夏季合宿地。无路线公交必须自驾/出租车（约 150 个免费车位）；现役市政住宿设施，参观前务必至管理栋 1 楼窗口登记许可。",
    "第2期第2・3話の夏合宿モデル。路線バスがなく車移動が前提（無料駐車場約150台）。現役施設のため必ず管理棟1階窓口で許可を得て見学すること。",
    "Season 2 Ep. 2–3 summer camp model. No public bus—car/taxi required (~150 free parking spaces). Always check in at the 1F management office before viewing.",
  ),
);

const culturalCenter = location(
  "uji-cultural-center",
  msg("宇治市文化中心（可选）", "宇治市文化センター（任意）", "Uji Cultural Center (Optional)"),
  msg(
    "京都府吹奏乐大赛会场原型，大堂常设交流笔记与展板（周一休馆；演出礼堂仅凭票入内）。",
    "京都府吹奏楽コンクール会場のモデル。ロビーに交流ノートやパネルあり（月曜休館・ホール内は公演時のみ）。",
    "Model for the Kyoto prefectural competition hall; lobby features fan notebooks (closed Mondays; auditorium ticketed only).",
  ),
);

const crossing = location(
  "kamakura-kokomae-crossing",
  msg("镰仓高校前道口", "鎌倉高校前1号踏切", "Kamakurakōkōmae crossing"),
  msg(
    "海岸、坡道与江之电交汇。请遵从现场引导，远离车道与轨道，不在道口停留。",
    "坂の先に海と江ノ電。現地の案内に従い、踏切や車道に立ち止まらないで。",
    "The Enoden line meets the sea here. Follow local signs, stay clear of tracks and roads, and never stop on the crossing.",
  ),
);

const beach = location(
  "shichirigahama-coast",
  msg("七里滨海岸与七里滨站", "七里ヶ浜海岸・七里ヶ浜駅", "Shichirigahama Coast & Sta."),
  msg(
    "《青春猪头少年》核心起点，也是《灌篮高手》湘南海景段。从七里滨站过国道 134 号至防波堤远眺江之岛，切勿拍摄高校校园与学生，遇大浪留在步道内侧。",
    "『青ブタ』巡礼の象徴的な起点。七里ヶ浜駅から国道134号を渡り海岸へ。高校敷地や生徒への撮影は厳禁、高波時は内側歩道から。",
    "Iconic starting point for Rascal Does Not Dream & Slam Dunk coastal views. Cross Route 134 to the promenade; never photograph the public high school or students.",
  ),
);

const fujisawaSta = location(
  "fujisawa-station",
  msg("藤泽站北口 · 太阳珍珠天桥", "藤沢駅北口・サンパール広場", "Fujisawa Sta. North Deck"),
  msg(
    "从七里滨乘江之电约 20 分钟直达藤泽。北口天桥、Bic Camera 前街景与步行 5 分钟的 Denny's 藤泽北口店（剧中打工餐厅原型）均为《青春猪头少年》高频舞台。",
    "七里ヶ浜から江ノ電で約20分。北口デッキ、ビックカメラ前、徒歩約5分のデニーズ藤沢北口店（バイト先モデル）など日常シーンが集中。",
    "~20 min from Shichirigahama on the Enoden. North Exit deck, Bic Camera frontage, and Denny's Fujisawa North Exit (~5 min walk, model for Benny's).",
  ),
);

const goshogaya = location(
  "fujisawa-goshogaya-park",
  msg("御所谷公园", "御所ヶ谷公園", "Goshogaya Park"),
  msg(
    "从藤泽站北口步行约 12–15 分钟（平缓街区路）抵达剧中标志性攀爬架公园。紧邻静谧住宅区，请轻声参观并勿打扰玩耍儿童。",
    "藤沢駅北口から平坦な市街地を徒歩約12〜15分。作中のジャングルジムがある静かな住宅街の公園のため、近隣と子どもたちへの配慮を。",
    "~12–15 min flat walk from Fujisawa North Exit to the signature jungle-gym park. Quiet residential neighborhood—please keep voices low.",
  ),
);

const enoden = location(
  "enoden-enoshima-station",
  msg("江之电江之岛站", "江ノ電・江ノ島駅", "Enoden Enoshima Station"),
  msg(
    "从七里滨乘往藤泽方向江之电约 5–6 分钟抵达，留意站前穿毛衣的小麻雀护栏，随后沿洲鼻通南下前往海边。",
    "七里ヶ浜から藤沢方面の江ノ電で約5〜6分。駅前の小鳥の車止めを見て、すばな通りを南へ。",
    "~5–6 min from Shichirigahama toward Fujisawa. Spot the tiny bird bollards outside before walking south down Subana-dori.",
  ),
);

const benten = location(
  "enoshima-benten-bridge",
  msg("江之岛弁天桥", "江の島弁天橋", "Enoshima Benten Bridge"),
  msg(
    "步行跨海大桥，远眺江之岛展望灯塔与相模湾海风，也是咲太与朋绘等名场面必经动线。海风强劲时注意帽子与随身物。",
    "展望灯台を望みながら島へ渡る歩行者橋。海風が強い日は持ち物に注意し、復路の時刻も意識しよう。",
    "Pedestrian bridge crossing to Enoshima with Sea Candle views. Watch loose items in sea wind.",
  ),
);

const enoshimaNakamise = location(
  "enoshima-benzaiten-nakamise",
  msg("江之岛弁财天仲见世 · 江岛神社与岛内散策", "江の島弁財天仲見世・江島神社と島内散策", "Enoshima Nakamise, Shrine & Island Walk"),
  msg(
    "登岛后沿仲见世通、江岛神社阶梯至展望灯台与稚儿渊：仅岛内上下阶梯与吃吻仔鱼饭/章鱼仙贝就常需 2–3 小时，请预留充裕体力（可使用收费扶梯省力，并防老鹰抢食）。",
    "仲見世通り・江島神社・展望灯台・稚児ヶ淵まで階段の上り下りが多く、食事（しらす丼等）も含めると島内だけで2〜3時間かかる。エスカー活用＆トビに注意。",
    "Stairs up through Nakamise, Enoshima Shrine, Sea Candle, and Chigogafuchi—island exploration plus a shirasu meal alone easily takes 2–3 hours. Watch out for black kites.",
  ),
);

/* -------------------------------------------------------------------------- */
/*  Leg Builders                                                              */
/* -------------------------------------------------------------------------- */

const walk = (id: keyof typeof paths, note?: LocalizedText): Leg => {
  const leg = paths[id];
  return { ...leg, path: leg.path as Point[], mode: "walking", ...(note ? { note } : {}) };
};

const walkEst = (minutes: number, meters: number, note?: LocalizedText): Leg => ({
  mode: "walking",
  minutes,
  meters,
  ...(note ? { note } : {}),
});

const rail = (minutes: number, note?: LocalizedText): Leg => ({
  minutes,
  mode: "transit",
  ...(note ? { note } : {}),
});

const drive = (minutes: number, km: number, note?: LocalizedText): Leg => ({
  mode: "driving",
  minutes,
  km,
  ...(note ? { note } : {}),
});

// Segments of the verified Keihan Uji riverside footpath, cut at the vertices nearest each stop.
const ujiLeg = (start: number, end: number, meters: number, minutes: number): Leg => ({
  mode: "walking",
  path: ujiWalk.path.slice(start, end + 1),
  meters,
  minutes,
});

export function walkingDistance(meters: number): string {
  return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : Math.round(meters / 10) * 10 + " m";
}

export function formatMinutesRange(range: [number, number], locale: AtlasLocale): string {
  const [min, max] = range;
  if (min >= 90) {
    const h1 = (min / 60).toFixed(min % 60 === 0 ? 0 : 1);
    const h2 = (max / 60).toFixed(max % 60 === 0 ? 0 : 1);
    return locale === "zh"
      ? `约 ${h1}–${h2} 小时`
      : locale === "ja"
        ? `約${h1}〜${h2}時間`
        : `~${h1}–${h2} h`;
  }
  return locale === "zh"
    ? `约 ${min}–${max} 分钟`
    : locale === "ja"
      ? `約${min}〜${max}分`
      : `~${min}–${max} min`;
}

export type ActiveTrailPlan = {
  visits: Visit[];
  legs: Leg[];
  stayMinutes: number;
  walkMinutes: number;
  transitMinutes: number;
  driveMinutes: number;
  travelMinutes: number;
  walkingMeters: number;
  drivingKm: number;
  totalMinutes: number;
  durationRange: [number, number];
};

export function computeTrailPlan(
  trail: Pick<CityTrail, "visits">,
  enabledOptionalIds?: ReadonlySet<string>,
): ActiveTrailPlan {
  const selected = trail.visits.filter(
    (v) => v.priority === "must" || Boolean(enabledOptionalIds?.has(v.id)),
  );
  const legs: Leg[] = [];
  let stayMinutes = 0;
  let walkMinutes = 0;
  let transitMinutes = 0;
  let driveMinutes = 0;
  let walkingMeters = 0;
  let drivingKm = 0;

  selected.forEach((v, idx) => {
    stayMinutes += v.stay;
    if (idx > 0 && v.arrival) {
      legs.push(v.arrival);
      const extraBack = v.returnMinutes ?? 0;
      if (v.arrival.mode === "walking") {
        walkMinutes += v.arrival.minutes + extraBack;
        walkingMeters += (v.arrival.meters ?? 0) * (extraBack > 0 ? 2 : 1);
      } else if (v.arrival.mode === "transit") {
        transitMinutes += v.arrival.minutes;
      } else {
        driveMinutes += v.arrival.minutes;
        drivingKm += v.arrival.km ?? 0;
      }
    }
  });

  const travelMinutes = walkMinutes + transitMinutes + driveMinutes;
  const rawTotal = stayMinutes + travelMinutes;
  const minEst = Math.max(30, Math.round((rawTotal * 0.92) / 5) * 5);
  const maxEst = Math.max(minEst + 15, Math.round((rawTotal * 1.18) / 5) * 5);

  return {
    visits: selected,
    legs,
    stayMinutes,
    walkMinutes,
    transitMinutes,
    driveMinutes,
    travelMinutes,
    walkingMeters,
    drivingKm,
    totalMinutes: rawTotal,
    durationRange: [minEst, maxEst],
  };
}

function buildTrail(config: {
  id: string;
  cityKey: TrailCity;
  works: TrailWork[];
  transportMode: TrailTransportMode;
  difficulty: TrailDifficulty;
  tierLabel: LocalizedText;
  title: LocalizedText;
  slopeSummary: LocalizedText;
  realisticNote?: LocalizedText;
  visits: Visit[];
}): CityTrail {
  const corePlan = computeTrailPlan({ visits: config.visits });
  const spare = Math.max(10, Math.round(corePlan.totalMinutes * 0.15));
  const totalMinutes = corePlan.totalMinutes + spare;
  const distText =
    config.transportMode === "drive_walk" && corePlan.drivingKm > 0
      ? {
          zh: `${formatMinutesRange(corePlan.durationRange, "zh")} · 驾车约 ${corePlan.drivingKm.toFixed(0)} km`,
          ja: `${formatMinutesRange(corePlan.durationRange, "ja")}・車 約${corePlan.drivingKm.toFixed(0)} km`,
          en: `${formatMinutesRange(corePlan.durationRange, "en")} · ~${corePlan.drivingKm.toFixed(0)} km drive`,
        }
      : {
          zh: `${formatMinutesRange(corePlan.durationRange, "zh")} · 步行 ${walkingDistance(corePlan.walkingMeters)}`,
          ja: `${formatMinutesRange(corePlan.durationRange, "ja")}・徒歩 ${walkingDistance(corePlan.walkingMeters)}`,
          en: `${formatMinutesRange(corePlan.durationRange, "en")} · ${walkingDistance(corePlan.walkingMeters)} walk`,
        };

  const info =
    config.transportMode === "drive_walk"
      ? msg(
          "自驾＋步行路线：驾车耗时视道路与停车位状况浮动，出发前请核实各馆停车场及开放时间。",
          "車＋徒歩ルート：所要時間は道路・駐車場状況により変動します。駐車場と開館時間をご確認ください。",
          "Drive + walk route: travel times vary with traffic and parking; check parking & hours before leaving.",
        )
      : config.transportMode === "transit_walk"
        ? msg(
            "公共交通＋步行路线：含估算候车与换乘步行时间，实际以列车时刻与现场标识为准。",
            "公共交通＋徒歩ルート：待ち時間・乗り換えを含む目安です。最新ダイヤと現地案内をご確認ください。",
            "Transit + walk route: includes estimated waiting/transfer buffers. Check live timetables on site.",
          )
        : msg(
            "纯步行路线：耗时为平缓步速估算（含拍照停留），沿途请遵守街区与景区礼仪。",
            "徒歩ルート：撮影・滞在を含む目安時間です。現地のマナーと案内表示を優先してください。",
            "Walking route: estimates include photo stops at an easy pace. Follow local signage and etiquette.",
          );

  const coreVisits = corePlan.visits;

  return {
    id: config.id,
    cityKey: config.cityKey,
    city: cities[config.cityKey],
    works: config.works,
    transportMode: config.transportMode,
    difficulty: config.difficulty,
    tierLabel: config.tierLabel,
    durationRange: corePlan.durationRange,
    slopeSummary: config.slopeSummary,
    ...(config.realisticNote ? { realisticNote: config.realisticNote } : {}),
    minutes: totalMinutes,
    visits: config.visits,
    legs: corePlan.legs,
    stay: corePlan.stayMinutes,
    walkMinutes: corePlan.walkMinutes,
    transitMinutes: corePlan.transitMinutes,
    driveMinutes: corePlan.driveMinutes,
    travel: corePlan.travelMinutes,
    spare,
    walkingMeters: corePlan.walkingMeters,
    drivingKm: corePlan.drivingKm,
    ...config.title,
    isIntercity: config.transportMode === "drive_walk",
    category: config.transportMode === "walk" ? "walk" : "transit",
    themeZh: config.title.zh,
    themeJa: config.title.ja,
    themeEn: config.title.en,
    distanceZh: distText.zh,
    distanceJa: distText.ja,
    distanceEn: distText.en,
    transitZh: info.zh,
    transitJa: info.ja,
    transitEn: info.en,
    stops: coreVisits.map((v) => v.id),
    stopNotes: Object.fromEntries(config.visits.map((v) => [v.id, v.note])),
  };
}

/* -------------------------------------------------------------------------- */
/*  Curated Realistic City & Area Pilgrimage Plans                            */
/* -------------------------------------------------------------------------- */

export const cityTrails: CityTrail[] = [
  /* ---------- 1. Rascal Does Not Dream (青春猪头少年) ---------- */
  buildTrail({
    id: "aobuta-fujisawa-short",
    cityKey: "shonan",
    works: ["bgm-240038"],
    transportMode: "transit_walk",
    difficulty: "easy",
    tierLabel: msg("藤泽短线 · 约 1.5–2 小时", "藤沢ショート・約1.5〜2時間", "Fujisawa · ~1.5–2 h"),
    title: msg("七里滨启程 · 藤泽日常短线", "七里ヶ浜発・藤沢駅周辺ショート", "Shichirigahama to Fujisawa Short"),
    slopeSummary: msg(
      "全程以电车衔接平缓街区为主，几乎无爬坡，适合半天内轻松打卡核心日常舞台。",
      "江ノ電＋平坦な市街地徒歩が中心で坂が少なく、短時間でも無理なく回れる。",
      "Enoden rail + flat city sidewalks with minimal incline—ideal for a relaxed short visit.",
    ),
    realisticNote: msg(
      "江之岛仅登岛与用餐往往就需要 3 小时以上，建议另选独立江之岛半日线，避免赶路。",
      "江の島は島内散策と食事だけで3時間以上かかるため、別枠の半日コースとして分離しています。",
      "Enoshima alone easily takes 3+ hours with dining and stairs, so it is separated into its own half-day plan.",
    ),
    visits: [
      beach(30),
      fujisawaSta(
        35,
        rail(
          22,
          msg("七里滨站乘江之电至藤泽站（车程约 18–20 分钟）", "七里ヶ浜→藤沢（江ノ電 約18〜20分）", "Enoden Shichirigahama → Fujisawa (~18–20 min)"),
        ),
      ),
      goshogaya(
        20,
        walkEst(
          14,
          950,
          msg("藤泽站北口沿柳通步行约 12–15 分钟（途经 Denny's 附近）", "藤沢駅北口から平坦路を徒歩約12〜15分", "Flat ~12–15 min walk north from Fujisawa Sta."),
        ),
      ),
      crossing(
        15,
        rail(
          18,
          msg("可选折返：乘江之电至镰仓高校前站（1 站前即达）", "任意追加：江ノ電で鎌倉高校前へ", "Optional detour via Enoden to Kamakurakōkōmae"),
        ),
        {
          priority: "optional",
          optionalHint: msg(
            "可在七里滨起点先向东步行 10 分钟打卡（+约 25 分钟），或在藤泽返程乘江之电前往（+33 分钟）。",
            "七里ヶ浜から東へ徒歩10分（+約25分）、または藤沢から江ノ電で立ち寄り（+33分）。",
            "Walk 10 min east from Shichirigahama (+~25 min) or hop back by Enoden from Fujisawa (+33 min).",
          ),
        },
      ),
    ],
  }),

  buildTrail({
    id: "aobuta-enoshima-halfday",
    cityKey: "shonan",
    works: ["bgm-240038"],
    transportMode: "transit_walk",
    difficulty: "moderate",
    tierLabel: msg("江之岛半日 · 约 3–4 小时", "江の島半日・約3〜4時間", "Enoshima · ~3–4 h"),
    title: msg("七里滨到江之岛 · 独立半日深游", "七里ヶ浜〜江の島 じっくり半日", "Shichirigahama & Enoshima Half-Day"),
    slopeSummary: msg(
      "江之岛岛内阶梯起伏较多，步行至江岛神社、展望灯塔与稚儿渊体力消耗中等（可搭付费扶梯上行）。",
      "江の島内は石段のアップダウンが多く中程度の体力が必要（上りは有料エスカー利用可）。",
      "Numerous island stairs to Enoshima Shrine, Sea Candle, and Chigogafuchi (paid escalators available uphill).",
    ),
    realisticNote: msg(
      "本路线为江之岛预留了约 2 小时含用餐/候位缓冲；若遇周末热门餐厅排队或退潮去岩屋，建议预留 3.5–4.5 小时。",
      "島内散策＋食事に約2時間を確保。休日の食事待ちや岩屋・稚児ヶ淵まで回る場合は3.5〜4.5時間目安。",
      "Budgets ~2 hours for Enoshima itself incl. dining; allow 3.5–4.5 h on busy weekends or when visiting Iwaya Caves.",
    ),
    visits: [
      beach(30),
      enoden(
        15,
        rail(
          10,
          msg("七里滨站乘江之电往藤泽方向至江之岛站（车程约 5–6 分钟，含候车约 10 分钟）", "七里ヶ浜→江ノ島（江ノ電乗車約5〜6分＋待ち時間）", "Enoden Shichirigahama → Enoshima (~5–6 min ride + wait)"),
        ),
      ),
      benten(20, walk("island")),
      enoshimaNakamise(
        120,
        walkEst(
          8,
          550,
          msg("走过弁天桥即进入仲见世通，其后为岛内持续上坡石阶", "弁天橋を渡り仲見世通りへ（この先階段が続きます）", "Cross Benten Bridge into Nakamise; continuous stairs ahead"),
        ),
      ),
    ],
  }),

  /* ---------- 2. Sound! Euphonium (吹响！上低音号) ---------- */
  buildTrail({
    id: "uji-riverside-short",
    cityKey: "uji",
    works: ["euphonium"],
    transportMode: "walk",
    difficulty: "easy",
    tierLabel: msg("河畔短线 · 约 1–1.5 小时", "川沿い短め・約1〜1.5時間", "River Short · ~1–1.5 h"),
    title: msg("宇治川沿岸轻松巡礼（大吉山可选）", "宇治川沿いイージー散策（大吉山は任意）", "Flat Uji Riverside Walk (Optional Climb)"),
    slopeSummary: msg(
      "必去四站全部位于平坦宇治川河畔，老少皆宜；仅在勾选「大吉山展望台」时增加连续弯道登山路段（高差约 70–80 米）。",
      "必須4地点はすべて平坦な宇治川沿い。大吉山展望台を追加した場合のみ、つづら折りの連続登坂（高低差約70〜80m）が加わります。",
      "All 4 core stops stay completely flat along the Uji River; adding Daikichiyama adds a tiring winding switchback climb (~70–80m gain).",
    ),
    visits: [
      keihan(10),
      river(15, ujiLeg(0, 16, 206, 3)),
      bench(20, ujiLeg(16, 55, 530, 7)),
      asagiri(15, ujiLeg(55, 89, 344, 5)),
      daikichi(
        20,
        walkEst(
          18,
          850,
          msg("经宇治上神社「蕨之道」连续弯道上坡约 15–20 分钟（高差约 70–80 米）", "宇治上神社脇「さわらびの道」から連続つづら折り登坂 約15〜20分", "Winding uphill switchbacks via Ujigami Shrine (~15–20 min, 70–80m gain)"),
        ),
        {
          priority: "optional",
          returnMinutes: 14,
          optionalHint: msg(
            "坡道较耗体力，往返加停留约多需 50 分钟；夏季注意防蚊，夜间全线无路灯。",
            "連続カーブの登坂で体力を消耗（往復＋滞在で約+50分）。夜間は街灯なし。",
            "Tiring switchback climb (+~50 min round-trip with stay); unlit at night.",
          ),
        },
      ),
    ],
  }),

  buildTrail({
    id: "uji-keihan-line-halfday",
    cityKey: "uji",
    works: ["euphonium"],
    transportMode: "transit_walk",
    difficulty: "easy",
    tierLabel: msg("京阪沿线 · 约 2.5–3.5 小时", "京阪沿線・約2.5〜3.5時間", "Keihan Rail · ~2.5–3.5 h"),
    title: msg("京阪宇治线串联：宇治 · 黄檗 · 六地藏", "京阪宇治線で巡る 宇治・黄檗・六地蔵", "Keihan Uji Line: Uji, Obaku & Rokujizo"),
    slopeSummary: msg(
      "必去路线依托京阪宇治线串联宇治河畔、黄檗中路面包店与六地藏，全程平缓；大吉山仍可按体力自由勾选。",
      "宇治川沿いから京阪電車で黄檗（中路ベーカリー）・六地蔵を結ぶ平坦ルート。大吉山は体力次第で任意追加。",
      "Flat riverside walk plus short Keihan Uji Line hops to Obaku (Nakaji Bakery) and Rokujizo; Daikichiyama remains optional.",
    ),
    realisticNote: msg(
      "中路ベーカリー每周二及第 2/4 周日定休且香肠面包常提早售罄，建议上午或中午前先安排或顺路确认营业。",
      "中路ベーカリーは火曜・第2/4日曜定休かつ売切早じまいのため、午前〜昼頃の訪問がおすすめ。",
      "Nakaji Bakery is closed Tuesdays & 2nd/4th Sundays and often sells out early—plan around morning/midday.",
    ),
    visits: [
      keihan(10),
      river(15, ujiLeg(0, 16, 206, 3)),
      bench(20, ujiLeg(16, 55, 530, 7)),
      asagiri(15, ujiLeg(55, 89, 344, 5)),
      obakuNakaji(
        30,
        rail(
          18,
          msg("返京阪宇治站乘宇治线至黄檗站（步行返站约 8 分钟＋电车约 5 分钟＋候车）", "宇治駅へ戻り京阪宇治線で黄檗へ（駅徒歩＋乗車約5分）", "Walk back to Keihan Uji + ~5 min Keihan ride to Obaku"),
        ),
      ),
      rokujizo(
        20,
        rail(
          10,
          msg("黄檗站乘京阪宇治线至六地藏站（车程约 4 分钟＋候车）", "黄檗→六地蔵（京阪宇治線 約4分＋待ち時間）", "Keihan Uji Line Obaku → Rokujizo (~4 min ride + wait)"),
        ),
      ),
      daikichi(
        20,
        walkEst(
          18,
          850,
          msg("可选扩展：从朝雾桥侧经宇治上神社登山口连续弯道上行（高差约 70–80 米）", "任意拡張：朝霧橋側から宇治上神社経由でつづら折り登坂", "Optional uphill detour from Asagiri Bridge past Ujigami Shrine"),
        ),
        {
          priority: "optional",
          returnMinutes: 14,
          optionalHint: msg(
            "建议在朝雾桥逛完后决定是否登大吉山（+50 分钟），再返回京阪宇治站北上黄檗。",
            "朝霧橋のあとに体力を見て追加推奨（+約50分）。下山後に京阪で黄檗へ。",
            "Decide right after Asagiri Bridge (+~50 min round-trip) before heading north to Obaku.",
          ),
        },
      ),
    ],
  }),

  buildTrail({
    id: "uji-suburbs-drive",
    cityKey: "uji",
    works: ["euphonium"],
    transportMode: "drive_walk",
    difficulty: "moderate",
    tierLabel: msg("市郊自驾 · 约 3–4 小时", "宇治郊外ドライブ・約3〜4時間", "Suburban Drive · ~3–4 h"),
    title: msg("宇治市郊自驾线：太阳之丘 · 天濑水坝 · Actpal 宇治", "宇治郊外ドライブ：太陽が丘・天ヶ瀬ダム・アクトパル宇治", "Uji Suburbs Drive: Taiyogaoka, Amagase & Actpal"),
    slopeSummary: msg(
      "串联公共交通不便的宇治市郊山丘与水库地标，以自驾为主、园内短距步行为辅；Actpal 宇治无路线公交。",
      "路線バスのないアクトパル宇治など郊外の丘陵・渓谷スポットを車で結ぶルート。園内のみ短距離徒歩。",
      "Links hillside & valley locations poorly served by transit (Actpal Uji has no bus line); short walks at each stop.",
    ),
    realisticNote: msg(
      "天濑水坝无一般游客专用停车场（勿长时间违停）；Actpal 宇治设免费车位但参观前须到 1 楼事务窗口登记。",
      "天ヶ瀬ダムは一般専用駐車場なし（長時間駐車不可）。アクトパル宇治は無料駐車場あり・要1階窓口受付。",
      "Amagase Dam has no dedicated general visitor parking lot; Actpal Uji has free parking (~150 cars) and requires 1F desk check-in.",
    ),
    visits: [
      taiyogaoka(45),
      amagase(
        35,
        drive(
          18,
          6.5,
          msg("自太阳之丘经府道 7 号线等驾车至天濑水坝周边（约 6.5 km / 15–20 分钟，视市区车流）", "太陽が丘→天ヶ瀬ダム周辺（車 約6.5km / 15〜20分目安）", "Drive ~6.5 km (~15–20 min est.) via Prefectural Route 7"),
        ),
      ),
      actpal(
        45,
        drive(
          22,
          10.5,
          msg("自天濑水坝沿山路驾车至笠取 Actpal 宇治（约 10–11 km / 约 20–25 分钟，估算值）", "天ヶ瀬ダム周辺→アクトパル宇治（車 約10〜11km / 約20〜25分目安）", "Mountain road drive ~10–11 km (~20–25 min est.) to Kasatori"),
        ),
      ),
      culturalCenter(
        30,
        drive(
          18,
          8.5,
          msg("可选返程顺游：回宇治市区文化中心大堂（约 8.5 km / 约 18 分钟，周一休馆）", "任意立ち寄り：宇治市文化センターへ戻る（車 約8.5km / 約18分）", "Optional return stop at Uji Cultural Center (~8.5 km / ~18 min)"),
        ),
        {
          priority: "optional",
          optionalHint: msg(
            "顺路打卡京都府大会原型大堂（+45–50 分钟，周一休馆）。",
            "府大会会場モデルを帰路に立ち寄り（+約45〜50分・月曜休館）。",
            "Optional stop at the prefectural contest hall model (+~45–50 min; closed Mondays).",
          ),
        },
      ),
    ],
  }),

  /* ---------- 3. Slam Dunk (灌篮高手) ---------- */
  buildTrail({
    id: "kamakura-slumdunk-coastal",
    cityKey: "kamakura",
    works: ["toei-movie_slumdunk"],
    transportMode: "walk",
    difficulty: "easy",
    tierLabel: msg("海岸短线 · 约 1 小时", "海岸ショート・約1時間", "Coastal · ~1 h"),
    title: msg("江之电与湘南海岸散步", "江ノ電と湘南海岸ウォーク", "Enoden & Shonan Coast Walk"),
    slopeSummary: msg(
      "沿国道 134 号海侧平坦步道前行 760 米，仅道口北侧略带缓坡；请严格遵守现场交通秩序。",
      "国道134号沿いの平坦な海辺ルート（約760m）。踏切周辺は現地の誘導に従い車道に出ないこと。",
      "Flat ~760m oceanfront walk along Route 134 with a gentle slope north of the crossing; follow marshals.",
    ),
    visits: [crossing(15), beach(35, walk("shonan"))],
  }),

  /* ---------- 4. Your Name. (你的名字。) ---------- */
  buildTrail({
    id: "tokyo-yotsuya-short",
    cityKey: "tokyo",
    works: ["yourname"],
    transportMode: "walk",
    difficulty: "easy",
    tierLabel: msg("四谷短线 · 约 1–1.2 小时", "四谷ショート・約1時間", "Yotsuya · ~1 h"),
    title: msg("四谷的黄昏", "四谷の夕暮れ", "Dusk in Yotsuya"),
    slopeSummary: msg(
      "城市人行道步行约 950 米，仅须贺神社「男坂」一段阶梯较陡，整体轻松。",
      "市街地徒歩約950m。須賀神社の男坂のみ急な階段だが、全体は軽めのコース。",
      "~950m urban sidewalk walk with one steep staircase at Suga Shrine's Otokozaka.",
    ),
    visits: [bridge(20), stairs(25, walk("yotsuya"))],
  }),

  buildTrail({
    id: "tokyo-roppongi-halfday",
    cityKey: "tokyo",
    works: ["yourname"],
    transportMode: "transit_walk",
    difficulty: "easy",
    tierLabel: msg("含美术馆 · 约 2.5–3 小时", "美術館込み・約2.5〜3時間", "With Museum · ~2.5–3 h"),
    title: msg("四谷到六本木 · 城市与咖啡馆", "四谷から六本木へ", "Yotsuya to Roppongi"),
    slopeSummary: msg(
      "四谷段步行约 950 米后改乘地铁至乃木坂/六本木，室内参观平缓舒适（美术馆周二闭馆）。",
      "四谷エリア徒歩後、地下鉄で乃木坂・六本木へ。平坦で歩きやすい（美術館は火曜休館）。",
      "~950m Yotsuya walk followed by Tokyo Metro to Nogizaka/Roppongi (museum closed Tuesdays).",
    ),
    visits: [
      bridge(20),
      stairs(25, walk("yotsuya")),
      museum(
        55,
        rail(
          35,
          msg("自四谷三丁目/信浓町乘地铁换乘至乃木坂站（含步行与候车约 30–40 分钟）", "四谷周辺から地下鉄で乃木坂駅へ（徒歩・乗換含め約30〜40分）", "Tokyo Metro to Nogizaka Sta. (~30–40 min incl. transfers)"),
        ),
      ),
    ],
  }),

  buildTrail({
    id: "hida-station-short",
    cityKey: "hida",
    works: ["yourname"],
    transportMode: "walk",
    difficulty: "easy",
    tierLabel: msg("古川短线 · 约 1 小时", "古川ショート・約1時間", "Town Short · ~1 h"),
    title: msg("古川的铁道与书架", "古川の線路と書棚", "Tracks and bookshelves"),
    slopeSummary: msg(
      "车站跨线桥至飞驒市图书馆约 516 米，全程平坦古街，冬季注意积雪防滑。",
      "駅から図書館まで約516mの平坦な町歩き。冬季は積雪・路面凍結に注意。",
      "~516m completely flat stroll between station and library; watch for snow/ice in winter.",
    ),
    visits: [station(25), library(25, walk("hida"))],
  }),

  buildTrail({
    id: "hida-foothills-walk",
    cityKey: "hida",
    works: ["yourname"],
    transportMode: "walk",
    difficulty: "moderate",
    tierLabel: msg("含神社 · 约 2–2.5 小时", "神社込み・約2〜2.5時間", "With Shrine · ~2–2.5 h"),
    title: msg("从车站到山麓神社", "駅から山の麓へ", "Station to foothills"),
    slopeSummary: msg(
      "累计步行约 2 公里，后半段前往气多若宫神社含缓上坡与石阶，建议穿防滑运动鞋。",
      "累計徒歩約2km。後半の気多若宮神社へ向けて緩やかな坂と石段あり。",
      "~2 km total walking with a gentle uphill approach and stone shrine steps at Keta Wakamiya.",
    ),
    visits: [station(25), library(30, walk("hida")), hill(35, walk("hills"))],
  }),
];

/** Preserves old shared URLs after replacing artificial 90/180 min route IDs */
export const LEGACY_TRAIL_ALIASES: Record<string, string> = {
  "tokyo-90": "tokyo-yotsuya-short",
  "tokyo-180": "tokyo-roppongi-halfday",
  "hida-90": "hida-station-short",
  "hida-180": "hida-foothills-walk",
  "uji-90": "uji-riverside-short",
  "uji-180": "uji-keihan-line-halfday",
  "kamakura-90": "kamakura-slumdunk-coastal",
  "kamakura-180": "aobuta-enoshima-halfday",
};

// The wider Shinjuku dossier also covers the station district. Keep this walk at the shrine.
// https://sugajinjya.or.jp/access/
const shrineAccess = {
  accessZh: "从丸之内线四谷三丁目站步行约 7 分钟，或从 JR 四谷站、信浓町站步行约 10 分钟到神社。",
  accessJa: "須賀神社までは丸ノ内線四谷三丁目駅から徒歩約7分、JR四ツ谷駅・信濃町駅から徒歩約10分。",
  accessEn:
    "Allow about 7 minutes on foot from Yotsuya-sanchōme or 10 minutes from JR Yotsuya or Shinanomachi to the shrine.",
  spotsZh: ["男坂的红色扶手", "从坡顶回望四谷街道"],
  spotsJa: ["男坂の赤い手すり", "坂の上から望む四谷の街並み"],
  spotsEn: ["The red handrail on Otokozaka", "Yotsuya rooftops from the top of the stairs"],
};

const stopIndex = new Map(places.map((p) => [p.id, p]));
export const trailById = new Map(cityTrails.map((item) => [item.id, item]));

export function resolveTrail(id: string | undefined): CityTrail | undefined {
  if (!id) return undefined;
  return trailById.get(id) ?? trailById.get(LEGACY_TRAIL_ALIASES[id] ?? "");
}

export const trailForWork = (id: string) =>
  cityTrails.find((t) => t.works.some((w) => w === id));

export function trailStops(
  trail: CityTrail,
  enabledOptionalIds?: ReadonlySet<string>,
) {
  const activeVisits = computeTrailPlan(trail, enabledOptionalIds).visits;
  return activeVisits.map(({ id, name, stay, note }) => ({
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

export function legGoogleTravelMode(leg: Leg | undefined): "walking" | "transit" | "driving" {
  if (!leg) return "walking";
  return leg.mode;
}

export function legLabel(leg: Leg, locale: AtlasLocale): string {
  const distance = leg.meters
    ? walkingDistance(leg.meters) + " · "
    : leg.km
      ? `~${leg.km.toFixed(1)} km · `
      : "";
  const mode =
    leg.mode === "walking"
      ? msg("步行", "徒歩", "Walk")
      : leg.mode === "driving"
        ? msg("自驾", "車", "Drive")
        : msg("电车", "電車", "Rail");
  return distance + mode[locale] + " " + leg.minutes + msg(" 分钟", "分", " min")[locale];
}
