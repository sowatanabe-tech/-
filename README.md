# ホロカ対戦シミュレーター

hololive OFFICIAL CARD GAME（ホロカ）の対戦をブラウザ上でシミュレーションするWebアプリケーションです。

## 機能

- **2人対戦** - 1台のPCで2人のプレイヤーが交互に操作
- **AI対戦** - AIが自動でプレイ（優先度ベースの判断ロジック）
- **デッキ構築** - カードを選んでオリジナルデッキを作成
- **プリセットデッキ7種** - ときのそら、AZKi、兎田ぺこら、白上フブキ、さくらみこ、大空スバル、宝鐘マリン
- **リプレイ保存** - 対戦終了後にリプレイデータをテキストファイルとしてダウンロード

## 必要環境

- **Node.js** v18 以上（v20+ 推奨）
- **npm**（Node.js に付属）

Node.js がインストールされていない場合:
- **Windows**: https://nodejs.org/ からインストーラーをダウンロード、または `winget install OpenJS.NodeJS.LTS`
- **macOS**: `brew install node`
- **Linux**: `sudo apt install nodejs npm` または https://nodejs.org/ からダウンロード

## セットアップと起動

```bash
# 1. リポジトリをクローン
git clone https://github.com/soichirow/hol-card.git
cd hol-card

# 2. 依存パッケージをインストール
npm install

# 3. 開発サーバーを起動
npm run dev
```

起動すると以下のようなメッセージが表示されます:

```
  VITE v6.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

ブラウザで **http://localhost:5173/** を開くとゲームが始まります。

## その他のコマンド

```bash
# 本番用ビルド（dist/ フォルダに出力）
npm run build

# ビルド結果をプレビュー
npm run preview

# テスト実行
npm run test

# テスト（ウォッチモード）
npm run test:watch
```

## 遊び方

1. トップ画面でPlayer 1 / Player 2のデッキを選択
2. 「2人対戦」または「AI対戦」をクリック
3. マリガン画面で手札を確認し、引き直すかそのままプレイするか選択
4. 初期配置でデビューホロメンをセンター（とバック）に配置
5. ターンごとに6ステップ（リセット→ドロー→エール→メイン→パフォーマンス→エンド）で進行

### 操作方法

| ステップ | 操作 |
|---------|------|
| エール | フィールド上のホロメンをクリックしてエールを付ける |
| メイン | 手札のデビュー/spotホロメンをクリックで配置、バックのホロメンをクリックでコラボ |
| パフォーマンス | 自分のホロメン→相手のホロメンの順にクリックでアーツ攻撃 |

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| 言語 | TypeScript |
| フレームワーク | React 19 + Vite 6 |
| 状態管理 | Zustand 5 |
| スタイリング | CSS Modules |
| テスト | Vitest |

## プロジェクト構成

```
src/
├── engine/           # ゲームロジック（UIに依存しない）
│   ├── types.ts      # カード・ゲーム状態の型定義
│   ├── game.ts       # ゲーム進行管理
│   ├── effects.ts    # カード効果システム
│   ├── ai.ts         # AI対戦ロジック
│   └── replay.ts     # リプレイデータ管理
├── store/
│   └── gameStore.ts  # Zustand状態管理
├── components/       # UIコンポーネント
│   ├── Board.tsx     # 対戦フィールド全体
│   ├── PlayerField.tsx
│   ├── Card.tsx
│   ├── DeckBuilder.tsx
│   └── Zone.tsx
├── data/
│   └── sampleCards.ts # カード・デッキデータ
└── styles/
    └── board.module.css
```

## ライセンス

このプロジェクトはファンメイドの非公式シミュレーターです。
hololive OFFICIAL CARD GAME はブシロードおよびカバー株式会社の商品です。
