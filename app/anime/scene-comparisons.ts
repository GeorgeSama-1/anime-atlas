import type { AtlasLocale } from "./era-meta";
import type { LocalizedText } from "./city-trails";

export type FramingGuideSpec = {
  /** Normalized 0..100 horizontal horizon line position */
  horizonY: number;
  /** Normalized 0..100 primary subject focal point */
  focal: [number, number];
  /** Short compass / camera direction label */
  facing: LocalizedText;
  /** Key subject highlight tag shown near focal reticle */
  subjectTag: LocalizedText;
};

export type SceneComparison = {
  id: string;
  placeId: string;
  workId: string;
  workTitle: LocalizedText;
  episode: LocalizedText;
  sceneTitle: LocalizedText;
  sceneSummary: LocalizedText;
  cameraSpot: LocalizedText;
  framingCues: { zh: string[]; ja: string[]; en: string[] };
  framingGuide: FramingGuideSpec;
  /** Index inside getPlacePhotos(placeId), defaults to 0 */
  photoIndex?: number;
  /** Authoritative official anime site / tourism guide / Bangumi link */
  referenceUrl: string;
  referenceLabel: LocalizedText;
  confidence: "verified" | "community";
};

const t = (zh: string, ja: string, en: string): LocalizedText => ({ zh, ja, en });

