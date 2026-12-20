
/* The English line can be played on its own. No microphone or data transfer.
   Context, recall, an elimination task and a second complete sentence. */
(function(G){
  'use strict';
  const wordSets=[
    ['animals','I see a rabbit.','rabbit','うさぎ','dog','いぬ','cat','ねこ','I like elephants.','elephant','ぞう','ながい はなと おおきな みみの どうぶつ','どの どうぶつ？'],
    ['food','I like apples.','apple','りんご','milk','ぎゅうにゅう','bread','パン','I like bananas.','banana','バナナ','ながくて きいろい くだもの','どの たべもの？'],
    ['things','I have a ball.','ball','ボール','book','ほん','cup','カップ','I have a pencil.','pencil','えんぴつ','かみに もじを かく どうぐ','どの もの？'],
    ['colors','It is green.','green','みどり','blue','あお','red','あか','It is yellow.','yellow','きいろ','バナナの かわの ような いろ','どの いろ？'],
    ['bodyEN','Touch your nose.','nose','はな','eye','め','hand','て','Touch your ear.','ear','みみ','おとを きく ところ','からだの どこ？'],
    ['toolsEN','I have a ruler.','ruler','ものさし','eraser','けしゴム','notebook','ノート','I have a cap.','cap','ぼうし','あたまに かぶる もの','もっているのは？'],
    ['houseEN','This is my kitchen.','kitchen','だいどころ','bed','ベッド','table','テーブル','Open the window.','window','まど','そとの けしきが みえる ところ','でてきた ことばは？'],
    ['actEN','I can swim.','swim','およぐ','run','はしる','sing','うたう','I can dance.','dance','おどる','おんがくに あわせて からだを うごかすこと','どんな うごき？'],
    ['wordEN_animals','I see a lion.','lion','ライオン','horse','うま','tiger','とら','I like penguins.','penguin','ペンギン','水の中を泳ぐ鳥','どの動物？'],
    ['wordEN_produce','I like grapes.','grape','ぶどう','peach','もも','pear','なし','I like carrots.','carrot','にんじん','オレンジ色の根を食べる野菜','どれが好き？'],
    ['wordEN_sports','I play tennis.','tennis','テニス','baseball','野球','soccer','サッカー','I like swimming.','swimming','水泳','プールで泳ぐスポーツ','どのスポーツ？'],
    ['wordEN_school','I like music.','music','音楽','math','算数','science','理科','It is a library.','library','図書館','本を借りられる場所','どの教科？'],
    ['wordEN_daily','It is time for lunch.','lunch','昼食','breakfast','朝食','dinner','夕食','I do my homework.','homework','宿題','家でする学校の課題','いつの食事？'],
    ['wordEN_time','Today is Monday.','Monday','月曜日','Friday','金曜日','Sunday','日曜日','It is morning.','morning','朝','一日が始まるころ','何曜日？'],
    ['wordEN_places','I am at the station.','station','駅','park','公園','school','学校','I am at the hospital.','hospital','病院','医師が診察する場所','どこにいる？'],
    ['wordEN_feelings','I am hungry.','hungry','おなかがすいた','happy','うれしい','tired','疲れた','I am thirsty.','thirsty','のどがかわいた','水を飲みたくなる状態','どんな気持ちや様子？'],
    ['wordEN_weather','It is cloudy.','cloudy','くもり','sunny','晴れ','rainy','雨','It is windy.','windy','風が強い','風で木の枝が大きくゆれる様子','どんな天気？'],
    ['wordEN_world','I live in Japan.','Japan','日本','Australia','オーストラリア','Canada','カナダ','I speak English.','English','英語','会話で使う言葉の名前','どの国に住んでいる？'],
    ['wordEN_jobs','My brother is a doctor.','doctor','医師','teacher','先生','farmer','農家','My mother is a pilot.','pilot','パイロット','飛行機を操縦する人','どの仕事？'],
    ['wordEN_travel','We went by train.','train','電車','bus','バス','bike','自転車','We went by plane.','plane','飛行機','翼があり空を飛ぶ乗り物','どれで移動した？']
  ];
  for(const [id,s,a,ja,b,jb,c,jc,t,d,jd,desc,ask] of wordSets){
    G.extend(id,[
      ['えいごの 文',s+'~'+ask,ja,jb,jc,`${a} は「${ja}」。文の中から みつけよう。`,'どの ことばが きこえたかな。'],
      ['つたえよう',`「${jb}」を えいごで いうと？`,b,c,a,`${b} が「${jb}」、${c} は「${jc}」だよ。`,'はじめの おとや もじを おもいだそう。'],
      ['ちがいを さがす',`「${jc}」と「${ja}」が ほしい カードだよ。~えらばない カードは？`,b,c,a,`${jc} は ${c}、${ja} は ${a}。のこる ${b} は ${jb}。`,'ふたつの いみを それぞれ あわせよう。'],
      ['ことばの ヒント',t+'~さいごの ことばに あうのは？',jd,jb,jc,`${d} は「${jd}」だよ。${t}`,desc+'だよ。']
    ]);
  }
})(GardenTutor);

