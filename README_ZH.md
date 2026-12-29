<div align="center">

# 动漫志 · Anime Atlas

<p>
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="README_JA.md">日本語</a>
</p>

<p><strong>一幅可以拖动百年时间轴、查阅跨平台评分、打卡 47 都道府县圣地并导出 GPX/KML 行程的日本动漫编年史与圣地巡礼交互图鉴（1917—2026）</strong></p>

<p><a href="https://geohu.com/anime?lang=zh"><strong>立即在线体验（中文界面）→ geohu.com/anime</strong></a></p>

<p>
  <a href="https://geohu.com/anime?lang=zh"><img src="https://img.shields.io/badge/Live%20Demo-geohu.com%2Fanime-b5452f" alt="在线体验" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-c89132.svg" alt="MIT 协议" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-111111" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149eca" alt="React 19" />
  <img src="https://img.shields.io/badge/纯静态前端-零后端%20%2F%20零密钥-3f6b53" alt="纯静态前端" />
</p>

<p>
  <strong>宣传片 · 日语 · 0:43</strong> ·
  <a href="https://www.youtube.com/watch?v=cUyktAjzHKY">在 YouTube 观看</a> ·
  <a href="https://github.com/GeorgeSama-1/anime-atlas/raw/main/assets/anime-atlas-ja.mp4">下载 MP4（1080p · 9.9 MB）</a>
</p>

</div>

https://github.com/user-attachments/assets/a1d99ca3-7ee6-4a73-8cce-17b3a952bf04

---

## 这幅动漫图鉴好玩在哪里？

补番、考据或计划去日本圣地巡礼时，你是否也曾有过这些好奇：
- *「《吹响！上低音号》的久美子长椅、《灌篮高手》的江之电平交道、《你的名字。》的飞驒古川站天桥、《命运石之门》的秋叶原无线电会馆、《EVA》的第 3 新东京市箱根，还有手塚治虫创办虫制作的练马富士见台，在日本地图上究竟怎么分布？」*
- *「从 1917 年赛璐珞实验短片、1963 年《铁臂阿童木》点燃电视动画革命、70 年代机甲浪潮、80 年代吉卜力与 OVA 巅峰、1995 年《EVA》世纪末新浪潮，到今天的全球票房奇迹，日本动画百年史如何与现实地理交织？」*
- *「哪些作品在豆瓣与 Bangumi 封神却在 IMDb 冷门（或海外口碑反超东亚）？又如何把不同作品的圣地串成自己的行程，一键导出 GPX/KML 放进手机离线导航？」*

**「动漫志（Anime Atlas）」** 将 **13,169 部动画与漫画作品**（**2,785** 部核心精编 + **10,384** 部按需扩展归档）、**2,847 条编年大事**、覆盖日本**全部 47 都道府县的 549 处考据圣地与工作室**、**708 张维基共享资源实景照**以及 **30 条主题路线与 10 条作品巡礼路线**收进同一幅宣纸浅色 / 夜间墨色双主题交互地图。全程纯静态前端——零后端、零数据库、零 API Key，克隆即跑。

---

## 核心玩法

从**编年史**沿时间轴读动画史，在**作品馆**按片名找作品或浏览海报。**圣地巡礼**提供地点和路线，**我的**保存观影记录和行程。点指南针可打开专题、大师行迹和地图测验。

![作品馆精选与海报陈列](assets/preview-library.jpg)

### 跟着作品去散步

打开 **圣地巡礼 → 按作品安排巡礼**，也可以直接搜索作品、城市或站点。选择路线后可查看各站实景、停留时间、交通和机动时间。选中途中的站点，就能从那里出发。

![跟着作品去散步](assets/preview-city-walks.jpg)

| 目的地 | 作品 | 路线 ID |
| --- | --- | --- |
| 东京 | 你的名字。 | `tokyo-yotsuya-short`, `tokyo-roppongi-halfday` |
| 飞驒古川 | 你的名字。 | `hida-station-short`, `hida-foothills-walk` |
| 宇治 | 吹响！上低音号 | `uji-riverside-short`, `uji-keihan-line-halfday`, `uji-suburbs-drive` |
| 镰仓 | 灌篮高手 | `kamakura-slumdunk-coastal` |
| 藤泽与江之岛 | 青春猪头少年 | `aobuta-fujisawa-short`, `aobuta-enoshima-halfday` |

