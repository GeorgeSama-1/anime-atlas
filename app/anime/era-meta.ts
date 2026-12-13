export type AtlasLocale = "zh" | "ja" | "en";
export type EraFxTheme = "film" | "spark" | "mecha" | "comet" | "sakura";

export type EraPhase = {
  from: number;
  to: number;
  zh: string;
  ja: string;
  en: string;
};

export type EraDescriptor = {
  id: string;
  start: number;
  end: number;
  seal: string;
  zh: string;
  ja: string;
  en: string;
  hubZh: string;
  hubJa: string;
  hubEn: string;
  taglineZh: string;
  taglineJa: string;
  taglineEn: string;
  summaryZh: string;
  summaryJa: string;
  summaryEn: string;
  bandColor: string;
  fxColor: string;
  fxTheme: EraFxTheme;
  featuredStudios: string[];
  phases: EraPhase[];
};

export function pickLocale<T extends { zh: string; ja: string; en: string }>(
  item: T,
  locale: AtlasLocale,
): string {
  return item[locale];
}

const ERA_SEAL_BY_ID: Record<string, { zh: string; ja: string; en: string }> = {
  pioneer: { zh: "萌", ja: "萌", en: "17" },
  toei_tv: { zh: "彩", ja: "彩", en: "58" },
  mecha_ova: { zh: "映", ja: "映", en: "79" },
  golden_film: { zh: "焰", ja: "焔", en: "88" },
  eva_digital: { zh: "煌", ja: "煌", en: "95" },
  late_night: { zh: "星", ja: "星", en: "04" },
  pilgrimage: { zh: "巡", ja: "巡", en: "11" },
  global_cinema: { zh: "光", ja: "光", en: "16" },
  streaming: { zh: "纪", ja: "紀", en: "20s" },
};

export function getEraSeal(era: EraDescriptor, locale: AtlasLocale): string {
  const mapped = ERA_SEAL_BY_ID[era.id];
  if (mapped) return mapped[locale];
  if (locale === "en") return String(era.start).slice(2);
  if (locale === "ja") {
    if (era.seal === "纪") return "紀";
    if (era.seal === "焰") return "焔";
  }
  return era.seal;
}

export const DECADE_COLORS: Record<number, string> = {
  1910: "#8d6d53",
  1920: "#788574",
  1930: "#9d6e5e",
  1940: "#9e7c4c",
  1950: "#768f9c",
  1960: "#b15b48",
  1970: "#7b6e8e",
  1980: "#8e945f",
  1990: "#b08250",
  2000: "#6d8b92",
  2010: "#a65852",
  2020: "#9a7c4f",
};

