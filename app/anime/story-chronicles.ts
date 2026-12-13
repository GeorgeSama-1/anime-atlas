export type StoryChapter = {
  year: number;
  date: string;
  tagZh: string;
  tagJa: string;
  tagEn: string;
  titleZh: string;
  titleJa: string;
  titleEn: string;
  placeZh: string;
  placeJa: string;
  placeEn: string;
  coords: [number, number];
  narrativeZh: string;
  narrativeJa: string;
  narrativeEn: string;
  impactZh: string;
  impactJa: string;
  impactEn: string;
};

export type AnimeStoryChronicle = {
  id: string;
  seal: string;
  span: string;
  accent: string;
  zh: string;
  ja: string;
  en: string;
  kickerZh: string;
  kickerJa: string;
  kickerEn: string;
  overviewZh: string;
  overviewJa: string;
  overviewEn: string;
  chapters: StoryChapter[];
};

const STORY_SEAL_BY_ID: Record<string, { zh: string; ja: string; en: string }> = {
  "tv-revolution": { zh: "革", ja: "革", en: "TV" },
  "ghibli-myth": { zh: "煌", ja: "煌", en: "GH" },
  "eva-turning": { zh: "星", ja: "星", en: "EV" },
  "kyoani-pilgrimage": { zh: "巡", ja: "巡", en: "KY" },
  "cinema-global": { zh: "冠", ja: "冠", en: "GL" },
  "modern-auteurs": { zh: "萌", ja: "萌", en: "AU" },
};

export function getStorySeal(
  story: Pick<AnimeStoryChronicle, "id" | "seal">,
  locale: "zh" | "ja" | "en",
): string {
  const mapped = STORY_SEAL_BY_ID[story.id];
  if (mapped) return mapped[locale];
  if (locale === "en") return story.id.slice(0, 2).toUpperCase();
  return story.seal;
}

/**
 * Six landmark multi-chapter Anime History Chronicles (大事件全脉络 · 歴史特集),
 * inspired by jiangshan-map's thematic event arcs (e.g. 靖康之变全脉络).
 */
