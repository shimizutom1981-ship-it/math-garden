# にわっち 3Dずかん

「かずのにわ」のにわっち、Lv.5「わかばの しっぽ」を、同じ設計から3体に作り分けました。**まずはC案の「手をふる」と「やったね！」** を再生し、背中へ回って鞄の帯と巻き尾の根元を見てください。

![原画とA・B・Cの同一視点比較](images/comparison.webp)

| こんな場面に | モデル | GLB | 8方向 |
|---|---|---:|---|
| 原画と並べる立ち絵 | A　原画忠実版。長い葉耳と見上げる角度を重視 | [6.00 MB](models/niwatchi-A.glb) | [Aを見る](images/turntable-A.webp) |
| 小さな顔アイコン | B　かわいさ重視版。目と双葉を大きく、頬を丸く | [6.02 MB](models/niwatchi-B.glb) | [Bを見る](images/turntable-B.webp) |
| 交流や正解のごほうび | **C　立体感重視版**。葉の反り、胸と尾の厚み、毛先を強調 | [6.41 MB](models/niwatchi-C.glb) | [Cを見る](images/turntable-C.webp) |

各GLBにテクスチャ6枚と9動作を内蔵しています。1体だけでも使用できます。照明、床、背景はビューアー側にあります。

- [30.5秒の動作動画](images/niwatchi.mp4) ・ [9つのしぐさ](images/actions.webp) ・ [ジャンプの6コマ](images/jump.webp)
- [初回と最終版](images/before-after.webp) ・ [輪郭の重ね図](images/silhouettes.webp) ・ [斜め上と96・51px](images/angles-small.webp)
- [BlenderでのC案](images/cycles-C.webp) ・ [制作、改善、独立評価と検証のレポート](REPORT.md)

## 画面を開く

この実験は `experiment/niwatchi-3d` ブランチ内で完結します。公開アプリからのリンクや自動配信はありません。起動時に学習用プログラムや保存データを読み込みません。

Node.js 22.12以上とnpmを使います。リポジトリが手元にある場合は、実験ブランチの `experiments/niwatchi-3d` に移動し、次の最後の2行を実行します。

```sh
git clone --single-branch --branch experiment/niwatchi-3d https://github.com/shimizutom1981-ship-it/math-garden.git
cd math-garden/experiments/niwatchi-3d
npm ci
npm start
```