export const ANIME_ERAS: EraDescriptor[] = [
  {
    id: "pioneer",
    start: 1917,
    end: 1949,
    seal: "萌",
    zh: "黎明草创期",
    ja: "黎明・草創期",
    en: "Celluloid Dawn",
    hubZh: "东京浅草 · 京都摄影所",
    hubJa: "東京浅草・京都撮影所",
    hubEn: "Asakusa, Tokyo · Kyoto Studios",
    taglineZh: "赛璐珞短片实验至首部长篇动画问世",
    taglineJa: "セル短編実験から日本初の長編アニメ誕生へ",
    taglineEn: "From early celluloid shorts to Japan's first feature",
    summaryZh:
      "1917 年幸内纯一《钝刀》等初期短片拉开日本动画序幕；1933 年政冈宪三推出首部有声动画《力与世间女子》，1943 年《蜘蛛与郁金香》确立赛璐珞工艺，1945 年《桃太郎：海之神兵》成为首部长篇动画电影。",
    summaryJa:
      "1917年、幸内純一『なまくら刀』など初期短編で日本アニメの幕が上がる。1933年政岡憲三による初のトーキー作品『力と女の世の中』、1943年『くもとちゅうりっぷ』を経て、1945年『桃太郎 海の神兵』で日本初の長編漫画映画が誕生した。",
    summaryEn:
      "Opened in 1917 with Jun'ichi Kōuchi's The Dull Sword; Kenzo Masaoka pioneered sound animation in 1933 and cel artistry in Spider and Tulip (1943), leading to Japan's first feature in 1945.",
    bandColor: "#8d6d53",
    fxColor: "#d9a45b",
    fxTheme: "film",
    featuredStudios: ["Toei Animation"],
    phases: [
      {
        from: 1917,
        to: 1932,
        zh: "无声短片与剪纸线画探索",
        ja: "無声短編と切り紙・線画の実験",
        en: "Silent shorts & cutout experiments",
      },
      {
        from: 1933,
        to: 1942,
        zh: "有声动画诞生与赛璐珞萌芽",
        ja: "トーキー誕生とセル画技法の発展",
        en: "First talkies & cel transition",
      },
      {
        from: 1943,
        to: 1949,
        zh: "《蜘蛛与郁金香》至首部长篇",
        ja: "『くもとちゅうりっぷ』から初長編へ",
        en: "Spider & Tulip to first feature",
      },
    ],
  },
  {
    id: "color-dawn",
    start: 1950,
    end: 1959,
    seal: "彩",
    zh: "彩色长篇时代",
    ja: "カラー長編の幕開け",
    en: "Color Feature Era",
    hubZh: "东京练马大泉 · 常盘庄",
    hubJa: "東京練馬大泉・トキワ荘",
    hubEn: "Oizumi, Nerima · Tokiwaso",
    taglineZh: "东映大泉奠基，彩色长篇动画启幕",
    taglineJa: "東映動画大泉スタジオ設立と初の総天然色長編",
    taglineEn: "Toei Oizumi lays the foundation for color features",
    summaryZh:
      "1956 年东映动画成立并于大泉建立现代长篇制片厂，1958 年推出日本首部彩色长篇动画《白蛇传》，确立团队分工体系；同时手塚治虫在常盘庄连载《铁臂阿童木》《森林大帝》，奠定战后漫画叙事语法。",
    summaryJa:
      "1956年東映動画が発足し大泉に本格スタジオを建設。1958年、日本初の総天然色長編アニメ『白蛇伝』を公開し組織的分業体制を確立。同時期にトキワ荘で手塚治虫らが戦後ストーリー漫画の文法を切り拓いた。",
    summaryEn:
      "Toei Animation founded its modern Oizumi studio and premiered Japan's first color animated feature The Tale of the White Serpent (1958), while Osamu Tezuka transformed manga storytelling at Tokiwaso.",
    bandColor: "#768f9c",
    fxColor: "#dfa45a",
    fxTheme: "film",
    featuredStudios: ["Toei Animation"],
    phases: [
      {
        from: 1950,
        to: 1955,
        zh: "战后漫画新语法与影画试验",
        ja: "戦後漫画の革新と短編映画の模索",
        en: "Postwar manga grammar & film craft",
      },
      {
        from: 1956,
        to: 1959,
        zh: "东映大泉设立与《白蛇传》首映",
        ja: "東映動画発足と『白蛇伝』公開",
        en: "Toei Oizumi & Tale of the White Serpent",
      },
    ],
  },
  {
    id: "tv-birth",
    start: 1960,
    end: 1969,
    seal: "映",
    zh: "电视动画元年",
    ja: "テレビアニメ元年",
    en: "Birth of TV Anime",
    hubZh: "东京富士见台 · 练马大泉 · 龙之子",
    hubJa: "東京富士見台・練馬大泉・タツノコ",
    hubEn: "Fujimidai · Oizumi · Tatsunoko",
    taglineZh: "虫制作与《铁臂阿童木》点燃每周电视动画浪潮",
    taglineJa: "虫プロと『鉄腕アトム』が週刊テレビアニメ時代を点火",
    taglineEn: "Mushi Production and Astro Boy ignite weekly TV anime",
    summaryZh:
      "1963 年元旦《铁臂阿童木》开播，确立 30 分钟周播有限动画商业模式；《铁人28号》《森林大帝》《魔法使莎莉》《鬼太郎》《海螺小姐》相继问世，1968 年《太阳王子霍尔斯的大冒险》则开启高畑勋与宫崎骏的剧场革命。",
    summaryJa:
      "1963年元日『鉄腕アトム』放送開始により30分週刊テレビアニメの商業モデルが確立。『鉄人28号』『ジャングル大帝』『魔法使いサリー』『ゲゲゲの鬼太郎』『サザエさん』が続き、1968年『太陽の王子 ホルスの大冒険』が高畑勲・宮崎駿時代の扉を開いた。",
    summaryEn:
      "Astro Boy's 1963 premiere established Japan's weekly 30-minute TV anime model, joined by Gigantor, Sally the Witch, Kitaro, Sazae-san, and Takahata & Miyazaki's Horus (1968).",
    bandColor: "#b15b48",
    fxColor: "#e6734f",
    fxTheme: "spark",
    featuredStudios: ["Mushi Production", "Toei Animation", "Tatsunoko Production", "Eiken"],
    phases: [
      {
        from: 1960,
        to: 1962,
        zh: "东映长篇黄金初期与电视前夜",
        ja: "東映長編初期とテレビ前夜",
        en: "Early Toei features & eve of TV",
      },
      {
        from: 1963,
        to: 1966,
        zh: "阿童木开播与彩色电视动画诞生",
        ja: "『鉄腕アトム』とカラーTVアニメ誕生",
        en: "Astro Boy & first color TV series",
      },
      {
        from: 1967,
        to: 1969,
        zh: "妖怪、运动题材与《海螺小姐》开播",
        ja: "妖怪・スポ根ブームと『サザエさん』",
        en: "Yokai, sports & Sazae-san launch",
      },
    ],
  },
  {
    id: "mecha-wave",
    start: 1970,
    end: 1979,
    seal: "焰",
    zh: "机甲与名作浪潮",
    ja: "ロボット＆名作の時代",
    en: "Mecha & Masterpiece Wave",
    hubZh: "东京上井草 · 杉并 · 练马",
    hubJa: "東京上井草・杉並・練馬",
    hubEn: "Kami-Igusa · Suginami · Nerima",
    taglineZh: "超级机器人、世界名作剧场与真实系高达崛起",
    taglineJa: "スーパーロボット、世界名作劇場、そしてガンダムの衝撃",
    taglineEn: "Super robots, World Masterpiece Theater, and Gundam",
    summaryZh:
      "70 年代迎来题材爆发：《魔神Z》《宇宙战舰大和号》《银河铁道999》掀起科幻太空热潮；《海蒂》《红发安妮》《未来少年柯南》展现细腻写实日常；1979 年《机动战士高达》与《哆啦A梦》朝日版分别开启真实系机甲与国民长青时代。",
    summaryJa:
      "70年代はジャンルが大きく拡張。『マジンガーZ』『宇宙戦艦ヤマト』『銀河鉄道999』がSFブームを巻き起こし、『アルプスの少女ハイジ』『未来少年コナン』が緻密な日常描写を開拓。1979年『機動戦士ガンダム』とテレビ朝日版『ドラえもん』が時代を刷新した。",
    summaryEn:
      "The 1970s expanded into space opera (Yamato, Mazinger Z), literary realism (Heidi, Anne, Conan), and landmark 1979 debuts Mobile Suit Gundam and Doraemon.",
    bandColor: "#7b6e8e",
    fxColor: "#78c8e8",
    fxTheme: "mecha",
    featuredStudios: ["Toei Animation", "Sunrise", "Nippon Animation", "Tokyo Movie Shinsha"],
    phases: [
      {
        from: 1970,
        to: 1973,
        zh: "鲁邦三世、魔神与剧画浪潮",
        ja: "『ルパン三世』『マジンガーZ』と劇画調",
        en: "Lupin III, Mazinger Z & gekiga",
      },
      {
        from: 1974,
        to: 1977,
        zh: "宇宙战舰大和号与世界名作剧场",
        ja: "『宇宙戦艦ヤマト』と世界名作劇場",
        en: "Space Battleship Yamato & WMT",
      },
      {
        from: 1978,
        to: 1979,
        zh: "未来少年柯南、高达与卡里奥斯特罗",
        ja: "『未来少年コナン』『ガンダム』の衝撃",
        en: "Future Boy Conan, Gundam & Cagliostro",
      },
    ],
  },
  {
    id: "golden-ova",
    start: 1980,
    end: 1989,
    seal: "煌",
    zh: "黄金盛世与录影带时代",
    ja: "黄金期とOVAブーム",
    en: "Golden Age & OVA Boom",
    hubZh: "东京小金井 · 杉并 · 吉祥寺",
    hubJa: "東京小金井・杉並・吉祥寺",
    hubEn: "Koganei · Suginami · Kichijoji",
    taglineZh: "吉卜力创立、阿基拉震撼全球与手绘作画巅峰",
    taglineJa: "ジブリ設立、『AKIRA』の世界的衝撃、手描き作画の極致",
    taglineEn: "Studio Ghibli, Akira, and the hand-drawn OVA pinnacle",
    summaryZh:
      "手绘作画达到历史高峰：1984《风之谷》促成吉卜力创立，接连诞生《天空之城》《龙猫》《萤火虫之墓》《魔女宅急便》；《超时空要塞》《龙珠》《圣斗士》《银河英雄传说》与 1988 年《阿基拉》彻底改写全球动画史。",
    summaryJa:
      "手描きセル作画が史上最高峰へ到達。1984年『風の谷のナウシカ』を経てスタジオジブリが設立され、『ラピュタ』『トトロ』『火垂るの墓』が誕生。『マクロス』『ドラゴンボール』『銀河英雄伝説』、そして1988年『AKIRA』が世界の映画史を震撼させた。",
    summaryEn:
      "Hand-drawn animation reached legendary heights: Studio Ghibli launched with Laputa and Totoro, while Macross, Dragon Ball, Legend of the Galactic Heroes, and Akira (1988) reshaped global cinema.",
    bandColor: "#8e945f",
    fxColor: "#e8b35a",
    fxTheme: "comet",
    featuredStudios: ["Studio Ghibli", "Toei Animation", "Sunrise", "MADHOUSE", "GAINAX"],
    phases: [
      {
        from: 1980,
        to: 1983,
        zh: "福星小子、超时空要塞与原创录影动画诞生",
        ja: "『うる星やつら』『マクロス』とOVA誕生",
        en: "Urusei Yatsura, Macross & first OVAs",
      },
      {
        from: 1984,
        to: 1986,
        zh: "风之谷、吉卜力创立与龙珠开播",
        ja: "『ナウシカ』・ジブリ設立・『ドラゴンボール』",
        en: "Nausicaä, Ghibli & Dragon Ball",
      },
      {
        from: 1987,
        to: 1989,
        zh: "阿基拉、龙猫、银英与飞跃巅峰",
        ja: "『AKIRA』『トトロ』『銀英伝』『トップをねらえ!』",
        en: "Akira, Totoro, LoGH & Gunbuster",
      },
    ],
  },
  {
    id: "new-wave",
    start: 1990,
    end: 1999,
    seal: "星",
    zh: "世纪末新浪潮",
    ja: "世紀末ニューウェーブ",
    en: "Millennium New Wave",
    hubZh: "东京杉并 · 箱根 · 镰仓",
    hubJa: "東京杉並・箱根・鎌倉",
    hubEn: "Suginami · Hakone · Kamakura",
    taglineZh: "福音战士与攻壳引领深夜思辨，柯南航海王启航",
    taglineJa: "『エヴァ』と『攻殻』が作家性新時代を拓き、国民的長寿作が始動",
    taglineEn: "EVA & Ghost in the Shell ignite auteur late-night anime",
    summaryZh:
      "1995 年《新世纪福音战士》与《攻壳机动队》开启作者性与哲学深度的第三次动画浪潮；《灌篮高手》《美少女战士》《名侦探柯南》《宝可梦》《星际牛仔》《幽灵公主》《航海王》与今敏《未麻的部屋》群星璀璨。",
    summaryJa:
      "1995年『新世紀エヴァンゲリオン』と『GHOST IN THE SHELL / 攻殻機動隊』が第3次アニメブームを牽引。『スラムダンク』『セーラームーン』『名探偵コナン』『ポケモン』『もののけ姫』『カウボーイビバップ』『パーフェクトブルー』『ONE PIECE』が競演した。",
    summaryEn:
      "Neon Genesis Evangelion and Ghost in the Shell (1995) sparked the third anime boom alongside Slam Dunk, Detective Conan, Pokémon, Princess Mononoke, Cowboy Bebop, Perfect Blue, and One Piece.",
    bandColor: "#b08250",
    fxColor: "#e88b5a",
    fxTheme: "comet",
    featuredStudios: ["GAINAX", "Production I.G", "Studio Ghibli", "Sunrise", "MADHOUSE"],
    phases: [
      {
        from: 1990,
        to: 1994,
        zh: "小丸子、美少女战士与灌篮高手",
        ja: "『まる子』『セーラームーン』『スラムダンク』",
        en: "Maruko, Sailor Moon & Slam Dunk",
      },
      {
        from: 1995,
        to: 1997,
        zh: "福音战士、攻壳、柯南、宝可梦与幽灵公主",
        ja: "『エヴァ』『攻殻』『コナン』『ポケモン』『もののけ姫』",
        en: "EVA, GitS, Conan, Pokémon & Mononoke",
      },
      {
        from: 1998,
        to: 1999,
        zh: "星际牛仔、玲音、数码宝贝与航海王",
        ja: "『ビバップ』『lain』『デジモン』『ONE PIECE』",
        en: "Cowboy Bebop, Lain, Digimon & One Piece",
      },
    ],
  },
  {
    id: "pilgrimage-rise",
    start: 2000,
    end: 2009,
    seal: "巡",
    zh: "深夜档与巡礼纪元",
    ja: "深夜アニメと聖地巡礼の時代",
    en: "Late-Night & Pilgrimage",
    hubZh: "京都宇治 · 东京杉并 · 中野",
    hubJa: "京都宇治・東京杉並・中野",
    hubEn: "Uji, Kyoto · Suginami · Nakano",
    taglineZh: "数字制作全面普及，圣地巡礼文化兴起",
    taglineJa: "デジタル制作への完全移行と「聖地巡礼」文化の定着",
    taglineEn: "Digital production & real-world anime pilgrimage bloom",
    summaryZh:
      "动画由赛璐珞全面迈入数字时代：《千与千寻》夺奥斯卡与金熊奖；《钢之炼金术师》《火影忍者》《死亡笔记》《反叛的鲁路修》《银魂》《化物语》风靡全球；京都动画《凉宫春日》《团子大家族》《轻音少女》将实景圣地巡礼推向大众文化。",
    summaryJa:
      "セル画からデジタル制作へ完全移行。『千と千尋の神隠し』が金熊賞とアカデミー賞を受賞し、『鋼の錬金術師』『NARUTO』『DEATH NOTE』『コードギアス』『銀魂』『化物語』が席巻。京アニ『ハルヒ』『らき☆すた』『けいおん!』が聖地巡礼を社会現象へと押し上げた。",
    summaryEn:
      "Spirited Away won the Oscar while digital craft powered Naruto, Fullmetal Alchemist, Death Note, Code Geass, Gintama, Bakemonogatari, and Kyoto Animation's pilgrimage classics.",
    bandColor: "#6d8b92",
    fxColor: "#e4838d",
    fxTheme: "sakura",
    featuredStudios: ["Kyoto Animation", "Bones", "MADHOUSE", "Studio Ghibli", "SHAFT"],
    phases: [
      {
        from: 2000,
        to: 2003,
        zh: "千与千寻、火影忍者与攻壳机动队",
        ja: "『千と千尋』『NARUTO』『攻殻S.A.C.』",
        en: "Spirited Away, Naruto & GitS SAC",
      },
      {
        from: 2004,
        to: 2006,
        zh: "虫师、凉宫春日、银魂、死亡笔记与鲁路修",
        ja: "『蟲師』『ハルヒ』『銀魂』『デスノート』『ギアス』",
        en: "Mushishi, Haruhi, Gintama, Death Note & Geass",
      },
      {
        from: 2007,
        to: 2009,
        zh: "天元突破、团子大家族、钢炼、化物语与轻音",
        ja: "『グレンラガン』『CLANNAD』『鋼錬FA』『化物語』『けいおん!』",
        en: "Gurren Lagann, CLANNAD, FMA:B, Monogatari & K-On!",
      },
    ],
  },
  {
    id: "luminous-auteur",
    start: 2010,
    end: 2019,
    seal: "光",
    zh: "光影美学与圣地盛景",
    ja: "光彩美学と聖地の隆盛",
    en: "Luminous Auteur Era",
    hubZh: "东京新宿 · 京都宇治 · 飞驒古川",
    hubJa: "東京新宿・京都宇治・飛騨古川",
    hubEn: "Shinjuku · Uji · Hida-Furukawa",
    taglineZh: "极致实景光影、宇治川与全球破圈热潮",
    taglineJa: "圧倒的な光影描写と宇治川・飛騨へ広がる巡礼地図",
    taglineEn: "Incandescent realism and global streaming breakthroughs",
    summaryZh:
      "新世代名社全面开花：《魔法少女小圆》《命运石之门》《进击的巨人》《排球少年!!》《灵能百分百》《鬼灭之刃》持续刷新热度；新海诚《你的名字。》与京阿尼《冰菓》《吹响！上低音号》《声之形》《紫罗兰永恒花园》将光影实景推至极致。",
    summaryJa:
      "新世代スタジオが躍進。『魔法少女まどか☆マギカ』『シュタインズ・ゲート』『進撃の巨人』『ハイキュー!!』『モブサイコ100』『鬼滅の刃』が世界を魅了。新海誠『君の名は。』や京アニ『氷菓』『響け! ユーフォニアム』『聲の形』が光影と実景表現の頂点を極めた。",
    summaryEn:
      "Madoka Magica, Steins;Gate, Attack on Titan, Haikyu!!, Mob Psycho 100, and Demon Slayer surged globally alongside Your Name., Hyouka, Sound! Euphonium, and Violet Evergarden.",
    bandColor: "#a65852",
    fxColor: "#ec8a95",
    fxTheme: "sakura",
    featuredStudios: ["WIT STUDIO", "Kyoto Animation", "ufotable", "CoMix Wave Films", "A-1 Pictures"],
    phases: [
      {
        from: 2010,
        to: 2012,
        zh: "小圆、命运石之门、猎人重启与冰菓",
        ja: "『まどマギ』『シュタゲ』『氷菓』『ガルパン』",
        en: "Madoka, Steins;Gate, HxH 2011 & Hyouka",
      },
      {
        from: 2013,
        to: 2015,
        zh: "进击的巨人、乒乓、排球与上低音号",
        ja: "『進撃の巨人』『ピンポン』『ハイキュー!!』『ユーフォ』",
        en: "Attack on Titan, Ping Pong, Haikyu!! & Euphonium",
      },
      {
        from: 2016,
        to: 2019,
        zh: "你的名字、紫罗兰、比宇宙更远与鬼灭",
        ja: "『君の名は。』『ヴァイオレット』『よりもい』『鬼滅の刃』",
        en: "Your Name., Violet Evergarden & Demon Slayer",
      },
    ],
  },
  {
    id: "global-resonance",
    start: 2020,
    end: 2030,
    seal: "纪",
    zh: "全球共振新时代",
    ja: "世界同時配信の新紀元",
    en: "Global Resonance",
    hubZh: "东京下北泽 · 杉并 · 川崎 · 宇治",
    hubJa: "東京下北沢・杉並・川崎・宇治",
    hubEn: "Shimokitazawa · Suginami · Kawasaki · Uji",
    taglineZh: "流媒体同步播映、电影票房破纪录与新生代爆发",
    taglineJa: "世界同時配信・歴代興収更新と新鋭クリエイターの台頭",
    taglineEn: "Global simulcasts, box-office records, and new auteurs",
    summaryZh:
      "日本动画成为全球同步文化事件：《咒术回战》《孤独摇滚！》《间谍过家家》《赛博朋克：边缘行者》《葬送的芙莉莲》《药屋少女的呢喃》《你想活出怎样的人生》《蓦然回首》《胆大党》《少女乐队的呐喊》直至 2026 新番持续突破表现边界。",
    summaryJa:
      "日本アニメは世界同時進行の文化現象へ。『呪術廻戦』『ぼっち・ざ・ろっく!』『SPY×FAMILY』『葬送のフリーレン』『薬屋のひとりごと』『君たちはどう生きるか』『ルックバック』『ダンダダン』『ガールズバンドクライ』から2026年新作まで表現の地平を広げ続けている。",
    summaryEn:
      "Anime became simultaneous global culture with Jujutsu Kaisen, Bocchi the Rock!, Spy × Family, Frieren, The Apothecary Diaries, The Boy and the Heron, Look Back, Dandadan, and 2026 premieres.",
    bandColor: "#9a7c4f",
    fxColor: "#eb9a72",
    fxTheme: "sakura",
    featuredStudios: ["MAPPA", "CloverWorks", "MADHOUSE", "Science SARU", "TRIGGER"],
    phases: [
      {
        from: 2020,
        to: 2021,
        zh: "咒术回战、无限列车、奇巧计程车与福音战士终章",
        ja: "『呪術廻戦』『無限列車編』『オッドタクシー』『シン・エヴァ』",
        en: "JJK, Mugen Train, Odd Taxi & EVA 3.0+1.0",
      },
      {
        from: 2022,
        to: 2023,
        zh: "孤独摇滚、边缘行者、芙莉莲与宫崎骏新作",
        ja: "『ぼざろ』『フリーレン』『君たちはどう生きるか』",
        en: "Bocchi, Edgerunners, Frieren & Boy and the Heron",
      },
      {
        from: 2024,
        to: 2026,
        zh: "蓦然回首、胆大党、少女乐队与 2025—2026 新潮",
        ja: "『ルックバック』『ダンダダン』『GBC』と2025–2026新潮流",
        en: "Look Back, Dandadan, GBC & 2025–2026 wave",
      },
    ],
  },
];

