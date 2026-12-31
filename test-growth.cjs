
// The shipped app, synthetic learners, no device data or network.
const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [M,T,G,F,H]=run('[LearningPath,PathTopics,GardenTutor,GardenGrowth,GardenTrail]');
const copy=x=>JSON.parse(JSON.stringify(x));
const date=n=>new Date(Date.UTC(2026,11,20+n)).toISOString().slice(0,10);
const day=n=>M.day(date(n));
const all=Object.keys(T);
assert.equal(Object.keys(F.fields).length,25);
assert.deepEqual(new Set(Object.values(F.fields).flatMap(f=>f.topics)),new Set(all));
function place(b,key,correct){
  const initial=copy(b);
  assert.ok(H.place(b,key));
  for(let i=0;i<4;i++){
    const x=b.trip,t=H.question(x);
    assert.ok(M.valid(copy(b)));
    assert.equal(F.fieldOf[x.q.id],key);
    assert.ok(H.answer(b,correct[i]?t.choices.indexOf(t.answer):null));
    assert.ok(!H.answer(b,0));
    assert.ok(M.valid(copy(b)));
    assert.ok(H.next(b));
  }
  assert.ok(M.valid(copy(b)));
  assert.equal(b.trip.phase,'result');
  const {trip,...rest}=copy(b);
  assert.deepEqual(rest,initial);
  return trip.grade;
}
for(const f of Object.values(F.fields))for(const g of f.bands){
  const b=M.create({[f.k]:g,mode:'five'});
  M.start(b,date(0));
  const current=copy(b.current),levels=copy(b.levels);
  assert.ok(place(b,f.key,[1,1,1,1])>=g);
  assert.ok(H.close(b));
  assert.ok(place(b,f.key,[])<=g);
  const start=b.trip.grade;
  assert.ok(H.close(b,true));
  assert.deepEqual(copy(b.current),current);
  assert.deepEqual(copy(b.levels),levels);
  assert.deepEqual(copy(b.starts),{[f.key]:start});
  assert.ok(M.valid(copy(b)));
  assert.equal(Object.keys(b.records).length,0);
  b.current=null;
  b.visits=f.k==='g'?3:f.k==='j'?0:1;
  b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(f.k);
  M.start(b,date(1));
  assert.equal(F.fieldOf[b.current.id],f.key);
  assert.equal(M.byId[b.current.id].g,start);
  assert.ok(M.valid(copy(b)));
}
const placed=M.create({m:1});
F.setStart(placed,'clock',1);F.setStart(placed,'plus',3);
assert.equal(M.outline(placed,date(0)).id,'sum1000');
assert.ok(M.scope(placed,'m').includes('hour'));
assert.ok(!M.scope(placed,'m').includes('carry'));
assert.ok(!M.mastered(placed,'carry'));
M.configure(placed,{m:2},'auto');
assert.deepEqual(copy(placed.starts),{});
assert.ok(!H.place(placed,'history'));
assert.ok(!H.place(placed,'constructor'));
assert.ok(!M.valid({...placed,starts:{plus:6}}));
console.log('PASS 25 independent fields, placement in every available band, resume, settings, no implied mastery');

const sprout=M.create();
const q={id:'town'};
assert.equal(F.stage(sprout,q.id),0);
sprout.memory.town={step:0};
F.record(sprout,q,false,day(1),false);
assert.equal(F.stage(sprout,q.id),1);
F.record(sprout,q,true,day(1),false);
assert.equal(F.stage(sprout,q.id),2);
F.record(sprout,q,true,day(1),true);
assert.equal(F.stage(sprout,q.id),2);
F.record(sprout,q,true,day(2),true);
assert.equal(F.stage(sprout,q.id),3);
F.record(sprout,q,true,day(3),false);
assert.equal(F.stage(sprout,q.id),3);
F.record(sprout,q,true,day(4),true);
assert.equal(F.stage(sprout,q.id),4);
F.record(sprout,q,false,day(5),false);
assert.equal(F.stage(sprout,q.id),4);
assert.deepEqual(copy(F.planted(sprout,all)),[365,0,0,0,1]);
console.log('PASS seed to fruit, later application required, no loss after help');