export const STORY_CHRONICLES: AnimeStoryChronicle[] = [
  {
    id: "tv-revolution",
    seal: "革",
    span: "1958—1968",
    accent: "#c5452e",
    zh: "电视动画革命与虫制作风暴",
    ja: "テレビアニメ革命と虫プロの衝撃",
    en: "The TV Anime Revolution",
    kickerZh: "商业工业体系的诞生全脉络",
    kickerJa: "週刊TVアニメ産業モデルの確立",
    kickerEn: "How weekly TV anime reshaped the industry",
    overviewZh:
      "从东映大泉《白蛇传》的彩色影院长篇，到手塚治虫虫制作以《铁臂阿童木》点燃 30 分钟周播电视动画革命，短短十年奠定了沿用至今的日本动画工业骨架。",
    overviewJa:
      "東映動画『白蛇伝』の総天然色長編から、手塚治虫・虫プロ『鉄腕アトム』による週刊30分テレビアニメ革命へ。わずか10年で日本アニメ産業の骨格が形成された。",
    overviewEn:
      "From Toei's full-color feature Hakujaden to Tezuka's Mushi Production launching weekly TV anime with Astro Boy, one decade forged the blueprint of modern anime.",
    chapters: [
      {
        year: 1958,
        date: "1958-10-22",
        tagZh: "序幕 · 彩色长篇",
        tagJa: "序幕・総天然色",
        tagEn: "Prelude · Full Color",
        titleZh: "《白蛇传》点亮东映大泉",
        titleJa: "『白蛇伝』東映動画大泉の船出",
        titleEn: "The Tale of the White Serpent",
        placeZh: "东京 · 练马大泉摄影所",
        placeJa: "東京・練馬大泉スタジオ",
        placeEn: "Oizumi Studio, Tokyo",
        coords: [139.597, 35.754],
        narrativeZh:
          "东映动画汇集大冢康生、森康二等顶尖人才，以全彩色长篇《白蛇传》建立现代摄影台与动画分工作坊，直接感召了后来入行的宫崎骏。",
        narrativeJa:
          "東映動画が大塚康生・森康二ら精鋭を結集し日本初の総天然色長編アニメ『白蛇伝』を公開。若き宮崎駿がアニメーターを志す契機となった。",
        narrativeEn:
          "Toei Animation united masters like Yasuo Otsuka and Yasuji Mori for Japan's first color animated feature, inspiring a young Hayao Miyazaki to enter animation.",
        impactZh: "确立日本现代长篇动画制片厂制度",
        impactJa: "日本初の本格長編スタジオ分業体制を確立",
        impactEn: "Established Japan's modern animation studio pipeline",
      },
      {
        year: 1961,
        date: "1961-06-01",
        tagZh: "转折 · 独立建社",
        tagJa: "転機・虫プロ設立",
        tagEn: "Pivot · Mushi Pro",
        titleZh: "手塚治虫于富士见台创立虫制作",
        titleJa: "手塚治虫、富士見台に虫プロ創立",
        titleEn: "Tezuka Founds Mushi Production",
        placeZh: "东京 · 练马富士见台",
        placeJa: "東京・練馬区富士見台",
        placeEn: "Fujimidai, Nerima",
        coords: [139.627, 35.735],
        narrativeZh:
          "手塚治虫自掏稿费在自宅旁建立虫制作，先以艺术实验短片《某个街角的故事》惊艳影坛，随即向全国电视网发起史无前例的周播挑战。",
        narrativeJa:
          "手塚治虫は私財を投じて自宅隣に虫プロダクションを設立。実験短編『ある街角の物語』で高評価を得た直後、前人未到の週刊テレビシリーズへ挑む。",
        narrativeEn:
          "Funding his own studio beside his Nerima home, Tezuka debuted with art film Tales of a Street Corner before taking on an unprecedented weekly TV gamble.",
        impactZh: "催生首批独立动画公司集群",
        impactJa: "独立系アニメスタジオ群の誕生を誘発",
        impactEn: "Sparked Japan's independent anime studio ecosystem",
      },
      {
        year: 1963,
        date: "1963-01-01",
        tagZh: "爆发 · 电视元年",
        tagJa: "爆発・TVアニメ元年",
        tagEn: "Ignition · Year Zero",
        titleZh: "《铁臂阿童木》元旦首播震撼列岛",
        titleJa: "『鉄腕アトム』元日放送開始",
        titleEn: "Astro Boy Premieres on New Year's Day",
        placeZh: "东京 · 富士见台 / 富士电视台",
        placeJa: "東京・富士見台／フジテレビ",
        placeEn: "Tokyo · Fuji TV Broadcast",
        coords: [139.704, 35.712],
        narrativeZh:
          "1963 年元旦开播，最高收视率飙破 40%。通过有限动画、角色商品化授权与紧凑分镜，证明电视动画可实现每周持续量产并畅销海外。",
        narrativeJa:
          "1963年元日放送開始、最高視聴率40%超を記録。リミテッド・アニメーションと版権ビジネスにより週刊量産と海外輸出の道を切り拓いた。",
        narrativeEn:
          "Surging past 40% TV ratings, Astro Boy pioneered limited animation and character merchandising, making weekly anime viable in Japan and abroad.",
        impactZh: "全 193 集 · 开启 30 分钟周播电视动画纪元",
        impactJa: "全193話・週刊30分TVアニメ時代の幕開け",
        impactEn: "193 episodes · Launched the global TV anime era",
      },
      {
        year: 1965,
        date: "1965-10-06",
        tagZh: "彩化 · 技术跃迁",
        tagJa: "カラー化・技術躍進",
        tagEn: "Color · Leap Forward",
        titleZh: "《森林大帝》开启彩色电视动画时代",
        titleJa: "『ジャングル大帝』初のカラーTVシリーズ",
        titleEn: "Kimba Launches Color TV Anime",
        placeZh: "兵库 · 宝冢 / 东京练马",
        placeJa: "兵庫・宝塚／東京練馬",
        placeEn: "Takarazuka & Tokyo",
        coords: [135.346, 34.808],
        narrativeZh:
          "随着 1964 东京奥运与东海道新干线推动彩色电视机普及，手塚故乡宝冢美学孕育的《森林大帝》成为日本首部全彩电视动画连续剧。",
        narrativeJa:
          "東京五輪と東海道新幹線開業でカラーTVが普及する中、手塚の故郷・宝塚の色彩感覚が息づく『ジャングル大帝』が日本初のカラー連続TVアニメとなった。",
        narrativeEn:
          "As the 1964 Tokyo Olympics accelerated color TV adoption, Tezuka's Jungle Emperor became Japan's first full-color television anime series.",
        impactZh: "彩色电视动画迅速覆盖全国黄金档",
        impactJa: "カラーTVアニメが全国ゴールデン帯へ普及",
        impactEn: "Propelled color animation across prime-time Japan",
      },
      {
        year: 1968,
        date: "1968-07-21",
        tagZh: "终章 · 作者觉醒",
        tagJa: "終章・作家性の覚醒",
        tagEn: "Finale · Auteur Dawn",
        titleZh: "《太阳王子霍尔斯》开启高畑・宫崎时代",
        titleJa: "『太陽の王子 ホルスの大冒険』の革命",
        titleEn: "Horus Forges the Takahata–Miyazaki Axis",
        placeZh: "东京 · 东映大泉",
        placeJa: "東京・東映動画大泉",
        placeEn: "Toei Oizumi, Tokyo",
        coords: [139.597, 35.754],
        narrativeZh:
          "高畑勋执导、宫崎骏担当场面设计、大冢康生任作画监督，将深度心理刻画与集体创作理念注入剧场动画，直接孕育了后来的吉卜力美学。",
        narrativeJa:
          "高畑勲演出・宮崎駿場面設計・大塚康生作画監督が集結。深い心理描写と合議制の演出術が、のちのスタジオジブリへと直結する革新をもたらした。",
        narrativeEn:
          "Directed by Isao Takahata with scene design by Hayao Miyazaki, Horus brought psychological depth and auteur vision that directly seeded Studio Ghibli.",
        impactZh: "确立日本作者动画电影精神血脉",
        impactJa: "日本作家主義アニメ映画の系譜を確立",
        impactEn: "Born the auteur tradition of Japanese animated cinema",
      },
    ],
  },
  {
    id: "mecha-ova-golden",
    seal: "煌",
    span: "1979—1988",
    accent: "#b56a2c",
    zh: "真实系机甲与手绘黄金巅峰",
    ja: "リアルロボット革命と手描き黄金期",
    en: "Mecha Revolution & Hand-Drawn Peak",
    kickerZh: "从《高达》到吉卜力与《阿基拉》的十年狂飙",
    kickerJa: "『ガンダム』からジブリ、『AKIRA』に至る奇跡の10年",
    kickerEn: "From Gundam to Studio Ghibli and Akira",
    overviewZh:
      "1979 年《机动战士高达》打破善恶二元机甲定式；随后《超时空要塞》、原创录影动画市场爆发、吉卜力工作室创立与 1988 年《阿基拉》共同缔造了手绘动画难以复制的黄金巅峰。",
    overviewJa:
      "1979年『機動戦士ガンダム』が勧善懲悪を覆し、『マクロス』、OVA創設、スタジオジブリ誕生、そして1988年『AKIRA』へと至る空前の手描き作画黄金期を辿る。",
    overviewEn:
      "Mobile Suit Gundam shattered Saturday-morning mecha tropes in 1979, unleashing Macross, the OVA boom, Studio Ghibli, and Akira's unmatched hand-drawn zenith in 1988.",
    chapters: [
      {
        year: 1979,
        date: "1979-04-07",
        tagZh: "破壁 · 真实系诞生",
        tagJa: "革命・リアルロボット",
        tagEn: "Breakthrough · Real Robot",
        titleZh: "《机动战士高达》改写机甲叙事",
        titleJa: "『機動戦士ガンダム』上井草から発進",
        titleEn: "Mobile Suit Gundam Redefines Mecha",
        placeZh: "东京 · 杉并上井草（日升动画）",
        placeJa: "東京・杉並上井草（サンライズ）",
        placeEn: "Kami-Igusa · Sunrise",
        coords: [139.603, 35.724],
        narrativeZh:
          "富野由悠季把巨大机器人写成量产军工兵器与少年战地成长剧，虽初播缩集却凭剧场版三部曲与钢普拉热潮引发席卷全日本的第二次动画风暴。",
        narrativeJa:
          "富野由悠季がロボットを量産兵器として描き戦争群像劇へ昇華。劇場版三部作とガンプラブームにより日本中を席巻する第2次アニメブームを巻き起こした。",
        narrativeEn:
          "Tomino reframed giant robots as military hardware inside a sobering war drama; its compilation films and Gunpla kits ignited Japan's second anime boom.",
        impactZh: "开创宇宙世纪与成人科幻动画市场",
        impactJa: "宇宙世紀サーガと青年向けSF市場を開拓",
        impactEn: "Created the Universal Century & teen/adult sci-fi market",
      },
      {
        year: 1982,
        date: "1982-10-03",
        tagZh: "融合 · 偶像与太空",
        tagJa: "融合・歌と可変戦闘機",
        tagEn: "Fusion · Music & Mecha",
        titleZh: "《超时空要塞》与板野马戏团作画",
        titleJa: "『超時空要塞マクロス』と板野サーカス",
        titleEn: "Macross & Itano Circus Animation",
        placeZh: "东京 · 杉并阿佐谷",
        placeJa: "東京・杉並区阿佐ヶ谷",
        placeEn: "Asagaya, Suginami",
        coords: [139.636, 35.705],
        narrativeZh:
          "河森正治、美树本晴彦与板野一郎将可变战机、三角恋与歌姬流行乐融为一体，高速导弹轨迹作画（板野马戏团）影响后世四十载。",
        narrativeJa:
          "河森正治・板野一郎らが可変戦闘機・恋愛・歌姫を融合。無数のミサイルが空間を舞う「板野サーカス」は以後のアクション作画の教科書となった。",
        narrativeEn:
          "Blending transforming jets, pop idols, and Ichiro Itano's swirling missile choreography, Macross set a new visual standard for kinetic action.",
        impactZh: "1984 剧场版《可曾记得爱》成赛璐珞作画教科书",
        impactJa: "劇場版『愛・おぼえていますか』はセル作画の金字塔",
        impactEn: "Do You Remember Love? became a cel-animation benchmark",
      },
      {
        year: 1984,
        date: "1984-03-11",
        tagZh: "传奇 · 吉卜力前夜",
        tagJa: "伝説・ジブリ誕生前夜",
        tagEn: "Legend · Birth of Ghibli",
        titleZh: "《风之谷》大获成功催生吉卜力",
        titleJa: "『風の谷のナウシカ』からスタジオジブリへ",
        titleEn: "Nausicaä Launches Studio Ghibli",
        placeZh: "东京 · 吉祥寺 / 小金井",
        placeJa: "東京・吉祥寺／小金井",
        placeEn: "Kichijoji & Koganei",
        coords: [139.529, 35.702],
        narrativeZh:
          "宫崎骏集结高畑勋、久石让与年轻原画庵野秀明完成《风之谷》，次年正式创立吉卜力工作室，接连推出《天空之城》与《龙猫》。",
        narrativeJa:
          "宮崎駿・高畑勲・久石譲、さらに若手原画・庵野秀明が集い『ナウシカ』を完成。翌1985年スタジオジブリ設立へと繋がった。",
        narrativeEn:
          "Miyazaki, Takahata, Joe Hisaishi, and young animator Hideaki Anno triumphed with Nausicaä, founding Studio Ghibli the following year.",
        impactZh: "开启日本影史最具国际影响力的动画殿堂",
        impactJa: "世界最高峰の劇場アニメスタジオが誕生",
        impactEn: "Launched Japan's most beloved theatrical animation house",
      },
      {
        year: 1988,
        date: "1988-07-16",
        tagZh: "巅峰 · 赛博神迹",
        tagJa: "頂点・世界的衝撃",
        tagEn: "Zenith · Global Shock",
        titleZh: "《阿基拉》以 15 万张手绘震撼全球",
        titleJa: "『AKIRA』15万枚の手描きが世界を撃つ",
        titleEn: "Akira Stuns World Cinema",
        placeZh: "东京 · 新东京（新宿・东京湾）",
        placeJa: "東京・ネオ東京（新宿・東京湾）",
        placeEn: "Neo-Tokyo · Shinjuku & Bay",
        coords: [139.703, 35.69],
        narrativeZh:
          "大友克洋动用 10 亿日元预算、24 帧全动画口型同步与 327 种特调夜景色彩，将赛博废土摩托追逐推向手绘极限，彻底点燃欧美成人动画市场。",
        narrativeJa:
          "大友克洋が製作費10億円・プレスコ・327色の夜景設計を投じ手描きアニメの極致を達成。欧米圏での「JAPANIMATION」熱狂の火付け役となった。",
        narrativeEn:
          "With ¥1 billion, pre-scored dialogue, and 327 custom night colors, Katsuhiro Otomo's Neo-Tokyo epic permanently unlocked adult anime in the West.",
        impactZh: "手绘赛璐珞工业工艺的巅峰纪念碑",
        impactJa: "セル画アニメーション技術の到達点",
        impactEn: "Eternal monument of hand-drawn cel cinema",
      },
    ],
  },
  {
    id: "1995-new-wave",
    seal: "星",
    span: "1995—1999",
    accent: "#7b4b8e",
    zh: "1995 世纪末作者新浪潮",
    ja: "1995年・世紀末ニューウェーブ",
    en: "The 1995 Auteur New Wave",
    kickerZh: "福音战士、攻壳、幽灵公主与今敏掀起的第三次浪潮",
    kickerJa: "『エヴァ』『攻殻』『もののけ姫』『今敏』の衝撃波",
    kickerEn: "EVA, Ghost in the Shell, Mononoke & Satoshi Kon",
    overviewZh:
      "1995 年成为日本动画史上罕见的奇点年份：秋季《新世纪福音战士》与《攻壳机动队》在六周内相继登场，迅速引爆延续至今的深夜作者动画与哲学思辨浪潮。",
    overviewJa:
      "1995年秋、わずか6週間の間に『新世紀エヴァンゲリオン』と『攻殻機動隊』が登場。深夜アニメと作家主義・哲学SFの時代が一気に花開いた。",
    overviewEn:
      "Within six weeks in autumn 1995, Neon Genesis Evangelion and Ghost in the Shell detonated a creative renaissance that ushered in late-night auteur anime.",
    chapters: [
      {
        year: 1995,
        date: "1995-10-04",
        tagZh: "震源 · 心理风暴",
        tagJa: "震源・社会現象",
        tagEn: "Epicenter · Phenomenon",
        titleZh: "《新世纪福音战士》引爆箱根第 3 新东京市",
        titleJa: "『新世紀エヴァンゲリオン』放送開始",
        titleEn: "Neon Genesis Evangelion Detonates",
        placeZh: "神奈川 · 箱根（第 3 新东京市）",
        placeJa: "神奈川・箱根（第3新東京市）",
        placeEn: "Hakone · Tokyo-3",
        coords: [139.025, 35.232],
        narrativeZh:
          "庵野秀明与盖纳克斯动画将少年孤独、存在主义剖析与宗教符号注入机甲外壳，开创制作委员会商业模式，引发横跨全日本的世纪末社会现象。",
        narrativeJa:
          "庵野秀明とGAINAXがロボットSFに内面心理と存在論を刻み込み、製作委員会方式の普及と深夜帯アニメ市場拡大の引き金を引いた。",
        narrativeEn:
          "Hideaki Anno and GAINAX fused mecha spectacle with raw existential psychology, popularizing production committees and sparking Japan's third anime boom.",
        impactZh: "重塑此后三十年日本电视动画题材与制作体制",
        impactJa: "以後30年の深夜アニメとビジネスモデルを決定づけた",
        impactEn: "Reshaped three decades of anime storytelling & finance",
      },
      {
        year: 1995,
        date: "1995-11-18",
        tagZh: "赛博 · 灵魂之问",
        tagJa: "電脳・哲学SF",
        tagEn: "Cyberpunk · Philosophy",
        titleZh: "《攻壳机动队》在网络黎明叩问意识边界",
        titleJa: "『GHOST IN THE SHELL / 攻殻機動隊』公開",
        titleEn: "Ghost in the Shell Questions the Soul",
        placeZh: "东京 · 国分寺爱吉制作社",
        placeJa: "東京・国分寺（Production I.G）",
        placeEn: "Kokubunji · Production I.G",
        coords: [139.48, 35.7],
        narrativeZh:
          "押井守以冷静建筑摄影构图、川井宪次幽玄合唱与早期数字合成技术展现义体与“灵魂”，登顶美国公告牌录像带榜并直接启发《黑客帝国》。",
        narrativeJa:
          "押井守と川井憲次が義体とゴーストの境界を冷徹に描写。全米ビルボード映像チャート1位を獲得し、『マトリックス』をはじめ世界映画に影響を与えた。",
        narrativeEn:
          "Mamoru Oshii and Kenji Kawai married contemplative architecture with digital compositing, topping US video charts and directly inspiring The Matrix.",
        impactZh: "将日本赛博朋克美学镌刻进好莱坞基因",
        impactJa: "日本発サイバーパンク美学を世界映画へ刻印",
        impactEn: "Etched Japanese cyberpunk into global film grammar",
      },
      {
        year: 1997,
        date: "1997-07-12",
        tagZh: "史诗 · 生态震撼",
        tagJa: "叙事詩・興収記録",
        tagEn: "Epic · Box Office",
        titleZh: "《幽灵公主》打破日本影史票房纪录",
        titleJa: "『もののけ姫』日本映画興収記録を更新",
        titleEn: "Princess Mononoke Shatters Records",
        placeZh: "鹿儿岛 · 屋久岛",
        placeJa: "鹿児島・屋久島",
        placeEn: "Yakushima, Kagoshima",
        coords: [130.557, 30.358],
        narrativeZh:
          "取材屋久岛太古森林，摒弃廉价童话结局而直面文明与自然冲突，狂揽 193 亿日元票房，向世界证明成人级动画电影的巨大号召力。",
        narrativeJa:
          "屋久島の原生林に着想を得て自然と文明の相克を正面から描写。興収193億円で当時の日本記録を更新し、アニメ映画の社会的地位を一変させた。",
        narrativeEn:
          "Inspired by Yakushima's ancient woods, Miyazaki's uncompromising ecological epic earned ¥19.3B, shattering Japan's all-time box-office ceiling.",
        impactZh: "改写日本电影票房历史天花板",
        impactJa: "日本映画界の興行常識を根底から覆す",
        impactEn: "Redefined what animated films could earn at the box office",
      },
      {
        year: 1998,
        date: "1998-02-28",
        tagZh: "蒙太奇 · 梦境现实",
        tagJa: "編集美・今敏デビュー",
        tagEn: "Montage · Satoshi Kon",
        titleZh: "今敏《未麻的部屋》与《星际牛仔》惊艳世界",
        titleJa: "今敏『パーフェクトブルー』と『カウボーイビバップ』",
        titleEn: "Perfect Blue & Cowboy Bebop",
        placeZh: "东京 · 杉并疯房子动画",
        placeJa: "東京・杉並（マッドハウス）",
        placeEn: "Suginami · MADHOUSE",
        coords: [139.649, 35.705],
        narrativeZh:
          "同年 2 月今敏长片处女作以虚实交错的心理剪辑震惊国际影展，4 月渡边信一郎《星际牛仔》以爵士太空西部片席卷全球深夜档。",
        narrativeJa:
          "2月に今敏が鮮烈なマッチカット編集で世界映画祭を驚愕させ、4月には渡辺信一郎『カウボーイビバップ』が深夜アニメの洗練を極めた。",
        narrativeEn:
          "Satoshi Kon stunned film festivals with reality-fracturing match cuts in February, followed in April by Shinichiro Watanabe's jazz noir classic Cowboy Bebop.",
        impactZh: "树立动画电影剪辑与成人深夜番美学标杆",
        impactJa: "映画的モンタージュと深夜アニメ美学の頂点を樹立",
        impactEn: "Set enduring benchmarks for editing & late-night artistry",
      },
    ],
  },
  {
    id: "pilgrimage-boom",
    seal: "巡",
    span: "2006—2016",
    accent: "#c45746",
    zh: "圣地巡礼浪潮与地方振兴奇迹",
    ja: "聖地巡礼ブームと地域創生の奇跡",
    en: "Rise of Anime Pilgrimage",
    kickerZh: "实景动画如何重绘日本列岛文旅地图",
    kickerJa: "実景描写が日本列島の観光地図を塗り替えた10年",
    kickerEn: "How real-world anime settings revitalized Japanese towns",
    overviewZh:
      "数字摄影与实地取景让日本街巷以纤毫毕现的光影跃上银幕。从西宫、鹫宫神社、丰乡校舍到大洗、宇治与飞驒古川，动漫从屏幕走入现实旅途，演化为现象级地方振兴模式。",
    overviewJa:
      "精密なロケーション取材により実在の町並みが物語の主役へ。西宮・鷲宮・豊郷から大洗・宇治・飛騨古川まで、アニメツーリズムが地域創生の象徴となった軌跡を辿る。",
    overviewEn:
      "Pinpoint location scouting turned everyday streets into living stages—transforming Nishinomiya, Washinomiya, Toyosato, Oarai, Uji, and Hida into beloved cultural pilgrimages.",
    chapters: [
      {
        year: 2006,
        date: "2006-04-02",
        tagZh: "先声 · 西宫北口",
        tagJa: "先駆・西宮北口",
        tagEn: "Spark · Nishinomiya",
        titleZh: "《凉宫春日的忧郁》点燃实景考据热",
        titleJa: "『涼宮ハルヒの憂鬱』と西宮の街",
        titleEn: "Haruhi Sparks Location Scouting",
        placeZh: "兵库 · 西宫市",
        placeJa: "兵庫・西宮市",
        placeEn: "Nishinomiya, Hyogo",
        coords: [135.342, 34.738],
        narrativeZh:
          "京都动画以电影级分镜高度还原西宫北口站与甲阳园坡道，全球观众借由互联网首次大规模开展“镜头对照实景”巡礼行动。",
        narrativeJa:
          "京都アニメーションが西宮北口駅や甲陽園の坂道を精緻に描写。ネット時代のファンが劇中カットと実景を照合する巡礼スタイルが一気に広がった。",
        narrativeEn:
          "Kyoto Animation's faithful rendering of Nishinomiya's plazas and hillside school ignited the internet-era wave of frame-by-frame location visits.",
        impactZh: "开启互联网时代的动漫实景比对文化",
        impactJa: "ネット連動型「舞台探訪」ムーブメントの先駆け",
        impactEn: "Launched online frame-matching anime tourism",
      },
      {
        year: 2007,
        date: "2007-04-08",
        tagZh: "定型 · 社会现象",
        tagJa: "定着・社会現象",
        tagEn: "Breakout · Shrine Boom",
        titleZh: "《幸运星》让鹫宫神社初诣突破数十万",
        titleJa: "『らき☆すた』鷲宮神社の奇跡",
        titleEn: "Lucky Star Transforms Washinomiya",
        placeZh: "埼玉 · 久喜鹫宫",
        placeJa: "埼玉・久喜市鷲宮",
        placeEn: "Washinomiya, Saitama",
        coords: [139.655, 36.1],
        narrativeZh:
          "片头鸟居与角色故乡带动关东最古老神社之一的新年参拜人数暴涨数倍，当地商工会与制作方主动合作，“圣地巡礼”一词由此载入主流词典。",
        narrativeJa:
          "OPに登場した鷲宮神社の初詣参拝客が数年で数倍へ急増。商工会と作品の協働モデルが誕生し、「聖地巡礼」が一般用語として定着した。",
        narrativeEn:
          "New Year visits to Washinomiya Shrine multiplied several-fold, creating Japan's first lasting partnership between local merchants and an anime production.",
        impactZh: "奠定“地方商工会与动漫版权”共赢范式",
        impactJa: "自治体・商工会×アニメ連携のモデルケース確立",
        impactEn: "Created the local-community anime tourism blueprint",
      },
      {
        year: 2009,
        date: "2009-04-03",
        tagZh: "共鸣 · 文化保育",
        tagJa: "共鳴・文化財保存",
        tagEn: "Heritage · School Saved",
        titleZh: "《轻音少女》守护滋贺丰乡旧校舍",
        titleJa: "『けいおん！』と豊郷小学校旧校舎群",
        titleEn: "K-On! Revitalizes Toyosato School",
        placeZh: "滋贺 · 丰乡町",
        placeJa: "滋賀・豊郷町",
        placeEn: "Toyosato, Shiga",
        coords: [136.231, 35.204],
        narrativeZh:
          "曾面临拆除争议的 1937 年沃里斯近代建筑因成为樱高轻音部原型而焕发新生，音乐室与兔龟台阶迎来源源不断的跨国访客。",
        narrativeJa:
          "保存論争を経て再生したヴォーリズ建築が桜が丘高校のモデルとして世界的に愛され、部室再現やファン交流の聖地となった。",
        narrativeEn:
          "William Merrell Vories' historic 1937 schoolhouse gained global fame as Sakuragaoka High, welcoming fans from across the world to its music room.",
        impactZh: "动画巡礼助力历史建筑保护与公共活力",
        impactJa: "アニメ巡礼が近代建築の保存・活用を後押し",
        impactEn: "Showed anime fandom sustaining historic architecture",
      },
      {
        year: 2012,
        date: "2012-10-09",
        tagZh: "振兴 · 灾后复苏",
        tagJa: "復興・町おこし",
        tagEn: "Revival · Oarai",
        titleZh: "《少女与战车》缔造大洗町灾后振兴神话",
        titleJa: "『ガールズ＆パンツァー』大洗の地域復興",
        titleEn: "Girls und Panzer Revitalizes Oarai",
        placeZh: "茨城 · 大洗町",
        placeJa: "茨城・大洗町",
        placeEn: "Oarai, Ibaraki",
        coords: [140.575, 36.313],
        narrativeZh:
          "3·11 东日本大地震后观光受挫的茨城海滨小镇大洗，因全镇街景与商店街热情联动而跃升为年度十万人级“鮟鱇祭”传奇。",
        narrativeJa:
          "東日本大震災後の観光低迷に悩んだ大洗町が、商店街ぐるみの温かい受入れにより年間10万人超が訪れる伝説的アニメの町へと再生した。",
        narrativeEn:
          "Recovering after the 2011 earthquake, Oarai's shopkeepers embraced Girls und Panzer so wholeheartedly that its annual Anglerfish Festival drew over 100,000 fans.",
        impactZh: "写入日本观光白皮书的地方创生典范",
        impactJa: "観光白書にも語り継がれる地域創生の金字塔",
        impactEn: "Celebrated nationwide as a model of post-disaster revival",
      },
      {
        year: 2015,
        date: "2015-04-08",
        tagZh: "诗意 · 宇治川畔",
        tagJa: "詩情・宇治川",
        tagEn: "Lyricism · Uji River",
        titleZh: "《吹响！上低音号》与宇治京阪步行路线",
        titleJa: "『響け！ユーフォニアム』と宇治巡礼",
        titleEn: "Sound! Euphonium Maps Uji",
        placeZh: "京都 · 宇治川与大吉山",
        placeJa: "京都・宇治川と大吉山",
        placeEn: "Uji River & Daikichiyama",
        coords: [135.806, 34.893],
        narrativeZh:
          "京都动画以本社所在地宇治为主舞台，与京阪电铁推出痛车、等身立牌与官方步行导览图，令宇治桥与久美子长椅成为温柔的青春地标。",
        narrativeJa:
          "京アニ本社の地元・宇治を舞台に京阪電車と連携した公式探訪マップを展開。宇治橋や久美子ベンチが青春音楽の聖地となった。",
        narrativeEn:
          "Set in Kyoto Animation's own hometown, official Keihan Railway maps turned Uji Bridge, Daikichiyama, and Kumiko's bench into a living musical walk.",
        impactZh: "本站「圣地巡礼」模式即收录完整宇治步行路线",
        impactJa: "本サイトの「聖地巡礼」モードで宇治ルートを体験可能",
        impactEn: "Explorable stop-by-stop in this atlas's Pilgrimage mode",
      },
      {
        year: 2016,
        date: "2016-08-26",
        tagZh: "全球 · 飞驒与新宿",
        tagJa: "世界・飛騨と新宿",
        tagEn: "Global · Hida & Tokyo",
        titleZh: "《你的名字。》引爆跨国圣地巡礼高峰",
        titleJa: "『君の名は。』世界規模の聖地巡礼へ",
        titleEn: "Your Name. Goes Worldwide",
        placeZh: "岐阜 · 飞驒古川",
        placeJa: "岐阜・飛騨古川",
        placeEn: "Hida-Furukawa, Gifu",
        coords: [137.189, 36.237],
        narrativeZh:
          "飞驒古川站天桥、诹访湖与四谷须贺神社阶梯迎来来自全球的影迷，日本政府同步启动“日本动漫圣地 88 选”，将巡礼推向世界舞台。",
        narrativeJa:
          "飛騨古川駅や四谷・須賀神社へ世界中のファンが殺到。「訪れてみたい日本のアニメ聖地88」始動とも相まって国際観光の柱となった。",
        narrativeEn:
          "Fans streamed from around the globe to Hida-Furukawa Station and Suga Shrine, propelling Japan's official Anime Tourism 88 initiative.",
        impactZh: "圣地巡礼正式跃升为日本国际文化名片",
        impactJa: "アニメツーリズムが国際文化戦略の柱へ",
        impactEn: "Elevated anime tourism into a global cultural pillar",
      },
    ],
  },
  {
    id: "global-cinema",
    seal: "冠",
    span: "2001—2024",
    accent: "#3d7ea6",
    zh: "从金熊奥斯卡到全球票房奇迹",
    ja: "世界映画史を塗り替えた日本アニメ",
    en: "Conquering World Cinema",
    kickerZh: "日本动画电影四度改写世界影史格局",
    kickerJa: "金熊賞・アカデミー賞から歴代興収400億円突破まで",
    kickerEn: "From Berlin & Oscar triumphs to historic box-office records",
    overviewZh:
      "21 世纪以来，日本动画电影一次次打破“仅限二次元”的壁垒：两座奥斯卡最佳动画长片、柏林金熊奖、404 亿日元票房纪录与全球院线同步公映，改写了世界电影产业版图。",
    overviewJa:
      "21世紀に入り、日本アニメ映画は世界の映画史を幾度も書き換えた。金熊賞・2度のアカデミー賞・404億円の興収記録・世界同時公開の軌跡を辿る。",
    overviewEn:
      "Across the 21st century, Japanese animated features captured the Golden Bear, two Academy Awards, a ¥40.4B box-office milestone, and simultaneous worldwide releases.",
    chapters: [
      {
        year: 2001,
        date: "2001-07-20",
        tagZh: "殿堂 · 金熊与奥斯卡",
        tagJa: "栄冠・金熊賞＆オスカー",
        tagEn: "Crown · Berlin & Oscar",
        titleZh: "《千与千寻》横扫柏林与奥斯卡",
        titleJa: "『千と千尋の神隠し』世界最高峰の栄誉",
        titleEn: "Spirited Away Wins Berlin & the Oscar",
        placeZh: "爱媛 · 道后温泉 / 东京小金井",
        placeJa: "愛媛・道後温泉／東京小金井",
        placeEn: "Dogo Onsen & Koganei",
        coords: [132.786, 33.852],
        narrativeZh:
          "首部斩获柏林电影节最高荣誉金熊奖的动画电影，并夺下第 75 届奥斯卡最佳动画长片，创下 316.8 亿日元日本影史纪录并保持十九年。",
        narrativeJa:
          "アニメ映画史上初のベルリン国際映画祭金熊賞と第75回アカデミー賞を同時制覇。316.8億円の歴代興収記録を19年間保持した。",
        narrativeEn:
          "The first animated film to win Berlin's Golden Bear alongside the 75th Academy Award, holding Japan's ¥31.68B box-office crown for nineteen years.",
        impactZh: "手绘动画首度登顶世界主流艺术电影最高奖",
        impactJa: "手描きアニメが世界三大映画祭の頂点に立つ",
        impactEn: "First animated feature to win a top European film festival prize",
      },
      {
        year: 2016,
        date: "2016-08-26",
        tagZh: "破圈 · 新世代旗手",
        tagJa: "飛躍・新海誠の衝撃",
        tagEn: "Breakout · Shinkai",
        titleZh: "《你的名字。》缔造亚洲与全球观影狂潮",
        titleJa: "『君の名は。』アジアと世界を席巻",
        titleEn: "Your Name. Captivates the Globe",
        placeZh: "东京 · 新宿须贺神社",
        placeJa: "東京・新宿須賀神社",
        placeEn: "Shinjuku, Tokyo",
        coords: [139.723, 35.685],
        narrativeZh:
          "新海诚携手野田洋次郎乐队与田中将贺，以 251.7 亿日元日本票房与全球 3.8 亿美元佳绩，证明“后吉卜力时代”依然能诞生现象级全民电影。",
        narrativeJa:
          "新海誠がRADWIMPSらと紡いだ物語が国内251.7億円・世界3.8億ドルを記録。ポスト・ジブリ世代による新たな国民映画の誕生を告げた。",
        narrativeEn:
          "Makoto Shinkai's comet-lit romance earned ¥25.17B domestically and $380M worldwide, proving a post-Ghibli generation could command global box offices.",
        impactZh: "开启中国、韩国与东南亚日漫剧场版热潮",
        impactJa: "東アジア・世界での日本アニメ映画興行を拡大",
        impactEn: "Ignited theatrical anime surges across Asia and beyond",
      },
      {
        year: 2020,
        date: "2020-10-16",
        tagZh: "奇迹 · 404 亿纪录",
        tagJa: "記録・404億円突破",
        tagEn: "Record · ¥40.4 Billion",
        titleZh: "《鬼灭之刃 无限列车篇》登顶全球年度票房冠军",
        titleJa: "『鬼滅の刃 無限列車編』世界興収年間1位",
        titleEn: "Mugen Train Becomes #1 Film of 2020",
        placeZh: "东京 · 浅草 / 全国院线",
        placeJa: "東京・浅草／全国公開",
        placeEn: "Asakusa & Nationwide",
        coords: [139.796, 35.714],
        narrativeZh:
          "飞碟社将数字摄影与手绘特效融合至极致，在疫情寒冬中创下日本影史前所未有的 404.3 亿日元票房，成为史上首部登顶全球年冠的非好莱坞电影。",
        narrativeJa:
          "ufotableの圧倒的映像美がコロナ禍の映画館を救い、日本映画史上初の404.3億円を突破。非ハリウッド作品初の年間世界興収1位を達成した。",
        narrativeEn:
          "ufotable's dazzling sequel shattered Japan's ceiling at ¥40.43B—becoming the first non-Hollywood film ever to finish #1 at the worldwide annual box office.",
        impactZh: "重塑全球发行商对日本动画剧场版的投入格局",
        impactJa: "日本アニメ映画の世界同時配給時代を決定づけた",
        impactEn: "Transformed worldwide theatrical distribution for anime",
      },
      {
        year: 2023,
        date: "2023-07-14",
        tagZh: "回响 · 二度夺奥",
        tagJa: "栄光・二度目のオスカー",
        tagEn: "Encore · Second Oscar",
        titleZh: "《你想活出怎样的人生》再捧奥斯卡金像",
        titleJa: "『君たちはどう生きるか』再びアカデミー賞へ",
        titleEn: "The Boy and the Heron Wins Second Oscar",
        placeZh: "东京 · 小金井 / 三鹰",
        placeJa: "東京・小金井／三鷹",
        placeEn: "Koganei & Mitaka",
        coords: [139.57, 35.696],
        narrativeZh:
          "82 岁宫崎骏零宣发上映七年手绘心血之作，与新海诚《铃芽之旅》、井上雄彦《灌篮高手》剧场版共同见证日本动画电影全面称雄全球影坛。",
        narrativeJa:
          "82歳の宮崎駿が宣伝ゼロで公開した渾身の手描き長編が第96回アカデミー賞を受賞。『すずめの戸締まり』『THE FIRST SLAM DUNK』と共に新たな頂を築いた。",
        narrativeEn:
          "Released with zero trailers in Japan, 82-year-old Miyazaki's hand-drawn meditation claimed a second Academy Award alongside global hits Suzume and The First Slam Dunk.",
        impactZh: "跨越二十二载再度加冕世界动画电影之巅",
        impactJa: "22年ぶりのアカデミー賞受賞で手描きの力を証明",
        impactEn: "Proved hand-drawn artistry's timeless global power",
      },
    ],
  },
  {
    id: "celluloid-dawn",
    seal: "萌",
    span: "1917—1945",
    accent: "#8d623b",
    zh: "浅草影院到首部长片：赛璐珞黎明",
    ja: "戦前アニメーション黎明の軌跡",
    en: "Celluloid Dawn (1917–1945)",
    kickerZh: "战前日本动画开拓者的廿八年披荆斩棘",
    kickerJa: "浅草の無声短編から日本初の長編漫画映画まで",
    kickerEn: "Twenty-eight years from silent shorts to Japan's first feature",
    overviewZh:
      "早于手塚与吉卜力半个世纪，下川凹天、幸内纯一、北山清太郎、大藤信郎与政冈宪三在无声粉笔板、千代纸剪影与手工赛璐珞上，一点点摸索出日本动画的最初火种。",
    overviewJa:
      "手塚やジブリの半世紀前、下川凹天・幸内純一・北山清太郎・大藤信郎・政岡憲三らが、黒板や千代紙、手製セル画の試行錯誤から日本アニメの火を灯した。",
    overviewEn:
      "Half a century before Ghibli, pioneers Shimokawa, Kōuchi, Kitayama, Ōfuji, and Masaoka forged Japanese animation from chalkboards, paper silhouettes, and hand-painted cels.",
    chapters: [
      {
        year: 1917,
        date: "1917-06-30",
        tagZh: "原点 · 1917 三杰",
        tagJa: "原点・1917年の三傑",
        tagEn: "Origins · 1917 Pioneers",
        titleZh: "浅草映画馆公映《钝刀》等首批国产动画",
        titleJa: "浅草で『なまくら刀』など初期短編が公開",
        titleEn: "The Dull Sword Screens in Asakusa",
        placeZh: "东京府 · 浅草映画街",
        placeJa: "東京府・浅草六区",
        placeEn: "Asakusa, Tokyo-fu",
        coords: [139.796, 35.714],
        narrativeZh:
          "1917 年被公认为日本动画诞生元年。下川凹天、北山清太郎与幸内纯一在浅草相继公映短片，幸内纯一的《钝刀》成为现存最早日本动画珍本。",
        narrativeJa:
          "1917年は日本アニメ誕生の年。下川凹天・北山清太郎・幸内純一が浅草で相次ぎ短編を公開し、幸内の『なまくら刀』は現存最古の国産アニメとして残る。",
        narrativeEn:
          "Recognized as anime's birth year, 1917 saw Shimokawa, Kitayama, and Kōuchi premiere shorts in Asakusa; Kōuchi's The Dull Sword survives as the oldest extant work.",
        impactZh: "现存珍本保存于日本国立电影资料馆",
        impactJa: "国立映画アーカイブにデジタル復元保存",
        impactEn: "Preserved digitally at the National Film Archive of Japan",
      },
      {
        year: 1933,
        date: "1933-04-13",
        tagZh: "有声 · 京都革新",
        tagJa: "トーキー・京都の革新",
        tagEn: "Sound · Kyoto Leap",
        titleZh: "政冈宪三推出日本首部有声动画",
        titleJa: "政岡憲三『力と女の世の中』初のトーキー",
        titleEn: "Japan's First Talkie Anime",
        placeZh: "京都 · 政冈映画美术研究所",
        placeJa: "京都・政岡映画美術研究所",
        placeEn: "Kyoto · Masaoka Studio",
        coords: [135.772, 35.03],
        narrativeZh:
          "“日本动画之父”政冈宪三在京都攻克声画同步与赛璐珞片工艺，推出《力与世间女子》，培养出濑尾光世等下一代核心骨干。",
        narrativeJa:
          "「日本アニメの父」政岡憲三が京都でトーキーとセル画技法を確立。『力と女の世の中』を世に送り、瀬尾光世ら次世代の名匠を育てた。",
        narrativeEn:
          "In Kyoto, 'Father of Japanese Animation' Kenzo Masaoka achieved synchronized sound and cel production, mentoring next-generation director Mitsuyo Seo.",
        impactZh: "迈入全赛璐珞与有声动画新阶段",
        impactJa: "日本アニメのセル化・トーキー化を牽引",
        impactEn: "Ushered in full cel and synchronized-sound craft",
      },
      {
        year: 1943,
        date: "1943-04-15",
        tagZh: "诗意 · 工艺高峰",
        tagJa: "抒情・戦前作画の極致",
        tagEn: "Artistry · Pre-War Peak",
        titleZh: "《蜘蛛与郁金香》展现战前抒情作画巅峰",
        titleJa: "『くもとちゅうりっぷ』戦前芸術の結晶",
        titleEn: "Spider and Tulip Sets an Artistic Standard",
        placeZh: "东京都 · 松竹动画研究所",
        placeJa: "東京都・松竹動画研究所",
        placeEn: "Tokyo-to · Shochiku Studio",
        coords: [139.76, 35.673],
        narrativeZh:
          "就在东京府改制为东京都的 1943 年，政冈宪三以音乐剧节奏与流畅水彩多层背景完成《蜘蛛与郁金香》，被公认为战前日本动画艺术最高峰。",
        narrativeJa:
          "東京府が東京都へ改組された1943年、政岡憲三が音楽的リズムと流麗な多層背景で『くもとちゅうりっぷ』を完成。戦前アニメ芸術の最高峰と讃えられる。",
        narrativeEn:
          "The same year Tokyo-fu became Tokyo-to, Masaoka crafted Spider and Tulip—widely acclaimed as the poetic pinnacle of pre-1945 Japanese animation.",
        impactZh: "奠定日后东映与吉卜力抒情美术基因",
        impactJa: "のちの東映動画・ジブリに通じる抒情美を体現",
        impactEn: "Laid the lyrical visual DNA of postwar Japanese cinema",
      },
      {
        year: 1945,
        date: "1945-04-12",
        tagZh: "长片 · 历史节点",
        tagJa: "長編・歴史的節目",
        tagEn: "Feature · Milestone",
        titleZh: "《桃太郎：海之神兵》成为首部长篇动画",
        titleJa: "『桃太郎 海の神兵』日本初の長編アニメ",
        titleEn: "Japan's First Feature-Length Anime",
        placeZh: "东京都 · 银座首映",
        placeJa: "東京都・銀座初公開",
        placeEn: "Ginza, Tokyo",
        coords: [139.765, 35.671],
        narrativeZh:
          "濑尾光世执导、片长 74 分钟，虽身处战时背景，却以细腻动物作画让少年手塚治虫在影院落泪并立下献身动画之志。",
        narrativeJa:
          "瀬尾光世監督による74分の日本初長編漫画映画。戦時下の作品ながら繊細な動物描写に若き手塚治虫が感銘を受け、アニメ制作を志す原点となった。",
        narrativeEn:
          "Mitsuyo Seo's 74-minute wartime feature moved a teenage Osamu Tezuka to tears in a theater, planting the seed that would grow into Mushi Production.",
        impactZh: "战前与战后日本动画命运交接的震撼一幕",
        impactJa: "戦前から戦後アニメ史へと志が受け継がれた瞬間",
        impactEn: "Passed the creative torch from pre-war craft to Tezuka",
      },
    ],
  },
];
