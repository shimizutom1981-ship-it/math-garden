// Run on synthetic profiles only, including a real visit through LearningPath.
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [R,M,F,options]=run('[FlowerRewards,LearningPath,GardenFiles,AVATAR_OPTIONS]');
const copy=o=>JSON.parse(JSON.stringify(o));
const blank=()=>({coins:0,growth:0,owned:[],equipped:{}});
const date='2026-12-31',tomorrow='2027-01-01';
assert.equal(R.jst(Date.parse('2026-12-31T14:59:59Z')),date);
assert.equal(R.jst(Date.parse('2026-12-31T15:00:00Z')),tomorrow);
for(const [level,visits] of [[2,1],[5,5],[10,11],[20,28],[30,50],[50,108],[75,210],[100,342]]){
  assert.equal(Math.ceil(R.threshold(level)/200),visits);
}
for(let level=1;level<=400;level++){
  const xp=R.threshold(level);
  assert.equal(R.status(xp).level,level);
  assert.equal(R.status(xp).inLevel,0);
  assert.equal(R.status(xp).need,200+10*(level-1));
  assert.equal(R.status(xp+R.status(xp).need-1).level,level);
  for(let n=0;n<3;n++){
    const g={...blank(),growth:3*(level-1)+n,owned:['cap'],room:{owned:['sofa']}};
    R.inherit({game:g},options);
    const model=R.status(g.bloom.xp);
    assert.equal(model.level,level);
    assert.ok(model.inLevel>=n*model.need/3);
    const saved=JSON.stringify(g);
    R.ensure(g);R.inherit({game:g},options);
    assert.equal(JSON.stringify(g),saved);
    assert.deepEqual(copy(g.bloom.protected),['cap','sofa']);
    if(level>=10)assert.ok(g.bloom.avatarGifts.includes('accessory/bowblue'));
  }
}
console.log('PASS JST boundary, legacy partial levels, carried goods, free outfits and all level milestones');

function visit(g,number,subjects,max,n,review=0,start=date,end=date){
  const before=copy(g),r=R.begin(g,number,start);
  const total=100*R.multiplier(r.round);
  let coins=0,xp=0,receipt;
  for(let slot=0;slot<subjects.length;slot++){
    const c={kind:subjects[slot],phase:'ask',reviews:[],max,n:0,asked:0};
    for(let i=1;i<=n+review;i++){
      c.reviews=Array(Math.max(0,review-i));
      c.q={review:i<=review};c.phase='ask';
      assert.equal(R.capacity(c),max+review);
      const q={visit:number,subjects,slot,c,done:i===n+review};
      const day=slot===subjects.length-1?end:start;
      assert.equal(R.settle(g,q,day),null);
      c.phase='right';c.n++;if(!c.q.review)c.asked++;
      assert.equal(R.capacity(c),max+review);
      const rec=R.settle(g,q,day);
      assert.ok(rec.deltaCoins>0&&rec.deltaXP>0);
      coins+=rec.deltaCoins;xp+=rec.deltaXP;
      assert.ok(coins<=total&&xp<=200);
      assert.equal(R.settle(g,q,day),null);
      receipt=rec;
      if(!rec.end){
        assert.equal(g.bloom.tickets,before.bloom?.tickets||0);
        assert.ok(coins<total&&xp<200);
        // A reload or repeated start must not reset the round.
        const saved=JSON.stringify(g);
        g.bloom=copy(g.bloom);
        R.begin(g,number,day);
        assert.equal(JSON.stringify(g),saved);
      }
    }
  }
  assert.equal(coins,total);assert.equal(xp,200);
  assert.equal(g.coins-before.coins,total);
  assert.equal(g.bloom.tickets,(before.bloom?.tickets||0)+1);
  assert.equal(g.bloom.xp,(before.bloom?.xp||0)+200);
  assert.ok(receipt.end);assert.equal(receipt.coins,total);
  assert.ok(R.valid(g));
  return receipt;
}
for(const subjects of ['m','mj','mje','mjegs']){
  for(const [max,n] of [[4,3],[4,4],[5,4],[5,5],[7,7]])for(let extra=0;extra<=2;extra++){
    const g=blank();
    for(let v=0;v<4;v++)visit(g,v,subjects,max,n,extra);
    assert.equal(g.coins,900);assert.equal(g.bloom.tickets,4);
    assert.equal(visit(g,4,subjects,max,n,extra,date,tomorrow).next,1);
    assert.equal(visit(g,5,subjects,max,n,extra,tomorrow,tomorrow).mult,1);
    assert.deepEqual(copy(R.month(g.bloom,'2026-12')),{days:1,finished:4});
    assert.deepEqual(copy(R.month(g.bloom,'2027-01')),{days:1,finished:2});
  }
}
console.log('PASS variable subjects/reviews, no premature or duplicate payouts, same-day multipliers and midnight rollover');

