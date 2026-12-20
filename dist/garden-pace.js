
/* Keep optional practice separate from the lesson, its rewards and the
   evidence used for placement. Store durations, never a timeline of taps. */
(function(root){
  'use strict';
  const M=root.LearningPath,T=root.PathTopics,G=root.GardenTutor,F=root.GardenGrowth;
  const sizes={short:3,back:3,long:6,more:3};
  const state=b=>b.pace??={days:[],serial:0};
  const bounded=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const dayOk=n=>bounded(n,3650000);
  const item=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
  function valid(b){
    const p=b.pace;
    if(b.week.some(r=>r&&(
      ['miss','help','direct','copy'].some(k=>r[k]!==undefined&&typeof r[k]!=='boolean')||
      r.ms!==undefined&&!bounded(r.ms,180000))))return false;
    if(p==null)return true;
    if(!Array.isArray(p.days)||p.days.length>7||!bounded(p.serial,9999)||
      p.days.some((d,i)=>!d||!dayOk(d.day)||(i&&p.days[i-1].day>=d.day)||
        !bounded(d.ms,86400000)||!bounded(d.regular,99999)||!bounded(d.extra,99999)||!bounded(d.breaks,9)))return false;
    if(p.rest!=null&&!dayOk(p.rest))return false;
    if(p.plan!=null&&(!['normal','long'].includes(p.plan.mode)||!dayOk(p.plan.day)||!bounded(p.plan.visit,Number.MAX_SAFE_INTEGER)))return false;
    const r=p.run;
    if(r==null)return true;
    if(!item(sizes,r.mode)||!Array.isArray(r.deck)||r.deck.length!==sizes[r.mode]||!bounded(r.at,r.deck.length-1))return false;
    const seen=new Set();
    for(const [i,q] of r.deck.entries()){
      if(!q||!item(M.byId,q.id)||!bounded(q.index,G.count(q.id)-1)||!bounded(q.seed,0xffffffff)||
         !Array.isArray(q.wrong)||!bounded(q.hintLevel,3)||typeof q.right!=='boolean'||typeof q.help!=='boolean'||
         q.help!==(q.hintLevel>0)||i<r.at&&!q.right||i>r.at&&(q.right||q.help)||seen.has(q.id+'-'+q.index))return false;
      seen.add(q.id+'-'+q.index);
      const isCase=q.index>=T[q.id].size;
      if(isCase!==applied(r.mode,i))return false;
      if(q.wrong.length){
        if(!q.help||q.wrong.length>4||new Set(q.wrong).size!==q.wrong.length)return false;
        const t=task(q);
        if(q.wrong.some(n=>!bounded(n,t.choices.length-1)||t.choices[n]===t.answer))return false;
      }
      if(q.marks!=null){
        const touch=task(q).touch;
        if(!touch||!Array.isArray(q.marks)||q.marks.length>touch.length||
          q.marks.some((row,j)=>row!=null&&(!Array.isArray(row)||M.marks(q,j,touch[j][1]).length!==row.length)))return false;
      }
    }
    return true;
  }
  function daily(b,day){
    const p=state(b);
    p.days=p.days.filter(d=>d.day>=day-6&&d.day<=day);
    if(p.days.at(-1)?.day!==day)p.days.push({day,ms:0,regular:0,extra:0,breaks:0});
    return p.days.at(-1);
  }
  function log(b,day,ms,extra){
    const d=daily(b,day),key=extra?'extra':'regular';
    d[key]=Math.min(99999,d[key]+1);
    d.ms=Math.min(86400000,d.ms+ms);
  }
  function record(b,q,row,ms){
    row.miss=!!(q.tried||q.wrong.length);
    row.help=!!q.help;
    row.copy=!!root.GardenAnswers.model(q);
    row.direct=!!q.input&&!row.copy;
    if(bounded(ms,180000)&&dayOk(row.day)){
      row.ms=ms;
      log(b,row.day,ms,false);
    }
  }
  function pause(b,date){
    if(b.current?.phase!=='ask')return;
    const d=daily(b,M.day(date));
    d.breaks=Math.min(9,d.breaks+1);
  }
  // The pause button, app visibility and time between interactions are
  // independent of correctness. Never run an interval in the background.
  function timer(now){
    let key,at=null,total=0;
    function stop(){
      if(at==null)return;
      total=Math.min(180000,total+Math.min(60000,Math.max(0,Math.round(now()-at))));
      at=null;
    }
    function start(next){
      if(key!==next){key=next;at=null;total=0}
      if(next&&at==null)at=now();
    }
    function read(next){
      if(key!==next)return 0;
      stop();return total;
    }
    return {start,stop,read};
  }
  function suggest(b,date){
    const p=b.pace,today=M.day(date);
    if(p?.run)return {mode:p.run.mode,reason:'resume'};
    if(p?.plan?.visit===b.visits&&p.plan.day===today)return {mode:p.plan.mode,reason:'chosen'};
    const recent=b.week.filter(e=>e.day<=today&&e.day>=today-6&&e.day>(p?.rest??-1)).slice(-6);
    const last=Math.max(-1,M.day(b.recent.at(-1)?.date||'')||-1,
      b.week.at(-1)?.day??-1,p?.rest??-1,p?.days.at(-1)?.day??-1);
    if(last>=0&&today-last>=7)return {mode:'back',reason:'gap'};
    if(p?.rest===today)return {mode:'normal',reason:'done'};
    const breaks=p?.days.find(d=>d.day===today)?.breaks||0;
    const helped=recent.filter(e=>e.help).length;
    const slow=recent.filter(e=>e.ms>=35000).length;
    if(recent.length>=2&&recent.slice(-2).every(e=>e.miss))return {mode:'short',reason:'retry'};
    if(helped>=3||helped>=2&&slow>=2)return {mode:'short',reason:'support'};
    if(breaks>=2)return {mode:'short',reason:'pause'};
    if(!breaks&&recent.length===6&&recent.filter(e=>e.ok).length>=5&&recent.slice(-3).every(e=>e.ok))
      return {mode:'long',reason:'flow'};
    return {mode:'normal',reason:'usual'};
  }
  function plan(b,mode,date){
    if(!['normal','long'].includes(mode))return;
    const p=state(b);
    delete p.run;
    p.plan={mode,day:M.day(date),visit:b.visits};
  }
  function finishVisit(b,date){
    const p=b.pace;
    // A suggestion never commits the child to an extra set. Re-evaluate
    // after this visit in case it turned out harder than the last one.
    if(!p?.plan)return suggest(b,date).mode==='long';
    const add=p.plan.mode==='long'&&p.plan.visit===b.visits-1&&p.plan.day===M.day(date);
    delete p.plan;
    return add;
  }
  const applied=(mode,i)=>mode==='more'||mode==='long'&&i%2===1;
  const asBook=q=>({current:{q,tutor:1,phase:q.right?'right':'ask'}});
  const task=q=>M.question(asBook(q));
  const current=b=>b?.pace?.run?.deck[b.pace.run.at];
  function eligible(b,id){
    const {k,g}=M.byId[id];
    return F.enabled(b,k)&&g<=Math.max(b.levels[k],b.starts?.[F.fieldOf[id]]??0);
  }
  function deck(b,mode,serial){
    const easy=mode==='short'||mode==='back',q=b.current?.q;
    const wins=b.week.slice().reverse().filter(e=>e.ok&&eligible(b,e.id));
    const known=Object.keys(b.memory).filter(id=>eligible(b,id)&&F.stage(b,id)>=2)
      .sort((a,z)=>b.memory[z].last-b.memory[a].last);
    let ids=[...new Set([...wins.map(e=>e.id),...known])].slice(0,8);
    if(!easy&&!ids.length)ids=Object.keys(b.memory).filter(id=>eligible(b,id)).slice(-4);
    if(!ids.length){
      // No past successes. Start with small objects or a familiar word, even
      // after a parent has selected a high starting grade for a new profile.
      ids=easy?['count','word','more']:['m','j','e'].map(k=>M.scope(b,k)[0]);
    }
    if(easy)ids.sort((a,z)=>M.byId[a].g-M.byId[z].g);
    const cards=[],used=new Set();
    for(const current of [q,b.trip?.q])if(current)used.add(current.id+':'+current.index);
    if(b.trip?.type==='exam'&&Array.isArray(b.trip.deck)){
      for(const pending of b.trip.deck)used.add(pending.id+':'+pending.index);
    }
    const fallback=easy?['count','word','more']:['m','j','e'].map(k=>
      M.scope(b,k).find(id=>!id.startsWith('kanjiSet'))).filter(Boolean);
    for(let i=0;i<sizes[mode];i++){
      const at=(i+(easy?0:serial))%ids.length,isCase=applied(mode,i);
      const candidates=[...ids.slice(at),...ids.slice(0,at),...fallback,'count','word'];
      for(const id of candidates){
        const size=T[id].size,n=isCase?G.size(id):size;
        const m=b.memory[id],last=m?.recent||[];
        const reviewed=wins.filter(e=>e.id===id&&bounded(e.i,size-1)).map(e=>e.i);
        const pool=[];
        if(easy)pool.push(...reviewed,...last.slice().reverse());
        if(isCase&&id.startsWith('kanjiSet')&&!(m?.cursor>=size)){
          // A reverse reading exercise is for a word already encountered.
          pool.push(...[...reviewed,...last].map(index=>index+size));
        }else{
          // Leave the upcoming scored challenge for the regular lesson.
          const reserved=isCase?(bounded(m?.applied,Number.MAX_SAFE_INTEGER)?m.applied%n:0):-1;
          const offset=(isCase?reserved+1:0)+serial+i;
          for(let j=0;j<n;j++){
            const at=(offset+j)%n;
            if(at!==reserved)pool.push(at+(isCase?size:0));
          }
        }
        const index=pool.find(idx=>!used.has(id+':'+idx));
        if(index==null)continue;
        used.add(id+':'+index);
        cards.push({id,index,seed:Math.floor(Math.random()*0x100000000),help:false,hintLevel:0,wrong:[],right:false});
        break;
      }
    }
    return cards;
  }
  function start(b,mode){
    if(!item(sizes,mode))return;
    const p=state(b);
    if(p.run?.mode===mode)return p.run;
    delete p.plan;
    p.run={mode,at:0,deck:deck(b,mode,p.serial)};
    p.serial=(p.serial+1)%10000;
    return p.run;
  }
  function hint(q){
    if(!q||q.right)return;
    q.help=true;q.hintLevel=Math.min(3,q.hintLevel+1);
  }
  function answer(b,n,date,ms=0){
    const q=current(b);
    if(!q||q.right)return;
    const t=task(q);
    if(!bounded(n,t.choices.length-1)||q.wrong.includes(n)||G.support(q.id,t,q).skip===n)return;
    if(t.choices[n]!==t.answer){
      q.wrong.push(n);hint(q);
      if(q.wrong.length>=2)q.hintLevel=3;
      return false;
    }
    q.right=true;
    log(b,M.day(date),bounded(ms,180000)?ms:0,true);
    return true;
  }
  function next(b,date){
    const r=b.pace?.run;
    if(!r||!current(b).right)return;
    if(r.at+1<r.deck.length){r.at++;return}
    if(r.mode==='back'||r.mode==='short')b.pace.rest=M.day(date);
    delete b.pace.run;
    return r;
  }

  // Short investigations work away from the screen and have no answer key.
  const quests={
    numbers:'いえの なかに ある まるい ものを さがそう。へやごとに いくつ ある？',
    plus:'りょうてで あわせて 5ほん。ゆびの だしかたは なんとおり あるかな？',
    minus:'つみき 5こを ならべよう。いくつか かくして、のこりを みて あてっこ しよう。',
    times:'12この ものを いつも おなじ かずずつの くみに わけよう。どんな わけかたが できる？',
    clock:'とけいを みよう。えほんを よむ まえと あとで はりは どれだけ うごいたかな？',
    shapes:'しかくい ものを へやで さがそう。むきを かえると どんな かたちに みえる？',
    measure:'つくえの はばは、じぶんの ての いくつぶん？ おうちの ひとの てでも ためそう。',
    parts:'おなじ 大きさの かみを 2まい はんぶんに おろう。ちがう おりかたでも おなじ 広さかな？',
    data:'いろを 3つ きめて、へやで みつけた かずだけ ○を ならべよう。いちばん おおい いろは？',
    relations:'10えんだまの えを 5まい かこう。どんな ねだんの おみせやさんが できる？',
    kana:'いえに ある ものの なまえで しりとりを しよう。いくつ つながるかな？',
    kanji:'本の 表紙で よめる 字を 見つけよう。同じ 字が 中に 何回 出てくるかな？',
    reading:'すきな おはなしの つづきを かんがえてみよう。どこから そう おもったのかな？',
    sentence:'「ねこが はしる」に いつ、どこで、どんなふうに、を たして おはなしを つくろう。',
    words:'「おおきい」「ちいさい」みたいな はんたいの ことばを いくつ みつけられるかな？',
    enWords:'へやの ものを ゆびさして、えいごで いえる ものを さがそう。ひとつでも いいよ。',
    writing:'はこの もじから アルファベットを さがそう。おおもじと こもじの ペアは あるかな？',
    listening:'おぼえた えいごを おうちの ひとと こうたいで いってみよう。どこを つよく いったかな？',
    english:'えいごで あいさつを してみよう。あさと よるで どう かわるかな？',
    life:'近くの木を一本決めて、葉の形や色を絵にしよう。次に見たときの変化も探そう。',
    sky:'窓から見える空の雲の様子を、朝と夕方に絵にしよう。太陽は直接見ないでね。',
    forces:'紙を平らなままと丸めた形で、同じ高さから落としてみよう。落ち方はどう変わった？',
    place:'部屋を上から見た地図をかこう。地図を見た家族が、かくした物を見つけられるかな？',
    history:'家族の子どものころの遊びを聞こう。今とちがう点と同じ点を一つずつ探そう。',
    society:'食べ物の袋で作られた場所を調べよう。家までどうやって届いたのかな？'
  };
  function quest(id){
    if(id==='borrow')return 'まるを 10こと 2こ かこう。5こ けすと いくつ？ 10の まとまりから いくつ けしたかな？';
    if(id==='carry')return 'まるを 8こと 7こ かこう。10こずつ かこむには いくつ うつす？ べつの やりかたも ある？';
    return quests[F.fieldOf[id]];
  }
  root.GardenPace={valid,quest,sizes,suggest,plan,finishVisit,record,pause,timer,start,current,asBook,task,hint,answer,next};
})(globalThis);
