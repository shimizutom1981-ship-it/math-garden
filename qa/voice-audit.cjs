// Reproducible, synthetic audit. Run from the repository root, optionally with --jsonl.
// Capture the final utterances at speechSynthesis.speak, including language and prosody.
// A recorded line uses its matching transcript. No recordings or real saves are read.
const assert=require('node:assert/strict');
const fixture=require('./voice-fixture.cjs');
function audit(visit=()=>{}){
  const {c,run,P,read,capture}=fixture();
  const {LearningPath:M,GardenTutor:G,GardenClass:C,Niwatchi:N}=c;
  const totals={topics:{},basic:0,applied:0,legacy:0,legacyExamples:0,scenes:0,clips:0,ja:0,en:0};
  function emit(where,lines,context={}){
    for(const u of lines){
      assert.ok(u.text.trim()&&!/undefined|NaN|\[object Object\]|<\/?\w+\b[^>]*>|Synthetic/.test(u.text),
        JSON.stringify({where,u}));
      if(u.source==='pack'){
        totals.clips++;
        assert.equal(u.lang,'en-US');
      }else if(u.lang==='en-US'){
        totals.en++;
        assert.doesNotMatch(u.text,/[ぁ-龯]/,JSON.stringify(where));
      }else{
        if(where.k==='e')assert.doesNotMatch(u.text,/[a-z]/i,JSON.stringify(where));
        totals.ja++;
        assert.equal(u.lang,'ja-JP');
      }
    }
    visit({...where,lines},context);
  }

  for(const [id,{k,g}] of Object.entries(M.byId)){
    totals.topics[k]=(totals.topics[k]||0)+1;
    const point={id,k,g};
    const guide=G.guide(id);
    for(const reveal of [false,true]){
      emit({...point,stage:reveal?'guide-answer':'guide'},read(N.model(id,guide,reveal,true)),{guide});
    }
    const {frames,exercise:x}=C.build(id);
    for(const [n,frame] of frames.entries()){
      emit({...point,n,stage:'class'},read(N.classroom(id,frame,false)));
    }
    const prompts=x.work?.map(s=>s.prompt)||[x.prompt];
    for(const [n,caption] of prompts.entries()){
      emit({...point,n,stage:'exercise'},read(N.classroom(id,{...x,caption,done:false},true)),{exercise:x});
      const tip=x.work?.[n]?.tip||x.tip;
      if(tip&&!x.parts)
        emit({...point,n,stage:'exercise-tip'},read(N.classroom(id,{caption:tip,miss:true},true)),{exercise:x});
    }
    emit({...point,stage:'exercise-answer'},read(N.classroom(id,{caption:x.done,done:true},false)));
    for(let n=0;n<G.count(id);n++){
      const t=G.task(id,n);
      totals[t.applied?'applied':'basic']++;
      const at={...point,n,applied:!!t.applied};
      emit({...at,stage:'ask'},read(N.question(id,t)),{t});
      for(let level=1;level<=3;level++){
        const h=G.support(id,t,{index:n,help:true,hintLevel:level,wrong:[]});
        emit({...at,stage:'hint'+level},read(N.clue(id,t,h)),{t});
        if(level===1)emit({...at,stage:'explain'},read(N.explanation(id,t,t.why||h.explain)),{t});
      }
    }
  }

  // Select every registered course. No mock for the generator, prompts or hint
  // wrappers. Cover a hands-on round in addition to the initial question.
  run('practiceSelection=()=>qaItem');
  for(const d of P.defs)for(const [index,course] of d.courses.entries()){
    totals.legacy++;
    c.qaItem={skill:d.id,course,index};
    c.qaSubject=d.subject;
    for(const n of d.subject==='en'?[0,1]:[0,2,3]){
      totals.legacyExamples++;
      const at={id:d.id,k:d.subject,course,index,n};
      c.qaRound=n;
      if(d.subject==='en'){
        const lines=capture(()=>run("session=null;englishSession={n:qaRound,seen:[],clean:0,practiceFocus:qaItem.skill};englishNext()"));
        const e=run('englishSession');
        emit({...at,stage:'legacy',reading:!!e.readingAlternative},lines,{e});
        emit({...at,stage:'legacy-hint'},capture(()=>run('englishHint()')),{e});
      }else{
        const q=run("subject=qaSubject;englishSession=null;session={i:qaItem.course,auto:false,n:qaRound,seen:{},done:false,help:false,wrong:false};q=makeQuestion(qaItem.course)");
        emit({...at,stage:'legacy'},capture(()=>run('speakQuestion()')),{q});
        emit({...at,stage:'legacy-hint'},capture(()=>run('showHint()')),{q});
        emit({...at,stage:'legacy-hint2'},capture(()=>run('showHint()')),{q});
      }
    }
  }
  for(const [event,bank] of Object.entries(c.NiwatchiLines.lines)){
    for(const [level,group] of bank.entries())for(const text of group){
      emit({id:event,level,stage:'reaction'},read({role:event,text,clip:true}));
    }
  }
  // Exercise the same narration builders used by the studio, story and trip UIs.
  // The personal daily edition is tested separately, without a real learner.
  const {NiwatchiScenes:D,GardenTown:T,GardenReading:R,GardenScience:Q}=c;
  function scene(stage,id,text,n,role='explain'){
    const lines=read({role,text});
    assert.ok(lines.length,stage+' '+id);
    totals.scenes++;
    emit({stage,id,n},lines);
  }
  for(const activity of c.UnitCatalog.activities){
    const lines=read(D.family(activity));
    totals.scenes++;
    emit({stage:'family',id:activity.id,k:activity.k},lines);
  }
  for(const id of Object.keys(M.byId))scene('quest',id,c.GardenPace.quest(id),0,'talk');
  for(const id of R.ids.filter(id=>id!=='daily')){
    const b=R.text(R.blank(),id);
    for(let n=0;n<4;n++)scene('book',id,D.book(b,n),n,n?'question':'talk');
  }
  for(const id of Q.ids){
    const t=Q.labs[id];
    const combinations=t.controls.reduce((sets,ctrl)=>sets.flatMap(args=>ctrl.slice(1).map((_,n)=>[...args,n])),[[]]);
    for(const [n,args] of combinations.entries()){
      const result=t.model(args).result;
      for(const [i,goal] of [...t.goals.map(g=>g[0]),t.about].entries())
        scene('experiment',id,D.experiment(id,goal,result),[n,i]);
    }
    t.goals.forEach((g,n)=>scene('finding',id,g[3],n));
  }
  for(let id=1;id<=47;id++)for(const map of [true,false])
    scene(map?'map':'stamp',id,D.atlas(c.GardenAtlas.get(id),map));
  for(const [id,b] of Object.entries(T.buildings))scene('building',id,b[2]);
  for(const [id,text] of T.requests)scene('request',id,text);
  for(const k of T.lines)T.industries[k].steps.forEach((_,n)=>scene('industry',k,D.industry(k,n),n));
  T.history.forEach((_,n)=>scene('history',n,D.history(n)));
  for(const group of ['trips','stories'])for(const s of c.NiwatchiContent[group]){
    scene(group,s.id,D.scene(s,0,[]),0,'talk');
    for(const i of [0,1]){
      scene(group,s.id,D.scene(s,1,[i]),[1,i],'talk');
      for(const j of [0,1])scene(group,s.id,D.scene(s,2,[i,j]),[2,i,j],'talk');
    }
  }
  for(const [id,row] of run('GARDEN_STORIES').entries())scene('story',id,row[1],0,'talk');
  const W=run('RainbowWorld'),w=W.read(),Ply=run('RainbowPlay');
  for(const [id,row] of Object.entries(W.events))scene('event',id,row[2],0,'talk');
  for(const [id,row] of W.chapters.entries())for(const i of [1,2])scene('chapter',id,row[i],i,'talk');
  const games=run('[...RainbowKitchen,...RainbowTown]');
  for(let index=0;index<w.rounds.length;index++)for(const level of [0,1]){
    const kind=index<games.length?-1:index-games.length;
    Ply.start(index,kind,w,level);
    for(const key of ['hear','help']){
      const id=games[index]?.id||'teacher'+kind;
      const lines=capture(()=>Ply.act(key,0,w));
      assert.ok(lines.length,id);
      totals.scenes++;
      emit({stage:'play-'+key,id,level},lines);
    }
  }
  // Existing authored English MP3s are never passed to speechSynthesis.
  for(const [n,text] of c.GardenEnglishData.clips().entries())
    emit({stage:'english-pack',id:n},[{text,lang:'en-US',source:'pack'}]);
  return totals;
}
module.exports=audit;
if(require.main===module){
  const jsonl=process.argv.includes('--jsonl');
  const totals=audit(jsonl?row=>process.stdout.write(JSON.stringify(row)+'\n'):undefined);
  console.error('PASS voice inventory',JSON.stringify(totals));
}
