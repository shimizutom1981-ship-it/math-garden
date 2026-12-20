const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const copy=x=>JSON.parse(JSON.stringify(x));
const family=studio=>JSON.stringify({version:1,mentalCurriculum:2,current:0,profiles:[{name:'テスト',stats:{},flowers:0,studio},{name:'下の子',stats:{},flowers:5}]});
const [S,F,M]=run('[GardenStudio,GardenFiles,LearningPath]');

const R=run('GardenReading'),date='2027-01-01';
const s=R.blank(),studio={version:1,reading:s};
const saved=()=>{assert.ok(S.valid(studio));return F.parse(family(studio)).profiles[0].studio.reading};
assert.equal(R.yesterday({},date),null);
const d=R.yesterday({learningPath:{recent:[{date:'2026-12-30',id:'sum10'},{date:'2026-12-31',id:'carry'}]}},date);
assert.equal(d.id,'carry');assert.equal(d.day,M.day(date)-1);
assert.equal(Object.keys(R.shelf).length,24);
assert.equal(new Set(Object.values(R.shelf).map(t=>t.title)).size,24);
for(const id of R.ids){
  const r=R.begin(s,id,d),b=R.text(s,id);
  assert.match(b.title,/./);assert.equal(new Set(b.choices).size,3);
  assert.equal(new Set(b.order).size,3);assert.ok(b.paragraphs[b.evidence]);
  assert.ok(b.example&&b.why&&b.clue&&b.ask&&b.paragraphs.every(t=>t.trim()));
  for(const phase of [1,3]){
    const opts=R.options(id,phase);
    assert.deepEqual(copy(opts).sort(),[0,1,2]);
    if(phase===3)assert.notDeepEqual(copy(opts),[0,1,2]);
  }
  assert.equal(R.answer(s,0),undefined);
  assert.ok(R.next(s));assert.equal(R.next(s),false);
  assert.equal(R.answer(s,1),false);assert.ok(R.answer(s,0));
  assert.ok(R.next(s));assert.ok(R.answer(s,b.evidence));assert.ok(R.next(s));
  assert.ok(!R.answer(s,2));assert.ok(R.answer(s,0));
  assert.equal(R.answer(s,0),undefined);assert.ok(R.answer(s,1));assert.equal(R.next(s),false);
  const restored=saved();assert.deepEqual(copy(restored),copy(s));assert.ok(R.answer(restored,2));
  assert.ok(R.answer(s,2));assert.ok(R.next(s));assert.equal(R.next(s),false);
  assert.equal(s.scores[id],2);
  assert.equal(R.begin(s,id,d),r);R.begin(s,id,d,true);
  for(const step of [[],[0],[b.evidence],[0,1,2]]){
    for(const n of step)assert.ok(R.answer(s,n));assert.ok(R.next(s));
  }
  assert.equal(s.scores[id],2,'preserve first run');
  R.put(s,'retell_'+id,b.example);assert.ok(R.finish(s,'retell_'+id,3,date));
}
assert.ok(S.report({studio}).includes('根拠 25 / 25'));
assert.equal(R.put(s,'bad','123'),undefined);
R.put(s,'note',' ');assert.equal(R.finish(s,'note',0,date),false);
assert.equal(R.put(s,'letter','あ'.repeat(359)+'🌷').length,359);
const msg='<img onerror=bad>かな\nてがみ';
R.put(s,'letter',msg);assert.equal(saved().drafts.letter,msg);assert.equal(R.finish(s,'letter',0,date),true);
assert.equal(s.posts[0].text,msg);
assert.ok(!S.report({studio}).includes(msg));
assert.doesNotMatch(F.summary(F.parse(family(studio))),/onerror=bad|<img/);
while(s.posts.length<R.maxPosts){R.put(s,'note','あ');assert.ok(R.finish(s,'note',0,date))}
R.put(s,'note','つづき');assert.equal(R.finish(s,'note',1,date),false);assert.equal(saved().drafts.note,'つづき');
for(const change of [x=>x.runs.bell1.seq.push(1),x=>x.posts[0].mood=5,x=>x.drafts.note='え'.repeat(361),x=>x.scores.bad=4,
  x=>x.runs.news2.phase=-2,x=>x.runs.news4.mask=10,x=>x.daily.id='bogus',x=>delete x.daily]){
  const old=copy(studio);change(old.reading);assert.equal(S.valid(old),false);assert.throws(()=>F.parse(family(old)));
}
R.put(s,'retell_daily','つづき');R.begin(s,'daily',{day:d.day+1,id:'sum10'});
assert.equal(saved().draftSource.id,'carry');
R.put(s,'retell_daily','');assert.equal(saved().draftSource,undefined);

const [E,T,Q,A]=run('[GardenEnglish,GardenTown,GardenScience,GardenAtlas]');
const events=[...A.records.map(p=>'trip.'+p.id),...Q.ids.flatMap(k=>[0,1,2].map(i=>`lab.${k}.${i}`)),
  ...Object.keys(E.games).map(k=>'en.'+k),...T.sites.map(k=>'town.'+k)];
for(const id of events){
  R.remember(studio,'2026-12-31',id);
  const news=R.yesterday({studio},date);
  assert.equal(news.id,id);assert.equal(R.yesterday({studio},'2027-01-02'),null);
  const article=R.article(news);
  assert.equal(new Set(article.choices).size,3);
  assert.ok(article.paragraphs[article.evidence]);assert.doesNotMatch(JSON.stringify(article),/undefined|NaN/);
  assert.ok(S.valid(studio));
}
assert.equal(events.length,104);
R.remember(studio,date,'trip.12');R.remember(studio,date,'trip.46');
assert.equal(studio.news.length,2);assert.equal(R.yesterday({studio},'2027-01-02').id,'trip.46');
R.remember(studio,'2027-01-02','trip.7');assert.equal(R.yesterday({studio},date),null);
const prior=R.yesterday({studio},'2027-01-02');
R.begin(s,'daily',prior);R.put(s,'retell_daily','とちゅう');
R.begin(s,'daily',R.yesterday({studio},'2027-01-03'));
R.put(s,'retell_daily','',prior);R.put(s,'retell_daily','かきなおし',prior);
assert.equal(saved().draftSource.id,'trip.46');
for(const id of ['trip.48','trip.1.extra','town.constructor','lab.shadow.3','en.hello','<b>abc']){
  assert.equal(S.valid({...studio,news:[{day:123,id}]}),false);
}
console.log('PASS 104 newspaper sources, two days per child and draft article across an edition change');
console.log('PASS 24 reading passages, newspaper across New Year, all stages and retries, notes, letters and drafts');
