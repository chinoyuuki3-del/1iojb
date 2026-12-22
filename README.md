# 1min Code Chat

1min.ai のAPIを使う、コーディング用AIチャットです。APIキーはブラウザに出さず、Node.jsサーバーだけに置きます。

## 起動

1. Node.js 18以上を入れる
2. このフォルダで `npm install`
3. `.env.example` をコピーして `.env` に名前を変える
4. `.env` の `ONEMIN_API_KEY=` の右に、1min.aiで作ったAPIキーを貼る
5. `npm start`
6. ブラウザで `http://localhost:3000` を開く

## 大事

- `.env` はGitHubやRenderに公開しない。Renderでは同じ名前の環境変数 `ONEMIN_API_KEY` に入れる。
- APIをHTMLだけから直接呼ぶと、キーが見えて使われるかもしれないので、このアプリはサーバー経由にしてあります。
- モデル一覧は起動後にAPIから自動取得します。
