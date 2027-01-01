
// Optional UI checks with node preview.cjs and a separate Playwright Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(7000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.stack));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const url='http://127.0.0.1:4173/';
    const pick=async()=>p.locator('.profile-button').first().tap();
    const tap=async s=>p.locator(s).first().tap();
    const act=a=>tap('[data-month="'+a+'"]');
    const state=()=>p.evaluate(()=>person().learningPath);
    const shot=async n=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' overflow');
      if(process.env.SCREEN_DIR)await p.screenshot({path:process.env.SCREEN_DIR+'/growth-'+n+'.png',fullPage:true});
    };
    await p.goto(url);await p.evaluate(()=>setNoListening(true));await pick();
    await act('gro-forest');await shot('forest');
    await tap('[data-field="clock"]');await shot('diagnostic');
    await act('gro-skip');await act('gro-next');await act('home');
    await p.reload();await pick();await act('gro-forest');
    assert.equal((await state()).trip.log.length,1);
    for(let i=0;i<3;i++){await act('gro-skip');await act('gro-next')}
    await shot('result');await act('gro-use');
    assert.equal((await state()).levels.m,0);
    assert.equal((await state()).starts.clock,1);
    await act('start');assert.equal((await state()).current.id,'hour');
    await act('home');await act('gro-garden');await shot('garden');await act('home');
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:2,j:1});
      GardenGrowth.setStart(b,'minus',2);
      b.records.diff100={points:1,passed:true,samples:[]};
      b.records.tens={points:1,days:1,samples:[]};
      LearningPath.start(b,todayKey());
      b.current.q.index=2;save();home();
    });
    await act('start');await tap('[data-key="4"]');await tap('[data-key="6"]');await act('check');
    await shot('borrow');assert.equal((await state()).current.q.probe.key,'flip');
    await act('mini-open');await shot('mini1');
    await p.locator('.mini-lesson .mb-choice').filter({hasText:/^4$/}).tap();
    await act('mini-next');await shot('mini2');
    await act('home');await p.reload();await pick();await act('start');
    assert.equal((await state()).current.q.probe.at,1);
    await p.locator('.mini-lesson .mb-choice').filter({hasText:/^2$/}).tap();
    await act('mini-next');await p.locator('.mb-choice').filter({hasText:'34'}).tap();
    assert.equal((await state()).memory.tens.issue.pre,'tenPlace');
    assert.ok(!(await state()).current.q.ok);
    await act('next');assert.notEqual((await state()).current.q.index,2);
    await act('home');
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:3,j:3,e:3});
      while(b.visits<5){
        const d='2026-12-0'+(b.visits+1);
        LearningPath.start(b,d);
        const c=b.current;
        while(b.current){
          if(c.phase!=='ask'){LearningPath.next(b);continue}
          const t=LearningPath.question(b);
          LearningPath.answer(b,c.q.input?t.answer:t.choices.indexOf(t.answer),d);
          LearningPath.conclude(b,d);
        }
      }
      LearningPath.start(b,todayKey());save();home();
    });
    const before=await state(),coins=await p.evaluate(()=>game().coins);
    await shot('ticket');await act('gro-exam');await shot('exam');
    const original=before.current;
    for(let i=0;i<5;i++){
      if(i===1)await shot('story');
      if(i===2){
        await shot('entry');await tap('.gro-trip .path-key');
        const draft=await p.inputValue('#path-answer');assert.ok(draft);
        await act('home');await p.reload();await pick();await act('gro-exam');
        assert.equal(await p.inputValue('#path-answer'),draft);
        assert.deepEqual((await state()).current,original);
        const answer=await p.evaluate(()=>GardenTrail.question(person().learningPath.trip).answer);
        await p.fill('#path-answer',answer);await p.press('#path-answer','Enter');
        assert.ok((await state()).trip.q.correct);
      }else{
        await act('gro-hint');await act('gro-answer');
        assert.ok(!(await state()).trip.q.ok);
      }
      await act('gro-next');
    }
    await shot('finish');
    assert.equal(await p.evaluate(()=>game().coins),coins+2);
    assert.deepEqual((await state()).current,original);
    await p.reload();await pick();await act('gro-exam');await act('gro-discard');
    assert.equal(await p.evaluate(()=>game().coins),coins+2);
    assert.equal(await p.locator('[data-month=gro-exam]').count(),0);
    await tap('#parent');
    assert.match(await p.locator('.gro-report').allTextContents().then(a=>a.join('')),/5回目の冒険/);
    await p.evaluate(()=>home());
    // Exercise a representative long answer on every keyboard at 320 x 568.
    const layout=await p.evaluate(()=>{
      window.prepareEntry=id=>{
        // Each keyboard gets a fresh book with the same synthetic visit number.
        // Drop just the previous example's per-question payment cursor.
        delete game().bloom.run;
        const M=LearningPath,{k,g}=M.byId[id];
        const b=person().learningPath=M.create({[k]:g,mode:'five'});
        b.visits=k==='j'?0:1;b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(k);
        for(const earlier of M.scope(b,k)){
          if(earlier===id)break;
          b.records[earlier]={points:1,samples:[],passed:true};
        }
        b.records[id]={points:1,samples:[],days:2};
        M.start(b,todayKey());const q=b.current.q;
        q.index=0;
        for(let i=1;i<PathTopics[id].size;i++){
          const s=PathTopics[id].make(i).answer;
          if(s.length>PathTopics[id].make(q.index).answer.length)q.index=i;
        }
        if(id.startsWith('enSpelling'))q.model=false;
        save();home();
      };
      const tests=Object.keys(PathTopics).filter(GardenAnswers.supports),misses=[];
      for(const id of tests){
        window.prepareEntry(id);
        document.querySelector('[data-month="start"]').click();
        const hint=document.querySelector('[data-month="hint"]')?.getBoundingClientRect();
        const keys=Array.from(document.querySelectorAll('.path-key'));
        if(!hint||hint.bottom>innerHeight+1||!keys.length||document.body.scrollWidth>innerWidth+1||
           keys.some(key=>key.offsetHeight<44||key.offsetWidth<44))misses.push(id);
      }
      return {total:tests.length,misses};
    });
    assert.equal(layout.total,162);
    assert.deepEqual(layout.misses,[]);
    for(const id of ['kanaPic','kanjiSet6_3','enSpelling2','clock','area','fracMul','jpFirst']){
      await p.evaluate(id=>window.prepareEntry(id),id);
      await act('start');await shot(id);
      if(id==='jpFirst'){
        assert.equal(await p.locator('.mb-choice svg').count(),3);
        assert.doesNotMatch(await p.locator('.mb-lesson').innerText(),/<svg/);
      }else{
        assert.equal(await p.locator('.unit-copy').count(),0);
        const expected=await p.evaluate(()=>{
          const b=person().learningPath,t=LearningPath.question(b);
          const {unit}=GardenAnswers.pad(b.current.q,t);
          return t.answer.replace(unit,'').trim().toLowerCase();
        });
        if(id==='clock'){
          const parts=await p.evaluate(a=>GardenAnswers.timeParts(a),expected);
          for(const ch of String(parts.hour))await tap('[data-key="'+ch+'"]');
          await tap('[data-key="じ"]');
          for(const ch of String(parts.minute))await tap('[data-key="'+ch+'"]');
          assert.equal(await p.inputValue('#path-answer'),String(parts.hour));
          assert.equal(await p.inputValue('#path-minute'),String(parts.minute));
        }else{
          for(const ch of expected)await tap('[data-key="'+ch+'"]');
          const values=await p.locator('.path-try input').evaluateAll(inputs=>inputs.map(i=>i.value));
          assert.equal(values.join('/'),expected);
        }
        await act('check');
        assert.equal((await state()).current.phase,'right');
      }
      await act('home');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS mobile placement, growing garden, borrowing steps, session-safe exam, touch keys and picture choices');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
