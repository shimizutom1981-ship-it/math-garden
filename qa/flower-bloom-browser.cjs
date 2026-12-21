// Exercise all eight stages in real time, in a local, isolated browser.
const {launch,mobile}=require('./flower-platform.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const target='http://127.0.0.1:4173/';
const folder=process.env.SCREEN_DIR;
if(folder)fs.mkdirSync(folder,{recursive:true});
(async()=>{
  const browser=await launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:mobile,hasTouch:true,deviceScaleFactor:1});
    p.setDefaultTimeout(8000);
    const problems=[];
    p.on('pageerror',e=>problems.push(String(e)));
    p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,200))});
    const shot=async(name,clip)=>folder&&p.screenshot({path:folder+'/'+name+'.png',clip});
    const tap=async(a,id='')=>p.locator('[data-fl="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).first().tap();
    const enter=async()=>{
      await p.waitForSelector('#welcome');
      await p.evaluate(()=>setNoListening(true));
      await p.locator('.profile-button').first().tap();
    };
    await p.goto(target,{timeout:25000});await enter();
    await p.evaluate(()=>{
      // Render the real oscillator / gain envelope to a local audio buffer.
      // No sound reaches the speaker and no microphone is needed.
      data.beforeQuiet.music=false;setNoListening(false);
      game().bloom.tickets=9;save();home();
    });
    for(const [rank,id] of Object.entries({N:'cap',R:'crown',SR:'aquarium',SSR:'kimono',UR:'rainDress'})){
      await p.evaluate(rank=>{
        const audible=rank==='N'||rank==='SSR'||rank==='UR';
        setNoListening(rank==='SR');
        if(data.sound!==audible)document.querySelector('#sound').click();
        const ctx=window.qaAudio=new OfflineAudioContext(1,44100,44100);
        petSoundContext={state:'suspended',resume:()=>Promise.resolve(),currentTime:0,
          createOscillator:()=>ctx.createOscillator(),createGain:()=>ctx.createGain(),destination:ctx.destination};
      },rank);
      await tap('open','draw');
      await p.evaluate(({rank,id})=>{
        // Control only the random numbers, not the receipt or the grant.
        const r=FlowerSettings.rarity,keys=Object.keys(r),arr=FlowerCatalog.pools[rank];
        if(!arr.some(i=>i.id===id))throw Error('Expected '+id+' in '+rank);
        const offset=keys.slice(0,keys.indexOf(rank)).reduce((sum,k)=>sum+r[k].odds,0);
        const numbers=[(offset+r[rank].odds*.5)/100,(arr.findIndex(i=>i.id===id)+.5)/arr.length];
        const draw=FlowerLottery.draw;
        FlowerLottery.draw=g=>{FlowerLottery.draw=draw;return draw(g,()=>numbers.shift())};
        window.bloomStages=[];
        const observer=new MutationObserver(()=>{
          const step=Number(document.querySelector('.fd-theatre')?.dataset.step);
          if(step&&step!==bloomStages.at(-1)?.[0])bloomStages.push([step,performance.now()]);
          if(document.querySelector('.fd-result')){bloomStages.push([9,performance.now()]);observer.disconnect()}
        });
        observer.observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-step']});
      },{rank,id});
      await tap('draw-start');
      const field=p.locator('.fd-theatre');
      await field.waitFor();
      const rect=await field.boundingBox();
      const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('kazunoniwa-v1')).profiles[0].game);
      assert.equal(saved.bloom.pending.id,id);
      assert.ok([...saved.owned,...saved.room.owned].includes(id));
      if(rank==='R')await tap('draw-water');
      const frames=rank==='UR'?[1,2,3,4,5,6,7,8]:[6,8];
      if(folder)for(const n of frames){
        await p.waitForFunction(n=>Number(document.querySelector('.fd-theatre')?.dataset.step)===n,n,{timeout:4200});
        await p.waitForTimeout(n===6?275:n===1?230:n===2?310:n===3?362:n===4?330:n===7?295:170);
        await shot('bloom-'+rank+'-'+n,rect);
      }
      await p.locator('.fd-result').waitFor();
      const measured=await p.evaluate(()=>bloomStages);
      assert.deepEqual(measured.map(a=>a[0]),[1,2,3,4,5,6,7,8,9]);
      const duration=Math.round(measured.at(-1)[1]-measured[0][1]);
      assert.ok(duration>=3000&&duration<5100,rank+' took '+duration+'ms');
      assert.equal(await p.locator('.fd-result [data-piece="'+id+'"]').count()>0,true);
      assert.equal(await p.locator('.fd-result [data-fl=draw-start]').count(),0);
      const audible=await p.evaluate(async()=>{
        const audio=await qaAudio.startRendering();
        petSoundContext=null;
        return audio.getChannelData(0).some(x=>Math.abs(x)>.005);
      });
      assert.equal(audible,['N','SSR','UR'].includes(rank),'sound '+rank);
      await shot('result-'+rank);
      await tap('draw-keep');
      await p.waitForSelector('.fl-entry');
      assert.equal(await p.evaluate(()=>game().bloom.pending),undefined);
      console.log('PASS',rank,id,'8 stages',duration+'ms');
    }
    await tap('open','draw');
    await p.evaluate(()=>{
      const el=document.querySelector('[data-fl=draw-start]');
      for(let i=0;i<12;i++)el.click();
    });
    await p.waitForSelector('.fd-theatre');
    const receipt=await p.evaluate(()=>game().bloom.pending);
    assert.equal(receipt.number,6);
    await p.reload({timeout:25000});
    await enter();
    await tap('open','draw');
    assert.deepEqual(await p.evaluate(()=>game().bloom.pending),receipt);
    assert.equal(await p.locator('.fd-theatre').count(),0);
    await tap('draw-use');
    await p.waitForFunction(()=>!game().bloom.pending);
    assert.equal(await p.evaluate(id=>{
      const i=FlowerCatalog.get(id);
      return i.room?FlowerStore.placed(game(),i):game().equipped[i.slot]===id;
    },receipt.id),true);
    await p.evaluate(()=>home());
    await tap('open','draw');await tap('draw-start');await tap('draw-skip');
    await p.waitForSelector('.fd-result');
    assert.equal(await p.evaluate(()=>game().bloom.tickets),2);
    await tap('draw-keep');await p.waitForSelector('.fl-entry');
    await p.emulateMedia({reducedMotion:'reduce'});
    await tap('open','draw');await tap('draw-start');await p.waitForSelector('.fd-result',{timeout:1200});
    assert.equal(await p.evaluate(()=>game().bloom.tickets),1);
    await tap('draw-book');await p.waitForSelector('.fl-single');
    assert.equal(await p.evaluate(()=>game().bloom.draws),8);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>home());await tap('open','draw');await tap('draw-motion');
    await p.waitForSelector('[data-fl=draw-motion][aria-pressed=true]');
    await p.reload({timeout:25000});await enter();await tap('open','draw');
    assert.equal(await p.locator('[data-fl=draw-motion]').getAttribute('aria-pressed'),'true');
    await tap('draw-start');await p.waitForSelector('.fd-result',{timeout:1200});
    assert.equal(await p.evaluate(()=>game().bloom.tickets),0);
    await tap('draw-keep');await p.waitForSelector('.fl-entry');
    await tap('open','draw');
    assert.ok(await p.locator('[data-fl=draw-start]').isDisabled());
    assert.equal(await p.evaluate(()=>game().bloom.draws),9);
    assert.deepEqual(problems,[]);
    console.log('PASS rendered sound / mute, spam, reload, receipt recovery, equip, skip, OS and saved reduced motion, no tickets');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
