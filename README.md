# 日程調整アプリ

スマホ向けの日程調整Webアプリです。カレンダーから空いている日時を選び、リンクを送って相手に選んでもらうことで、全員が参加可能な日程を決められます。

## 機能

- **カレンダーから日付・時間を選択** - 複数の候補を簡単に選択
- **共有リンク** - 作成したスケジュールのリンクを相手に送る
- **名前を入力して選択** - 参加者は名前を入力し、都合の良い日程をタップで選択
- **全員参加可能な日程を自動表示** - 複数人が回答すると、全員OKの日程をハイライト表示

## 使い方

1. トップページでイベント名を入力
2. カレンダーで日付を、時間グリッドで時間を選択
3. 「作成してリンクを取得」をタップ
4. 表示されたリンクを共有（LINE、メールなど）
5. 相手がリンクを開き、名前を入力して都合の良い日程を選択
6. 「結果を見る」タブで全員参加可能な日程を確認

## インターネット上で動かす（Vercel デプロイ）

### 1. Upstash Redis のセットアップ

1. [Upstash](https://console.upstash.com/) で無料アカウントを作成
2. **Create Database** で Redis データベースを作成（リージョンは任意）
3. 作成後、**REST API** タブで以下をコピー：
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

### 2. Vercel にデプロイ

1. [Vercel](https://vercel.com/) でアカウント作成（GitHub 連携可）
2. **Add New Project** → このリポジトリをインポート
3. **Environment Variables** に以下を追加：
   - `UPSTASH_REDIS_REST_URL` = （Upstash でコピーした URL）
   - `UPSTASH_REDIS_REST_TOKEN` = （Upstash でコピーしたトークン）
4. **Deploy** をクリック

デプロイ完了後、`https://your-app.vercel.app` のような URL で世界中からアクセスできます。

### 3. ローカルで本番同様に試す

```bash
cp .env.example .env.local
# .env.local に Upstash の認証情報を記入
npm run dev
```

## ローカル開発

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

- **Redis なし**: メモリに保存（サーバー再起動で消える）
- **Redis あり** (`.env.local` に設定): Upstash に永続保存

## 技術スタック

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Upstash Redis（本番用データベース）
