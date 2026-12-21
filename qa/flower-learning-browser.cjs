// Requires node preview.cjs. Test the JST calendar in a different device zone.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const folder=process.env.SCREEN_DIR;
if(folder)fs.mkdirSync(folder,{recursive:true});
const first='2026-12-31',second='2027-01-01';
const praise=[
  'すごいね！\nきょうの おべんきょう おわったよ！\nここからは コインが 2ばいだよ！',
  'すごい！ すごーい！\nもう 2にちぶんも できたね！\nここからは コインが 3ばいだよ！',
  'いっぱい がんばったね！\nちょっと いっしょに ひとやすみしよう！'
];
async function run(browser,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<740,
    timezoneId:'America/Los_Angeles',deviceScaleFactor:1});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  const tap=sel=>p.locator(sel).first().tap();
  const action=n=>tap('[data-month="'+n+'"]');
  const pick=async n=>p.locator('.profile-button').nth(n).tap();
  async function shot(name){
    const layout=await p.evaluate(()=>{
      const t=document.querySelector('.ft-trail');
      const bounds=el=>Math.round(el.getBoundingClientRect().bottom);
      return [document.body.scrollWidth-innerWidth,t.scrollWidth-t.clientWidth,
        ...[...document.querySelectorAll('.ft-decide button,.mb-choice,.mb-entry button')].map(bounds)];
    });
    assert.deepEqual(layout.slice(0,2),[0,0],name+' overflow '+layout);
    assert.ok(Math.max(...layout)<=height+1,name+' controls '+layout);
    if(folder)await p.screenshot({path:folder+'/'+name+'-'+width+'.png',animations:'disabled'});
  }
  const state=()=>p.evaluate(()=>{
    const g=game(),f=g.bloom,b=person().learningPath||{};
    return {coins:g.coins,xp:f.xp,tickets:f.tickets,visits:b.visits||0,level:mainPetLevel(),
      round:f.run?.round,d:JST(),days:f.days,run:f.run||null};
    function JST(){return FlowerRewards.jst()}
  });
  const finish=()=>p.evaluate(()=>{
    let previous=-1,checked=0,subjects=0;
    const step=selector=>{
      const el=document.querySelector(selector);
      if(!el||el.disabled)throw Error('Blocked on '+selector);
      el.click();
      // A pointer/keyboard event from the previous question must be ignored.
      if(!el.isConnected)el.click();
    };
    const meter=key=>+document.querySelector('.ft-'+key).getAttribute('aria-valuenow');
    for(let i=0;i<100;i++){
      const b=person().learningPath,c=b.current,pct=meter('total');
      if(pct<previous||pct!==meter('ticket')||pct>100)throw Error('Progress moved backwards');
      if(document.querySelector('.mb-end')){
        if(pct!==100||document.querySelector('.ft-now'))throw Error('Missing final flowers');
        return {checked,subjects};
      }
      if(pct===100||document.querySelectorAll('.ft-done').length!==b.slot)throw Error('Premature finish');
      if(!document.querySelector('.ft-now'))throw Error('Missing active subject');
      previous=pct;
      if(!c){subjects++;step('[data-month=start]');continue}
      if(c.phase!=='ask'){step('[data-month=next]');continue}
      const t=LearningPath.question(b);
      const g=game(),before=g.coins,xp=g.bloom.xp,n=g.bloom.tickets;
      if(c.q.input&&!c.q.help){
        document.querySelector('#path-answer').value=t.answer;
        step('[data-month=check]');
      }else step('[data-i="'+t.choices.indexOf(t.answer)+'"]');
      if(g.coins<=before||g.bloom.xp<=xp||g.bloom.tickets!==n+Number(!!document.querySelector('.mb-end')))
        throw Error('Missing or early credit');
      if(document.body.scrollWidth>innerWidth)throw Error('Horizontal scroll');
      checked++;
    }
    throw Error('Incomplete visit');
  });
  try{
    await p.clock.install({time:new Date(first+'T23:45:00+09:00')});
    await p.goto('http://127.0.0.1:4173/',{timeout:20000});
    await p.evaluate(()=>setNoListening(true));await pick(0);
    await shot('lesson-home');
    // The profile and listening menu must fit even on portrait phones.
    await tap('.mb-tools summary');
    for(const sel of ['.mb-tools>div','#profile','#listeningMode']){
      const pos=await p.locator(sel).boundingBox();
      assert.ok(pos.x>=0&&pos.x+pos.width<=width&&pos.y+pos.height<=height,'menu: '+sel);
    }
    await tap('.mb-tools summary');
    await action('start');
    await action('next');await action('next');
    const answer=()=>p.evaluate(()=>{const t=LearningPath.question(person().learningPath);return t.choices.indexOf(t.answer)});
    const correct=await answer();
    await tap('[data-i="'+((correct+1)%3)+'"]');
    await p.evaluate(()=>{for(const el of document.querySelectorAll('.mb-choice'))el.click()});
    await p.clock.fastForward(1200);
    assert.deepEqual([(await state()).coins,(await state()).xp],[0,0]);
    await action('hint');
    const button=p.locator('[data-i="'+correct+'"]'),box=await button.boundingBox();
    await p.touchscreen.tap(box.x+6,box.y+6);
    await p.touchscreen.tap(box.x+6,box.y+6);
    const partial=await state();
    assert.ok(partial.coins>0&&partial.coins<20&&partial.xp>0);
    assert.equal(partial.tickets,0);assert.equal(partial.run.n,1);
    await action('home');
    assert.match(await p.locator('.mb-promise b').innerText(),new RegExp('あと '+(100-partial.coins)));
    await p.reload();await pick(1);
    assert.deepEqual([(await state()).coins,(await state()).xp,(await state()).tickets],[0,0,0]);
    await p.evaluate(()=>showWelcome());await pick(0);
    assert.deepEqual(await state(),partial);
    await action('start');
    if(await p.locator('[data-month=next]').count())await action('next');
    await shot('lesson-question');
    for(const [index,total] of [100,300,600].entries()){
      if(index)await action('start');
      assert.equal((await state()).round,index+1);
      const {checked,subjects}=await finish();
      assert.ok(checked>4);assert.equal(subjects,index%2+1);
      const f=await state();
      assert.deepEqual([f.visits,f.coins,f.xp,f.tickets,f.days[first].bonus],[index+1,total,(index+1)*200,index+1,index+1]);
      assert.equal(await p.locator('.ft-praise').innerText(),praise[index]);
      assert.equal(await p.locator('.ft-decide button').count(),3);
      assert.equal(await p.locator('.ft-decide [data-month=home]').innerText(),'きょうは おしまい');
      assert.match(await p.locator('.ft-decide [data-id=draw]').innerText(),/ガチャをひく/);
      assert.equal(await p.locator('.ft-decide [data-month=start]').innerText(),'もっと おべんきょうする');
      await shot('lesson-end'+(index+1));
      await p.clock.fastForward(6500);
      assert.deepEqual(await state(),f);
      assert.equal(await p.locator('.mb-end').count(),1);
      if(!index){
        await action('home');await p.reload();await pick(0);
        assert.equal(await p.locator('.ft-mult').innerText(),'×2');
      }
    }
    // Stopping after three leaves the bonus intact. Carry a *fourth* visit
    // into the next Japanese calendar month while the device is still in December.
    await action('home');await action('start');
    await p.evaluate(()=>{
      for(let n=0;n<6;n++){
        const b=person().learningPath,c=b.current;
        if(c.phase!=='ask'){document.querySelector('[data-month=next]').click();continue}
        const t=LearningPath.question(b);
        document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();return;
      }
    });
    await action('home');
    assert.equal((await state()).round,4);
    const before=await state();assert.ok(before.coins>600&&before.coins<900);
    await p.clock.fastForward(20*60*1000);
    assert.equal((await state()).d,second);
    assert.equal(await p.evaluate(()=>new Date().getMonth()),11);
    await p.reload();await pick(0);
    assert.deepEqual((await state()).run,before.run);
    assert.equal(await p.locator('.ft-mult').innerText(),'×3');
    await action('start');await finish();
    const end=await state();
    assert.deepEqual([end.visits,end.coins,end.xp,end.tickets],[4,900,800,4]);
    assert.match(await p.locator('.ft-praise').innerText(),/1ばい/);
    await action('home');assert.equal(await p.locator('.ft-mult').innerText(),'×1');
    await action('start');await finish();const rollover=await state();
    assert.deepEqual([rollover.visits,rollover.coins,rollover.xp,rollover.tickets],[5,1000,1000,5]);
    assert.equal(rollover.level,5);
    assert.deepEqual([rollover.days[first].finished,rollover.days[second].finished,rollover.days[second].bonus],[3,2,1]);
    await action('home');await tap('#parent');
    assert.match(await p.locator('.ft-record').innerText(),/学習 1日 ・ 完了 2回/);
    await p.locator('.ft-record details').first().locator('summary').first().tap();
    assert.match(await p.locator('.ft-record').innerText(),/2026-12\s+学習 1日\s+完了 3回/);
    await tap('.fd-rules summary');
    assert.deepEqual(await p.locator('.fd-rules tbody tr td:nth-child(2)').allTextContents(),['45%','30%','15%','8%','2%']);
    await p.evaluate(()=>home());await action('start');await finish();
    await p.clock.fastForward(86400000);
    assert.match(await p.locator('.ft-praise').innerText(),/1ばい/);
    await action('home');assert.equal(await p.locator('.ft-mult').innerText(),'×1');
    await p.evaluate(()=>showWelcome());await pick(1);
    assert.equal((await state()).tickets,0);assert.equal((await state()).coins,0);
    await action('start');await finish();
    assert.deepEqual([(await state()).coins,(await state()).tickets],[100,1]);
    await tap('.ft-decide [data-id=draw]');
    assert.equal((await state()).tickets,1);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'retry, hints, double tap, progress, 1/2/3+, rest, profile, month, midnight carryover and expiry');
  }finally{await p.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    for(const [w,h] of [[360,640],[390,844],[820,920],[1366,768]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
