/* Use the English voice for a complete model or conversation. Avoid spelling
   out words with the Japanese voice, including in hints and class captions. */
(function(root){
  'use strict';
  const phrase=(id,text,role='question',model)=>({id,text,role,model});
  const english=text=>({text,en:true});
  const together=(a,b)=>a+(/[。！？!?]$/.test(a)?'':'。')+b;
  function exercise(id,text){
    if(id==='engcount')return phrase(id,'絵を見てね。英語でどう言うかな？');
    if(!/[a-z]/i.test(text))return null;
    const words=text.match(/[a-z]+/ig);
    if(id==='enListening0')return {...phrase(id,'初めの音が同じ言葉はどれかな？'),model:words[0]};
    if(id==='enListening1')return {...phrase(id,'聞こえた順に、意味を選んでね。'),model:words.join('. ')+'.'};
    if(id==='signsEN')return {...phrase(id,'何時なら入れるかな？'),model:text.split('入れる')[0].replace('–','to').replace(/、$/, '').trim()};
    if(id==='monthsEN'||id==='daysEN'){
      const name=words[0];
      const question=text.replace(/\s/g,'').replace(name,'この'+(id==='monthsEN'?'月':'曜日'))
        .replace(/この曜日の\s*つぎの\s*曜日/,'次の曜日').replace('この曜日の一つ前の曜日','一つ前の曜日')
        .replace(/この月の(一つ前|すぐ後)の月/,'$1の月');
      return phrase(id,question,'question',name);
    }
    if(id.startsWith('enSpelling')&&text.includes('最初と最後'))return phrase(id,'最初と最後の文字は、どの組み合わせかな？');
    if(id.startsWith('enSpelling')&&text.includes('つないだ'))return phrase(id,'二つをつなぐと、どんなつづりになるかな？');
    if(id.startsWith('enSpelling'))return phrase(id,text.includes('□')?
      'つづりを見てみよう。どの文字が入るかな？':'よく見てね。正しいつづりはどれかな？');
    if(id.startsWith('alphabet')){
      const target=id==='alphabet3'?'大文字':'小文字';
      if(text.includes('順')&&!text.includes('□'))return phrase(id,'同じ順番で、'+target+'に直すとどうなるかな？');
      const focus=text.includes('□')?'真ん中の文字':text.includes('最後')?'最後の文字':'画面の文字';
      return phrase(id,focus+'を'+target+'にすると、どれかな？');
    }
    if(id==='why6'&&text.includes('□'))return phrase(id,'理由をつなぐ言葉はどれかな？');
    if(id==='engphrase')return phrase(id,'色を青に変えるよ。どの言葉に変えようか？');
    if(id==='townEN')return phrase(id,'左に曲がってほしいよ。どの言葉に変えようか？');
    if(id==='enInformationDialog1')return phrase(id,'本の場所を聞きたいとき、最初の言葉を何に変えようか？');
    if(id==='enganimalSentence')return phrase(id,text.includes('□')?
      '絵の動物を紹介するよ。しかくに入る言葉は？':'絵に合うように、動物の名前を変えてみよう。');
    if(text.includes('□')){
      const lead=text.split(/[a-z□]/i)[0].trim();
      const request=id==='order5'?'どんな順番に並べようか？':'しかくには、どの言葉が合うかな？';
      return phrase(id,(lead.length>3?together(lead,request):request));
    }
    return phrase(id,id==='order5'?'並べ替えたら、どの言葉が最初に来るかな？':
      '画面の英語を見てみよう。どの言葉に変えればいいかな？');
  }
  // Keep each cue useful without saying the word missing from a blank.
  const tips={
    engcount:'数と動物の名前、どちらが先に聞こえるかな？',
    enganimalSentence:'紹介している動物を、絵で確かめよう。',engphrase:'色とものの名前を、順に聞いてみよう。',
    engactionSentence:'だれが、何をしているところかな？',
    engplaceSentence:'場所を表す言葉を探してみよう。',engbeside:'絵の中で、二つのものはどんな位置にあるかな？',
    like:'好きなものを伝える言い方を思い出そう。',have:'何を持っているのかな？',
    see:'何が見えるか、伝える言い方だよ。',want:'ほしいものを伝える言い方だよ。',
    monthsEN:'カレンダーの月を順にたどってみよう。',daysEN:'曜日の順番を思い出そう。',
    talk:'調子を聞いているのかな？ それとも年齢かな？',like3:'好きかどうか、何が好きか。どちらを聞いているかな？',
    can4:'できるかどうかと、何ができるか。どちらを聞いているかな？',
    townEN:'向きや場所を表す言葉を探そう。',enListening2:'最後の音まで聞いてみよう。',
    enSocialDialog0:'どんな場面で交わすあいさつかな？',enSocialDialog1:'何を聞かれたか、思い出そう。',
    enSocialDialog2:'相手に丁寧に伝える言い方を考えよう。',
    enInformationDialog0:'何をたずねられたかな？ 最初の言葉に注目しよう。',
    enInformationDialog1:'場所かな、時間かな？ 何を聞いているか確かめよう。',
    enInformationDialog2:'時刻と移動のしかた、どちらを聞いているかな？',
    when5:'日付や時刻を表す言葉を探してみよう。',dreamEN:'なりたいものを表す言い方だよ。',
    pastEN:'いつの話かな？ 起きた順番も確かめよう。',why6:'理由を聞かれたら、どう答えようか？',
    letter6:'相手に何を伝えたいのかな？'
  };
  function hint(id,text){
    if(!/[a-z]/i.test(text))return phrase(id,text,'hint');
    const focus=/How many/i.test(text)&&!text.includes('color')?'いくつあるか、数えてみよう。':
      /What color|^color/i.test(text)?'色をたずねる言葉が聞こえたかな？':
      /^name /.test(text)?'名前を聞いているよ。':
      /How old/.test(text)&&!text.includes('How are')?'年齢を表す言葉を探してみよう。':
      id.startsWith('enSpelling')?'最初の文字を見て、続きを考えてみよう。':
      tips[id]||'最初と最後の音に注目してみよう。';
    return phrase(id,focus,'hint');
  }

  // In a classroom the English example and the Japanese commentary are
  // different slides. A completed dialogue can be heard as one exchange.
  function lesson(id,text,done){
    const explain=(ja,model)=>phrase(id,ja,'explain',model);
    if(!/[a-z]/i.test(text))return explain(text);
    const reply=text.match(/^(.+?[.?!])\s*の返事は、ここでは\s*(.+?[.?!])/);
    if(reply)return english(reply[1]+' '+reply[2]);
    const sentence=text.match(/と伝えるなら\s*(.+?[.?!])/);
    if(sentence)return english(sentence[1]);
    if(/のできあがり/.test(text))return english(text.split('のできあがり')[0].trim());
    if(id.startsWith('enSpelling'))return explain('つづりを見ながら、左から順に文字をたどろう。');
    if(id.startsWith('alphabet'))return explain('大文字と小文字は、同じ名前で読むよ。');
    if(id==='order5')return explain('だれが、どうする、の順だね。',done?text.split('誰が')[0].trim():undefined);
    const meaning=text.match(/^[a-z]+\s*は\s*「([^」]+)」/i);
    if(meaning)return explain('「'+meaning[1]+'」という意味だよ。',done?text.split('は')[0].trim():undefined);
    const word=text.match(/^([a-z]+)\s*は\s*([ぁ-んァ-ヶー一-龯]+)。みつけたね！/i);
    if(word)return explain('「'+word[2]+'」だね。',word[1]);
    const point={
      greetEN:'朝のあいさつだよ。',engcount:'最初に数、次に動物の名前が聞こえるね。',
      enganimalSentence:'動物を紹介するときの言い方だよ。',engphrase:'色を先に、ものの名前を後に言うよ。',
      engactionSentence:'今していることを表す言い方だよ。',engbeside:'二つのものの位置が手がかりだね。',
      enListening0:'二つの言葉の、初めの音が同じだね。',enListening1:'母音の音と長さが違うよ。',
      enListening2:'持っているものの名前が聞こえるね。',letter6:'呼びかけの後に、相手の名前を書くよ。',
      signsEN:'開く時刻と閉まる時刻を、順に確かめよう。'
    };
    if(point[id])return explain(point[id]);
    if(tips[id])return explain(tips[id]);
    const model=text.match(/[a-z]+(?:[’' ][a-z]+)*[.!?]?/i)?.[0];
    if(model)return english(model);
    return explain('絵と英語を一緒に見てみよう。');
  }
  function result(id,t,why){
    const answer=GardenAnswers.label(t.answer),spoken=t.voice||'';
    const explain=(text,model)=>phrase(id,text,'explain',model);
    if(!/[a-z]/i.test(why))return explain(why);
    if(id.startsWith('enSpelling')){
      const complete=spoken||why.match(/つづけると\s*([a-z]+)/i)?.[1]||
        (t.scene?.includes('□')?t.scene.match(/[a-z]+□[a-z]+/i)?.[0].replace('□',answer):null)||
        (answer.length>2&&/^[a-z]+$/i.test(answer)?answer:t.scene?.match(/表す\s*([a-z]+)/i)?.[1]);
      return explain('つづりを見ながら、左から順に文字をたどってみよう。',complete);
    }
    if(id.startsWith('alphabet'))return explain('大文字と小文字は、同じ名前で読むよ。',spoken);
    if(/^[a-z][a-z '.’!?,\-]*$/i.test(answer)){
      const dialog=spoken&&/[?!]$/.test(spoken)&&spoken!==answer;
      return english(dialog?spoken+' '+answer:answer);
    }
    if(spoken&&!/[ぁ-龯0-9]/.test(answer))return english(spoken);
    if(spoken&&!/[a-z]/i.test(answer))return explain('「'+answer+'」だね。',spoken);
    if(id==='enListening1')return explain('二つの言葉で、母音の音と長さが違うね。',exercise(id,t.scene).model);
    if(id==='monthsEN')return explain('1月から数えて、'+answer+'だね。',exercise(id,t.scene).model);
    return lesson(id,why,true);
  }
  root.NiwatchiEnglish={exercise,hint,lesson,result};
})(globalThis);
