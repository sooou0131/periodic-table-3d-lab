# 元素3Dラボ（Periodic Table & Inorganic Chemistry 3D）

全118元素（Z=1 水素 〜 Z=118 オガネソン）を **インタラクティブ周期表 ＋ 4種類のリアルタイム3Dシミュレーション ＋ 200種以上の化合物（組成式・SVG構造式・立体形状・結合方法） ＋ 無機化学/化学基礎 完全マスターガイド ＋ 3Dフラッシュカード＆暗記テスト** で徹底的に学べる静的Web学習教材です。

外部画像アセットには一切依存せず、すべての原子・軌道・結晶格子・分子モデルを **Three.js** でリアルタイム3D描画し、構造式やグラフも **SVG** で鮮明に生成します。GitHub Pages への自動デプロイ用ワークフロー（`.github/workflows/deploy.yml`）を同梱しています。

---

## 主な学習機能

### 1. インタラクティブ周期表（全118元素）
- 標準18族×7周期＋fブロック（ランタノイド57–71・アクチノイド89–103）のフル配置。
- **23種類の教育フィルタ**：典型元素・遷移元素（12族注記付き）、アルカリ金属、**アルカリ土類金属（新課程 Be〜Ra ／ 旧課程 Ca〜Ra の両対応）**、13〜18族（貴ガス＝旧称希ガス）、両性元素、半金属、希土類、白金族、貨幣金属、不動態、SCOP同素体、炎色反応、放射性元素、常温液体/気体など。
- **温度シミュレーター（0 K 〜 6000 K）**：スライダーおよびプリセット（77 K 液体窒素・298 K 常温・373 K 等）で全118元素の固体/液体/気体状態をリアルタイム可視化。
- **周期律ヒートマップ**：電気陰性度、第1イオン化エネルギー、原子半径、密度、融点、ブロック（s/p/d/f）で周期表を色分け。

### 2. 各元素の3Dシミュレーション＆5タブ解説ラボ
任意の元素をタップすると、4種類の3Dモードと5タブ解説が開きます。
- **① ボーア原子モデル 3D**：陽子・中性子パッキング原子核、K〜Q殻、内殻電子/最外殻電子の色分け、立体3D/平面切替、**代表イオンのイオン化アニメーション**、**炎色反応・貴ガス放電 3D粒子発光**。
- **② 量子電子軌道クラウド**：`s / px / py / pz / dz² / dx²-y² / dxy / dxz / dyz / f` 軌道の確率密度分布と波動関数位相（正負）を3D点群で表示。
- **③ 単体結晶・同素体 3D**：体心立方(bcc)・面心立方(fcc)・六方最密(hcp)・ダイヤモンド型・黒鉛層状・C₆₀フラーレン・斜方/単斜/ゴム状硫黄・黄リン/赤リン・二原子分子・貴ガス単原子など。
- **④ 化合物 3D モデル**：全118元素それぞれに紐づく202種の化合物・化学種を**球棒 / 空間充填(CPK)**、**非共有電子対(ローンペア)**、**極性ベクトル**、**配位結合矢印**付きで立体表示。
- **5タブ徹底解説**：基本・電子構造（貴ガス価電子0明記・同位体・発見語源）／特徴・受験重要点／化合物（組成式・示性式・SVG構造式・形状・極性・結合理由）／結晶・重要化学反応式／同族・同周期の周期律比較SVGグラフ。

### 3. 無機化学・化学基礎 完全マスターガイド（6章）
1. 族・分類・新旧課程の完全総覧（元素vs単体、同位体vs同素体、典型vs遷移、12族、アルカリ土類新旧、貴ガス）
2. 周期律・等電子イオン半径・酸化物の酸塩基・**水素化物の沸点異常SVGグラフ**
3. 化学結合・VSEPR立体構造表・4大結晶＆金属/イオン格子公式（`bcc`, `fcc`, `hcp`, `NaCl`, `CsCl`, `ZnS`）
4. SCOP同素体・炎色反応・金属のイオン化傾向（水/酸反応・不動態・トタンとブリキ）
5. 陽イオン沈殿カラーマトリクス・重要錯イオン・金属イオン系統分離フロー
6. 気体12種の実験室製法・乾燥剤NG一覧・8大工業的製法（ハーバー法・オストワルト法・接触法・ソルベー法・イオン交換膜法・ホールエルー法・高炉製鉄・電解精錬）

### 4. フラッシュカード＆暗記テスト
- **11種類の3Dフリップ・フラッシュカードデッキ**（1〜20番、1〜36番、典型、遷移、1・2族、ハロゲン・貴ガス、ランタノイド＆アクチノイド、**全118元素**、炎色/沈殿の色、化合物形状・結合、要復習カード）＋キーボードショートカット（Space / ← / →）。
- **周期表 穴埋めドリル**（記号入力・日本語名入力・範囲切替・採点・全解答表示）。
- **4択スピードクイズ**＆**周期表語呂合わせ暗記大全**。

---

## ローカル実行・開発方法

Node.js 20 以上（推奨 Node 22）の環境で以下を実行します。

```bash
# 依存パッケージのインストール
npm install

# 全118元素・202種化合物データの整合性検証
npm run validate

# 開発サーバー起動
npm run dev

# 本番用静的ビルド (dist/ に出力)
npm run build

# ビルド済み静的サイトのローカル確認
npm run preview
```

---

## GitHub リポジトリへの保存と GitHub Pages 公開手順

1. GitHub 上で新しいリポジトリ（例：`periodic-table-3d-lab`）を作成し、このローカルリポジトリを push します。
   ```bash
   git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
2. GitHub リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
3. `main` ブランチへ push されると、`.github/workflows/deploy.yml` が自動でデータ検証（`npm run validate`）とビルド（`npm run build`）を実行し、GitHub Pages に公開されます（`vite.config.js` で `base: './'` を指定しているため、プロジェクトページ URL パスでもそのまま動作します）。

---

## Cloudflare Workers (Static Assets) / Pages での公開手順

### 方法A：Cloudflare Workers + Git 連携（Workers Builds 推奨）
本リポジトリには Workers Static Assets 用の [`wrangler.jsonc`](./wrangler.jsonc)（`assets.directory: "./dist"`・`workers_dev: true`・`not_found_handling: "single-page-application"`）および `.node-version`（`22`）が含まれています。

1. [Cloudflare ダッシュボード](https://dash.cloudflare.com/) の **Workers & Pages → Create → Workers → Git リポジトリを接続** から `sooou0131/periodic-table-3d-lab` を選択します。
2. **設定 → ビルド** で以下を設定します：
   - **ビルドコマンド**: `npm run build`
   - **デプロイコマンド**: `npx wrangler deploy`
3. デプロイ完了後、Worker の **設定 → ドメインとルート** で `workers.dev` が **有効** になっていることを確認します（無効のままの場合は「有効にする」をクリックすると `*.workers.dev` URL が発行されます）。

### 方法B：Cloudflare Pages（GitHub 連携）
1. **Workers & Pages → Pages → Connect to Git** から `sooou0131/periodic-table-3d-lab` を選択します。
2. **Framework preset**: `Vite` / **Build command**: `npm run build` / **Build output directory**: `dist` を指定して **Save and Deploy** します。

### 方法C：Wrangler CLI（ローカルから直接デプロイ）
```bash
npm run build
npm run deploy:cf
```
（または Pages に手動アップロードする場合: `npx wrangler pages deploy dist --project-name=periodic-table-3d-lab`）

---

## ライセンス

MIT License ([LICENSE](./LICENSE))
