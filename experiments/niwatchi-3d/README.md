# にわっち 3Dずかん

**採用モデルはLv.5「わかばの しっぽ」のC案です。** スマートフォンでの試遊には [C 軽量版（1.99 MB）](models/niwatchi-C-lite.glb)、毛先や葉脈の拡大確認には [C 高精細版（6.41 MB）](models/niwatchi-C.glb) を選べます。A・B・Cの3デザイン、GLBはCの4種類を含めて6ファイルです。

## にわっちの試着室

Lv.5「わかばの しっぽ」の C-life に、本編の [FlowerCatalog](../../dist/flower-catalog.js) で身につけられる全229点を装着できます。帽子33、髪飾り28、顔17、首飾り23、服42、きぐるみ19、背中23、持ち物32、光12。家具・壁紙・床とおみやげは部屋用です。

### 試着方法

このディレクトリで Node 22.12 以降を使い、初回は `npm ci`、続けて `npm run wardrobe` を実行します。生成物は配信対象外の `.work/` に置きます。

- **単体で試着**　`.work/wardrobe.html` を WebGL 2 対応ブラウザで開きます。通信なしで全点を試せます。左右にドラッグして一周、4つのポーズ、拡大、写真の保存に対応します。装着中の小さい絵を押すとその品の高さを調整できます。検索は全種類が対象です。再読み込みで初期状態に戻ります。
- **ゲームで試着**　`python3 -m http.server 3030 --bind 127.0.0.1 --directory .work/game` を起動し、テスト用のブラウザプロファイルで [おみせ・きせかえ](http://127.0.0.1:3030/) を開きます。「わかばの しっぽ」の装備プレビューでは3Dと2Dを切り替えられます。他の成長段階は元の2Dを保ち、Lv.5の試着室を別に開けます。3D読み込み中・非対応時も元のプレビューを残します。
- **試着と所持品**　ゲームから試着室に渡すのは装備IDのみです。試着室は所持品、コイン、セーブデータを変更しません。購入や実際の装備は閉じてからゲーム内で操作します。通常の `dist` には試着室のバンドルを追加しません。公開ゲームへの切り替えは別途判断します。

### 生成と検査

`npm run test:wardrobe` で Chromium の全件検査とゲームでの試着操作を実行します。`npm run wardrobe:export` で単体装備を `.work/accessories/<slot>/<id>.glb`、対応表を同ディレクトリ直下の `manifest.json`、9種類の装着一覧を `.work/<slot>.png` に出力します。GLBは各装備を単独で着けたときの標準位置です。ルートに取り付け先の名前と静止時のワールド変換を持たせています。C-lifeに再装着する場合は、各ルート直下の装備グループを同名の関節へローカル変換を保って移します。きぐるみは胴体と頭の2か所です。

[立体化処理](src/wardrobe/fabric.js)はゲームのSVGの輪郭と色を読み、輪郭からの距離に応じて表裏を膨らませ、縁をつないで厚みを付けます。[装備ごとの形状](src/wardrobe/cuts.js)には、目の間隔、葉の付け根、前足の握り位置、胴の断面を使います。服は背面の配色を補い、きぐるみはフードと胴を分けています。[重ね着処理](src/wardrobe/outfit.js)では、顔とリボンをフードに合わせ、首飾りを服の厚みだけ前に出します。重なりを減らすため、服・首飾りでかばん、帽子で芽、きぐるみで芽と葉の耳、マントでしっぽを隠します。

検査では25動作を各43%時点でサンプリングし、装備の基点と関節の対応を確認します。光以外の217点は静止時に装備の頂点を抽出し、対応する体表への最短距離がモデル内1単位以内かも検査します。光は意図して体から離しています。最短距離は接点の有無をみる目安です。全フレームの貫通、重ね着の全組み合わせ、布の変形、他の成長段階の形状、スマートフォン実機の速度と表示は別の検証が必要です。

## 第3回　にわっちの りんごやさん

[おみせを開く](http://127.0.0.1:3000/orchard.html) ・ [声の聞き比べ（22秒）](images/orchard-voices.mp4) ・ [声付きの試遊動画（58秒）](images/orchard.mp4) ・ [おみせ版GLB](models/niwatchi-C-orchard.glb) ・ [制作・検証レポート](ORCHARD.md)

![にわっちの注文、10のまとまり、正解したときの笑顔](images/orchard.webp)

[起動手順](#画面を開く)に従い、にわっちが頼んだ数だけ木箱のりんごをかごへ入れます。りんごをタップするか、指で運んで「できた」を押してください。にわっちに触れると注文を声で聞けます。迷ったら「おてほん」で1個だけ一緒に動かしてみましょう。

- [かぞえる](http://127.0.0.1:3000/orchard.html)・[たしざん](http://127.0.0.1:3000/orchard.html?course=add)・[ひきざん](http://127.0.0.1:3000/orchard.html?course=take)・[10をつくる](http://127.0.0.1:3000/orchard.html?course=ten)の4コース。1回3問で「もういちど」を押すと別の3問に替わります。[4画面で比較](images/orchard-courses.webp)できます。
- 声はタップした端末で再生します。短い画面の言葉を「りんごを3個、かごに入れてね」などと話します。連続で動かすと、今の数を読み終えてから最新の数を伝えます。詳しくは[声と読み方の変更](ORCHARD.md#合成音声)を参照してください。
- [おみせ版の図鑑](http://127.0.0.1:3000/index.html?orchard=1)で、両手とりんごの位置や9つのしぐさを360度確認できます。声を聞くには「おみせへ」を押します。
- 回答やスタンプは開いているページ内だけで保持します。音は最初はオフです。利用者名、マイク、クラウド音声APIは使いません。

## 第2回　にわっちに命を吹き込む

[ふれあいを開く](http://127.0.0.1:3000/life.html) ・ [音付きの実演動画（48秒）](images/life.mp4) ・ [25動作入りGLB](models/niwatchi-C-life.glb) ・ [制作と検証の記録](LIFE.md)

![なでたときの笑顔、居眠り、3問続けて正解したときのジャンプ](images/life.webp)

サーバーを[起動](#画面を開く)し、図鑑の「ふれあい」を押します。頭を左右になでたり、葉の耳や手に触れたり、ちょうちょを指で動かしたりしてみてください。何も触らず約1分見守ると、頬をふき、近くまで来て、やがて眠ります。音は最初はオフです。「？」で部位ごとのボタンと「うごきを へらす」を選べます。

[しぐさ版の図鑑](http://127.0.0.1:3000/index.html?life=1) では「＋16のしぐさ」から追加動作を選べます。指やマウスで回して横や後ろからも見てください。「GLBを保存」で選んだモデルを持ち出せます。

## 第1回　モデルと数遊び

[試遊動画を見る（19秒）](images/play.mp4) ・ [Cの画質比較](images/mobile.webp) ・ [検証レポート](REPORT.md) ・ [Godotでの比較](images/godot.webp)

![にわっちと かずあそび。最初の問題、どんぐりを数えている途中、全問正解](images/play.webp)

## にわっちと かずあそび

ずかんの「あそぶ」か、起動後に [試遊画面](http://127.0.0.1:3000/#play) を開いてください。りんご、どんぐり、いちごを1〜5個の範囲で数える3問です。数えた順に番号がつき、同じ実を何度触っても1個です。直接答えを選ぶこともできます。数え直すときは首をかしげ、正解するとにわっちが跳ねて、星が1つ付きます。制限時間や減点はありません。

- 試遊時は画面幅を問わずC軽量版を使います。WebGL 2が使えないときは同じGLBから撮った4種類の姿勢を切り替えます。端末の「動きを減らす」設定も尊重します。
- 右上の「ずかんへ」またはEscで、入る前のモデル、画質、向き、倍率、背景や動作に戻ります。回答や進捗は保存しません。「数の庭」本体や利用者の記録と接続しない独立した試作です。

## モデルを選ぶ

![原画とA・B・Cの同一視点比較](images/comparison.webp)

| こんな場面に | モデル | GLB | 8方向 |
|---|---|---:|---|
| 原画と並べる立ち絵 | A　原画忠実版。長い葉耳と見上げる角度を重視 | [6.00 MB](models/niwatchi-A.glb) | [Aを見る](images/turntable-A.webp) |
| 小さな顔アイコン | B　かわいさ重視版。目と双葉を大きく、頬を丸く | [6.02 MB](models/niwatchi-B.glb) | [Bを見る](images/turntable-B.webp) |
| 大きく表示して鑑賞 | **C　立体感重視版・高精細**。葉の反り、胸と尾の厚み、毛先を強調 | [6.41 MB](models/niwatchi-C.glb) | [Cを見る](images/turntable-C.webp) |
| スマートフォン・試遊 | **C　軽量版**。同じ形から毛束や葉脈を減らし、まぶたと横顔を調整 | [1.99 MB](models/niwatchi-C-lite.glb) | [軽量版を見る](images/turntable-C-lite.webp) |
| 追加のしぐさを他のソフトで再生 | **C　しぐさ版・25動作**。軽量版に口元の変形と16動作を追加 | [2.45 MB](models/niwatchi-C-life.glb) | [同じ形の8方向](images/turntable-C-lite.webp) ・ [Godot比較](images/life-godot.webp) |
| りんごを持つ店員役 | **C　おみせ版・9動作**。両手と実を一緒に動かし、3つのせりふに口の動きを合わせました | [2.22 MB](models/niwatchi-C-orchard.glb) | [おみせの8方向](images/orchard-views.webp) ・ [9動作](images/orchard-actions.webp) ・ [Godot比較](images/orchard-godot.webp) |

すべてのGLBにテクスチャ6枚を内蔵しています。A・B・Cの高精細版とC軽量版は基本9動作、しぐさ版は基本9動作と追加16動作、おみせ版はりんごを持った9動作です。照明、床、背景、蝶、音、触れた部位に応じた反応はビューアー側にあります。

- [30.5秒の動作動画](images/niwatchi.mp4) ・ [9つのしぐさ](images/actions.webp) ・ [ジャンプの6コマ](images/jump.webp)
- [初回と最終版](images/before-after.webp) ・ [輪郭の重ね図](images/silhouettes.webp) ・ [斜め上と96・51px](images/angles-small.webp)
- [BlenderでのC案](images/cycles-C.webp) ・ [制作、改善、独立評価と検証のレポート](REPORT.md)

## 画面を開く

[PR #23](https://github.com/shimizutom1981-ship-it/math-garden/pull/23) で最初の3案をmainに統合しました。[PR #24](https://github.com/shimizutom1981-ship-it/math-garden/pull/24) でC軽量版と試遊を追加し、[PR #25](https://github.com/shimizutom1981-ship-it/math-garden/pull/25)で第2回のふれあい版を統合しました。実験ディレクトリは [GitHub Pages の配信対象外](../../_config.yml) です。起動時に学習用プログラムや保存データを読み込みません。

Node.js 22.12以上とnpmを使います。リポジトリが手元にある場合は、`experiments/niwatchi-3d` に移動し、次の最後の2行を実行します。

```sh
git clone --single-branch --branch experiment/niwatchi-orchard https://github.com/shimizutom1981-ship-it/math-garden.git
cd math-garden/experiments/niwatchi-3d
npm ci
npm start
```

同じ端末のブラウザで [http://127.0.0.1:3000/](http://127.0.0.1:3000/) を開きます。別ポートを使う際は `npm start -- --port 3030` のように指定します。確認だけなら `npm ci --omit=dev` でも起動できます。実験フォルダーの `index.html` はHTTPサーバーを介してモジュールとGLBを読み込みます。

![PCの通常表示とスマートフォン幅の原画比較。縮小表示のため縦方向はスクロール部分を含む](images/viewer.webp)

| やりたいこと | 操作 |
|---|---|
| 横や背面、斜め上から見る | 画面を左右・上下にドラッグ。指でも回せます。「自動回転」はドラッグすると止まります。 |
| 表情を拡大する | 2本指を開く、ホイール、または＋／−。倍率を押すと100%に戻ります。 |
| 構図を戻す | 回転ボタンの隣の丸い矢印。向き・倍率を戻し、自動回転を止めます。 |
| 画質を変える | 「C の種類」で高精細／軽量／しぐさ／おみせを選びます。画面幅700px以下、高さ500px以下のタッチ端末、または通信量節約の指定がある場合は初回に軽量版を選択します。画面を回しても設定は変わりません。 |
| 比べる | 「原画とくらべる」を押すと左が原画、右が3Dです。A/B/Cを切り替えても視点は保ちます。 |
| しぐさを見る | 基本9動作のほか、Cのしぐさ版はプルダウンで16動作を追加選択できます。再生中は一時停止もできます。OSの動きを減らす設定では静止状態から始まります。 |
| 形を確かめる | 5種類の背景、拡大表示、ワイヤーフレーム。網目は拡大すると見やすくなります。 |
| 数値を確認・保存する | ⓘ で読み込んだGLBの数値を確認。「GLBを保存」で現在の1体を書き出します。 |
| キーボードで使う | 3D表示にフォーカスし、矢印で回転、＋／−で拡縮、Homeで視点リセット。Escで情報や拡大表示を閉じます。 |

3Dの動作には WebGL 2 とESモジュール、通常版にはインポートマップ対応が必要です。WebGL 2を開始できない環境では、原画比較、各案の8方向、C案のしぐさ一覧、GLB保存を静止画モードで利用できます。検証した環境と実機での未確認点は [レポート](REPORT.md) に記載しています。

## オフラインで持ち出す

用途に応じて1ファイルにまとめられます。持ち出すのは生成したHTMLだけです。

| 使い方 | 生成コマンド | 出力先 | 容量 |
|---|---|---|---:|
| りんごやさん4コース。日本語音声付き | `npm run portable:orchard` | `.work/niwatchi-orchard.html` | 5.69 MB |
| ふれあいと数遊びを1画面で遊ぶ。ずかんへの移動なし | `npm run portable:life` | `.work/niwatchi-life.html` | 3.90 MB |
| 3問をすぐに遊ぶ。C軽量版のみ、ずかんへの移動なし | `npm run portable:play` | `.work/niwatchi-play.html` | 3.67 MB |
| 3Dずかんで原画と見比べ、6つのGLBを保存。3問の試遊付き。ふれあいとおみせは別のHTMLです | `npm run portable` | `.work/niwatchi-3d.html` | 38.36 MB |

いずれもThree.js、表示用のフォント、静止画モードの画像を含みます。動画は別ファイルです。オフラインの空ページにHTML本文を読み込む方法で検証しました。端末の設定でローカルHTMLの実行が制限される場合は、上のHTTP版を使います。

## 再生成とテスト

次のコマンドはすべて実験ディレクトリで実行します。再生成には `npm ci` とChromiumが必要です。おみせ版のGLBと動画にはffmpegも使います。音声を含めた[第3回の再生成手順](ORCHARD.md#再生成)を参照してください。`CHROMIUM` 環境変数、`/usr/bin/chromium`、`/usr/bin/google-chrome`、Playwright同梱版の順に選びます。ブラウザがなければ `npx playwright install chromium` を実行してください。比較図の見出しにはシステムの Noto Sans CJK JP を使います。

```sh
npm run build
npm run baseline
npm run render
npm run mobile
npm run life:export
npm run life:poses
npm run orchard:export
npm run orchard:model
npm run orchard:render
npm run orchard:gallery
npm run test:orchard
npm test
npm run test:life
npm run test:portable
```

| コマンド | 内容と出力 |
|---|---|
| `npm run test:orchard` | おみせの出題と移動、GLBでの接触、単一HTML、音声、入力、配置を検査します。[第3回の検証記録](ORCHARD.md) |
| `npm run orchard:compare` | 4場面の声を聞き比べる約22秒の動画を作ります。[音声と動画の再生成](ORCHARD.md#再生成) |
| `npm run build` | 原画照合、形状生成、陰影計算、キーフレーム作成、GLB書き出し、Khronos検査、別シーン再読込。`models/` と [qa/models.json](qa/models.json) を更新します。 |
| `npm run build -- C-lite` | 軽量版だけを再生成します。モデル名を省略すると元の4ファイルを生成します。しぐさ版はその後に `npm run life:export` で作ります。 |
| `npm run baseline` | Git履歴のある環境で、初回コミット `ee4a42c` のモジュールだけを `git show` で読み直し、初回の画像を `.work/baseline/` に再生成。作業ツリーの切り替えはありません。 |
| `npm run render` | ディスク上の3体から8方向、原画比較、俯瞰、縮小、しぐさ、ジャンプを生成。初回データがあれば改善前後と輪郭図も更新します。 |
| `npm run mobile` | Cの2種類を22条件で比較。8方向、しぐさ、横顔、まばたき、4姿勢の静止画と [測定値](qa/mobile.json) を更新します。 |
| `npm test` | GLBの独立性、デスクトップ、タッチ入力、キーボード、比較、各種設定、9動作の切り替え、ダウンロード一致、静止画モード、数あそびの選択肢・再挑戦・全問達成・視点復帰、描画中断時やGLB取得失敗時の試遊を検査。画面を `.work/ui/` に記録します。 |
| `npm run viewer-shot` | `npm test` で撮影したPCとモバイルの画面を並べて [viewer.webp](images/viewer.webp) と [play.webp](images/play.webp) を作ります。 |
| `npm run font` | 画面の文言を変更したときに、必要な文字を抽出して [丸ゴシック](art/maru.woff2) を更新。`npm test` が更新漏れを検出します。 |
| `npm run test:life` | ふれあい版の状態遷移、操作、表示、単一HTML、WebGL再開を検査。[第2回の手順](LIFE.md) にGodot、Blender、動画の再生成も記載しています。 |
| `npm run test:portable` | 単一HTMLを2種類生成し、通信を切った空ページで3Dと静止画での試遊、外部通信の有無、ずかんでのGLB保存を検査します。 |
| `npm run geometry` | 頂点・面・境界辺・法線の向きと部品別の三角形数を [qa/geometry.json](qa/geometry.json) に記録します。 |
| `npm run benchmark` | SwiftShaderで各案を2解像度、各40フレーム描画して [qa/benchmark.json](qa/benchmark.json) を更新します。ほかの重い処理を止めて測ります。 |
| `npm run benchmark -- --mobile` | 高精細→軽量→軽量→高精細の順で測り [比較値](qa/benchmark-mobile.json) を更新します。 |
| `npm run play-video` | Chromiumで3問を進め、タップ位置に輪を表示してFFmpegで [試遊動画](images/play.mp4) にします。 |
| `npm run video` | FFmpegとlibx264を使用。C案の全9動作と回転を [MP4](images/niwatchi.mp4) にします。 |
| `npm run test:blender` | Blender 4.3.2のglTFインポーターで全クリップと接地を検査。結果は `.work/blender.json` です。 |
| `npm run cycles` | Blender CyclesのCPU描画で、C案にスタジオ照明を当てた3視点を作成。数分かかります。 |
| `npm run test:godot` | Godot 4.7.2のヘッドレス読み込みと再生試験。Three.jsと4ファイルの全身の座標、変形を30Hzで比較します。実行ファイルは `GODOT` で指定可能。結果は `.work/godot.json` です。 |
| `npm run render:godot` | 上記の検査と、Vulkan・OpenGLで軽量版を12場面ずつ撮影し、[比較図](images/godot.webp) と [結果](qa/godot-views.json) を更新します。描画できるディスプレイか仮想画面が必要です。 |
| `npm run test:engine -- firefox` | Playwright版Firefoxで3Dか静止画かを識別して比較・保存を確認。`webkit` も指定できます。`npm run test:engine -- firefox .work/niwatchi-play.html` のように生成した試遊専用HTMLを渡すと、オフラインで3問遊ぶ確認も行います。対象エンジンとOSの依存ライブラリが必要です。画面ありの場合は `HEADED=1`、実行ファイルは `FIREFOX_EXECUTABLE` または `WEBKIT_EXECUTABLE` を指定できます。 |

`npm run baseline` は初回のGit履歴、`npm run orchard:compare` は[旧音声の入った第3回の初版](ORCHARD.md#再生成)を使います。履歴のないZIPではこの手順を省略できます。その場合は保存済みの改善前後図と輪郭図を維持し、最終版の輪郭測定を `.work/silhouettes.json` に書きます。原画の照合にはリポジトリ内の `dist/forest-art.js` と `dist/art/companions.webp` を読み取ります。元画像のハッシュが変わると自動処理を止めるため、セルと実画像を再確認してください。

## Godot 4.7での読み込み

この実証で確認したのは実行時の `GLTFDocument` です。未加工の読み込みでは色や姿勢が崩れるため、[niwatchi.gd](godot/niwatchi.gd) とGLBを一緒に使います。以下はNode3Dにアタッチする例です。読み込むパスには生のGLBが必要です。書き出したゲームに同梱するときは、そのファイルをリソースとして変換せずに含めてください。

```gdscript
extends Node3D

const Niwatchi = preload("res://godot/niwatchi.gd")

func _ready():
    var doc = GLTFDocument.new()
    var state = GLTFState.new()
    if doc.append_from_file("res://models/niwatchi-C-lite.glb", state) != OK:
        push_error("にわっちを読み込めません")
        return
    var model = doc.generate_scene(state)
    add_child(model)
    var player = Niwatchi.configure(model)
    player.play("Wave")
```

`configure` は初回再生前のインスタンスに対して呼びます。照明とカメラはゲーム側で用意します。[比較用シーン](qa/godot-render.gd) も参照してください。Godotのエディターが変換済みのシーンや、書き出したゲーム上での動作は未確認です。

## ファイルの見取り図

- [モデルの設計値](src/model.js) を起点に、[曲面と断面](src/shape.js)、[頭と表情](src/face.js)、[胴・手足・尾](src/body.js)、[葉](src/foliage.js)、[鞄](src/satchel.js) を組み立てます。
- [軽量化](src/mobile.js) と [GLBの格納処理](scripts/pack.mjs) はC軽量版と、それを元にしたCしぐさ版・おみせ版に適用されます。
- [毛束](src/fleece.js)、[材質とテクスチャ](src/paint.js)、[近接する部位の陰影](src/occlusion.js) が表面を作ります。
- [動作](src/motion.js)、[書き出し](src/prepare.js)、[再読込検査](qa/roundtrip.js)、[撮影](qa/capture.js) は独立しています。
- [index.html](index.html)、[styles.css](styles.css)、[操作処理](src/viewer.js)、[3問の出題と反応](src/counting.js)、[照明とカメラ](src/studio.js) が確認画面です。
- 制作中の確認には `node scripts/look.mjs C 12,45,90` で曲面を直接、`node scripts/poses.mjs C 12 glb` で書き出した動作を5時点ずつ撮影できます。正式な比較図は `npm run render` で作ります。

にわっちの原画は本リポジトリの既存素材です。実験用に左上のセルだけを可逆形式で取り出しました。原画は比較に使い、GLBには含めていません。Three.js は [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE)、Zen Maru Gothic は [SIL Open Font License 1.1](art/OFL.txt) です。単一HTMLには両方のライセンス文を含めています。

おみせの音声合成には **VOICEVOX Nemo**（女声6）を使っています。[利用規約](https://voicevox.hiroshiba.jp/nemo/term/)と[音声クレジット](art/voice-LICENSE.txt)を確認してください。音声を利用する場合はクレジットを表示します。比較動画の旧音声は MMDAgent Project Team の HTS Voice “Mei” です。© 2009–2013 Nagoya Institute of Technology, Department of Computer Science. [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。抜粋し、音量を調整しました。