const g=blank(),b=M.create({m:5,j:5,mode:'five'});
let mistakes=0,hints=0,extra=0;
while(b.visits<370){
  const day=new Date(Date.UTC(2026,0,b.visits+1)).toISOString().slice(0,10);
  M.start(b,day);const c=b.current;
  if(c.phase!=='ask'){M.next(b);continue}
  const p=M.progress(b);
  R.begin(g,b.visits,day);
  const t=M.question(b),i=t.choices.indexOf(t.answer);
  const miss=(c.n+p.visit)%3===0;
  if(miss){
    const wrong=c.q.input?'#':(i+1)%t.choices.length;
    assert.equal(M.answer(b,wrong,day),false);
    assert.equal(R.settle(g,{...p,c},day),null);
    mistakes++;
  }else if(c.n%2){c.q.help=true;hints++}
  assert.equal(M.answer(b,c.q.input&&!c.q.help?t.answer:i,day,true,900),true);
  const result=M.conclude(b,day);
  const rec=R.settle(g,{...p,c,done:!!result},day);
  assert.ok(rec.deltaCoins>0);
  if(c.asked>c.min)extra++;
  if(result?.end)assert.equal(rec.coins,100);
}
assert.ok(mistakes&&hints&&extra);
assert.equal(g.bloom.tickets,370);assert.equal(g.coins,37000);
assert.ok(R.status(g.bloom.xp).level>100);
assert.equal(g.bloom.history.at(-1)[0],R.status(g.bloom.xp).level);
assert.ok(R.status(g.bloom.xp).title.includes('にじ'));
assert.equal(g.bloom.xp,74000);
assert.ok(M.valid(b));assert.ok(R.valid(g));
const old=run('JSON.stringify(data)');
const value=F.parse(old);value.profiles[0].game=g;value.profiles[0].learningPath=b;
const restored=F.parse(JSON.stringify(value));
assert.deepEqual(copy(restored.profiles[0]),copy(value.profiles[0]));
for(const corrupt of [f=>f.xp=-1,f=>f.run={},f=>f.days={x:1},f=>f.tickets=2.5,f=>f.box={fake:-1}]){
  const bad=copy(value);corrupt(bad.profiles[0].game.bloom);
  assert.throws(()=>F.parse(JSON.stringify(bad)));
}
assert.equal(run('JSON.stringify(data)'),old);
console.log('PASS 370 real adaptive visits, missed attempts, hints, XP beyond Lv.100, profile-safe backup and rejection of damaged data');

// Legacy v1 has finished/bonus but no daily coin totals. The third visit
// starts on day one and is the only visit to finish on day two so far.
const carried=blank();
for(let i=0;i<2;i++)visit(carried,i,'mj',4,3);
visit(carried,2,'mj',4,3,0,date,tomorrow);
for(const d of Object.values(carried.bloom.days))delete d.coins;
const unchanged=JSON.stringify(carried);
assert.deepEqual(copy(R.summary(carried.bloom,tomorrow)),{finished:1,coins:300,xp:200,tickets:1,items:[]});
assert.equal(R.summary(carried.bloom,date).coins,300);
assert.equal(JSON.stringify(carried),unchanged);
assert.equal(R.nextMultiplier(carried.bloom,3,tomorrow),1);
visit(carried,3,'mj',4,3,0,tomorrow,tomorrow);
assert.equal(R.summary(carried.bloom,tomorrow).coins,400);
R.begin(carried,4,tomorrow);
assert.equal(R.nextMultiplier(carried.bloom,4,'2027-01-02'),2);
assert.equal(R.nextMultiplier(carried.bloom,5,'2027-01-02'),1);
assert.equal(R.valid(carried),true);
console.log('PASS daily totals across midnight, legacy v1 recovery without new credits and actual next visit rate');
