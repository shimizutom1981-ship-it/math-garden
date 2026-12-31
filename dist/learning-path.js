/* Independent subject paths. No calendar cut-off, placement by name, or day streak. */
(function(root){
  'use strict';
  const T=root.PathTopics, tutor=root.GardenTutor;
  const labels={m:'さんすう',j:'こくご',e:'えいご',s:'りか',g:'しゃかい'};
  const kinds=Object.keys(labels);
  const route={
    m:['count more order fill5 join take pattern fill10',
       'sum10 diff10 queue tenPlace tenSkip missing carry borrow hour pay',
       'place4 sum100 diff100 tens groups table halves clock timeAdd length water rectAround',
       'sum1000 diff1000 mul2 split rem remainder fractionUnit radius distance mass bar',
       'large round divide decimal decAdd fraction angle area line ops cubeNet',
       'timesDec byDec common multiple unlike triangle volume perOne speed mean percent discount',
       'fracMul fracDiv ratio share proportion inverse scale mirror circle prism median cases'],
    j:['word head tail sounds who verb opposite reason',
       'kanaPic kanaFill kata particles kanji1 phraseJP jpFirst punct placeJP',
       'katakanaAll kanji kanji2 antonym jpSentence quotes orderJP mindJP storyName',
       'how kanji3 radical dictionary roman kanjiContext0 vocabularyContext0 structure0 readingAdvanced0',
       'compounds link kanji4 notice feeling dictOrder wordRelations0 passageEvidence0 proverbs',
       'kanji5 kanjiContext1 vocabularyContext1 structure1 readingAdvanced1 wordRelations1 passageEvidence1 idioms polite',
       'kanji6 kanjiContext2 vocabularyContext2 structure2 readingAdvanced2 wordRelations2 passageEvidence2 fourWords honor'],
    e:['animals food things colors',
       'greetEN engcount bodyEN enganimalSentence',
       'engphrase toolsEN houseEN actEN engactionSentence',
       'like have see want daysEN enListening0',
       'talk engplaceSentence engbeside enSocialDialog0 enInformationDialog0 enListening1',
       'monthsEN townEN enSocialDialog1 enInformationDialog1 enSpelling0 enSpelling1 enListening2',
       'dreamEN pastEN signsEN enSocialDialog2 enInformationDialog2 enSpelling2'],
    s:['','','','shadow plant3 insect forces3 lamp magnet','temperature water4 sky4 body4 heat4',
       'seed5 flower5 rain5 solution5 pendulum5 electromagnet5','burn6 human6 nature6 rock6 power6 acid6 lever6'],
    g:['','','','map farm town townPast shops3','pref region land4 waterTown4 culture4',
       'japan5 weather5 farm5 industry5 media5 forest5','constitution6 gov6 early6 warriors6 modern6 world6']
  };
  // Interleave reading and vocabulary work with comprehension and dialogue.
  for(let grade=1;grade<=6;grade++){
    const list=route.j[grade].split(' ');
    for(let part=0;part<4;part++)list.splice(2+part*3,0,'kanjiSet'+grade+'_'+part);
    route.j[grade]=list.join(' ');
  }
  [['animals','produce','sports'],['school','daily','time'],['places','feelings','weather'],['world','jobs','travel']].forEach((keys,index)=>{
    const list=route.e[3+index].split(' ');
    keys.forEach((key,part)=>list.splice(1+part*3,0,'wordEN_'+key));
    route.e[3+index]=list.join(' ');
  });
  const byId={},ids=new Set(),day=iso=>Date.parse(iso+'T00:00:00Z')/86400000;
  const base=k=>k==='s'||k==='g'?3:0;
  for(const k of kinds){
    route[k]=route[k].map((s,g)=>{
      const list=s?s.split(' '):[];
      const extra=root.UnitKit.extra[k+g]||[];
      // Keep the three earlier overview banks as consolidation, after each era.
      if(k==='g'&&g===6)return ('constitution6 gov6 public6 h01 h02 h03 early6 h04 h05 h06 h07 h08 '+
        'warriors6 h09 h10 h11 modern6 timeLine6 world6 global6').split(' ');
      // Keep the original first steps and the final spelling task in place.
      list.splice(k==='e'&&g===6?list.length-1:list.length,0,...extra);
      return list;
    });
    for(const [g,list] of route[k].entries())for(const id of list){
      if(!Object.hasOwn(T,id)||ids.has(id))throw Error('Invalid topic '+id);
      ids.add(id);byId[id]={k,g};
    }
  }
  const intervals=[1,3,7,30,90];
  const integer=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const band=(k,n)=>integer(n)===n&&n>=base(k)&&n<=6;
  const copy=x=>JSON.parse(JSON.stringify(x));
  // Alternating lesson loads, without a book/reset boundary. Each ten visits
  // cover every enabled subject. Never change a session already in progress.
  const pairs=['mes','jeg','mjs','meg','jeg','meg','jes','mjg','mes','jes'];
  const wide=b=>b.mode==='five'||(b.mode==='auto'&&Math.max(b.levels.m,b.levels.j)>=3);
  function schedule(v,useFive){
    return v%2===0?'mj':useFive?pairs[Math.floor(v/2)%pairs.length]:'mje';
  }
  function progress(b){
    return {visit:b.visits,slot:b.slot,subjects:b.session||schedule(b.visits,wide(b))};
  }
  function defaults(p){
    const a=p.practice||{},presets=['preschool-younger','preschool-middle','preschool-older','elementary-one','elementary-two','elementary-3','elementary-4','elementary-5','elementary-6','junior-range'];
    const grade=k=>Math.min(6,Math.max(0,presets.indexOf(a.lowerPresets?.[k]||a.rangePreset)-2));
    const m=(!a.settings?.carry||a.limits?.mathCarry===-1||a.limits?.mathBorrow===-1)?0:grade('math');
    const j=(!a.settings?.kanji||a.limits?.kanji===-1)?0:grade('jp');
    const sg=Math.max(3,presets.indexOf(a.rangePreset)-2);
    return {m,j,e:grade('en'),s:Math.min(6,sg),g:Math.min(6,sg)};
  }
  function create(pref={}){
    return {v:2,levels:Object.fromEntries(kinds.map(k=>[k,band(k,pref[k])?pref[k]:base(k)])),
      mode:['three','five'].includes(pref.mode)?pref.mode:'auto',visits:0,lessons:0,slot:0,
      session:'',reviews:0,current:null,memory:{},week:[],records:{},recent:[]};
  }
  const scope=(b,k)=>root.GardenGrowth.scope(b,k);
  const mastered=(b,id)=>!!b.records[id]?.passed;
  const finished=(b,k)=>b.levels[k]===6&&scope(b,k).every(id=>mastered(b,id));
  function valid(b){
    if(!b||b.v!==2||!kinds.every(k=>band(k,b.levels?.[k]))||!['auto','three','five'].includes(b.mode)||
       ![b.visits,b.lessons,b.reviews,b.slot].every(n=>integer(n)===n)||!Array.isArray(b.week)||!Array.isArray(b.recent)||
       !b.memory||!b.records||typeof b.session!=='string'||(b.session&&![schedule(b.visits,false),schedule(b.visits,true)].includes(b.session))||
       b.reviews>2||(b.slot&&!b.session)||b.slot>=progress(b).subjects.length)return false;
    if(b.recent.some(l=>!l||!ids.has(l.id)||typeof l.date!=='string')||
       b.week.some(e=>!e||!ids.has(e.id)||!Number.isFinite(e.day)))return false;
    if([b.records,b.memory].some(o=>typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(id=>!ids.has(id)||!o[id])))return false;
    for(const [id,m] of Object.entries(b.memory)){
      if(integer(m.cursor)!==m.cursor||!Number.isFinite(m.last)||!Number.isFinite(m.due)||
        integer(m.step)!==m.step||m.step>5||!Array.isArray(m.recent)||m.recent.length>T[id].size||
        m.recent.some(x=>integer(x)!==x||x>=T[id].size))return false;
    }
    for(const r of Object.values(b.records))if(!Array.isArray(r.samples)||r.samples.length>8||!r.samples.every(x=>x&&Number.isInteger(x.i))||!Number.isFinite(r.points))return false;
    if(!root.GardenReview.valid(b)||!root.GardenGrowth.valid(b)||!root.GardenTrail.valid(b)||!root.GardenPace.valid(b))return false;
    const c=b.current;
    if(!c)return true;
    if(c.q?.input&&!['number','time','letters','kana'].includes(c.q.input))return false;
    const isTopic=id=>ids.has(id)&&byId[id].k===c.kind;
    const limit=id=>c.tutor===1?tutor.count(id):T[id].size;
    return (c.tutor==null||c.tutor===1)&&c.kind===b.session[b.slot]&&isTopic(c.id)&&Array.isArray(c.attempts)&&c.attempts.length<=c.asked&&
      c.attempts.every(a=>a&&isTopic(a.id)&&integer(a.i)===a.i&&a.i<limit(a.id)&&typeof a.ok==='boolean'&&Number.isFinite(a.day))&&
      [c.asked,c.streak,c.independent,c.checks,c.passed].every(n=>integer(n)===n&&n<=c.n)&&
      ((c.min===3&&[4,5].includes(c.max))||(c.min===4&&[5,7].includes(c.max)))&&
      Array.isArray(c.reviews)&&c.reviews.length<=2&&c.reviews.every(isTopic)&&Array.isArray(c.pool)&&c.pool.every(isTopic)&&c.pool.length>0&&
      ['guide','reveal','ask','right'].includes(c.phase)&&integer(c.n)===c.n&&c.n<=9&&
      (!c.q||(isTopic(c.q.id)&&integer(c.q.index)===c.q.index&&c.q.index<limit(c.q.id)&&Array.isArray(c.q.wrong)))&&
      (!['ask','right'].includes(c.phase)||!!c.q);
  }
  // A legacy result is a reason to check a skill, never proof of a whole grade.
  const bridges={
    number:[null,'count','fill10'],compare:['more'],addition:[null,'join','sum10'],subtraction:['take','diff10'],mathCarry:[null,'carry','sum100','sum1000'],
    mathBorrow:['borrow','diff100','diff1000'],mathProduct:['table','mul2'],mathQuotient:['split','rem','divide'],
    mathPercent:[null,'percent','discount'],lifeClock:[null,'hour'],mathRational:['fractionUnit',null,null,'fraction'],dataBars:['bar'],
    jp_gradeKanji:['kanji1','kanji2','kanji3','kanji4','kanji5','kanji6'],jp_polite:['polite','honor'],
    jp_punctuation:['punct','quotes'],reading:['placeJP','orderJP','mindJP'],katakana:['katakanaAll'],
    words:['antonym','phraseJP'],letters:[null,'kanaPic','kanaFill'],readingKanji:['storyName']
  };
  for(const s of ['kanjiContext','vocabularyContext','structure','readingAdvanced','wordRelations','passageEvidence'])
    bridges['jp_'+s]=[0,1,2].map(k=>s+k);
  for(const s of ['enListening','enSpelling','enSocialDialog','enInformationDialog'])
    bridges[s]=[0,1,2].map(k=>s+k);
  const record=(b,id)=>b.records[id]??={points:0,samples:[]};
  function migrate(p){
    if(p.learningPath)return p.learningPath;
    const old=p.monthBook,def=defaults(p),b=create(def);
    if(old){
      if(old.v!==1||!Array.isArray(old.done)||old.done.length>50)return null;
      const recover=()=>{b.recovered=true};
      const useFive=typeof old.wide==='boolean'?old.wide:false;
      for(const k of ['m','j','e']){
        const n=old.levels?.[k];if(![0,1,2].includes(n)){recover();continue}
        b.levels[k]=n===0?0:n===1?(def[k]===2?2:1):def[k]>=3?def[k]:3;
      }
      // Preserve an explicit override of the usual grade-three default.
      if(useFive&&Math.max(b.levels.m,b.levels.j)<3)b.mode='five';
      if(!useFive&&Math.max(b.levels.m,b.levels.j)>=3)b.mode='three';
      for(const [id,m] of Object.entries(old.memory||{})){
        if(ids.has(id)&&valid({...b,memory:{[id]:m}}))b.memory[id]=copy(m);
        else recover();
      }
      if(!old.memory||!Array.isArray(old.week))recover();
      if(Array.isArray(old.week))b.week=copy(old.week.filter(x=>x&&ids.has(x.id)&&Number.isInteger(x.day)).slice(-500));
      b.visits=Math.max(0,integer(old.round)-1)*20;
      b.lessons=b.visits*5/2;
      for(const d of old.done){
        const plan=schedule(b.visits,useFive);
        // The old array has a slot for each completed lesson. Preserve the
        // slot, but grant no evidence for damaged or inconsistent entries.
        if(!d||plan[b.slot]!==d.kind||byId[d.id]?.k!==d.kind)recover();
        else if(!d.mixed)record(b,d.id).prior=true;
        b.lessons++;b.slot++;
        if(b.slot===plan.length){b.slot=0;b.visits++}
      }
      if(old.current||b.slot)b.session=schedule(b.visits,useFive);
      if(old.current){
        b.current={...copy(old.current),legacy:true,level:byId[old.current.id]?.g,attempts:[]};
        b.reviews=Math.min(2,b.current.reviews?.length||0);
        if(!valid(b)){
          b.current=null;b.reviews=0;
          if(!b.slot)b.session='';
          recover();
        }
      }
    }
    for(const [name,topics] of Object.entries(bridges))topics.forEach((id,i)=>{
      if(id&&p.practice?.skills?.[name]?.stages?.[i]?.mastered)record(b,id).prior=true;
    });
    return valid(b)?b:null;
  }
  // Keep the first release's data intact in backups. Commit v2 only when
  // actually starting/resuming or changing the parent's settings.
  function configure(b,levels,mode){
    for(const k of kinds)if(band(k,levels[k])&&b.levels[k]!==levels[k]){
      b.levels[k]=levels[k];
      root.GardenGrowth.reset(b,k);
      if(b.rechecks)delete b.rechecks[k];
    }
    if(['auto','three','five'].includes(mode))b.mode=mode;
    return b;
  }

  // A reference year is 12 x 20 visits. Integer differences keep rounding
  // errors from accumulating across topics. The threshold alone never promotes.
  function target(b,id){
    const {k,g}=byId[id],list=route[k][g],i=list.indexOf(id);
    const slots=k==='g'||k==='s'?60:(wide(b)?192:240)/(k==='e'?2:1);
    return Math.round(slots*(i+1)/list.length)-Math.round(slots*i/list.length);
  }
  function due(b,k,today){
    return Object.keys(b.memory).filter(id=>byId[id].k===k&&(byId[id].g<=b.levels[k]||b.starts?.[root.GardenGrowth.fieldOf[id]]!=null)&&
      b.memory[id].due<=today&&b.memory[id].last<today)
      .sort((a,z)=>b.memory[a].due-b.memory[z].due||b.memory[a].step-b.memory[z].step);
  }
  function outline(b,date){
    const p=progress(b),kind=p.subjects[p.slot],today=day(date),level=b.levels[kind];
    const list=scope(b,kind),todo=list.filter(id=>!mastered(b,id)),mixed=!todo.length;
    const focus=root.GardenGrowth.pick(b,kind,today,todo);
    if(focus)return {kind,id:focus,level:byId[focus].g,pool:[focus],mixed:false,title:T[focus].title};
    const oldest=(a,z)=>(b.records[a]?.lastDay??-1)-(b.records[z]?.lastDay??-1);
    // Revisit active topics in turn. Staying on a problem never blocks another subject.
    // Give a difficult theme a break before offering it again. It is
    // never silently passed, and the grade cannot end without it.
    const ready=todo.filter(id=>{
      const r=b.records[id];
      // If the same first few themes are hard for weeks, leave room for
      // other fields. Short prerequisite reviews remain on the normal cycle.
      const pause=r?.misses>=4?Math.min(28,4*(r.misses-3)):0;
      return !pause||today-r.lastDay>=pause;
    });
    const open=(ready.length?ready:todo).slice(0,3),fresh=open.filter(id=>b.records[id]?.lastDay!==today);
    const pool=mixed?[...new Set([...due(b,kind,today),...list.slice().sort((a,z)=>(b.memory[a]?.last||0)-(b.memory[z]?.last||0))])].slice(0,4):
      [(fresh.length?fresh:open).sort(oldest)[0]];
    const id=pool[0];
    return {kind,id,level:mixed?level:byId[id].g,pool,mixed,title:mixed?'これまでの おさらい':T[id].title};
  }
  function supportFor(b,l){
    const issue=b.memory[l.id]?.issue;
    return !l.mixed&&!issue?.resolved&&(b.records[l.id]?.misses>=2||!!issue?.pre||issue?.count>=2);
  }
  function start(b,date){
    if(b.current)return;
    b.session||=schedule(b.visits,wide(b));
    const l=outline(b,date),today=day(date),small=l.level===0,r=b.records[l.id];
    if(b.priority)delete b.priority[l.kind];
    const support=supportFor(b,l),earlier=support&&root.GardenReview.prior(b,l.id);
    // Spread up to two reviews across the visit. With three lessons, rotate
    // priority so the last subject also gets a turn. Reserve help first.
    const later=[...b.session.slice(b.slot+1)].map((kind,i)=>outline({...b,slot:b.slot+i+1},date));
    const reserve=later.filter(x=>supportFor(b,x)&&root.GardenReview.prior(b,x.id)).length;
    const skip=!support&&b.session.length===3&&b.slot===Math.floor(b.visits/2)%3&&
      later.filter(x=>!x.mixed&&(supportFor(b,x)||due(b,x.kind,today).some(id=>id!==x.id))).length>=2-b.reviews;
    const limit=Math.min(later.length?1:2,Math.max(0,2-b.reviews-(support?0:reserve)));
    const reviews=l.mixed||skip?[]:[...new Set([earlier,...due(b,l.kind,today)])]
      .filter(id=>id&&id!==l.id).slice(0,limit);
    b.reviews+=reviews.length;
    const guide=!l.mixed&&(support||(!r?.prior&&!r?.days)||!!b.memory[l.id]?.needsHelp);
    b.current={...l,tutor:1,phase:'ask',guide,reviews,n:0,independent:0,streak:0,asked:0,attempts:[],
      firstStage:root.GardenGrowth.stage(b,l.id),
      support:!!support,bridge:earlier||null,min:small?3:4,max:small?4:5,checks:0,passed:0};
    prepare(b);
  }
  function prepare(b) {
    const c=b.current;
    c.q=null;
    if(!c.reviews.length&&c.guide){c.guide=false;c.phase='guide';return}
    const review=c.reviews.length>0;
    const id=review?c.reviews.shift():c.pool[c.asked%c.pool.length],topic=T[id];
    const apply=review?undefined:tutor.nextIndex(b,c,id);
    if(apply!==undefined){
      c.q={id,index:apply,review:false,wrong:[],help:false,seed:Math.floor(Math.random()*0x100000000)};
      c.phase='ask';return;
    }
    // Draw without replacement. Mix the answers as well as the position of
    // the choices (arithmetic banks are commonly ordered by their result).
    const recent=b.memory[id]?.recent||[];
    const used=recent.length>=topic.size?[]:recent;
    const usedHere=c.attempts.filter(a=>a.id===id).map(a=>a.i);
    const blocked=new Set([...used,...usedHere]);
    const last=recent.length?topic.make(recent.at(-1)).answer:null;
    const indexes=Array.from({length:topic.size},(_,i)=>i);
    let pool=indexes.filter(i=>!blocked.has(i));
    if(!pool.length)pool=indexes.filter(i=>!usedHere.includes(i));
    if(!pool.length)pool=indexes;
    const seenWeek=new Set(b.week.filter(x=>x?.id===id).map(x=>x.i));
    const fresh=pool.filter(i=>!seenWeek.has(i));
    if(fresh.length)pool=fresh;
    // Finish a full deck without replacement. In a new pass, retry mistakes first.
    const retry=b.memory[id]?.retry;
    if(Array.isArray(retry)){
      const missed=pool.filter(i=>retry.includes(i));
      if(missed.length)pool=missed;
    }
    pool=root.GardenReview.similar(id,b.memory[id]?.issue,pool);
    const varied=pool.filter(i=>topic.make(i).answer!==last);
    const picks=varied.length?varied:pool;
    // Don't immediately ask for a verbatim copy of a demonstrated card.
    const sample=tutor.lessons[id]?.sample;
    const candidates=c.tutor&&!c.asked&&!review&&picks.length>1&&picks.includes(sample)?picks.filter(i=>i!==sample):picks;
    const index=candidates[Math.floor(Math.random()*candidates.length)];
    c.q={id,index,review,wrong:[],help:false,seed:Math.floor(Math.random()*0x100000000)};
    root.GardenAnswers.prepare(b,c,c.q);
    c.phase='ask';
  }
  function question(b,story) {
    const q=b.current.q,task=story||(b.current.tutor?tutor.task(q.id,q.index):T[q.id].make(q.index));
    let seed=q.seed>>>0;
    const choices=task.choices.slice();
    for(let i=choices.length-1;i>0;i--){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const j=Math.floor((seed/4294967296)*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return {...task,choices};
  }
  // Counting is part of the task. Keep tap order with the current prompt
  // so that touching the same object twice or reloading never counts it twice.
  function marks(state,row,size){
    const saved=state?.marks?.[row];
    if(!Array.isArray(saved))return [];
    return [...new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<size))];
  }
  function countTap(b,row,index){
    const c=b.current;
    if(!c||!['ask','guide'].includes(c.phase)||!Number.isInteger(row)||row<0)return 0;
    const target=c.q||c,task=c.q?question(b):T[c.id].guide;
    const size=task.touch?.[row]?.[1];
    if(!size||!Number.isInteger(index)||index<0||index>=size)return 0;
    const list=marks(target,row,size);
    if(list.includes(index))return 0;
    if(!Array.isArray(target.marks))target.marks=[];
    target.marks[row]=[...list,index];
    return list.length+1;
  }
  function evidence(b,q,ok,date,ms) {
    const today=day(date),id=q.id;
    const m=b.memory[id]??={cursor:0,step:0};
    // Advance by one, including after a coached correction. Never count repeated
    // practice on the same local day as delayed recall.
    const applied=tutor.isNew(id,q.index);
    if(applied){
      m.applied=integer(m.applied)+1;
      m.lastApplied=b.visits;
      m.recent??=[];
    }else{
      m.cursor=integer(m.cursor)+1;
      if(!m.recent||m.recent.length>=T[id].size)m.recent=[];
      m.recent.push(q.index);
    }
    if(!applied&&(id.startsWith('atlas4_')||id.startsWith('alphabet'))){
      const retry=new Set(Array.isArray(m.retry)?m.retry:[]);
      if(ok)retry.delete(q.index);else retry.add(q.index);
      m.retry=[...retry];
    }
    const delayed=m.last<today&&m.due<=today;
    if(!ok){
      m.step=0;m.origin=today;m.due=today+1;m.needsHelp=true;
    }else if(delayed){
      m.step=Math.min(intervals.length,integer(m.step)+1);
      m.needsHelp=false;
      m.due=today+(m.step===intervals.length?90:intervals[m.step]-intervals[m.step-1]);
    }else if(!Number.isFinite(m.due)){
      m.origin=today;m.step=0;m.due=today+1;
    }
    root.GardenReview.record(m,q,ok,today);
    root.GardenAnswers.record(m,q,ok,today);
    root.GardenGrowth.record(b,q,ok,today,applied);
    m.last=today;
    b.week=b.week.filter(e=>e&&ids.has(e.id)&&e.day>=today-6&&e.day<=today);
    const row={id,i:q.index,day:today,ok,delayed};
    root.GardenPace.record(b,q,row,ms);
    b.week.push(row);
    b.week=b.week.slice(-500);
    return delayed;
  }
  function answer(b,i,date,unhurried=true,ms){
    const c=b.current;
    if(c?.phase!=='ask')return false;
    const q=c.q,t=question(b);
    if(q.input&&!q.help){
      if(typeof i!=='string'||!i.trim()||root.GardenAnswers.unfinished(q,i))return false;
      if(!root.GardenAnswers.matches(q,t,i)){
        root.GardenReview.notice(q,t,i);
        q.help=true;q.tried=true;delete q.draft;return false;
      }
      i=t.choices.indexOf(t.answer);
    }
    if(!Number.isInteger(i)||!t.choices[i]||q.wrong.includes(i))return false;
    if(t.choices[i]!==t.answer){
      root.GardenReview.notice(q,t,t.choices[i]);
      q.wrong.push(i);q.help=true;
      if(!t.applied&&q.id==='tens'&&Number(t.choices[i])===Number(t.answer)+10)q.note='ten';
      if(!t.applied&&q.id==='area'&&Number.parseInt(t.choices[i])===2*(2+q.index%5+3+Math.floor(q.index/5)))q.note='border';
      return false;
    }
    const ok=!q.help&&!q.wrong.length&&unhurried&&!root.GardenAnswers.model(q);
    q.ok=ok;c.n++;
    if(!q.review)c.attempts.push({id:q.id,i:q.index,ok,...(q.input&&!root.GardenAnswers.model(q)?{entry:true}:{}),day:day(date),binary:t.choices.length<3});
    if(!q.review){c.asked++;c.streak=ok?c.streak+1:0}
    if(ok)c.independent++;
    if(evidence(b,q,ok,date,ms)){c.checks++;if(ok)c.passed++}
    c.phase='right';
    return true;
  }

  function assess(b,c,today){
    if(!c.attempts.length)return false;
    if(c.mixed){
      // Revisiting a completed grade takes two separate clean days with
      // at least four independent, non-binary answers across the reviews.
      const k=c.kind;
      if(c.legacy||c.level!==b.levels[k]||c.level===6||!scope(b,k).every(id=>mastered(b,id)))return false;
      b.rechecks??={};
      const r=b.rechecks[k]??={last:-1,days:0,clean:0};
      if(r.last>=today)return false;
      r.last=today;
      if(!c.attempts.every(a=>a.ok)){r.days=0;r.clean=0;return false}
      r.days++;r.clean+=c.attempts.filter(a=>!a.binary).length;
      if(r.days>=2&&r.clean>=4){b.levels[k]++;root.GardenGrowth.align(b,k);delete b.rechecks[k]}
      return false;
    }
    const r=record(b,c.id);
    // Keep answers made before a pause. A lesson spanning midnight only
    // counts as one assessment on its completion day.
    if(r.lastDay>=today||!c.attempts.every(a=>a.id===c.id))return false;
    r.lastDay=today;r.days=integer(r.days)+1;
    const clean=c.attempts.filter(a=>a.ok).length,rate=clean/c.attempts.length;
    r.samples=r.samples.concat(c.attempts.map(a=>({...a,day:today}))).slice(-8);
    const binary=r.samples.some(a=>a.binary);
    const failedEntry=(b.memory[c.id]?.skill?.errors>0||r.days>=2)&&c.attempts.some(a=>a.entry)&&!c.attempts.some(a=>a.entry&&a.ok);
    const enough=!failedEntry&&rate>=(binary ? .75 : .6);
    r.misses=enough?0:integer(r.misses)+1;
    r.perfect=rate===1?integer(r.perfect)+1:0;
    const need=target(b,c.id);
    if(enough)r.points=Math.min(need,r.points+(r.perfect>=2?2:1));
    const trials=r.samples.slice(binary?-8:-5);
    const correct=trials.filter(a=>a.ok);
    const successes=r.samples.filter(a=>a.ok);
    const varied=new Set(successes.map(a=>a.i)).size>=4;
    const multiDay=new Set(successes.map(a=>a.day)).size>1;
    const proof=trials.length===(binary?8:5)&&correct.length>=(binary?7:4)&&varied&&multiDay;
    if(!proof||rate<.75||!c.attempts.at(-1).ok||r.passed)return false;
    if(!root.GardenAnswers.demonstrated(b,c))return false;
    // Do not let accelerated progress skip unseen reading cards or vocabulary.
    if((c.id.startsWith('kanjiSet')||c.id.startsWith('wordEN_')||c.id.startsWith('alphabet')||c.id.startsWith('atlas4_'))&&integer(b.memory[c.id]?.cursor)<T[c.id].size)return false;
    // Small banks and prior skills can pass after two perfect days.
    // For larger banks require a third, including delayed recall.
    const quick=r.perfect>=(r.prior||T[c.id].size<=12?2:3)&&b.memory[c.id]?.step>=1;
    if(r.points<need&&!quick)return false;
    r.passed=true;
    const k=c.kind;
    if(scope(b,k).includes(c.id)&&scope(b,k).every(id=>mastered(b,id))&&b.levels[k]<6){
      b.levels[k]++;root.GardenGrowth.align(b,k);
    }
    return true;
  }
  function conclude(b,date){
    const c=b.current;
    if(c?.phase!=='right'||(c.asked<c.max&&(c.asked<c.min||c.streak<2)))return null;
    const passed=assess(b,c,day(date));
    b.lessons++;
    b.recent.push({kind:c.kind,id:c.id,n:c.n,independent:c.independent,date,passed});
    b.recent=b.recent.slice(-60);
    b.current=null;b.slot++;
    const end=b.slot===b.session.length;
    if(end){b.visits++;b.session='';b.slot=0;b.reviews=0}
    const grown=!c.mixed&&root.GardenGrowth.stage(b,c.id)>c.firstStage?c.id:null;
    return {end,visit:b.visits+(end?0:1),passed,milestone:end&&b.visits%20===0,grown};
  }
  function next(b){
    const c=b.current;
    if(c?.phase==='guide'){c.phase='reveal';return}
    if(c?.phase==='right'||c?.phase==='reveal')prepare(b);
  }
  function progressShare(b,k){
    const list=scope(b,k),weight=id=>target(b,id);
    const work=id=>mastered(b,id)?weight(id):Math.min(weight(id)*.95,b.records[id]?.points||0);
    return list.reduce((sum,id)=>sum+work(id),0)/list.reduce((sum,id)=>sum+weight(id),0);
  }
  function report(b,date){
    const today=day(date),rows=b.week.filter(e=>e&&ids.has(e.id)&&e.day>=today-6&&e.day<=today);
    const checks=rows.filter(e=>e.delayed),miss={};
    for(const e of rows)if(!e.ok)miss[e.id]=(miss[e.id]||0)+1;
    const weak=Object.keys(b.records).find(id=>b.records[id].misses>=3&&!mastered(b,id)&&byId[id].g===b.levels[byId[id].k])||
      Object.keys(miss).sort((a,z)=>miss[z]-miss[a]).find(id=>miss[id]>=2);
    return {days:new Set(rows.map(e=>e.day)).size,questions:rows.length,checks:checks.length,
      passed:checks.filter(e=>e.ok).length,weak,steady:[...ids].filter(id=>b.memory[id]?.step>=3).length};
  }
  root.LearningPath={labels,route,byId,intervals,kinds,base,wide,schedule,defaults,create,migrate,valid,
    progress,progressShare,configure,finished,scope,mastered,target,outline,start,question,marks,countTap,answer,conclude,next,report,due,day};
})(globalThis);
