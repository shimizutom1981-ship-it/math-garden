
// Synthetic reports only. Exercise a New Year boundary, observations, older
// releases, file imports, class changes, unmeasured time and invalid indices.
const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [M,T,W,R,P,Files,A]=run('[LearningPath,PathTopics,GardenWeek,GardenReview,GardenPace,GardenFiles,GardenAnswers]');
const date='2027-01-02',day=M.day(date),report=b=>W.build(b,date);
const row=(id,n=0,extra={})=>({id,i:0,ok:true,day:day+n,delayed:false,...extra});
const copy=x=>JSON.parse(JSON.stringify(x));
function saved(b){
  const file={version:1,mentalCurriculum:2,current:0,profiles:[{name:'<img src=x>',flowers:0,stats:{},learningPath:b}],exportedAt:date+'T08:00:00Z'};
  return Files.parse(JSON.stringify(file));
}
{
  // Selecting help before typing and making a typo both bring back
  // choices. A quick correct tap alone never means the child switched.
  for(const step of ['help','typo','quick','independent']){
    const b=M.create();M.start(b,date);
    while(b.current.phase!=='ask')M.next(b);
    const q=b.current.q,t=M.question(b);
    assert.ok(A.enable(q,t));
    if(step==='help')q.help=true;
    if(step==='typo')assert.equal(M.answer(b,'9999',date,true,1600),false);
    const quick=step==='quick',switched=step==='help'||step==='typo';
    assert.ok(M.answer(b,switched?t.choices.indexOf(t.answer):t.answer,date,!quick,quick?100:5500));
    const r=report(b);
    assert.equal(r.direct,1);assert.equal(r.switched,Number(switched));
    assert.equal(r.typed,Number(step==='independent'));
  }
}
{
  const b=M.create(),empty=report(b);
  assert.equal(empty.total,0);assert.equal(empty.active,0);assert.equal(W.duration(empty),'未計測');
  assert.match(W.html(b,date),/まだありません/);
  b.week=[row('sum10',-7),row('count',-6),row('carry',1)];
  const r=report(b);
  assert.equal(r.active,1);assert.equal(r.total,1);assert.equal(r.fields[0].id,'count');
  assert.equal(r.checks,0);assert.equal(r.direct,0);assert.equal(r.known,0);
  assert.match(W.html(b,date),/計測前の記録/);
  assert.doesNotMatch(W.html(b,date),/選択肢に切り替え/);
  assert.match(W.html(b,'2027-01-09'),/2027年 1\/3 〜 1\/9/);
  assert.equal(r.fields[0].status,'growing');
}
{
  const b=M.create();
  b.week=[row('carry',-6,{ms:45000,direct:true}),row('carry',-4,{ms:37000,delayed:true}),
    row('carry',-1,{ms:50000,i:T.carry.size}),row('borrow',-1,{miss:true,help:true,ok:false,direct:true}),
    row('borrow',0,{miss:true,help:true,ok:false}),row('enSpelling1',0,{copy:true,ok:false})];
  const original=copy(b),r=report(b);
  assert.equal(r.active,4);assert.equal(r.total,6);assert.equal(r.items,6);
  assert.equal(r.hits,3);assert.equal(r.direct,2);assert.equal(r.typed,1);assert.equal(r.checks,1);
  assert.equal(r.known,3);assert.equal(W.duration(r),'約2分');assert.equal(r.partial,true);
  assert.deepEqual(copy(r.fields.map(f=>f.status)),['steady','review','growing']);
  assert.match(r.good[0],/選択肢を使わず/);
  assert.match(r.caution,/2問を解き直し/);assert.match(r.activity,/10こ/);
  const html=W.html(b,date);
  assert.equal(r.switched,1);
  assert.match(html,/入力問題2問のうち、1問は途中で選択肢に切り替えました/);
  assert.match(html,/2026年 12\/27 〜 2027年 1\/2/);assert.match(html,/約2分（一部）/);
  assert.match(html,/後日の復習/);
  assert.deepEqual(copy(b),original);
  const file=saved(b),before=copy(file);
  assert.ok(Files.summary(file).includes(html));
  const abroad={...copy(file),exportedDay:date,exportedAt:'2027-01-01T19:00:00Z'};
  assert.ok(Files.summary(abroad).includes(html),'keep the date at the source when viewing abroad');
  assert.ok(!('exportedDay' in Files.combine(abroad,'all')));
  assert.doesNotMatch(Files.summary(file),/<img/);assert.deepEqual(copy(file),before);
  b.week.push(row('borrow'),row('borrow'));
  assert.equal(report(b).caution,'','two independent successes retire a repeated miss');
}
{
  const b=M.create({m:2,j:1});
  const id='kanjiSet1_0';
  b.week=[row(id,-3,{direct:true}),row(id,-1,{direct:true}),row(id,0,{i:1,direct:true}),
    row(id,0,{i:2,help:true,direct:true,ok:false}),row(id,0,{i:3}),row(id,0,{i:T[id].size})];
  assert.match(report(b).good[0],/2語/);
  assert.doesNotMatch(report(b).good[0],/新しい|初めて|字読め/);
  b.week.push(row(id,0,{i:999999,direct:true}));
  assert.match(report(b).good[0],/2語/);
}
{
  const b=M.create(),id='borrow';
  const m=b.memory[id]={cursor:2,step:3,last:day,due:day+30,recent:[1,2],skill:{bloom:day-2,fruit:day}};
  b.week=[row(id,-1,{delayed:true,direct:true}),row(id,0,{i:T[id].size})];
  assert.equal(report(b).fields[0].status,'kept');
  assert.match(report(b).good[0],/みのり/);
  for(const key of Object.keys(R.notes)){
    m.issue={key,day,entry:false,resolved:false,count:1,index:0};
    const r=report(b);
    assert.ok(r.caution.includes(R.notes[key]));
    assert.ok(r.activity&&r.activity===W.practice[key],key);
    assert.equal(r.fields[0].status,'review');
    m.issue.resolved=true;
    assert.equal(report(b).caution,'');
    m.issue.resolved=false;m.issue.day=day-7;
    assert.equal(report(b).caution,'');
  }
  m.issue.day=day-2;assert.equal(report(b).caution,'');
  delete m.issue;
  b.week.push(row(id,0,{ok:false,ms:125000}));
  assert.equal(report(b).caution,'','a single tap or time never means a misconception');
}
{
  const b=M.create();P.start(b,'short');
  for(let i=0;i<3;i++){
    const t=P.task(P.current(b));P.answer(b,t.choices.indexOf(t.answer),date,9000);P.next(b,date);
  }
  const r=report(b);assert.equal(W.duration(r),'1分未満');assert.equal(r.active,1);
  assert.equal(r.regular,0);assert.equal(r.extra,3);assert.equal(r.typed,0);assert.equal(r.fields.length,0);
  assert.doesNotMatch(W.html(b,date),/自力正解|要復習|分野ごと/);
  b.week=Array.from({length:500},(_,i)=>row('sum10',0,{ms:1000}));
  b.pace.days[0].regular=650;b.pace.days[0].ms+=650000;
  assert.equal(report(b).total,653);assert.equal(report(b).items,500);
  assert.match(W.html(b,date),/直近500問/);
  assert.ok(Files.summary(saved(b)).includes(W.html(b,date)));
}
{
  const b=M.create({mode:'five'});
  b.week=Object.keys(T).map(id=>row(id));
  assert.equal(report(b).fields.length,25);
  const html=W.html(b,date);
  assert.match(html,/ほかの 21 分野/);assert.doesNotMatch(html,/undefined|NaN|Infinity/);
  for(const id of Object.keys(T)){
    b.week=[row(id,0,{i:0,direct:true}),row(id,0,{i:T[id].size})];
    const text=W.html(b,date);
    assert.ok(text.includes('おうちでできること'));assert.doesNotMatch(text,/undefined|NaN|\[object /);
  }
}
console.log('PASS 7-day calendar, measured and partial time, input, delayed reviews, all 25 fields and 366 topics, family actions, backups and 500-row limit');
