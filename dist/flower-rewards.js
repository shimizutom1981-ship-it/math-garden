/* One reward ledger per learner. LearningPath owns the questions and assessments. */
(function(root){
  'use strict';
  const {lesson,growth}=root.FlowerSettings;
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const dateKey=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s));
  const jst=(time=Date.now())=>new Date(time+9*3600000).toISOString().slice(0,10);
  const need=level=>growth.first+growth.step*(level-1);
  const threshold=level=>(level-1)*(2*growth.first+growth.step*(level-2))/2;
  function status(xp){
    // The inverse of the arithmetic series, including a flat curve for tuning.
    const first=growth.first-growth.step/2;
    const level=1+Math.floor(2*xp/(first+Math.sqrt(first*first+2*growth.step*xp)));
    const inLevel=xp-threshold(level);
    const title=level>=100?'にじの 庭師 '+(1+Math.floor((level-100)/5)):
      level>=70?'ほしの たびびと':level>=40?'そらの さんぽやさん':level>=20?'もりの だいすきさん':
      level>=5?'はなの おともだち':'ふたばの こ';
    return {level,xp,inLevel,need:need(level),title};
  }
  function legacyXP(points){
    const level=1+Math.floor(points/3);
    // Round up so even an incomplete third of a level cannot shrink.
    return threshold(level)+Math.ceil(points%3*need(level)/3);
  }
  function ensure(g){
    if(g.bloom)return g.bloom;
    const carried=[...new Set([...(g.owned||[]),...(Array.isArray(g.room?.owned)?g.room.owned:[])])];
    return g.bloom={v:1,xp:legacyXP(g.growth||0),tickets:0,draws:0,petals:0,days:{},history:[],
      protected:carried,seen:[...carried],favorites:[],wishes:[],box:{},looks:[],series:[]};
  }
  // Formerly free human outfits must never be converted into paid pet goods.
  function inherit(p,options){
    const b=ensure(p.game);
    if(b.avatarGifts)return;
    const level=1+Math.floor(p.game.growth/3);
    b.avatarGifts=['outfit','accessory'].flatMap(slot=>options[slot]
      .filter(([id,,at=1])=>id!=='none'&&(at<=level||id===p.avatar?.[slot])).map(([id])=>slot+'/'+id));
  }
  function valid(g){
    const f=g?.bloom;
    if(f===undefined)return true;
    if(!record(f)||f.v!==1||![f.xp,f.tickets,f.draws,f.petals,g.coins,g.growth].every(integer)||
      !record(f.days)||!Object.entries(f.days).every(([k,d])=>dateKey(k)&&record(d)&&
      [d.clears,d.finished,d.bonus].every(integer))||!Array.isArray(f.history)||
      !f.history.every(h=>Array.isArray(h)&&integer(h[0])&&dateKey(h[1])))return false;
    const r=f.run;
    if(r&&(!record(r)||!dateKey(r.date)||![r.visit,r.round,r.coins,r.xp,r.slot,r.n].every(integer)||
      !r.round||r.coins>lesson.coins*multiplier(r.round)||r.xp>lesson.xp))return false;
    if(!['protected','seen','favorites','wishes','series'].every(key=>Array.isArray(f[key])&&
      f[key].every(id=>typeof id==='string')&&new Set(f[key]).size===f[key].length))return false;
    return record(f.box)&&Object.values(f.box).every(integer)&&Array.isArray(f.looks)&&
      (!f.avatarGifts||Array.isArray(f.avatarGifts))&&(!root.FlowerStore||root.FlowerStore.valid(g));
  }
  const multiplier=round=>lesson.multipliers[Math.min(round,lesson.multipliers.length)-1];
  const nextRound=(f,date)=>(f.days[date]?.bonus||0)+1;
  const day=(f,date)=>f.days[date]??={clears:0,finished:0,bonus:0};
  function month(f,key){
    let days=0,finished=0;
    for(const [k,d] of Object.entries(f.days)){
      if(k.startsWith(key)&&d.clears)days++;
      if(k.startsWith(key))finished+=d.finished;
    }
    return {days,finished};
  }
  function begin(g,visit,date=jst()){
    const f=ensure(g);
    if(f.run?.visit===visit)return f.run;
    return f.run={visit,date,round:nextRound(f,date),coins:0,xp:0,slot:0,n:0};
  }
  // Reviews already served + ones in the queue + the question on screen.
  // The maximum stays stable while a subject is open, even when a guide
  // separates a review and the main task. Never forecast a fixed remainder.
  function capacity(c){
    if(!c)return 0;
    return c.max+(c.n-c.asked)+c.reviews.length+Number(c.phase==='ask'&&!!c.q?.review);
  }
  // Take only cumulative integer differences. The last successful answer
  // closes any unused question budget and the last subject settles the visit.
  function target(total,slot,count,n,max,done){
    const completed=slot+Number(done);
    if(completed===count)return total;
    const units=slot*max+(done?max:n);
    return Math.floor(total*lesson.questionPercent*units/(100*max*count))+
      Math.floor(total*lesson.subjectPercent*completed/(100*count));
  }
  function grantXP(g,xp,date){
    const f=ensure(g),previous=status(f.xp);
    const next=status(f.xp+=xp);
    g.growth=3*(next.level-1)+Math.floor(3*next.inLevel/next.need);
    if(next.level>previous.level){
      f.history.push([next.level,date]);
      return next.level;
    }
    return 0;
  }
  function settle(g,{visit,slot,subjects,c,done},date=jst()){
    const f=ensure(g),r=f.run,n=c.n;
    if(c.phase!=='right'||!n||!r||r.visit!==visit||slot<r.slot||
       slot===r.slot&&n<=r.n||subjects[slot]!==c.kind)return null;
    const max=capacity(c),count=subjects.length;
    const mult=multiplier(r.round),end=done&&slot+1===count;
    const amount=total=>target(total,slot,count,n,max,done);
    const coins=amount(lesson.coins*mult)-r.coins,xp=amount(lesson.xp)-r.xp;
    if(coins<0||xp<0||!integer(g.coins+coins)||!integer(f.xp+xp))throw Error('Invalid lesson balance');
    g.coins+=coins;
    const level=grantXP(g,xp,date);
    r.coins+=coins;r.xp+=xp;r.slot=slot;r.n=n;
    day(f,date).clears++;
    const receipt={...r,deltaCoins:coins,deltaXP:xp,level,mult,subjects,done,end,kind:c.kind};
    if(end){
      day(f,date).finished++;
      day(f,r.date).bonus++;
      f.tickets+=lesson.tickets;
      delete f.run;
      receipt.next=multiplier(nextRound(f,date));
    }
    return receipt;
  }
  root.FlowerRewards={ensure,inherit,valid,jst,status,threshold,legacyXP,month,nextRound,multiplier,
    capacity,begin,target,settle};
})(globalThis);
