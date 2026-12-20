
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
