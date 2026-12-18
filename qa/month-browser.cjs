// Optional end-to-end check. Start node preview.cjs in another terminal.
// Requires Playwright and Chromium. Never connects to a user's browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message+e.stack?.slice(0,140)));
    p.on('response',r=>{if(r.status()>399)errors.push(r.status()+r.url())});
    p.setDefaultTimeout(7000);
    const tap=async sel=>p.locator(sel).first().tap(),view=()=>p.evaluate(()=>view);
    const shot=async n=>process.env.SCREEN_DIR&&p.screenshot({path:process.env.SCREEN_DIR+'/'+n+'.png'});
    const act=name=>tap('[data-month="'+name+'"]');
    const pick=async n=>p.locator('.profile-button').nth(n).tap();
    const get=()=>p.evaluate(()=>person().monthBook);
    const visit=async()=>{await p.goto('http://127.0.0.1:4173/');await p.waitForSelector('#welcome')};
    await visit();
    await p.evaluate(()=>{setNoListening(true);window.spoken=0;if('speechSynthesis'in window)speechSynthesis.speak=()=>window.spoken++});
    for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[844,390]]){
      await p.setViewportSize({width:w,height:h});
      assert.equal(await p.locator('#welcome button:visible').count(),2);
      await pick(0);
      assert.equal(await p.locator('.mb-entry button:visible').count(),1);
      assert.equal(await p.locator('.mb-more button:visible').count(),0);
      const rect=await p.locator('.mb-entry button').boundingBox();
      console.log('Home',w,h,rect.y+rect.height,'scrollWidth',await p.evaluate(()=>document.body.scrollWidth));
      await shot('entry'+w);
      assert.ok(rect.y+rect.height<=h);
      await p.evaluate(()=>showWelcome());
    }
    await p.setViewportSize({width:320,height:568});await pick(0);
    await tap('.mb-more summary');await tap('[data-rw="stroll"]');assert.equal(await view(),'forest');
    await tap('.fg-walk-top button');
    await tap('.mb-more summary');await tap('[data-rw="start"]');assert.equal(await view(),'quiz');await tap('.quiztop button');
    await act('start');assert.equal(await view(),'month');await act('next');await act('next');
    const wrong=await p.evaluate(()=>{const t=MonthPlan.question(person().monthBook);return t.choices.findIndex(x=>x!==t.answer)});
    await tap('[data-i="'+wrong+'"]');
    let before=await get();assert.ok(before.current.q.help);
    await act('home');await p.evaluate(()=>showWelcome());await pick(1);assert.equal(await get(),undefined);
    await tap('#parent');await tap('.mb-report summary');
    for(const k of ['m','j','e'])await p.selectOption('#mb-'+k,'2');
    await p.check('#mb-wide');await act('settings');await tap('.mb-report [onclick="home()"]');
    assert.equal((await get()).wide,true);
    await act('start');await shot('upper');await act('next');await act('next');await shot('upperQ');
    const other=await get();assert.equal(other.current.id,'remainder');
    assert.equal(await p.evaluate(()=>window.spoken),0);
    await p.reload();await pick(0);await act('start');assert.deepEqual(await get(),before);
    const base=await p.evaluate(()=>JSON.stringify([person().stats,person().tileCycle,game().coins,person().flowers]));
    const once=await p.evaluate(()=>{
      const tap=n=>document.querySelector('[data-month="'+n+'"]').click();
      let i=0;
      while(person().monthBook.done.length<2&&i++<100){
        const b=person().monthBook,c=b.current;
        if(!c){tap('start');continue}
        if(c.phase==='ask'){
          const t=MonthPlan.question(b);
          document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
        }else tap('next');
      }
      return [person().stats,person().tileCycle,game().coins,person().flowers];
    });
    const prior=JSON.parse(base);assert.deepEqual(once.slice(0,2),prior.slice(0,2));assert.equal(once[2],prior[2]+8);assert.equal(once[3],prior[3]+1);
    await p.reload();await pick(0);assert.equal(await p.evaluate(()=>game().coins),once[2]);assert.equal((await get()).done.length,2);
    await p.evaluate(()=>showWelcome());await pick(1);await act('start');assert.deepEqual(await get(),other);
    const stats=await p.evaluate(()=>{
      let n=0,over=[],ss=new Set();
      const tap=name=>document.querySelector('[data-month="'+name+'"]').click();
      const b=person().monthBook;
      const real=Date.now;let now=real();Date.now=()=>now;
      todayKey=()=>new Date(Date.UTC(2026,11,18+MonthPlan.progress(b).visit)).toISOString().slice(0,10);
      while(b.done.length<50&&n++<1200){
        const c=b.current;
        if(!c){tap('start');continue}
        if(document.body.scrollWidth>innerWidth)over.push([c.id,c.phase,document.body.scrollWidth]);
        if(c.phase==='ask'){
          now+=1500;
          const t=MonthPlan.question(b);ss.add(c.q.id);
          document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
        }else tap('next');
      }
      Date.now=real;
      return [b.done.length,b.done.reduce((n,d)=>n+d.n,0),game().coins,ss.size,over.slice(0,4),document.body.innerText.slice(0,140)];
    });
    console.log('Advanced path',stats,errors);
    assert.deepEqual(stats.slice(0,5),[50,265,160,30,[]]);
    await shot('finished');await act('start');await act('replay');assert.equal((await get()).round,2);
    await act('home');await tap('.mb-tools summary');await tap('#listeningMode');assert.equal(await p.evaluate(()=>data.noListening),false);
    assert.deepEqual(errors,[]);
    console.log('PASS lesson endpoints, cross-profile resume, first completion, old paths and 20 full sessions, no horizontal scrolling');
  } finally { await browser.close() }
})()
