// Run with node preview.cjs and a fresh Playwright browser.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    const tap=s=>p.locator(s).first().tap();
    const act=a=>tap('[data-month="'+a+'"]'),key=k=>tap('[data-key="'+k+'"]');
    const pick=()=>tap('.profile-button');
    const book=()=>p.evaluate(()=>person().learningPath);
    const check=p.locator('[data-month="check"]');
    const shot=async name=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
      if(process.env.SCREEN_DIR)await p.screenshot({path:process.env.SCREEN_DIR+'/'+name+'.png',fullPage:true});
    };
    await p.goto('http://127.0.0.1:4173/');
    await p.evaluate(()=>setNoListening(true));await pick();
    async function question(id,i=0){
      await p.evaluate(([id,i])=>{
        delete game().bloom.run;
        const M=LearningPath,b=person().learningPath=M.create({m:M.byId[id].g});
        for(const k of M.scope(b,'m')){
          if(k===id)break;
          b.records[k]={points:1,samples:[],passed:true};
        }
        b.records[id]={points:1,samples:[],days:2};
        M.start(b,todayKey());b.current.q.index=i;
        save();home();
      },[id,i]);
      await act('start');
    }
    for(const [width,height] of [[320,568],[768,1024]]){
      await p.setViewportSize({width,height});
      await question('fraction');
      await key('2');await key('/');
      assert.ok(await check.isDisabled());
      await p.reload();await pick();await act('start');
      assert.equal(await p.inputValue('#path-answer'),'2');
      await key('0');assert.ok(await check.isDisabled());
      await key('back');await key('6');
      assert.equal(await p.inputValue('#path-bottom'),'6');
      assert.equal((await book()).week.length,0);
      await shot('fraction-'+width);await p.waitForTimeout(480);await act('check');
      assert.ok((await book()).week.at(-1).ok);
      await question('decAdd');
      await key('2');await key('.');
      assert.ok(await check.isDisabled());
      assert.ok(await p.locator('[data-key="."]').isDisabled());
      await key('8');await key('0');await p.waitForTimeout(460);await act('check');
      assert.ok((await book()).week.at(-1).ok);
      await question('diff1000',22);await act('hint');
      const before=await book();
      await act('gc-open');await act('gc-next');await act('gc-next');
      await shot('blocks-'+width);
      assert.match(await p.locator('.gc-board').innerText(),/90.*14/);
      await act('gc-next');await act('gc-next');
      for(const value of ['10こ','13こ','395'])await p.getByRole('button',{name:value,exact:true}).tap();
      await act('gc-exit');assert.deepEqual(await book(),before);
      await question('decimal');
      const numbers=await p.locator('.mb-choice').allTextContents();
      await tap('[data-place=memo]');
      assert.deepEqual(await p.locator('.ink-values span').allTextContents(),numbers);
      assert.equal(await p.locator('.ink-paper circle').count(),3);
      await shot('paper-'+width);
      await tap('[data-lab=lesson]');
      assert.deepEqual(await p.locator('.mb-choice').allTextContents(),numbers);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS fractions, decimal keypad, borrowing lesson, paper, reload, 320px and tablet');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