(function(G){
  'use strict';
  for(const [id,verb,meaning,ask,x,y] of [
    ['like','like','すき','すきなのは？','want','see'],
    ['have','have','もっている','もっているのは？','see','like'],
    ['see','see','みえる','みえるのは？','have','want'],
    ['want','want','ほしい','ほしいのは？','like','have']
  ]){
    const article=verb==='like'?'the':'a';
    const words={like:'すき',have:'もっている',see:'みえる',want:'ほしい'};
    G.extend(id,[
      ['どの え？',`I ${verb} ${article} red ball.~${ask}`,'🔴','🔵','📕',`red は あか、ball は ボール。${verb} は「${meaning}」。`,'いろと もの、りょうほうを きこう。'],
      ['文を つくる',`「${meaning}」を つたえたいよ。~I □ ${article} bike.`,verb,x,y,`I ${verb} で「${meaning}」。bike は じてんしゃ。`,'I の すぐ あとの ことばを かんがえよう。'],
      ['ききわけ',`I ${verb} ${article} book.~ほんの ことを なんと いっている？`,meaning,words[x],words[y],`book は ほん。${verb} に ちゅうもくだよ。`,'ものの なまえの まえを きこう。'],
      ['気持ちを つたえる',`「くるま」について「${meaning}」と いうなら？`,`I ${verb} the car.`,`I ${x} the car.`,`I ${verb} the cat.`,`car は くるま。${verb} と car が そろったね。`,'さいごの たんごも たしかめよう。']
    ]);
  }
  for(const [id,opposite] of [['alphabet3',true],['alphabet4',false]]){
    const to=opposite?'大文字':'小文字';
    const l=s=>opposite?s.toLowerCase():s.toUpperCase(),a=s=>opposite?s.toUpperCase():s.toLowerCase();
    G.extend(id,[
      ['相棒を探す',`${l('p')} を${to}にすると？`,a('p'),a('b'),a('q'),`p と P は同じ名前の文字。`,'丸い部分と縦の線の向きを見よう。'],
      ['並びを使う',`アルファベット順に ${l('d')}、□、${l('f')}。~真ん中を${to}で表すと？`,a('e'),a('f'),a('d'),'D、E、F の順番だよ。','最初から順に言ってみよう。'],
      ['ペアを点検','組み合わせが違うのはどれ？','R と n','M と m','G と g','R の小文字は r。n の大文字は N。','1組ずつ声に出してみよう。'],
      ['単語で探す',`${l('sun')} の最後の文字を${to}にすると？`,a('n'),a('s'),a('u'),`最後は N と n の組だね。`,'左から3番目の文字だよ。']
    ]);
  }
  for(const [id,a,b,c,jp,x,y,head,tail] of [
    ['enSpelling0','dog','dig','dot','いぬ','cat','sun','d','og'],
    ['enSpelling1','school','shool','schoool','学校','pencil','window','sch','ool'],
    ['enSpelling2','Saturday','Saterday','Sataday','土曜日','February','Monday','Satur','day']
  ]){
    const i=head.length;
    G.extend(id,[
      ['まちがい直し',`「${jp}」を ${b} と書いた。~正しいつづりは？`,a,b,c,`${head} と ${tail} をつなげて ${a}。`,'真ん中や最後の文字をよく見よう。'],
      ['足りない文字',`「${jp}」 ${head}□${tail.slice(1)}~□の文字は？`,a[i],'u','e',`${a}。${head} の後に ${a[i]} が来るよ。`,'表し方を順にたどろう。'],
      ['まとまり',`どの文字をつなぐと「${jp}」になる？`,`${head}＋${tail}`,`${head}＋${x.slice(-2)}`,`${head}＋${y.slice(-3,-1)}`,`つづけると ${a}。「${jp}」だね。`,'後半の文字の並びをよく見よう。'],
      ['最後の文字',`「${jp}」を英語で書いたとき、最後に来る文字は？`,a.at(-1),a[0].toLowerCase(),a[1],`最初から ${Array.from(a).join('・')} だよ。`,'スペルを指でなぞるように考えよう。']
    ]);
  }
})(GardenTutor);
GardenTutor.cases(`
greetEN
あさ|Good morning!~いつの あいさつ？|あさ|よる ねる まえ|おわかれ|morning は あさ。おきたら いってみよう。|おひさまが のぼる ころ。
おれい|えんぴつを かして もらったよ。~おれいは？|Thank you.|Good night.|Goodbye.|ありがとうは Thank you. だよ。|たすけてもらった きもちを つたえよう。
またね|See you!~どんな とき？|わかれる とき|ねだんを きく とき|たべる とき|またね、と わかれる ときの あいさつだよ。|また あうのを たのしみに するよ。
おねがい|Water, please.~ほしい ものは？|みず|パン|りんご|Water は みず。please で おねがい したね。|のむ ものだよ。
engcount
ぴったりの え|Three cats.~どれかな？|🐱🐱🐱|🐱🐱|🐶🐶🐶|three は 3。cats は ねこだよ。|かずと どうぶつを きこう。
つたえよう|🐰 🐰~えいごで いうと？|two rabbits|one rabbit|two dogs|two は 2。rabbits は うさぎ。|なんびき いるかな。
ふえたよ|One dog and one dog.~あわせて なんびき？|2ひき|1ぴき|3びき|one と one で two。いぬは 2ひきだね。|one は いちだよ。
なかまを さがす|Two birds.~えいごの とおりに するには 🐦 に あと なんわ？|1わ|2わ|3わ|two は 2。いま 1わだから あと 1わ。|いま いる ぶんを かぞえよう。
enganimalSentence
だれかな|This is a bear.~だれを しょうかいした？|🐻|🐶|🐰|bear は くま。This is は しょうかいの あいず。|おおきな からだの どうぶつ。
もじを いれる|🐱 ねこを しょうかいするよ。~This is a □.|cat|dog|duck|This is a cat. ねこは cat だよ。|にゃあと なくよ。
ききわけ|This is not a dog. It is a rabbit.~だれかな？|うさぎ|いぬ|ねこ|not が あるから いぬでは ないよ。rabbit が うさぎ。|ふたつめの ぶんを きこう。
まちがい さがし|🐶 に This is a cat. と いったよ。~cat を なにに かえる？|dog|cow|lion|わんわん なく いぬは dog だね。|えの どうぶつを よく みよう。
engphrase
ぴったりの え|A yellow banana.~どれかな？|🍌|🍎|🍇|yellow は きいろ。banana は バナナ。|いろと くだものの なまえを きこう。
いろを かえる|a red ball を あおい ボールに かえるよ。~red の かわりは？|blue|green|white|blue が あお。a blue ball だよ。|そらの ような いろ。
ことばの じゅん|みどりの かばんは？|a green bag|a bag green|a red bag|いろを さきに、ものの なまえを あとに いうよ。|みどりは green だね。
ものを かえる|A white dog.~いろを かえずに ねこに すると？|a white cat|a black cat|a white bird|white を のこして dog を cat に かえるよ。|はじめの いろを おぼえてね。
engactionSentence
だれが？|The rabbit is jumping.~とんでいるのは？|うさぎ|いぬ|ねこ|rabbit は うさぎ。jumping は とびはねているよ。|はじめの ほうを きこう。
なにを してる？|The cat is sleeping.~ねこは なにを している？|ねている|はしっている|うたっている|sleeping は ねている ところ。|めを とじて すやすや。
文を つくる|いぬが はしっているよ。~The dog is □.|running|eating|swimming|走るは run。いま しているときは running。|いそいで あしを うごかすよ。
ちがいを さがす|The bird is singing.~ぴったりの 文は？|とりが うたっている|とりが とんでいる|ねこが うたっている|bird は とり。singing は うたっているよ。|だれが、なにを しているかな？
daysEN
明日は？|Today is Friday.~明日は何曜日？|Saturday|Thursday|Monday|Friday は金曜日。その次は土曜日の Saturday。|きょうの次を考えよう。
日にちをたどる|Sunday の一つ前の曜日は？|Saturday|Monday|Wednesday|土曜、日曜の順だね。|日曜の前を考えよう。
季節の遊び|I like winter.~好きな季節に合う遊びは？|雪だるま作り|せみとり|秋のどんぐり集め|winter は冬。雪が積もるころだね。|寒い季節を思い浮かべよう。
語の仲間|月曜日と同じ「曜日」の仲間は？|Tuesday|spring|June|Tuesday は火曜日。spring は春、June は6月。|終わりの文字に注目。
enListening0
はじめの音|Ball. Book.~はじめに共通する音の文字は？|b|d|p|ball と book はどちらも b で始まるよ。|口を閉じてから出す音だよ。
同じ仲間|Cat. Cap. Dog.~cat と最初の音が同じものは？|cap|dog|どちらも違う|cat と cap は最初の音が同じ。|最初のところだけ短く言ってみよう。
おわりの音|Sun. Pen.~共通する最後の音を表す文字は？|n|s|p|どちらも舌先をつける n の音で終わるよ。|終わるところを長めに言ってみよう。
どこが違う？|Bag. Bat.~違う音はどこ？|さいご|はじめ|どこも同じ|ba までは同じ。g と t の音を聞き比べよう。|最初から順に比べよう。
enListening1
母音を比べる|Ship. Sheep.~ship の意味は？|船|ひつじ|靴|ship は船、sheep はひつじ。母音の音と長さが変わるよ。|短く聞こえるほうの語に注目。
最初の音|Rice. Lice.~ごはんを表す語の最初の文字は？|r|l|s|rice がごはん。r と l の音が違うね。|2語の初めを聞き比べよう。
おしまいの音|Cap. Cat.~最後が t の音の動物は？|ねこ|いぬ|うま|cat がねこ、cap はぼうしだね。|最後の子音を聞こう。
音を変える|Pen. Pin.~e の音を i の音に変えた語は？|pin|pan|pen|子音は p と n。真ん中だけ変わって pin だよ。|文字も真ん中だけ変えてみよう。
enListening2
つながりを聞く|I have a pen.~持っているものは？|ペン|かばん|定規|have a の後の pen が持っているものだよ。|動きを表す言葉の後を聞こう。
数を聞く|We need thirteen cups.~必要なカップは何個？|13個|30個|3個|thirteen は13。thirty は30。語尾に注目。|最後が teen か ty かを比べよう。
区切って聞く|See you next week.~次に会うのは？|来週|今日|来月|next week は来週を表すまとまり。|最後の2語が一組。
否定を聞く|I do not like milk. I like tea.~好きなものは？|お茶|牛乳|両方|not がある文は好きではないもの。二文目の tea だね。|後半に何が来たかな。
`);

