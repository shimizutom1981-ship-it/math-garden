/* Spoken prompts are derived from the current task, never from a rendered page
   (which can contain answers, labels, names or a child's draft). */
(function(root){
  'use strict';
  const S=root.GardenSpeech,L=root.NiwatchiLines,E=root.NiwatchiEnglish;
  const grade=id=>root.LearningPath?.byId[id]?.g??1;
  const phrase=(id,text,role='question')=>({id,text,role});
  const english=text=>({text,en:true});
  const fixed=(event,g)=>({text:L.pick(person(),event,g),clip:true,role:event});
  const together=(a,b)=>!a?b:!b?a:a+(/[。！？!?]$/.test(a)?'':'。')+b;
  const tier=(g,...values)=>values[L.band(g)];
  const compare=g=>tier(g,'どっちが多いかな？','どちらが多いか、くらべてみよう！','二つの数を比べてみよう。');
  function courseGrade(item){
    if(item?.starter)return 0;
    // The English and Japanese/math practice catalogs reuse course numbers.
    const en=item?.i==null&&Number.isInteger(item?.level);
    const course=en?item.level:item?.i;
    const def=Practice.defs.find(d=>(d.subject==='en')===en&&d.courses.includes(course));
    if(!def)return 1;
    const rank=PracticePresets.build(Practice)[def.id]?.[def.courses.indexOf(course)]?.low;
    return rank>=0?Math.max(0,rank-2):1;
  }
  function reading(id,t){
    if(!t.applied)return GardenTutor.kanji(id)||id.startsWith('kanjiContext')||id==='compounds'||id==='roman';
    return /^(kanji|compounds|roman)/.test(id)&&/よみは|読み方|順に読む|^[a-z]+ は何/.test(t.scene||t.spoken);
  }
  function protectedQuestion(id,t){
    const g=grade(id);
    if(reading(id,t)){
      if(id==='roman')return 'このローマ字、どう読むかな？';
      if(id==='compounds'&&!t.applied)return 'この熟語、どう読むかな？';
      const inSentence=/[ぁ-ん]「|」[ぁ-ん]|読み方は/.test(GardenTutor.plain(t.art||''));
      return tier(g,'どう読むかな？','この漢字、なんて読むかな？',
        inSentence?'文の中で、どう読むか考えてみよう。':'この漢字の読み方はどれかな？');
    }
    if(id==='classics5'&&/昔の/.test(t.scene||t.art))return '昔の言葉だよ。今ならどう読むかな？';
    if(id==='particles'&&/どう\s*よむ/.test(t.scene))return 'この文の最後の文字、どう読むかな？';
    if(!t.applied){
      if(id==='more')return compare(g)+' 絵をさわって、くらべてみよう。';
      if(id==='count')return 'いくつあるかな？ 絵をさわって、数えてみよう。';
      if(id==='word'||id==='kanaPic')return '絵を見てね。名前はどれかな？';
      if(id==='head')return '絵の名前、最初の音は何かな？';
      if(id==='tail')return '絵の名前、最後の音は何かな？';
      if(id==='sounds')return '名前を言ってみよう。音はいくつかな？';
      if(id==='kata'||id==='katakanaAll')return 'カタカナで書くと、どれかな？';
    }
    if(id==='kanaFill'||id==='sounds1'&&t.jpSound||id==='small1'&&t.scene?.includes('□'))
      return 'しかくに入る文字は、何かな？';
    if(id==='small1'&&t.jpSound)return '絵や文を見てね。合う言葉はどれかな？';
    if(id==='small1'&&/まんなか|あいだ/.test(t.scene))return '真ん中の文字は、何かな？';
    if(id==='small1'&&/「きて」/.test(t.scene))return 'はがきに貼るのは、どちらかな？';
    if(id==='kanaPic'&&/ならべて/.test(t.scene))return '文字を並べて、絵の名前にしよう。';
    if(id==='word'&&/つなげると/.test(t.scene))return '文字をつなげると、何になるかな？';
    if(id==='sounds1'&&/□|つなげると/.test(t.scene))return '小さな文字に注目してみよう。';
    const katakana=id==='kata'||id==='katakanaAll';
    if(katakana&&t.scene?.includes('□'))return '最後の文字は何かな？';
    if(katakana&&/カタカナ[でに]|ひらがなに/.test(t.scene))
      return t.scene.includes('ひらがな')?'ひらがなで書いてみよう。':
        t.scene.includes('まんなか')?'真ん中の文字を、カタカナで書くと？':'カタカナで書くと、どれかな？';
    if(id==='roman'&&t.scene?.includes('書くつもり'))return 'ローマ字を見比べて、直すところを探してみよう。';
    if(id==='roman'&&t.scene?.includes('□'))return 'ローマ字で書くとき、しかくに入る文字は何かな？';
    return '';
  }
  // Tables have a visual reading order. Name the rows/columns explicitly
  // instead of reading the unlabelled numbers in DOM order.
  function table(id,text,source){
    const [a,b,c,d,e]=source.match(/\d+/g)||[];
    if(id==='table2')return '好きな動物を聞いたよ。犬が'+a+'人、ねこが'+b+'人、うさぎが'+c+'人。'+text;
    if(id==='cross4')return '犬とねこ、両方好きな人は'+a+'人。ねこだけが'+b+'人、犬だけが'+c+'人。どちらも苦手な人は'+d+'人。'+text;
    if(id==='change4')return '白い玉が'+a+'個なら、赤と合わせて'+b+'個。白が'+c+'個なら、合わせて'+d+'個。白が'+e+'個なら、全部で何個かな？';
    if(id==='proportion')return 'エックスとワイは比例するよ。エックスが'+a+'のとき、ワイは'+d+'。'+b+'のときは'+e+'。エックスが'+c+'のときは？';
    if(id==='fold4')return '青は'+a+'cm、赤は'+b+'cm。'+text;
    if(id==='cases')return 'パンは'+a+'種類、飲み物は'+b+'種類。'+text;
  }
  function math(id,t,source){
    const g=grade(id);
    const rows=table(id,t.text,source);
    if(rows)return rows;
    if(id==='pattern')return '並び方に注目してね。次はどっちかな？';
    if(id==='fill5'||id==='fill10')return 'あといくつで、'+(id==='fill5'?'5':'10')+'個になるかな？';
    if(id==='take')return t.text.replace('のこりは？','、いくつ残るかな？');
    if(id==='pay')return source.replace('もっていて','持っていて、').replace('つかう','使ったよ。')+'残りはいくらかな？';
    if(id==='tenSkip'||id==='toHundred')return source.replace(/□/g,'').trim()+'。次の数は？';
    if(id==='inverse'){
      const [h,w,next]=source.match(/\d+(?:\.\d+)?cm/g);
      return 'たてが'+h+'、横が'+w+'。面積を変えずに、たてを'+next+'にすると、横は何cmかな？';
    }
    if(id==='inverse2')return source.replace(/^□ から /,'').replace('のこった','残ったよ。')+'初めは何個かな？';
    if(id==='solids1')return source+'は、どの形に似ているかな？';
    if(id==='tri3')return '三つの辺の長さは、'+source+'。どんな三角形かな？';
    if(id==='congruent5')return '合同な三角形だよ。'+source;
    if(id==='point6')return source.replace(/^O\s+O/,'点O')+'。'+t.text;
    if(id==='parallel4')return '二本の直線には、どんな関係があるかな？';
    if(id==='link5')return source.replace(/本\s*/g,'本で')+'。'+t.text;
    if(id==='order')return source.replace(/[？?]/g,'').trim()+'。次はいくつかな？';
    if(id==='angle')return t.text.replace('1目盛り','ひと目盛り').replace('角は？','かくは何度かな？');
    if(id==='triangle'){
      const [base,height]=source.split(' ');
      return '底辺は'+base+'cm、高さは'+height+'cm。三角形の面積は？';
    }
    if(id==='line')return t.text.replace('（cm）。','が、').replace(/日 に|日に/,'日までに').replace('のびた？','伸びたかな？');
    if(id==='timeAdd')return source.replace('→','から')+'まで、あと何分かな？';
    if(id==='hour'||id==='clock')return id==='hour'?'今、何時かな？':'今、何時何分かな？';
    if(id==='compare1')return 'どちらが長いか、くらべてみよう！';
    if(id==='join')return '合わせると、いくつかな？';
    if(id==='pictureData1')return '赤いりんごはいくつかな？';
    if(id==='groups')return t.text.replace('ずつ ','ずつ、').replace('ぜんぶで？','全部でいくつかな？');
    if(id==='remainder')return t.text.replace('最低何台？','車は少なくとも何台いるかな？');
    if(id==='median'||id==='mode6')return '記録は、'+source+'。'+t.text;
    if(t.art.includes('<svg')||t.art.includes('mb-dots'))return t.text;
    if(/^(sum10|sum100|sum1000|diff10|diff100|diff1000|carry|borrow|tens|table|decAdd|decTimes4|fracMul|fracDiv)$/.test(id))
      return source+tier(g,'。いくつかな？','。答えはいくつかな？','。計算してみよう。');
    return together(source,t.text);
  }
  function picturePrompt(id,t){
    if(id==='pattern'){
      if(t.scene.includes('□'))return 'くり返しを見つけよう。しかくに入るのは？';
      if(t.scene.includes('▲'))return 'まるは、ぽん。さんかくは、ぱん。続きはどうなるかな？';
      return '並び方に注目してね。'+t.scene.split('~').at(-1);
    }
    if(id==='join')return '一つのお皿にのせると、全部でいくつかな？';
    if(id==='pictureData1'&&t.scene.includes('●'))return 'ねこと犬の数を見てね。'+t.scene.split('~').at(-1);
    if(id==='bar'&&t.scene.includes('▮'))return together(t.scene.split('~')[0],t.scene.split('~').at(-1));
    // A row of pictures is a diagram, even if the HTML uses text glyphs.
    // For example, reading out all the empty circles would give away the count.
    return t.scene.split('~').filter(line=>/[ぁ-んァ-ヶ一-龯0-9a-zA-Z]/.test(line))
      .map(line=>line.replace(/まえは\s*←/,'左が前だよ')).join('。');
  }
  function japanesePrompt(id,source){
    if(id==='who'||id==='verb')return together(source,id==='who'?'「だれが」や「何が」にあたるのは？':'「どうする」にあたるのは？');
    if((id==='particles'||id==='jpFirst')&&source.includes('□'))return together(source,
      'どの文字を入れると、文がつながるかな？');
    if(id==='sounds1'&&/「きって」/.test(source))return '小さい「つ」は、どう読むかな？';
    if(['opposite','antonym'].includes(id))return '「'+source+'」の反対の言葉は、何かな？';
    if(id==='phraseJP')return together(source,'どの言葉が、ぴったりかな？');
  }
  // Only text supplied as part of the question is eligible. In particular SVG
  // labels, answer options, the number of objects and completed kana are not.
  function question(id,t){
    if(t.voice)return english(t.voice);
    const locked=protectedQuestion(id,t);
    if(locked)return phrase(id,locked);
    const k=LearningPath.byId[id].k;
    if(k==='g'&&t.scene?.includes('→ □ →')){
      const [start,end]=t.scene.split('~')[0].split(/\s*→ □ →\s*/);
      return phrase(id,'年表を作るよ。'+start+'と、'+end+'の間に入るのは？');
    }
    let source=GardenTutor.plain(t.art.replace(/<br\s*\/?>/g,'、')).replace(/、([。！？])/g,'$1');
    if(!t.applied&&id==='temperature')source='気温の記録だよ。'+source.replace(/時 /g,'時は');
    if(!t.applied&&id==='soil4')source=source.replace(/(土[アイウ]) /g,'$1は');
    if(t.applied&&id==='inverse2'&&source.includes('？を'))source=source.replace(/？(?= 】|を)/g,'はてな');
    if(!t.applied&&id==='townData3')source=source.replace('（れい）','の数だよ。')
      .replace(/(年前|今年) /g,'$1は');
    if(t.applied&&t.scene&&k==='m'&&/[\p{Extended_Pictographic}●○▮←]/u.test(t.scene))source=picturePrompt(id,t);
    if(k==='e'){
      const part=E.exercise(id,source);
      if(part)return part;
    }
    if(k==='j'&&!t.applied){
      const prompt=japanesePrompt(id,source);
      if(prompt)return phrase(id,prompt);
    }
    let text=t.text;
    if(t.touch)text+=' 絵をさわって、数えてみよう。';
    else if(!t.applied&&k==='m')text=math(id,t,source);
    else if(t.art.includes('mb-text')||!t.art.includes('<svg')&&['s','g','j'].includes(k)){
      const generic=/^(?:やってみよう|わかるかな？|どう考える？|ことばの探偵|予想してみよう|手がかりを探そう|にわっちと英語|ぴったりの こたえは？|記録や説明に合うのは？|文に合う答えは？)$/;
      if(id==='pref'&&!t.applied)text=source+'の'+source.slice(-1)+'庁があるのは、どの市かな？';
      else if(id==='timeLine6'&&!t.applied)text=together(source.replace('手がかり','手がかりは、'),text);
      else if(generic.test(text)&&/[？?]$/.test(source))text=source;
      else if(/^(説明|手がかり|記録や説明)に合うのは？$/.test(text)&&!/[？?]$/.test(source))
        text=together(source,'この説明に合うのはどれかな？');
      else text=together(source, generic.test(text)?'どれが合うかな？':text);
    }
    return phrase(id,text);
  }
  function model(id,guide,reveal,usesTutor){
    if(reveal){
      if(usesTutor&&LearningPath.byId[id].k==='e'&&GardenTutor.lessons[id].sample!=null){
        return explanation(id,GardenTutor.task(id,GardenTutor.lessons[id].sample),guide.why);
      }
      const text=guide.answer&&!guide.why.includes(guide.answer)?together(guide.answer,guide.why):guide.why;
      if(usesTutor&&GardenTutor.kanji(id))return phrase(id,'読み方は「'+guide.answer+'」だよ。','explain');
      return phrase(id,text,'explain');
    }
    if(guide.voice)return english(guide.voice);
    if(usesTutor&&GardenTutor.lessons[id].sample!=null)
      return question(id,GardenTutor.task(id,GardenTutor.lessons[id].sample));
    return phrase(id,guide.spoken||guide.lead);
  }
  function classroom(id,{voice,spoken,caption,done,miss},trial){
    if(voice)return english(voice);
    const text=spoken||caption;
    const active=trial&&!done;
    if(active&&['word','head','tail','sounds'].includes(id))return miss?
      phrase(id,'長い耳が見えるね。名前をゆっくり言ってみよう。','hint'):
      phrase(id,protectedQuestion(id,{}));
    if(active&&miss&&/^「[^」]+」を\s*さがそう/.test(text))
      return phrase(id,'絵を見ながら、もう一度聞いてみよう。','hint');
    if(LearningPath.byId[id].k==='e'){
      if(miss)return E.hint(id,text);
      if(!active)return E.lesson(id,text,done);
      const prompt=E.exercise(id,text);
      if(prompt)return prompt;
    }
    const locked=active&&protectedQuestion(id,{applied:true,scene:text});
    return phrase(id,locked||text,miss?'hint':active?'question':'explain');
  }
  function explanation(id,t,why){
    if(LearningPath.byId[id]?.k==='e')return {id,...E.result(id,t,GardenAnswers.label(why))};
    if(reading(id,t))return phrase(id,'ここでは「'+t.answer+'」と読むよ。','explain');
    if(id==='kanaFill')return phrase(id,'入る文字は「'+t.answer+'」だよ。','explain');
    if(!t.applied&&t.jpSound)return phrase(id,'「'+t.jpSound+'」だね。','explain');
    if(!t.applied&&id==='count')return phrase(id,'全部で'+t.answer+'個だね。','explain');
    if(!t.applied&&id==='particles'){
      const label={へ:'「へ」と書いて「え」と読むよ。',は:'「は」と書いて「わ」と読むよ。',を:'「を」と書いて「お」と読むよ。'};
      if(label[t.answer])return phrase(id,label[t.answer],'explain');
    }
    return phrase(id,GardenAnswers.label(why),'explain');
  }
  function clue(id,t,help,attempt={}){
    // The last *visual* hint may also open automatically after two misses.
    // It isn't permission to pronounce a reading or count before the child answers.
    if(help.level===3){
      const automatic=attempt.wrong?.length||attempt.tried;
      if(automatic||t.touch||t.jpSound||protectedQuestion(id,t)||['count','pictureData1','engcount'].includes(id))
        return phrase(id,'画面の手がかりを見て、もう一度やってみよう。','hint');
      return explanation(id,t,help.hint);
    }
    if(LearningPath.byId[id].k==='e'&&/[a-z]/i.test(help.hint))return E.hint(id,help.hint);
    if(help.level===2&&help.skip>=0&&/^ふたつに\s*しぼった/.test(help.hint))
      return t.choices.length===3?{id,event:'narrow'}:phrase(id,'残った候補を見比べよう。','hint');
    if(id==='count'&&t.applied&&help.level===1)return phrase(id,help.hint,'hint');
    if(id==='count')return phrase(id,t.touch?'まださわっていない絵はあるかな？':'絵を一つずつ、指で追ってみよう。','hint');
    if(id==='kanaFill'){
      if(help.level===2)return phrase(id,'一文字ずつ入れて、言葉になるか試してみよう。','hint');
      const clue=GardenTutor.plain(t.art).match(/（([^）]+)）/)?.[1];
      return phrase(id,clue||help.hint,'hint');
    }
    if(id.startsWith('enSpelling')&&help.level===2)return phrase(id,'最初の文字を見て、続きを考えてみよう。','hint');
    if(t.jpSound&&help.level===2)return phrase(id,'ゆっくり声に出すと、どんな音が聞こえるかな？','hint');
    return phrase(id,GardenAnswers.label(help.hint),'hint');
  }

  function read(part,intro){
    if(!S.enabled()||!part)return;
    const g=part.grade??grade(part.id);
    if(part.event)return S.reaction(part.event,g);
    if(intro==='retry'&&(part.role==='explain'||part.en))return S.reaction('retry',g);
    if(part.model)return S.play([english(part.model),part]);
    if(!intro||part.en)return S.play(part.text,part);
    const lead=fixed(intro,g);
    // When the device is reading both, use one utterance including the pause.
    if(!S.preference().clips||!root.Audio)return S.play(together(lead.text,part.text),part);
    S.play([lead,part]);
  }
  function right(q,fast=false){
    const retry=!!(q.tried||q.wrong===true||q.wrong?.length);
    return retry?'recovered':fast?'quick':'right';
  }
  function legacyPrompt(q,done){
    if(q.readingTask)return done?'正解は、'+q.answer+'です。':q.instructionSpeech;
    if(q.type==='compare')return q.a+'と'+q.b+'。'+compare(courseGrade(q));
    if(q.type==='count'||q.starter&&q.objects)return 'いくつあるかな？';
    return q.text;
  }
  function legacyHint(q,hint,event='hint',written=false){
    if(!S.enabled())return;
    // Several older visual hints explicitly contain the completed word or equation.
    // Do not promote those to a listening prompt even on a first mistake.
    if(q.readingTask||q.type==='jp'&&[0,1,5].includes(q.course))
      hint=q.readingTask==='kanji'?'前と後ろの文字も見てみよう。':
        q.pictureClue||q.course===0?'絵を見て、名前を思い出してみよう。':'ゆっくり、声に出してみよう。';
    else if(q.type==='jp'&&String(hint).replace(/\s/g,'').includes(String(q.answer).replace(/\s/g,''))){
      const skill=Practice.defs.find(d=>d.subject==='jp'&&d.courses.includes(q.i))?.id;
      if(skill==='jp_radicalDictionary')hint='左と右に分けて、漢字の形を見てみよう。';
      else if(skill==='jp_polite')hint='だれに話しているか、考えてみよう。';
      else if(['jp_proverbs','jp_idioms','jp_fourCharacters'].includes(skill))hint='前後の言葉をつなげて、意味を考えてみよう。';
      else hint='どこが手がかりになるかな？ もう一度、文を読んでみよう。';
    }
    else if(q.type==='count'||q.starter&&q.objects)hint='ひとつずつ、さわって数えてみよう。';
    else if(q.type==='compare')hint='小さい数から順に、数えてみよう。';
    else if(q.type==='fraction')hint='同じ大きさに、いくつに分けたかな？';
    else if(!written&&(q.type==='sub'||q.arithmetic?.op==='subtract'))hint='引く数だけ、ひとつずつ戻ろう。';
    if(written)hint=hint.replaceAll(' → ','、').replace('答えは自分で考えよう。','右から順に、見ていこう。');
    const lead=fixed(event,courseGrade(q));
    if(!S.preference().clips||!root.Audio)return speak(together(lead.text,hint),{role:'hint'});
    S.play([lead,{text:hint,role:'hint'}]);
  }
  function legacyRight(q,session){
    if(!S.enabled())return;
    const g=courseGrade(q),role=right(session);
    if(q.readingTask)return speak(q.answer+'。'+L.pick(person(),role,g),{role:'right'});
    S.reaction(role,g);
  }
  root.Niwatchi={grade,phrase,english,compare,courseGrade,question,model,classroom,clue,explanation,
    protectedQuestion,read,right,legacyPrompt,legacyHint,legacyRight};
})(globalThis);