export function getAnimeEra(year: number): EraDescriptor {
  return (
    ANIME_ERAS.find((era) => year >= era.start && year <= era.end) ??
    ANIME_ERAS[ANIME_ERAS.length - 1]
  );
}

export function getEraPhaseIndex(era: EraDescriptor, year: number): number {
  const idx = era.phases.findIndex((p) => year >= p.from && year <= p.to);
  return idx >= 0 ? idx : era.phases.length - 1;
}

const CN_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

function toChineseNumeral(n: number): string {
  if (n <= 1) return "元";
  if (n < 10) return CN_DIGITS[n];
  if (n === 10) return "十";
  if (n < 20) return `十${CN_DIGITS[n % 10]}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${CN_DIGITS[tens]}十${ones ? CN_DIGITS[ones] : ""}`;
}

export function formatJapaneseEraYear(year: number, locale: AtlasLocale): string {
  let eraCjk: string;
  let eraEn: string;
  let num: number;

  if (year <= 1926) {
    eraCjk = "大正";
    eraEn = "Taishō";
    num = Math.max(1, year - 1911);
  } else if (year <= 1988) {
    eraCjk = "昭和";
    eraEn = "Shōwa";
    num = year - 1925;
  } else if (year <= 2018) {
    eraCjk = "平成";
    eraEn = "Heisei";
    num = year - 1988;
  } else {
    eraCjk = "令和";
    eraEn = "Reiwa";
    num = year - 2018;
  }

  if (locale === "zh") return `${eraCjk}${toChineseNumeral(num)}年`;
  if (locale === "ja") return num <= 1 ? `${eraCjk}元年` : `${eraCjk}${num}年`;
  return `${eraEn} ${num}`;
}