(function(G){
  // Read a conversation from either side. The Japanese situation fixes the
  // intended speaker, time and response where several replies could fit.
  const conversations=[
    ['like3','Do you like cats?','ねこが好き','Yes, I do.','No, I don’t.','Yes, I can.','Do you like dogs?','いぬが苦手','No, I don’t.','Yes, I do.','Yes, it is.','Do you like ...? には do を使って返そう。'],
    ['can4','Can you swim?','泳げる','Yes, I can.','No, I can’t.','Yes, I do.','Can you skate?','スケートができない','No, I can’t.','Yes, I can.','No, I don’t.','Can で聞かれたら、できるかどうかを can で答えよう。'],
    ['talk','How are you?','元気','I’m fine.','I’m six.','It is blue.','How old are you?','9歳','I’m nine.','I’m fine.','It is nine yen.','How are you? は調子。How old は年齢を聞くよ。'],
    ['enSocialDialog0','Thank you.','どういたしましてと言う','You’re welcome.','I’m sorry.','See you.','Good morning!','同じ朝のあいさつを返す','Good morning!','Good night!','It’s ten.','お礼の後か、朝出会ったときかを考えよう。'],
    ['enInformationDialog0','How many pencils do you have?','2本持っている','Two.','Blue.','Fine.','What color is your bag?','赤いかばんを使っている','Red.','Seven.','Thank you.','How many は数。What color は色を聞くよ。'],
    ['enSocialDialog1','What fruit do you like?','りんごが好き','I like apples.','I’m tired.','I have a pen.','What do you want?','青いボールがほしい','I want a blue ball.','I like cats.','I see a chair.','like は好み、want はほしいものを表すよ。'],
    ['enInformationDialog1','Where is the ball?','ボールは机の下','Under the desk.','It is big.','At two.','Where is the cat?','ねこは箱の中','In the box.','On the box.','Under the box.','Where は場所を聞くよ。ものの位置を表す語に注意しよう。'],
    ['when5','When is your birthday?','誕生日は6月','In June.','At school.','I’m ten.','What time is the game?','試合は3時','At three.','In the park.','I like soccer.','When はいつ、What time は何時かを聞くよ。'],
    ['enSocialDialog2','Would you like some water?','水をもらいたい','Yes, please.','No, thank you.','It is Monday.','Can you help me?','喜んで手伝う','Sure.','I’m sorry, I can’t.','It’s sunny.','勧めやお願いを受けるかを考えよう。'],
    ['enInformationDialog2','How do you go to school?','バスで通学する','By bus.','At noon.','I’m hungry.','What time do you get up?','6時に起きる','At six.','By bike.','In the park.','How do you go は交通手段、What time は時刻を聞くよ。'],
    ['why6','Why do you like summer?','泳げるから夏が好き','Because I can swim.','In July.','I’m twelve.','Why do you like music?','歌うのが好きだから','Because I like singing.','In the music room.','At four.','Why は理由を聞くよ。Because の後ろに理由を続けよう。']
  ];
  for(const [id,q,s,a,b,c,q2,s2,d,e,f,hint] of conversations){
    const slot=['like3','can4'].includes(id)?'答えの最初に注目しよう。':'何について話しているかな？';
    G.extend(id,[
      ['返事を選ぶ',q+'~きみは「'+s+'」。どう返す？',a,b,c,`${q} の返事は、ここでは ${a} だよ。`,hint],
      ['別の場面',q2+'~伝えたいことは「'+s2+'」。合う返事は？',d,e,f,`${s2} と伝えるなら ${d} だね。`,hint],
      ['返事の意味',a+'~「'+q+'」への返事だよ。どんな意味？',s,s2,'おやすみを言う',`${a} で「${s}」と伝えたよ。`,slot],
    ]);
  }
})(GardenTutor);
GardenTutor.cases(`
like3
質問を作る|りんごが好きか聞きたい。~□ you like apples?|Do|Can|Are|Do you like apples? と聞こう。|好きかどうかを質問する言い方を思い出そう。
talk
返事から考える|I am ten years old.~この子にした質問は？|How old are you?|What color is it?|How are you?|ten years old は10歳。年齢をたずねたね。|返事に歳が出てくるよ。
enSocialDialog0
いつ言う？|See you tomorrow!~合う場面は？|明日も会う友達と別れる|名前を聞く|人数を数える|tomorrow は明日。また明日と伝えているよ。|いつまた会うのかな？
enInformationDialog0
聞きたいこと|It is green.~この返事がぴったりな質問は？|What color is it?|How old are you?|How many books?|green は緑だから色を質問したね。|数や年齢と区別しよう。
can4
質問を作る|友達がピアノをひけるか聞きたい。~□ you play the piano?|Can|Is|What|Can you ...? で、できるかどうかを聞けるよ。|能力について聞く言葉は？
enSocialDialog1
会話を続ける|I like soccer. How about you?~サッカーが好きなあなたは、同じ気持ちをどう伝える？|Me too.|I don’t like it.|See you.|Me too. で「私も」と答えられるよ。|相手と同じ気持ちだよ。
enInformationDialog1
質問を直す|本の場所を聞くよ。How old is the book? の How old を何に変える？|Where|What color|How much|Where is the book? で本の場所をたずねるよ。|年齢や色、値段の質問とは違うね。
when5
予定を確認|The concert is on Friday at five.~曜日と時刻に合うのは？|金曜5時|土曜5時|金曜4時|Friday が曜日。at five が時間だね。|on の後と at の後に注目。
enSocialDialog2
依頼を作る|窓を開けてもらいたい。~どれが丁寧なお願い？|Could you open the window?|I can open the window.|The window is open.|Could you ...? で人にお願いできるよ。|相手に何かを頼む言い方だね。
enInformationDialog2
質問を選ぶ|Because it is fun.~理由を引き出した質問は？|Why do you play tennis?|When do you play tennis?|Where do you play tennis?|楽しいから、は理由。Why でたずねたんだね。|場所か、時か、理由か考えよう。
why6
つなぐ言葉|I like spring □ I can see flowers.~理由をつなぐ言葉は？|because|but|or|because の後ろが春を好きな理由だよ。|「なぜなら」に合う言葉。
engplaceSentence
場所を聞く|The dog is in the park.~いぬは どこ？|公園|学校|駅|park は公園。in the park で公園の中だよ。|in の後に注目。
文を作る|「ねこは部屋の中にいます。」~The cat is in the □.|room|tree|car|room は部屋。in は中を表すよ。|家の中の場所だね。
主役を探す|The bird is in the tree.~木にいるのは？|鳥|ねこ|いぬ|最初の bird が鳥だよ。tree は木。|はじめの言葉に注目。
文を直す|The dog is at school.~いぬが家にいる文にするには school を何に変える？|home|work|sea|at home は家にいることを表すよ。|学校からおうちに帰るよ。
engbeside
位置の違い|The pen is under the book.~ペンは本のどこ？|下|上|中|under は下。ペンは本の下だね。|位置の言葉を探そう。
上にのせる|箱の上にボールをのせた。~The ball is □ the box.|on|in|under|on は表面にのっているときに使うよ。|箱の外の上側だね。
となりは？|The bag is beside the chair.~いすのとなりにあるものは？|かばん|本|えんぴつ|beside はとなり。bag はかばんだよ。|最初のものの名前に注目。
逆から見る|The cup is on the book.~カップから見て本はどこ？|下|上|中|本の上にカップを置いたら、その下には本があるよ。|どちらがのっているのかな？
monthsEN
次の月|June の次は？|July|May|August|6月の次は7月。July だよ。|6月の次を思い出そう。
何番目？|October は1月から数えると何番目？|10番目|8番目|12番目|September が9月、次の October は10月。|年の終わりからたどってみよう。
予定|The festival is in August.~お祭りは何月？|8月|4月|7月|August は8月。April は4月だよ。|A で始まる二つの月を区別してね。
年をまたぐ|December のすぐ後の月は？|January|November|February|12月の次は次の年の1月だよ。|新しい年のはじめ。
townEN
行き先|Go to the library.~どんな用事に合う？|本を借りる|電車に乗る|切手を買う|library は図書館だよ。|そこにあるものを思い出そう。
道順|Go straight and turn right.~最初にするのは？|まっすぐ進む|左に曲がる|右に曲がる|Go straight が先。その後に右に曲がるよ。|and の前を聞こう。
場所の説明|The bank is next to the park.~銀行はどこ？|公園のとなり|駅の前|学校の中|next to はとなり。park は公園だよ。|場所を表すまとまりを聞こう。
案内を直す|左に曲がってほしい。Turn right. の right を何に変える？|left|straight|back|Turn left. で左に曲がるよ。|右の反対の言い方を思い出そう。
order5
だれが先？|play、I、baseball を並べて「野球をします」と伝えるよ。~最初の語は？|I|play|baseball|I play baseball. 誰がするのかを先に置くよ。|自分を表す語を探そう。
質問の形|泳げるか質問する正しい順は？|Can you swim?|You swim can?|Swim can you?|Can を先頭にして、相手と動作を続けるよ。|できるか聞くときの形だね。
説明の順|「青いかばんがほしい」に合うのは？|I want a blue bag.|I a bag blue want.|Blue a want I bag.|I want の後ろに、色とものを置こう。|ほしいものは文の後ろだよ。
いつのこと？|I play soccer on Sundays.~日曜日に、を表す最後のまとまりは？|on Sundays|play soccer|I play|曜日の前に on。日曜ごとにサッカーをするよ。|曜日の名前を探そう。
dreamEN
だれの夢？|My sister wants to be a nurse.~看護師になりたいのは誰？|姉か妹|自分|父|My sister は自分の姉か妹だよ。|文の主語に注目。
文の穴埋め|先生になりたい。~I want to □ a teacher.|be|have|see|want to be で「なりたい」だよ。|職業の前のまとまりを見よう。
理由を選ぶ|I want to be a vet. I love animals.~職業と理由が合うのは？|動物が好きで獣医になりたい|音楽が好きで歌手になりたい|野球が好きで選手になりたい|vet は獣医。animals が理由の手がかり。|二つ目の文の好きなものを読もう。
今と将来|I am a student. I want to be a pilot.~将来の夢は？|パイロット|学生|医師|I am は今のこと。want to be はこれからだよ。|二つの文の時を区別しよう。
pastEN
いつ行った？|I went to the zoo yesterday.~動物園へ行ったのは？|昨日|今日|明日|yesterday は昨日。went は行ったという意味だよ。|文の最後を聞こう。
過去の動作|昨日サッカーをした。~I □ soccer yesterday.|played|play|playing|過去の話なので play に ed がつくよ。|いつの話かに注目。
順をたどる|First I ate lunch. Then I played tennis.~先にしたことは？|昼食を食べた|テニスをした|夕食を作った|First の後の ate lunch が最初だよ。|First と Then を区別しよう。
今と昔|I was in Osaka last week. I am in Tokyo now.~先週いたのは？|大阪|東京|京都|was と last week の文が先週のことだよ。|now は今を表すよ。
signsEN
開始時刻|Open at nine. Close at four.~開くのは何時？|9時|4時|5時|Open の後が開く時刻だね。|閉まる時刻と区別しよう。
注意書き|Do not run.~どんな行動が合う？|歩いて進む|走って進む|全速力で競走する|Do not で「しないで」。run は走ること。|禁止されている行動を考えよう。
場所を探す|Exit~この表示を探すのはどんなとき？|外に出たい|運賃を調べたい|飲み物を注文したい|Exit は出口を示す言葉だよ。|建物の案内を思い出そう。
曜日の条件|Closed on Mondays.~いつ休み？|月曜日|土曜日|金曜日|Closed は閉まっていること。Mondays は月曜日だよ。|休みと曜日を結びつけよう。
letter6
あて先|Dear Kai,~このカードを受け取る人は？|カイ|差出人本人|名前は書かれていない|Dear の後に相手の名前を書くよ。|カードのはじめの部分だね。
お礼を書く|プレゼントをもらった感謝を伝えるなら？|Thank you for the gift.|I want a gift.|This is my gift.|Thank you for の後にお礼を言いたいものが続くよ。|感謝を伝える言葉はどれかな。
結び|See you soon!~最後の一言の意味は？|またすぐ会おうね|昨日はありがとう|元気ですか|soon はもうすぐ。次に会うことを楽しみにしているね。|別れぎわの表現だよ。
返事を書く|What sport do you like?~手紙への返事に合う文は？|I like tennis.|I am eleven.|I live in Japan.|好きなスポーツを聞かれたから、テニスが好きと答えよう。|質問の中の sport に注目。
`);