export const SCENE_COMPARISONS: SceneComparison[] = [
  /* -------------------- Sound! Euphonium (Uji) -------------------- */
  {
    id: "sc-keihan-uji",
    placeId: "keihan-uji",
    workId: "euphonium",
    workTitle: t("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
    episode: t("TV 第 1 季 第 1 话 / OP", "TV第1期 第1話・OP", "S1 Ep. 1 & OP"),
    sceneTitle: t("京阪宇治站前圆弧天窗", "京阪宇治駅前の円弧屋根", "Keihan Uji Station Arch Roof"),
    sceneSummary: t(
      "久美子与部员们日常通勤汇合的起点，标志性混凝土弧形屋檐与几何天窗多次作为转场空镜出现。",
      "久美子たちの通学・待ち合わせの起点。コンクリート円弧屋根と天窓が象徴的に描かれる。",
      "Recurring meeting point for Kitauji band members, framed by the concrete arched canopy and circular skylights.",
    ),
    cameraSpot: t(
      "站前广场南侧人行道，退至公交回转道外侧仰拍正立面",
      "駅前広場南側の歩道から駅舎正面をやや見上げる位置",
      "South side of the station forecourt walkway, looking slightly up at the curved facade",
    ),
    framingCues: {
      zh: ["上方保留圆弧屋檐与圆形天窗开口", "画面左侧纳入站名牌与改札入口方向"],
      ja: ["上部に円弧の屋根と丸い天窓を収める", "左手に駅名表示と入口の導線を入れる"],
      en: ["Frame the curved roof overhang and circular skylights at top", "Include the station sign and entrance concourse on the left"],
    },
    framingGuide: {
      horizonY: 64,
      focal: [50, 42],
      facing: t("朝北偏东", "北東向き", "Facing NE"),
      subjectTag: t("弧形屋檐", "円弧屋根", "Arch roof"),
    },
    referenceUrl: "https://www.keihan.co.jp/euphonium/",
    referenceLabel: t("京阪电车公式联动指南", "京阪電車公式特設", "Keihan Official Guide"),
    confidence: "verified",
  },
  {
    id: "sc-uji-bridge",
    placeId: "uji-bridge",
    workId: "euphonium",
    workTitle: t("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
    episode: t("TV 第 1 季 第 12 话《我的上低音号》", "TV第1期 第12話「わたしのユーフォニアム」", "S1 Ep. 12 \"My Euphonium\""),
    sceneTitle: t("奔跑过宇治桥的名场面", "宇治橋を駆け抜ける名場面", "Running Across Uji Bridge"),
    sceneSummary: t(
      "久美子在黄昏宇治桥人行道上边奔跑边喊出「想变得更厉害！」的系列代表性情感爆发场景。",
      "夕暮れの宇治橋歩道を久美子が「うまくなりたい！」と叫びながら駆け抜ける屈指の名シーン。",
      "Kumiko sprinting across the Uji Bridge walkway at dusk shouting \"I want to get better!\"",
    ),
    cameraSpot: t(
      "宇治桥南侧（上游侧）人行道靠近「三之间」凸出观景台，面向宇治川上游山谷",
      "宇治橋の上流側歩道「三の間」付近から上流の山並み方向",
      "Upstream (south) pedestrian walkway near the San-no-Ma balcony, facing the river valley",
    ),
    framingCues: {
      zh: ["以桧木色桥栏与拟宝珠作为前景引导线", "背景居中收纳宇治川上游水面与山脊"],
      ja: ["擬宝珠付きの木製高欄を前景のパースラインに", "奥に宇治川の水面と山並みを広く収める"],
      en: ["Use the cypress railing & giboshi posts as leading lines", "Keep the upstream Uji River and mountain ridge centered"],
    },
    framingGuide: {
      horizonY: 48,
      focal: [44, 52],
      facing: t("朝东南（上游）", "南東（上流）向き", "Facing SE upstream"),
      subjectTag: t("桥栏与川面", "高欄と宇治川", "Bridge & river"),
    },
    referenceUrl: "https://anime-eupho.com/",
    referenceLabel: t("《上低音号》官网", "アニメ公式サイト", "Official Anime Site"),
    confidence: "verified",
  },
  {
    id: "sc-kumiko-bench",
    placeId: "kumiko-bench",
    workId: "euphonium",
    workTitle: t("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
    episode: t("TV 第 1 季 第 4 / 12 话等多次登场", "TV第1期 第4話・第12話ほか", "S1 Ep. 4, 12 & recurring"),
    sceneTitle: t("久美子河畔长椅", "宇治川畔の久美子ベンチ", "Kumiko's Riverside Bench"),
    sceneSummary: t(
      "放学后久美子独自坐着沉思、与秀一或丽奈倾诉心事的河畔木质长椅，正对喜撰桥与塔之岛。",
      "放課後に久美子が腰掛けて思いにふけり、秀一や麗奈と語り合う宇治川沿いのベンチ。",
      "The riverside wooden bench where Kumiko unwinds after practice and talks with Shuichi and Reina.",
    ),
    cameraSpot: t(
      "井川用水机房前的河畔步道，侧后方 45° 将木椅与对面喜撰桥同框",
      "井川用水機場前の川沿い歩道、ベンチの斜め後ろから喜撰橋方向",
      "Riverside promenade beside Igawa Pumping Station, angled 45° behind the bench toward Kisen Bridge",
    ),
    framingCues: {
      zh: ["木质无靠背长椅置于画面中下方", "远景留出河面与对面朱红色喜撰桥拱"],
      ja: ["木製ベンチを画面下〜中段に配置", "奥の川面と対岸の喜撰橋を背景に入れる"],
      en: ["Anchor the wooden bench in the lower foreground", "Frame the Uji River and Kisen Bridge across the water"],
    },
    framingGuide: {
      horizonY: 50,
      focal: [52, 62],
      facing: t("朝东偏南", "東南東向き", "Facing ESE"),
      subjectTag: t("河畔长椅", "ベンチ位置", "Bench spot"),
    },
    referenceUrl: "https://www.keihan.co.jp/euphonium/",
    referenceLabel: t("京阪公式巡礼地图", "京阪公式巡礼マップ", "Keihan Official Map"),
    confidence: "verified",
  },
  {
    id: "sc-asagiri",
    placeId: "asagiri",
    workId: "euphonium",
    workTitle: t("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
    episode: t("TV 第 1 季 第 8 话等", "TV第1期 第8話ほか", "S1 Ep. 8 & recurring"),
    sceneTitle: t("朱红朝雾桥与橘岛", "朱色の朝霧橋", "Vermilion Asagiri Bridge"),
    sceneSummary: t(
      "连接橘岛与宇治川东岸的朱红拱桥，县祭之夜与多次回程戏份均从桥头与东岸视角取景。",
      "橘島と東岸を結ぶ朱色の橋。縣祭りの夜や下校時の会話シーンで繰り返し登場する。",
      "Vermilion footbridge linking Tachibana Island and the east bank, seen during the Agata Festival night and walks home.",
    ),
    cameraSpot: t(
      "橘岛东端或东岸石阶处低机位横拍，带入桥身倒影与宇治神社方向绿荫",
      "橘島東端または東岸の川沿いから橋桁と水面反射を横構図で捉える",
      "East tip of Tachibana Island or east-bank steps, shooting horizontally to catch bridge reflections",
    ),
    framingCues: {
      zh: ["朱红色桥拱横贯画面中段", "保留下方水面倒影与后方群山天际线"],
      ja: ["朱色のアーチを中段に水平配置", "下部の水面反射と背後の山並みを残す"],
      en: ["Span the vermilion bridge arch across mid-frame", "Include water reflections below and green hills behind"],
    },
    framingGuide: {
      horizonY: 54,
      focal: [50, 50],
      facing: t("朝东", "東向き", "Facing East"),
      subjectTag: t("朱红桥身", "朱色の橋", "Bridge arch"),
    },
    referenceUrl: "https://anime-eupho.com/",
    referenceLabel: t("《上低音号》官网", "アニメ公式サイト", "Official Anime Site"),
    confidence: "verified",
  },
  {
    id: "sc-daikichi",
    placeId: "daikichi",
    workId: "euphonium",
    workTitle: t("吹响！上低音号", "響け！ユーフォニアム", "Sound! Euphonium"),
    episode: t("TV 第 1 季 第 8 话《祭典三角》", "TV第1期 第8話「おまつりトライアングル」", "S1 Ep. 8 \"Festival Triangle\""),
    sceneTitle: t("大吉山展望凉亭合奏", "大吉山展望台の合奏", "Daikichiyama Overlook Duet"),
    sceneSummary: t(
      "县祭之夜，久美子与丽奈背着乐器登上佛德山（大吉山）木造展望凉亭，俯瞰灯火点点的宇治川合奏《爱之所在》。",
      "縣祭りの夜、久美子と麗奈が楽器を背負って登り、宇治の夜景を見下ろしながら『愛を見つけた場所』を合奏した展望台。",
      "On festival night, Kumiko and Reina hike up to the wooden pavilion overlooking Uji's glowing river valley to play their duet.",
    ),
    cameraSpot: t(
      "木造展望台正西侧栏杆旁，越过树梢俯瞰宇治川、朝雾桥与平等院方向",
      "木造展望台の西側柵付近から木立の向こうに宇治川と市街地を見下ろす",
      "West railing of the wooden pavilion looking down over Uji River, Asagiri Bridge, and Byodoin",
    ),
    framingCues: {
      zh: ["以两侧树干与木质护栏做自然画框", "中景对准宇治川弯道与平等院屋脊"],
      ja: ["両脇の木立と木柵をフレームに活かす", "中景に宇治川と平等院方面の街並みを収める"],
      en: ["Frame through the trees and timber railing", "Center the Uji River bend and town rooftops below"],
    },
    framingGuide: {
      horizonY: 40,
      focal: [50, 48],
      facing: t("朝西俯瞰宇治市", "西向き・宇治市街俯瞰", "Facing West over Uji"),
      subjectTag: t("宇治川全景", "宇治市街俯瞰", "Uji valley view"),
    },
    referenceUrl: "https://anime-eupho.com/",
    referenceLabel: t("《上低音号》官网", "アニメ公式サイト", "Official Anime Site"),
    confidence: "verified",
  },

  /* -------------------- Rascal Does Not Dream & Slam Dunk (Shonan) -------------------- */
  {
    id: "sc-shichirigahama",
    placeId: "shichirigahama-coast",
    workId: "bgm-240038",
    workTitle: t("青春猪头少年", "青春ブタ野郎", "Rascal Does Not Dream"),
    episode: t("TV OP / 第 1 话 / 剧场版《怀梦美少女》", "TV OP・第1話・劇場版『ゆめみる少女』", "TV OP, Ep. 1 & Dreaming Girl"),
    sceneTitle: t("七里滨防波堤远眺江之岛", "七里ヶ浜海岸から望む江の島", "Shichirigahama Looking Toward Enoshima"),
    sceneSummary: t(
      "咲太、麻衣与翔子屡次驻足的海滩与防波堤视角，西望江之岛与相模湾浪花，也是主视觉核心构图。",
      "咲太・麻衣・翔子らが何度も訪れる海岸。防波堤越しに江の島と相模湾を望むキービジュアルの構図。",
      "Key-visual shoreline where Sakuta, Mai, and Shoko repeatedly meet, looking west toward Enoshima across Sagami Bay.",
    ),
    cameraSpot: t(
      "江之电七里滨站南下过国道 134 号后的海岸人行道/防波堤上，朝西偏南方向取景",
      "七里ヶ浜駅から国道134号を渡った海側歩道・防波堤上から西南西（江の島方向）",
      "Seaside walkway/seawall across Route 134 south of Shichirigahama Sta., facing WSW toward Enoshima",
    ),
    framingCues: {
      zh: ["海平线保持在画面下三分之一处", "江之岛轮廓置于画面右侧偏中，前景带入海岸防波堤"],
      ja: ["水平線を下3分の1に抑え空を広く取る", "江の島のシルエットを右寄り中景に配置"],
      en: ["Place the horizon along the lower third for wide sky", "Position Enoshima's silhouette slightly right of center"],
    },
    framingGuide: {
      horizonY: 62,
      focal: [64, 58],
      facing: t("朝西偏南（江之岛方向）", "西南西・江の島方向", "Facing WSW to Enoshima"),
      subjectTag: t("江之岛远景", "江の島シルエット", "Enoshima horizon"),
    },
    referenceUrl: "https://ao-buta.com/",
    referenceLabel: t("《青春猪头少年》官网", "アニメ公式サイト", "Official Anime Site"),
    confidence: "verified",
  },
  {
    id: "sc-enoden-enoshima",
    placeId: "enoden-enoshima-station",
    workId: "bgm-240038",
    workTitle: t("青春猪头少年 / 孤独摇滚！", "青春ブタ野郎 / ぼっち・ざ・ろっく！", "Rascal Does Not Dream / Bocchi the Rock!"),
    episode: t("《青猪》藤泽官方地图 / 《孤独摇滚！》第 9 话", "『青ブタ』公式マップ・『ぼざろ』第9話", "Aobuta & Bocchi Ep. 9"),
    sceneTitle: t("江之电江之岛站与小麻雀护栏", "江ノ電江ノ島駅と小鳥の車止め", "Enoden Enoshima Station & Bird Bollards"),
    sceneSummary: t(
      "江之岛巡礼必经的木格站舍与站前穿手织毛衣的小麻雀金属护栏，同时在《青春猪头少年》与《孤独摇滚！》第 9 话还原。",
      "江の島巡礼の玄関口。改札前の手編み服を着た小鳥の車止めは『青ブタ』『ぼざろ』双方で描かれた定番カット。",
      "Gateway to Enoshima featuring the iconic sweater-wearing metal bird bollards outside the ticket gate.",
    ),
    cameraSpot: t(
      "江之电江之岛站出站广场东南侧，斜拍站舍屋檐与护栏（避开改札口通行人群）",
      "改札を出て右斜め前の広場端から、駅舎と小鳥の車止めを斜めに収める",
      "Edge of the station forecourt just off the ticket gate flow, angling across the bollards and station facade",
    ),
    framingCues: {
      zh: ["前景低角度突出小麻雀护栏", "背景完整保留江之岛站招牌与屋檐"],
      ja: ["手前の小鳥の車止めを低めアングルで強調", "奥に江ノ島駅の駅舎看板を収める"],
      en: ["Shoot low to highlight the bird bollards in foreground", "Keep the station signboard and roof intact behind"],
    },
    framingGuide: {
      horizonY: 58,
      focal: [48, 54],
      facing: t("朝北偏西面向站舍", "北西・駅舎向き", "Facing NW at station"),
      subjectTag: t("站舍与护栏", "駅舎と車止め", "Station & bollards"),
    },
    referenceUrl: "https://www.fujisawa-kanko.jp/",
    referenceLabel: t("藤泽市观光公式", "藤沢市観光公式", "Fujisawa Tourism"),
    confidence: "verified",
  },
  {
    id: "sc-benten-bridge",
    placeId: "enoshima-benten-bridge",
    workId: "bgm-240038",
    workTitle: t("青春猪头少年", "青春ブタ野郎", "Rascal Does Not Dream"),
    episode: t("TV 第 5–6 话（古贺朋绘篇）", "TV第5・6話（古賀朋絵編）", "TV Ep. 5–6 (Tomoe Arc)"),
    sceneTitle: t("江之岛弁天桥跨海步道", "江の島弁天橋", "Enoshima Benten Pedestrian Bridge"),
    sceneSummary: t(
      "咲太与朋绘前往江之岛约会与坦露心声必经的跨海步行桥，视野直指岛上绿丘与海蜡烛展望灯塔。",
      "咲太と朋絵が江の島へ向かう場面で印象的に描かれる歩行者用連絡橋。正面に島の丘とシーキャンドルを望む。",
      "The pedestrian bridge walked by Sakuta and Tomoe toward Enoshima's green ridge and Sea Candle lighthouse.",
    ),
    cameraSpot: t(
      "弁天桥中段偏西侧人行道，正对江之岛山丘与海蜡烛展望灯塔",
      "弁天橋の中ほど西寄りの歩道から、江の島の丘と展望灯台を正面に望む",
      "Mid-span of Benten Bridge on the west walkway, facing straight toward Enoshima's hill and Sea Candle",
    ),
    framingCues: {
      zh: ["桥面灯柱形成纵深透视线", "江之岛高处的海蜡烛灯塔位于画面中上方"],
      ja: ["橋の街灯で奥行きのある遠近感を作る", "島頂のシーキャンドルを中央やや上に配置"],
      en: ["Align bridge lamps for depth perspective", "Position the Sea Candle tower just above center on the island"],
    },
    framingGuide: {
      horizonY: 56,
      focal: [52, 46],
      facing: t("朝南面向江之岛", "南向き・江の島正面", "Facing South to island"),
      subjectTag: t("江之岛展望灯塔", "江の島・灯台", "Island & tower"),
    },
    referenceUrl: "https://ao-buta.com/",
    referenceLabel: t("《青春猪头少年》官网", "アニメ公式サイト", "Official Anime Site"),
    confidence: "verified",
  },
  {
    id: "sc-kamakura-crossing",
    placeId: "kamakura-kokomae-crossing",
    workId: "toei-movie_slumdunk",
    workTitle: t("灌篮高手", "スラムダンク", "Slam Dunk"),
    episode: t("TV 片头曲《好想大声说喜欢你》", "TVアニメOP「君が好きだと叫びたい」", "TV OP \"Kimi ga Suki da to Sakebitai\""),
    sceneTitle: t("镰仓高校前 1 号平交道与江之电", "鎌倉高校前1号踏切と江ノ電", "Enoden Passing Kamakurakōkōmae Crossing"),
    sceneSummary: t(
      "樱木花道在平交道前等候绿黄涂装江之电驶过、身后闪耀相模湾海面的动画史经典片头定格。",
      "桜木花道が踏切越しに江ノ電と相模湾を望む、日本アニメ史に残る伝説のオープニングカット。",
      "The legendary opening frame of Sakuragi waiting by Crossing No. 1 as the Enoden passes against Sagami Bay.",
    ),
    cameraSpot: t(
      "仅限站立于日坂北侧人行道指定等候区（严禁进入车行道中央或越过警戒线）",
      "必ず北側歩道の指定エリア内から撮影（車道中央への立ち入り・踏切内滞留は厳禁）",
      "Strictly from the designated north sidewalk area—never step into the roadway or onto tracks",
    ),
    framingCues: {
      zh: ["黄黑栏杆与红灯警报柱居左，海面与江之电车厢横贯中景", "列车约每 12–14 分钟一班，注意前后车流安全"],
      ja: ["左側に遮断機・警報機、中景に江ノ電と海を収める", "電車は約12〜14分間隔、必ず歩道内から待機"],
      en: ["Keep crossing gate & flasher left, train & sea across mid-frame", "Trains pass roughly every 12–14 min; remain strictly on sidewalk"],
    },
    framingGuide: {
      horizonY: 54,
      focal: [46, 52],
      facing: t("朝南面朝相模湾", "南向き・相模湾方向", "Facing South to sea"),
      subjectTag: t("平交道与电车", "踏切と江ノ電", "Crossing & Enoden"),
    },
    referenceUrl: "https://www.city.kamakura.kanagawa.jp/",
    referenceLabel: t("镰仓市巡礼礼仪公告", "鎌倉市マナー案内", "Kamakura City Etiquette"),
    confidence: "verified",
  },

  /* -------------------- Your Name. (Tokyo & Hida) -------------------- */
  {
    id: "sc-shinanomachi",
    placeId: "shinanomachi-pedestrian-bridge",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）中段电话场景", "劇場版（2016）中盤・電話シーン", "Film (2016) Phone Call Scene"),
    sceneTitle: t("信浓町站前天桥夕阳", "信濃町駅前歩道橋の夕景", "Shinanomachi Footbridge at Dusk"),
    sceneSummary: t(
      "泷与奥寺前辈约会结束后站在信浓町站前天桥拨打三叶电话、眺望西侧代代木尖顶大楼的暮色经典镜头。",
      "奥寺先輩とのデート後、瀧が三葉へ電話をかけながら西側のドコモタワーを望む夕暮れの歩道橋。",
      "Where Taki tries calling Mitsuha after his date, looking west toward the NTT Docomo Yoyogi spire at dusk.",
    ),
    cameraSpot: t(
      "JR 信浓町站南出站即达的跨街天桥西侧栏杆处，朝西望向新宿方向天际线",
      "JR信濃町駅南側の歩道橋西側手すり付近から新宿・代々木方面を望む",
      "West railing of the pedestrian overpass just south of JR Shinanomachi Sta., facing west toward Shinjuku",
    ),
    framingCues: {
      zh: ["右侧前景带入天桥浅色扶手栏杆", "远方天际线中央偏左对准代代木尖顶大楼"],
      ja: ["歩道橋の手すりを手前に添える", "遠景にNTTドコモ代々木ビルの尖塔を収める"],
      en: ["Include the footbridge handrail along the foreground", "Align the distant Docomo Yoyogi spire against the western sky"],
    },
    framingGuide: {
      horizonY: 50,
      focal: [48, 42],
      facing: t("朝西（新宿方向）", "西向き・新宿方面", "Facing West to Shinjuku"),
      subjectTag: t("远景尖塔大楼", "代々木尖塔", "Yoyogi spire"),
    },
    referenceUrl: "http://www.kiminona.com/",
    referenceLabel: t("《你的名字。》官网", "映画公式サイト", "Official Film Site"),
    confidence: "verified",
  },
  {
    id: "sc-suga-shrine",
    placeId: "shinjuku",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）终幕重逢 / 主视觉海报", "劇場版（2016）ラストシーン・キービジュアル", "Film (2016) Finale & Key Visual"),
    sceneTitle: t("四谷须贺神社男坂阶梯", "四谷・須賀神社の男坂", "Suga Shrine Otokozaka Staircase"),
    sceneSummary: t(
      "成年后的泷与三叶擦肩回头问出「你的名字是？」的终幕阶梯，同时也是电影最具代表性的主视觉构图。",
      "大人になった瀧と三葉がすれ違い振り返るラストシーンおよびメインビジュアルの象徴的な階段。",
      "The staircase where adult Taki and Mitsuha pass each other and turn back in the finale and main key visual.",
    ),
    cameraSpot: t(
      "须贺神社南侧「男坂」石阶顶端回望下方街道（清晨人最少；紧邻民宅请保持安静）",
      "須賀神社南側「男坂」の最上段から四谷の街並みを見下ろす（早朝が静かでおすすめ）",
      "Top landing of Suga Shrine's Otokozaka stairs looking down over Yotsuya (quietest early morning; residential area)",
    ),
    framingCues: {
      zh: ["朱红色中央扶手沿阶梯向下汇聚", "背景收进错落住宅屋顶与高远晴空"],
      ja: ["朱色の手すりを斜めに下ろす構図", "奥の住宅街と広い青空のバランスを取る"],
      en: ["Lead the eye downward along the vermilion central handrail", "Balance Yotsuya rooftops below with open sky above"],
    },
    framingGuide: {
      horizonY: 42,
      focal: [50, 56],
      facing: t("朝西俯拍阶梯", "西向き・階段見下ろし", "Facing West down stairs"),
      subjectTag: t("朱红扶手阶梯", "男坂の赤い手すり", "Red handrail"),
    },
    referenceUrl: "http://www.kiminona.com/",
    referenceLabel: t("《你的名字。》官网", "映画公式サイト", "Official Film Site"),
    confidence: "verified",
  },
  {
    id: "sc-nact",
    placeId: "national-art-center-rond",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）约会篇", "劇場版（2016）デートシーン", "Film (2016) Date Sequence"),
    sceneTitle: t("国立新美术馆中庭圆锥咖啡厅", "国立新美術館 サロン・ド・テ ロンド", "Salon de Thé Rond Atrium Café"),
    sceneSummary: t(
      "泷与奥寺前辈逛完摄影展后共进午餐的倒圆锥混凝土台面咖啡厅，玻璃幕墙光影质感与片中几乎一致。",
      "瀧と奥寺先輩がランチを共にする逆円錐の上の円形カフェ。ガラスカーテンの自然光が作中そのままに広がる。",
      "The café perched atop a giant inverted concrete cone where Taki and Okudera have lunch after viewing the photo exhibition.",
    ),
    cameraSpot: t(
      "美术馆 1 楼中庭或 2–3 楼挑空走廊，可远拍倒圆锥咖啡厅全景（馆内请勿使用闪光灯与三脚架）",
      "1階アトリウムまたは2〜3階吹き抜け通路から円形カフェを望む（三脚・フラッシュ不可）",
      "1F atrium or 2F–3F overlooking walkway framing the inverted cone café (no flash or tripods)",
    ),
    framingCues: {
      zh: ["将巨大倒圆锥体与顶部圆盘咖啡区置于画面中央", "右侧留出波浪形玻璃幕墙自然光线"],
      ja: ["巨大な逆円錐と2階カフェを中央に配置", "波打つガラスカーテンウォールの採光を取り込む"],
      en: ["Center the inverted concrete cone and circular café deck", "Capture the curved glass curtain wall light on the side"],
    },
    framingGuide: {
      horizonY: 56,
      focal: [50, 50],
      facing: t("中庭内侧", "アトリウム内向き", "Inside atrium"),
      subjectTag: t("倒圆锥咖啡厅", "円形カフェ", "Circular café"),
    },
    referenceUrl: "https://www.nact.jp/",
    referenceLabel: t("国立新美术馆官网", "国立新美術館公式", "NACT Official Site"),
    confidence: "verified",
  },
  {
    id: "sc-hida-station",
    placeId: "hida-furukawa-station",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）寻访糸守篇", "劇場版（2016）糸守探索パート", "Film (2016) Search for Itomori"),
    sceneTitle: t("飞驒古川站跨线天桥俯瞰铁道", "飛騨古川駅・跨線橋から望む線路", "Hida-Furukawa Overpass Over the Tracks"),
    sceneSummary: t(
      "泷一行人乘高山本线抵达飞驒古川时，跨线天桥俯拍停靠列车与群山环绕铁轨的标志性画面。",
      "瀧たちが飛騨古川駅に降り立つ際に登場する、跨線橋の窓から線路と特急列車・山並みを見下ろすカット。",
      "The iconic view through the station overpass window framing the Takayama Line tracks and mountain backdrop.",
    ),
    cameraSpot: t(
      "飞驒古川站东西自由通道（跨线桥）北侧玻璃窗前（靠边拍摄，不阻碍通行）",
      "東西自由通路（跨線橋）の北側窓付近（通行の妨げにならない位置から）",
      "North-facing window of the station's east-west public footbridge (step aside for commuters)",
    ),
    framingCues: {
      zh: ["透过桥窗取景，令数条铁轨向远方山脚汇聚", "若想拍到列车进站同框，可提前查高山本线时刻"],
      ja: ["窓枠越しに複数本の線路が奥へ伸びる構図", "列車同撮は高山本線の到着時刻を事前確認"],
      en: ["Shoot through the overpass glass with tracks converging toward the hills", "Check Takayama Line arrival times to catch a train in frame"],
    },
    framingGuide: {
      horizonY: 38,
      focal: [52, 54],
      facing: t("朝西北沿铁轨方向", "北西・線路沿い", "Facing NW along tracks"),
      subjectTag: t("铁轨与站台", "線路とホーム", "Tracks & platform"),
    },
    referenceUrl: "https://www.hida-kankou.jp/",
    referenceLabel: t("飞驒市观光协会", "飛騨市公式観光", "Hida Tourism"),
    confidence: "verified",
  },
  {
    id: "sc-hida-library",
    placeId: "hida-city-library",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）查阅陨石资料篇", "劇場版（2016）図書館調査シーン", "Film (2016) Library Research Scene"),
    sceneTitle: t("飞驒市图书馆乡土资料区", "飛騨市図書館の書架と閲覧席", "Hida City Library Reading Room"),
    sceneSummary: t(
      "泷、奥寺与司在此翻查三年前彗星陨落名册并确认糸守真相，高挑木梁与阅读长桌在片中如实重现。",
      "瀧たちが3年前の隕石災害記録を調べる図書館。特徴的な木の梁と閲覧席が作中そのままに現存する。",
      "Where Taki, Okudera, and Tsukasa uncover the comet disaster records beneath the library's distinctive wooden beams.",
    ),
    cameraSpot: t(
      "一楼大厅入口侧或阅览区过道（馆内拍摄务必先在服务台领取摄影许可挂牌，严禁拍到其他读者）",
      "1階入口付近の通路（館内撮影は必ず受付で許可証を借り、他利用者が写らないよう配慮）",
      "1F reading room aisle (always obtain a photo permit badge at reception first; never photograph patrons)",
    ),
    framingCues: {
      zh: ["保留屋顶斜向木结构梁柱与柔和采光", "外观亦可从正门前广场拍摄标志性玻璃立面"],
      ja: ["天井の木の梁と柔らかな自然光を活かす", "外観は正面広場からガラスファサードを撮影可能"],
      en: ["Highlight the timber ceiling beams and soft reading-room light", "Exterior plaza also offers a clean match of the facade"],
    },
    framingGuide: {
      horizonY: 50,
      focal: [50, 48],
      facing: t("一楼阅览大厅", "1階閲覧室方向", "1F reading room"),
      subjectTag: t("木梁书架大厅", "木造梁と書架", "Timber hall"),
    },
    referenceUrl: "https://hida-lib.jp/",
    referenceLabel: t("飞驒市图书馆官网", "飛騨市図書館公式", "Hida Library Official"),
    confidence: "verified",
  },
  {
    id: "sc-hida-keta",
    placeId: "hida-keta-wakamiya",
    workId: "yourname",
    workTitle: t("你的名字。", "君の名は。", "Your Name."),
    episode: t("剧场版（2016）问路场景", "劇場版（2016）聞き込みシーン", "Film (2016) Asking Locals Scene"),
    sceneTitle: t("气多若宫神社林荫石阶", "気多若宮神社の参道石段", "Keta Wakamiya Shrine Steps"),
    sceneSummary: t(
      "泷手持速写本向当地人打听糸守线索的古朴神社参道与鸟居，树影婆娑，石阶尽头可俯瞰古川屋脊。",
      "瀧がスケッチを手に糸守の手がかりを尋ねる神社の参道と鳥居。石段の上からは古川の町並みが見える。",
      "The wooded shrine torii and stone staircase where Taki asks townspeople about Itomori using his sketches.",
    ),
    cameraSpot: t(
      "神社正面参道鸟居下仰拍石阶，或登阶后转身回望飞驒古川镇屋顶",
      "正面鳥居の下から石段を見上げる位置、または石段中腹から町並みを振り返る位置",
      "Base of the front torii looking up the stone steps, or halfway up looking back over Furukawa",
    ),
    framingCues: {
      zh: ["以石灯笼与杉木树干夹出纵深参道", "回望镜头注意对准远处古川盆地群山"],
      ja: ["石灯籠と杉木立で参道の奥行きを強調", "振り返りカットは遠景の山並みと屋根を収める"],
      en: ["Frame the stone lanterns and cedars along the stairway", "Turn around on the steps for the town-and-mountain view"],
    },
    framingGuide: {
      horizonY: 56,
      focal: [50, 45],
      facing: t("沿参道朝东北", "参道沿い・北東向き", "Facing NE up steps"),
      subjectTag: t("鸟居与石阶", "鳥居と石段", "Torii & steps"),
    },
    referenceUrl: "https://www.hida-kankou.jp/",
    referenceLabel: t("飞驒市观光协会", "飛騨市公式観光", "Hida Tourism"),
    confidence: "verified",
  },
];

const comparisonsByPlace = new Map<string, SceneComparison[]>();
for (const sc of SCENE_COMPARISONS) {
  const list = comparisonsByPlace.get(sc.placeId) ?? [];
  list.push(sc);
  comparisonsByPlace.set(sc.placeId, list);
}

export function getSceneComparisons(placeId: string): SceneComparison[] {
  return comparisonsByPlace.get(placeId) ?? [];
}

export function hasSceneComparison(placeId: string): boolean {
  return comparisonsByPlace.has(placeId);
}

export function pickSceneText(text: LocalizedText, locale: AtlasLocale): string {
  return text[locale];
}