export const SEASON_LABELS: Record<string, { zh: string; ja: string; en: string }> = {
  WINTER: { zh: "冬番", ja: "冬アニメ", en: "Winter" },
  SPRING: { zh: "春番", ja: "春アニメ", en: "Spring" },
  SUMMER: { zh: "夏番", ja: "夏アニメ", en: "Summer" },
  FALL: { zh: "秋番", ja: "秋アニメ", en: "Fall" },
};

export function formatBroadcastSpan(
  premiere: string | undefined,
  endDate: string | undefined,
  status: string | undefined,
  locale: AtlasLocale,
): string {
  if (!premiere) return "";
  if (status === "RELEASING") {
    const ongoing =
      locale === "zh" ? "连载/放送中" : locale === "ja" ? "放送・連載中" : "Ongoing";
    return `${premiere} → ${ongoing}`;
  }
  if (endDate && endDate !== premiere) {
    return `${premiere} → ${endDate}`;
  }
  return premiere;
}

export const UJI_STOP_META: Record<
  string,
  { km: string; kmZh: string; walkMinZh: string; walkMinJa: string; walkMinEn: string }
> = {
  "keihan-uji": { km: "0.0 km", kmZh: "0.0 公里", walkMinZh: "起点", walkMinJa: "スタート", walkMinEn: "Start" },
  "uji-bridge": { km: "0.2 km", kmZh: "0.2 公里", walkMinZh: "步行约 3 分钟", walkMinJa: "徒歩約3分", walkMinEn: "~3 min walk" },
  "kumiko-bench": { km: "0.8 km", kmZh: "0.8 公里", walkMinZh: "步行约 10 分钟", walkMinJa: "徒歩約10分", walkMinEn: "~10 min walk" },
  asagiri: {
    km: "1.1 km",
    kmZh: "1.1 公里",
    walkMinZh: "步行约 15 分钟 · 终点",
    walkMinJa: "徒歩約15分・ゴール",
    walkMinEn: "~15 min · Finish",
  },
};

