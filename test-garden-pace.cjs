
// Offline checks for the course chooser, practice, interruptions and backups.
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [M,T,G,F,P,Files]=run('[LearningPath,PathTopics,GardenTutor,GardenGrowth,GardenPace,GardenFiles]');
const copy=x=>JSON.parse(JSON.stringify(x));
const date=n=>new Date(Date.UTC(2026,11,27+n)).toISOString().slice(0,10);
const today=date(0),day=M.day(today),pick=b=>P.suggest(b,today);
const simple=(extra={})=>({id:'count',i:1,day,ok:true,delayed:false,ms:50000,...extra});
{
  const b=M.create();
  assert.equal(pick(b).mode,'normal');
  b.week=[simple(),simple(),simple(),simple()];
  assert.equal(pick(b).mode,'normal','taking time is not a setback');
  b.week.push(simple(),simple());
  assert.equal(pick(b).mode,'long');
  const help={help:true,ok:false},miss={...help,miss:true};
  b.week=[simple(miss),simple(miss)];
  assert.equal(pick(b).reason,'retry');
  b.week=[simple(help),simple(help)];
  assert.equal(pick(b).reason,'support');
  b.week=b.week.map(r=>({...r,ms:2000}));
  assert.equal(pick(b).mode,'normal');
  b.week.push(simple({...help,ms:2000}));
  assert.equal(pick(b).mode,'short');
  b.week=[simple({day:day-6})];assert.equal(pick(b).mode,'normal');
  b.week[0].day--;assert.equal(pick(b).mode,'back');
  P.plan(b,'normal',today);assert.equal(pick(b).mode,'normal');
  assert.equal(P.suggest(b,date(1)).mode,'back','override expires');
  P.plan(b,'long',today);b.visits++;
  assert.ok(P.finishVisit(b,today));assert.ok(!P.finishVisit(b,today));
}
{
  let ms=10;
  const timer=P.timer(()=>ms),q={};
  timer.start(q);ms+=1200;timer.stop();ms+=180000;timer.stop();
  timer.start(q);ms+=2000;timer.start(q);ms+=1000;
  assert.equal(timer.read(q),4200);
  timer.start(q);ms+=300000;
  assert.equal(timer.read(q),64200,'extended idle is capped');
  timer.start({});assert.equal(timer.read(q),0);
  timer.start(q);ms-=100;assert.equal(timer.read(q),0);
}
function open(b){
  M.start(b,today);
  while(b.current.phase!=='ask')M.next(b);
}
{
  const b=M.create();open(b);
  P.pause(b,today);assert.equal(pick(b).mode,'normal');
  P.pause(b,today);assert.equal(pick(b).reason,'pause');
  assert.equal(P.suggest(b,date(1)).mode,'normal');
  const t=M.question(b);
  assert.equal(M.answer(b,t.choices.findIndex(c=>c!==t.answer),today,true,3000),false);
  assert.equal(b.week.length,0);
  assert.ok(M.answer(b,t.choices.indexOf(t.answer),today,true,7600));
  assert.ok(b.week[0].miss&&b.week[0].help&&!b.week[0].ok);
  assert.equal(b.pace.days[0].ms,7600);
  assert.equal(b.pace.days[0].regular,1);
  M.next(b);
  const t2=M.question(b);
  assert.ok(M.answer(b,t2.choices.indexOf(t2.answer),today,false,30));
  assert.equal(b.week[1].miss,false);assert.equal(b.week[1].help,false);
  assert.equal(b.week[1].ok,false,'a rapid tap is neither evidence nor an error');
}
function finish(b,mode,probe=false){
  const {pace:old,...before}=copy(b);
  const r=P.start(b,mode);
  assert.equal(r.deck.length,mode==='long'?6:3);
  assert.equal(pick(b).reason,'resume');
  assert.equal(P.next(b,today),undefined);
  let done;
  for(const [i,card] of r.deck.entries()){
    assert.ok(M.valid(copy(b)),card.id+' '+mode+' '+i);
    const q=P.current(b),t=P.task(q);
    assert.equal(card,q);
    assert.equal(!!t.applied,mode==='more'||mode==='long'&&i%2===1);
    const right=t.choices.indexOf(t.answer);
    if(probe){
      if(t.touch){
        const mock=P.asBook(q);
        assert.equal(M.countTap(mock,0,0),1);assert.equal(M.countTap(mock,0,0),0);
      }
      assert.equal(P.answer(b,-1,today),undefined);
      const wrong=t.choices.findIndex(c=>c!==t.answer);
      assert.equal(P.answer(b,wrong,today),false);
      assert.equal(P.answer(b,wrong,today),undefined);
      assert.equal(P.start(b,mode).at,i);
      P.hint(q);P.hint(q);
      assert.equal(G.support(q.id,t,q).level,3);
      assert.ok(M.valid(copy(b)));
      assert.deepEqual(copy(P.task(P.current(copy(b)))),copy(t));
    }
    assert.equal(P.answer(b,right,today,2000),true);
    assert.equal(P.answer(b,right,today),undefined);
    assert.ok(M.valid(copy(b)),card.id+' wrong after answer');
    done=P.next(b,today);
  }
  assert.equal(done.mode,mode);
  const {pace,...after}=copy(b);
  assert.deepEqual(after,before);
  assert.equal(!!pace.run,false);
  return done;
}
for(const mode of Object.keys(P.sizes)){
  const b=M.create();open(b);
  b.week=[simple({day:day-10})];
  const r=finish(b,mode,true);
  assert.ok(r.deck.every(q=>q.id!==b.current.q.id||q.index!==b.current.q.index));
  assert.equal(b.pace.days[0].extra,r.deck.length);
  assert.equal(b.pace.days[0].ms,2000*r.deck.length);
  if(['short','back'].includes(mode))assert.equal(pick(b).mode,'normal');
}
for(const id of Object.keys(T)){
  const {k,g}=M.byId[id],b=M.create({[k]:g,mode:'five'});
  b.memory[id]={cursor:3,step:1,last:day-1,due:day,recent:[2,0,1],skill:{choice:day-1}};
  assert.ok(P.quest(id),id);
  for(const mode of ['back','long','more']){
    const r=finish(b,mode);
    assert.ok(r.deck.every(q=>q.id===id),id);
    assert.equal(new Set(r.deck.map(q=>q.index)).size,r.deck.length);
    if(!id.startsWith('kanjiSet'))assert.ok(r.deck.every(q=>q.index!==T[id].size));
    if(mode==='back')assert.deepEqual(copy(r.deck.slice(0,2).map(q=>q.index)),[1,0]);
  }
}
{
  const b=M.create({j:1}),id='kanjiSet1_0';
  b.memory[id]={cursor:1,step:0,last:day-1,due:day,recent:[6],skill:{choice:day-1}};
  const r=finish(b,'more');
  assert.equal(r.deck.filter(q=>q.id===id).length,1);
  assert.equal(r.deck[0].index,T[id].size+6);
}
{
  const b=M.create({m:5,j:5,mode:'three'});
  b.week=[simple({id:'sky4'}),simple({id:'carry',i:3})];open(b);
  const r=P.start(b,'short');
  assert.ok(r.deck.every(q=>q.id==='carry'));
  assert.equal(r.deck[0].index,3);
  const family=book=>JSON.stringify({version:1,current:0,profiles:[{name:'こども',flowers:0,stats:{},learningPath:book}]});
  assert.deepEqual(copy(Files.parse(family(b)).profiles[0].learningPath),copy(b));
  for(const corrupt of [
    p=>p.run.deck[0].id='unknown',p=>p.run.deck[1].id='constructor',p=>p.run.at=1,
    p=>p.run.deck[1].index=999999,p=>p.run.deck[0].wrong=[-1],p=>p.run.mode='nope',
    p=>p.run.deck[1]=p.run.deck[0],p=>p.serial=-1,p=>p.run.deck[1].right=true,
    p=>p.days=[{day,ms:-1,regular:1,extra:0,breaks:0}],p=>p.run.deck[1].marks=[['test']]
  ]){
    const bad=copy(b);corrupt(bad.pace);
    assert.ok(!M.valid(bad));assert.throws(()=>Files.parse(family(bad)));
  }
  b.week[0].ms=-1;assert.throws(()=>Files.parse(family(b)));
}
{
  const b=M.create();open(b);
  for(let i=0;i<15;i++)P.pause(b,date(i));
  assert.deepEqual(copy(b.pace.days.map(d=>d.day)),Array.from({length:7},(_,i)=>day+i+8));
  assert.ok(M.valid(b));
}
console.log('PASS adaptive size, rest, active time, overrides, 366 themes, 25 home activities, stable and isolated extra practice, validated backups');
