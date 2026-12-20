
// Test the exact pre-upgrade decks, including paused and partially typed questions.
// Run from a checkout containing the previous release commit.
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
let seed=11;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const previous=process.env.PREVIOUS_RELEASE||'8c428a7affc6beddc5ef14b259298196088abccd';
const load=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run');
const old=load(name=>name==='node:fs'?{readFileSync(file,enc){
  return execFileSync('git',['show',previous+':'+file.replace('/./','/')],{encoding:enc,maxBuffer:10000000});
}}:require(name));
const next=load(require);
const [P,B]=old('[LearningPath,PathTopics]');
const [M,T,F]=next('[LearningPath,PathTopics,GardenFiles]');
const date='2026-12-20';
const copy=x=>JSON.parse(JSON.stringify(x));
const blank={version:1,mentalCurriculum:2,current:0,sound:false,profiles:[{name:'架空',flowers:12,stats:{},game:{coins:120}},{name:'きょうだい',flowers:5,stats:{}}]};
let reviewed=0,inputs=0;
function check(b){
  assert.ok(P.valid(b));
  const raw=JSON.stringify({...blank,profiles:[{...blank.profiles[0],learningPath:b},blank.profiles[1]]});
  const family=F.parse(raw),book=family.profiles[0].learningPath;
  assert.ok(M.valid(book));
  assert.deepEqual(copy(family.profiles[1]),blank.profiles[1]);
  assert.equal(family.profiles[0].game.coins,120);
  assert.deepEqual(copy(book),copy(b));
  if(b.current.q){
    const t=M.question(book);
    assert.deepEqual(copy(t),copy(P.question(b)));
    if(book.current.phase==='ask'){
      const q=book.current.q;
      assert.ok(M.answer(book,q.input&&!q.help?t.answer:t.choices.indexOf(t.answer),date));
      if(q.input==='letters'&&q.model!==false)assert.ok(!q.ok);
      M.conclude(book,date);
    }
  }else M.next(book);
  assert.ok(M.valid(copy(book)));
  reviewed++;
}
for(const id of Object.keys(B)){
  assert.equal(B[id].size,T[id].size);
  const {k,g}=P.byId[id];
  const b=P.create({[k]:g,mode:'five'});
  b.visits=k==='g'?3:k==='j'?0:1;
  b.session=P.schedule(b.visits,true);b.slot=b.session.indexOf(k);
  for(const earlier of P.scope(b,k)){
    if(earlier===id)break;
    b.records[earlier]={passed:true,samples:[],points:1};
  }
  P.start(b,date);
  assert.equal(b.current.id,id);
  const c=b.current;
  while(b.current){
    if(c.phase!=='right')check(b);
    if(c.phase!=='ask'){P.next(b);continue}
    if(c.q.input){inputs++;c.q.draft=P.question(b).answer[0];check(b)}
    const helped=copy(b);
    helped.current.q.help=true;helped.current.q.hintLevel=2;check(helped);
    const t=P.question(b);
    P.answer(b,c.q.input?t.answer:t.choices.indexOf(t.answer),date);
    check(b);
    P.conclude(b,date);
  }
  // Start this theme again on a later day without the other topics
  // competing for the next lesson. The old version enables more keyboards.
  for(const other of P.scope(b,k))if(other!==id)b.records[other]={passed:true,samples:[],points:1};
  b.visits=k==='g'?3:k==='j'?0:1;b.session=P.schedule(b.visits,true);
  b.slot=b.session.indexOf(k);b.reviews=0;
  P.start(b,'2026-12-21');
  if(b.current.q?.input){inputs++;b.current.q.draft=P.question(b).answer[0];check(b)}
}
console.log('PASS '+reviewed+' previous-release save points in '+Object.keys(B).length+' themes, including '+inputs+' input drafts');
