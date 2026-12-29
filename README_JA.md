<div align="center">

# アニメ誌 · Anime Atlas

<p>
  <a href="README.md">English</a> · <a href="README_ZH.md">简体中文</a> · <strong>日本語</strong>
</p>

<p><strong>1917 年から 2026 年までの日本アニメ・漫画百年編年史と全国 47 都道府県の聖地巡礼インタラクティブ地図 — 年表をなぞり、世界各国の評価を比較し、47 都道府県制覇手帳を塗りつぶして GPX/KML ルートを書き出せます。</strong></p>

<p><a href="https://geohu.com/anime?lang=ja"><strong>ライブデモを体験（日本語 UI）→ geohu.com/anime</strong></a></p>

<p>
  <a href="https://geohu.com/anime?lang=ja"><img src="https://img.shields.io/badge/Live%20Demo-geohu.com%2Fanime-b5452f" alt="ライブデモ" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-c89132.svg" alt="MIT ライセンス" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-111111" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149eca" alt="React 19" />
  <img src="https://img.shields.io/badge/静的フロントエンド-サーバーレス%20%2F%20APIキー不要-3f6b53" alt="純静的フロントエンド" />
</p>

<p>
  <strong>紹介映像 · 日本語 · 0:43</strong> ·
  <a href="https://www.youtube.com/watch?v=cUyktAjzHKY">YouTube で見る</a> ·
  <a href="https://github.com/GeorgeSama-1/anime-atlas/raw/main/assets/anime-atlas-ja.mp4">MP4 をダウンロード（1080p · 9.9 MB）</a>
</p>

</div>

https://github.com/user-attachments/assets/a1d99ca3-7ee6-4a73-8cce-17b3a952bf04

---

## 探索が楽しい理由

アニメを観たり、日本各地への聖地巡礼を計画したりするなかで、こんな疑問を持ったことはありませんか。
- *「『響け！ユーフォニアム』の宇治・久美子ベンチ、『スラムダンク』の鎌倉高校前踏切、『君の名は。』の飛騨古川駅跨線橋、『シュタインズ・ゲート』の秋葉原ラジオ会館、『エヴァ』の第3新東京市・箱根、そして『鉄腕アトム』を生んだ練馬・富士見台の虫プロ跡地は、日本地図の上でどう広がっているのだろう？」*
- *「1917 年の草創期短編から 1963 年の週刊 TV アニメ誕生、70 年代ロボット革命、80 年代スタジオジブリ＆OVA 黄金期、1995 年の世紀末ニューウェーブ、そして現代の世界同時配信時代まで、日本アニメの百年史はどのように歩んできたのだろう？」*
- *「中国・東アジア圏（Douban / Bangumi）と欧米圏（IMDb / AniList）で評価が大きく分かれる名作はどれだろう？ 気になる聖地を組み合わせて、そのままオフライン地図アプリで使える GPX/KML ファイルに書き出せたら便利なのに。」*

**「アニメ誌（Anime Atlas）」** は、**全 13,169 作品**（厳選コア **2,785** 作品 + オンデマンド拡張アーカイブ **10,384** 作品）、**2,847 件の編年イベント**、**全国 47 都道府県を網羅する 549 カ所の聖地・制作拠点**、**708 枚の Wikimedia Commons 実景写真**、そして **テーマ別30ルートと作品別10ルート** を、和紙ライト＆墨色ダークの 2 テーマ対応インタラクティブ地図に凝縮しました。バックエンド・データベース・API キーは一切不要の純静的フロントエンドです。

---

## 主な機能

**年表**で時代をたどり、**作品館**でタイトルやポスターから作品を探せます。**聖地巡礼**で訪問先とルートを選び、**マイ**で視聴記録と旅程を確認できます。特集・巨匠軌跡・地図クイズはコンパスから開けます。

![作品館の特選作品とポスター](assets/preview-library.jpg)

### 作品と歩く街

**聖地巡礼 → 作品別巡礼プラン** を開くか、作品名・街・スポットを検索します。写真や各地点の滞在時間、移動時間、余裕を確認し、途中の地点からもスタートできます。

![作品と歩く街](assets/preview-city-walks.jpg)

