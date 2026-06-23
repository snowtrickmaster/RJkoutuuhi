# 見積書作成アプリ（交通費・株式会社アールジュー版）

交通費の見積書（月日・出発地⇔到着地・人数・単価・合計・備考）をブラウザ上で作成し、
PDFとしてダウンロードできるWebアプリです。

## 機能

- 単価（往復）を入力すると、備考欄に「◯◯円(往復)」の半額を自動入力
- 交通費の合計と内税（10%など）を自動計算
- 合計金額 = 交通費の合計（内税は内訳表示）
- PDFとしてダウンロード

## 使い方

1. `index.html` をブラウザで開く（またはGitHub Pagesで公開）
2. 左パネルから宛先・案件名・交通費明細（月日・出発地・到着地・人数・単価）を入力
3. 右側のプレビューでリアルタイム確認
4. 「PDFをダウンロード」ボタンでA4サイズのPDFを保存

## GitHub Pages で公開する方法

1. このリポジトリをGitHubにプッシュ
2. リポジトリの `Settings` → `Pages`
3. Branch を `main`、フォルダを `/ (root)` に設定して `Save`
4. `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開される

※ ファイル更新後にブラウザで変化がない場合は、キャッシュが残っていることが
多いです。ハード再読み込み（Win: Ctrl+Shift+R / Mac: Cmd+Shift+R）を試してください。

## ファイル構成

```
├── index.html   # メインHTML
├── style.css    # スタイル
├── app.js       # ロジック
└── README.md
```

## 使用ライブラリ（CDN）

- [html2canvas](https://html2canvas.hertzen.com/)
- [jsPDF](https://github.com/parallax/jsPDF)
