const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
    const tap=s=>p.locator(s).first().tap(),act=a=>tap('[data-month="'+a+'"]'),key=k=>tap('[data-key="'+k+'"]');
    const pick=()=>tap('.profile-button'),top=p.locator('#path-answer'),minute=p.locator('#path-minute');
    const status=()=>p.evaluate(()=>({book:person().learningPath,game:game(),flowers:person().flowers}));
    const shot=async name=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
      if(process.env.SCREEN_DIR)await p.screenshot({path:process.env.SCREEN_DIR+'/'+name+'.png',fullPage:true});
    };
    const submit=async () => {await p.waitForTimeout(480);await act('check')};
    async function question(id,index,trip=false){
      await p.evaluate(([id,index,trip])=>{
        delete game().bloom.run;
        const M=LearningPath,b=person().learningPath=M.create({m:M.byId[id].g});
        if(trip){
          b.visits=5;
          b.memory[id]={cursor:1,step:0,recent:[0],last:M.day(todayKey())-1,due:M.day(todayKey())};
          const card={id,index,write:true};
          b.trip={type:'exam',at:5,deck:Array.from({length:5},()=>({...card})),log:[],phase:'ask',q:{...card,input:'time',help:false,wrong:[],seed:11}};
        }else{
          for(const k of M.scope(b,'m')){
            if(k===id)break;
            b.records[k]={points:1,samples:[],passed:true};
          }
          b.records[id]={points:1,samples:[],days:2};
          M.start(b,todayKey());b.current.q.index=index;
        }
        save();home();
      },[id,index,trip]);
      await act(trip?'gro-exam':'start');
    }
    async function ungraded(action='check'){
      const sel='[data-month="'+action+'"]',check=p.locator(sel);
      assert.ok(await check.isDisabled());
      const before=await status(),focus=await p.evaluate(()=>document.activeElement.id);
      // Also test a synthetic check event, bypassing the disabled button.
      await check.dispatchEvent('click');
      assert.deepEqual(await status(),before);
      assert.equal(await p.evaluate(()=>document.activeElement.id),focus);
    }
    await p.goto('http://127.0.0.1:4173/');await p.evaluate(()=>setNoListening(true));await pick();
    for(const [width,height] of [[320,568],[768,1024],[568,320]]){
      await p.setViewportSize({width,height});
      await question('clock',14);
      await key('3');await key('じ');await ungraded();
      await shot('clock-empty-'+width);
      await p.reload();await pick();await act('start');
      assert.equal(await top.inputValue(),'3');assert.equal(await minute.inputValue(),'');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'path-minute');
      await key('6');await key('0');await ungraded();
      await key('back');await key('back');await key('1');await key('5');
      await shot('clock-15-'+width);
      await submit();assert.ok((await status()).book.week.at(-1).ok);
      await question('hour',2);
      await top.fill('3時分');await ungraded();await top.fill('3:');await ungraded();
      await top.fill('3');await key('ちょうど');await submit();
      assert.ok((await status()).book.week.at(-1).ok);
      await question('hour',14);await key('3');await key('はん');await submit();
      assert.ok((await status()).book.week.at(-1).ok);
      await question('clock',14);await top.fill('３じ　１５ふん');await submit();
      assert.ok((await status()).book.week.at(-1).ok);
      await question('clock',14);await top.fill('3じ16ふん');await submit();
      assert.ok((await status()).book.current.q.help);
      await question('clock',14,true);await key('3');await key('じ');await ungraded('gro-check');
      await p.reload();await pick();await act('gro-exam');
      assert.equal(await top.inputValue(),'3');assert.equal(await minute.inputValue(),'');
      await key('1');await key('5');await p.waitForTimeout(480);await act('gro-check');
      assert.ok((await status()).book.trip.q.ok);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS clock input, reload and focus, state/rewards unchanged, real wrong answer, exam, mobile/tablet/landscape');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
