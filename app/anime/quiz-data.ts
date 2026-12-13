import type { AtlasLocale } from "./era-meta";

export type QuizQuestion = {
  id: string;
  year: number;
  workZh: string;
  workJa: string;
  workEn: string;
  targetZh: string;
  targetJa: string;
  targetEn: string;
  clueZh: string;
  clueJa: string;
  clueEn: string;
  coords: [number, number];
  factZh: string;
  factJa: string;
  factEn: string;
};

export const ANIME_QUIZ_DECK: QuizQuestion[] = [
  {
    id: "q-hakone",
    year: 1995,
    workZh: "新世纪福音战士",
    workJa: "新世紀エヴァンゲリオン",
    workEn: "Neon Genesis Evangelion",
    targetZh: "箱根（第 3 新东京市）",
    targetJa: "箱根（第3新東京市）",
    targetEn: "Hakone (Tokyo-3)",
    clueZh: "神奈川县西部山间温泉湖泊区，在 1995 年科幻名作中化身抵御使徒的要塞都市。",
    clueJa: "神奈川県西部のカルデラ温泉地。1995年のSF名作で使徒を迎撃する要塞都市のモデルとなった。",
    clueEn: "A mountain hot-spring caldera west of Kanagawa that became fortress city Tokyo-3.",
    coords: [139.025, 35.232],
    factZh: "芦之湖畔与仙石原即为第 3 新东京市现实原型。",
    factJa: "芦ノ湖と仙石原が第3新東京市の実在モデル地。",
    factEn: "Lake Ashi and Sengokuhara in Hakone form the real geography of Tokyo-3.",
  },
  {
    id: "q-uji",
    year: 2015,
    workZh: "吹响！上低音号",
    workJa: "響け！ユーフォニアム",
    workEn: "Sound! Euphonium",
    targetZh: "宇治（京都府）",
    targetJa: "宇治市（京都府）",
    targetEn: "Uji, Kyoto",
    clueZh: "以抹茶与平等院闻名的京阪河畔古城，亦是京都动画本社所在地与北宇治吹奏乐部舞台。",
    clueJa: "抹茶と平等院で知られる京都南部の川辺の古都。京アニ本社と北宇治高校吹奏楽部の舞台。",
    clueEn: "Riverside tea town south of Kyoto, home to Kyoto Animation and Kitauji High's concert band.",
    coords: [135.806, 34.893],
    factZh: "宇治桥、久美子长椅与大吉山皆位于宇治川两岸。",
    factJa: "宇治橋・久美子ベンチ・大吉山が宇治川沿いに並ぶ。",
    factEn: "Uji Bridge, Kumiko's bench, and Daikichiyama line the Uji River.",
  },
  {
    id: "q-hida",
    year: 2016,
    workZh: "你的名字。",
    workJa: "君の名は。",
    workEn: "Your Name.",
    targetZh: "飞驒古川（岐阜县）",
    targetJa: "飛騨古川（岐阜県）",
    targetEn: "Hida-Furukawa, Gifu",
    clueZh: "中部山区白壁土藏小镇，泷乘坐高山本线寻找三叶时抵达的标志性车站与图书馆所在。",
    clueJa: "岐阜北部の白壁土蔵の町。瀧が三葉を探し高山本線で辿り着く駅跨線橋と図書館がある。",
    clueEn: "A mountain town in Gifu whose railway overpass and library anchored Taki's search for Mitsuha.",
    coords: [137.189, 36.237],
    factZh: "飞驒古川站天桥与市图书馆皆在《你的名字。》中高度还原。",
    factJa: "飛騨古川駅の跨線橋と市図書館が作中で克明に描かれた。",
    factEn: "Hida-Furukawa Station's footbridge and city library appear faithfully in Your Name.",
  },
  {
    id: "q-kamakura",
    year: 1993,
    workZh: "灌篮高手",
    workJa: "SLAM DUNK",
    workEn: "Slam Dunk",
    targetZh: "镰仓 · 湘南海岸",
    targetJa: "鎌倉・湘南海岸",
    targetEn: "Kamakura & Shonan",
    clueZh: "相模湾畔的临海古都与江之电平交道，定格了樱木花道在碧海晴空下挥手的经典片头。",
    clueJa: "相模湾を望む古都と江ノ電の踏切。桜木花道が青い海を背に立つ伝説的OPカットの舞台。",
    clueEn: "Sagami Bay seaside town whose Enoden railway crossing immortalized Slam Dunk's opening.",
    coords: [139.5, 35.307],
    factZh: "镰仓高校前站平交道是亚洲最具知名度的动漫巡礼地标之一。",
    factJa: "鎌倉高校前駅の踏切はアジア屈指のアニメ聖地。",
    factEn: "Kamakura-Koko-Mae crossing is one of Asia's most famous anime landmarks.",
  },
  {
    id: "q-yakushima",
    year: 1997,
    workZh: "幽灵公主",
    workJa: "もののけ姫",
    workEn: "Princess Mononoke",
    targetZh: "屋久岛（鹿儿岛县）",
    targetJa: "屋久島（鹿児島県）",
    targetEn: "Yakushima, Kagoshima",
    clueZh: "九州以南的暴雨森林离岛，千年屋久杉与青苔溪谷直接启发了麒麟兽栖息的太古森林。",
    clueJa: "九州南方の深い森に覆われた離島。樹齢千年の屋久杉と苔むす渓谷がシシ神の森の着想源。",
    clueEn: "A rain-drenched forested island south of Kyushu that inspired the Forest Spirit's cedar woods.",
    coords: [130.557, 30.358],
    factZh: "宫崎骏曾多次赴白谷云水峡采风绘制《幽灵公主》美术背景。",
    factJa: "宮崎駿が白谷雲水峡へ何度も取材に訪れ背景美術を描き上げた。",
    factEn: "Miyazaki sketched Shiratani Unsuikyo gorge on location for Princess Mononoke.",
  },
  {
    id: "q-akiba",
    year: 2011,
    workZh: "命运石之门",
    workJa: "STEINS;GATE",
    workEn: "Steins;Gate",
    targetZh: "秋叶原（东京都）",
    targetJa: "秋葉原（東京都）",
    targetEn: "Akihabara, Tokyo",
    clueZh: "东京电器街与无线电会馆所在，冈部伦太郎在此成立“未来道具研究所”并改写世界线。",
    clueJa: "東京の電気街とラジオ会館。岡部倫太郎が未来ガジェット研究所を構え世界線を駆け巡る。",
    clueEn: "Tokyo's electric town and Radio Kaikan where Okabe built the Future Gadget Lab.",
    coords: [139.773, 35.698],
    factZh: "秋叶原无线电会馆天台与中央通贯穿《命运石之门》全篇。",
    factJa: "ラジオ会館と中央通りが『シュタインズ・ゲート』全編を貫く。",
    factEn: "Radio Kaikan and Chuo-dori form the iconic time-travel hub of Steins;Gate.",
  },
  {
    id: "q-sendai",
    year: 2014,
    workZh: "排球少年!!",
    workJa: "ハイキュー!!",
    workEn: "Haikyu!!",
    targetZh: "仙台（宫城县）",
    targetJa: "仙台市（宮城県）",
    targetEn: "Sendai, Miyagi",
    clueZh: "日本东北第一大城“杜之都”，既是乌野高中征战宫城县预选赛的体育馆所在，也启发了杜王町。",
    clueJa: "東北最大の杜の都。烏野高校が激闘を繰り広げる体育館があり、『ジョジョ』杜王町のモデル。",
    clueEn: "Tohoku's largest city, hosting Karasuno's Miyagi qualifiers and inspiring JoJo's Morioh.",
    coords: [140.869, 38.268],
    factZh: "仙台市体育馆即为春高宫城代表决定战的舞台。",
    factJa: "仙台市体育館（カメイアリーナ仙台）が春高予選の決戦舞台。",
    factEn: "Sendai City Gymnasium served as the Miyagi tournament arena in Haikyu!!.",
  },
  {
    id: "q-obihiro",
    year: 2013,
    workZh: "银之匙 / 黄金神威",
    workJa: "銀の匙 / ゴールデンカムイ",
    workEn: "Silver Spoon & Golden Kamuy",
    targetZh: "十胜带广（北海道）",
    targetJa: "帯広・十勝（北海道）",
    targetEn: "Obihiro, Hokkaido",
    clueZh: "北海道东南部广袤牧场平原，荒川弘以故乡农业高中生活描绘出质朴动人的青春群像。",
    clueJa: "北海道東部の雄大な十勝平野。荒川弘が故郷の農業高校生活を描いた青春群像の舞台。",
    clueEn: "Hokkaido's vast Tokachi farming plain where Hiromu Arakawa set her agricultural high-school story.",
    coords: [143.196, 42.924],
    factZh: "带广农业高校与十胜牧场构成了《银之匙》的真实生活图景。",
    factJa: "帯広農業高校と十勝の牧場風景が『銀の匙』のモデルとなった。",
    factEn: "Obihiro's agricultural high school and Tokachi pastures inspired Silver Spoon.",
  },
  {
    id: "q-oarai",
    year: 2012,
    workZh: "少女与战车",
    workJa: "ガールズ＆パンツァー",
    workEn: "Girls und Panzer",
    targetZh: "大洗町（茨城县）",
    targetJa: "大洗町（茨城県）",
    targetEn: "Oarai, Ibaraki",
    clueZh: "面向太平洋的关东东北侧海港小镇，以战车道与商店街联动闻名日本文旅史。",
    clueJa: "太平洋を望む茨城県の港町。戦車道と商店街の熱烈な地域連携でアニメツーリズムの象徴に。",
    clueEn: "A Pacific harbor town in Ibaraki famed for its grassroots community partnership with Girls und Panzer.",
    coords: [140.575, 36.313],
    factZh: "大洗矶前神社与大洗海洋塔均在剧场版与电视动画篇中高频亮相。",
    factJa: "大洗磯前神社やマリンタワーがTV版・劇場版ともに多数登場する。",
    factEn: "Oarai Isosaki Shrine and Marine Tower appear throughout the TV series and films.",
  },
  {
    id: "q-chichibu",
    year: 2011,
    workZh: "未闻花名",
    workJa: "あの日見た花の名前を僕達はまだ知らない。",
    workEn: "Anohana",
    targetZh: "秩父市（埼玉县）",
    targetJa: "秩父市（埼玉県）",
    targetEn: "Chichibu, Saitama",
    clueZh: "关东西部群山环抱的盆地小城，旧桥与定林寺记录着超和平守护者们的仲夏回忆。",
    clueJa: "埼玉西部の山あいの盆地。旧秩父橋や定林寺が「超平和バスターズ」の夏の記憶を刻む。",
    clueEn: "A mountain basin west of Saitama where the Old Chichibu Bridge holds the Super Peace Busters' summer promise.",
    coords: [139.085, 35.992],
    factZh: "旧秩父桥是《未闻花名》海报与片头最具代表性的标志地景。",
    factJa: "旧秩父橋はキービジュアルやOPを象徴する聖地スポット。",
    factEn: "The Old Chichibu Bridge anchors Anohana's iconic key visual and opening.",
  },
  {
    id: "q-minobu",
    year: 2018,
    workZh: "摇曳露营△",
    workJa: "ゆるキャン△",
    workEn: "Laid-Back Camp",
    targetZh: "本栖湖 · 身延（山梨县）",
    targetJa: "本栖湖・身延（山梨県）",
    targetEn: "Lake Motosu & Minobu, Yamanashi",
    clueZh: "富士五湖最西端的清澈火山湖，志摩凛在冬日露营时与各务原抚子分享一碗咖喱杯面。",
    clueJa: "富士五湖最西端の澄んだ湖。志摩リンと各務原なでしこが冬キャンプで出会った聖地。",
    clueEn: "Westernmost of the Fuji Five Lakes where Rin and Nadeshiko shared winter curry noodles facing Mount Fuji.",
    coords: [138.587, 35.464],
    factZh: "本栖湖浩庵露营场也是旧版千元日币背面逆富士的取景地。",
    factJa: "本栖湖・浩庵キャンプ場は旧千円札の逆さ富士の景勝地でもある。",
    factEn: "Kouan Campground at Lake Motosu also shares the classic Mount Fuji view printed on the ¥1,000 note.",
  },
  {
    id: "q-shimokitazawa",
    year: 2022,
    workZh: "孤独摇滚！",
    workJa: "ぼっち・ざ・ろっく！",
    workEn: "Bocchi the Rock!",
    targetZh: "下北泽（东京都世田谷区）",
    targetJa: "下北沢（東京都世田谷区）",
    targetEn: "Shimokitazawa, Tokyo",
    clueZh: "东京西南部的古着店与独立摇滚演出厅聚集地，结束乐队在“星耀”演出厅迈出舞台第一步。",
    clueJa: "古着屋とライブハウスが集う世田谷のサブカル街。結束バンドが「STARRY」で青春を鳴らす。",
    clueEn: "Setagaya's indie-rock & vintage-shop neighborhood where Kessoku Band plays livehouse STARRY.",
    coords: [139.668, 35.661],
    factZh: "现实中的下北泽庇护所演出厅即为剧中演出场地的原型。",
    factJa: "実在するライブハウス「下北沢SHELTER」がSTARRYのモデル。",
    factEn: "Real indie venue Shimokitazawa SHELTER inspired Kessoku Band's home club STARRY.",
  },
];

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function scoreFromDistanceKm(km: number): number {
  if (km <= 25) return 100;
  if (km <= 60) return Math.round(98 - ((km - 25) / 35) * 13);
  if (km <= 180) return Math.round(85 - ((km - 60) / 120) * 35);
  if (km <= 420) return Math.round(50 - ((km - 180) / 240) * 35);
  return Math.max(5, Math.round(15 - ((km - 420) / 600) * 10));
}

export function getQuizRank(total: number, maxScore: number, locale: AtlasLocale): string {
  const ratio = total / Math.max(1, maxScore);
  if (ratio >= 0.88) {
    return locale === "zh"
      ? "动漫太史令 · 圣地宗师"
      : locale === "ja"
        ? "アニメ太史令・聖地宗師"
        : "Grand Anime Cartographer";
  }
  if (ratio >= 0.72) {
    return locale === "zh"
      ? "巡礼职方郎 · 列岛通"
      : locale === "ja"
        ? "聖地巡礼達人・列島通"
        : "Master Pilgrimage Navigator";
  }
  if (ratio >= 0.55) {
    return locale === "zh"
      ? "番剧考据家 · 资深旅人"
      : locale === "ja"
        ? "舞台探訪家・熟練旅人"
        : "Seasoned Anime Archivist";
  }
  if (ratio >= 0.35) {
    return locale === "zh"
      ? "二次元行脚客"
      : locale === "ja"
        ? "アニメ列島旅人"
        : "Wandering Otaku Traveler";
  }
  return locale === "zh" ? "初入巡礼门" : locale === "ja" ? "巡礼見習い" : "Apprentice Pilgrim";
}