export const QUICK_SEARCH_CHIPS = [
  { queryZh: "新世纪福音战士", queryJa: "新世紀エヴァンゲリオン", queryEn: "Evangelion", zh: "新世纪福音战士", ja: "エヴァンゲリオン", en: "Evangelion" },
  { queryZh: "宫崎骏", queryJa: "宮崎駿", queryEn: "Miyazaki", zh: "宫崎骏", ja: "宮崎駿", en: "Miyazaki" },
  { queryZh: "庵野秀明", queryJa: "庵野秀明", queryEn: "Hideaki Anno", zh: "庵野秀明", ja: "庵野秀明", en: "Hideaki Anno" },
  { queryZh: "新海诚", queryJa: "新海誠", queryEn: "Makoto Shinkai", zh: "新海诚", ja: "新海誠", en: "Makoto Shinkai" },
  { queryZh: "京都动画", queryJa: "京都アニメーション", queryEn: "Kyoto Animation", zh: "京都动画", ja: "京都アニメーション", en: "Kyoto Animation" },
  { queryZh: "箱根", queryJa: "箱根", queryEn: "Hakone", zh: "箱根", ja: "箱根", en: "Hakone" },
  { queryZh: "葬送的芙莉莲", queryJa: "葬送のフリーレン", queryEn: "Frieren", zh: "葬送的芙莉莲", ja: "葬送のフリーレン", en: "Frieren" },
  { queryZh: "2026", queryJa: "2026", queryEn: "2026", zh: "2026 新番", ja: "2026年新作", en: "2026" },
] as const;

