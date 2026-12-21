// Run with node test-path.cjs. No browser, real profiles or network required.
const assert=require('node:assert/strict');
// Load the same local banks, in the same order as the child screen.
const [M,T]=new Function('require',require('node:fs').readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+
  '\nreturn [run("LearningPath"), run("PathTopics")]')(require);
// Pin randomness for the reference pace. The browser test also runs with fresh randomness.
let seed=11;
Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const copy=x=>JSON.parse(JSON.stringify(x));
let total=0;
const ids=new Set(Object.keys(M.byId));
assert.deepEqual(new Set(Object.keys(T)),ids);
for(const id of ids){
  const bank=T[id],unique=new Set();
  assert.ok(bank.size>=6&&bank.guide.lead&&bank.guide.why&&bank.guide.art&&bank.guide.after,id);
  for(let i=0;i<bank.size;i++){
    const t=bank.make(i),options=t.choices;
    assert.ok(t.text&&t.art&&t.hint,id);
    assert.doesNotMatch(JSON.stringify(t),/undefined|NaN|Infinity|<script|onclick=/);
    assert.ok(options.length>=2&&options.includes(t.answer)&&options.every(Boolean),id);
    assert.equal(new Set(options).size,options.length);
    unique.add(JSON.stringify([t.text,t.art,[...options].sort()]));
    const num=Number.parseInt(t.answer);
    const a=t.art.replace(/<[^>]+>/g,'').trim();
    if(id==='more'){
      const apples=a.match(/🍎/gu).length,lemons=a.match(/🍋/gu).length;
      assert.equal(t.answer,apples===lemons?'おなじ':apples>lemons?'🍎':'🍋');
    }
    if(id==='count')assert.equal(num,Array.from(a).length);
    if(id==='order')assert.equal(num,Number(a.match(/\d+/)[0])+2);
    if(id==='join'||id==='groups')assert.equal(num,(t.art.match(/<i /g)||[]).length);
    if(id==='take')assert.equal(num,t.art.match(/<i /g).length-parseInt(t.text));
    if(id==='fill10'||id==='fill5')assert.equal(num,t.art.includes('mb-dots')?
      (t.art.match(/class="empty"/g)||[]).length:Number(id.slice(4))-parseInt(a));
    if(id==='water'){const [liters,dl]=a.match(/\d+/g).map(Number);assert.equal(num,liters*10+dl)}
    if(id==='length'){const [start,end]=t.art.match(/(\d+)から (\d+)まで/).slice(1);assert.equal(num,end-start)}
    if(id==='temperature'){
      const pairs=[...t.art.matchAll(/(\d+)時　(\d+)℃/g)];
      assert.equal(num,+pairs.sort((a,b)=>b[2]-a[2])[0][1]);
    }
    if(['carry','borrow','tens','table','divide'].includes(id)){
      const [x,op,y]=a.split(' ');
      assert.equal(num,({'＋':+x + +y,'−':x-y,'×':x*y,'÷':x/y})[op]);
      if(id==='carry')assert.ok(+y<=9&&num>10);
    }
    if(id==='fraction'){const [x,y,z,w]=a.match(/\d+/g).map(Number);assert.equal(y,w);assert.equal(t.answer,(x+z)+'/'+y)}
    if(id==='area')assert.equal(num,t.art.match(/<rect/g).length);
    if(id==='line'){const points=[...t.art.matchAll(/cy="(\d+)"/g)].map(x=>Number(x[1])),j=Number(t.text.match(/(\d+)日/)[1])-1;assert.equal(num,(points[j]-points[j+1])/9)}
    if(id==='angle')assert.equal(num,15*Number(t.art.match(/に(\d+)目盛り/)[1]));
    if(id==='remainder'){
      const [x,y]=t.text.match(/\d+/g).map(Number);
      assert.ok(!a.includes('÷'));assert.equal(num,t.text.includes('最低')?Math.ceil(x/y):Math.floor(x/y));
      assert.equal(t.hintArt.match(/<i>/g).length,x);assert.equal(t.hintArt.match(/class="mb-group"/g).length,Math.floor(x/y));
      assert.equal(t.solution,x+' ÷ '+y+' ＝ '+Math.floor(x/y)+' あまり '+x%y);
    }
    if(t.touch)assert.equal(a,t.touch.map(([s,n])=>s.repeat(n)).join(''));
    if(id==='decimal')assert.equal(+t.answer,Math.max(...options.map(Number)));
    if(id==='ops'){const [x,y,z]=a.match(/\d+/g).map(Number);assert.equal(+t.answer,a.startsWith('(')?(x+y)*z:x+y*z)}
    if(id==='dictionary')assert.equal(t.answer,[...options].sort()[0]);
    const ns=(a.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
    const [x,y,z,w]=ns;
    if(['sum10','sum100','sum1000'].includes(id))assert.equal(num,x+y);
    if(['diff10','diff100','diff1000'].includes(id))assert.equal(num,x-y);
    if(id==='mul2')assert.equal(num,x*y);
    if(id==='rem')assert.equal(num,x%y);
    if(id==='round')assert.equal(num,Math.round(x/100)*100);
    if(id==='volume')assert.equal(num,x*y*z);
    if(id==='ratio')assert.equal(x*num,y*z);
    if(id==='share')assert.equal(num*(x+y),z*x);
    if(id==='mean')assert.equal(num*3,x+y+z);
    if(id==='median')assert.equal(num,ns.sort((x,y)=>x-y)[2]);
    if(id==='discount')assert.equal(num*100,x*(100-y));
    if(id==='percent')assert.equal(num*x,100*y);
    if(id==='circle')assert.ok(Math.abs(parseFloat(t.answer)-3.14*(a.includes('半径')?x:x/2)**2)<1e-7);
    if(id==='fracMul'||id==='fracDiv'||id==='unlike'){
      const [top,bottom=1]=t.answer.split('/').map(Number);
      if(id==='fracMul')assert.equal(top*y*w,bottom*x*z);
      if(id==='fracDiv')assert.equal(top*y*z,bottom*x*w);
      if(id==='unlike')assert.equal(top*y*w,bottom*(x*w+y*z));
    }
    if(id==='jpFirst'&&a.includes('えを みてね。'))assert.ok(t.art.includes('<svg')&&t.art.includes('つくえの '+t.answer));
    total++;
  }
  assert.equal(unique.size,bank.size,id);
}
console.log('PASS',ids.size,'themes,',total,'distinct within-bank prompts with choices, arithmetic and diagrams');
// Independently derived from the 2017 MEXT Kanji grade table (each
// grade sorted by Unicode and hashed as UTF-8). Check the *prompts*, never
// explanations, answers or the underlying table, for actual grade coverage.
const fingerprints=[
  "96607bc038db97fb88b350d5be6f867385bb8b68a4532ecfc93683a862afb7bf",
  "86028261162a9a067bd232ad240f38b5025057c7e5924ad8fb52777bd471183f",
  "436082f9596126c8681c1934727ea59f1968b85a12e38200566d987178b9984a",
  "2ac5808d8c89465c843f5a0c06c6644d7a942d5a63d4240606318a1cd3a55d4e",
  "143c95e0dbf0aec1c44205f047649ddcf82e49e214a1c559fe0c7ba49242325b",
  "7b3d7ae2342f74f5d39fdb756b867d52c0db8967f4c637877ebebf735cd43573"
];
const seenChars=new Set();
for(let g=1;g<=6;g++){
  const fresh=new Set();
  for(const id of M.route.j[g].filter(id=>id.startsWith('kanjiSet'))){
    for(let i=0;i<T[id].size;i++){
      const t=T[id].make(i),word=t.art.match(/「([^」]+)」/u)[1];
      assert.match(t.answer,/^[ぁ-ん]+$/u);
      const chars=word.match(/\p{Script=Han}/gu);
      assert.ok(chars.some(ch=>!seenChars.has(ch)),word);
      for(const ch of chars)if(!seenChars.has(ch))fresh.add(ch);
    }
  }
  const hash=require('node:crypto').createHash('sha256').update([...fresh].sort().join('')).digest('hex');
  assert.equal(hash,fingerprints[g-1],'grade '+g);
  fresh.forEach(ch=>seenChars.add(ch));
}
assert.equal(seenChars.size,1026);
console.log('PASS all 1026 assigned kanji in reading prompts at their respective grades');
const date=d=>new Date(Date.UTC(2026,11,18+d)).toISOString().slice(0,10);

const clean=(b,d)=>{const q=M.question(b);assert.ok(M.answer(b,b.current.q.input&&!b.current.q.help?q.answer:q.choices.indexOf(q.answer),date(d)));return M.conclude(b,date(d))};
function quiz(b,d){
  M.start(b,date(d));
  while(b.current.phase!=='ask')M.next(b);
}
for(const wide of [true,false]){
  const plan=Array.from({length:20},(_,i)=>M.schedule(i,wide));
  assert.equal(plan.length,20);
  for(const n of [2,3])assert.equal(plan.filter(s=>s.length===n).length,10);
  const counts=Object.fromEntries(Object.keys(M.labels).map(k=>[k,[...plan.join('')].filter(ch=>ch===k).length]));
  assert.deepEqual(counts,wide?{m:16,j:16,e:8,s:5,g:5}:{m:20,j:20,e:10,s:0,g:0});
  for(const level of [0,1,2,3,4,5,6])for(const helped of [false,true]){
    let b=M.create({mode:wide?'five':'three',m:level,j:level,e:level,s:level,g:level}),visits=0,lessons=0,steps=0,reviewCount=0;
    while(lessons<50){
      const d=visits;
      const p=M.progress(b);
      assert.equal(p.visit,visits);
      M.start(b,date(d));
      while(b.current){
        assert.ok(M.valid(b),'invalid state at '+lessons);
        const c=b.current;
        assert.ok(++steps<1300);
        if(c.phase!=='ask'){M.next(b);continue}
        const t=M.question(b);
        if(helped){
          if(c.q.input)assert.equal(M.answer(b,"?",date(d)),false);
          const wrong=t.choices.findIndex(x=>x!==t.answer);
          assert.equal(M.answer(b,wrong,date(d)),false);
          assert.equal(M.answer(b,wrong,date(d)),false);
          assert.equal(c.q.wrong.length,1);
        }
        b=copy(b); M.start(b,date(d+1));assert.deepEqual(copy(M.question(b)),copy(t));
        const result=clean(b,d);
        assert.equal(M.answer(b,0,date(d)),false);
        if(result){
          lessons++;reviewCount+=c.n-c.asked;
          if(result.end){assert.ok(reviewCount<=2);reviewCount=0;visits++}
          assert.equal(M.conclude(b,date(d)),null);
          assert.equal(result.milestone,lessons===50);
          assert.equal(b.recent.at(-1).independent,helped?0:b.recent.at(-1).n);
          assert.equal(c.asked+1,helped?c.max:c.min);
        }
      }
    }
    assert.equal(visits,20);assert.equal(b.lessons,50);
    assert.equal(M.progress(b).visit,20);
    assert.ok(M.valid(copy(b)));
    const r=M.report(b,date(19));assert.equal(r.days,7);assert.ok(r.checks>0);
    assert.equal(r.passed,helped?0:r.checks);
    assert.equal(M.report(b,date(30)).days,0);
    const subjects=wide?M.kinds:M.kinds.slice(0,3);
    if(helped)assert.ok(subjects.every(k=>M.progressShare(b,k)===0));
    const again=copy(b);
    M.start(again,date(20));assert.ok(again.current);
    assert.equal(M.progress(again).visit,20);
    assert.deepEqual(again.memory,copy(b.memory));
    assert.equal(again.current.kind,'m');
  }
}
console.log('PASS 3 and 5 subjects / all grades, 20 visits, 50 lessons, reload, help and independent answers, uninterrupted 21st visit');


function finishOne(b,d,mode='clean'){
  M.start(b,date(d));
  const c=b.current;
  let result;
  while(b.current){
    if(c.phase!=='ask'){M.next(b);continue}
    const binary=M.question(b).choices.length===2,coach=!binary||(b.records[c.id]?.days||0)%2===0;
    if(mode==='help'||(mode==='oneHint'||mode==='steady'&&coach)&&!c.q.review&&c.asked===1)c.q.help=true;
    result=clean(b,d);
  }
  return result;
}
function runUntil(b,visits,mode='clean'){
  while(b.visits<visits){
    const d=b.visits+2*Math.floor(b.visits/5);
    const r=finishOne(b,d,typeof mode==='function'?mode(M.outline(b,date(d)).kind):mode);
    assert.equal(r.milestone,r.end&&b.visits%20===0);
  }
}
const prefs={mode:'three',m:1,j:0,e:0};
const b=M.create(prefs);quiz(b,0);
assert.equal(b.current.id,'sum10');
const first=b.current.q.index;
clean(b,0);M.next(b);assert.notEqual(b.current.q.index,first);
clean(b,0);assert.equal(b.memory.sum10.step,0);
assert.equal(b.memory.sum10.due,M.day(date(1)));
for(const [step,d] of [1,3,7,30,90].entries()){
  const restored=M.create(prefs);
  restored.memory=copy(b.memory);restored.records.sum10={lastDay:0,points:1,samples:[]};
  quiz(restored,d);
  assert.ok(restored.current.q.review);
  clean(restored,d);assert.equal(restored.memory.sum10.step,step+1);
  b.memory=restored.memory;
}
const rapid=M.create(prefs);quiz(rapid,0);
const q=M.question(rapid);M.answer(rapid,q.choices.indexOf(q.answer),date(0),false);
assert.equal(rapid.current.independent,0);assert.equal(rapid.memory.sum10.needsHelp,true);
assert.ok(!M.valid({...rapid,current:{...rapid.current,q:{id:'__proto__'}}}));
const later=M.create(prefs);later.memory=copy(rapid.memory);later.records.sum10={lastDay:0,points:0,samples:[]};
quiz(later,61);clean(later,61);
assert.equal(later.memory.sum10.step,1);assert.equal(later.memory.sum10.due,M.day(date(63)));
assert.deepEqual(copy(M.defaults({})),{m:0,j:0,e:0,s:3,g:3});
const p={practice:{rangePreset:'elementary-4',settings:{kanji:true,carry:true}}};
assert.deepEqual(copy(M.defaults(p)),{m:4,j:4,e:4,s:4,g:4});
p.practice.settings.kanji=false;assert.equal(M.defaults(p).j,0);
console.log('PASS local dates across month/year, 1/3/7/30/90-day scheduling, late return, rapid answers, safe defaults');

const switching=M.create(prefs);
quiz(switching,1);
const old=copy(switching.current),levels={m:3,j:0,e:1};
M.configure(switching,levels,'five');
assert.deepEqual(copy(switching.current),old);
assert.equal(M.wide(switching),true);
finishOne(switching,1);assert.equal(M.outline(switching,date(1)).id,'word');
finishOne(switching,1);assert.equal(M.outline(switching,date(1)).id,'sum1000');
quiz(switching,1);assert.equal(switching.session,'mes');
M.configure(switching,levels,'three');assert.equal(M.progress(switching).subjects,'mes');
while(switching.lessons<50)finishOne(switching,1);
assert.ok(M.valid(switching));assert.equal(M.progress(switching).visit,20);
assert.ok(Object.values(switching.memory).every(v=>v.step===0));
assert.ok(Object.values(switching.records).every(r=>r.days===1&&!r.passed));
assert.equal(M.wide(switching),false);
console.log('PASS changing levels mid-lesson, route lock and unlimited same-day practice without promotion');

const legacyLesson=M.create();quiz(legacyLesson,0);
M.countTap(legacyLesson,0,0);
const c=copy(legacyLesson.current);delete c.attempts;
const v1={v:1,done:[],wide:false,round:2,memory:{},week:[],current:c,levels:{m:0,j:0,e:0}};
const prior=copy(v1),v2=M.migrate({monthBook:v1,practice:{skills:{addition:{stages:[null,null,{mastered:true}]}}}});
assert.ok(M.valid(v2));assert.deepEqual(copy(v2.current.q),c.q);assert.equal(v2.visits,20);
assert.equal(v2.records.sum10.prior,true);assert.equal(M.mastered(v2,'sum10'),false);
finishOne(v2,1);assert.equal(M.progress(v2).slot,1);assert.equal(v2.lessons,51);assert.deepEqual(v1,prior);
assert.equal(M.migrate({monthBook:v1,learningPath:v2}),v2);
const done=Array.from({length:20},(_,i)=>[...M.schedule(i,true)].map(kind=>({kind,id:M.route[kind][3][0]}))).flat();
for(let i=0;i<=done.length;i++){
  const b=M.migrate({monthBook:{...v1,round:1,levels:{m:2,j:1,e:0},wide:true,current:null,done:done.slice(0,i)}});
  assert.ok(M.valid(b));assert.equal(b.lessons,i);
  assert.equal(M.outline(b,date(0)).kind,done[i]?.kind||'m');
  if(i===50)assert.equal(b.visits,20);
}
const damaged={...v1,done:[{kind:'g',id:'town'},{kind:'j',id:'word'}],memory:{gone:{},join:{recent:[]}}};
const recovered=M.migrate({monthBook:damaged});
assert.ok(M.valid(recovered)&&recovered.recovered);assert.equal(recovered.records.word.prior,true);
assert.equal(recovered.visits,21);assert.ok(!recovered.records.town);
assert.deepEqual(copy(recovered.memory),{});assert.equal(damaged.done[0].id,'town');
assert.equal(M.migrate({monthBook:{v:3}}),null);
const midnight=M.create();quiz(midnight,0);clean(midnight,0);finishOne(midnight,1);
assert.equal(midnight.records.count.days,1);
assert.equal(midnight.records.count.samples.length,3);
assert.ok(midnight.records.count.samples.every(x=>x.day===M.day(date(1))));
assert.ok(!midnight.records.count.passed);
console.log('PASS legacy touch and course migration, all 51 save boundaries, prior skills require confirmation');

const independent=M.create();
runUntil(independent,75,k=>k==='m'?'clean':'help');
assert.ok(independent.levels.m>=2);assert.equal(independent.levels.j,0);assert.equal(independent.levels.e,0);
assert.ok(M.report(independent,date(103)).weak);
const slow=M.create({m:1});runUntil(slow,6,'help');M.start(slow,date(9));
assert.equal(slow.current.support,true);assert.ok(slow.current.bridge);
const restore=M.create({m:1});
for(const id of M.scope(restore,'m'))restore.records[id]={passed:true,samples:[],points:1};
finishOne(restore,0);assert.equal(restore.levels.m,1);
finishOne(restore,0);finishOne(restore,0);assert.equal(restore.levels.m,1);
finishOne(restore,1);finishOne(restore,1);finishOne(restore,1);assert.equal(restore.levels.m,2);
const pause=M.create();
for(const id of M.scope(pause,'m').slice(0,3))pause.records[id]={misses:4,lastDay:M.day(date(0)),points:0,samples:[]};
assert.equal(M.outline(pause,date(1)).id,'fill5');
assert.equal(M.outline(pause,date(4)).id,'count');
const binaryCheck=M.create({m:3,j:3,mode:'five'});
for(const id of M.scope(binaryCheck,'s').filter(id=>id!=='insect'))binaryCheck.records[id]={passed:true,samples:[],points:1};
binaryCheck.records.insect={points:M.target(binaryCheck,'insect'),samples:[]};
for(let i=1;i<=3;i++){
  binaryCheck.visits=1;binaryCheck.slot=2;binaryCheck.session='mes';
  finishOne(binaryCheck,i,i<3?'oneHint':'clean');
  if(i===2)assert.ok(!binaryCheck.records.insect.passed,'6 of 8 cannot pass a binary task');
  if(i===3)assert.ok(binaryCheck.records.insect.passed,'7 of 8 with spaced practice can pass');
}
const spelling=M.create({e:6,mode:'five'});
spelling.visits=1;spelling.session='mes';spelling.slot=1;
for(const id of M.scope(spelling,'e').slice(0,-1))spelling.records[id]={passed:true,samples:[],points:1};
spelling.records.enSpelling2={points:1,samples:[],days:1};
quiz(spelling,2);
const text=M.question(spelling).answer.toUpperCase().replace(/[A-Z]/g,c=>String.fromCharCode(c.charCodeAt(0)+65248));
assert.ok(M.answer(spelling,' '+text+' ',date(2)));
console.log('PASS subject independence, targeted help, parent review, binary assessment and full-width input');

for(let g=0;g<=6;g++){
  const b=M.create({m:g,j:g,e:g,s:g,g});
  const on=M.wide(b)?M.kinds:M.kinds.slice(0,3);
  runUntil(b,20,'steady');
  for(const k of on)assert.ok(Math.abs(M.progressShare(b,k)-1/12)<.001,k+g);
  runUntil(b,240,'steady');assert.ok(M.valid(b));
  // Four distinct, unaided answers can occasionally require a later visit.
  for(const k of on)if(g===6||b.levels[k]===g)assert.ok(M.progressShare(b,k)>.94);
  runUntil(b,250,'steady');
  for(const k of on)assert.ok(g===6?M.finished(b,k):b.levels[k]===g+1,k+g);
}
console.log('PASS reference workload: second item coached (every other binary lesson), 20 sessions = 1/12, about 240 = one level');
const graduate=M.create();runUntil(graduate,1100);
assert.ok(M.valid(copy(graduate)));assert.ok(M.kinds.every(k=>M.finished(graduate,k)));
assert.ok([...ids].every(id=>M.mastered(graduate,id)));
for(const id of ids)if(/^(?:kanjiSet|wordEN_|alphabet|atlas4_)/.test(id))assert.ok(graduate.memory[id].cursor>=T[id].size);
assert.ok(M.outline(graduate,date(1541)).mixed);assert.equal(graduate.recent.length,60);
const assisted=M.create();runUntil(assisted,240,'help');
assert.ok(!Object.values(assisted.records).some(r=>r.passed));
console.log('PASS all themes reachable from the beginning, grade 6 stays in review, assisted practice cannot pass');
const kid=M.create({m:0,j:0,e:0});
M.start(kid,date(0));
assert.equal(M.countTap(kid,0,2),1);
assert.equal(M.countTap(kid,0,2),0);
assert.equal(M.countTap(kid,1,0),0);
assert.equal(M.countTap(kid,0,3),0);
assert.equal(M.countTap(kid,0,0),2);
assert.deepEqual(copy(M.marks(copy(kid).current,0,3)),[2,0]);
assert.deepEqual(copy(M.marks({marks:[[0,2,2,5,-1,'1']]},0,3)),[0,2]);
M.next(kid);assert.equal(M.countTap(kid,0,1),0);
M.next(kid);assert.deepEqual(copy(M.marks(kid.current.q,0,5)),[]);
assert.equal(M.countTap(kid,0,0),1);
assert.equal(M.countTap(copy(kid),0,0),0);
assert.equal(kid.current.n,0);
clean(kid,0);
assert.equal(kid.current.independent,1);
M.next(kid);assert.deepEqual(copy(M.marks(kid.current.q,0,5)),[]);
assert.equal(kid.current.max-kid.current.min,1);
console.log('PASS touch-to-count, distinct objects, reload, no accidental answers, one extra try');
