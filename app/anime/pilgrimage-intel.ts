import type { LocalizedText } from "./city-trails";

export type NearbySpotKind = "bakery" | "cafe" | "restaurant" | "shop";

export type NearbySpot = {
  kind: NearbySpotKind;
  name: LocalizedText;
  note: LocalizedText;
  hours?: LocalizedText;
  closed?: LocalizedText;
  distanceHint?: LocalizedText;
  sourceUrl?: string;
};

export type AlertCategory =
  | "tide"
  | "slope"
  | "hours"
  | "parking"
  | "etiquette"
  | "wildlife"
  | "transit";

export type FieldAlert = {
  category: AlertCategory;
  level: "info" | "warn" | "high";
  title: LocalizedText;
  body: LocalizedText;
};

export type DynamicEventInfo = {
  title: LocalizedText;
  status: "ongoing" | "seasonal" | "check_official";
  note: LocalizedText;
  url: string;
  urlLabel: LocalizedText;
};

export type PilgrimNote = {
  note: LocalizedText;
  sourceTag: LocalizedText;
  updatedAt: string;
};

export type PilgrimageIntel = {
  placeId: string;
  /** Short 1-2 tag teaser shown on collapsed accordion summary */
  summaryTags: LocalizedText[];
  hasHighAlert?: boolean;
  nearbySpots?: NearbySpot[];
  alerts?: FieldAlert[];
  events?: DynamicEventInfo[];
  pilgrimNotes?: PilgrimNote[];
  updatedAt: string;
};

const t = (zh: string, ja: string, en: string): LocalizedText => ({ zh, ja, en });

const KEIHAN_EUPHO_EVENT: DynamicEventInfo = {
  title: t("京阪电车 ×《吹响！上低音号》联动企划", "京阪電車×響け！ユーフォニアム コラボ企画", "Keihan Railway × Sound! Euphonium Collab"),
  status: "check_official",
  note: t(
    "京阪宇治线历年不定期推出彩绘电车、等身立牌、车票集章与车站广播联动。展期与立牌摆放站会随季度调整，出发前请以京阪公式特设页为准。",
    "ラッピング電車・等身大パネル・企画乗車券などを不定期実施。開催期間やパネル設置駅は変動するため、訪問前に公式特設ページをご確認ください。",
    "Periodic wrapped trains, character standees, and stamp rallies along the Keihan Uji Line. Schedules and station standees rotate—verify on Keihan's official site before visiting.",
  ),
  url: "https://www.keihan.co.jp/euphonium/",
  urlLabel: t("查看京阪公式最新情报", "京阪公式で最新情報を確認", "Check Keihan official page"),
};

const FUJISAWA_AOBUTA_EVENT: DynamicEventInfo = {
  title: t("藤泽市观光 ×《青春猪头少年》圣地导览与联动", "藤沢市観光×青春ブタ野郎 公式マップ・コラボ", "Fujisawa Tourism × Rascal Does Not Dream Guide"),
  status: "check_official",
  note: t(
    "藤泽市观光中心及片濑江之岛周边常有官方圣地折页、期间限定海报或数码集章活动；联动期与周边库存变动快，建议先查藤泽观光协会公告。",
    "藤沢市観光センター周辺で公式巡礼マップ配布や期間限定コラボ・デジタルスタンプラリーが不定期開催。最新の実施状況は公式サイトでご確認ください。",
    "Fujisawa Tourism occasionally runs official pilgrimage maps, limited posters, and digital stamp rallies around Fujisawa & Enoshima. Check official updates before visiting.",
  ),
  url: "https://www.fujisawa-kanko.jp/",
  urlLabel: t("查看藤泽观光公式公告", "藤沢市観光公式で確認", "Check Fujisawa Tourism"),
};

