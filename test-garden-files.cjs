// Validate current and legacy exports offline. No device records are used.
const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [M,F,H]=run('[LearningPath,GardenFiles,GardenTrail]');
const actual=()=>run('JSON.stringify(data)');
const before=actual();
const value=F.parse(before);
assert.equal(actual(),before);
assert.equal(value.profiles.length,2);
assert.equal(value.profiles[0].game.coins,100);
const legacy={version:1,current:0,sound:true,noListening:true,profiles:[{name:'こども',flowers:7,stats:{13:{total:5,ok:3,streak:1,mastered:false}}}]};
const upgraded=F.parse(JSON.stringify(legacy));
assert.equal(upgraded.profiles[0].stats[18].total,5);
assert.equal(upgraded.sound,false);
assert.equal(F.combine(upgraded,'add',0).profiles.length,3);
assert.equal(F.combine(upgraded,'one',0).profiles[1].name,value.profiles[1].name);
assert.throws(()=>F.combine(upgraded,'add',99));
const b=M.create({m:3,j:2,e:1});
M.start(b,'2026-12-20');H.place(b,'plus');
value.profiles[0].learningPath=b;
value.profiles[0].name='<img src=x>';
value.profiles[1].name='&他の子';
const old=JSON.stringify(value);
assert.doesNotMatch(F.summary(F.parse(old)),/<img src=|&他の子/);
assert.match(F.summary(value),/&lt;img src=x&gt;/);
for(const damage of [
  d=>d.version=2,d=>d.profiles=[],d=>d.profiles[0].stats[1111111]={},d=>d.profiles[0].flowers=-1,
  d=>d.profiles[0].learningPath.trip.q.index=100000,d=>d.profiles[0].learningPath.trip.key='__proto__',
  d=>d.profiles[0].learningPath.trip.grade=999,d=>d.profiles[0].learningPath.starts={plus:9},
  d=>d.profiles[0].learningPath.exam={log:[{}]},d=>d.profiles[0].learningPath.recent=[null],
  d=>d.profiles[0].learningPath.current.kind='g',d=>d.profiles[0].practice='x',d=>d.profiles[1].name='x'.repeat(21)
]){
  const d=JSON.parse(old);damage(d);assert.throws(()=>F.parse(JSON.stringify(d)),String(damage));
}
assert.equal(actual(),before);
assert.throws(()=>F.parse('{"__proto__":{"version":1}}'));
const large=JSON.parse(old);large.profiles[1].records='こ'.repeat(360000);
const saved=JSON.stringify(large);
assert.ok(Buffer.byteLength(saved)>1000000);
(async()=>{
  const v=await F.fromFile({size:Buffer.byteLength(saved),text:async()=>saved});
  assert.equal(v.profiles[1].records.length,360000);
  assert.equal(actual(),before);
  await assert.rejects(F.fromFile({size:8*1024*1024+1,text:async()=>saved}));
  console.log('PASS file validation, read-only and escaped preview, profile boundaries, legacy migration and large backup');
})().catch(e=>{console.error(e);process.exitCode=1});