const A=run('GardenAnswers');
let entries=0,decks=0;
for(const id of all.filter(A.supports)){
  decks++;
  for(let i=0;i<T[id].size;i++){
    const q={id,index:i,seed:12345};
    const t=G.task(id,i);
    assert.ok(A.enable(q,t),id+' '+t.answer);
    const pad=A.pad(q,t);
    const answer=t.answer.replace(pad.unit,'').trim().toLowerCase();
    for(const ch of answer)assert.ok(pad.symbols.includes(ch),id+' '+answer+' '+pad.symbols);
    assert.ok(A.matches(q,t,t.answer));
    assert.ok(!A.unfinished(q,t.answer),id+' '+t.answer);
    assert.ok(A.matches(q,t,answer));
    assert.ok(!A.matches(q,t,'?#'));
    assert.ok(!A.matches(q,t,''));
    assert.ok(!A.matches(q,t,'1/0'));
    assert.deepEqual(A.pad(copy(q),t),pad);
    entries++;
  }
}
assert.ok(decks>120);
for(const id of ['decimal','evenodd5','readingAdvanced0','position4','formula5'])assert.ok(!A.supports(id));
for(const raw of ['2/','2//6','/6','2/0','2.','2..8'])assert.ok(A.unfinished({input:'number'},raw),raw);
const num=(answer,value,id='fracMul')=>A.matches({input:'number',id},{answer},value);
assert.ok(num('2/4','１／２'));
assert.ok(num('2/4','０．５'));
assert.ok(num('2/20','2/20','equiv5'));
assert.ok(!num('2/20','1/10','equiv5'));
assert.ok(num('6 cm²','６'));
assert.ok(!num('6 cm²','6cm'));
assert.ok(!num('6 cm²','6cm³'));
assert.ok(!num('1','1e0'));
assert.ok(A.matches({input:'time'},{answer:'12じはん'},'12:30'));
assert.ok(!A.matches({input:'time'},{answer:'12じはん'},'12:15'));
console.log('PASS',entries,'constructible answers in',decks,'themes, units, fractions, kana and time');

function finish(b,n,respond){
  M.start(b,date(n));const c=b.current;
  let result;
  while(b.current){
    if(c.phase!=='ask'){M.next(b);continue}
    const t=M.question(b),q=c.q;
    respond?.(q,t,c);
    const value=q.input&&!q.help?t.answer:t.choices.indexOf(t.answer);
    assert.ok(M.answer(b,value,date(n)));
    result=M.conclude(b,date(n));
  }
  return result;
}
const failed=M.create({m:3,j:3,e:3});
let attempts=0;
while(failed.visits<160){
  const n=failed.visits;
  finish(failed,n,(q,t,c)=>{
    if(c.kind==='m'&&q.input){
      attempts++;
      assert.equal(M.answer(failed,'?',date(n)),false);
      assert.ok(q.tried&&q.help);
    }
  });
}
assert.ok(attempts>50);
assert.equal(failed.levels.m,3);
assert.ok(M.route.m[3].filter(id=>failed.records[id]).length>=12,'a few difficult skills must not block other fields');
assert.ok(!M.route.m[3].some(id=>A.supports(id)&&M.mastered(failed,id)));
assert.ok(failed.levels.j>3);
assert.ok(M.valid(copy(failed)));
const self=M.create({m:1});
assert.equal(finish(self,0).grown,'sum10');assert.equal(self.memory.sum10.skill.direct,1);
assert.equal(F.stage(self,'sum10'),3);
for(let i=0;i<24;i++)finish(self,0);
assert.equal(self.memory.sum10.skill.direct,1);
assert.ok(!M.mastered(self,'sum10'));
while(self.visits<30)finish(self,self.visits);
assert.ok(M.mastered(self,'sum10'));
const spell=M.create({e:6,mode:'five'});
spell.visits=1;spell.slot=1;spell.session='mes';
F.setStart(spell,'writing',6);
for(const id of F.within(F.fields.writing,6))if(id!=='enSpelling2')spell.records[id]={passed:true,points:1,samples:[]};
M.start(spell,date(1));M.next(spell);M.next(spell);
assert.ok(A.model(spell.current.q));
assert.ok(M.answer(spell,M.question(spell).answer,date(1)));
assert.equal(spell.current.independent,0);
assert.equal(F.stage(spell,'enSpelling2'),1);
assert.ok(!spell.memory.enSpelling2.skill.direct);
let unaided=0;
while(spell.visits<60)finish(spell,spell.visits,q=>{if(q.id==='enSpelling2'&&q.input&&!A.model(q))unaided++});
assert.ok(unaided>=2);
assert.ok(M.mastered(spell,'enSpelling2'));
console.log('PASS copying, skipping and failed direct input cannot grant mastery, direct answers on separate days can');

