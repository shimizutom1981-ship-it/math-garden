const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [A,M,T,G,H]=run('[GardenAnswers,LearningPath,PathTopics,GardenTutor,GardenTrail]');
const copy=x=>JSON.parse(JSON.stringify(x)),date='2027-01-01';
const q={input:'time',id:'clock'};
for(const value of ['3じ 5ふん','３じ　５ふん','3:05','０３：５','3時5分','3じ5ぷん']){
  assert.ok(A.matches(q,{answer:'3じ5ふん'},value),value);
  assert.ok(!A.unfinished(q,value),value);
}
for(const value of ['3:','3時分','3じふん','3じ5','3:60','13:05','0:05','3::5','3:5分','3じはんふん','3じ5ふんふん','3:0 5','3','',':05','3:005']){
  assert.ok(A.unfinished(q,value),value);
  assert.ok(!A.matches(q,{answer:'3じ'},value),value);
}
assert.ok(!A.unfinished(q,'3じ6ふん'));
assert.ok(!A.matches(q,{answer:'3じ5ふん'},'3じ6ふん'));
for(const [a,b] of [['3じ','3時'],['3じ','3:00'],['3じはん','３時 半'],['3じはん','3:30']])assert.ok(A.matches(q,{answer:a},b));
function make(id,index){
  const b=M.create({m:M.byId[id].g});
  b.current={id,kind:'m',phase:'ask',q:{id,index,input:'time',help:false,wrong:[],seed:1,draft:'3:'},attempts:[],n:0,asked:0,streak:0,independent:0,tutor:1,checks:0,passed:0};
  return b;
}
let count=0;
for(const id of ['hour','clock'])for(let i=0;i<T[id].size;i++){
  const b=make(id,i),t=M.question(b),parts=A.timeParts(t.answer);
  const before=copy(b),invalid=[parts.hour+':',parts.hour+'時分',parts.hour+'じ'+parts.minute+'ふんふん'];
  for(const raw of invalid){assert.equal(M.answer(b,raw,date),false);assert.deepEqual(copy(b),before)}
  const full=String(parts.hour).replace(/\d/g,c=>String.fromCharCode(c.charCodeAt(0)+65248))+'じ　'+parts.minute+'ふん';
  assert.ok(M.answer(b,full,date));assert.equal(b.current.independent,1);assert.ok(b.week.at(-1).ok);
  for(const type of ['placing','exam']){
    const trip=make(id,i);trip.trip={type,phase:'ask',q:copy(before.current.q),log:[]};
    const snapshot=copy(trip);
    for(const raw of invalid){assert.equal(H.answer(trip,raw),false);assert.deepEqual(copy(trip),snapshot)}
    assert.ok(H.answer(trip,full));assert.ok(trip.trip.q.ok);assert.equal(trip.trip.phase,'answer');
  }
  count++;
}
const wrong=make('clock',14);
assert.equal(M.question(wrong).answer,'3じ15ふん');
assert.equal(M.answer(wrong,'3じ16ふん',date),false);
assert.ok(wrong.current.q.help&&wrong.current.q.tried);
console.log('PASS',count,'clock cards, equivalents, malformed input, preserved state, independent answers and wrong-answer guidance in all entry paths');
