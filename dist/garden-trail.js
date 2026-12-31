
/* Short, optional checks. A regular lesson can be paused throughout a trip. */
(function(root){
  'use strict';
  const M=root.LearningPath,F=root.GardenGrowth,G=root.GardenTutor,T=root.PathTopics;
  const known=id=>typeof id==='string'&&Object.hasOwn(M.byId,id);
  const inRange=(n,limit)=>Number.isInteger(n)&&n>=0&&n<limit;
  const seed=()=>Math.floor(Math.random()*4294967296);
  const E=root.GardenExam;
  const question=x=>M.question({current:{q:x.q,tutor:1}},x.type==='exam'&&x.q.story&&E.story(x.q.id,x.q.index));
  function valid(b){
    const x=b.trip;
    if(!E.valid(b))return false;
    if(!x||x.type==='exam')return true;
    if(!['placing'].includes(x.type)||!['ask','answer','result'].includes(x.phase)||
        !Array.isArray(x.log)||x.log.length>4||!F.fields[x.key]||
        !F.fields[x.key].bands.includes(x.grade))return false;
    const check=q=>q&&known(q.id)&&F.fieldOf[q.id]===x.key&&inRange(q.index,T[q.id].size);
    if(x.log.some(q=>!check(q)||typeof q.ok!=='boolean'))return false;
    if(x.phase==='result')return x.log.length===4;
    return x.log.length<4&&check(x.q)&&Array.isArray(x.q.wrong)&&x.q.wrong.length<=10&&
      (x.phase!=='answer'||typeof x.q.ok==='boolean');
  }
  function card(b,x,id,index){
    const base=T[id].size;
    if(index===undefined){
      const recent=new Set(b.memory[id]?.recent||[]);
      const used=new Set(x.log.filter(l=>l.id===id).map(l=>l.index));
      const pool=Array.from({length:base},(_,i)=>i).filter(i=>!used.has(i));
      const unseen=pool.filter(i=>!recent.has(i)&&i!==G.lessons[id]?.sample);
      const deck=unseen.length?unseen:pool;
      index=deck[seed()%deck.length];
    }
    x.q={id,index,seed:seed(),help:false,wrong:[]};
    x.phase='ask';
  }
  function placeCard(b,x){
    const f=F.fields[x.key],choices=F.within(f,x.grade);
    const used=x.log.filter(l=>choices.includes(l.id)).length;
    const index=used%2?choices.length-1:Math.floor(used/2)%choices.length;
    card(b,x,choices[index]);
  }
  function place(b,key){
    const f=F.fields[key];
    if(!f||!F.enabled(b,f.k)||b.trip)return false;
    const x=b.trip={type:'placing',key,grade:F.position(b,f),log:[]};
    placeCard(b,x);
    return true;
  }
  function answer(b,value,unhurried=true){
    const x=b.trip;
    if(x?.phase!=='ask')return false;
    const q=x.q,t=question(x),skip=value===null;
    const entry=q.input&&!q.help;
    if(!skip&&(entry?typeof value!=='string'||!value.trim()||root.GardenAnswers.unfinished(q,value):!Number.isInteger(value)||!t.choices[value]))return false;
    q.correct=!skip&&(entry?root.GardenAnswers.matches(q,t,value):t.choices[value]===t.answer);
    delete q.draft;
    q.ok=q.correct&&!q.help&&unhurried;
    if(!skip&&!entry&&!q.correct)q.wrong.push(value);
    x.phase='answer';
    return true;
  }
  // Take two adaptive steps, then sample the same band twice. An isolated
  // correct guess cannot move the starting point above the initial band.
  function next(b,date){
    const x=b.trip;
    if(x?.phase!=='answer')return false;
    if(x.type==='exam'){
      if(!Number.isFinite(M.day(date))||x.at<=(b.exam?.at||0))return false;
      E.finishOne(b,x,date);
      return true;
    }
    const {id,index,ok}=x.q;
    x.log.push({id,index,ok});
    delete x.q;
    const f=F.fields[x.key],at=f.bands.indexOf(x.grade);
    if(x.log.length<3){
      const move=ok?1:-1;
      x.grade=f.bands[at+move]??x.grade;
    }
    if(x.log.length<4)placeCard(b,x);
    else{
      const confirmed=x.log.slice(-2).filter(l=>l.ok).length;
      if(!confirmed||confirmed===1&&x.grade>F.position(b,f))x.grade=f.bands[at-1]??x.grade;
      x.phase='result';
    }
    return true;
  }
  function close(b,apply=false){
    const x=b.trip;
    if(!x)return false;
    if(apply&&(x.type!=='placing'||x.phase!=='result'||!F.setStart(b,x.key,x.grade)))return false;
    delete b.trip;
    return true;
  }
  root.GardenTrail={place,answer,next,close,question,valid};
})(globalThis);