export const FORMAT_LABELS: Record<string, { zh: string; ja: string; en: string }> = {
  TV: { zh: "电视动画", ja: "TVアニメ", en: "TV Series" },
  Movie: { zh: "剧场版", ja: "劇場版", en: "Film" },
  OVA: { zh: "原创录影动画", ja: "OVA", en: "OVA" },
  ONA: { zh: "网络动画", ja: "Webアニメ", en: "ONA" },
  Short: { zh: "动画短片", ja: "短編", en: "Short" },
  Manga: { zh: "漫画原作", ja: "漫画原作", en: "Manga" },
};

export const SOURCE_MATERIAL_LABELS: Record<string, { zh: string; ja: string; en: string }> = {
  MANGA: { zh: "漫画改编", ja: "漫画原作", en: "Manga" },
  ORIGINAL: { zh: "原创剧本", ja: "オリジナル", en: "Original" },
  LIGHT_NOVEL: { zh: "轻小说改编", ja: "ライトノベル原作", en: "Light Novel" },
  NOVEL: { zh: "文学小说改编", ja: "小説原作", en: "Novel" },
  VISUAL_NOVEL: { zh: "视觉小说改编", ja: "ビジュアルノベル原作", en: "Visual Novel" },
  VIDEO_GAME: { zh: "电子游戏改编", ja: "ゲーム原作", en: "Video Game" },
  GAME: { zh: "游戏改编", ja: "ゲーム原作", en: "Game" },
  WEB_NOVEL: { zh: "网络小说改编", ja: "Web小説原作", en: "Web Novel" },
  PICTURE_BOOK: { zh: "绘本改编", ja: "絵本原作", en: "Picture Book" },
  MUSIC: { zh: "音乐企划", ja: "音楽原作", en: "Music" },
  OTHER: { zh: "跨媒体企划", ja: "その他原作", en: "Other" },
};

