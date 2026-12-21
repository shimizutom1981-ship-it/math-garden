(function(root){
  'use strict';
  const sets={
    walk:['にわで おさんぽ','きいて うごかす','🌳'],
    shop:['おかいもの','かずと しなもの','🧺'],
    cook:['おりょうり','えいごで つくる','🥣'],
    chat:['おしゃべり','にわっちと はなす','💬'],
    spell:['きいて かく','ことばの つづり','✏️'],
    read:['よんで みよう','メモや おてがみ','📖']
  };
  const games={},add=(id,type,title,cards,art='')=>{
    games[id]={id,type,title,cards,art};
  };
  const directions={
    u:[-3,'up','上に'],d:[3,'down','下に'],l:[-1,'to the left','左に'],r:[1,'to the right','右に']
  };
  for(const [id,title,start,steps] of [
    ['walk1','あおい はな',4,'u r d'],['walk2','どんぐりの みち',4,'l d r r'],
    ['walk3','ことりの き',6,'r2 u2 l d'],['walk4','いけの まわり',2,'l2 d2 r2 u'],
    ['walk5','やまを こえて',7,'u2 r d2 l2'],['walk6','おうちへ かえろう',8,'l u r u l2']
  ]){
    let at=start;
    add(id,'walk',title,steps.split(' ').map(v=>{
      const [delta,word,jp]=directions[v[0]],n=Number(v[1]||1),from=at;
      at+=n*delta;
      return {from,answer:at,en:`Move ${n===1?'one space':'two spaces'} ${word}.`,jp:`${jp} ${n}マス すすんでね。`};
    }));
  }
  const foods={
    apple:['🍎','りんご'],orange:['🍊','オレンジ'],banana:['🍌','バナナ'],lemon:['🍋','レモン'],
    carrot:['🥕','にんじん'],tomato:['🍅','トマト'],potato:['🥔','じゃがいも'],egg:['🥚','たまご'],
    peach:['🍑','もも'],strawberry:['🍓','いちご'],cookie:['🍪','クッキー'],cupcake:['🧁','カップケーキ'],
    milk:['🥛','ぎゅうにゅう'],rice:['🍚','ごはん'],bread:['🍞','パン'],cheese:['🧀','チーズ'],
    salt:['🧂','しお'],honey:['🍯','はちみつ'],butter:['🧈','バター'],water:['💧','みず'],grape:['🍇','ぶどう'],
    spoon:['🥄','スプーン'],bowl:['🥣','ボウル'],pan:['🍳','フライパン'],ice:['🧊','こおり']
  };
  const plural={tomato:'tomatoes',potato:'potatoes',strawberry:'strawberries',peach:'peaches'};
  for(const [id,title,cart] of [
    ['shop1','くだものやさん','apple2 banana1 orange3'],['shop2','やさいやさん','carrot1 tomato3 potato2'],
    ['shop3','おやつの じかん','cookie3 cupcake2 peach1'],['shop4','ピクニック','egg2 strawberry2 lemon1'],
    ['shop5','パーティーの ひ','peach3 orange1 cookie2'],['shop6','おつかい めいじん','tomato2 potato1 strawberry3']
  ]){
    const items=cart.split(' ').map(x=>x.slice(0,-1));
    add(id,'shop',title,cart.split(' ').map((x,j)=>{
      const what=items[j],n=Number(x.at(-1)),count=['','one','two','three'][n],other=items[(j+1)%3];
      const thing=count+' '+(n===1?what:plural[what]||what+'s');
      const en=[`I'd like ${thing}, please.`,`Can I have ${thing}?`,`I need ${thing}.`][j];
      return {en,jp:foods[what][1]+'を '+n+'こ ください。',answer:x,choices:[x,what+(n%3+1),other+n]};
    }));
  }
  const cook=(id,title,art,rows)=>add(id,'cook',title,rows.map(([en,jp,options])=>{
    const choices=options.split(' ');
    return {en,jp,answer:choices[0],choices};
  }),art);
  cook('cook1','くだもの サラダ','🥗',[
    ['Put an apple in the bowl.','ボウルに りんごを いれよう。','apple orange carrot'],
    ['Add a banana.','バナナを たそう。','banana lemon strawberry'],
    ['Add some strawberries.','いちごを たそう。','strawberry tomato apple'],
    ['Mix with a spoon.','スプーンで まぜよう。','spoon salt water']]);
  cook('cook2','サンドイッチ','🥪',[
    ['Put some bread on the plate.','おさらに パンを のせよう。','bread cheese rice'],
    ['Add some cheese.','チーズを のせよう。','cheese butter egg'],
    ['Add a tomato.','トマトを のせよう。','tomato apple carrot'],
    ['Put some bread on top.','うえに パンを のせよう。','bread rice carrot']]);
  cook('cook3','レモネード','🍹',[
    ['Pour some water into the glass.','コップに みずを いれよう。','water milk salt'],
    ['Squeeze the lemon.','レモンを しぼろう。','lemon banana orange'],
    ['Add some honey.','はちみつを いれよう。','honey salt butter'],
    ['Add some ice.','こおりを いれよう。','ice water milk']]);
  cook('cook4','やさいスープ','🍲',[
    ['Put a potato in the pot.','なべに じゃがいもを いれよう。','potato egg apple'],
    ['Add a carrot.','にんじんを たそう。','carrot tomato potato'],
    ['Pour in some water.','みずを そそごう。','water milk honey'],
    ['Add a little salt.','しおを すこし いれよう。','salt honey butter']]);
  cook('cook5','バナナミルク','🥤',[
    ['Peel a banana.','バナナの かわを むこう。','banana apple tomato'],
    ['Mash it with a spoon.','スプーンで つぶそう。','spoon bowl pan'],
    ['Pour in some milk.','ぎゅうにゅうを たそう。','milk ice water'],
    ['Add a little honey.','はちみつを すこし たそう。','honey salt cheese']]);
  cook('cook6','おにぎり','🍙',[
    ['Get a bowl.','ボウルを よういしよう。','bowl pan spoon'],
    ['Put some rice in the bowl.','ボウルに ごはんを いれよう。','rice bread cheese'],
    ['Add a little salt.','しおを すこし いれよう。','salt butter honey'],
    ['Put some cheese in the middle.','まんなかに チーズを いれよう。','cheese carrot banana']]);

  // Every reply here is a valid choice. The garden companion responds to
  // what the child chose, instead of treating a preference as a test.
  function chat(id,title,art,rows){
    add(id,'chat',title,rows.map(([en,jp,a,x,ra,b,y,rb])=>({en,jp,replies:[[a,x,ra],[b,y,rb]]})),art);
  }
  chat('chat1','おはよう','🌞',[
    ['Good morning!','おはよう！','Good morning!','おはよう！','What a lovely day!','Hello!','やあ！','Nice to see you!'],
    ['How are you today?','きょうは どんな きぶん？',"I'm happy.",'うれしいよ。',"I'm happy, too!","I'm sleepy.",'ねむいよ。',"Let's rest here."],
    ['Would you like some water?','おみずは どう？','Yes, please.','うん、おねがい。','Here you are.','No, thank you.','ううん、ありがとう。','All right.']]);
  chat('chat2','おひるごはん','🥪',[
    ['What would you like for lunch?','おひるは なにが いい？',"I'd like a sandwich.",'サンドイッチが いいな。','Here is your sandwich.',"I'd like some soup.",'スープが いいな。','Here is your soup.'],
    ['What would you like to drink?','のみものは どうする？','Milk, please.','ぎゅうにゅうを おねがい。','Here is your milk.','Water, please.','みずを おねがい。','Here is your water.'],
    ['Would you like a cookie?','クッキーも たべる？','Yes, please.','うん、おねがい。','Here you are.','No, thank you.','ううん、ありがとう。','All right.']]);
  chat('chat3','いっしょに あそぼう','🪁',[
    ['What do you like to do?','なにを するのが すき？','I like to sing.','うたうのが すき。','Sing with me!','I like to draw.','えを かくのが すき。','Here is a pencil.'],
    ['Can you swim?','およげる？','Yes, I can.','うん。','I can swim, too!',"No, I can't.",'およげないよ。',"That's OK."],
    ['What shall we play?','なにして あそぶ？',"Let's play tag.",'おにごっこしよう。',"You can chase me!","Let's play soccer.",'サッカーしよう。',"I'll get the ball."]]);
  chat('chat4','まちを あんない','🏫',[
    ['Where do you want to go?','どこに 行きたい？','To the park, please.','公園へ おねがい。','The park is near the river.','To the library, please.','図書館へ おねがい。','The library is near the school.'],
    ['Shall we walk?','あるいて 行く？',"Yes, let's walk.",'うん、あるこう。','Look at the flowers!',"Let's take the bus.",'バスで 行こう。','Here comes the bus.'],
    ['Can you see the big tree?','大きな木が見える？','Yes, I can.','うん。','We are almost there!',"No, I can't.",'見えないよ。','Look to your left.']]);
  chat('chat5','にわの おみせ','🎁',[
    ['Can I help you?','何をお探しですか？',"I'm looking for a gift.",'おくりものを さがしています。','How about some flowers?',"I'm just looking.",'見ているだけです。','Take your time.'],
    ['Which color do you like?','どちらの色がすき？','I like blue.','青がすきです。','Blue like the sky!','I like yellow.','黄色がすきです。','Yellow like the sun!'],
    ['Do you need a bag?','ふくろは いりますか？','Yes, please.','はい、お願いします。','Here you are.','I have my own bag.','ふくろを 持っています。','Great!']]);
  chat('chat6','おたんじょうび','🎂',[
    ['When is your birthday?','たんじょうびは いつ？ おはなしの 中の 人に なろう。',"It's in May.",'5月です。','I love spring!',"It's in August.",'8月です。','I love summer!'],
    ['What kind of cake do you like?','どんな ケーキが すき？','Chocolate cake.','チョコレートケーキ。','I like chocolate, too!','Strawberry cake.','いちごのケーキ。','I love strawberries!'],
    ['What do you want for your birthday?','たんじょうびに ほしいものは？','I want a book.','本がほしいです。',"Let's read together!",'I want a kite.','たこがほしいです。',"Let's fly it together!"]]);

  [
    ['みぢかな もの','cat ねこ|dog いぬ|sun たいよう|bus バス|pen ペン'],
    ['たのしい にわ','tree 木|bird とり|fish さかな|frog かえる|flower はな'],
    ['おいしい もの','apple りんご|egg たまご|milk ぎゅうにゅう|banana バナナ|bread パン'],
    ['いろいろな いろ','red あか|blue あお|green みどり|white しろ|black くろ'],
    ['がっこう','bag かばん|book 本|desk つくえ|school 学校|pencil えんぴつ'],
    ['まちで みつけよう','park 公園|train 電車|river 川|garden 庭|library 図書館']
  ].forEach(([title,words],i)=>add('spell'+(i+1),'spell',title,words.split('|').map(w=>{
    const [answer,jp]=w.split(' ');
    return {en:answer,jp,answer};
  })));
  function read(id,title,art,en,jp,quiz){
    add(id,'read',title,quiz.map(([question,answer,x,y])=>({en,jp,question,answer,choices:[answer,x,y]})),art);
  }
  read('read1','わたしの ペット','🐾','I have a cat. Her name is Lily. She likes fish.',
    'ねこを かっています。なまえは リリー。さかなが すきです。',
    [['どんな ペット？','ねこ','いぬ','うさぎ'],['なまえは？','リリー','エミ','ルナ'],['すきな ものは？','さかな','りんご','チーズ']]);
  read('read2','おきてがみ','📝','Hi, Tom! Your red bag is on the chair. Your lunch is in the kitchen.',
    'やあ、トム！きみの赤いかばんはいすの上。おひるごはんは台所にあるよ。',
    [['だれへの メモ？','トム','サム','リリー'],['かばんの 色は？','赤','白','青'],['おひるごはんは どこ？','台所','いすの上','かばんの中']]);
  read('read3','たのしい なつやすみ','🚲','It is sunny today. We ride our bikes to the park. We play soccer under the blue sky.',
    '今日は晴れです。自転車で公園に行きます。青空の下でサッカーをします。',
    [['天気は？','晴れ','雨','雪'],['どうやって公園へ？','自転車','バス','歩いて'],['何をする？','サッカー','テニス','読書']]);
  read('read4','ピクニックの おさそい','🧺',"Let's have a picnic on Saturday. Meet me at the station at ten. Bring your lunch and a hat.",
    '土曜日にピクニックしよう。10時に駅で会おうね。お弁当とぼうしを持ってきて。',
    [['何曜日に行く？','土曜日','日曜日','月曜日'],['どこで会う？','駅','公園','学校'],['お弁当のほかに必要なものは？','ぼうし','時計','雨がさ']]);
  read('read5','本の こうかん会','📚','Our book swap starts at two in the afternoon. Bring one book to the library. You can take a different book home.',
    '本の交換会は午後2時からです。図書館に本を1冊持ってきてください。別の本を家に持ち帰れます。',
    [['何時に始まる？','午後2時','午前2時','正午'],['どこへ持っていく？','図書館','家','体育館'],['交換会でできることは？','別の本を持ち帰る','新しい本を買う','2冊を借りる']]);
  read('read6','雨の日の お知らせ','☂️','The garden concert is on Sunday. It starts at three. If it rains, we will play in the school gym. The time will not change.',
    '庭の演奏会は日曜日の3時に始まります。雨のときは学校の体育館で演奏します。時刻は変わりません。',
    [['どんな行事？','演奏会','運動会','映画会'],['雨のときの会場は？','学校の体育館','庭','駅'],['雨の場合の開始時刻は？','3時','4時','別の日に延期']]);
  // Build prompts from fixed course data only. No user input is synthesised.
  function clips(){
    const lines=[];
    for(const game of Object.values(games))for(const card of game.cards){
      lines.push(card.en);
      if(card.replies)for(const [what,,reply] of card.replies)lines.push(what,reply);
    }
    return [...new Set(lines)];
  }
  root.GardenEnglishData={sets,games,foods,clips};
})(globalThis);
