# タップタップ
[「初音ミク『マジカルミライ 2025』」プログラミング・コンテスト](https://magicalmirai.com/2025/procon/index.html)応募作品です。<br>
Produced for [Hatsune Miku "Magical Mirai 2025" Programming Contest](https://magicalmirai.com/2025/procon/index_en.html).
<br><br>
[Click here for English](README.md)

## 重要なお知らせ：ウェブカメラモードは HTTPS または localhost 環境でのみ動作します
## 概要
Osu や Dance Evolution に影響を受けた **「タップタップ」** は、手を使って楽しめるインタラクティブなゲームです。画面に歌詞が表示されたら、手でタップしてキャッチしましょう！<br><br>
スマートフォン、タブレット、または古いノートパソコンをご使用の場合でも、カーソル／タッチモードで「タップタップ」を楽しむことができます。<br><br>
「タップタップ」は、リアルタイムでモーションキャプチャを行う最新のオンデバイス機械学習技術を使用しています。そのため、ゲームのデフォルト設定は最新のデバイスに最適化されています。ただし、古いデバイスをお使いの方でも設定を変更することで快適にプレイできます。<br><br>
特別な感謝を：ウェブカメラモードの説明画像の作成を手伝ってくれた妹の Aliza に感謝します。
<br>
<strong>補足：</strong>立ってプレイした方が操作しやすい場合がありますが、座ったままでもプレイできます。また、ゲームの動作が重い場合や正しく動作しない場合は、設定から「ポーズ検出モデル」を変更してみてください。
<br><br>
[デモビデオ](https://youtu.be/S5lHWwEp6iE)

# 対応状況
基本的には、**Chrome** ブラウザの使用を推奨します。<br>
Safari をご使用の場合は、**iOS 16 以上**が必要です。

## タッチ／カーソルモード
ほとんどの現代的なデバイスで動作します。ただし、Apple デバイスではゲームがランダムにフリーズすることがあります。

## ウェブカメラモード（デフォルト設定時）
- Apple M1 チップ搭載のフル充電された **Macbook Air**：**60 FPS** で快適に動作
- ゲーミングノートパソコン（省電力モードオフ）：約 **28 FPS** 以上（Intel Core i7 13th Gen + RTX 3050 6GB Laptop GPU）
- ミドルレンジのノートパソコン：約 **10 FPS** で動作します。`playerPosition` が `0` のままになるバグにより、アプリがクラッシュすることがあります（修正できませんでした）

# インストール
```
npm install
```

# ビルド
```
npm run build
```
ビルドされたファイルは `dist` フォルダに出力されます。

# テスト
## HTTP サーバーで起動
```
npm run start
```
## HTTPS サーバーで起動
```
npm run build
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -sha256 -days 3650 -nodes -subj "/C=SG/ST=Singapore/L=Singapore"
cd dist
python3 ../HTTPS_server.py
```

# セグメンテーションマスク用の色設定ビルダー
このコマンドを実行する前に、`.parcel-cache` を削除する必要がある場合があります。
```
npm run test4
```

# 使用している主なサードパーティ製ライブラリ／アセット
## Bulma CSS Framework  
[MITライセンス](https://github.com/jgthms/bulma/blob/main/LICENSE) のもとで提供されています。  
Bulma の詳細は [https://bulma.io/](https://bulma.io/) をご覧ください。
## jQuery  
[MITライセンス](https://github.com/jquery/jquery/blob/main/LICENSE.txt) のもとで提供されています。  
jQuery の詳細は [https://jquery.com/](https://jquery.com/) をご覧ください。
## easing-utils  
[MITライセンス](https://www.npmjs.com/package/easing-utils) のもとで提供されています。  
詳細は [https://github.com/AndrewRayCode/easing-utils](https://github.com/AndrewRayCode/easing-utils) をご覧ください。
## Google Mediapipe  
[Apache License 2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) のもとで提供されています。  
詳細は [https://ai.google.dev/edge/mediapipe/solutions/guide](https://ai.google.dev/edge/mediapipe/solutions/guide) および  
[https://github.com/google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe) をご覧ください。
## Google Font Icons  
`assets/icons` フォルダのアイコンは  
[Google Material Design Icons](https://fonts.google.com/icons) から取得されたもので、  
[Apache License Version 2.0](https://www.apache.org/licenses/LICENSE-2.0.html) のもとで提供されています。
## Yusei Magic フォント  
`assets/fonts/Yusei Magic` フォルダにあるフォントは  
[Google Fonts](https://fonts.google.com/specimen/Yusei+Magic?lang=ja_Jpan) から取得されたもので、  
[SIL Open Font License, Version 1.1](https://openfontlicense.org/open-font-license-official-text/) のもとで提供されています。
## Parcel  
[MITライセンス](https://github.com/parcel-bundler/parcel/blob/v2/LICENSE) のもとで提供されています。  
Parcel の詳細は [https://parceljs.org/](https://parceljs.org/) をご覧ください。
## parcel-reporter-static-files-copy  
[MITライセンス](https://github.com/elwin013/parcel-reporter-static-files-copy/blob/master/LICENSE) のもとで提供されています。  
詳細は [https://github.com/elwin013/parcel-reporter-static-files-copy](https://github.com/elwin013/parcel-reporter-static-files-copy) をご覧ください。
## TextAlive App API
![TextAlive](https://i.gyazo.com/thumb/1000/5301e6f642d255c5cfff98e049b6d1f3-png.png)
TextAlive App API は、音楽に合わせてタイミングよく歌詞が動くWebアプリケーション（リリックアプリ）を開発できるJavaScript用のライブラリです。
TextAlive App API について詳しくはWebサイト [TextAlive for Developers](https://developer.textalive.jp/) をご覧ください。