const R=run('GardenReview');
let probes=0;
for(const id of all){
  const pre=R.prior(M.create(),id);
  if(pre)assert.ok(pre!==id&&M.byId[pre]?.k===M.byId[id].k, id+' => '+pre);
  for(let i=0;i<T[id].size;i++){
    const t=G.task(id,i),q={id,index:i,seed:i,wrong:[]};
    R.notice(q,t,t.choices.find(x=>x!==t.answer));
    if(!q.probe)continue;
    const probe=R.probe(q,t);
    assert.ok(probe,id+' '+i);
    for(const s of probe.checks){
      assert.ok(s.choices.length>=2&&s.choices.includes(s.answer),id+' '+i);
      assert.doesNotMatch(JSON.stringify(s),/NaN|undefined|<svg|Infinity/,id+' '+i);
      if(s.pre)assert.equal(M.byId[s.pre]?.k,M.byId[id].k);
    }
    probes++;
  }
}
function checkBorrow(wrong,failAt,pre){
  const b=M.create({m:2});
  F.setStart(b,'minus',2);
  b.records.diff100={passed:true,samples:[],points:1};
  M.start(b,date(0));M.next(b);M.next(b);
  const q=b.current.q;
  assert.equal(q.id,'tens');q.index=2;q.input='number';
  const t=M.question(b);
  assert.ok(t.art.includes('52 − 18'));
  assert.equal(t.answer,'34');
  assert.ok(!M.answer(b,wrong,date(0)));
  assert.equal(q.probe.key,wrong==='46'?'flip':'takeTen');
  q.probe.open=true;
  assert.deepEqual(copy(R.probe(q,t).checks.map(s=>s.text)).sort(),['12 − 8 ＝ □','52 ＝ 40 ＋ □']);
  for(let i=0;i<2;i++){
    const s=R.probe(q,t);
    assert.ok(R.tryStep(q,t,s.choices.findIndex(o=>failAt===i?o!==s.answer:o===s.answer)));
    assert.ok(!R.tryStep(q,t,0));
    assert.ok(M.valid(copy(b)));
    assert.ok(R.next(q,t));
  }
  assert.ok(M.answer(b,t.choices.indexOf(t.answer),date(0)));
  assert.equal(R.prior(b,q.id),pre);
  assert.ok(!q.ok);
  M.next(b);
  assert.notEqual(b.current.q.index,q.index);
  assert.equal(b.current.q.id,q.id);
  if(pre){
    b.slot=0;b.current=null;b.reviews=0;
    F.setStart(b,'minus',2);M.start(b,date(1));
    assert.equal(b.current.bridge,pre);
    assert.equal(b.current.q.id,pre);
  }
}
checkBorrow('46',0,'borrow');checkBorrow('46',1,'tenPlace');
checkBorrow('44',0,'tenPlace');checkBorrow('46',-1,undefined);
console.log('PASS',probes,'short checks, different follow-up for reversed digits, forgotten borrowing and slips');

const E=run('GardenExam');
let stories=0;
for(const id of E.storyIds)for(let i=0;i<T[id].size;i++){
  const t=E.story(id,i);
  assert.ok(t.applied&&t.text&&t.art&&t.why&&t.choices.includes(t.answer));
  assert.doesNotMatch(JSON.stringify(t),/undefined|NaN|Infinity|<script/);
  stories++;
}
function exam(b,n,assist){
  M.start(b,date(n));
  const current=copy(b.current),levels=copy(b.levels),records=copy(b.records),lessons=b.lessons;
  assert.ok(E.build(b,date(n)));
  assert.ok(!E.build(b,date(n)));
  assert.ok(!H.place(b,'plus'));
  assert.ok(b.trip.deck[1].story||G.isNew(b.trip.deck[1].id,b.trip.deck[1].index));
  assert.ok(b.trip.deck[2].write);
  for(let i=0;i<5;i++){
    const x=b.trip,t=H.question(x);
    assert.ok(M.valid(copy(b)),JSON.stringify(b.trip));
    assert.deepEqual(copy(t),copy(H.question(copy(x))));
    if(i===1||i===4)assert.ok(t.applied);
    if(i===2)assert.ok(x.q.input&&!x.q.model);
    if(assist)x.q.help=true;
    assert.ok(H.answer(b,x.q.input&&!x.q.help?t.answer:t.choices.indexOf(t.answer)));
    assert.ok(!H.answer(b,0));
    assert.equal(x.q.ok,!assist);
    assert.ok(M.valid(copy(b)));
    assert.ok(H.next(b,date(n)));
    assert.ok(!H.next(b,date(n)));
  }
  assert.ok(M.valid(copy(b)));
  assert.equal(b.trip.phase,'result');
  assert.equal(b.exam.at,n);
  assert.equal(b.exam.log.filter(q=>q.ok).length,assist?0:5);
  assert.ok(!H.close(b,true));assert.ok(H.close(b));
  assert.ok(!E.ready(b));
  assert.ok(!E.build(b,date(n)));
  assert.deepEqual(copy(b.current),current);
  assert.deepEqual(copy(b.levels),levels);
  assert.deepEqual(copy(b.records),records);
  assert.equal(b.lessons,lessons);
  assert.equal(b.visits,n);
}
for(let g=0;g<=6;g++){
  const b=M.create({m:g,j:g,e:g,s:g,g});
  while(b.visits<15){
    assert.ok(!E.ready(b));
    finish(b,b.visits);
    if(b.visits&&b.visits%5===0&&!b.slot)exam(b,b.visits,b.visits===10);
  }
}
console.log('PASS',stories,'story variants, five-question exams on each fifth visit in all bands, no duplicate result or lesson changes');