从须贺神社阶梯打开四谷短线 · `/anime?lang=zh&mode=pilgrimage&route=tokyo-yotsuya-short&place=shinjuku`

手机上可将详情展开到半屏或全屏。点 **导航下一站** 即可在 Google 地图里查看走法。预算不含抵达起点和从终点返程的时间，出发前请确认开放时间、班次和现场通行情况。

东京、飞驒和镰仓的步行段采用 [OSRM](https://routing.openstreetmap.de/about.html) 和 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 的路网数据。宇治沿用原有的宇治川步道。换乘以虚线表示，GPX 与 KML 只将有步行数据的路段导出为轨迹。 [19 张随项目提供的巡礼实景照署名与许可](public/assets/anime/city-walks/CREDITS.md)

### 1. 拉动百年时间轴（1917—2026）：日本年号、历史版图与新干线演进

- **九大时代与年号纪年**：从「黎明草创期（1917）」一路拖动至「电视动画元年（1963）」「机甲与名作浪潮」「1995 新浪潮」直至「2026 新番」，自动换算**大正 / 昭和 / 平成 / 令和**年号并搭配专属朱砂印章。
- **日本历史版图与新干线同步演进**：地图内置 5 个历史地理阶段——涵盖战前内地府县、战后盟军占领期与北纬 30° / 27° 琉球行政分离线、1972 年冲绳复归与现代 47 都道府县；同时 **1964—2016 新干线干线**随年代逐步点亮。
- **「历史上的今天」与「同期在映」**：展开编年史侧栏顶部的**历史上的今天**速览条，一键直达当日首播的经典作品；点击**同期在映**即可查看该年份同时放送的全部动画。
- **时间轴缩放、制作社筛选与语音朗读**：拖动时间轴两端手柄聚焦任意年代区间；点击任意制作公司（如虫制作、东映动画、京都动画、吉卜力）快速筛选全系作品；支持浏览器语音朗读、浅色宣纸 / `.dark` 夜间墨色双主题与可开关季节氛围粒子动效。

> [点击直达：1963 昭和三十八年 · 《铁臂阿童木》与虫制作 →](https://geohu.com/anime?year=1963&lang=zh) · [1995 平成七年 · 世纪末新浪潮 →](https://geohu.com/anime?year=1995&lang=zh)

<p>
  <a href="https://geohu.com/anime?lang=zh">
    <img src="assets/preview-hero-zh.jpg" alt="动漫志实机界面：1917—2026 百年编年史、日本年号与历史地图、多平台评分与历史上的今天" width="100%" />
  </a>
</p>

### 2. 日本圣地巡礼图鉴：全 47 都道府县 549 处考据地点 · 30 条主题路线与 10 条作品巡礼路线

- **三类考据体系与尊重礼仪标注**：细分 **436 处作品舞台**、**51 处制作与采风地**、**62 处纪念与文化设施**，覆盖日本 47 个都道府县，支持按地区、城市、类型与「仅公开可访」筛选；对在营制作工作室清晰标注 `非公开 · 仅外部观察`。
- **详实地点档案与 708 张实景图集**：点击任意地标可查阅实景考据、制作与采风记录、交通方式、建议时长、最佳季节、编号打卡机位（直连地图）、周边顺游里程，以及全屏 **Wikimedia Commons** 实景图集灯箱（覆盖 187 处地点共 708 张实景照）。
- **30 条城市步行、铁道广域与制作史专题路线**：含内置离线高清街区瓦片的**宇治川步行线（《吹响！上低音号》）**、**镰仓·湘南江之电青春海岸线**、**岐阜飞驒·白川乡·大垣线**、**东京新宿·下北泽光影与摇滚线**、**北海道北境线**与地方动画工作室纵贯线，全部支持导出 GPX / KML。

> [点击直达：宇治川步行线（《吹响！上低音号》4 站实景街图）→](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=zh) · [镰仓高校前 1 号平交道（《灌篮高手》）→](https://geohu.com/anime?mode=pilgrimage&place=kamakura-kokomae-crossing&lang=zh)

![圣地巡礼模式 · 宇治川步行线与街区实景导览](assets/preview-pilgrimage-uji.jpg)

### 3. 巡礼护照（47 都道府县制霸）与自定义行程规划（GPX / KML 导出）

- **47 都道府县制霸地图 & 主地图足迹图层**：在任意地点档案中标记**「已巡礼打卡」**或**「想去」**，即可在护照弹窗的 **47 都道府县交互 SVG 地图**中实时点亮已制霸府县，并在主地图通过**「图层 → 巡礼足迹」**同步高亮个人足迹。
- **观影印章簿、Canvas 分享卡与 JSON 备份**：为作品盖上**「已看」**或**「想看」**印章，按百年九大时代统计观影覆盖率与最常看制作社；纯前端一键生成 `1200×675` **PNG 巡礼护照战绩分享卡**（自适应三语和浅/深主题），并支持本地 **JSON 备份导出与合并/覆盖导入**，全程零账号、零服务器。
- **自定义巡礼行程单 + 地理最优排顺 + 离线导出**：把任意圣地加入**「我的行程」**，或一键克隆 30 条精选路线二次编辑；点击**「按距离优化顺序」**自动使用最近邻 + 2-opt 算法减少折返里程，可在主地图直接预览完整行程、复制 `?trip=...` 分享给同伴，并一键导出标准 **GPX 1.1（`.gpx`）**、**KML 2.2（`.kml`，可直接导入 Google My Maps / Organic Maps）** 与 **Google Maps 多点导航**。

> [点击直达：打开巡礼护照（47 都道府县制霸）→](https://geohu.com/anime?passport=places&lang=zh) · [预览宇治自定义行程分享链接 →](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&lang=zh)

![巡礼护照 · 日本 47 都道府县制霸进度图与地区统计](assets/preview-passport.jpg)

### 4. 六大史诗专题、十位大师行迹与十二轮「舆图小试」

- **史诗专题（6 条历史大事件全脉络）**：逐章在地图上推演日本动画史六大转折点——*赛璐珞黎明（1917—1945）*、*电视动画革命与虫制作风暴*、*真实系机甲与手绘黄金巅峰*、*1995 世纪末作者新浪潮*、*圣地巡礼浪潮与地方振兴奇迹*、*从金熊奥斯卡到全球票房奇迹*，支持自动播放与弧线转场。
- **大师行迹（10 位创作者与工作室地理轨迹）**：沿时空追踪**宫崎骏、手塚治虫、庵野秀明、新海诚、京都动画、高畑勋、今敏、押井守、富野由悠季、细田守**的创作工作室与采风足迹。
- **舆图小试（12 轮盲图定位测验）**：隐去地名标注，根据动漫圣地线索（箱根、宇治、飞驒古川、镰仓、屋久岛、秋叶原、仙台、带广、大洗、秩父、本栖湖、下北泽）在地图上落针，按球面 Haversine 距离实时计分并获授**「动漫太史令 · 圣地宗师」**等封号。

> 点击直达：[1995 世纪末作者新浪潮 →](https://geohu.com/anime?story=1995-new-wave&lang=zh) · [宫崎骏创作行迹 →](https://geohu.com/anime?creator=miyazaki&lang=zh) · [京都动画巡礼史 →](https://geohu.com/anime?creator=kyoani&lang=zh)

### 5. 多维作品目录、百年产量趋势与跨平台口碑对比榜

- **13,169 部跨平台作品档案**：整合**豆瓣、IMDb、Bangumi 番组计划、AniList、MyAnimeList、TMDB 与维基百科**评分及直达链接，收录放送/公映区间、主创与声优阵容、剧情简介与高清海报灯箱。
- **百年产量与题材趋势图（1917—2026）**：在「作品馆 → 筛选与排序」内展开 12 个年代交互柱状图，可配合**题材筛选**直观观察机甲、奇幻、日常、悬疑等流派百年兴衰，点击任意年代柱即时过滤列表。
- **多平台共识榜 & 中外口碑温差榜**：支持**形式、题材、季度、原作类型、年代、已看/想看**组合筛选，内置**「多平台共识榜」**（三平台以上综合高分）、**「东亚口碑偏高」**（豆瓣/番组高于 IMDb）与**「海外口碑偏高」**（IMDb/AniList 高于东亚）一键榜单及行内评分对比徽章。

> [点击直达：打开多维作品目录与跨平台榜单 →](https://geohu.com/anime?catalog=1&lang=zh)

![夜间墨色主题 · 作品目录多平台共识榜与百年产量趋势图](assets/preview-catalog-dark.jpg)

---

## 快捷键与一键直达链接

### 快捷键一览

| 按键 / 操作 | 作用 |
| :--- | :--- |
| **`/`** 或 **`Cmd/Ctrl + K`** | 唤醒**万能搜索框**（同时检索 13,169 部作品、制作社、导演、549 处圣地、6 大专题与 10 位大师） |
| **`←` / `→`** | 切换上 / 下一编年事件、巡礼站点、专题章节或大师行迹站（`Shift + ← / →` 进退 `10` 年） |
| **`Space`（空格键）** | 自动播放 / 暂停编年史、史诗专题或大师行迹 |
| **`Esc`** | 关闭当前档案抽屉、灯箱、搜索下拉、测验或专题浮窗 |
| **`Enter`** | 在「舆图小试」模式下确认落针位置 |
| **`拖拽` / `滚轮` / `双指缩放`** | 平移与缩放矢量政区 + 地形晕渲 + 国土地理院街景地图 |

### 一键直达链接（适合分享）

点击顶栏**分享按钮**（或作品/地点/路线卡片中的分享按钮）即可一键复制当前视角的直达链接，也可直接拼接参数：

- **特定年份或作品档案**：[`?year=1995&lang=zh`](https://geohu.com/anime?year=1995&lang=zh) · [`?work=atom&lang=zh`](https://geohu.com/anime?work=atom&lang=zh) · [`?work=ghibli-chihiro&lang=zh`](https://geohu.com/anime?work=ghibli-chihiro&lang=zh) · [`?work=yourname&lang=zh`](https://geohu.com/anime?work=yourname&lang=zh) · [`?work=frieren&lang=zh`](https://geohu.com/anime?work=frieren&lang=zh)
- **圣地坐标与精选路线**：[`?mode=pilgrimage&place=uji-bridge&lang=zh`](https://geohu.com/anime?mode=pilgrimage&place=uji-bridge&lang=zh) · [`?mode=pilgrimage&place=akihabara-radio-kaikan&lang=zh`](https://geohu.com/anime?mode=pilgrimage&place=akihabara-radio-kaikan&lang=zh) · [`?mode=pilgrimage&route=uji&lang=zh`](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=zh) · [`?mode=pilgrimage&route=shonan&lang=zh`](https://geohu.com/anime?mode=pilgrimage&route=shonan&lang=zh) · [`?mode=pilgrimage&route=gifu-alps&lang=zh`](https://geohu.com/anime?mode=pilgrimage&route=gifu-alps&lang=zh)
- **分享自定义巡礼行程**：[`?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=宇治一日巡礼&lang=zh`](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=%E5%AE%87%E6%B2%BB%E4%B8%80%E6%97%A5%E5%B7%A1%E7%A4%BC&lang=zh)
- **史诗专题与大师行迹**：[`?story=tv-revolution&lang=zh`](https://geohu.com/anime?story=tv-revolution&lang=zh) · [`?story=1995-new-wave&ch=1&lang=zh`](https://geohu.com/anime?story=1995-new-wave&ch=1&lang=zh) · [`?creator=miyazaki&lang=zh`](https://geohu.com/anime?creator=miyazaki&lang=zh) · [`?creator=shinkai&lang=zh`](https://geohu.com/anime?creator=shinkai&lang=zh) · [`?creator=anno&lang=zh`](https://geohu.com/anime?creator=anno&lang=zh)
- **目录、护照与三语切换**：[`?catalog=1&lang=zh`](https://geohu.com/anime?catalog=1&lang=zh) · [`?passport=places&lang=zh`](https://geohu.com/anime?passport=places&lang=zh) · [`?lang=zh`](https://geohu.com/anime?lang=zh) · [`?lang=ja`](https://geohu.com/anime?lang=ja) · [`?lang=en`](https://geohu.com/anime?lang=en)

| 参数 | 说明 |
| :--- | :--- |
| `lang` | 界面语言：`zh`（中文）、`ja`（日语）、`en`（英语） |
| `mode` | 主工作区模式：`history`（编年史）或 `pilgrimage`（圣地巡礼） |
| `year` / `event` | 跳转时间轴至指定年份（`1917`–`2026`）或编年事件 ID |
| `work` | 打开指定作品完整档案（同时兼容核心库与扩展归档包 ID） |
| `place` | 定位并打开指定圣地详情档案 |
| `route` | 按 ID 打开主题路线或作品巡礼路线 |
| `trip` / `tripName` | 以逗号分隔的地点 ID 预览分享的自定义巡礼行程 |
| `story` / `ch` | 打开六大史诗专题（可选从 0 开始的章节序号 `ch`） |
| `creator` / `stop` | 打开十位大师创作行迹（可选从 0 开始的站点序号 `stop`） |
| `catalog=1` | 打开作品馆，在「筛选与排序」里查看榜单和年代趋势。 |
| `passport` | 直接打开巡礼护照对应标签页（`places` / `works` / `trip`） |

---

## 本地运行与部署

### 快速启动

需要 **Node.js >= 20.19**（推荐 Node 22 LTS），无需配置 `.env` 或任何外部服务：

```bash
git clone https://github.com/GeorgeSama-1/anime-atlas.git
cd anime-atlas
npm install
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)（同时支持 `/anime` 路径）。

| 常用命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地 Next.js 开发服务器 |
| `npm run build` | 构建生产静态包（`/` 与 `/anime`） |
| `npm run start` | 本地启动生产预览服务 |
| `npm run test:run` | 运行 Vitest 单元、数据目录、三语与 UI 交互测试 |
| `npm run typecheck` | 执行 TypeScript 严格类型检查（`tsc --noEmit`） |
| `npm run lint` | 执行 ESLint 检查（`--max-warnings=0`） |

### 零配置部署

项目不依赖环境变量或后端数据库，开箱即部署到 **Vercel**、**Netlify** 或任意 Node/Next.js 平台：
1. 在 [Vercel](https://vercel.com/new) 导入 [`GeorgeSama-1/anime-atlas`](https://github.com/GeorgeSama-1/anime-atlas)。
2. 保持默认 Next.js 构建配置（`npm run build`）。
3. 点击部署即可完成上线。

<details>
<summary>项目目录结构</summary>

```text
anime-atlas/
├── app/
│   ├── layout.tsx                   # 根布局、防闪烁主题与三语初始化脚本
│   ├── page.tsx                     # 根路由，渲染 <AnimeAtlas />
│   ├── globals.css                  # 字体变量（--section-serif）与视口样式
│   └── anime/
│       ├── anime-atlas.tsx          # 编年史与圣地巡礼主交互工作区
│       ├── atlas-map.tsx            # 交互式日本矢量/地形/街景地图、弧线、路线与足迹图层
│       ├── atlas-fx-canvas.tsx      # 季节氛围粒子与飞行轨迹画布
│       ├── passport-modal.tsx       # 47 都道府县护照、观影印章、分享卡与行程规划器
│       ├── passport-store.ts        # 独立 localStorage 护照与自定义行程存储
│       ├── trip-export.ts           # 路径 2-opt 优化、GPX 1.1 / KML 2.2 与 Google Maps 导出
│       ├── url-state.ts             # 深链 URL 解析、生成与防抖历史同步
│       ├── chronicle-insights.ts    # 历史上的今天、百年趋势、47 府县与跨平台评分计算
│       ├── catalog-insights.tsx     # 历史上的今天横条、年代趋势图与多维榜单筛选 UI
│       ├── chronicle.json           # 核心精编作品（2,785）与编年事件（2,847）
│       ├── places-catalog.json      # 覆盖 47 都道府县的 549 处日本动漫地点
│       ├── routes-catalog.json      # 30 条步行、铁道与制作史主题路线
│       ├── place-photos.json        # 709 条维基共享资源实景照索引
│       ├── map-shapes.json          # 日本 47 都道府县与周边矢量轮廓
│       ├── era-meta.ts              # 日本年号、作品形式、题材、季度与印章定义
│       ├── japan-geo-history.ts     # 日本历史版图分期与新干线开通数据
│       ├── creator-chronicles.ts    # 10 位动画大师与工作室创作轨迹
│       ├── story-chronicles.ts      # 6 条日本动漫史大事件全脉络
│       ├── quiz-data.ts             # 12 轮舆图小试题目与 Haversine 距离计分
│       ├── fx-store.ts              # 特效偏好独立存储
│       ├── theme-store.ts           # 浅/深双主题独立存储
│       ├── locale-sync.ts           # 三语偏好持久化与 URL 同步
│       └── __tests__/               # Vitest 单元、目录完整性、三语与 UI 测试套件
├── assets/                          # README 界面实机截图
├── public/
│   ├── assets/anime/                # 日本地形晕渲图与 25 张宇治离线街区瓦片
│   └── data/anime-bgm-archive.json  # 紧凑 v2 编码的 10,384 部按需扩展归档包
└── .github/workflows/ci.yml         # lint、typecheck、test 与 build 自动化 CI
```

</details>

---

## 数据来源、版权与开源协议

本仓库**源代码**基于 [MIT License](./LICENSE) 开源；引用的第三方元数据、外部图片与地理底图归原作者所有并遵循各自原始协议：

| 数据 / 图层 | 来源 | 协议与说明 |
| :--- | :--- | :--- |
| 源代码与界面 | 本项目原创 | [MIT License](./LICENSE) |
| 动画与漫画元数据 | 整理并交叉核对于 [Bangumi (`bgm.tv`)](https://bgm.tv/) / `bangumi/Archive`、[bangumi-data](https://github.com/bangumi-data/bangumi-data)、[AniList](https://anilist.co/) 与 [Wikidata](https://www.wikidata.org/) | 遵循原社区数据条款；作品海报于运行时从上游公开接口动态加载，不在仓库内再分发 |
| 圣地实景照片 | [Wikimedia Commons](https://commons.wikimedia.org/) | `place-photos.json` 全量 709 张实景照均附 `credit` 与 `license` 署名；[19 张随项目提供的巡礼实景照署名与许可](public/assets/anime/city-walks/CREDITS.md) |
| 地图与街区瓦片 | 参考 [日本国土地理院 (GSI)](https://maps.gsi.go.jp/development/ichiran.html)、Natural Earth 与 OpenStreetMap | 历史版图分期为教学与叙事示意性叠加 |

- **文明巡礼提醒**：标记为非公开（`public: false`）的在营动画制作工作室与私人场所仅作历史与地理脉络记录，请尊重当地居民与创作者，切勿擅自闯入非开放办公区域。
- **灵感致谢**：宣纸舆图视觉语言、大事件全脉络、大师行迹与舆图小试交互深受开源项目 [江山时序 (jiangshan-map)](https://github.com/DeanChensj/jiangshan-map) 启发。
- **参与贡献与数据校验**：欢迎查阅 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解地点/照片 JSON 规范，并在提交 PR 前运行 `npm run validate:data`（仓库同时提供 `docs/workflows/data-quality.yml` 定时巡检工作流模板，可按需启用每周自动校验）。

Copyright © 2026 George Hu。源代码采用 [MIT License](./LICENSE) 开源。
