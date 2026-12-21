/* Language in context, independent of a particular textbook. */
(function({lesson,cards},{words,row,qa}){
  const fill=(grade,id,title,ask,rule,pairs)=>{
    const a=pairs.split('|').map(x=>x.split('='));
    lesson(grade,id,title,a.length,i=>{
      const [text,right,x,y]=a[i];
      const calendar=id==='small1'&&i===0?'<div class="unit-calendar">きのう ← <b>📅 いま</b> → あした</div>':'';
      const task=qa(ask,calendar+words(text),right,[x,y],rule+'　「'+right+'」だよ。');
      if(id==='sounds1')task.jpSound=text.split(' ').at(-1).replace('□',right);
      if(id==='small1')task.jpSound=right;
      return task;
    });
  };
  fill('j1','small1','ちいさい もじと のばす おと','ぴったりの ことばは？','こえに だして よんでみよう。',
    'きのう と あしたの あいだは？=きょう=きよう=きょ|くびの ながい どうぶつ 🦒=きりん=きっりん=きりーん|きに ついた 🍃=はっぱ=はつぱ=はぱ|にんじんを たべる 🐇 の うごき=ぴょん=ぴよん=ぴおん|べんきょうを する ところ 🏫=がっこう=がこう=がつこう|あまい おやつ 🍰=ケーキ=ケキ=ケッキ|しゃしんを とる ときの おと=カシャ=カシヤ=カシア');
  fill('j1','sounds1','おとを つなげよう','□に はいるのは？','ちいさい もじと、のばす おとに ちゅうい。',
    '🎺 ら□ぱ=っ=つ=ー|🚃 でんし□=ゃ=や=ゅ|🐘 ぞ□=う=お=っ|🍦 ソフトクリ□ム=ー=イ=ッ|📮 ゆ□びん=う=ゆ=っ|🍵 おち□=ゃ=や=ょ|🌷 チュ□リップ=ー=ッ=ウ|🎫 き□ぷ=っ=つ=う|🥒 き□うり=ゅ=ゆ=ょ');
  const sentence=(grade,id,title,ask,rule,data)=>cards(grade,id,title,ask,rule,data);
  sentence('j2','subject2','主語と じゅつ語','「だれが」「何が」に あたるのは？','「どうした」のは だれかな。',
    'ねこが 木に のぼった。=ねこが|あさ、鳥が ないた。=鳥が|川で 魚が はねた。=魚が|風が つよく ふく。=風が|くもが 空に うかぶ。=くもが|先生が えを かいた。=先生が');
  fill('j2','verb2','どうした・どんなだ','文の じゅつ語は？','主語の ようすや うごきを 表す ことばを さがそう。',
    '月が とても あかるい。=あかるい=とても=月が|わたしは 庭を はしる。=はしる=庭を=わたしは|空が とても 青い。=青い=空が=とても|あさ、花が ひらいた。=ひらいた=あさ=花が|きょうは 雨だ。=雨だ=きょうは=きょう|犬が 大きく ほえた。=ほえた=犬が=大きく');
  fill('j3','refer3','指し示す言葉','【　】は何のこと？','前の文にもどり、置きかえて読もう。',
    '畑の近くに小屋がある。【そこ】にくわを置いた。=小屋=くわ=空|犬にボールを投げた。犬は【それ】をくわえた。=ボール=犬=手|弟から手紙が来た。【これ】は大事にしまおう。=手紙=弟=机|駅の前に店がある。【そこ】でパンを買った。=店=駅の中=パン|姉が絵をかいた。ぼくは【それ】を見た。=絵=姉=ぼく|父が庭に木を植えた。【その木】に実がなった。=父が植えた木=実=父');
  fill('j3','paragraph3','段落のまとまり','この段落の小見出しは？','二つの文に共通する内容を選ぼう。',
    '子犬は朝、草の上を走る。夕方にはボールを追う。=子犬の運動=子犬の食事=犬の色|朝はパンを焼く。昼は店にパンをならべる。=パン屋の仕事=パンの味=店の歴史|葉に水をかけた。土がかわかないよう気をつけた。=花の世話=実の味=生き物の足|駅にはバスが来る。タクシーものりばで待つ。=駅前の乗り物=電車の速さ=道の昔|かさを立てる所を作った。タオルも用意した。=雨の日の準備=夏の遊び=朝の食事|本に紙のカバーをかける。読む前に手もふく。=本を大切にする工夫=本のねだん=図書館への道');
  sentence('j4','poem4','俳句と季節','句にある季語が表す季節は？','景色や生き物に目を向けよう。',
    'たんぽぽを　かぞえる声が　土手の上=春|せみしぐれ　ひとりの道も　にぎやかに=夏|赤とんぼ　帰る二人の　かげ長し=秋|雪だるま　朝のひかりに　まぶしそう=冬|春の雨　えんぴつの音　よくひびく=春|かき氷　したを見せ合う　青と赤=夏|つららから　水が一つぶ　朝がくる=冬');
  fill('j4','edit4','書いた文を直す','【　】を直すなら？','重なりや、文の終わりに気をつけよう。',
    '昨日、町へ【行きます】。=行きました=行きましょう=行きたいです|【頭痛が痛い】ので休む。=頭が痛い=頭が頭痛だ=頭痛がとても痛い|今朝は【一番最初】に着いた。=最初=まず最初=一番一番|好きな遊びは、なわとび【をする】。=だ=をした=をしよう|犬が【走り】。=走った=走ると=走りながら|先生の話【が】聞いた。=を=に=と');
  fill('j5','classics5','古典の言葉と短歌','読み方や形式として合うのは？','声に出して今の表現と比べよう。',
    '昔の「けふ」を今の読み方で=きょう=けふう=きのう|昔の「こゑ」を今の読み方で=こえ=こを=こい|昔の「きのふ」を今の読み方で=きのう=きのふう=きょう|「いと美し」の「いと」の意味=とても=少しも〜ない=いつか|短歌の基本の音数=五七五七七=五七五=七七五五|俳句の基本の音数=五七五=五七五七七=五五五|昔の「言ふ」を今の読み方で=いう=いわ=いい');
  fill('j5','plan5','文章の組み立て','目的に合う書き方は？','読み手は何を知りたいか考えよう。',
    '観察結果を日ごとに報告する。=日付の順に並べる=名前を長く書く=結論を消す|二つの町の交通を比べる。=同じ項目で整理する=片方だけ書く=天気だけを書く|自分の意見を支えたい。=理由や例を添える=同じ意見を三回書く=話題を変える|初めての人に工作を教える。=手順と図を添える=材料をかくす=感想だけにする|調査の結果と自分の考えを伝える。=事実と意見を分ける=予想を事実と書く=調べ方を消す|一年生に行事を説明する。=分かる言葉に言い直す=難しい語を増やす=日時を省く');
  fill('j6','sources6','引用と出典','資料を正確に使うには？','だれが何を言ったか、元の資料までたどれるようにしよう。',
    '本の一文をそのまま引用する。=かぎ括弧で示し出典を書く=作者を自分に変える=言葉を勝手に変える|本を要約して紹介する。=要点を自分の言葉でまとめ出典を書く=都合の悪い事実を消す=題名だけ言う|調べた数字が二つの資料で異なる。=調査年や対象を照合する=大きい方を残す=どちらも二倍にする|ウェブの資料を記録する。=発信者・題名・URL・閲覧日を記す=色だけ書く=機器名だけ書く|自分の考えを書き足す。=引用の外に分けて書く=元の話者の言葉に混ぜる=出典を消す|図を引用する前に確かめる。=表題・単位・出典=自分の身長=紙の色だけ');
  fill('j6','revise6','伝わる表現と推敲','意味が伝わる書き直しは？','主語・述語と、言い過ぎに注意しよう。',
    '10人中、賛成は7人、反対は3人だった。=反対は全体の3割だった=賛成したのは全員だった=反対は7人だった|参加者10人中、8人が楽しいと回答した。=参加者の8割が楽しいと答えた=全校生徒の8割が楽しい=全員が楽しい|原因は、日光が足りなかったからだ。=原因は日光の不足だ=原因は足りなかったからである=原因は日光をさえぎる|弟が見たのは赤い鳥だ。=弟は赤い鳥を見た=赤い弟が鳥を見た=鳥は赤い弟を見た|私は本を借り、妹は本を返した。=借りたのは私で、返したのは妹だ=二人とも本を借りた=私は妹に貸した|雨でも大会は行う。=雨が降っても開催する=雨の日だけ開催する=雨なら必ず休む');
  for(const grade of [3,4]){
    const upper=grade===3;
    lesson('e'+grade,'alphabet'+grade,upper?'アルファベットの大文字':'アルファベットの小文字',26,i=>{
      const letter=(j,caps)=>String.fromCharCode((caps?65:97)+(j%26));
      const cue=letter(i,!upper),a=letter(i,upper);
      return qa('ペアになる'+(upper?'大':'小')+'文字は？',row(cue),a,('bdpq'.includes(cue.toLowerCase())?[...('bdpq')].filter(l=>l!==cue.toLowerCase()).map(l=>upper?l.toUpperCase():l):[letter(i+2,upper),letter(i+7,upper)]),
        '大文字と小文字をいっしょに読もう。'+letter(i,true)+' '+letter(i,false),letter(i,true));
    });
  }
  const dialogs=(grade,id,title,items)=>{
    const list=items.split('|').map(item=>item.split('='));
    lesson('e'+grade,id,title,list.length,i=>{
      const [jp,prompt,answer,x,y]=list[i];
      return qa('返事はどれ？',words(jp+'<br><span lang="en">'+prompt+'</span>'),answer,[x,y],'相手と交代して言ってみよう。'+prompt+' → '+answer,prompt);
    });
  };
  dialogs(3,'like3','すきなものを聞く','りんごがすき！=Do you like apples?=Yes, I do.=No, I don’t.=It’s red.|青がすき。=What color do you like?=Blue.=Four.=Monday.|すきな動物は犬。=What animal do you like?=Dogs.=Blue.=Soccer.|テニスはすきじゃない。=Do you like tennis?=No, I don’t.=Yes, I do.=I’m fine.|すきな食べ物はいちご。=What food do you like?=Strawberries.=Cats.=Swimming.|すきなスポーツは野球。=What sport do you like?=Baseball.=Green.=Sunday.');
  dialogs(4,'can4','できることを聞く','泳げるよ。=Can you swim?=Yes, I can.=No, I can’t.=I’m ten.|歌えるよ。=What can you do?=I can sing.=I like cats.=Sunday.|ピアノはひけないよ。=Can you play the piano?=No, I can’t.=Yes, I can.=It’s blue.|自転車に乗れるよ。=Can you ride a bike?=Yes, I can.=No, I can’t.=I’m fine.|鳥だよ。=What can fly?=A bird.=A desk.=A book.|テニスはできないよ。=Can you play tennis?=No, I can’t.=Yes, I can.=It’s sunny.');
  dialogs(5,'when5','誕生日・予定を聞く','誕生日は5月1日。=When is your birthday?=May first.=I’m ten.=Blue.|試合は日曜日。=When is the game?=On Sunday.=At the park.=Soccer.|今は3時。=What time is it?=It’s three.=It’s hot.=Yes, I do.|夏休みは7月から。=When does summer vacation start?=In July.=At school.=I can swim.|今日は火曜日。=What day is it?=Tuesday.=It’s fine.=I’m happy.|昼食は12時。=What time do you eat lunch?=At twelve.=At home.=Rice.');
  fill('e5','order5','英語の語順','絵日記の文として自然なのは？','だれが、どうする、何を、の順に読もう。',
    '私はサッカーが好き。=I like soccer.=I soccer like.=Like soccer I.|私は泳げます。=I can swim.=I swim can.=Swim I can.|私は犬を飼っています。=I have a dog.=I a dog have.=Have dog I a.|あなたは何が好き？=What do you like?=What you like do?=You what do like?|私は本がほしい。=I want a book.=A I want book.=I a want book.|あなたは走れますか。=Can you run?=Can run you?=You run can?');
  dialogs(6,'why6','理由を伝える会話','星が好きだから。=Why do you want to be an astronaut?=Because I love stars.=On Sunday.=At school.|動物が好きだから。=Why do you want to be a vet?=Because I love animals.=Yes, I do.=It’s red.|去年の夏は海へ。=Where did you go last summer?=To the beach.=In July.=My father.|キャンプでカレーを作った。=What did you cook?=Curry.=My friend.=At noon.|一緒に行ったのは家族。=Who did you go with?=My family.=Last summer.=By bus.|電車で京都へ。=How did you go to Kyoto?=By train.=My sister.=In May.');
  fill('e6','letter6','カードの読み書き','メッセージに合う一文は？','相手と目的を思いうかべよう。',
    '誕生日を祝う。=Happy birthday!=Good night!=Welcome home!|贈り物のお礼を伝える。=Thank you for the gift.=See you soon.=It’s sunny.|会いたい気持ちを伝える。=I want to see you.=I want a bike.=I’m at home.|一緒に遊ぼうと誘う。=Let’s play together.=I played alone.=It was cold.|試合の前に応援する。=Good luck!=Happy New Year!=What time is it?|近いうちにまた会おう。=See you soon.=I like art.=It was great.');
})(UnitKit,GardenKit);
