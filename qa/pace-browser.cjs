
// Use the local preview and a fresh isolated profile. Never connect to a live device.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.stack));
    p.on('response',r=>{if(r.status()>399)errors.push(r.url())});
    p.setDefaultTimeout(6000);
    p.setDefaultNavigationTimeout(20000);
    const act=a=>p.locator('[data-month="'+a+'"]').first().tap();
    const choose=size=>p.locator(`[data-size="${size}"]`).first().tap();
    const profile=n=>p.locator('.profile-button').nth(n).tap();
    const get=()=>p.evaluate(()=>person().learningPath);
    const state=()=>p.evaluate(()=>{
      const {pace,...rest}=person().learningPath||{};
      return JSON.stringify([rest,game().coins,person().flowers,person().stats]);
    });
    const shot=async name=>{
      if(process.env.SCREEN_DIR)await p.screenshot({path:process.env.SCREEN_DIR+'/pace-'+name+'.png',fullPage:true,animations:'disabled'});
      assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),name);
    };
    const complete=async()=>{
      const count=await p.evaluate(()=>{
        let n=0;
        while(person().learningPath.pace.run&&n++<12){
          const q=GardenPace.current(person().learningPath),t=GardenPace.task(q);
          if(!q.right)document.querySelector('[data-month=pace-answer][data-i="'+t.choices.indexOf(t.answer)+'"]').click();
          else document.querySelector('[data-month=pace-next]').click();
        }
        return n;
      });
      assert.ok(count>0&&count<=12);
      assert.equal(await p.locator('.pace-done').count(),1);
    };
    await p.addInitScript(()=>{
      window.spoken=[];
      if('speechSynthesis' in window)speechSynthesis.speak=u=>spoken.push(u.text);
    });
    await p.goto('http://127.0.0.1:4173/');await p.waitForSelector('#welcome');
    await p.evaluate(()=>setNoListening(true));await profile(0);
    for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[844,390]]){
      await p.setViewportSize({width:w,height:h});
      await shot('home-'+w);await act('pace-menu');
      assert.equal(await p.locator('.pace-size').count(),4);
      assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.pace-picker button')].every(el=>el.offsetHeight>=44)));
      await shot('pick-'+w);await act('home');
    }
    assert.equal(await get(),undefined);
    await p.setViewportSize({width:320,height:568});
    await act('pace-menu');await choose('short');await shot('short');
    const original=await state();
    await act('pace-count');await act('pace-hint');
    assert.equal(await p.locator('.mb-object.marked').count(),1);
    await act('home');await shot('resume');
    const paused=await get();
    await p.reload();await profile(1);assert.equal(await get(),undefined);
    await p.evaluate(()=>showWelcome());await profile(0);await act('pace-auto');
    assert.deepEqual(await get(),paused);
    assert.equal(await p.locator('.mb-object.marked').count(),1);
    await complete();assert.equal(await state(),original);
    assert.equal((await get()).pace.days[0].extra,3);
    await act('home');await act('start');await act('next');await act('next');
    const key=await p.evaluate(()=>{const t=LearningPath.question(person().learningPath);return t.choices.indexOf(t.answer)});
    await p.evaluate(()=>{const now=Date.now;Date.now=()=>now()+40000});
    await p.locator(`[data-month=answer][data-i="${key}"]`).tap();
    const week=(await get()).week;
    assert.ok(week[0].ms>=40000&&week[0].ms<=60000);
    assert.ok(week[0].ok);
    await act('home');const before=await state();
    await act('pace-menu');await choose('more');await shot('extra');
    await act('pace-hint');await complete();
    assert.ok((await p.locator('.pace-quest').innerText()).length>12);
    assert.equal(await state(),before);
    await shot('quest');await act('home');await act('start');
    assert.equal(await state(),before);
    assert.deepEqual(await p.evaluate(()=>spoken),[]);
    // Simulate a genuine gap with a previous successful item.
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create(),day=LearningPath.day(todayKey());
      delete game().bloom.run; // The artificial new book replaces the previous unfinished visit, too.
      b.week.push({day:day-8,id:'count',i:2,ok:true});save();home();
    });
    assert.match(await p.locator('.mb-entry').innerText(),/おかえり/);
    await shot('return');await act('pace-auto');
    assert.equal((await get()).pace.run.deck[0].index,2);
    await complete();await act('home');
    assert.equal(await p.locator('.mb-entry [data-month=start]').count(),1);
    await act('pace-menu');await choose('long');
    const initial=await p.evaluate(()=>game().coins);
    await p.evaluate(()=>{
      const b=person().learningPath,tap=n=>document.querySelector('[data-month="'+n+'"]').click();
      const real=Date.now;let t=real();Date.now=()=>t;
      for(let i=0;i<70&&!b.visits;i++){
        t+=2200;
        if(!b.current){tap('start');continue}
        if(b.current.phase!=='ask'){tap('next');continue}
        const task=LearningPath.question(b);
        if(b.current.q.input&&!b.current.q.help){document.querySelector('#path-answer').value=task.answer;tap('check');continue}
        document.querySelector('[data-month=answer][data-i="'+task.choices.indexOf(task.answer)+'"]').click();
      }
      Date.now=real;
    });
    assert.equal((await get()).visits,1);assert.equal(await p.evaluate(()=>game().coins),initial+100);
    await shot('extended');const atEnd=await state();
    await act('stop');await act('home');await choose('long');await shot('six');assert.equal((await get()).pace.run.deck.length,6);
    await complete();assert.equal(await state(),atEnd);
    assert.deepEqual(errors,[]);
    console.log('PASS four course sizes, five viewports, warm return, timers, profile isolation, saved practice, no bonus reward');
  }finally{await browser.close()}
})();
