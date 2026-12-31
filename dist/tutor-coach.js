/* Worked examples use actual cards. The note is attached only to the card
   it explains. On a different card use the live values or a general strategy. */
(function(root){
  'use strict';
  const G=root.GardenTutor,T=root.PathTopics;
  const pictures=new Set('count more order fill5 join take pattern fill10 sum10 diff10 carry borrow tens groups table length water'.split(' '));
  const samples={mean:1,percent:1,enSpelling2:1,angles5:1};
  const notes=Object.create(null);
  function teach(rows){
    for(const line of rows.trim().split('\n')){
      const [id,...parts]=line.split(' ');
      if(!T[id]||notes[id]||!parts.length)throw Error('Tutor example '+id);
      notes[id]=parts.join(' ');
    }
  }
  teach(`
sum10 おおきい 9から かぞえても おなじ。9の つぎは 10！
diff10 10まで あと いくつ？ 9から 1こ すすむと 10。のこりは 1。
tens 10を くずして、14−8＝6。のこった 20から 10を ひくと 10。あわせて 16。
queue まえに ひとり。つぎが じぶんで、ひとりめの つぎは ふたりめだね。
tenPlace 10の たばが ひとつ。ばらは ないから、みぎに 0を かこう。
tenSkip 1に 10を たして 11。もう 10を たすと、じゅうの くらいが 2に なるよ。
missing ぜんぶで 2こ。みえている 1こを とると、かくれた ぶんは 2−1。
hour ながい はりが 12で ちょうど。みじかい はりの 1を よもう。
pay 10えんだまが 2まい。1まい つかうと、1まい のこるよ。
solids1 ボールは どこから おしても ころがるね。はこの ような かどが ないよ。
compare1 ひだりは おなじ ばしょ。みぎへ とおくまで のびているのは「い」だね。
pictureData1 あおい りんごを ゆびで かくすと、あかだけが のこるね。
toHundred 64の 4が ひとつ ふえるよ。じゅうの くらいの 6は そのまま。
place4 千の 位に 1を 書き、百・十・一の 位に 0を ならべよう。
sum100 一の位は 2＋5＝7。十の位は 1＋1＝2。20と 7を 合わせよう。
diff100 一の位は 7−2＝5。十の位は 2−1＝1。10と 5が のこるよ。
halves ひとりに 1こずつ くばると、2こ とも なくなるね。
clock 長い はりが 3なら、5、10、15分。短い はりは 1を すぎた ところ。
timeAdd 1時間は 60分。5分 すぎたから 60−5＝55だね。
rectAround 上と 下で 2＋2。右と 左も 2＋2。4本 ぜんぶを たそう。
corners2 まっすぐな へんを たどると、3本で もとに もどるね。
box2 上と下、前とうしろ、右と左。2まいずつ 3組あるね。
table2 犬の 行は 2人、ねこの 行は 3人。2＋3で 合わせよう。
units2 1cmは 10mm。2cmを 20mmに してから 1mmを たそう。
hours2 時計の 長い はりが 1周。5分ずつ 12回で 60分だよ。
inverse2 つかう 前に もどそう。のこった 3こに、つかった 5こを たすよ。
sum1000 2＋9＝11で十の位に1。5＋3＋1＝9、百の位は1＋1＝2。
diff1000 一の位で10を借りて11−9＝2。十の位は8−3＝5。百の位は2−1＝1。
mul2 11を10と1に分けると、10×2＝20と1×2＝2。最後に合わせるよ。
split 2人に1こずつを2回くばると、2×2＝4こ。ちょうどなくなるね。
rem 3×2＝6は7をこえない。3×3＝9は大きすぎる。7−6があまり。
remainder 7÷3＝2 あまり1。2台では1人残るね。2＋1＝3台で全員乗れるよ。
fractionUnit 同じ大きさに3つに分けたから下に3。色のついた1つ分は上に1。
radius 中心からはしまでが半径。中心を通ってはしからはしまで、2＋2。
distance 1kmは100mを10こつないだ長さ。100×10＝1000だね。
mass 1kgは100gが10こ分。はかりの単位をgにそろえよう。
bar 赤も青も1目盛り。1目盛りは1人だから、1＋1だよ。
big3 千を10こ集めると一万。1の右に0を4つ書くよ。
double3 10まいで14×10＝140円。あと1まいの14円をたそう。
seconds3 1分を60秒に直すと、60秒と5秒。単位がそろったよ。
tenths3 1を10こに等しく分けた1こ分が0.1だよ。
boxEq3 2のだんで6をさがそう。2、4、6。3番目だね。
abacus3 はりの近くに、十の玉が1こ、一の玉が2こ。10＋2だよ。
tri3 どれも4cm。3本とも等しいときのとくべつな名前を使うよ。
sphere3 中心を通る切り口は円。半径が2cmだから直径は2×2だよ。
simpleFrac3 1mを5等分した1こ分が1/5m。それが2こ。1こ分の長さは変わらないよ。
large 1億は1万が10000個。万の数だけで考えると10000＋10。
round 百の位のすぐ右、十の位は4。5より小さいので切りすて、下の2けたを0にするよ。
divide 11がいくつで22になるかな。11＋11＝22だから11×2だね。
decimal 1.4は1.40と同じ。小数第1位は4、3、0のうち4が最大。
decAdd 0.1のまとまりで数えると23個と5個。28個だから2.8だよ。
fraction 1/6は同じ大きさの1切れ。切れの数だけをたすから、分母は6のまま。
angle 右の0°から左回りに1目盛りだけ開いているね。15°が1つ分。
area 1列に2マスなら、3列で2＋2＋2。中のマスの数は2×3だよ。
line 1日の点は1cm、2日の点は2cm。のびた分は後から前を引いて2−1。
ops かっこがないのでかけ算が先。2×2＝4に、左の2をたそう。
cubeNet 同じ向きの辺が4本ずつ。1本ずつ選ぶと2＋3＋2＝7。7×4を求めよう。
abacus4 一の玉が1こ、0.1の玉が2こ。1と0.2を合わせるよ。
parallel4 交わった所に紙の角を合わせるとぴったり。直角で交わる2本の線だよ。
quad4 上と下をのばしても交わらないね。両わきは平行ではないよ。
mixed4 1は1/3が3個で3/3。さらに1/3をたすと1/3が4個になるよ。
decTimes4 2.4を0.1が24個と見るよ。24÷2＝12。0.1が12個だね。
fracMinus4 1/8が4個から1個へるよ。分子だけを引いて4−1。
law4 11を10と1に分ける。10の分も、残りの1の分も2倍にしよう。
change4 白が1個のとき合計3個。赤は3−1＝2個で変わらない。白6個のときは6＋2。
fold4 もとになる青を何本並べたら赤と同じかな。4÷2で見つかるよ。
cross4 犬が好きな列は、ねこも好きな2人とねこが苦手な3人。2＋3だね。
net4 「う」を下にして折ると、上の「あ」と下の「か」が向かい合うよ。
position4 左下の0から右に1、そこから上に1。横、たての順に書こう。
timesDec 11×2＝22。両方を10倍したので積は100倍。22を100でわって戻そう。
byDec 両方を10倍しても何個分かは同じ。22÷11を計算するよ。
common 4の約数は1、2、4。6の約数は1、2、3、6。重なった数で最大はどれかな。
multiple 2の倍数は2、4、6…。3の倍数は3、6…。最初に重なる数を見てね。
unlike 2と3で割れる最小の数は6。1/2の上下を3倍、1/3の上下を2倍すると、3/6＋2/6＝5/6。
triangle 同じ三角形を2枚で平行四辺形にすると4×2＝8。元の1枚はその半分。
volume 1段は2×2＝4個。高さが2段だから4×2個の小さな立方体が入るよ。
perOne 6本を同じ面積の3区画に等しく分けると、1区画は6÷3だよ。
speed 2時間で60km。1時間あたりなら60÷2。時間が半分なら道のりも半分。
mean 合計は6＋9＋9＝24。同じ点数になるよう3回に分け直すと24÷3＝8。
percent 40人をもとにすると、2÷40＝0.05。全体を100とした数は0.05×100＝5だよ。
discount 5％は0.05。安くなる分は200×0.05＝10円。払うのは200−10円だよ。
powers5 10倍すると1.1。もう10倍すると11。合わせて100倍だよ。
evenodd5 2で割り切れる数が偶数。200は100と100にぴったり分けられるよ。
equiv5 0.1は1/10。1切れをさらに2等分するので、上下に2をかけるよ。
subUnlike5 2と3の両方で割れる最小の数は6。6等分なら、半分は3切れ、1/3は2切れ。3/6−2/6＝1/6。
angles5 四角形に対角線を1本引くと三角形が2つ。180度が2つ分だよ。
trapezoid5 同じ形を逆向きにつなぐと底辺は3＋6。9×4＝36は2枚分。1枚はその半分。
otherAreas5 対角線をたて・横にした長方形の半分。3×4÷2で求めるよ。
congruent5 DはA、EはBに重なるね。DEと同じ長さの辺はAB。図の向きは関係ないよ。
circum5 円の周りは直径のおよそ3.14倍。4×3と4×0.14を合わせよう。
solid5 三角形の3辺に側面が1枚ずつ。上下の底面も数えて3＋2。
band5 全部で100％。そこから黄色の90％を引くと、残りが緑だよ。
link5 1本が3cm。3本は3＋3＋3だから、3×3で求められるよ。
formula5 箱の中は6×□個。ばらの2個は箱に入っていないから最後にたすよ。
fracMul 1/3をさらに3等分すると1/9。その2つ分だから分子は1×2、分母は3×3。
fracDiv 1/3が2/3の何倍かを考えよう。両方を3倍して1÷2にすると半分だね。
ratio 左は1から2へ2倍。同じ色のこさを保つように、右の2も2倍するよ。
share 全部で1＋2＝3組分。1組分は6÷3＝2個。赤はその1組分。
proportion xが1のときyは2。xが4倍になるとyも4倍。2×4だよ。
inverse 面積は2×6＝12で一定。たてを4にしたら、横は12÷4で求めるよ。
scale 1cmが実際には2000cm。2cmなら4000cm。100cmで1mだから100でわるよ。
mirror 点の1から軸の3まで2目盛り。折り返すと3から右へ2目盛り進むよ。
circle 半径を一辺とする正方形は2×2＝4。円の面積はその約3.14倍。
prism 底面を高さ1cmずつ重ねるよ。8が3段だから8×3。
median 小さい順に6、7、8、10、12。両端から一つずつ消すと真ん中が残るね。
cases パンを1種類に決めると飲み物は2通り。パンは2種類なので2＋2通り。
letters6 xの場所に2を入れて3×2＋2。先に3×2を計算するよ。
point6 右と上の移動をそれぞれ逆に。中心からの距離は変えないよ。
rough6 畑を三角形と考え、10×20でまず長方形。半分にすると約100m²。
mode6 4は2回、5は3回、7と8は1回。値の大きさより回数に注目しよう。
hist6 10点から20点の手前までが1人、次の区間が2人。合わせて1＋2。
dots6 7回もふくめるので、7回と8回の列の点に1人ずつ印をつけよう。
`);
  teach(`
word にゃあと なくね。「ね」と「こ」を つなげて よんでみよう。
head ね・こ。1かいめに てを たたいた ときの おとは「ね」だよ。
tail ね・こ。「ね」の あとに きこえた「こ」が しっぽだよ。
sounds 「ね」で ぽん、「こ」で ぽん。てを たたいた かずと おとが おなじだね。
who 「はねる」のは だれかな。「が」の まえに いるのは うさぎだね。
verb うさぎが どうしたのかな。うごきを あらわす ことばが さいごに あるよ。
opposite てを おおきく ひろげて、ぎゅっと ちぢめよう。はんたいに なったね。
reason 「ので」の まえに わけが あるよ。あめに ぬれない ように したんだね。
kanaPic にゃあ、と なくよ。「ね」から はじまって「こ」で おしまい。
kanaFill なまえを ゆっくり「ね・こ」。はじめの「ね」は もう あるね。
kata 「い」は「イ」、「ぬ」は「ヌ」。おとは おなじで、かたちが かわるよ。
particles なにを かぶるのかな。かぶる ものの あとに「を」を おくよ。
kanji1 まんなかが たかく、りょうがわは ひくい。やまを よこから みた かたちだよ。
phraseJP ぼうしは あたまに つけるよ。くつは「はく」、ぼうしは「かぶる」。
jpFirst だれの おはなしかを しめす とき、「わ」と よんで「は」と かくよ。
punct ぶんが おわったら、ちいさな まるを かくよ。つづく ときの「、」と くらべよう。
placeJP 「どこで ねる？」と きいてみよう。「で」の まえに ばしょが あるよ。
small1 きのうの つぎは「きょ・う」。ちいさな「ょ」は「き」と くっついて ひとつの おと。
sounds1 「ら」の あと、てを 1かい たたく あいだ こえを とめて「ぱ」。とめる しるしが「っ」だよ。
katakanaAll 「ね」は「ネ」、「こ」は「コ」。声に 出すと 同じ ことばだね。
kanji まん中が 高くて 左右が 低いね。山の みねが 三つ あるようだよ。
kanji2 あたたかくなって 花が さく ころ。冬の つぎの きせつだよ。
antonym ゾウと ありの 大きさを くらべてみよう。「大きい」の 反対は「小さい」だね。
jpSentence 「が」の 前が おいかけた ほう。「を」の 前が おいかけられた ほうだよ。
quotes 先生の 声は「明日」から「です」まで。はじまりと おわりを かぎで かこもう。
orderJP 「あらってから」だから、あらうのが 先。次に 食べたんだね。
mindJP 「みつかり」と「にっこり」を つなごう。たいせつな ものが もどったね。
storyName たねを まいて 水を あげたね。二つとも 花を そだてる ために したことだよ。
subject2 「何が のぼった？」と 聞くと「ねこが」。これが 主語だよ。
verb2 「月が どんなだ？」の 答えが じゅつ語。「とても」を とっても 文になるね。
how 「どんなふうに はねる？」と聞こう。「ぴょんと」があると動きが目にうかぶね。
kanji3 船が集まる所。左の「氵」は水に関係することを表すよ。
radical 池の左の「氵」を見よう。海や泳にもある、水に関係する部首だよ。
dictionary 最初の音だけを取り出すと「あ・い・う」。五十音のはじまりは「あ」だよ。
roman su と shi に分けよう。su は「す」、shi は3文字で「し」だよ。
kanjiContext0 図書館の本をあとで返す約束で使うね。「借」は「か」、続けて「りる」。
vocabularyContext0 雨の心配がなくなったね。「ほっと」は心が楽になったときの言い方だよ。
structure0 「小さな」と場所を取ると「犬が走った」。動いたのは犬だね。
readingAdvanced0 水をやったわけは次の文にあるね。「土が乾いていた」と行動をつなごう。
refer3 「その」を「小屋の」にかえると「小屋の中にくわを置いた」と読めるね。
paragraph3 朝も夕方も子犬の動きが書いてあるね。両方をふくむ短い言葉にしよう。
compounds 「道」はどう、「路」はろ。どちらも人や車の通るみちを表すよ。
link 雨がやんだのが理由で、出かけたのが結果。理由から結果へ「だから」でつなぐよ。
kanji4 海水から水分を取りのぞくと残る、しょっぱい調味料だよ。「食塩」の「塩」だね。
notice まず「本の返却」を探そう。同じ行を左へたどると曜日と時刻がそろうね。
feeling 楽しみにしていた行事がなくなったね。ため息はがっかりした気持ちの表れだよ。
dictOrder 「あさ・いぬ・うみ」の最初の音だけを比べよう。「あ」がいちばん先だよ。
wordRelations0 川の上を通れるのは「橋」。食べるときに使う「箸」と音が同じだね。
passageEvidence0 かわいた日は水をあげて、ぬれた日はお休み。どちらの日も土を見て決めているね。
proverbs 危ない近道で失敗するより、安全な遠回りの方が早いことがあるね。
poem4 季節を表す言葉が季語。野原でたんぽぽが咲き始めるころを思い出そう。
edit4 「昨日」はもう過ぎた日。文の終わりも過去を表す「ました」に合わせよう。
kanji5 木へんが手がかり。春にうすい桃色の花が咲き、花見をする木だよ。
kanjiContext1 水のむだづかいを減らすこと。「節」はせつ、「約」はやくと読むよ。
vocabularyContext1 橋を渡る前に足もとを確かめている場面を想像しよう。失敗しないように気を配っているね。
structure1 「それ」に前の文の物を入れてみよう。中にボールが入っているのは箱だね。
readingAdvanced1 紙が一番多いと分かったから紙用の袋を用意したね。調査と対策がつながっているよ。
wordRelations1 速さは量を調べるので「測る」。時間を調べる「計る」、重さの「量る」と区別しよう。
passageEvidence1 「番号を確かめる」という工夫と、「探しやすくなった」という結果を両方残そう。
idioms ここでの「腕」は技術のこと。字の通りに体を動かす場面とは意味が変わるね。
polite お礼を言う相手は先生。「ありがとう」に「ございます」をつけて丁寧に伝えよう。
classics5 昔の書き方は「けふ」。今の読みでは小さい「ょ」と伸ばす「う」を使うよ。
plan5 日ごとの変化を追うなら、最初に観察した日から順に並べると比べやすいね。
kanji6 下の「火」に注目。木などが燃えたあとに残る細かい粉だよ。
kanjiContext2 「問題を解いて決着をつける」と考えよう。「解」はかい、「決」はけつだよ。
vocabularyContext2 主張だけでは本当か分からないね。資料が根拠となって主張を支えているよ。
structure2 「一方で」の前は時間の利点、後は費用の難点。二つの面を対比しているよ。
readingAdvanced2 「調査では」は確かめたこと。「私は〜と考える」は意見。言い方で分けよう。
wordRelations2 「賞」には良さを味わう意味があるよ。音楽や絵の美しさを楽しむのが「鑑賞」だね。
passageEvidence2 はじめは呼びかけだけ。調べたあとで、量を相談するという具体的な方法が加わったね。
fourWords 1個の石で鳥を2羽。一つの行動で二つのよい結果を得ることだよ。
honor 見るのは先生。相手の行動を高める「ご覧になる」を使うよ。自分が見るなら「拝見する」。
sources6 自分の文と区別するために引用した部分を「 」で囲み、どの資料から取ったかも書こう。
revise6 反対は10人中3人。3÷10＝0.3だから3割。数字の意味を変えずに言い直そう。
`);
  teach(`
animals にゃあと なくよ。ねこの ひげを ゆびで つくって cat と いおう。
food まるくて しゃきしゃきの りんご。かじる まねで apple と いおう。
things てを あわせて ぱっと ひらこう。ページを めくって よむのが book。
colors あかい りんごを おもいうかべてね。あかい ものを さして red と いおう。
greetEN morning は あさ。あさ おきたら Good morning! と いおう。
engcount one が かず、cat が どうぶつ。ゆびを いっぽん たてて ねこを かぞえよう。
bodyEN まばたき ぱちぱち。ものを みる ときに つかう めを eye と いうよ。
enganimalSentence It is で なにかを しょうかい。さいごの cat が にゃあと なく ねこだよ。
engphrase red は あか、ball は ボール。いろから さきに いうよ。
toolsEN さむい ひに うえに はおる ふくだよ。きる まねをして coat と いおう。
houseEN やねの ある おうちを ゆびで かいて、house と いってみよう。
actEN うでを ふって はしる まねを しよう。はしる うごきを run と いうよ。
engactionSentence cat が ねこ。is running は いま はしっている ところだよ。
like I like の あとは すきな もの。cats は にゃあと なく どうぶつだね。
wordEN_animals いぬも ねこも animal。どちらも じぶんで うごく いきものだね。
have I have は もっているよ、の あいず。book は ページを めくる ものだね。
see I see の あとに みえたものが くるよ。cat が みえたんだね。
wordEN_produce あかや みどりの かわを むいて たべる くだもの。りんごを さして apple と いおう。
want I want の あとが ほしいもの。ここでは book だから、よむものを さがそう。
daysEN 日曜日のつぎの日。カレンダーの「月」を指さして Monday と言おう。
wordEN_sports サッカーやテニスはどちらも sport。ひとまとめにした名前だよ。
enListening0 cat はねこ。はじめの短い「クッ」に近い音に気をつけて、ねこの絵を思いうかべよう。
alphabet3 同じ名前の文字に、小文字と大文字があるよ。a を大文字にすると A。
like3 Do you like は「すき？」。きみはすきだから Yes で始めて、Do に合わせて I do と返すよ。
talk How are you? は「元気？」。気分を聞かれたら、元気なら fine と答えよう。
wordEN_school 教室も校庭もある場所だね。学校全体を school、教室を classroom と言うよ。
engplaceSentence cat はねこ。on は何かにのっているよ。table の上をさがそう。
engbeside next to は二語で「すぐよこ」。ねことつくえがとなり合っているね。
wordEN_daily eat は食べる動き。朝ごはんを口に運ぶまねをして言ってみよう。
enSocialDialog0 morning は朝。朝のあいさつを聞いたら、同じあいさつで返せるよ。
enInformationDialog0 name は名前。きみの名前を聞かれたから My name is のあとに名前を入れよう。
wordEN_time 時計で分かるのが time。What time? で「何時？」と聞けるよ。
enListening1 ship は短い母音で船。sheep は長めの母音で羊。真ん中の音を聞き分けよう。
alphabet4 A は文のはじめにも使う大文字。同じ名前の小文字は a だよ。
can4 Can you は「できる？」。できるなら Yes の後に、聞こえた can を使って I can と返そう。
monthsEN 1年の最初の月だよ。カレンダーの1枚目を指して January と言おう。
wordEN_places 公園も駅も place。「どこ？」と聞かれて答える場所をまとめて呼ぶ言葉だよ。
townEN Turn は曲がってという合図。左手をあげて left。その手のほうに曲がろう。
enSocialDialog1 What と fruit が聞こえたら果物の名前を答えるよ。I like に好きな果物を続けよう。
wordEN_feelings にっこり笑う顔を思い出そう。うれしい気持ちを happy で伝えられるよ。
enInformationDialog1 Where は場所を聞く言葉。机の上だから on the desk を使って答えよう。
enSpelling0 犬は dog。左から d・o・g と3文字を順に指で追ってみよう。
wordEN_weather sunny も rainy も天気だね。まとめて weather と呼ぶよ。
enSpelling1 a・pp・le と文字を分けて見よう。真ん中に p が2個あるよ。
enListening2 red が色、cap がかぶる物。二つ合わせて赤いぼうしを思い浮かべよう。
when5 When は「いつ」。月を May、1日を first と言って日付を伝えよう。
order5 「だれが」「どうする」「何を」の順。私 I、好き like、サッカー soccer を並べるよ。
dreamEN I want to be の後にはなりたいものが続くよ。teacher は教える人だね。
wordEN_world 国の名前は大文字で始めるよ。日本は Japan、日本語は Japanese。
pastEN went は go の過去の形。行き先は beach。もう海辺に行ったんだね。
signsEN Open が始まり、Close が終わり。p.m. は午後。Open のすぐ後の時刻を見よう。
wordEN_jobs 先生や運転手などの仕事のこと。相手の職業を聞くときに job を使えるよ。
enSocialDialog2 May I use は「使ってもいい？」。貸すなら Sure と答え、渡すときに Here you are.
enInformationDialog2 What time は時刻の質問。7を seven、ちょうどの時刻を o’clock で伝えよう。
wordEN_travel 車のハンドルを回すまねをして car と言おう。電車なら train だよ。
why6 Why で聞かれたのは理由。Because の後に星が好きという文を続けよう。
letter6 birthday は誕生日。お祝いするときは Happy を前につけて相手に呼びかけよう。
enSpelling2 音だけでは忘れやすい d に注目。つづりを Wed・nes・day の3組に分けて見よう。
`);
  teach(`
shadow 太陽は東。光は棒を通りぬけられないから、棒をはさんだ反対の西にかげができるよ。
plant3 水は土の中にあるね。土に広がった根が水を取りこみ、くきが上に運ぶよ。
insect ちょうの足はむねに6本。体は頭・むね・はらの3つに分かれるよ。
forces3 風を受ける面があると、風がそこをおすよ。船でも風を受ける布を帆とよぶよ。
lamp 鉄は電気を通すよ。電池から豆電球を通ってもどる道がつながると明かりがつくよ。
magnet 鉄は磁石に引かれるよ。金属でもアルミは鉄とちがって磁石につかないね。
weight3 丸めてもねん土はへっていないね。形だけが変わり、重さは32gのまま。
light3 空気中で光がまっすぐ進むから、光をさえぎるとその後ろにかげができるよ。
temperature ℃のついた数をくらべると、いちばん大きいのは12。その行の時こくを読もう。
water4 氷があたためられると、かたい固体から流れる液体に変わるよ。この変化をとけると言うよ。
sky4 月は太陽の光で光って見えるよ。地球から丸く全部光って見えるのが満月。
body4 ひじを曲げると、かたい骨と骨のつなぎ目が動くよ。このつなぎ目が関節だよ。
heat4 金属そのものが動かなくても、あたたかさは近くから遠くへ順に伝わるよ。
air4 閉じこめた空気はおすと体積が小さくなるよ。水の体積はほとんど変わらないね。
cells4 電流が通る道をたどると2個の電池を順に通るね。枝分かれせず直列になるよ。
season4 冬のかたいつぼみの中で花の準備をしてきたよ。春にあたたかくなると開く前に大きくなるね。
soil4 水が出始めるまでの時間が短いほど早いね。2秒、8秒、16秒でいちばん短い記録を選ぼう。
weather4 晴れると日光で地面があたたまり、地面の近くの空気もあたたまるよ。
seed5 たねは水を吸うとふくらむよ。発芽には水に加えて空気と適当な温度も必要だよ。
flower5 おしべの先を見よう。花粉がつまった小さな袋がやく。花粉がつくのはめしべの先だよ。
rain5 日本の上空では西からの風が吹くことが多く、雲がその風で運ばれるよ。
solution5 水にとけた食塩は目に見えなくても残っているね。食塩がとけた水全体を食塩水とよぶよ。
pendulum5 片はしから反対へ行って、もとのはしにもどると1往復。この1往復にかかる時間の名前だよ。
electromagnet5 電流による磁石の働きが重なるように導線を何回も巻くよ。巻いた部分がコイルだね。
fish5 メダカはめすが卵を産み、おすが精子を出すよ。卵と精子が結びつくことが受精だよ。
birth5 赤ちゃんは母親のおなかの中にある子宮で育つよ。へそのおを通して養分を受け取るよ。
cloud5 西から東へ雲が動くと、雲の下の天気の変化も同じ向きに進むことが多いよ。
burn6 ものが燃えると空気中の酸素が使われるよ。酸素の割合が小さくなると燃え続けられなくなるね。
human6 心臓は縮んで血液を押し出し、広がって血液を受け取るポンプの役目をするよ。
nature6 葉は光を使って水と二酸化炭素から養分を作るよ。この働きを光合成とよぶよ。
rock6 水で運ばれたれきや砂、泥が積もるよ。積もる物が変わるとしま模様のような層が見えるね。
power6 ハンドルを回すと、回す動きが電気に変わるよ。電気で回るモーターと逆の使い方だね。
acid6 青い紙が赤くなると酸性。逆に赤い紙が青くなるとアルカリ性。変わる向きを覚えよう。
lever6 支点からの目盛り×おもりの数をそろえよう。左は2×1。右は1×2なら同じになるよ。
moon6 月は自分では光らないよ。太陽の光が月に当たってはね返り、目に届くんだ。
plantWater6 水と一緒に色が移動したよ。茎の切り口で色がついた所をたどると、水が通った道が分かるね。
earth6 地下で岩石が熱くとけたものがマグマ。地表に流れ出たものを溶岩とよぶよ。
map 家に指をおき、学校まで動かそう。矢印の先と同じ向きだから北だよ。
farm みかんは木になるね。くだものがなる木を育てる畑を果樹園というよ。
town 消防車が出動して、火を消す仕事をするよ。その拠点が消防署だよ。
townPast 同じ場所の昔と今の地図を重ねると、昔はなかった道の場所まで分かるね。
shops3 作ることを生産というよ。畑で野菜を育てる人は生産者、買って使う人は消費者だね。
symbols3 上が北の地図では左が西。川の上の左はしにある「文」は、学校の地図記号だよ。
safety3 火を消すための車や道具をそろえた所を考えよう。消防署から消防隊が向かうよ。
townData3 公園は6か所から12か所に。今ある数から昔の数を引くと増えた分。12−6だね。
pref 道庁は北海道の仕事を進める中心。その建物がある札幌市と北海道を組にして覚えよう。
region 日本を8地方に分けるとき、北海道は一つで一つの地方になるよ。
land4 まわりが高く、中が平らなおぼんを思いうかべよう。山に囲まれた平地が盆地だよ。
waterTown4 家に届く前に水をきれいにするのが浄水場。家で使った後は下水処理場へ行くよ。
culture4 昔のくらしや技術を今に伝える大切なものを、後の世代に残すため文化財として守るよ。
atlas4_0 8地方のいちばん北だね。北海道だけで北海道地方になるよ。
atlas4_1 青森県は本州の北のはし。岩手や秋田などと同じ東北地方に入るよ。
atlas4_2 岩手県は青森県の南で太平洋に面するよ。本州の北部にある東北地方だね。
disaster4 川の水があふれたとき、どこまで水が来るか予想した地図。色と深さの対応を見るよ。
pioneers4 川から水を田まで運ぶために道をつくったよ。使う水を引くための水路が用水路だね。
japan5 北を上にした地図で右が東。日本列島の右に広がる海はアメリカへ続く太平洋だよ。
weather5 風は吹いてくる方角で呼ぶよ。冬に大陸の側から日本へ来る風は北西の季節風だね。
farm5 小さく育てた稲が苗。苗を水田に植えて育てる作業なので田植えだよ。
industry5 商品が外国から国内に入ると輸入。国内から外国へ出ていくと輸出。物の向きに注目しよう。
media5 見たり聞いたりして記事の材料を集めるのが取材。そのあと記事を書いて伝えるよ。
forest5 木を切った後も森林を育てるため苗木を植えるよ。木を植えて林をつくるのが植林。
sea5 海岸に沿った近くの海で魚をとるから沿岸漁業。遠くの海へ出る遠洋漁業と比べよう。
landscape5 大雨で流れる土砂を受け止め、下流に一度に流れこむ量を減らすための施設だよ。
supply5 国産は15＋20＝35t。全体は35＋65＝100t。100のうち35だから35％だよ。
constitution6 国の政治について最後に決める力を主権というよ。その力をもつのが国民なので国民主権。
gov6 国民が選んだ代表が法律案を話し合い、決めるのが国会。決まった法律にもとづき行政を進めるのは内閣だよ。
public6 市の仕事を進める代表を一人選ぶよ。市の予算などを話し合う市議会の議員とは役割がちがうね。
h01 石をたたいて一部を欠くと鋭い刃ができるね。打って作るので打製石器とよぶよ。
h02 海を渡って来た人々という意味だよ。鉄器づくりや文字などの文化も伝えたね。
h03 794年に都を平安京へ移したのが桓武天皇。平安京は今の京都にあたるよ。
early6 縄を転がしてつけた模様が縄文。食べた貝のからなどが積もった貝塚からくらしが分かるね。
h04 平氏の力を強めた清盛は、武士でありながら朝廷の高い役職に就いたよ。日宋貿易も進めたね。
h05 金閣は室町幕府の3代将軍、足利義満。銀閣を建てた8代将軍の義政と組にして覚えよう。
h06 種子島に伝わったのは火薬で弾を飛ばす鉄砲。戦い方が変わるきっかけになったよ。
h07 1600年に関ヶ原で勝ち、1603年に将軍に。江戸に幕府を開いた徳川家康だよ。
h08 役者や人形が演じる物語を書いた人だよ。俳句の松尾芭蕉と分野で分けよう。
warriors6 源氏の頼朝は関東の鎌倉を拠点に、御家人と結びついて武士の政治を進めたよ。
h09 1853年にアメリカから黒船で浦賀へ。翌年の日米和親条約につながる来航だよ。
h10 人々が自分たちの意見を政治に反映させるため、代表を選ぶ国会を求めた運動だよ。
h11 1931年、中国東北部での鉄道の爆破をきっかけに日本軍が軍事行動を広げたよ。
modern6 黒船を率いたアメリカのペリーの来航が、幕府が開国に向かうきっかけになったよ。
timeLine6 平城京は710年。平安京は794年。元が最初に攻めたのは1274年。年の小さい順に置こう。
world6 二度の世界大戦の反省から、国々が話し合って平和を守るためにつくった組織だよ。
global6 世界の国が集まり平和のために話し合う国際連合。短くして国連と呼ぶよ。
`);
  const spelling={
    dog:'d・o・g',sun:'s・u・n',fish:'fi・sh',book:'b・oo・k',milk:'mi・lk',desk:'de・sk',
    apple:'a・pp・le',school:'sch・oo・l',friend:'fr・ie・nd',yellow:'ye・ll・ow',mother:'mo・th・er',window:'win・dow',
    beautiful:'beau・ti・ful',Wednesday:'Wed・nes・day',vegetable:'vege・ta・ble',breakfast:'break・fast',library:'li・bra・ry',favorite:'fa・vor・ite'
  };
  const plantCues={
    水の通り道:'色がついたのは、水といっしょに色が移動したところだよ。',根:'土の中に広がっている部分を思いうかべよう。',
    蒸散:'葉のまわりにふくろをかぶせると、水滴ができるね。',気孔:'葉の表面を拡大したときの、小さな出入り口だね。',
    でんぷん:'葉が光を受けると、たくわえられる養分は何かな。',ヨウ素液:'でんぷんに反応して青むらさきに変わる液だよ。',
    葉に光を当てるかどうか:'日光の働きを調べたいよ。ほかはそろえて、どこを変えるかな。'
  };
  const cues={
    sum10:'おおきい かずから、ちいさい かずの ぶんだけ すすもう。',remainder:'わくの そとの 人も 乗るよ。ぜんいんが 乗るには 合わせて 何台かな？',
    temperature:'気温の数字を見くらべてから、その時こくを読もう。',rain5:'雲の動きは風、水の働きは流れの速さと結びつけてね。',
    sky4:'太陽がある方角と、月や星の見え方を思いうかべよう。',water4:'氷・水・水じょう気。どれからどれに変わったかな。',
    farm:'木になるかな。地面に植えるかな。動物を育てるかな。',shops3:'作ってから買うまで、どんな人が何をするか考えよう。',
    nature6:'何を取り入れ、何を作ったり出したりするのかな。',earth6:'地形は火山や地震でどう変わるか、地層から何が分かるか考えよう。',
    plant3:'土の中と外、どの部分がどんな仕事をしているかな。',flower5:'おしべ・めしべ・花粉の役割を分けて考えよう。',
    h09:'外国との交流や国内の仕組みが変化する、幕末から明治までの出来事だよ。',
    vocabularyContext2:'前後の言葉に合うように、別の言い方で置きかえよう。',how:'「どんなふうに？」の こたえを さがそう。',
    map:'家から指でたどろう。上から時計回りに北・東・南・西。',alphabet3:'おなじ 名前の 大きな 字を さがそう。',alphabet4:'同じ名前の小文字をさがそう。'
  };
  const englishCues=[
    [/^How many/i,'How many は数。何こあるかを伝えよう。'],[/^How old/i,'How old は年れい。何才かを答えよう。'],
    [/^What time/i,'What time は時こくをたずねているよ。'],[/^When/i,'When は「いつ」。日付や時を表す言葉をさがそう。'],
    [/^Where/i,'Where は場所。どこにあるか、どこへ行くかに注目。'],[/^Why/i,'Why は理由をたずねるよ。なぜそうしたのかな。'],
    [/^What colou?r/i,'color は色のこと。色の名前で答えよう。'],[/^What.*name/i,'name でたずねているのは名前だよ。'],
    [/^Do you like/i,'すきかどうかを聞いているよ。きみの気もちに合う返事は？'],
    [/^What can fly/i,'空をとべるものをさがそう。'],[/^Can you/i,'できるかどうかを聞いているよ。できるときはうなずいてみて。'],
    [/^What can you/i,'何ができるかを聞いているよ。できることを一つ伝えよう。'],
    [/^What .* do you like/i,'何がすきか聞いているよ。すきなものの名前で答えよう。']
  ];
  function strategy(id,t){
    const {k,g}=root.LearningPath.byId[id],{focus}=G.lessons[id];
    const safe=g<=2?'ひとつずつ ためして、ぴったりの ものを さがそう。':'言葉や数字を一つずつ見比べて、ぴったり合うものを探そう。';
    if(t.form)return t.hint;
    if(t.applied)return focus;
    if(t.touch)return t.hint;
    if(id==='remainder'&&t.answer.endsWith('袋'))return 'わくの外のあめは、もう1袋いっぱいにするのに足りるかな？';
    if(id==='plantWater6'&&plantCues[t.answer])return plantCues[t.answer];
    if(id==='sounds1')return /[っッ]/.test(t.answer)?'てを 1かい たたく あいだ、こえを とめる ところが あるよ。':
      /[ゃゅょャュョ]/.test(t.answer)?'まえの もじと くっつけて、ひとつの おとで いおう。':'□の まえの おとを のばすか、ゆっくり きいてね。';
    if(G.kanji(id))return '「 」の なかを みて、ことばを ゆっくり よもう。';
    if(k==='e'){
      const match=englishCues.find(([re])=>re.test(t.voice));
      if(match)return match[1];
      if(id==='talk'||id.startsWith('enInformation')||id.startsWith('enSocial')){
        const hint=t.hint.split(/[。]/)[0];
        if(hint&&!hint.includes(t.answer)&&!/答え|→/.test(hint))return hint+'。';
      }
    }
    if(cues[id])return cues[id];
    if(k==='m'){
      const hint=t.hint.split(/(?:　|答えは|こたえは|「[^」]+」だよ)/)[0].trim();
      if(hint&&!hint.includes('→'))return hint;
    }
    if(k==='j'&&/^(readingAdvanced|structure|passageEvidence|wordRelations|vocabularyContext|kanjiContext)/.test(id)
        &&t.hint&&!t.hint.includes(t.answer)&&!/答え|→/.test(t.hint))return t.hint;
    return focus||safe;
  }
  // In a fill-in task even a perfectly good reminder may complete the blank.
  const instead={
    more:'うえと したの えを さわって、どちらが あまるかな。',fill10:'あいた ところに ひとつずつ おけるよ。',
    tenPlace:'たばと ばらを べつべつに かんがえよう。',compare1:'コップの はいすうを くらべよう。',
    hours2:'時計の 長い はりが 1周で 何分かな。',distance:'100mを10回進むと1kmだよ。',mass:'100gのまとまりを10こで1kgだよ。',
    seconds3:'1分を秒に直してからたそう。',tenths3:'0.1のまとまりに分けてみよう。',tri3:'長さが等しい辺は何本あるかな。',
    simpleFrac3:'分母をそろえたまま、何切れか考えよう。',angle:'右の0°から色のついた目盛りを順に数えよう。',
    line:'後の点の高さから、前の点の高さを引こう。',parallel4:'直角で交わるかな。どこまでも間かくが同じかな。',
    law4:'十のまとまりと、残りの数に分けよう。',byDec:'両方の小数点を同じけただけ右に動かそう。',
    quotes:'話しはじめと 終わりの しるしを さがそう。',structure2:'前と後の文をつなぐ言葉に注目しよう。',
    toolsEN:'なにを するときに つかうかな。',like:'すきな きもちを あらわす ことばを いれよう。',
    wordEN_school:'教室や校庭があるところだね。',wordEN_places:'「どこ？」と聞くときの言葉だよ。',
    wordEN_jobs:'先生や運転手をまとめて何と呼ぶかな。',body4:'体を動かすとき、のびたり縮んだりする部分はどこかな。',
    air4:'おす前と後で体積はどうなるかな。',human6:'体の中で何がどこへ運ばれるかな。',rock6:'大昔の生き物のあとが残っていないかな。',
    moon6:'月は自分で光らないよ。昼間、地球を照らしている星は？'
  };
  function cue(id,t){
    const hint=strategy(id,t),a=t.answer;
    if(a.length<2||!hint.toLowerCase().includes(a.toLowerCase()))return hint;
    if(t.form)return 'もんだいを もういちど よんで、ひとつずつ ためそう。';
    if(G.kanji(id))return 'もじを ひとつずつ みて、くちに だしてみよう。';
    return instead[id]||'ならんだ ものを ひとつずつ みくらべてみよう。';
  }
  function numbers(t){return (G.plain(t.art).match(/\d+(?:\.\d+)?/g)||[]).map(Number)}
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const tidy=n=>Number(n.toFixed(6));
  function fractionStep(id,values){
    const [a,b,c,d]=values,unit=b*d/gcd(b,d),left=a*unit/b,right=c*unit/d;
    const rule=unit+'等分なら、'+left+'/'+unit+(id==='unlike'?' ＋ ':' − ')+right+'/'+unit+'。上の数を計算しよう。';
    const bar=n=>'<span>'+Array.from({length:unit},(_,i)=>i<n?'<b></b>':'<i></i>').join('')+'</span>';
    const art=unit<=24?'<div class="tutor-bars" aria-hidden="true">'+bar(left)+bar(right)+'</div>':'';
    return {rule,art};
  }
  function acrossZero(id,t){
    if(id!=='diff1000'||t.applied)return false;
    const [x,y]=numbers(t);
    return x%100<10&&x%10<y%10;
  }
  G.acrossZero=acrossZero;
  function midway(id,t){
    const a=t.answer,[x,y,z,w]=numbers(t);
    if(t.form)return t.step;
    if(t.applied){
      if(id==='enInformationDialog0')return 'one、two…。えんぴつはもう1本あるね。';
      if(id==='head')return 'さ・か・な。さいしょに「さ」が きこえたね。';
      if(id==='length')return '3の 目もりから 右へ 6つ。3＋6を かんがえよう。';
      if(id==='carry')return '8に あと 2で 10だよ。6から 2を とると、あと いくつ？';
      if(id==='unlike')return '1/3の上下に2をかけたら、分母が6にそろうね。';
      if(id==='plantWater6')return '根から吸い上げた色水は、くきの中だけにとどまったかな。';
      if(id==='weight3')return '切り取った8gは、はかりの上にはないね。';
      if(id==='sounds1')return 'まんなかで、おおきな「つ」の おとが きこえるかな。';
      if(id==='refer3')return '「何度も読んだ」の前に、読むことができるものを入れよう。';
      if(id==='like3')return 'すきなときの返事は Yes から始めるよ。';
      if(id==='can4')return 'できるよ。最初の Can を、返事にも使おう。';
      if(id==='remainder')return '5人ずつの まとまりを 作って、5人そろった 分だけ 数えよう。';
      if(id==='percent')return '25％は4分の1。40冊を4つに分けて、40÷4をしよう。';
      if(id==='area')return '切り取る前に、1cm²がいくつあったか数えよう。';
      if(id==='mean')return '平均×回数で、3回分の合計に戻せるよ。';
      if(id==='ratio')return '赤は2から6へ3倍。白の5も同じように増やそう。';
      return '';
    }
    if(id.startsWith('enSpelling'))return 'つづりの はじめは '+spelling[a].split('・')[0]+'。のこりの 文字の 順番を 見よう。';
    if(id==='plantWater6'&&a==='根')return '花・葉・くきよりも下で、水といっしょに肥料分を取りこむよ。';
    if(G.kanji(id)&&a.length>1)return 'はじめの おとは「'+a[0]+'」。つづきを よんでみよう。';
    if(t.jpSound)return '「'+t.jpSound+'」を ゆっくり いって、□の おとを きこう。';
    if(t.solution)return t.solution+'。'+(t.answer.endsWith('袋')?'あまりを入れず、いっぱいの袋だけを数えよう。':(parseInt(t.answer)-1)+'＋1で全員が乗れるよ。');
    if(t.touch)return 'まだ さわっていない えを さわってね。';
    if(id==='unlike'||id==='subUnlike5')return fractionStep(id,[x,y,z,w]).rule;
    if(acrossZero(id,t))return '百を1こくずすと十が10こ。そのうち1こをくずすと十は9こ、一は'+(10+x%10)+'こ。まず '+(10+x%10)+'−'+y%10+' をしよう。';
    switch(id){
      case 'carry':return `${x}と ${10-x}で 10。${y}から ${10-x}を とると あと いくつ？`;
      case 'borrow':return `10−${y}＝${10-y}。のこして おいた ${x-10}を たそう。`;
      case 'sum10':return `${Math.max(x,y)}の つぎから、${Math.min(x,y)}こ すすもう。`;
      case 'diff10':return `${x}から ひとつずつ、${y}かい もどろう。`;
      case 'sum100':case 'sum1000':return `一の位は ${x%10}＋${y%10}＝${x%10+y%10}。${x%10+y%10>=10?'十の位に1を送ろう。':'次は十の位だよ。'}`;
      case 'tens':case 'diff100':case 'diff1000':return x%10<y%10?`10を借りて一の位は ${10+x%10}−${y%10}。左のまとまりは1つへるよ。`:`一の位は ${x%10}−${y%10}。次は十の位を引こう。`;
      case 'split':return `${y}人に同じ数をくばるね。${y}×□＝${x}の□を探そう。`;
      case 'rem':return `${y}×${Math.floor(x/y)}＝${x-x%y}。${x}からこの数を引こう。`;
      case 'mul2':return `${x}を${x-x%10}と${x%10}に分けて、それぞれ${y}倍して合わせよう。`;
      case 'double3':return `${x}×${y}は、${x}×${y-y%10}と${x}×${y%10}を合わせるよ。`;
      case 'ratio':return `${x}から${z}は${z/x}倍。右も${y}×${z/x}だよ。`;
      case 'share':return `全部で${x}＋${y}＝${x+y}組分。1組は${z}÷${x+y}個だよ。`;
      case 'mean':return `合計は${x}＋${y}＋${z}＝${x+y+z}。次に3回に分けよう。`;
      case 'percent':return `${y}÷${x}＝${tidy(y/x)}。これを100倍しよう。`;
      case 'discount':return `${x}×${y/100}＝${tidy(x*y/100)}円。元の値段からこの分を引こう。`;
      case 'triangle':return `同じ形を2枚使うと${x}×${y}＝${x*y}。この半分だよ。`;
      case 'simpleFrac3':if(t.art.includes('使い'))return `${y}等分の${x}個から${z}個を使うよ。上の数だけを引こう。`;
        // fall through for addition
      case 'fraction':return `${y}等分の${x}個と${z}個。上の数だけを合わせよう。`;
      case 'fracDiv':return `割る分数を逆にして ${x}/${y} × ${w}/${z}。約分できるかな。`;
      case 'fracMul':return `上は${x}×${z}、下は${y}×${w}。約分できるかな。`;
      case 'median':return numbers(t).sort((p,q)=>p-q).join('、')+'。両端から消してみよう。';
      default:return '';
    }
  }
  function remainderResult(t){
    return t.answer.endsWith('袋')?'いっぱいの袋は'+t.answer+'。あまったあめは数えないよ。':
      '残った人にもう1台。'+(parseInt(t.answer)-1)+'＋1＝'+t.answer+'。';
  }
  function reason(id,t,index){
    if(t.applied)return t.why;
    if(index===G.lessons[id].sample&&notes[id]&&!pictures.has(id))return notes[id];
    if(id.startsWith('enSpelling'))return 'つづりは '+spelling[t.answer]+'。文字を順に指でたどろう。';
    if(G.kanji(id))return '「'+G.term(t)+'」は「'+t.answer+'」。'+Array.from(t.answer).join('・')+' と よんでみよう。';
    if(t.jpSound)return '「'+t.jpSound+'」。'+cue(id,t);
    if(id==='plantWater6')return ({
      根:'根は土の中で水を取りこみ、茎の中を通って葉まで水が届くよ。',
      蒸散:'葉の気孔から水が水蒸気になって出ていくことを蒸散というよ。',
      気孔:'葉にある小さな穴だよ。水蒸気や二酸化炭素、酸素の出入り口になるよ。',
      でんぷん:'光が当たると葉で養分が作られるよ。でんぷんがあればヨウ素液で青むらさきに変わるよ。',
      ヨウ素液:'でんぷんがある所で青むらさきに変わる性質を利用するよ。',
      葉に光を当てるかどうか:'光の働きを調べるなら、水などの条件をそろえて光を当てた葉とさえぎった葉を比べるよ。'
    })[t.answer]||cue(id,t);
    if(t.solution)return t.solution+'。'+remainderResult(t);
    if(t.why)return t.why;
    if(!t.touch&&midway(id,t))return midway(id,t);
    if(G.palette.has(id)||id==='talk')return cue(id,t)+' '+t.voice+' → '+t.answer;
    if(t.hint&&!/答えは|こたえは|条件.*変えて|相手と交代|組にして覚え/.test(t.hint))return t.hint;
    return cue(id,t);
  }
  function support(id,t,q){
    const level=q.help?Math.max(1,Math.min(3,q.hintLevel||1),q.wrong.length+Number(!!q.tried)>1?3:0):0;
    const explain=reason(id,t,q.index);
    let first=cue(id,t),skip=-1,art='';
    if(q.note==='ten')first='じゅうの くらいを もういちど。10を かりた あと、ひとつ へらしたかな？';
    if(q.note==='border')first='ふちの長さを数えていないかな？ 中のマスを、たて × 横で数えてみよう。';
    let hint=first;
    if(level===2){
      const remain=t.choices.map((v,i)=>i).filter(i=>!q.wrong.includes(i));
      if(remain.length>2)skip=remain.find(i=>t.choices[i]!==t.answer);
      const step=midway(id,t);
      hint=step||(skip>=0?'ふたつに しぼったよ。どちらが あうかな？':'のこった こたえを ひとつずつ あてはめよう。');
    }
    if(level===3)hint='「'+t.answer+'」だよ。'+explain;
    if(!t.applied&&level>=2&&['unlike','subUnlike5'].includes(id))art=fractionStep(id,numbers(t)).art;
    return {level,hint,explain,skip,art};
  }
  const showChoices=new Set('decimal evenodd5 dictionary timeLine6 solids1 box2 congruent5 like3 can4 sounds1 enSpelling0 enSpelling1 enSpelling2'.split(' '));
  for(const id of Object.keys(G.lessons)){
    if(!pictures.has(id))G.lessons[id].sample=samples[id]||0;
  }
  function guide(id){
    if(pictures.has(id)){
      const g=T[id].guide;
      const lead=id==='carry'?'7 ＋ 5。5から 3こ うつして、7を 10に しよう。':g.lead;
      return {...g,lead,why:notes[id]||g.why,spoken:lead+(['sum10','diff10'].includes(id)?G.plain(g.art):'')};
    }
    const index=G.lessons[id].sample,t=G.task(id,index);
    const {k,g}=root.LearningPath.byId[id];
    const choices=t.choices.slice();
    const compare=showChoices.has(id)||/どれ？|返事を選ぼう|合うのは？|どの せつめい/.test(t.text);
    if(compare)choices.splice(1+(id.length%2),0,choices.shift());
    const ask=compare?'<div class="tutor-choices">'+choices.map(s=>'<span>'+s+'</span>').join('')+'</div>':'';
    const art=t.art+ask;
    let after=root.GardenKit.row(t.answer);
    if(id==='unlike'||id==='subUnlike5')after=fractionStep(id,numbers(t)).art+after;
    if(id==='remainder')after=t.hintArt+after;
    const spoken=t.jpSound||(!G.kanji(id)&&!t.art.includes('<svg')?G.plain(t.art):'');
    return {lead:t.text,art,after,why:reason(id,t,index),spoken:spoken+'。'+t.text,
      action:g<=2?'おてほんを みる ▶':'考え方を見る ▶',voice:k==='e'?t.voice:'',answer:t.answer};
  }
  Object.assign(G,{guide,cue,support,reason,midway,remainderResult});
})(globalThis);
