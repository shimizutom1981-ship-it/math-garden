/* Keep the released problem indices and decks stable. New challenges are indexed
   separately, so practising a different question cannot consume an unseen card. */
(function(root){
  'use strict';
  const T=root.PathTopics,{qa,words,row}=root.GardenKit;
  const lessons=Object.create(null),frames=Object.create(null);
  const plain=s=>String(s).replace(/<br\s*\/?>|<\/t[dh]>|<\/div>|<\/text>/g,' ').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  const kanji=id=>/^kanji(?:Set|[1-6]?$)/.test(id);
  const term=t=>plain(t.art).match(/「([^」]+)」/)?.[1]||plain(t.art);
  const prompt=id=>{
    const {k,g}=root.LearningPath.byId[id];
    if(!g)return 'やってみよう';
    if(g<=2)return 'わかるかな？';
    return ({m:'どう考える？',j:'ことばの探偵',s:'予想してみよう',g:'手がかりを探そう',e:'にわっちと英語'})[k];
  };
  function register(text){
    for(const line of text.trim().split('\n')){
      const [id,focus,scene,a,x,y,why,...rest]=line.trim().split('|');
      if(!T[id]||lessons[id]||rest.length||![focus,scene,a,x,y,why].every(Boolean)||new Set([a,x,y]).size!==3)throw Error('Tutor row '+id);
      const parts=scene.split('~');
      const voice=/^[A-Za-z]/.test(scene)&&/^[ -~’–]+$/.test(parts[0])?parts[0]:'';
      const item={...qa('',words(scene.replaceAll('~','<br>')),a,[x,y],focus,voice),why,scene};
      lessons[id]={focus,tasks:[item]};
    }
  }

  // Append only. The printed row order is the stored index. A scene may
  // start with an English sentence; it is always readable without sound.
  function extend(id,rows){
    const deck=lessons[id];
    if(!deck||id.startsWith('kanjiSet'))throw Error('Unknown case bank '+id);
    for(const row of rows){
      const [form,scene,answer,x,y,why,guide,step,...rest]=row.map(s=>String(s??'').trim());
      if(!form||!scene||!answer||!x||!y||!why||rest.length||new Set([answer,x,y]).size!==3||
         [form,scene,answer,x,y,why,guide,step].some(s=>s&&/[<>]|NaN|undefined|Infinity/.test(s)))
        throw Error('Check case '+id+' '+row.join(' / '));
      const parts=scene.split('~'),voice=/^[A-Za-z][A-Za-z0-9 ',.!?‘’–-]*$/.test(parts[0])?parts[0]:'';
      const hint=guide||deck.focus;
      const t=qa('',words(parts.join('<br>')),answer,[x,y],hint,voice);
      deck.tasks.push({...t,form,scene,why,step:step||''});
    }
  }
  function cases(source){
    let id;
    for(const row of source.trim().split('\n')){
      const s=row.trim();
      if(!s)continue;
      if(!s.includes('|'))id=s;
      else extend(id,[s.split('|')]);
    }
  }
  function contexts(source){
    for(const m of source.matchAll(/([^\s=]+)=([^=]*?)(?=\s+[^\s=]+=|$)/g)){
      const [_,key,sentence]=m;
      if(!sentence.includes('「'+key+'」')||frames[key])throw Error('Reading frame '+key);
      frames[key]=sentence.trim();
    }
    for(const [id,t] of Object.entries(T)){
      if(!id.startsWith('kanjiSet'))continue;
      const grade=Number(id[8]),low=grade<=2;
      const focus=low?'ことばを こえに だして、あう じを さがそう。':'読みと意味をつなぎ、送りがなまで見よう。';
      const cards=Array.from({length:t.size},(_,i)=>t.make(i));
      const tasks=cards.map((card,i)=>{
        const word=term(card),reading=card.answer,frame=frames[word];
        const clue=frame?frame.replace('「'+word+'」','【'+reading+'】'):'【'+reading+'】';
        const candidates=cards.slice(i+1).concat(cards.slice(0,i)).filter(x=>x.answer!==reading&&term(x)!==word)
          .sort((x,y)=>Math.abs(term(x).length-word.length)-Math.abs(term(y).length-word.length));
        const choices=[],seen=new Set([reading]);
        for(const candidate of candidates){
          if(seen.has(candidate.answer))continue;
          seen.add(candidate.answer);choices.push(term(candidate));
          if(choices.length===2)break;
        }
        const tail=word.match(/[ぁ-ん]+$/u)?.[0]||'';
        const why=tail?'「'+word.slice(0,-tail.length)+'」の あとに「'+tail+'」を つけて「'+reading+'」。':
          frame?frame+'。「'+word+'」は ここでは「'+reading+'」だよ。':
          '「'+reading+'」は「'+word+'」。ひと文字ずつ ゆびで なぞってみよう。';
        return {...qa(low?'【 】を かんじで かくと？':'【 】を漢字で書くと？',words(clue),word,choices,focus),why,scene:clue};
      });
      lessons[id]={focus,tasks};
    }
  }
  const size=id=>lessons[id].tasks.length;
  const isNew=(id,index)=>index>=T[id].size;
  const count=id=>T[id].size+size(id);
  const meanings=['技術が上達する','楽しみに待つ','知り合いが多い','秘密を守る','びっくりする','仕事を手伝う','安心する','相手に感心する'];
  const palette=new Set(['like3','can4']);
  function dialogue(t){
    const actor=t.voice==='What can fly?'?'ヒント':'きみは';
    return words('<span lang="en">'+t.voice+'</span><br>'+actor+'… '+plain(t.art).replace(t.voice,'').trim());
  }
  function task(id,index){
    if(isNew(id,index)){
      const t=lessons[id].tasks[index-T[id].size];
      const art=!t.form&&palette.has(id)?words('<span lang="en">'+t.voice+'</span><br>'+t.scene.split('~')[1]):t.art;
      return {...t,text:t.text||prompt(id),art,applied:true};
    }
    const t=T[id].make(index);
    // Context can change how a word is read. Keep old in-flight prompts intact.
    if(kanji(id)&&frames[term(t)])return {...t,art:words(frames[term(t)])};
    if(palette.has(id))return {...t,art:dialogue(t)};
    if(id==='idioms'&&index<meanings.length)return {...t,art:words('「'+meanings[index]+'」という意味だよ。<br>'+plain(t.art))};
    if(id==='refer3'&&index===0)return {...t,art:words('小屋がある。【その】中にくわを置いた。')};
    return t;
  }
  function nextIndex(b,c,id){
    const m=b.memory[id]||{};
    const n=Number.isSafeInteger(m.applied)&&m.applied>0?m.applied:0;
    const total=size(id);
    // Only after a successful try. First introduction is followed by spaced
    // practice, never by another required lesson or an extra scored item.
    if(!c.tutor||c.legacy||c.asked!==c.min-1||!c.attempts.at(-1)?.ok)return;
    if(n&&m.lastApplied===b.visits)return;
    if(n&&n>=total&&b.visits-(m.lastApplied||0)<20)return;
    if(id.startsWith('kanjiSet')&&m.cursor<T[id].size){
      if(n&&m.cursor<12*n)return;
      // In the first pass, only invert a word the child has actually read.
      // Give another card at least one turn before reversing the direction.
      const i=m.recent?.[Math.min(Math.max(0,12*n-1),m.recent.length-2)];
      if(i===undefined)return;
      return T[id].size+i;
    }
    return T[id].size+n%total;
  }
  root.GardenTutor={lessons,register,extend,cases,contexts,frames,plain,term,kanji,isNew,size,count,task,nextIndex,dialogue,palette};
})(globalThis);
