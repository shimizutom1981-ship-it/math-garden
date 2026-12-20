
// Run with node preview.cjs on port 4173. The browser has no personal storage.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.stack));p.on('response',r=>{if(r.status()>399)errors.push(r.url())});
    p.setDefaultTimeout(7000);
    p.setDefaultNavigationTimeout(20000);
    await p.addInitScript(()=>{
      window.spoken=[];window.sceneTimers=new Map();
      if('speechSynthesis' in window)speechSynthesis.speak=u=>spoken.push(u.text);
      const start=window.setTimeout,stop=window.clearTimeout;
      let seq=500000;
      window.setTimeout=(fn,ms,...rest)=>{
        if(ms>=5000&&ms<=9000&&String(fn).includes('room.at')){sceneTimers.set(++seq,fn);return seq}
        return start(fn,ms,...rest);
      };
      window.clearTimeout=t=>sceneTimers.delete(t)||stop(t);
      window.qaAdvanceClass=()=>{for(const [key,fn] of [...sceneTimers]){sceneTimers.delete(key);fn()}};
    });
    const act=a=>p.locator(`[data-month="${a}"]`).first().tap();
    const next=()=>p.evaluate(()=>qaAdvanceClass());
    const get=()=>p.evaluate(()=>person().learningPath);
    const shot=async name=>{
      if(process.env.SCREEN_DIR)await p.screenshot({path:`${process.env.SCREEN_DIR}/class-${name}.png`,fullPage:true,animations:'disabled'});
      assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),name);
    };
    const example=async id=>p.evaluate(id=>{
      const M=LearningPath,{k,g}=M.byId[id],b=person().learningPath=M.create({[k]:g,mode:'five'});
      b.visits=k==='j'?0:k==='g'?3:1;b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(k);
      for(const prev of M.scope(b,k)){
        if(prev===id)break;
        b.records[prev]={passed:true,samples:[],points:1};
      }
      M.start(b,todayKey());home();document.querySelector('[data-month=start]').click();
      if(b.current.id!==id)throw Error('unexpected class '+id);
    },id);
    await p.goto('http://127.0.0.1:4173/');await p.evaluate(()=>setNoListening(true));await p.locator('.profile-button').first().tap();
    await act('start');await shot('guide');await act('count');const count=await get();
    await act('gc-open');await act('gc-play');await next();
    assert.match(await p.locator('.gc-progress').innerText(),/1 \/ 4/);
    await act('gc-play');await next();
    assert.match(await p.locator('.gc-progress').innerText(),/2 \/ 4/);
    await act('gc-prev');await act('gc-exit');assert.deepEqual(await get(),count);
    assert.equal(await p.locator('.mb-object.marked').count(),1);
    await act('home');await act('gro-garden');
    await p.locator('button.gro-plant').first().tap();await act('gc-exit');
    assert.equal(await p.locator('.gro-garden').count(),1);
    for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[844,390]]){
      await p.setViewportSize({width:w,height:h});await example('carry');const before=await get();
      await act('gc-open');
      for(let i=0;i<4;i++){
        await next();
        if(i===1)await shot('ten-'+w);
      }
      await shot('move-'+w);
      for(let i=0;i<4;i++)await act('gc-move');
      assert.match(await p.locator('.gc-bubble').innerText(),/13/);
      await act('gc-again');await act('gc-exit');assert.deepEqual(await get(),before);
    }
    await p.setViewportSize({width:320,height:568});await p.emulateMedia({reducedMotion:'reduce'});
    for(const id of ['head','clock','area','unlike','shadow','map','can4','magnet','timeLine6']){
      await example(id);await act('gc-open');
      await next();assert.match(await p.locator('.gc-progress').innerText(),/1 \/ 4/);
      await act('gc-next');await shot(id);
      for(let i=0;i<3;i++)await act('gc-next');
      const x=await p.evaluate(id=>GardenClass.build(id).exercise,id);
      if(x.answer){
        const choices=p.locator('.gc-choices button');
        const answers=await choices.allTextContents();
        await choices.nth(answers.findIndex(s=>s!==x.answer)).tap();
        assert.equal(await p.locator('.gc-choices button:disabled').count(),1);
        await choices.nth(answers.indexOf(x.answer)).tap();
        assert.equal(await p.locator('.gc-bubble.won').count(),1);
      }
      await act('gc-exit');
    }


    for(const id of ['tenPlace','tenSkip','sum100','diff100','tens']){
      await example(id);const original=await get();await act('gc-open');
      for(let i=0;i<4;i++){await act('gc-next');if(id==='tens'&&i===0)await shot('exchange')}
      const steps=await p.evaluate(id=>GardenClass.build(id).exercise.work,id);
      for(const [i,step] of steps.entries()){
        assert.equal(await p.locator('.gc-bubble').innerText(),step.prompt);
        const choices=p.locator('.gc-work button'),options=await choices.allTextContents();
        if(!i){
          await choices.nth(options.findIndex(c=>c!==step.answer)).tap();
          assert.equal(await p.locator('.gc-bubble').innerText(),step.tip);
        }
        await choices.nth(options.indexOf(step.answer)).tap();
        if(!i)await shot(id+'-step');
      }
      assert.equal(await p.locator('.gc-bubble.won').count(),1);
      await act('gc-exit');assert.deepEqual(await get(),original);
    }
    for(const id of ['kanjiSet1_0','kanjiContext1','enSpelling1','enSpelling2']){
      await example(id);const original=await get();await act('gc-open');
      for(let i=0;i<4;i++)await act('gc-next');
      const word=await p.evaluate(id=>GardenClass.build(id).exercise.parts,id);
      const buttons=p.locator('.gc-letters button');
      const letters=await buttons.allTextContents();
      await buttons.nth(letters.findIndex(c=>c!==word[0])).tap();
      assert.equal(await buttons.evaluateAll(list=>list.filter(el=>el.disabled).length),1);
      assert.equal(await p.locator('.gc-guide-key').innerText(),word[0]);
      for(const [i,ch] of word.entries()){
        await buttons.nth(letters.indexOf(ch)).tap();
        if(i===1)await shot('word-'+id);
      }
      assert.equal(await p.locator('.gc-bubble.won').count(),1);
      assert.equal(await p.locator('.gc-slots').textContent(),word.join(''));
      await act('gc-exit');assert.deepEqual(await get(),original);
    }
    assert.deepEqual(await p.evaluate(()=>spoken),[]);
    console.log('PASS automatic playback, manual stepping, quiet and reduced motion, garden return and saved count');
    // Every scene, including the optional interaction, on the smallest phone.
    const bad=await p.evaluate(()=>{
      const issues=[];
      const tap=a=>document.querySelector('[data-month="'+a+'"]').click();
      for(const id of Object.keys(LearningPath.byId)){
        const el=document.querySelector('[data-month=gc-open]');el.dataset.topic=id;el.click();
        for(let step=0;step<=4;step++){
          const box=document.querySelector('.gc-room');
          if(!box||box.scrollWidth>box.clientWidth+1||document.body.scrollWidth>innerWidth+1)issues.push([id,step,'overflow']);
          for(const button of box.querySelectorAll('button')){
            const r=button.getBoundingClientRect();if(r.width<43.9||r.height<43.9)issues.push([id,step,button.dataset.month,r.width,r.height]);
          }
          if(step<4)tap('gc-next');
        }
        tap('gc-exit');
      }
      return issues;
    });
    assert.deepEqual(bad.slice(0,10),[]);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>{data.noListening=false;data.sound=true});
    await example('head');await act('gc-open');
    assert.ok(await p.evaluate(()=>spoken.length>0));
    await p.evaluate(()=>{showWelcome();chooseChild(1);spoken.length=0;qaAdvanceClass()});
    assert.deepEqual(await p.evaluate(()=>spoken),[]);assert.equal(await get(),undefined);
    assert.deepEqual(errors.slice(0,4),[]);
    console.log('PASS 366 classes × 5 screens at 320px, tap areas, guest teachers and stale playback after switching child');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