export const PILGRIMAGE_INTEL_LIST: PilgrimageIntel[] = [
  /* ======================= UJI / SOUND! EUPHONIUM ======================= */
  {
    placeId: "daikichi",
    summaryTags: [t("连续弯道坡道", "連続登坂あり", "Steep switchbacks"), t("夜间无灯", "夜間街灯なし", "Unlit at night")],
    hasHighAlert: true,
    alerts: [
      {
        category: "slope",
        level: "high",
        title: t("展望台前连续弯道爬坡（耗体力）", "大吉山展望台前の連続つづら折り坂", "Continuous switchback climb"),
        body: t(
          "经宇治上神社旁「蕨之道」至木造展望台约 15–20 分钟、累计爬升约 70–80 米，连续折返坡道较耗体力。若穿皮鞋/携重行李或盛夏出行，建议只逛宇治川沿岸，将大吉山作为可选扩展。",
          "宇治上神社脇から展望台まで高低差約70〜80mのつづら折り坂が約15〜20分続きます。体力を消耗するため、軽装・時間制限時は宇治川沿いのみでも十分楽しめます。",
          "About 15–20 min (~70–80m gain) of winding uphill switchbacks past Ujigami Shrine. Consider skipping on tight schedules, hot afternoons, or with heavy bags.",
        ),
      },
      {
        category: "hours",
        level: "high",
        title: t("夜间全线无路灯，请勿单人夜登", "夜間は街灯なし・単独での夜間登山は危険", "No streetlights after dark"),
        body: t(
          "虽是动画夜戏名场面，但现实山道夜间完全漆黑且偶有野猪等野生动物出没。黄昏拍照务必带强光手电并在天完全黑前结伴下山。",
          "作中では夜の合奏シーンですが、実際の山道には街灯がなく野生動物（イノシシ等）も出没します。日没前後の訪問は懐中電灯必携・複数人で。",
          "Despite the night duet scene in the anime, the real trail is pitch dark at night with occasional wildlife. Bring a flashlight and descend before full dark.",
        ),
      },
    ],
    pilgrimNotes: [
      {
        note: t(
          "巡礼者实测：从朝雾桥出发往返大吉山加拍照停留约需 50–55 分钟；夏秋季节树林蚊虫较多，建议喷驱蚊液并在宇治桥头先买好饮用水。",
          "巡礼者メモ：朝霧橋からの往復＋撮影で実質50〜55分目安。夏〜秋は虫除けスプレーと水分を川沿いで準備してから登ると快適。",
          "Pilgrim note: Allow ~50–55 min round-trip from Asagiri Bridge including photos. Bring water and insect repellent in warm months.",
        ),
        sourceTag: t("巡礼者实地反馈", "巡礼者実体験", "Pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    events: [KEIHAN_EUPHO_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "uji-obaku-nakaji",
    summaryTags: [t("作品同款面包", "フランクデニッシュ", "Anime bakery"), t("周二定休", "火曜定休", "Closed Tue")],
    hasHighAlert: true,
    nearbySpots: [
      {
        kind: "bakery",
        name: t("中路面包店（中路ベーカリー）", "中路ベーカリー", "Nakaji Bakery"),
        note: t(
          "《吹响！上低音号》粉丝必访老牌面包店，招牌「法兰克福香肠酥皮面包（フランクデニッシュ）」正是剧中角色常买同款。店内小巧，选购后请礼让本地常客。",
          "作中でたびたび登場する「フランクデニッシュ」で知られる地元老舗ベーカリー。人気商品は午前〜昼過ぎに売り切れることも多い。",
          "Beloved local bakery famous for the anime's signature Frank Danish (sausage pastry). Popular items often sell out early.",
        ),
        hours: t("目安约 7:00–18:00（售完提早打烊，请出发前核实）", "目安 7:00頃〜18:00頃（売切終了・要現地確認）", "Approx. 7:00–18:00 (sells out early; verify hours)"),
        closed: t("每周二、第 2 及第 4 周日（以店铺最新公告为准）", "毎週火曜・第2/第4日曜定休（変更の場合あり）", "Closed Tuesdays & 2nd/4th Sundays (subject to change)"),
        distanceHint: t("京阪黄檗站步行约 2 分钟", "京阪黄檗駅から徒歩約2分", "~2 min walk from Keihan Obaku Sta."),
      },
    ],
    alerts: [
      {
        category: "hours",
        level: "warn",
        title: t("定休日与提早售罄提醒", "定休日と早じまい（売切）に注意", "Closed days & early sell-out"),
        body: t(
          "中路面包店周二及第 2/4 周日定休，且法兰克福香肠面包常在午后售空。走京阪宇治线半日行程时，若特别想买面包，可优先上午先到黄檗再南下宇治。",
          "火曜・第2/4日曜は定休日のため注意。フランクデニッシュ目当てなら午前のうちに黄檗から回る逆ルートも有効です。",
          "Closed Tuesdays and 2nd/4th Sundays, and the Frank Danish can sell out by afternoon—consider visiting Obaku in the morning first.",
        ),
      },
    ],
    events: [KEIHAN_EUPHO_EVENT],
    pilgrimNotes: [
      {
        note: t(
          "京阪黄檗站与 JR 黄檗站仅隔数分钟步行，从宇治站坐京阪宇治线北上仅 2 站（约 5 分钟），非常适合顺路串游黄檗＋六地藏。",
          "京阪宇治駅からわずか2駅（約5分）。黄檗からさらに六地蔵まで京阪1本（約4分）で結べるため、宇治川と合わせて半日コースにしやすい。",
          "Only 2 stops (~5 min) north of Keihan Uji, and another ~4 min onward to Rokujizo—an effortless rail add-on.",
        ),
        sourceTag: t("巡礼者实地反馈", "巡礼者実体験", "Pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "uji-rokujizo-station",
    summaryTags: [t("京阪·JR换乘", "乗換拠点", "Rail hub"), t("沿线通学景", "通学路風景", "Commuter view")],
    alerts: [
      {
        category: "transit",
        level: "info",
        title: t("三线交汇的便捷返程枢纽", "京阪・JR・地下鉄の3路線が使える終点", "3-line transfer hub"),
        body: t(
          "京阪六地藏站距 JR 奈良线与京都市营地铁东西线六地藏站步行约 5–8 分钟，巡礼结束后可直返京都站或京都市中心。",
          "京阪六地蔵駅からJR奈良線・地下鉄東西線の六地蔵駅までは徒歩約5〜8分。京都駅や市内中心部への帰路に便利です。",
          "About 5–8 min walk between Keihan Rokujizo and JR Nara Line / Kyoto Subway Tozai Line for an easy return to Kyoto Station.",
        ),
      },
    ],
    events: [KEIHAN_EUPHO_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "keihan-uji",
    summaryTags: [t("宇治抹茶店铺", "抹茶カフェ", "Matcha shops"), t("京阪联动", "京阪コラボ", "Keihan collab")],
    nearbySpots: [
      {
        kind: "cafe",
        name: t("平等院表参道抹茶茶寮群（中村藤吉・伊藤久右卫门等）", "平等院表参道の抹茶カフェ群", "Byodoin Omotesando Matcha Cafés"),
        note: t(
          "过宇治桥即可进入宇治抹茶老铺集中区，巡礼间隙适合休整补给。周末热门茶寮候位常达 30–60 分钟，外带抹茶冰淇淋更省时。",
          "宇治橋を渡った平等院表参道に老舗茶舗が集中。休日の喫茶は30〜60分待ちもあるため、テイクアウト活用が現実的。",
          "Historic matcha houses line Byodoin Omotesando across Uji Bridge. Sit-down cafés queue 30–60 min on weekends; takeaway soft-serve is much faster.",
        ),
        distanceHint: t("距宇治桥西端步行约 3–5 分钟", "宇治橋西詰から徒歩3〜5分", "~3–5 min from Uji Bridge"),
      },
    ],
    alerts: [
      {
        category: "transit",
        level: "info",
        title: t("注意区分京阪宇治站与 JR 宇治站", "京阪宇治駅とJR宇治駅の位置に注意", "Keihan Uji vs. JR Uji"),
        body: t(
          "两座车站分处宇治川两岸、相距约 800 米（步行 10 分钟）。《上低音号》圆弧屋檐名场面位于东岸的「京阪宇治站」。",
          "京阪とJRの宇治駅は川を挟んで徒歩約10分離れています。作中の円弧屋根駅舎は東岸の京阪宇治駅です。",
          "Keihan Uji and JR Uji sit on opposite sides of the river (~10 min apart). The anime's iconic curved roof station is Keihan Uji on the east bank.",
        ),
      },
    ],
    events: [KEIHAN_EUPHO_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "kumiko-bench",
    summaryTags: [t("河畔礼仪", "ベンチ譲り合い", "Bench etiquette"), t("京阪联动", "京阪コラボ", "Keihan collab")],
    alerts: [
      {
        category: "etiquette",
        level: "info",
        title: t("人气拍照机位，请轮流使用", "人気スポットのため譲り合いを", "Popular photo bench—please share"),
        body: t(
          "周末及傍晚常有多组巡礼者排队合影。拍完留影后请适度让位，并避免将乐器箱或三脚架长时间占据步道中央。",
          "週末や夕方は撮影待ちになることがあります。長時間の占有や三脚での歩道ふさぎを避け、譲り合って利用しましょう。",
          "Small queues often form on weekends and around sunset. Please keep the riverside walkway clear and share the bench.",
        ),
      },
    ],
    events: [KEIHAN_EUPHO_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "uji-amagase-dam",
    summaryTags: [t("无专用停车场", "一般駐車場なし", "No visitor parking"), t("坝顶开放时间", "天端開放時間", "Crest hours")],
    hasHighAlert: true,
    alerts: [
      {
        category: "parking",
        level: "high",
        title: t("水坝本身无面向一般游客的停车场", "天ヶ瀬ダムに一般向け駐車場なし", "No general visitor parking at dam"),
        body: t(
          "坝区入口道路狭窄且无一般参观用停车场，切勿路边违停。自驾游客请遵守现场交通标志，或将车停放宇治市区停车场后步行/搭车前往。",
          "ダム周辺には一般見学者向けの専用駐車場がなく、路上駐車は禁止です。現地の案内に従い、宇治市街駐車場からのアクセス等を検討してください。",
          "There is no general visitor parking lot at Amagase Dam and roadside parking is prohibited. Check local signage or park in central Uji.",
        ),
      },
      {
        category: "hours",
        level: "warn",
        title: t("坝顶通行时间目安 8:00–16:45（泄洪时关闭）", "天端開放 8:00〜16:45目安（放流・荒天時閉鎖）", "Crest walkway ~8:00–16:45 (weather-dependent)"),
        body: t(
          "坝顶步道仅日间开放，遇雨天泄洪或设施检修可能临时封闭，出发前建议核实国土交通省淀川水坝综合管理事务所公告。",
          "ダム天端（キャットウォーク）は日中のみ開放。放流や点検で閉鎖される場合があるため事前に管理事務所の最新情報をご確認ください。",
          "The dam crest walkway opens daytime only and closes during water discharge or maintenance—check MLIT notices before visiting.",
        ),
      },
    ],
    pilgrimNotes: [
      {
        note: t(
          "若从宇治市郊自驾串联太阳之丘→天濑水坝→Actpal 宇治，建议优先在太阳之丘或宇治市区解决餐饮，水坝与笠取山路沿线餐饮较少。",
          "宇治郊外ドライブ時は太陽が丘周辺または宇治市街で食事を済ませておくと安心。ダム周辺〜笠取方面は飲食店が限られます。",
          "Eat around central Uji or Taiyogaoka first—dining options are sparse along the dam and Kasatori mountain road.",
        ),
        sourceTag: t("巡礼者实地反馈", "巡礼者実体験", "Pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "uji-actpal",
    summaryTags: [t("无公交·需自驾", "バスなし・車必須", "Car required"), t("1楼登记参观", "1階窓口受付", "1F check-in")],
    hasHighAlert: true,
    alerts: [
      {
        category: "transit",
        level: "high",
        title: t("无公共交通路线，必须自驾或出租车", "路線バスなし・マイカー/レンタカー推奨", "No public bus—car or taxi required"),
        body: t(
          "位于宇治市东北部笠取山谷，周边无常规公交路线（距宇治市区约 15–20 分钟车程，距京滋绕道笠取 IC 约 5 分钟）。场内设约 150 个免费停车位。",
          "宇治市笠取の山間部にあり路線バスは運行していません（宇治市街から車約15〜20分・笠取ICから約5分）。無料駐車場約150台あり。",
          "Located in Kasatori valley with no regular bus service (~15–20 min drive from central Uji, ~5 min from Kasatori IC). Approx. 150 free parking spaces.",
        ),
      },
      {
        category: "etiquette",
        level: "high",
        title: t("参观须先至管理栋 1 楼事务所登记", "必ず管理棟1階窓口で受付を", "Mandatory 1F management office check-in"),
        body: t(
          "Actpal 宇治为现役市立野外活动与住宿设施，常有中小学生团体使用。巡礼参观务必先在 1 楼管理窗口说明来意并遵守可拍摄范围，切勿拍摄学生及住宿区内部。",
          "現役の市立野外活動施設のため、学校団体の利用中は配慮が必要です。必ず1階窓口で許可を得て、指定エリア内のみ静かに見学してください。",
          "Active municipal youth camp facility. Always check in at the 1F office upon arrival, stay within permitted viewing areas, and never photograph youth groups.",
        ),
      },
    ],
    pilgrimNotes: [
      {
        note: t(
          "山路傍晚较暗且手机信号偶有转弱，建议上午或午后早些出发，并提前下载离线地图。",
          "笠取方面の山道は夕方以降暗くなりやすいため、日中早めの訪問とオフライン地図の事前保存が安心です。",
          "Mountain approaches get dark quickly in the evening; visit during daylight and keep offline maps ready.",
        ),
        sourceTag: t("巡礼者实地反馈", "巡礼者実体験", "Pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "uji-taiyogaoka",
    summaryTags: [t("泳池夏季限定", "プール夏季限定", "Summer pool"), t("收费停车场", "有料駐車場", "Paid parking")],
    alerts: [
      {
        category: "hours",
        level: "warn",
        title: t("水上乐园（Family Pool）仅夏季营业", "ファミリープールは夏季（7〜8月頃）限定営業", "Family Pool open summer only"),
        body: t(
          "《上低音号》第二季第 2 话泳池场景原型仅于夏季（通常 7 月中旬至 8 月末）开放；其余季节公园丘陵外景、球场与散步道全年可逛（设收费停车场）。",
          "第2期第2話のモデルとなったファミリープールは夏季限定。その他の季節も園内散策や外観見学は可能です（有料駐車場あり）。",
          "The S2 Ep. 2 Family Pool operates mid-July to late August only; park grounds and outer views remain open year-round (paid parking).",
        ),
      },
      {
        category: "slope",
        level: "info",
        title: t("丘陵园区占地广阔", "広大な丘陵公園のため徒歩移動に注意", "Hilly, expansive grounds"),
        body: t(
          "园区建于丘陵之上，各区之间有坡度与阶梯；自驾按目的地选择就近停车场可大幅减少徒步爬坡。",
          "丘陵地に広がるため園内移動にも高低差があります。車で目的エリアに近い駐車場を選ぶと負担を減らせます。",
          "Built over rolling hills—parking near your target area inside the park saves significant uphill walking.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },

  /* ==================== SHONAN / RASCAL DOES NOT DREAM & SLAM DUNK ==================== */
  {
    placeId: "fujisawa-station",
    summaryTags: [t("剧中餐厅原型", "デニーズ藤沢北口", "Anime diner"), t("藤泽联动", "藤沢コラボ", "Fujisawa guide")],
    nearbySpots: [
      {
        kind: "restaurant",
        name: t("Denny's 藤泽北口店（剧中打工餐厅「Benny's」原型）", "デニーズ藤沢北口店（バイト先モデル）", "Denny's Fujisawa North Exit (\"Benny's\" model)"),
        note: t(
          "咲太与古贺朋绘打工的家庭餐厅原型，位于藤泽站北口步行约 5–7 分钟处（藤泽 1015），适合作为短线巡礼午餐或下午茶休整点。",
          "咲太や朋絵がバイトするファミレス「ベニーズ」のモデル店舗。藤沢駅北口から徒歩約5〜7分で、巡礼途中の食事休憩にも定番。",
          "Real-world model for the family restaurant \"Benny's\" where Sakuta and Tomoe work (~5–7 min walk from North Exit).",
        ),
        hours: t("目安 7:00–24:00（以官方门店页面为准）", "目安 7:00〜24:00（最新営業時間は公式確認）", "Approx. 7:00–24:00 (check store page)"),
        distanceHint: t("藤泽站北口步行约 5–7 分钟", "藤沢駅北口から徒歩5〜7分", "~5–7 min walk from North Exit"),
      },
      {
        kind: "shop",
        name: t("Bic Camera 藤泽店与北口太阳珍珠广场", "ビックカメラ藤沢店・サンパール広場", "Bic Camera Fujisawa & Sunpearl Deck"),
        note: t(
          "北口天桥与家电卖场立面在动画中高频出镜，顺路可至站内观光咨询处领取藤泽观光地图。",
          "北口ペデストリアンデッキと駅周辺は日常パートの頻出舞台。駅構内の観光案内所も立ち寄りやすい。",
          "Frequent everyday backdrop right outside the North Exit; nearby tourist desk occasionally stocks pilgrimage maps.",
        ),
      },
    ],
    events: [FUJISAWA_AOBUTA_EVENT],
    pilgrimNotes: [
      {
        note: t(
          "巡礼者经验：如果只有 2 小时左右，推荐「七里滨站海岸 → 江之电到藤泽站 → Denny's 午餐 → 御所谷公园」短线，节奏最舒服；江之岛强烈建议另留独立半天。",
          "巡礼者実体験：短時間なら「七里ヶ浜→江ノ電で藤沢駅→デニーズ→御所ヶ谷公園」が最も無理のない構成。江の島は単体で半日確保がおすすめ。",
          "Pilgrim tip: For a 2-hour window, Shichirigahama → Fujisawa Sta. → Denny's → Goshogaya Park flows smoothly; save Enoshima for its own half-day.",
        ),
        sourceTag: t("X / Reddit 巡礼者反馈", "X・Reddit 巡礼者フィードバック", "X / Reddit pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "fujisawa-goshogaya-park",
    summaryTags: [t("静谧住宅区", "住宅街マナー", "Quiet residential"), t("平缓好走", "平坦ルート", "Flat walk")],
    alerts: [
      {
        category: "etiquette",
        level: "warn",
        title: t("社区小公园，请勿拍摄当地儿童与民宅", "住宅街の公園・子どもたちや民家への配慮", "Residential park—mind privacy"),
        body: t(
          "御所谷公园面积小且紧邻居民住宅，傍晚常有当地孩童玩耍。拍摄标志性攀爬架时请避开行人面孔、降低交谈音量并带走垃圾。",
          "住宅に囲まれた地域の小さな公園です。遊ぶ子どもや近隣住民が写り込まないよう配慮し、静かに短時間で撮影しましょう。",
          "Small neighborhood park surrounded by homes and local children. Keep voices low and avoid capturing residents or kids in photos.",
        ),
      },
    ],
    events: [FUJISAWA_AOBUTA_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "shichirigahama-coast",
    summaryTags: [t("校园禁拍", "高校撮影厳禁", "No school photos"), t("浪高注意", "高波注意", "Watch surf")],
    hasHighAlert: true,
    nearbySpots: [
      {
        kind: "restaurant",
        name: t("七里滨海景咖啡馆与咖喱名店（珊瑚礁 / bills 等）", "七里ヶ浜沿いの海辺カフェ・カレー店", "Shichirigahama Oceanfront Cafés"),
        note: t(
          "国道 134 号海景侧聚集多家湘南人气餐厅与咖啡馆，可眺望江之岛与夕阳；午间高峰常需排队 30 分钟以上。",
          "国道134号沿いに江の島を望むカフェやレストランが並びます。昼前後は混雑するため時間配分に余裕を。",
          "Oceanfront cafés and curry restaurants line Route 134 with Enoshima views; expect queues around lunch.",
        ),
      },
    ],
    alerts: [
      {
        category: "etiquette",
        level: "high",
        title: t("严禁进入或拍摄公立高校校园与学生", "公立高校の敷地立入・生徒撮影は厳禁", "Never photograph the public high school or students"),
        body: t(
          "周边县立七里滨高校为正常教学中的公立中学，请绝不进入校门、不将镜头对准校舍与上下学学生，专注拍摄海岸防波堤与江之电景观即可。",
          "近隣の高校は現役の公立学校です。校門付近での滞留や生徒へのカメラ向けは厳禁とし、海岸と駅周辺の風景撮影にとどめてください。",
          "Nearby Shichirigahama High School is an active public school—stay off campus and never aim cameras at school gates or students.",
        ),
      },
      {
        category: "tide",
        level: "info",
        title: t("强风与大浪时请留在防波堤步道上", "強風・高波時はビーチに降りず歩道から", "Stay on seawall in rough surf"),
        body: t(
          "相模湾偶有突袭高浪与强海风，海象不佳时勿下至礁石或沙滩水边，在国道 134 号海侧人行道即可获得理想构图。",
          "強風・高波の日は波打ち際へ降りず、海側歩道・防波堤上から安全に江の島を眺めましょう。",
          "Skip going down to the surf in high winds or swells—the Route 134 seaside walkway offers safe framing.",
        ),
      },
    ],
    events: [FUJISAWA_AOBUTA_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "kamakura-kokomae-crossing",
    summaryTags: [t("严禁站车道", "車道立入禁止", "Stay off road"), t("12–14分/班", "約12〜14分間隔", "Every 12–14 min")],
    hasHighAlert: true,
    alerts: [
      {
        category: "etiquette",
        level: "high",
        title: t("镰仓市重点交通管制点：务必留在指定人行道", "鎌倉市マナー重点エリア：車道・踏切内での撮影厳禁", "Strictly remain on designated sidewalk"),
        body: t(
          "现场常驻引导员，严禁踏入车行道中央或滞留平交道内。江之电约每 12–14 分钟一班，清晨 7–8 点人流显著少于午后。",
          "警備員の誘導に従い、車道への飛び出しや踏切内滞留は厳禁。江ノ電は約12〜14分間隔、早朝は比較的落ち着いて見学できます。",
          "Marshals patrol this crossing. Never step into the traffic lane or stop on the tracks. Trains run ~every 12–14 min; early morning is far calmer.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "enoshima-benzaiten-nakamise",
    summaryTags: [t("稚儿渊潮汐", "潮位確認", "Check tides"), t("防老鹰抢食", "トビ注意", "Watch kites"), t("岛内3h+", "島内3時間目安", "3h+ budget")],
    hasHighAlert: true,
    nearbySpots: [
      {
        kind: "restaurant",
        name: t("江之岛仲见世通：吻仔鱼盖饭与现压章鱼仙贝", "弁財天仲見世通り（しらす丼・たこせんべい）", "Nakamise Shirasu-don & Tako-senbei"),
        note: t(
          "《青春猪头少年》《孤独摇滚！》等高频美食镜头所在。生吻仔鱼（生しらす）仅非禁渔期（通常 4–12 月）视当日渔获供应，热门店周末常需排 30–60 分钟。",
          "名物のしらす丼や丸焼きタコせんべいが集まる参道。生しらすは禁漁期（1〜3月頃）や不漁時は提供なし。休日は食事待ちも長め。",
          "Famous for shirasu-don and pressed octopus crackers (featured in Aobuta & Bocchi). Raw shirasu is seasonal (off-season ~Jan–Mar); weekend queues run 30–60 min.",
        ),
      },
    ],
    alerts: [
      {
        category: "tide",
        level: "high",
        title: t("稚儿渊与岩屋洞窟受潮汐、风浪及开放时间影响", "稚児ヶ淵の潮位・江の島岩屋の営業時間に注意", "Chigogafuchi tides & Iwaya Cave hours"),
        body: t(
          "想走下稚儿渊海蚀平台需提前查当日湘南港潮位表（低潮期最佳，高浪时封闭）。江之岛岩屋洞窟通常 9:00–17:00 开放（冬季约 16:30 提早闭馆，恶劣天气临时关闭）。",
          "稚児ヶ淵の磯散策は干潮前後がベスト（高波・満潮時は立入制限）。江の島岩屋は目安9:00〜17:00（冬季短縮・荒天閉鎖あり）のため事前確認推奨。",
          "Chigogafuchi tidal platform is best near low tide and closes in high waves. Enoshima Iwaya Caves run roughly 9:00–17:00 (earlier ~16:30 in winter; closed in rough surf).",
        ),
      },
      {
        category: "wildlife",
        level: "high",
        title: t("严防黑鸢（老鹰）俯冲抢夺手中食物", "上空のトビ（トンビ）による食べ物強奪に注意", "Beware swooping black kites"),
        body: t(
          "江之岛上空盘旋大量黑鸢（トビ），极易从背后俯冲夺走章鱼仙贝、面包或冰淇淋。户外边走边吃风险极高，请在有屋檐遮挡处或店内食用。",
          "江の島上空のトビは背後からたこせんべいや軽食を急降下して奪います。屋外の食べ歩きは避け、屋根の下や店内で食べましょう。",
          "Black kites aggressively dive from behind for tako-senbei and snacks. Avoid eating in open areas—eat indoors or under solid roofs.",
        ),
      },
      {
        category: "slope",
        level: "warn",
        title: t("全岛阶梯密集（上行可乘付费扶梯）", "島内は階段の連続（上りはエスカー活用可）", "Extensive island stairs (escalator uphill)"),
        body: t(
          "从仲见世至江岛神社、展望灯塔再到奥津宫与稚儿渊需大量上下石阶，走完全岛加用餐轻松消耗 3 小时；上山段可购买江之岛 Escar 收费扶梯节省体力（下山仅步行）。",
          "仲見世〜江島神社〜シーキャンドル〜稚児ヶ淵は階段のアップダウンが多く、食事込みで軽く3時間以上。上り専用の有料「江の島エスカー」を活用すると楽。",
          "Climbing from Nakamise to Sea Candle and down to Chigogafuchi involves many steep steps; paid Enoshima Escar escalators help going uphill (downhill is stairs only).",
        ),
      },
    ],
    events: [FUJISAWA_AOBUTA_EVENT],
    pilgrimNotes: [
      {
        note: t(
          "X / Reddit 巡礼者共识：千万不要把江之岛硬塞进 90 分钟或紧巴巴的 3 小时跨区行程——光登岛、拍照、吃一顿吻仔鱼饭就会超过 3 小时，作为独立半日行程体验最好。",
          "巡礼者フィードバック：江の島は島内散策と食事だけで3時間前後かかるため、藤沢市街と別枠の半日コースに分けると慌てずに楽しめます。",
          "Community consensus: Don't cram Enoshima into a hurried multi-city loop—island sights plus a meal take ~3+ hours on their own.",
        ),
        sourceTag: t("X / Reddit 巡礼者反馈", "X・Reddit 巡礼者フィードバック", "X / Reddit pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "enoshima-benten-bridge",
    summaryTags: [t("海风强", "海風注意", "Strong wind"), t("防老鹰", "トビ注意", "Watch kites")],
    alerts: [
      {
        category: "wildlife",
        level: "warn",
        title: t("桥面海风强劲且常有黑鸢盘旋", "橋上の強風とトビに注意", "Sea wind & kites on bridge"),
        body: t(
          "跨海步行约 600 米全段无遮挡，强风天注意帽子与手提袋，勿在桥上手持零食。",
          "約600mの海上歩道は遮るものがなく強風が吹き抜けます。帽子や軽食の管理にご注意ください。",
          "Exposed ~600m over-water walkway—secure hats in sea wind and keep snacks packed away from kites.",
        ),
      },
    ],
    events: [FUJISAWA_AOBUTA_EVENT],
    updatedAt: "2026-12",
  },
  {
    placeId: "enoden-enoshima-station",
    summaryTags: [t("穿毛衣小麻雀", "小鳥の車止め", "Bird bollards"), t("藤泽联动", "藤沢コラボ", "Fujisawa guide")],
    events: [FUJISAWA_AOBUTA_EVENT],
    pilgrimNotes: [
      {
        note: t(
          "站前小麻雀护栏的手织毛衣会随季节由当地热心人士更换；拍摄时尽量站至广场侧边，不堵塞江之电检票口人流。",
          "駅前の小鳥の車止めの服は季節ごとに着せ替えられます。改札正面の動線を塞がないよう斜め位置から撮影を。",
          "The tiny metal sparrows' hand-knitted outfits change seasonally; frame from the side to keep the station gate clear.",
        ),
        sourceTag: t("巡礼者实地反馈", "巡礼者実体験", "Pilgrim feedback"),
        updatedAt: "2026-12",
      },
    ],
    updatedAt: "2026-12",
  },

  /* ==================== TOKYO & HIDA / YOUR NAME. ==================== */
  {
    placeId: "national-art-center-rond",
    summaryTags: [t("周二闭馆", "火曜休館", "Closed Tue"), t("二楼圆锥咖啡", "2Fカフェ", "2F Cone Café")],
    hasHighAlert: true,
    nearbySpots: [
      {
        kind: "cafe",
        name: t("Salon de Thé Rond（国立新美术馆 2F）", "サロン・ド・テ ロンド（国立新美術館2F）", "Salon de Thé Rond (NACT 2F)"),
        note: t(
          "《你的名字。》泷与奥寺前辈午餐场景原址，无需购买展览门票即可免费进入美术馆中庭消费。周末午后常排队 20–40 分钟。",
          "瀧と奥寺先輩のランチ舞台。展覧会チケット不要で入館・利用可能。土日午後は待ち時間が出やすい。",
          "Actual café from Taki and Okudera's lunch scene—free entry to the museum atrium (no exhibition ticket needed). Expect 20–40 min weekend queues.",
        ),
        hours: t("目安 11:00–18:00（周五/六展览延长时可能调整，请查官网）", "目安 11:00〜18:00（夜間開館日等は公式確認）", "Approx. 11:00–18:00 (verify official NACT hours)"),
        closed: t("每周二休馆（遇法定假日顺延次日）", "毎週火曜休館（祝日の場合は翌平日）", "Closed Tuesdays (next weekday if holiday)"),
        sourceUrl: "https://www.nact.jp/",
      },
    ],
    alerts: [
      {
        category: "hours",
        level: "high",
        title: t("每周二闭馆（含咖啡厅与中庭）", "毎週火曜休館（アトリウム含む）", "Closed every Tuesday"),
        body: t(
          "国立新美术馆每周二（及年末年初）闭馆，如遇周二请改为「四谷短线」或改期安排。",
          "火曜日は館内アトリウムごと閉館となるため、訪問前に必ず開館カレンダーをご確認ください。",
          "Both the atrium and Salon de Thé Rond are closed on Tuesdays—check the official NACT calendar before heading to Roppongi.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "hida-city-library",
    summaryTags: [t("摄影需登记", "撮影許可必要", "Photo permit"), t("周一休馆", "月曜休館", "Closed Mon")],
    hasHighAlert: true,
    alerts: [
      {
        category: "etiquette",
        level: "high",
        title: t("馆内拍照必须先在服务台申请许可", "館内撮影は必ず受付で許可証を取得", "Front-desk photo permit required"),
        body: t(
          "飞驒市图书馆对圣地巡礼非常友好，但规定拍摄室内前须至服务台登记并佩戴许可挂牌，且严禁拍到其他读者正脸或发出快门音。",
          "聖地巡礼に理解のある施設ですが、館内撮影は必ずカウンターで申請・許可証着用がルール。他利用者の写り込み・シャッター音に配慮を。",
          "Pilgrim-friendly library, but indoor photography requires signing in at the reception desk for a permit badge. Keep shutters silent and never photograph patrons.",
        ),
      },
      {
        category: "hours",
        level: "warn",
        title: t("周一及月末整理日休馆（出发前请核实）", "月曜・館内整理日休館（公式サイトで事前確認）", "Closed Mondays & archive days"),
        body: t(
          "飞驒古川列车班次较少，建议出发前先查飞驒市图书馆官网开馆日历与高山本线往返时刻。",
          "高山本線は本数が限られるため、訪問前に公式開館カレンダーと列車時刻をセットで確認しておくと安心です。",
          "Takayama Line trains run infrequently—verify the library calendar and return train timetable together.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "hida-furukawa-station",
    summaryTags: [t("列车班次少", "本数少なめ", "Infrequent rail"), t("古街食堂", "味処・五平餅", "Local dining")],
    nearbySpots: [
      {
        kind: "restaurant",
        name: t("味处古川（《你的名字。》五平饼原型）", "味処古川（『君の名は。』五平餅の舞台）", "Ajidokoro Furukawa (Gohei-mochi shop)"),
        note: t(
          "剧中泷、司与奥寺前辈在飞驒古川品尝五平饼的经典食事处，距飞驒古川站步行约 5 分钟。",
          "瀧たちが五平餅を食べた『君の名は。』定番の食事処。飛騨古川駅から徒歩約5分。",
          "The real-world restaurant where Taki and friends eat gohei-mochi in Hida-Furukawa (~5 min walk from the station).",
        ),
        hours: t("营业与定休随季节调整，出发前请核实", "営業時間・定休日は季節変動あり、訪問前に要確認", "Hours & holidays vary by season; verify before visiting"),
      },
    ],
    alerts: [
      {
        category: "transit",
        level: "warn",
        title: t("高山本线班次稀疏，提前看准返程时刻", "JR高山本線は1〜2時間に1本程度", "Sparse JR Takayama Line frequency"),
        body: t(
          "飞驒古川站普通与特急列车间隔常达 1 小时以上；想从跨线桥拍到列车停靠同框，推荐先查到站时刻提前 10 分钟上桥等候。",
          "列車間隔が1時間以上空く時間帯もあります。跨線橋から停車中の列車を撮る場合は時刻表を事前にチェック。",
          "Trains can be 1+ hour apart; check arrival times in advance both to frame a parked train and to catch your return.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "takayama-cafe-bagpipe",
    summaryTags: [t("原作原型喫茶", "モデル喫茶店", "Anime café"), t("请查定休", "定休日確認", "Check hours")],
    nearbySpots: [
      {
        kind: "cafe",
        name: t("珈琲専門店 バグパイプ（Cafe Bagpipe）", "珈琲専門店 バグパイプ", "Cafe Bagpipe"),
        note: t(
          "《冰菓》第 10 话折木与入须学姐密谈的「Pineapple Sand」原型咖啡店，店门口与招牌保留古典西洋风。",
          "『氷菓』第10話「パイナップルサンド」のモデル喫茶店。宮川・古い町並み散策の休憩に最適。",
          "Real-world model for the café 'Pineapple Sand' in Hyouka Episode 10—an ideal rest stop along the Sanmachi walk.",
        ),
        hours: t("请以门店当日营业与定休公告为准", "営業時間・定休日は店舗最新情報をご確認ください", "Verify live opening hours and weekly closing day"),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "ogaki-shin-ohashi",
    summaryTags: [t("水馒头老铺", "水まんじゅう", "Mizu-manju"), t("季节限定", "春夏名物", "Seasonal treat")],
    nearbySpots: [
      {
        kind: "shop",
        name: t("大垣站前・水门川老字号水馒头（金蝶园总本家等）", "大垣駅前・水門川沿いの水まんじゅう老舗（金蝶園総本家ほか）", "Ogaki Mizu-Manju Confectioneries (Kinchoen & riverside stalls)"),
        note: t(
          "大垣作为「水都」的代表和果子，常在春末至初秋（约 4–9 月）于井水中冰镇贩售，步行路线顺路可歇脚。",
          "水の都・大垣の名物和菓子。例年4〜9月頃に地下水で冷やした水まんじゅうを味わえる散策休憩スポット。",
          "Signature Ogaki spring-to-early-autumn water sweets chilled in groundwater—right along the Suimon River walk.",
        ),
        hours: t("季节限定供应期与营业时间请查各店公告", "販売期間・営業時間は各店公式情報をご確認ください", "Seasonal availability—check shop hours before visiting"),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "shimokitazawa-shelter",
    summaryTags: [t("礼仪提醒", "入出待ち禁止", "Venue etiquette"), t("咖喱与喫茶", "カレー・喫茶街", "Cafés & curry")],
    hasHighAlert: true,
    nearbySpots: [
      {
        kind: "cafe",
        name: t("下北泽茶泽通・一番街咖啡与汤咖喱街区", "下北沢 一番街・茶沢通りの喫茶・カレー街", "Shimokitazawa Ichibangai cafés & curry district"),
        note: t(
          "演出现场入口窄小且紧邻商铺，拍照请速拍即离，歇脚可移步一番街或下北泽南口商店街的咖啡馆与咖喱店。",
          "ライブハウス入口付近は狭いため滞留厳禁。休憩は一番街や南口商店街の喫茶・カレー店へ移動が安心。",
          "Keep the narrow venue stairway completely clear; take breaks at the many cafés and curry spots along Ichibangai nearby.",
        ),
      },
    ],
    alerts: [
      {
        category: "etiquette",
        level: "high",
        title: t("严禁在 SHELTER 楼梯口滞留、堵塞出入口或打扰演出", "SHELTER 階段付近の滞留・通行妨害・無断立入厳禁", "Never loiter at the SHELTER stairway"),
        body: t(
          "SHELTER 为现役独立演出厅，官方已多次呼吁巡礼者勿在入口楼梯长时间停留或入场前喧哗。",
          "現役ライブハウスのため、入口階段での長時間の撮影や滞留は控えてください。",
          "SHELTER is an active live house; keep photos brief from the public street and never block staff or attendees.",
        ),
      },
    ],
    updatedAt: "2026-12",
  },
  {
    placeId: "oarai-magarimatsu",
    summaryTags: [t("商店街立牌", "商店街パネル", "Shop standees"), t("海鲜/炸猪排", "海鮮・商店街グルメ", "Local eateries")],
    nearbySpots: [
      {
        kind: "restaurant",
        name: t("大洗曲松商店街与海鲜市场周边餐馆", "大洗曲がり松商店街・海鮮市場周辺グルメ", "Oarai Magarimatsu & Seafood Market eateries"),
        note: t(
          "《少女与战车》联动氛围最浓的商店街，沿线多家老店摆放角色立牌并提供炸猪排、鮟鱇鱼锅（冬季）及海鲜丼。",
          "『ガールズ＆パンツァー』キャラパネルが並ぶ商店街。とんかつ・あんこう鍋（冬季）・海鮮丼など巡礼グルメが充実。",
          "Character-standee shopping street famed for tonkatsu, seafood bowls, and winter anglerfish hotpot.",
        ),
        hours: t("周三部分商户定休较多，建议提前核实", "水曜定休の店舗が多めのため事前確認推奨", "Several local shops close on Wednesdays—check ahead"),
      },
    ],
    updatedAt: "2026-12",
  },
];

const intelByPlace = new Map<string, PilgrimageIntel>(
  PILGRIMAGE_INTEL_LIST.map((item) => [item.placeId, item]),
);

export function getPilgrimageIntel(placeId: string): PilgrimageIntel | undefined {
  return intelByPlace.get(placeId);
}

export function hasPilgrimageIntel(placeId: string): boolean {
  return intelByPlace.has(placeId);
}