export const GENRE_LABELS: Record<string, { zh: string; ja: string; en: string }> = {
  Action: { zh: "动作", ja: "アクション", en: "Action" },
  Adventure: { zh: "冒险", ja: "冒険", en: "Adventure" },
  Comedy: { zh: "喜剧", ja: "コメディ", en: "Comedy" },
  Drama: { zh: "剧情", ja: "ドラマ", en: "Drama" },
  Fantasy: { zh: "奇幻", ja: "ファンタジー", en: "Fantasy" },
  Horror: { zh: "恐怖", ja: "ホラー", en: "Horror" },
  Mecha: { zh: "机甲", ja: "ロボット", en: "Mecha" },
  Music: { zh: "音乐", ja: "音楽", en: "Music" },
  Mystery: { zh: "悬疑", ja: "ミステリー", en: "Mystery" },
  Psychological: { zh: "心理", ja: "心理", en: "Psychological" },
  Romance: { zh: "恋爱", ja: "恋愛", en: "Romance" },
  "Sci-Fi": { zh: "科幻", ja: "SF", en: "Sci-Fi" },
  "Slice of Life": { zh: "日常", ja: "日常", en: "Slice of Life" },
  Sports: { zh: "运动", ja: "スポーツ", en: "Sports" },
  Supernatural: { zh: "奇谭", ja: "伝奇・怪異", en: "Supernatural" },
  Thriller: { zh: "惊悚", ja: "サスペンス", en: "Thriller" },
  Historical: { zh: "历史", ja: "歴史", en: "Historical" },
};