| エリア | 作品 | ルート ID |
| --- | --- | --- |
| 東京 | 君の名は。 | `tokyo-yotsuya-short`, `tokyo-roppongi-halfday` |
| 飛騨古川 | 君の名は。 | `hida-station-short`, `hida-foothills-walk` |
| 宇治 | 響け！ユーフォニアム | `uji-riverside-short`, `uji-keihan-line-halfday`, `uji-suburbs-drive` |
| 鎌倉 | スラムダンク | `kamakura-slumdunk-coastal` |
| 藤沢・江の島 | 青春ブタ野郎 | `aobuta-fujisawa-short`, `aobuta-enoshima-halfday` |

須賀神社の男坂から四谷ショートコースを開く · `/anime?lang=ja&mode=pilgrimage&route=tokyo-yotsuya-short&place=shinjuku`

スマートフォンでは詳細を半分または全画面で表示できます。**次へ案内** を押すと Google マップで経路を確認できます。所要時間は現地での目安です。出発地までの移動と帰路は別途見込み、開館時間や運行状況をご確認ください。

東京・飛騨・鎌倉の徒歩経路には [OSRM](https://routing.openstreetmap.de/about.html) と © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) のデータを使用。宇治は既存の宇治川沿いの経路です。乗り継ぎは破線で示し、GPX と KML の軌跡には徒歩区間だけを収録します。 [同梱した実景写真19枚の撮影者とライセンス](public/assets/anime/city-walks/CREDITS.md)

### 1. 百年編年史タイムライン（1917–2026）：元号・歴史地理・新幹線網

- **9 つの時代区分と和暦自動換算**：1917 年の黎明期から 1963 年『鉄腕アトム』の TV アニメ元年、ロボット＆名作期、1995 年ニューウェーブ、2026 年最新作までを自在にスクロール。**大正・昭和・平成・令和**の元号表示と時代印章を自動切り替えします。
- **歴史上の日本版図と新幹線ネットワークの伸長**：戦前期、連合国軍占領期（北緯 30° / 27° 行政分離線）、1972 年沖縄本土復帰と現代 47 都道府県までの 5 段階の地理変遷を描画し、**1964–2016 年の新幹線開業ルート**も年代に連動して点灯します。
- **「今日は何の日」＆同年放送フィルター**：サイドバー上部の**「今日は何の日」**から、今日初放送・公開された名作へワンクリックで移動。**「同年放送」**ボタンで同じ年に展開された作品を一覧できます。
- **タイムライン拡大・制作会社絞り込み・音声読み上げ**：タイムライン両端のハンドルで任意の年代を拡大でき、制作会社バッジ（虫プロ、東映アニメーション、京都アニメーション、スタジオジブリ等）から作品群を一括絞り込み可能。ブラウザー音声読み上げ、季節の演出エフェクト、ライト / `.dark` ダークテーマ切替にも対応しています。

> [ライブで試す：1963 年 昭和 38 年 · 『鉄腕アトム』と虫プロダクション →](https://geohu.com/anime?year=1963&lang=ja) · [1995 年 平成 7 年 · 世紀末ニューウェーブ →](https://geohu.com/anime?year=1995&lang=ja)

<p>
  <a href="https://geohu.com/anime?lang=ja">
    <img src="assets/preview-hero-en.jpg" alt="アニメ誌（Anime Atlas）— 1917–2026 日本アニメ百年編年史・全国聖地巡礼マップ・多サイト評価比較" width="100%" />
  </a>
</p>

### 2. 全国聖地巡礼図鑑：47 都道府県 549 スポット · テーマ別30本と作品別10本

- **3 カテゴリの検証済みデータベース**：**作品舞台 436 カ所**、**制作・取材地 51 カ所**、**記念・文化施設 62 カ所**の計 549 カ所を全国 47 都道府県にわたり収録。地域・都市・区分・公開施設フィルターに対応し、稼働中の制作スタジオ等には `非公開・外観のみ` のマナー注記を明示しています。
- **充実のスポット詳細 & 実景写真 708 枚**：各ピンをクリックすると、実景考証・制作取材記録・アクセス・所要時間目安・ベストシーズン・立ち寄りスポット・周辺聖地までの直線距離に加え、**Wikimedia Commons** の高画質実景ギャラリー（187 カ所・計 708 枚）を拡大表示できます。
- **街歩き・鉄道広域・制作史の厳選 30 ルート**：宇治市内のローカル街区タイルを収録した**宇治川散策ルート（『響け！ユーフォニアム』）**をはじめ、**鎌倉・湘南江ノ電ルート**、**岐阜・飛騨高山・白川郷**、**東京・新宿＆下北沢ルート**、**北海道北境路**、地方アニメスタジオ縦断ルートまで全 30 本を収録（全ルート GPX/KML 書き出し対応）。

> [ライブで試す：宇治川散策ルート（『響け！ユーフォニアム』全 4 地点）→](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=ja) · [鎌倉高校前 1 号踏切（『スラムダンク』）→](https://geohu.com/anime?mode=pilgrimage&place=kamakura-kokomae-crossing&lang=ja)

![聖地巡礼モード · 宇治川散策ルートと実景ガイド](assets/preview-pilgrimage-uji.jpg)

### 3. 聖地巡礼手帳（47 都道府県制覇）& マイ行程プランナー（GPX / KML）

- **47 都道府県制覇マップ & 地図上の足跡レイヤー**：各地点を**「巡礼済」**または**「行きたい」**にスタンプ登録すると、手帳モーダル内の **47 都道府県インタラクティブ SVG 地図**が朱色・金色に塗りつぶされ、メイン地図上でも**「層 → 巡礼足跡」**で自分の踏破状況をハイライト表示できます。
- **視聴スタンプ帳・シェアカード生成・JSON バックアップ**：作品に**「視聴済」「見たい」**を記録し、時代別スタンプ達成度や最多視聴スタジオを集計。HTML5 Canvas で三言語・ライト/ダーク対応の **`1200×675` PNG シェアカード**をローカル生成でき、**JSON バックアップの書き出し・統合/上書き読み込み**にも対応（アカウント登録不要）。
- **カスタム行程プランナー & オフライン出力**：549 カ所から自由に「マイ行程」へ追加したり、厳選 30 ルートを複製してカスタマイズ可能。**「距離順に最適化」**（最近傍法 + 2-opt 改善）で移動距離を自動短縮し、メイン地図でのルートプレビュー、`?trip=...` による URL 共有、さらに **GPX 1.1（`.gpx`）**・**KML 2.2（`.kml`、Google マイマップ / Organic Maps 対応）**・**Google マップ複数地点経路案内**へ出力できます。

> [ライブで試す：聖地巡礼手帳を開く →](https://geohu.com/anime?passport=places&lang=ja) · [宇治カスタム行程の共有リンクを開く →](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&lang=ja)

![聖地巡礼手帳 · 日本 47 都道府県制覇マップと地方別達成率](assets/preview-passport.jpg)

### 4. 6 大歴史特集・10 人の巨匠軌跡・12 問地図クイズ

- **歴史特集（6 大テーマ編年ストーリー）**：*戦前アニメーション黎明の軌跡*、*テレビアニメ革命と虫プロの衝撃*、*リアルロボット革命と手描き黄金期*、*1995 年・世紀末ニューウェーブ*、*聖地巡礼ブームと地域創生の奇跡*、*世界映画史を塗り替えた日本アニメ* の 6 テーマを地図上で自動再生・章立て追体験。
- **巨匠軌跡（10 人の監督・スタジオの創作地理）**：**宮崎駿・手塚治虫・庵野秀明・新海誠・京都アニメーション・高畑勲・今敏・押井守・富野由悠季・細田守**のスタジオ遍歴とロケハン地を弧線で可視化。
- **地図クイズ（全 12 問の聖地ピン留めチャレンジ）**：地名を隠した白地図にヒントからピンを落とし（箱根・宇治・飛騨古川・鎌倉・屋久島・秋葉原・仙台・帯広・大洗・秩父・本栖湖・下北沢）、Haversine 距離で採点して*「アニメ太史令・聖地宗師」*などの称号を獲得できます。

> ライブで試す：[1995 年・世紀末ニューウェーブ →](https://geohu.com/anime?story=1995-new-wave&lang=ja) · [宮崎駿の創作軌跡 →](https://geohu.com/anime?creator=miyazaki&lang=ja) · [京都アニメーション巡礼史 →](https://geohu.com/anime?creator=kyoani&lang=ja)

### 5. 多軸作品目録・百年推移グラフ & 複数サイト評価比較

- **13,169 作品のクロスプラットフォーム詳細**：**Douban・IMDb・Bangumi・AniList・MyAnimeList・TMDB・Wikipedia** のスコアと直接リンク、放送期間・話数・スタッフ・キャスト・高画質キービジュアル拡大に対応。
- **百年作品数・ジャンル推移グラフ（1917–2026）**：「作品館 → 絞り込みと並べ替え」の 12 年代棒グラフを開き、ジャンル絞り込みと組み合わせてロボット・ファンタジー・日常などの潮流変化を俯瞰。各年代バーのクリックで即座に絞り込めます。
- **総合コンセンサス & 東アジア vs 海外評価差ランキング**：**形式・ジャンル・放送季節・原作区分・年代・視聴状態**の複合フィルターに加え、**「複数サイト高評価」**・**「東アジア高評価（Douban/Bangumi > IMDb）」**・**「海外高評価（IMDb > 東アジア）」**のワンクリックランキングと比較バッジを備えています。

> [ライブで試す：作品目録と百年推移グラフを開く →](https://geohu.com/anime?catalog=1&lang=ja)

![墨色ダークテーマ · 作品目録の複数サイト高評価ランキングと百年推移グラフ](assets/preview-catalog-dark.jpg)

---

## キーボードショートカット・共有ディープリンク

### キーボードショートカット

| キー / 操作 | 動作 |
| :--- | :--- |
| **`/`** または **`Cmd/Ctrl + K`** | **横断検索ボックス**にフォーカス（13,169 作品・制作会社・監督・549 聖地・6 特集・10 巨匠を一括検索） |
| **`←` / `→`** | 前 / 次の編年イベント・巡礼ルート地点・特集章・巨匠地点へ移動（`Shift + ← / →` で `10` 年移動） |
| **`Space`** | 年表・歴史特集・巨匠軌跡の自動再生 / 一時停止 |
| **`Esc`** | 開いている詳細ドロワー・写真拡大・検索候補・クイズ・特集カードを閉じる |
| **`Enter`** | 地図クイズで配置したピンを確定 |
| **`ドラッグ` / `ホイール` / `ピンチ`** | ベクター地形・国土地理院街区タイル地図のパン＆ズーム |

### 共有できるディープリンク

上部ツールバーや各作品・聖地・ルート画面の**共有ボタン**で現在ビューの URL をそのままコピーできます。

- **年代や作品詳細へ直行**：[`?year=1995&lang=ja`](https://geohu.com/anime?year=1995&lang=ja) · [`?work=atom&lang=ja`](https://geohu.com/anime?work=atom&lang=ja) · [`?work=ghibli-chihiro&lang=ja`](https://geohu.com/anime?work=ghibli-chihiro&lang=ja) · [`?work=yourname&lang=ja`](https://geohu.com/anime?work=yourname&lang=ja) · [`?work=frieren&lang=ja`](https://geohu.com/anime?work=frieren&lang=ja)
- **聖地スポット・厳選ルート**：[`?mode=pilgrimage&place=uji-bridge&lang=ja`](https://geohu.com/anime?mode=pilgrimage&place=uji-bridge&lang=ja) · [`?mode=pilgrimage&place=akihabara-radio-kaikan&lang=ja`](https://geohu.com/anime?mode=pilgrimage&place=akihabara-radio-kaikan&lang=ja) · [`?mode=pilgrimage&route=uji&lang=ja`](https://geohu.com/anime?mode=pilgrimage&route=uji&lang=ja) · [`?mode=pilgrimage&route=shonan&lang=ja`](https://geohu.com/anime?mode=pilgrimage&route=shonan&lang=ja) · [`?mode=pilgrimage&route=gifu-alps&lang=ja`](https://geohu.com/anime?mode=pilgrimage&route=gifu-alps&lang=ja)
- **カスタム行程の共有**：[`?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=宇治散策&lang=ja`](https://geohu.com/anime?mode=pilgrimage&trip=keihan-uji,uji-bridge,kumiko-bench,asagiri&tripName=%E5%AE%87%E6%B2%BB%E6%95%A3%E7%AD%96&lang=ja)
- **歴史特集・巨匠軌跡**：[`?story=tv-revolution&lang=ja`](https://geohu.com/anime?story=tv-revolution&lang=ja) · [`?story=1995-new-wave&ch=1&lang=ja`](https://geohu.com/anime?story=1995-new-wave&ch=1&lang=ja) · [`?creator=miyazaki&lang=ja`](https://geohu.com/anime?creator=miyazaki&lang=ja) · [`?creator=shinkai&lang=ja`](https://geohu.com/anime?creator=shinkai&lang=ja) · [`?creator=anno&lang=ja`](https://geohu.com/anime?creator=anno&lang=ja)
- **目録・巡礼手帳・言語切替**：[`?catalog=1&lang=ja`](https://geohu.com/anime?catalog=1&lang=ja) · [`?passport=places&lang=ja`](https://geohu.com/anime?passport=places&lang=ja) · [`?lang=ja`](https://geohu.com/anime?lang=ja) · [`?lang=zh`](https://geohu.com/anime?lang=zh) · [`?lang=en`](https://geohu.com/anime?lang=en)

| パラメーター | 説明 |
| :--- | :--- |
| `lang` | 表示言語：`zh`（中国語）、`ja`（日本語）、`en`（英語） |
| `mode` | ワークスペース切替：`history`（年表）または `pilgrimage`（聖地巡礼） |
| `year` / `event` | 指定年（`1917`–`2026`）または出来事 ID へジャンプ |
| `work` | 作品アーカイブ詳細を開く（コア・拡張パック両対応） |
| `place` | 指定した聖地スポットへフォーカスして詳細を開く |
| `route` | テーマ別・作品別ルートを ID で開く |
| `trip` / `tripName` | カンマ区切りの地点 ID を共有カスタム行程としてプレビュー |
| `story` / `ch` | 6 大歴史特集を開く（任意の章インデックス `ch` 指定可） |
| `creator` / `stop` | 10 人の巨匠軌跡を開く（任意の地点インデックス `stop` 指定可） |
| `catalog=1` | 作品館を開きます。「絞り込みと並べ替え」でランキングと年代別の推移を確認できます。 |
| `passport` | 聖地巡礼手帳の指定タブを開く（`places` / `works` / `trip`） |

---

## ローカル実行とデプロイ

### クイックスタート

**Node.js >= 20.19**（推奨：Node 22 LTS）が必要です。環境変数 `.env` や外部サービス設定は不要です。

```bash
git clone https://github.com/GeorgeSama-1/anime-atlas.git
cd anime-atlas
npm install
npm run dev
```

ブラウザーで [http://localhost:3000](http://localhost:3000) を開きます（`/anime` でもアクセス可能）。

| コマンド | 説明 |
| :--- | :--- |
| `npm run dev` | Next.js ローカル開発サーバーを起動 |
| `npm run build` | 本番用静的バンドルをビルド（`/`・`/anime`） |
| `npm run start` | ビルド済み本番アプリを起動 |
| `npm run test:run` | Vitest ユニット・カタログ・多言語・UI テストを実行 |
| `npm run typecheck` | TypeScript 厳格型チェック（`tsc --noEmit`） |
| `npm run lint` | ESLint チェック（`--max-warnings=0`） |

### デプロイ

環境変数・バックエンド不要のため、**Vercel**・**Netlify**・各種 Node/Next.js ホスティングにそのままデプロイできます。
1. [Vercel](https://vercel.com/new) で [`GeorgeSama-1/anime-atlas`](https://github.com/GeorgeSama-1/anime-atlas) をインポート。
2. Next.js の標準ビルド設定（`npm run build`）のままデプロイ。

<details>
<summary>ディレクトリ構成</summary>

```text
anime-atlas/
├── app/
│   ├── layout.tsx                   # ルートレイアウト、テーマ・三言語の初期適用
│   ├── page.tsx                     # ルートページ（<AnimeAtlas /> を描画）
│   ├── globals.css                  # 書体トークン（--section-serif）とビューポート設定
│   └── anime/
│       ├── anime-atlas.tsx          # 編年史・聖地巡礼メインワークスペース
│       ├── atlas-map.tsx            # ベクター/地形/街区地図、弧線・ルート・足跡レイヤー
│       ├── atlas-fx-canvas.tsx      # 季節エフェクト・軌跡演出キャンバス
│       ├── passport-modal.tsx       # 47 都道府県手帳、視聴記録、シェアカード＆行程管理
│       ├── passport-store.ts        # ローカル保存用パスポート・マイ行程ストア
│       ├── trip-export.ts           # 2-opt 経路最適化、GPX 1.1 / KML 2.2 / Google マップ出力
│       ├── url-state.ts             # ディープリンク解析・生成・デバウンス URL 同期
│       ├── chronicle-insights.ts    # 今日は何の日・年代推移・47 府県・複数サイト比較集計
│       ├── catalog-insights.tsx     # 今日は何の日バー・年代グラフ・目録高度フィルター UI
│       ├── chronicle.json           # コア作品（2,785）・編年イベント（2,847）
│       ├── places-catalog.json      # 全国 47 都道府県 549 カ所の聖地・制作拠点データ
│       ├── routes-catalog.json      # 街歩き・鉄道・制作史の厳選 30 ルート
│       ├── place-photos.json        # 709 枚の Wikimedia Commons 実景写真インデックス
│       ├── map-shapes.json          # 日本 47 都道府県・周辺海岸線ベクター形状
│       ├── era-meta.ts              # 元号換算・形式・ジャンル・季節・印章メタデータ
│       ├── japan-geo-history.ts     # 歴史版図フェーズ・新幹線開通データ
│       ├── creator-chronicles.ts    # 10 人の巨匠・スタジオ軌跡
│       ├── story-chronicles.ts      # 6 大歴史特集データ
│       ├── quiz-data.ts             # 全 12 問の地図クイズと Haversine 採点
│       ├── fx-store.ts              # 演出エフェクト設定ストア
│       ├── theme-store.ts           # ライト/ダークテーマ設定ストア
│       ├── locale-sync.ts           # 三言語切替の永続化と URL 同期
│       └── __tests__/               # Vitest ユニット・データ検証・多言語・UI テスト
├── assets/                          # README 用スクリーンショット
├── public/
│   ├── assets/anime/                # 日本陰影起伏図＆宇治ローカル街区タイル 25 枚
│   └── data/anime-bgm-archive.json  # 10,384 作品のコンパクト v2 拡張アーカイブ
└── .github/workflows/ci.yml         # lint / typecheck / test / build の CI パイプライン
```

</details>

---

## データ出典・クレジット・ライセンス

本リポジトリの**ソースコード**は [MIT License](./LICENSE) のもとで公開しています。参照している外部メタデータ・写真・地理データは各提供元のライセンス・規約に従います。

| 対象 | 出典 | ライセンス・注記 |
| :--- | :--- | :--- |
| ソースコード・UI | 本プロジェクト | [MIT License](./LICENSE) |
| アニメ・漫画メタデータ | [Bangumi (`bgm.tv`)](https://bgm.tv/) / `bangumi/Archive`・[bangumi-data](https://github.com/bangumi-data/bangumi-data)・[AniList](https://anilist.co/)・[Wikidata](https://www.wikidata.org/) より整理・突合 | 各コミュニティの利用規約に従います。ポスター画像は実行時に上流公開 API から動的に読み込み、リポジトリには同梱しません |
| 聖地の実景写真 | [Wikimedia Commons](https://commons.wikimedia.org/) | `place-photos.json` 全 709 枚に `credit`・`license` を明記；[同梱した実景写真19枚の撮影者とライセンス](public/assets/anime/city-walks/CREDITS.md) |
| 地図・街区タイル | [国土地理院 (GSI)](https://maps.gsi.go.jp/development/ichiran.html)・Natural Earth・OpenStreetMap を参照 | 歴史上の領土・行政区分表示は学習用の概略オーバーレイです |

- **聖地巡礼マナーのお願い**：非公開（`public: false`）と明記された稼働中のアニメ制作スタジオや私有地は、歴史・地理的文脈の記録として収録しています。地域住民や現場のスタッフの方々への配慮を忘れず、立ち入り禁止区域へ侵入しないでください。
- **インスピレーション**：和紙地図の意匠、歴史特集、人物軌跡、地図クイズのインタラクション設計は [江山时序 (jiangshan-map)](https://github.com/DeanChensj/jiangshan-map) から大きな着想を得ています。
- **コントリビュート・データ検証**：データ形式や写真クレジット規約は [CONTRIBUTING.md](./CONTRIBUTING.md) をご覧ください。PR 前に `npm run validate:data` で検証できます（週次チェック用のワークフローテンプレートは `docs/workflows/data-quality.yml` に同梱しています）。

Copyright © 2026 George Hu. ソースコードは [MIT License](./LICENSE) で公開しています。
