// Run with node test-month.cjs. No browser, real profiles or network required.
const assert=require('node:assert/strict');
const M=require('./dist/month-plan.js'),T=require('./dist/month-topics.js');
const copy=x=>JSON.parse(JSON.stringify(x));
let total=0;
const ids=new Set(Object.values(M.stages).flat().join(' ').split(' '));
assert.deepEqual(new Set(Object.keys(T)),ids);
for(const id of ids){
  const bank=T[id],unique=new Set();
  assert.ok(bank.size>=8&&bank.guide.lead&&bank.guide.why&&bank.guide.art&&bank.guide.after,id);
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
    total++;
  }
  assert.equal(unique.size,bank.size,id);
}
console.log('PASS',ids.size,'themes,',total,'distinct within-bank prompts with choices, arithmetic and diagrams');
const date=d=>new Date(Date.UTC(2026,11,18+d)).toISOString().slice(0,10);
const clean=(b,d)=>{const q=M.question(b);assert.ok(M.answer(b,q.choices.indexOf(q.answer),date(d)));return M.conclude(b,date(d))};
function quiz(b,d){
  M.start(b,date(d));
  while(b.current.phase!=='ask')M.next(b);
}
for(const wide of [true,false]){
  const plan=M.schedule(wide);
  assert.equal(plan.length,20);
  for(const n of [2,3])assert.equal(plan.filter(s=>s.length===n).length,10);
  const counts=Object.fromEntries(Object.keys(M.labels).map(k=>[k,[...plan.join('')].filter(ch=>ch===k).length]));
  assert.deepEqual(counts,wide?{m:16,j:16,e:8,s:5,g:5}:{m:20,j:20,e:10,s:0,g:0});
  for(const level of [0,1,2])for(const helped of [false,true]){
    let b=M.create({wide,m:level,j:level,e:level}),visits=0,lessons=0,steps=0;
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
          const wrong=t.choices.findIndex(x=>x!==t.answer);
          assert.equal(M.answer(b,wrong,date(d)),false);
          assert.equal(M.answer(b,wrong,date(d)),false);
          assert.equal(c.q.wrong.length,1);
        }
        b=copy(b); M.start(b,date(d+1));assert.deepEqual(M.question(b),t);
        const result=clean(b,d);
        assert.equal(M.answer(b,0,date(d)),false);
        if(result){
          lessons++;if(result.end)visits++;
          assert.equal(M.conclude(b,date(d)),null);
          assert.equal(result.complete,lessons===50);
          assert.equal(b.done.at(-1).independent,helped?0:b.done.at(-1).n);
          assert.equal(b.done.at(-1).again,helped);
          assert.equal(c.asked+1,helped?c.max:c.min);
        }
      }
    }
    assert.equal(visits,20);assert.equal(b.done.length,50);
    assert.equal(M.progress(b).complete,true);
    assert.equal(M.outline(b),null);M.start(b,date(30));assert.equal(b.current,null);
    assert.equal(Object.keys(b.memory).length,wide?30:20);
    assert.ok(M.valid(copy(b)));
    const r=M.report(b,date(19));assert.equal(r.days,7);assert.ok(r.checks>0);
    assert.equal(r.passed,helped?0:r.checks);assert.equal(r.steady>0,!helped);
    assert.equal(M.report(b,date(30)).days,0);
    const newBook=M.create({...b.levels,wide},b);assert.equal(newBook.done.length,0);assert.equal(newBook.round,2);assert.deepEqual(newBook.memory,b.memory);
    console.log('PASS',wide?5:3,'subjects / band',level,helped?'assisted':'clean',b.done.reduce((s,d)=>s+d.n,0),'answers, 20 visits / 50 lessons, reload and delayed checks');
  }
}
const prefs={wide:false,m:1,j:0,e:0};
const b=M.create(prefs);quiz(b,0);
assert.equal(b.current.id,'carry');
const first=b.current.q.index;
clean(b,0);M.next(b);assert.notEqual(b.current.q.index,first);
clean(b,0);assert.equal(b.memory.carry.step,0);
assert.equal(b.memory.carry.due,M.day(date(1)));
for(const [step,d] of [1,3,7,30,90].entries()){
  const restored=M.create(prefs,copy(b));quiz(restored,d);
  assert.ok(restored.current.q.review);
  clean(restored,d);assert.equal(restored.memory.carry.step,step+1);
  b.memory=restored.memory;
}
const rapid=M.create(prefs);quiz(rapid,0);
const q=M.question(rapid);M.answer(rapid,q.choices.indexOf(q.answer),date(0),false);
assert.equal(rapid.current.independent,0);assert.equal(rapid.memory.carry.needsHelp,true);
assert.ok(!M.valid({...rapid,current:{...rapid.current,q:{id:'__proto__'}}}));
const later=M.create(prefs,rapid);quiz(later,61);clean(later,61);
assert.equal(later.memory.carry.step,1);assert.equal(later.memory.carry.due,M.day(date(63)));
assert.deepEqual(M.defaults({}),{m:0,j:0,e:0,wide:false});
const p={practice:{rangePreset:'elementary-4',settings:{kanji:true,carry:true}}};
assert.deepEqual(M.defaults(p),{m:2,j:2,e:2,wide:true});
p.practice.settings.kanji=false;assert.equal(M.defaults(p).j,0);
console.log('PASS local dates across month/year, 1/3/7/30/90-day scheduling, late return, rapid answers, safe defaults');

