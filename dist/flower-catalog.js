/* Stable inventory IDs, separate from the artwork and the renderer.
   Row: ID, label, collection, rarity, price position (0…10) within that band. */
(function(root){
  'use strict';
  const series={princess:'プリンセス',magic:'まほうつかい',fairy:'ようせい',animals:'どうぶつ',
    stars:'ほしぞら',candy:'おかし',sea:'うみの せかい',rainbow:'にじ',hero:'ゆうしゃ',
    japan:'わふう',space:'うちゅう',flowers:'きせつの はな'};
  const categories={hat:'ぼうし・かんむり',bow:'リボン・かみかざり',eyes:'めがね・かお',badge:'くびかざり',
    dress:'ようふく・ドレス',suit:'きぐるみ',back:'はね・マント',hand:'もちもの',glow:'ひかり',
    furniture:'かぐ',wall:'かべがみ',floor:'ゆか'};
  const rows={
    hat:[
      ['cap','ぼうし','hero','N',0],
      ['flower','おはな','flowers','N',0],
      ['crown','おうかん','princess','R',0],
      ['sailorhat','セーラーぼう','sea','N',3],
      ['berryhat','いちごの かざり','candy','R',7],
      ['rainbowcrown','にじの かんむり','rainbow','UR',0],
      ['snowhat','ゆきの ぼうし','stars','N',10],
      ['roseTiara','ばらの ティアラ','princess','SSR',0],
      ['pearlVeil','しんじゅの ベール','princess','SR',0],
      ['moonWitch','つきの とんがりぼう','magic','SR',7],
      ['potionCap','まほうの こびんぼう','magic','R',3],
      ['silkHat','てじなの シルクハット','magic','N',6],
      ['mushroom','きのこの かさ','fairy','N',2],
      ['acorn','どんぐり ぼうし','fairy','N',9],
      ['lilyBell','すずらん ぼうし','fairy','R',10],
      ['lionHat','ライオンの かんむり','animals','R',6],
      ['owlet','ふくろうの がくぼう','animals','N',5],
      ['cometHat','ながれぼしの かんむり','stars','SSR',7],
      ['puddingHat','プリン ハット','candy','N',1],
      ['macaronHat','マカロン タワー','candy','R',2],
      ['pirate','かいぞくの ぼうし','sea','R',9],
      ['coralCrown','さんごの かんむり','sea','SSR',3],
      ['cloudBeret','くもの ベレー','rainbow','N',8],
      ['knightHelm','きしの かぶと','hero','SR',3],
      ['archedHat','たびびとの はねぼう','hero','N',4],
      ['samurai','ひのでの かぶと','japan','SSR',10],
      ['straw','たけの かさ','japan','N',0],
      ['pilot','ぎんがの ひこうぼう','space','R',5],
      ['planetHat','わくせい ハット','space','SR',10],
      ['sunBonnet','ひまわりの むぎわら','flowers','R',1]
    ],
    bow:[
      ['ribbon','リボン','princess','N',0],
      ['bluebow','あおい リボン','sea','N',3],
      ['mintbow','ミントの リボン','fairy','N',10],
      ['laceBow','レースの かみかざり','princess','R',8],
      ['rubyComb','ルビーの くし','princess','SR',6],
      ['quill','まほうの はねペン','magic','N',6],
      ['familiar','こねこの かみどめ','magic','R',4],
      ['clover','よつばの ピン','fairy','N',2],
      ['butterflyBow','ようせいの ちょう','fairy','SSR',6],
      ['beePin','みつばちの ピン','animals','N',9],
      ['bunnyBow','うさみみ リボン','animals','N',5],
      ['meteorPin','ほしの ひかりピン','stars','R',0],
      ['moonChain','つきの かみかざり','stars','SR',2],
      ['wrappedCandy','キャンディ ピン','candy','N',1],
      ['cherry','さくらんぼ リボン','candy','N',8],
      ['jelly','くらげの かざり','sea','R',7],
      ['shellClip','まきがい ピン','sea','N',4],
      ['rainPin','にじの しずく','rainbow','SR',9],
      ['feather','きしの はねかざり','hero','N',0],
      ['cord','くみひも むすび','japan','R',3],
      ['kanzashi','さくらの かんざし','japan','SSR',2],
      ['saturnPin','どせいの ヘアピン','space','R',10],
      ['daisy','たんぽぽの ピン','flowers','N',7],
      ['plum','うめの かみどめ','flowers','R',6],
      ['hydrangea','あじさいの かざり','flowers','SR',5]
    ],
    eyes:[
      ['heartLens','ハート メガネ','princess','R',2],
      ['monocle','まほうの かためがね','magic','R',9],
      ['roundLens','まるめがね','magic','N',0],
      ['mothLens','ちょうの めがね','fairy','SR',1],
      ['catLens','ねこの めがね','animals','N',10],
      ['starLens','スター めがね','stars','SR',8],
      ['sugarLens','ドーナツ めがね','candy','R',5],
      ['diver','もぐり ゴーグル','sea','N',6],
      ['prismLens','にじの サングラス','rainbow','SSR',9],
      ['squareLens','しかく めがね','hero','N',2],
      ['mask','おまつりの おめん','japan','SR',4],
      ['visor','うちゅう バイザー','space','R',1],
      ['bloomLens','はな めがね','flowers','N',9],
      ['foxFace','きつねの ほおかざり','japan','R',8],
      ['whiskers','ひげと おはな','animals','N',5]
    ],
    badge:[
      ['star','おほしさま','stars','N',1],
      ['butterfly','ちょうちょ','fairy','N',8],
      ['starnecklace','ほしの ネックレス','stars','N',4],
      ['shellnecklace','かいがら ネックレス','sea','N',0],
      ['choker','ハートの チョーカー','princess','SR',0],
      ['pearls','しんじゅの くびかざり','princess','R',4],
      ['amulet','まほうの すいしょう','magic','SSR',5],
      ['keyCharm','ふしぎな かぎ','magic','N',7],
      ['vine','つるくさの かざり','fairy','R',0],
      ['catBell','すずの くびわ','animals','N',3],
      ['paws','あしあとの スカーフ','animals','R',7],
      ['cookie','クッキーの ペンダント','candy','N',10],
      ['dropCandy','あめの ネックレス','candy','R',3],
      ['anchor','いかりの ペンダント','sea','R',10],
      ['rainCollar','にじの えり','rainbow','SR',7],
      ['medal','ゆうきの メダル','hero','N',6],
      ['scarf','たびの マフラー','hero','N',2],
      ['magatama','まがたま','japan','R',6],
      ['nebula','せいうんの ロケット','space','SR',3],
      ['bouquet','ちいさな コサージュ','flowers','N',9]
    ],
    dress:[
      ['ballGown','おしろの ドレス','princess','UR',7],
      ['roseGown','ばらの ワンピース','princess','SR',10],
      ['ballet','バレエの チュチュ','princess','R',2],
      ['tuxedo','おうじの タキシード','princess','R',9],
      ['spellRobe','まほうの ローブ','magic','SR',6],
      ['apprentice','みならいの エプロン','magic','N',5],
      ['magicCoat','てじなしの コート','magic','R',5],
      ['dewSkirt','あさつゆの スカート','fairy','SR',2],
      ['leafTunic','このはの チュニック','fairy','N',0],
      ['budGown','つぼみの ドレス','fairy','R',1],
      ['pawHoodie','にくきゅう パーカー','animals','N',8],
      ['ranch','ぼくじょう サロペット','animals','N',4],
      ['stripeCoat','しましま ジャケット','animals','N',0],
      ['nightBall','ほしぞら ドレス','stars','SSR',1],
      ['moonPajamas','おつきさま パジャマ','stars','N',7],
      ['ursa','ほくとしちせいの ふく','stars','R',8],
      ['cakeGown','ケーキの ドレス','candy','SSR',8],
      ['pastry','おかしやさんの ふく','candy','N',3],
      ['melonBread','メロンパン ニット','candy','N',10],
      ['chocoVest','チョコの ベスト','candy','R',4],
      ['mermaid','しんじゅの マーメイド','sea','SSR',4],
      ['sailorSuit','うみの セーラー','sea','N',6],
      ['waveDress','なみの ワンピース','sea','R',0],
      ['coralDance','さんごの ダンスふく','sea','SR',9],
      ['rainDress','にじの ドレス','rainbow','UR',3],
      ['raincoat','あめのひ レインコート','rainbow','N',2],
      ['cloudSkirt','くもの スカート','rainbow','R',7],
      ['armor','ゆうしゃの よろい','hero','SSR',0],
      ['explorer','たんけんベスト','hero','N',9],
      ['archer','ゆみつかいの ふく','hero','R',3],
      ['ninja','にんじゃの ふく','japan','N',5],
      ['yukata','あさがお ゆかた','japan','R',10],
      ['kimono','さくらの ふりそで','japan','SSR',7],
      ['happi','おまつり はっぴ','japan','N',1],
      ['suitSpace','うちゅうふく','space','SR',5],
      ['rocketCoat','ロケット つなぎ','space','R',6],
      ['orbitGown','わくせい ドレス','space','SR',1],
      ['tulipDress','チューリップ ドレス','flowers','N',8],
      ['sunflower','ひまわり ワンピース','flowers','R',2],
      ['wisteria','ふじの はなドレス','flowers','SR',8]
    ],
    suit:[
      ['kitten','こねこ','animals','N',4],
      ['rabbit','しろうさぎ','animals','R',9],
      ['grizzly','こぐま','animals','N',0],
      ['panda','パンダ','animals','R',5],
      ['frog','あまがえる','rainbow','N',7],
      ['chick','ひよこ','flowers','N',3],
      ['penguin','ペンギン','sea','R',1],
      ['fox','こぎつね','japan','SR',4],
      ['lamb','わたあめ ひつじ','candy','R',8],
      ['bat','こうもり','magic','R',4],
      ['dragon','こどもドラゴン','hero','SSR',3],
      ['unicorn','はねの ユニコーン','princess','UR',10],
      ['axolotl','みずの ようせい','fairy','SR',0],
      ['shark','こざめ','sea','R',0],
      ['alien','わくせいの おともだち','space','N',10]
    ],
    back:[
      ['swan','はくちょうの はね','princess','SR',7],
      ['velvet','おうさま マント','princess','R',7],
      ['wizard','まほうつかいの マント','magic','R',3],
      ['raven','からすの はね','magic','SR',3],
      ['pixie','ひかりの ようせいばね','fairy','UR',6],
      ['leafBack','ふたばの はね','fairy','N',6],
      ['dragonfly','とんぼの はね','fairy','R',10],
      ['ladybug','てんとうむしの はね','animals','N',2],
      ['owlWing','ふくろうの はね','animals','N',9],
      ['nightCape','よぞらの マント','stars','SSR',10],
      ['wafer','ウエハースの はね','candy','N',5],
      ['fins','とびうおの ひれ','sea','SR',10],
      ['waveCape','うしおの ケープ','sea','R',6],
      ['rainWing','にじの つばさ','rainbow','SSR',6],
      ['heroCape','ゆうしゃ マント','hero','N',1],
      ['griffin','つよい わしの はね','hero','SR',6],
      ['crane','おりづるの はね','japan','SR',2],
      ['jetpack','ジェットパック','space','SR',9],
      ['solarWing','たいようの パネル','space','R',2],
      ['petalCape','はなびら ケープ','flowers','N',8]
    ],
    hand:[
      ['basket','ピクニックかご','flowers','N',4],
      ['wand','まほうの ステッキ','magic','R',9],
      ['flowerhand','はなたば','flowers','N',0],
      ['starhand','ほしの ランタン','stars','R',5],
      ['mirror','ひめの てかがみ','princess','N',7],
      ['parasol','レースの ひがさ','princess','SR',5],
      ['broom','そらとぶ ほうき','magic','N',3],
      ['book','じゅもんの ほん','magic','R',1],
      ['sprinkler','ふたばの じょうろ','fairy','N',0],
      ['net','むしとりあみ','animals','N',6],
      ['fishToy','さかなの おもちゃ','animals','N',2],
      ['harp','ほしぞらの ハープ','stars','UR',2],
      ['iceCream','ソフトクリーム','candy','N',9],
      ['candyStick','ぐるぐる キャンディ','candy','R',8],
      ['trident','うみの トライデント','sea','SR',1],
      ['bucket','すなの バケツ','sea','N',5],
      ['balloon','にじの ふうせん','rainbow','R',4],
      ['umbrella','にじの かさ','rainbow','SR',8],
      ['sword','たいようの つるぎ','hero','SSR',2],
      ['shield','もりの たて','hero','R',0],
      ['fan','おうぎ','japan','N',1],
      ['lantern','おまつり ちょうちん','japan','R',7],
      ['telescope','ほしの ぼうえんきょう','space','N',8],
      ['satellite','たんさロボット','space','SR',4],
      ['pinwheel','かぜぐるま','flowers','N',4]
    ],
    glow:[
      ['heartAura','ときめき ハート','princess','R',3],
      ['glyphAura','まほうじん','magic','SSR',9],
      ['dustAura','ほたるの ひかり','fairy','SR',0],
      ['pawAura','とことこ あしあと','animals','N',0],
      ['meteorAura','ながれぼし','stars','SR',7],
      ['bubbleAura','シャボンだま','sea','N',7],
      ['prismAura','にじの はなぞの','rainbow','UR',9],
      ['flameAura','ゆうきの ほのお','hero','R',10],
      ['cosmosAura','ぎんがの きどう','space','SSR',5],
      ['sakuraAura','さくらふぶき','flowers','R',6]
    ],
    furniture:[
      ['sofa','ソファ','princess','R',2],
      ['bed','ベッド','stars','R',9],
      ['plant','はちうえの おはな','flowers','N',0],
      ['bear','ぬいぐるみ','animals','N',10],
      ['bookshelf','ほんだな','magic','R',5],
      ['rug','はっぱの ラグ','fairy','N',6],
      ['cookiechair','クッキーの いす','candy','N',2],
      ['aquarium','すいそう','sea','SR',3],
      ['starlamp','ほしの ランプ','stars','R',1],
      ['shellsofa','かいがら ソファ','sea','SSR',1],
      ['starrug','せいざの ラグ','stars','N',9],
      ['canopy','てんがい ベッド','princess','SSR',8],
      ['vanity','ひめの かがみだい','princess','SR',10],
      ['cauldron','まほうの おなべ','magic','N',5],
      ['logDesk','きりかぶの つくえ','fairy','N',0],
      ['catTree','ねこの タワー','animals','N',8],
      ['cakeTable','おかしの テーブル','candy','SR',6],
      ['rainPiano','にじの ピアノ','rainbow','UR',5],
      ['rainLamp','くもの ライト','rainbow','R',8],
      ['chest','たからばこ','hero','N',4],
      ['campTent','ぼうけん テント','hero','R',4],
      ['paperLamp','あんどん','japan','N',0],
      ['bonsai','ぼんさい','japan','SR',2],
      ['rocketShelf','ロケットの たな','space','R',0],
      ['flowerClock','おはな どけい','flowers','N',7]
    ],
    wall:[
      ['pinkroom','いちごの おへや','princess','N',3],
      ['skyroom','そらの おへや','rainbow','N',10],
      ['nightroom','ほしの おへや','stars','R',7],
      ['candywall','おかしの おへや','candy','R',3],
      ['forestwall','もりの おへや','fairy','N',6],
      ['aurorawall','オーロラの おへや','space','SSR',4],
      ['skyterrace','そらの テラス','hero','SR',9]
    ],
    floor:[
      ['marble','しろい だいりせき','princess','SR',5],
      ['parquet','もくせいの ゆか','magic','N',2],
      ['grass','しばふ','fairy','N',9],
      ['checker','ビスケットの ゆか','candy','R',10],
      ['lagoon','うみの タイル','sea','R',6],
      ['rainTile','にじの タイル','rainbow','SR',1],
      ['tatami','たたみ','japan','N',5],
      ['moonRock','つきの じめん','space','R',2]
    ]
  };
  const roomSlots=['furniture','wall','floor'];
  const wearSlots=Object.keys(categories).filter(slot=>!roomSlots.includes(slot));
  const exclude={suit:['hat','dress'],hat:['suit'],dress:['suit']};
  const items=Object.entries(rows).flatMap(([slot,group])=>group.map(([id,name,series,rarity,tier])=>{
    const {min,max}=root.FlowerSettings.rarity[rarity];
    const cost=min+2*Math.round((max-min)*tier/20);
    return {id,name,slot,series,rarity,cost,room:roomSlots.includes(slot)};
  }));
  const extras=[
    ['garden','おにわ','wall','さいしょの おへや'],
    ['pressedflower','おしばなの がく','furniture','おはなばたけの おみやげ'],
    ['shelljar','かいがらの びん','furniture','うみの えきの おみやげ'],
    ['snowglobe','スノードーム','furniture','ゆきの まちの おみやげ'],
    ['starmobile','ほしの モビール','furniture','ほしの おかの おみやげ']
  ].map(([id,name,slot,source])=>({id,name,slot,source,cost:0,room:true}));
  const all=[...items,...extras];
  const byId=new Map(all.map(i=>[i.id,i]));
  const get=id=>byId.get(id);
  const groups=Object.fromEntries(Object.keys(series).map(s=>[s,items.filter(i=>i.series===s)]));
  const pools=Object.fromEntries(Object.keys(root.FlowerSettings.rarity).map(r=>[r,items.filter(i=>i.rarity===r)]));
  function wear(equipped,item){
    if(!item||item.room)return equipped;
    for(const conflict of exclude[item.slot]||[])delete equipped[conflict];
    equipped[item.slot]=item.id;
    return equipped;
  }
  function clean(equipped,owned){
    // Also used for past album snapshots, which can contain sold items.
    const result=Object.fromEntries(wearSlots.filter(slot=>{
      const id=equipped?.[slot];
      return get(id)?.slot===slot&&(!owned||owned.includes(id));
    }).map(slot=>[slot,equipped[slot]]));
    if(result.suit){delete result.hat;delete result.dress}
    return result;
  }
  root.FlowerCatalog={items,all,extras,get,series,categories,roomSlots,wearSlots,groups,pools,wear,clean};
})(globalThis);
