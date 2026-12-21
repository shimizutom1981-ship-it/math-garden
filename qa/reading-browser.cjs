
const {run,assert,sizes}=require('./studio-tools.cjs');
run(async({p,tap,act,child,shot,profile,state,resize,find})=>{
  const before=await profile();
  await act('studio');await tap('enter','story');
  for(const size of sizes){await resize(size);await shot('library-'+size[0])}
  await resize(sizes[0]);await tap('read','bell1');await shot('bell');
  await tap('next');await tap('answer',1);await shot('story-fix');await tap('answer',0);
  await tap('next');await shot('evidence');await tap('answer',2);await tap('next');
  await tap('answer',0);await tap('answer',2);
  await p.reload();await child(0);await act('studio');await tap('enter','story');await tap('read','bell1');
  assert.deepEqual((await state()).reading.runs.bell1.seq,[0]);
  await tap('answer',1);await tap('answer',2);await tap('next');
  assert.equal((await state()).reading.scores.bell1,2);
  await tap('compose','retell_bell1');await tap('kana');await tap('insert','す');await tap('group',2);await tap('insert','ず');
  assert.equal(await p.locator('#story-text').inputValue(),'すず');
  await tap('insert','backspace');await tap('insert','ず');await shot('retell');
  await tap('publish');await tap('books');await tap('compose','letter');
  const msg='にわっちへ\nだいすき！<b>ひみつ</b> 🌼';
  await p.fill('#story-text',msg);
  await p.reload();await child(1);assert.equal(await state(),undefined);
  await p.evaluate(()=>showWelcome());await child(0);await act('studio');await tap('enter','story');
  await tap('compose','letter');assert.equal(await p.locator('#story-text').inputValue(),msg);
  await tap('mood',1);await tap('publish');assert.equal(await p.locator('.story-page p b').count(),0);
  assert.equal(await p.locator('.story-page p').first().textContent(),msg);
  await shot('letter');await tap('confirm',0);await tap('keep');assert.equal((await state()).reading.posts.length,2);
  await p.locator('details.story-again summary').first().tap();await tap('confirm',0);await tap('remove',0);
  assert.equal((await state()).reading.posts.length,1);
  await tap('books');await tap('shelf','sail');await tap('read','sail6');await shot('older');
  assert.equal(await profile(),before);
  await tap('books');
  await p.evaluate(()=>{
    const b=person().learningPath=LearningPath.create(),d=LearningPath.day(todayKey());
    b.recent.push({id:'count',kind:'m',date:new Date((d-1)*86400000).toISOString().slice(0,10)});
  });
  await tap('shelf','news');await tap('today');await shot('news');
  assert.equal((await state()).reading.daily.id,'count');
  await tap('books');await tap('shelf','news');await tap('read','news3');
  assert.equal(await find('next').isVisible(),true);

  await tap('books');await tap('hub');await tap('enter','town');
  await tap('atlas','trip');await tap('region',7);await tap('visit',47);await tap('match',0);
  assert.equal((await state()).news[0].id,'trip.47');
  await tap('atlas-list');await tap('city');await tap('hub');
  await p.evaluate(()=>{
    const next=new Date((LearningPath.day(todayKey())+1)*86400000).toISOString().slice(0,10);
    todayKey=()=>next;
  });
  await tap('enter','story');await tap('today');await shot('news-travel');
  assert.match(await p.locator('.read-paper').innerText(),/沖縄県/);
  await tap('next');await tap('answer',0);await tap('next');await tap('answer',2);
  await tap('next');for(const n of [0,1,2])await tap('answer',n);await tap('next');
  await tap('compose','retell_daily');await p.fill('#story-text','さんごの しま');
  assert.equal((await state()).reading.draftSource.id,'trip.47');
  console.log('PASS reader, quiz, evidence, saved ordering, kana editor, summaries, escaped letters, separate profiles and daily news');
});