function finishOne(book){
  M.start(book,date(1));
  while(book.current){
    if(book.current.phase==='ask')clean(book,1);
    else M.next(book);
  }
}
const switching=M.create(prefs);
quiz(switching,1);
const old=copy(switching.current),levels={m:2,j:0,e:1};
M.configure(switching,levels,true);
assert.deepEqual(switching.current,old);
assert.equal(switching.wide,true);
finishOne(switching);
assert.equal(M.outline(switching).id,'word');
finishOne(switching);
assert.equal(M.outline(switching).id,'remainder');
finishOne(switching);
assert.equal(M.canChangeSubjects(switching),true);
quiz(switching,1);
assert.equal(M.canChangeSubjects(switching),false);
M.configure(switching,levels,false);
assert.equal(switching.wide,true);
while(switching.done.length<50)finishOne(switching);
assert.ok(M.valid(switching));
assert.equal(M.progress(switching).visit,20);
assert.ok(Object.values(switching.memory).every(v=>v.step===0));
assert.equal(M.configure(switching,levels,false).wide,false);
console.log("PASS changing levels mid-lesson, route lock, same-day run and replay");

const kid=M.create({m:0,j:0,e:0,wide:false});
M.start(kid,date(0));
assert.equal(M.countTap(kid,0,2),1);
assert.equal(M.countTap(kid,0,2),0);
assert.equal(M.countTap(kid,1,0),0);
assert.equal(M.countTap(kid,0,3),0);
assert.equal(M.countTap(kid,0,0),2);
assert.deepEqual(M.marks(copy(kid).current,0,3),[2,0]);
assert.deepEqual(M.marks({marks:[[0,2,2,5,-1,'1']]},0,3),[0,2]);
M.next(kid);assert.equal(M.countTap(kid,0,1),0);
M.next(kid);assert.deepEqual(M.marks(kid.current.q,0,5),[]);
assert.equal(M.countTap(kid,0,0),1);
assert.equal(M.countTap(copy(kid),0,0),0);
assert.equal(kid.current.n,0);
clean(kid,0);
assert.equal(kid.current.independent,1);
M.next(kid);assert.deepEqual(M.marks(kid.current.q,0,5),[]);
assert.equal(kid.current.max-kid.current.min,1);
console.log('PASS touch-to-count, distinct objects, reload, no accidental answers, one extra try');
