const assert=require('node:assert/strict'),fs=require('node:fs');
const {U,M,T,extra,schoolIds,report}=require('./unit-report.cjs');
const list=Object.values(extra).flat(),newIds=new Set(list);
assert.equal(list.length,newIds.size);
assert.equal(newIds.size,108);
assert.equal(fs.readFileSync('CURRICULUM.md','utf8'),report(),'Update the parent catalog and run node unit-report.cjs --write');
const totals={m:66,j:18,g:28,s:31,e:10,life:9,music:15,art:15,home:12,pe:23,ethics:22,study:4,group:14};
assert.equal(new Set(U.rows.map(r=>r.id)).size,U.rows.length);
for(const [k,n] of Object.entries(totals))assert.equal(U.rows.filter(r=>r.k===k).length,n,k);
for(const r of U.rows){
  assert.ok(r.name&&r.gap&&r.page&&r.grades.every(g=>g>=1&&g<=6)&&U.subjects[r.k],r.id);
  assert.ok(r.ids.length||r.prompt,r.id);
  assert.doesNotMatch(r.prompt,/[<>]|包丁|熱湯|火をつけ|プールに入/);
  for(const id of r.ids){
    const meta=M.byId[id];
    assert.ok(meta&&meta.k===r.k&&r.grades.includes(meta.g),id+' in '+r.id);
  }
}
for(const [id,{k,g}] of Object.entries(M.byId)){
  assert.equal(schoolIds.has(id),g>0&&(k!=='e'||g>=3),id);
  if(newIds.has(id))assert.ok(extra[k+g].includes(id)&&M.route[k][g].includes(id),id);
}
assert.ok(list.every(id=>schoolIds.has(id)));
assert.equal(U.activities.length,145);
assert.equal(U.rows.filter(r=>r.ids.length).length,149);
assert.equal(U.rows.filter(r=>r.before.length).length,112);
console.log('PASS full audit of',U.rows.length,'rows,',schoolIds.size,'mapped themes and',U.activities.length,'independent activities');
const grade6=M.route.g[6];
for(const [recap,last] of [['early6','h03'],['warriors6','h08'],['modern6','h11']]){
  assert.equal(grade6[grade6.indexOf(recap)-1],last);
}
assert.deepEqual(Array.from(grade6.filter(id=>/^h\d\d$/.test(id))),Array.from({length:11},(_,i)=>'h'+String(i+1).padStart(2,'0')));
const questions=id=>Array.from({length:T[id].size},(_,i)=>T[id].make(i));
const atlas=[0,1,2].flatMap(j=>questions('atlas4_'+j));
const places=new Map(atlas.map(t=>[t.art.replace(/<[^>]+>/g,''),t.answer]));
assert.equal(places.size,47);
assert.equal(places.get('三重県'),'近畿地方');assert.equal(places.get('沖縄県'),'九州地方');
assert.deepEqual(['北海道','東北','関東','中部','近畿','中国','四国','九州'].map(r=>atlas.filter(q=>q.answer===r+'地方').length),[1,6,7,9,7,5,4,8]);
for(const g of [3,4]){
  const alphabet=questions('alphabet'+g);
  assert.equal(alphabet.map(t=>t.answer).join(''),g===3?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz');
}
for(let grade=0;grade<=6;grade++){
  const b=M.create({m:grade,j:grade,e:grade,s:grade,g:grade});
  const done={},seen=new Set();
  for(let v=0;v<=240;v++){
    b.visits=v;const old=JSON.stringify(b),r=U.suggestion(b,done,grade);
    assert.equal(JSON.stringify(b),old);
    if(!v||v%5){assert.equal(r,undefined);continue}
    if(!r)continue;
    assert.ok(!seen.has(r.id)&&r.prompt);seen.add(r.id);done[r.id]=true;
    assert.ok(r.grades.includes(Math.max(grade,1)));
  }
  assert.ok(seen.size>=10);
  b.mode='three';
  for(let v=5;v<=500;v+=5){
    b.visits=v;const r=U.suggestion(b);
    assert.ok(r&&!['s','g'].includes(r.k));
    if(!M.kinds.includes(r.k))assert.ok(r.grades.includes(1),'no age inferred from Japanese');
  }
}
console.log('PASS areas, activity rotation by level and milestone, no changes to progression, ordered history and complete regional sets');
for(const id of ['abacus3','abacus4']){
  for(const [i,t] of questions(id).entries()){
    const beads=[...t.art.matchAll(/<rect x="(\d+)" y="(\d+)"/g)].map(m=>Number(m[2])+5);
    assert.equal(beads.length,10);
    const digit=a=>(a[0]>20?5:0)+a.slice(1).filter((y,j)=>y===55+j*14).length;
    const n=digit(beads)*10+digit(beads.slice(5));
    assert.equal(n,i+12);
    assert.equal(+t.answer,n/(id==='abacus3'?1:10));
  }
}
for(const t of questions('soil4')){
  const entries=[...t.art.matchAll(/(土[アイウ])　(\d+)秒/g)];
  assert.equal(entries.sort((a,b)=>+a[2]-b[2])[0][1],t.answer);
}
for(const t of questions('hist6')){
  const [,b,c]=[...t.art.matchAll(/>(\d+)人</g)].map(m=>+m[1]);
  assert.equal(parseInt(t.answer),b+c);
}
for(const t of questions('dots6')){
  assert.equal((t.art.match(/<circle/g)||[]).length-2,parseInt(t.answer));
}
for(const [i,t] of questions('band5').entries()){
  if(i<18)assert.equal(parseInt(t.answer),100-Number(t.art.match(/黄色は\s*(\d+)/)[1]));
  else{
    const m=t.art.match(/アは(\d+)目盛りから(\d+)目盛り/);
    assert.equal(parseInt(t.answer),(m[2]-m[1])*10);
    assert.equal(t.art.split('<line ').length-1,10);
  }
}
for(const id of ['tenths3','decTimes4']){
  for(const t of questions(id)){
    const expr=t.art.replace(/<[^>]*>/g,'').split(' ');
    if(expr.length===1){assert.equal(parseInt(t.answer),+expr[0]*10);continue}
    const [a,op,b]=expr;
    const res={'＋':+a+ +b,'−':a-b,'×':a*b,'÷':a/b}[op];
    assert.ok(Math.abs(+t.answer-res)<1e-8,t.art);
  }
}
for(const t of questions('simpleFrac3')){
  const [[a,d],[b,e]]=[...t.art.matchAll(/(\d+)\/(\d+)m/g)].map(m=>m.slice(1).map(Number));
  assert.equal(d,e);assert.equal(t.answer,(t.text.startsWith('残')?a-b:a+b)+'/'+d+'m');
}
assert.equal(questions('sounds1')[5].jpSound,'おちゃ');
console.log('PASS abacus, decimal and fractional arithmetic, graph and experimental observations');