同じ端末のブラウザで [http://127.0.0.1:3000/](http://127.0.0.1:3000/) を開きます。別ポートを使う際は `npm start -- --port 3030` のように指定します。確認だけなら `npm ci --omit=dev` でも起動できます。リポジトリの `index.html` はHTTPサーバーを介してモジュールとGLBを読み込みます。

![PCの通常表示とスマートフォン幅の原画比較。縮小表示のため縦方向はスクロール部分を含む](images/viewer.webp)

| やりたいこと | 操作 |
|---|---|
| 横や背面、斜め上から見る | 画面を左右・上下にドラッグ。指でも回せます。「自動回転」はドラッグすると止まります。 |
| 表情を拡大する | 2本指を開く、ホイール、または＋／−。倍率を押すと100%に戻ります。 |
| 構図を戻す | 回転ボタンの隣の丸い矢印。向き・倍率を戻し、自動回転を止めます。 |
| 比べる | 「原画とくらべる」を押すと左が原画、右が3Dです。A/B/Cを切り替えても視点は保ちます。 |
| しぐさを見る | 9つから選んで繰り返し再生。再生中は一時停止もできます。OSの動きを減らす設定では静止状態から始まります。 |
| 形を確かめる | 5種類の背景、拡大表示、ワイヤーフレーム。網目は拡大すると見やすくなります。 |
| 数値を確認・保存する | ⓘ で読み込んだGLBの数値を確認。「GLBを保存」で現在の1体を書き出します。 |
| キーボードで使う | 3D表示にフォーカスし、矢印で回転、＋／−で拡縮、Homeで視点リセット。Escで情報や拡大表示を閉じます。 |

3Dの動作には WebGL 2 とESモジュール、通常版にはインポートマップ対応が必要です。WebGL 2を開始できない環境では、原画比較、各案の8方向、C案のしぐさ一覧、GLB保存を静止画モードで利用できます。検証した環境と実機での未確認点は [レポート](REPORT.md) に記載しています。

## オフラインで持ち出す

`npm run portable` で `.work/niwatchi-3d.html` を生成できます。Three.js、フォント、原画、3体のGLB、静止画モード用の画像を含む約30 MBの単一HTMLです。動画は別ファイルです。実行を許可するブラウザでHTMLを開きます。管理設定でローカルHTMLの実行が制限される場合は上のHTTP版を使います。

## 再生成とテスト

次のコマンドはすべて実験ディレクトリで実行します。再生成には `npm ci` とChromiumが必要です。`CHROMIUM` 環境変数、`/usr/bin/chromium`、`/usr/bin/google-chrome`、Playwright同梱版の順に選びます。ブラウザがなければ `npx playwright install chromium` を実行してください。比較図の見出しにはシステムの Noto Sans CJK JP を使います。

```sh
npm run build
npm run baseline
npm run render
npm test
npm run test:portable
```

| コマンド | 内容と出力 |
|---|---|
| `npm run build` | 原画照合、形状生成、陰影計算、キーフレーム作成、GLB書き出し、Khronos検査、別シーン再読込。`models/` と [qa/models.json](qa/models.json) を更新します。 |
| `npm run baseline` | 初回コミット `ee4a42c` のモジュールだけを `git show` で読み直し、初回の画像を `.work/baseline/` に再生成。作業ツリーの切り替えはありません。 |
| `npm run render` | ディスク上の3体から8方向、原画比較、俯瞰、縮小、しぐさ、ジャンプを生成。初回データがあれば改善前後と輪郭図も更新します。 |
| `npm test` | GLBの独立性、デスクトップ、タッチ入力、キーボード、比較、各種設定、9動作の切り替え、ダウンロード一致、静止画モードを検査。画面を `.work/ui/` に記録します。 |
| `npm run viewer-shot` | `npm test` で撮影したPCとモバイルの画面を並べて [viewer.webp](images/viewer.webp) を作ります。 |
| `npm run test:portable` | 単一HTMLを生成し、オフラインの空ページで3Dと静止画モード、外部読込の有無と保存データを検査します。 |
| `npm run geometry` | 頂点・面・境界辺・法線の向きと部品別の三角形数を [qa/geometry.json](qa/geometry.json) に記録します。 |
| `npm run benchmark` | SwiftShaderで各案を2解像度、各40フレーム描画して [qa/benchmark.json](qa/benchmark.json) を更新します。ほかの重い処理を止めて測ります。 |
| `npm run video` | FFmpegとlibx264を使用。C案の全9動作と回転を [MP4](images/niwatchi.mp4) にします。 |
| `npm run test:blender` | Blender 4.3.2のglTFインポーターで全クリップと接地を検査。結果は `.work/blender.json` です。 |
| `npm run cycles` | Blender CyclesのCPU描画で、C案にスタジオ照明を当てた3視点を作成。数分かかります。 |
| `npm run test:godot` | Godot 4.7.2のヘッドレス読み込みと再生試験。実行ファイルは `GODOT` で指定可能。結果は `.work/godot.json` です。 |
| `npm run test:engine -- firefox` | Playwright版Firefoxで3Dか静止画かを識別して比較・保存を確認。`webkit` も指定できます。対象エンジンとOSの依存ライブラリが必要です。 |

`npm run baseline` だけが初回のGit履歴を必要とします。履歴のないZIPではこの手順を省略できます。その場合は保存済みの改善前後図と輪郭図を維持し、最終版の輪郭測定を `.work/silhouettes.json` に書きます。原画の照合にはリポジトリ内の `dist/forest-art.js` と `dist/art/companions.webp` を読み取ります。元画像のハッシュが変わると自動処理を止めるため、セルと実画像を再確認してください。

## ファイルの見取り図

- [モデルの設計値](src/model.js) を起点に、[曲面と断面](src/shape.js)、[頭と表情](src/face.js)、[胴・手足・尾](src/body.js)、[葉](src/foliage.js)、[鞄](src/satchel.js) を組み立てます。
- [毛束](src/fleece.js)、[材質とテクスチャ](src/paint.js)、[近接する部位の陰影](src/occlusion.js) が表面を作ります。
- [動作](src/motion.js)、[書き出し](src/prepare.js)、[再読込検査](qa/roundtrip.js)、[撮影](qa/capture.js) は独立しています。
- [index.html](index.html)、[styles.css](styles.css)、[操作処理](src/viewer.js)、[照明とカメラ](src/studio.js) が確認画面です。
- 制作中の確認には `node scripts/look.mjs C 12,45,90` で曲面を直接、`node scripts/poses.mjs C 12 glb` で書き出した動作を5時点ずつ撮影できます。正式な比較図は `npm run render` で作ります。

にわっちの原画は本リポジトリの既存素材です。実験用に左上のセルだけを可逆形式で取り出しました。原画は比較に使い、GLBには含めていません。Three.js は [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE)、Zen Maru Gothic は [SIL Open Font License 1.1](https://github.com/googlefonts/zen-marugothic/blob/main/OFL.txt) です。単一HTMLには両方のライセンス文を含めています。
