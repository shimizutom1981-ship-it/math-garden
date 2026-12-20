/* Offline acceptance checks for every worked model, regular card and challenge. */
const assert=require('node:assert/strict');
const {T,M,G,schoolIds}=require('./unit-report.cjs');
const date='2026-12-18',copy=x=>JSON.parse(JSON.stringify(x));
const ids=Object.keys(M.byId),readings=new Map(),spellings=new Map();
for(const id of ids.filter(x=>x.startsWith('kanjiSet'))){
  for(let i=0;i<T[id].size;i++){
    const card=T[id].make(i),key=G.term(card);
    readings.set(key,card.answer);
    spellings.set(card.answer,(spellings.get(card.answer)||0)+1);
  }
}
let base=0,extra=0,reverse=0;
const valid=(msg,...values)=>{
  for(const s of values){
    assert.ok(typeof s==='string'&&s.trim(),msg);
    assert.doesNotMatch(s,/NaN|undefined|Infinity|\[object Object\]/,msg);
  }
};
for(const id of ids){
  const entry=G.guide(id),all=new Set();
  valid(id,entry.lead,entry.art,entry.after,entry.why,entry.action);
  assert.ok(G.size(id)>0);
  for(let i=0;i<G.count(id);i++){
    const tag=id+'#'+i,t=G.task(id,i),a=t.answer,added=!!t.applied;
    const sig=JSON.stringify([t.text,t.art,t.choices.slice().sort()]);
    assert.equal(added,i>=T[id].size,tag);
    if(added){
      extra++;
      assert.equal(t.choices.length,3,tag);
      assert.ok(!all.has(sig),tag);
      valid(tag,t.why,t.scene);
      if(id.startsWith('kanjiSet')){
        reverse++;
        assert.ok(t.scene.includes('【'+readings.get(a)+'】'),tag);
        if(a.length===1||spellings.get(readings.get(a))>1)assert.ok(G.frames[a],tag);
        const sounds=t.choices.map(x=>readings.get(x));
        assert.ok(sounds.every(Boolean)&&new Set(sounds).size===3,tag);
      }
    }else base++;
    all.add(sig);
    assert.ok(t.choices.includes(a)&&new Set(t.choices).size===t.choices.length,tag);
    const q={index:i,help:true,wrong:[]};
    const first=G.support(id,t,q),second=G.support(id,t,{...q,hintLevel:2}),final=G.support(id,t,{...q,hintLevel:3});
    valid(tag,t.text,t.art,a,first.hint,second.hint,final.hint,final.explain);
    assert.doesNotMatch(first.hint,/こたえは|答えは|→/,tag);
    if(a.length>=2)assert.ok(!first.hint.toLowerCase().includes(a.toLowerCase()),tag);
    assert.equal(first.level,1);
    if(t.choices.length>2)assert.ok(second.skip>=0&&t.choices[second.skip]!==a,tag);
    else assert.equal(second.skip,-1);
    assert.ok(final.hint.includes(a),tag);
    assert.equal(final.skip,-1);
  }
}
assert.deepEqual([ids.length,base,extra,reverse],[366,9562,2656,927]);
const added={m:0,j:0,e:0,s:0,g:0};
for(const id of ids){
  const cases=G.lessons[id].tasks.slice(1);
  if(id.startsWith('kanjiSet'))continue;
  assert.ok(cases.length>=4&&cases.length<=9,id);
  assert.ok(new Set(cases.map(t=>t.form)).size>=4,id);
  const seen=new Set();
  for(const [i,t] of cases.entries()){
    const {k}=M.byId[id];added[k]++;
    valid(id,t.form,t.scene,t.why,t.hint);
    assert.ok(!seen.has(t.scene),id);seen.add(t.scene);
    assert.doesNotMatch(t.scene,/[<>]/,id);
    const n=1+i,b={visits:n+1,memory:{[id]:{applied:n,lastApplied:n}}};
    const c={tutor:1,min:4,asked:3,attempts:[{ok:true}]};
    const index=G.nextIndex(b,c,id),task=G.task(id,index);
    assert.equal(index,T[id].size+n,id);
    assert.equal(task.scene,t.scene);
    assert.equal(G.midway(id,task),t.step);
    assert.equal(G.reason(id,task,index),t.why);
    assert.ok(task.choices.includes(t.answer));
    if(k==='e'&&t.voice)assert.ok(G.plain(t.art).includes(t.voice),id);
  }
}
assert.deepEqual(added,{m:523,j:296,e:232,s:148,g:188});

