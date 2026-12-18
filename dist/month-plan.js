/* Independent monthly route. The original skill evidence and three-subject
   tile cycle remain owned by Practice and LearningCycle. No timer advances a book. */
(function(root){
  'use strict';
  const T=typeof module==='object'?require('./month-topics.js'):root.MonthTopics;
  const labels={m:'さんすう',j:'こくご',e:'えいご',s:'りか',g:'しゃかい'};
  const stages={
    m:['count more order fill5 join take pattern fill10','carry borrow tens groups table clock length water','remainder divide decimal fraction angle area line ops'],
    j:['word head tail sounds who verb opposite reason','kata particles kanji opposite who verb how reason','how link dictionary compounds reason notice roman feeling'],
    e:['animals food things colors','like have see want','have like want talk'],
    s:['shadow insect lamp magnet temperature'],
    g:['map farm town pref region']
  };
  // Each pair of themes is introduced and revisited; longer routes also have mixed checkpoints.
  const seq16=[0,1,0,1,2,3,2,3,4,5,4,5,6,7,6,7];
  const seq20=[0,1,0,1,-1,2,3,2,3,-1,4,5,4,5,-1,6,7,6,7,-1];
  const five=['mj','mes','mj','jeg','mj','mjs','mj','meg','mj','jeg',
              'mj','meg','mj','jes','mj','mjg','mj','mes','mj','jes'];
  const schedule=wide=>wide?five:Array.from({length:20},(_,i)=>i%2?'mje':'mj');
  const validBand=n=>Number.isInteger(n)&&n>=0&&n<3;
  const integer=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const day=iso=>Date.parse(iso+'T00:00:00Z')/86400000;
  const ids=new Set(Object.values(stages).flat().join(' ').split(' '));
  const intervals=[1,3,7,30,90];

  function defaults(p) {
    const a=p.practice||{},limits=a.limits||{},ranks=['preschool-younger','preschool-middle','preschool-older','elementary-one','elementary-two','elementary-3','elementary-4','elementary-5','elementary-6','junior-range'];
    function band(kind){
      const r=ranks.indexOf(a.lowerPresets?.[kind]||a.rangePreset);
      // No inference from child name, profile order, or avatar level.
      let b=r>=5?2:r>=3?1:0;
      if(kind==='math'&&(!a.settings?.carry||limits.mathCarry===-1||limits.mathBorrow===-1))b=0;
      if(kind==='jp'&&(!a.settings?.kanji||limits.kanji===-1))b=0;
      return b;
    }
    const m=band('math'),j=band('jp'),e=band('en');
    return {m,j,e,wide:Math.max(m,j)===2};
  }
  function create(pref,prior) {
    const levels=Object.fromEntries(['m','j','e'].map(k=>[k,validBand(pref[k])?pref[k]:0]));
    return {v:1,levels,wide:pref.wide===true,round:integer(prior?.round)+1,
      done:[],current:null,memory:prior?.memory||{},week:prior?.week||[]};
  }
  function valid(b) {
    if(!b||b.v!==1||!['m','j','e'].every(k=>validBand(b.levels?.[k]))||!Array.isArray(b.done)||
       b.done.length>50||!b.memory||typeof b.memory!=='object'||!Array.isArray(b.week))return false;
    if(typeof b.wide!=='boolean')return false;
    const all=schedule(b.wide).join('');
    const correctLevel=d=>['s','g'].includes(d.kind)?d.level===undefined:validBand(d.level);
    if(Array.isArray(b.memory)||Object.entries(b.memory).some(([id,v])=>!ids.has(id)||!v||
      integer(v.cursor)!==v.cursor||!Number.isFinite(v.last)||!Number.isFinite(v.due)||
      integer(v.step)!==v.step||v.step>intervals.length||
      !Array.isArray(v.recent)||v.recent.length>T[id].size||v.recent.some(i=>integer(i)!==i||i>=T[id].size)))return false;
    if(!b.done.every((d,i)=>d&&d.kind===all[i]&&correctLevel(d)&&ids.has(d.id)&&integer(d.n)===d.n&&d.n>0&&typeof d.date==='string'))return false;
    const c=b.current;
    if(!c)return true;
    return c.kind===all[b.done.length]&&correctLevel(c)&&ids.has(c.id)&&typeof c.title==='string'&&
      [c.asked,c.streak,c.independent,c.checks,c.passed].every(n=>integer(n)===n&&n<=c.n)&&
      ((c.min===3&&[4,5].includes(c.max))||(c.min===4&&[5,7].includes(c.max)))&&
      Array.isArray(c.reviews)&&c.reviews.length<=2&&c.reviews.every(id=>ids.has(id))&&Array.isArray(c.pool)&&c.pool.every(id=>ids.has(id))&&c.pool.length>0&&
      ['guide','reveal','ask','right'].includes(c.phase)&&integer(c.n)===c.n&&c.n<=9&&
      (!c.q||(ids.has(c.q.id)&&integer(c.q.index)===c.q.index&&c.q.index<T[c.q.id].size&&Array.isArray(c.q.wrong)))&&
      (!['ask','right'].includes(c.phase)||!!c.q);
  }
  function progress(b) {
    const plan=schedule(b.wide);
    let visit=0,slot=b.done.length;
    while(visit<20&&slot>=plan[visit].length)slot-=plan[visit++].length;
    return {visit,slot,subjects:plan[visit]||'',complete:visit===20};
  }
  // Both plans start with math, language, math. Never change a saved subject.
  function canChangeSubjects(b) {
    return b.done.length===50||b.done.length+(b.current?1:0)<=3;
  }
  function configure(b,levels,wide) {
    if(b.done.length===50)return create({...levels,wide},b);
    if(canChangeSubjects(b))b.wide=wide;
    b.levels=levels;
    return b;
  }
  function scope(b,k){return stages[k][b.levels[k]||0].split(' ')}
  function outline(b) {
    const p=progress(b);
    if(p.complete)return null;
    const kind=p.subjects[p.slot],names=scope(b,kind);
    // Keep independent positions for each combination of subject and level.
    const seen=b.done.filter(l=>l.kind===kind&&l.level===b.levels[kind]).length;
    const seq=kind==='e'?(b.wide?[0,1,0,1,2,3,2,3]:[0,1,0,1,-1,2,3,2,3,-1]):
      kind==='s'||kind==='g'?[0,1,2,3,4]:b.wide?seq16:seq20;
    const index=seq[seen],mixed=index===-1;
    // Check recent material first, then revisit the least secure older topics.
    const limit=2*Math.floor((seen+1)/5);
    const priority=id=>b.memory[id]?.needsHelp?-1:integer(b.memory[id]?.step);
    const pool=mixed?[...names.slice(limit-2,limit),...names.slice(0,limit-2)
      .sort((a,z)=>priority(a)-priority(z)||(b.memory[a]?.last||0)-(b.memory[z]?.last||0))]:[names[index]];
    const id=pool[0];
    return {kind,id,pool,mixed,level:b.levels[kind],title:mixed?'ここまでの おさらい':T[id].title};
  }
  function due(b,k,today) {
    return scope(b,k).filter(id=>b.memory[id]?.due<=today&&b.memory[id].last<today)
      .sort((a,z)=>b.memory[a].due-b.memory[z].due||integer(b.memory[a].step)-integer(b.memory[z].step));
  }
  function start(b,date) {
    if(b.current||b.done.length===50)return;
    const l=outline(b),today=day(date),small=b.levels[l.kind]===0;
    const reviews=due(b,l.kind,today).slice(0,2);
    const seen=b.done.some(d=>d.id===l.id&&!d.mixed);
    const guide=!l.mixed&&(!seen||b.memory[l.id]?.needsHelp);
    b.current={...l,phase:'ask',guide,reviews,n:0,independent:0,streak:0,asked:0,
      // One additional try at most. Later practice is spaced out in memory.
      min:small?3:4,max:small?4:5,checks:0,passed:0};
    prepare(b);
  }
  function prepare(b) {
    const c=b.current;
    c.q=null;
    if(!c.reviews.length&&c.guide){c.guide=false;c.phase='guide';return}
    const review=c.reviews.length>0;
    const id=review?c.reviews.shift():c.pool[c.asked%c.pool.length],topic=T[id];
    // Draw without replacement. Mix the answers as well as the position of
    // the choices (arithmetic banks are commonly ordered by their result).
    const recent=b.memory[id]?.recent||[];
    const used=recent.length>=topic.size?[]:recent;
    const last=recent.length?topic.make(recent.at(-1)).answer:null;
    const pool=Array.from({length:topic.size},(_,i)=>i).filter(i=>!used.includes(i));
    const varied=pool.filter(i=>topic.make(i).answer!==last);
    const picks=varied.length?varied:pool;
    const index=picks[Math.floor(Math.random()*picks.length)];
    c.q={id,index,review,wrong:[],help:false,seed:Math.floor(Math.random()*0x100000000)};
    c.phase='ask';
  }
  function question(b) {
    const q=b.current.q,task=T[q.id].make(q.index);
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
  function evidence(b,q,ok,date) {
    const today=day(date),id=q.id;
    const m=b.memory[id]??={cursor:0,step:0};
    // Advance by one, including after a coached correction. Never count repeated
    // practice on the same local day as delayed recall.
    m.cursor=integer(m.cursor)+1;
    if(!m.recent||m.recent.length>=T[id].size)m.recent=[];
    m.recent.push(q.index);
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
    m.last=today;
    b.week=b.week.filter(e=>e&&ids.has(e.id)&&e.day>=today-6&&e.day<=today);
    b.week.push({id,day:today,ok,delayed});
    b.week=b.week.slice(-500);
    return delayed;
  }
  function answer(b,i,date,unhurried=true){
    const c=b.current;
    if(c?.phase!=='ask')return false;
    const q=c.q,t=question(b);
    if(!Number.isInteger(i)||!t.choices[i]||q.wrong.includes(i))return false;
    if(t.choices[i]!==t.answer){
      q.wrong.push(i);q.help=true;
      if(q.id==='tens'&&Number(t.choices[i])===Number(t.answer)+10)q.note='ten';
      if(q.id==='area'&&Number.parseInt(t.choices[i])===2*(2+q.index%5+3+Math.floor(q.index/5)))q.note='border';
      return false;
    }
    const ok=!q.help&&!q.wrong.length&&unhurried;
    q.ok=ok;c.n++;
    if(!q.review){c.asked++;c.streak=ok?c.streak+1:0}
    if(ok)c.independent++;
    if(evidence(b,q,ok,date)){c.checks++;if(ok)c.passed++}
    c.phase='right';
    return true;
  }
  // Finishing on the answer, before navigation, makes interruption and replay safe.
  function conclude(b,date) {
    const c=b.current;
    if(c?.phase!=='right')return null;
    if(c.asked<c.max&&(c.asked<c.min||c.streak<2))return null;
    const p=progress(b);
    b.done.push({kind:c.kind,id:c.id,level:c.level,mixed:c.mixed,n:c.n,independent:c.independent,
      checks:c.checks,passed:c.passed,date,again:c.streak<2});
    b.current=null;
    const end=p.slot+1===p.subjects.length;
    return {end,visit:p.visit+1,complete:b.done.length===50};
  }
  function next(b) {
    const c=b.current;
    if(c?.phase==='guide'){c.phase='reveal';return}
    if(c?.phase==='right'||c?.phase==='reveal')prepare(b);
  }
  function report(b,date) {
    const today=day(date),rows=b.week.filter(e=>e&&ids.has(e.id)&&e.day>=today-6&&e.day<=today);
    const checks=rows.filter(e=>e.delayed),miss={};
    for(const e of rows)if(!e.ok)miss[e.id]=(miss[e.id]||0)+1;
    const weak=Object.keys(miss).sort((a,z)=>miss[z]-miss[a]).find(id=>miss[id]>=2);
    return {days:new Set(rows.map(e=>e.day)).size,questions:rows.length,checks:checks.length,
      passed:checks.filter(e=>e.ok).length,weak,steady:[...ids].filter(id=>b.memory[id]?.step>=3).length};
  }
  const api={labels,stages,intervals,schedule,defaults,create,valid,progress,canChangeSubjects,configure,scope,outline,start,question,marks,countTap,answer,conclude,next,report,due,day};
  if(typeof module==='object')module.exports=api;
  else root.MonthPlan=api;
})(globalThis);
