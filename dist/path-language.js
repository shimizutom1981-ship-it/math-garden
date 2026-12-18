/* Stable read-only views of the existing local banks. No Practice selection,
   progress, switches or rewards are modified here. */
(function({add,at,row,words,qa,intro,others}){
  const clean=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>');
  const jp=(id,title,skill,stages,ask='ぴったりの こたえは？')=>{
    const def=Practice.defs.find(d=>d.id===skill);
    const rows=stages.flatMap(i=>JP_BANK[def.courses[i]-JP_START]);
    const art=(q,a)=>{
      const p=skill==='sentence'&&PicturePositionExpansion.items.find(item=>item.row[0]===q&&item.row[1]===a);
      return words(clean(q))+(p?positionPicture(p.position,p.animal):'');
    };
    const [q,a,,why]=rows[0];
    add(id,title,intro(ask,art(q,a),row(clean(a)),why||'「'+a+'」だよ。こえに だしてみよう。','たしかめる'),rows.length,i=>{
      const [q,a,options,hint]=rows[i];
      return qa(ask,art(q,a),a,options.split('|'),hint||'「'+a+'」だよ。おなじ おとを さがそう。');
    });
  };
  for(let g=1;g<=6;g++)jp('kanji'+g,'かんじと 読み方','jp_gradeKanji',[g-1],'なんと よむかな？');
  jp('kanaPic','えの なまえ','letters',[1]);
  jp('kanaFill','ひらがなを いれる','letters',[2],'□に はいるのは？');
  jp('katakanaAll','カタカナを よむ','katakana',[0],'カタカナで かくと？');
  jp('antonym','はんたいの いみ','words',[0],'はんたいの ことばは？');
  jp('phraseJP','ことばの くみあわせ','words',[1]);
  jp('punct','まると てん','jp_punctuation',[0]);
  jp('quotes','かぎかっこ','jp_punctuation',[1]);
  jp('jpFirst','ぶんと ばしょ','sentence',[0,1]);
  jp('jpSentence','ぶんの いみ','sentence',[2]);
  jp('placeJP','ばしょを よむ','reading',[0]);
  jp('orderJP','できごとの じゅん','reading',[1]);
  jp('mindJP','きもちを よむ','reading',[2]);
  jp('storyName','お話の 題名','readingKanji',[0]);
  jp('radical','漢字の部首','jp_radicalDictionary',[0,1]);
  jp('dictOrder','辞典を引く','jp_radicalDictionary',[2,3]);
  for(let k=0;k<3;k++){
    for(const [base,names] of [
      ['kanjiContext',['文の中の漢字','熟語を読む','文脈と漢字の読み']],
      ['vocabularyContext',['気持ちを表す言葉','言葉の使い方','抽象的な言葉']],
      ['structure',['主語と述語','指示語を読みとく','文の関係と対比']],
      ['readingAdvanced',['出来事の理由','調べた結果を読む','意見と事実を分ける']],
      ['wordRelations',['同じ音と意味','似た言葉の使い分け','同音異義語']],
      ['passageEvidence',['物語の手がかり','要約と根拠','資料の読み取りと要旨']]
    ])jp(base+k,names[k],'jp_'+base,[k],'文に合う答えは？');
  }
  jp('proverbs','ことわざ','jp_proverbs',[0,1,2]);
  jp('idioms','慣用句','jp_idioms',[0,1,2]);
  jp('fourWords','四字熟語','jp_fourCharacters',[0,1,2]);
  jp('polite','ていねいな言い方','jp_polite',[0]);
  jp('honor','敬語の使い分け','jp_polite',[1]);

  function english(id,title,rows){
    const [en,ja]=rows[0];
    add(id,title,intro('どんな いみかな？',row(clean(en)),words(clean(ja)),'こえと いみを つなげよう。'),rows.length,i=>{
      const [en,ja]=rows[i],wrong=others(rows,i,r=>r[1]);
      return qa('いみに あうのは？',row(clean(en)),ja,wrong,en+' は「'+ja+'」。',en);
    });
  }
  for(const [key,name] of [['phrase','いろと もの'],['count','どうぶつの かず'],['animalSentence','どうぶつを しょうかい'],['actionSentence','なにを している？'],['placeSentence','どこに いる？'],['beside','となりと うえ・した']]){
    const rows=EnglishSteps.banks[key].map(r=>[r.text.replaceAll(' / ',' '),r.meaning]);
    english('eng'+key,name,[...new Map(rows.map(r=>[r[0],r])).values()]);
  }
  for(const [id,title,keys] of [['bodyEN','からだ',['body']],['toolsEN','がっこうと ふく',['school','clothes']],['houseEN','いえの なか',['home']],['actEN','うごきの ことば',['action']]]){
    english(id,title,EverydayEnglish.items.filter(r=>keys.includes(r.category)).map(r=>[r.word,r.ja]));
  }
  function pairs(id,name,list){english(id,name,list.split('|').map(t=>t.split('=')))}
  pairs('daysEN','曜日と季節','Monday=月曜日|Tuesday=火曜日|Wednesday=水曜日|Thursday=木曜日|Friday=金曜日|Saturday=土曜日|Sunday=日曜日|spring=春|summer=夏|fall=秋|winter=冬');
  pairs('monthsEN','月の名前','January=1月|February=2月|March=3月|April=4月|May=5月|June=6月|July=7月|August=8月|September=9月|October=10月|November=11月|December=12月');
  pairs('greetEN','あいさつと おねがい','Good morning!=おはよう|Good night!=おやすみ|Thank you.=ありがとう|See you!=またね|Good evening!=こんばんは|Here you are.=はい、どうぞ|I’m sorry.=ごめんなさい|Please sit down.=すわってください|Stand up, please.=たってください|Let’s go!=いこう');
  pairs('townEN','町の案内','Turn left.=左に曲がって|Turn right.=右に曲がって|Go straight.=まっすぐ進んで|Stop here.=ここで止まって|near the park=公園の近く|by the river=川のそば|across from the station=駅の向かい|in front of the school=学校の前|behind the library=図書館の後ろ|next to the bank=銀行のとなり');
  pairs('dreamEN','将来の夢','I want to be a teacher.=先生になりたい|I want to be a vet.=獣医になりたい|I want to be a doctor.=医師になりたい|I want to be a pilot.=パイロットになりたい|I want to be a cook.=料理人になりたい|I want to be a singer.=歌手になりたい|I want to be a farmer.=農家になりたい|I want to be a nurse.=看護師になりたい|I want to be a scientist.=科学者になりたい');
  pairs('pastEN','思い出を伝える','I went to the beach.=海辺に行った|I saw a whale.=クジラを見た|I played tennis.=テニスをした|I ate a peach.=ももを食べた|I made a cake.=ケーキを作った|I rode my bike.=自転車に乗った|I enjoyed fishing.=つりを楽しんだ|I went camping.=キャンプに行った|I read a book yesterday.=昨日、本を読んだ|It was fun.=楽しかった');
  for(const def of ENGLISH_EXTENSION_SKILLS)for(const [k,stage] of def.stages.entries()){
    const spell=def.mode==='spell'||def.id==='enSpelling',sample=stage.items[0];
    const build=x=>qa(spell?'正しいつづりは？':x.context?'返事を選ぼう。':'どんな意味かな？',
        spell?words(clean(x.fallbackPrompt.replace('読む練習（意味からつづり）：','').replace('の正しい英語をえらぼう。','は英語で？'))):
        (x.context?words(clean(x.context)):'')+row(clean(x.target)),x.answer,x.choices,x.hint,x.audioText);
    const t=build(sample);
    add(def.id+k,stage.title,intro(t.text,t.art,row(clean(t.answer)),t.hint),stage.items.length,i=>build(stage.items[i]));
  }
  // Reuse the original vocabulary and keep near-synonyms out of the alternatives.
  for(const key of ['animals','produce','sports','school','daily','time','places','feelings','weather','world','jobs','travel']){
    const {title,words:items}=VOCABULARY_GROUPS.find(g=>g.id===key);
    const first=items[0];
    const tasks=items.map(({word,meaning,synonymGroup},i)=>{
      const other=items.slice(i+1).concat(items.slice(0,i)).filter(w=>
        w.meaning!==meaning&&(!synonymGroup||w.synonymGroup!==synonymGroup));
      return i%2===0?qa('どんな いみかな？',row(clean(word)),meaning,other.map(w=>w.meaning),
        word+' は「'+meaning+'」だよ。',word):
        qa('英語でいうと？',words(clean(meaning)),word,other.map(w=>w.word),
          '「'+meaning+'」は '+word+' だよ。');
    });
    add('wordEN_'+key,title,intro('どんな いみかな？',row(clean(first.word)),words(clean(first.meaning)),
      first.word+' は「'+first.meaning+'」だよ。'),tasks.length,i=>tasks[i]);
  }
  const notices=['Library','Pool','Gym','Art Club','Music Club','Book Club'];
  add('signsEN','英語のお知らせを読む',intro('集合時刻は？',words('Soccer Club<br>Meet at 3 p.m.'),row('午後3時'),'Meet at のあとが集合時刻だよ。'),36,i=>{
    const h=i%6+1,k=Math.floor(i/6);
    return qa('活動は午後何時から？',words(notices[k]+'<br>Open: '+h+' p.m.<br>Close: '+(h+2)+' p.m.'),h+'時',[(h+1)+'時',(h+2)+'時'],'Open は始まる時刻。Close は終わる時刻。',notices[k]+'. Open at '+h+' p.m. Close at '+(h+2)+' p.m.');
  });
})(GardenKit);