// Check complete arithmetic expressions without running lesson strings as JS.
// A slash forms a fraction, so 1/2 ÷ 2/3 is not three left-to-right divisions.
const scalar=String.raw`\d+(?:\.\d+)?(?:/\d+)?`;
const expr=scalar+`(?:[+×÷-]${scalar})+`;
const equality=new RegExp(`(?<![\\d./+×÷-])(${expr})=(${scalar})(?![\\d./+×÷-])(?:あまり(\\d+))?`,'gu');
const option=new RegExp(`^(${expr}|${scalar})(cm[23]?|kg|d?L|mm|秒|円|こ|倍|組|回|人|えん|冊|分|枚|本|つ|台|じ|m|g|個|時|%|°)?$`,'u');
const math=s=>s.normalize('NFKC').replace(/\s/g,'').replaceAll('−','-');
function compute(s){
  const frac=x=>{const [a,b=1]=x.split('/');return +a/+b};
  const fields=s.split(/([+×÷-])/),terms=[frac(fields[0])];
  for(let i=1;i<fields.length;i+=2){
    const x=frac(fields[i+1]),op=fields[i];
    if(op==='+'||op==='-')terms.push(op==='+'?x:-x);
    else terms[terms.length-1]*=op==='×'?x:1/x;
  }
  return terms.reduce((a,b)=>a+b,0);
}
let equations=0,sets=0;
for(const id of ids.filter(id=>M.byId[id].k==='m')){
  for(const t of G.lessons[id].tasks.slice(1)){
    const options=t.choices.map(s=>math(s).match(option));
    if(options.every(Boolean)){
      const evaluated=options.map(([,x,unit])=>compute(x).toFixed(6)+(unit||''));
      assert.equal(new Set(evaluated).size,3,t.scene);sets++;
    }
    for(const [text,left,right,rest] of math(t.why).matchAll(equality)){
      if(rest!==undefined){
        const [n,d]=left.split('÷').map(Number);
        assert.ok(Number(rest)<d&&n===d*Number(right)+Number(rest),text);
      }else assert.ok(Math.abs(compute(left)-compute(right))<1e-7,text);
      equations++;
    }
  }
}
assert.ok(equations>=150&&sets>=300);
console.log('PASS',sets,'numeric choice sets and',equations,'equations in new worked solutions.');
assert.ok([...schoolIds].every(id=>G.lessons[id]));
assert.match(G.guide('mean').why,/6＋9＋9＝24/);
assert.match(G.guide('unlike').why,/3\/6＋2\/6＝5\/6/);
assert.match(G.guide('congruent5').why,/DE.*AB/);
assert.match(G.guide('enSpelling2').why,/Wed・nes・day/);
assert.match(G.guide('refer3').art,/【その】中/);
assert.match(G.cue('plantWater6',G.task('plantWater6',1)),/土の中/);
assert.match(G.midway('ratio',G.task('ratio',79)),/8から88は11倍/);
assert.match(G.midway('simpleFrac3',G.task('simpleFrac3',59)),/引こう/);
for(let i=0;i<T.remainder.size;i++){
  const t=G.task('remainder',i);
  const steps=[G.cue('remainder',t),G.midway('remainder',t),G.reason('remainder',t,i),G.remainderResult(t)];
  const [n,d,q,r]=t.solution.match(/\d+/g).map(Number);
  assert.equal(n,d*q+r);
  if(t.text.includes('袋')){
    for(const s of steps)assert.doesNotMatch(s,/台|全員|乗|人|＋1/);
    assert.equal(t.answer,q+'袋');
  }else{
    for(const s of steps)assert.doesNotMatch(s,/あめ|袋/);
    assert.ok(steps[3].includes(q+'＋1＝'+(q+1)+'台'));
    assert.equal(t.answer,(q+1)+'台');
  }
}
const applied=id=>G.task(id,T[id].size);
assert.match(G.midway('percent',applied('percent')),/40÷4/);
assert.match(G.cue('percent',applied('percent')),/40冊/);
assert.deepEqual(copy(applied('enInformationDialog0').choices).sort(),['Four.','Three.','Two.']);
for(const id of ids){
  const {k,g}=M.byId[id],b=M.create({[k]:g,mode:'five'});
  b.visits=k==='g'?3:k==='j'?0:1;b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(k);
  for(const key of M.scope(b,k)){
    if(key===id)break;
    b.records[key]={passed:true,samples:[],points:1};
  }
  M.start(b,date);const c=b.current;
  assert.equal(c.id,id);assert.equal(c.phase,'guide');M.next(b);M.next(b);
  assert.notEqual(c.q.index,G.lessons[id].sample,id);
  for(let j=1;j<c.min;j++){
    const t=M.question(b);
    assert.ok(!t.applied);
    assert.ok(M.answer(b,c.q.input?t.answer:t.choices.indexOf(t.answer),date));
    M.next(b);
  }
  const t=M.question(b),again=copy(b);
  assert.ok(t.applied&&M.valid(again),id);
  if(id.startsWith('kanjiSet')){
    const indices=b.memory[id].recent;
    assert.ok(indices.slice(0,-1).includes(c.q.index-T[id].size),id);
  }
  assert.deepEqual(copy(M.question(again)),copy(t));
  const denied=copy(b);delete denied.current.tutor;
  assert.ok(!M.valid(denied));
  const prior=b.memory[id].cursor;
  c.q.help=true;c.q.hintLevel=3;
  assert.ok(M.answer(b,t.choices.indexOf(t.answer),date));
  assert.equal(c.q.ok,false);
  assert.ok(M.valid(b));
  assert.equal(b.memory[id].cursor,prior);
  assert.equal(b.memory[id].applied,1);
  assert.equal(G.nextIndex(b,{...c,asked:c.min-1,attempts:[{ok:false}]},id),undefined);
  assert.equal(G.nextIndex(b,{...c,asked:c.min-1,attempts:[{ok:true}]},id),undefined);
  assert.ok(M.answer(again,t.choices.indexOf(t.answer),date));
  assert.ok(M.conclude(again,date));assert.ok(M.valid(again));
}
console.log('PASS',ids.length,'worked models,',base,'existing +',extra,'application questions including',reverse,'spelling choices. Guided answers, deck coverage and session boundaries OK.');
