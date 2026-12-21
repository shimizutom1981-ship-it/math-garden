// Run after node preview.cjs. Browser speech queues are synthetic, the MP3s are real.
// node qa/voice-browser.cjs [chromium|webkit|firefox]
const assert=require('node:assert/strict');
const family=process.argv[2]||'chromium',engine=require('playwright')[family];
const url='http://127.0.0.1:4173/';
function mockDevice(){
  const state=window.audioQA={utterances:[],audio:[],started:[],voices:[],max:0,cancels:0};
  const engine=new EventTarget();
  engine.cancel=()=>{state.cancels++};
  engine.getVoices=()=>state.voices;
  engine.speak=u=>{
    state.utterances.push(u);
    u.onstart?.();
    if(!state.manual)setTimeout(()=>u.onend?.(),35);
  };
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:engine});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{
    constructor(text){this.text=text}
  }});
  const Media=window.Audio;
  window.Audio=function(url){
    const a=new Media(url);
    state.audio.push(a);
    a.addEventListener('playing',()=>{
      state.started.push(a);
      state.max=Math.max(state.max,state.audio.filter(el=>!el.paused).length);
    });
    return a;
  };
  state.populate=()=>{
    state.voices=[{lang:'en-US',voiceURI:'english',name:'English'},
      {lang:'ja-JP',name:'日本語 A',voiceURI:'one',localService:true},
      {lang:'ja-JP',name:'日本語 B (Enhanced)',voiceURI:'two',localService:true}];
    engine.dispatchEvent(new Event('voiceschanged'));
  };
}
(async()=>{
  assert.ok(['chromium','firefox','webkit'].includes(family));
  const browser=await engine.launch({executablePath:process.env[family.toUpperCase()+'_PATH']||undefined});
  const errors=[],external=[];
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:family!=='firefox'});
    p.setDefaultTimeout(10000);
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))external.push(r.url())});
    await p.addInitScript(mockDevice);
    const click=s=>p.locator(s).first().click();
    const action=a=>click('[data-month="'+a+'"]');
    const start=async()=>{
      await p.goto(url);await p.waitForSelector('#welcome');
      assert.equal(await p.locator('#welcome .voice-settings').count(),0);
      await click('.profile-button');
      assert.equal(await p.locator('.mb-entry button:visible').count(),1);
    };
    const panel=async()=>{await click('#parent');await click('#voice-jump');assert.ok(await p.isVisible('#voice-try'))};
    const spoken=()=>p.evaluate(()=>audioQA.utterances.map(u=>[u.text,u.lang,u.voice?.voiceURI,u.rate]));
    const countAudio=()=>p.evaluate(()=>audioQA.audio.length);
    const example=(id,n)=>p.evaluate(({id,n})=>{
      const M=LearningPath,{k,g}=M.byId[id];
      // Each example replaces the synthetic book, sometimes with the very
      // same visit and question. Give the replacement its own payment cursor.
      delete game().bloom.run;
      const b=person().learningPath=M.create({[k]:g,mode:'five'});
      b.visits=k==='j'?0:k==='g'?3:1;b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(k);
      for(const key of M.scope(b,k)){
        if(key===id)break;
        b.records[key]={passed:true,samples:[],points:1};
      }
      M.start(b,todayKey());M.next(b);M.next(b);b.current.q.index=n;
      home();document.querySelector('[data-month=start]').click();
      if(b.current.q.id!==id)throw Error('unexpected question '+id);
    },{id,n});
    const answer=right=>p.evaluate(right=>{
      const t=LearningPath.question(person().learningPath);
      const index=t.choices.findIndex(v=>(v===t.answer)===right);
      document.querySelector('.mb-choice[data-i="'+index+'"]').click();
    },right);
    await start();
    await p.waitForFunction(()=>window.GardenVoicePacks.ja);
    const size=await p.evaluate(()=>new Set(Object.values(NiwatchiLines.lines).flat(2)).size);
    assert.ok(size>=79);
    assert.equal(await p.evaluate(()=>Object.keys(GardenVoicePacks.ja).length),size);
    // The existing report lazily initializes practice defaults on first open.
    await panel();
    const profile=await p.evaluate(()=>JSON.stringify(data.profiles));
    assert.match(await p.innerText('#voice-info'),/日本語の声が見つかりません/);
    await p.evaluate(()=>audioQA.populate());
    assert.equal(await p.locator('#voice-select option').count(),3);
    await p.selectOption('#voice-select','one');
    await click('#voice-try');
    assert.deepEqual((await spoken()).at(-1).slice(1),['ja-JP','one',.95]);
    for(const [width,height] of [[320,568],[390,844],[1280,800]]){
      await p.setViewportSize({width,height});
      assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),'overflow '+width);
      if(process.env.SCREEN_DIR)await p.locator('.voice-settings').screenshot({path:process.env.SCREEN_DIR+'/'+family+width+'.png'});
    }
    await p.setViewportSize({width:390,height:844});
    await p.uncheck('#voice-clips');
    const before=await countAudio();
    await click('#voice-all');
    await p.waitForFunction(()=>document.querySelector('#voice-status').textContent.includes('終わりました'));
    const samples=(await spoken()).slice(-10);
    assert.equal(samples.length,10);
    assert.equal(samples.filter(x=>x[1]==='en-US').length,1);
    assert.ok(samples.some(([t,lang,id,r])=>t.includes('にぶんのいちとれいてんご')&&id==='one'&&r===.86));
    assert.ok(samples.some(([t,lang,id])=>lang==='en-US'&&id==='english'&&t==='How many apples do you see?'));
    assert.equal(await countAudio(),before);
    assert.equal(await p.evaluate(()=>JSON.stringify(data.profiles)),profile);

    await start();
    assert.deepEqual(await p.evaluate(()=>GardenSpeech.preference()),{voice:'one',clips:false});
    await panel();await p.evaluate(()=>audioQA.populate());
    assert.equal(await p.inputValue('#voice-select'),'one');
    await p.evaluate(()=>{audioQA.voices=audioQA.voices.slice(0,1);speechSynthesis.dispatchEvent(new Event('voiceschanged'))});
    assert.equal(await p.inputValue('#voice-select'),'');
    await click('#voice-try');
    await p.waitForFunction(()=>audioQA.utterances.at(-1)?.text.includes('こんにちは'));
    assert.equal((await spoken()).at(-1)[2],undefined);
    await p.evaluate(()=>audioQA.populate());
    assert.equal(await p.inputValue('#voice-select'),'one');
    // Interrupt from the UI, including an end callback arriving after a page change.
    await p.evaluate(()=>{audioQA.manual=true});
    await click('#voice-all');
    const held=await p.evaluate(()=>{window.delayed=audioQA.utterances.at(-1).onend;return audioQA.utterances.length});
    await click('#voice-stop');await p.evaluate(()=>delayed());
    assert.equal((await spoken()).length,held);
    await click('#voice-all');
    await p.evaluate(()=>{const end=audioQA.utterances.at(-1).onend;showWelcome();end()});
    assert.equal((await spoken()).length,held+1);
    await p.locator('.profile-button').nth(1).click();
    await p.evaluate(()=>{audioQA.manual=false;person().name='非公開のこどもの名前';home()});
    await panel();await p.check('#voice-clips');
    await click('#voice-all');
    await p.waitForFunction(()=>audioQA.started.length>0);
    await click('#voice-stop');
    assert.ok(await p.evaluate(()=>audioQA.audio.every(a=>a.paused)));
    await click('#voice-all');
    await p.waitForFunction(()=>document.querySelector('#voice-status').textContent.includes('終わりました'),null,{timeout:22000});
    assert.equal(await p.evaluate(()=>audioQA.max),1);
    assert.ok(await p.evaluate(()=>audioQA.started.length>=5));
    const stats=await p.evaluate(async()=>{
      const ctx=new AudioContext(),durations=[];
      let minRms=1,maxPeak=0;
      for(const src of Object.values(GardenVoicePacks.ja)){
        const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(src),ch=>ch.charCodeAt(0)).buffer);
        const pcm=buffer.getChannelData(0);
        let sum=0;
        for(const v of pcm){sum+=v*v;maxPeak=Math.max(maxPeak,Math.abs(v))}
        minRms=Math.min(minRms,Math.sqrt(sum/pcm.length));
        durations.push(buffer.duration);
      }
      await ctx.close();
      return {n:durations.length,min:Math.min(...durations),max:Math.max(...durations),minRms,maxPeak};
    });
    console.log(family,'MP3 decoding',stats);
    assert.ok(stats.n===size&&stats.min>.3&&stats.max<6&&stats.minRms>.03&&stats.maxPeak<1);

    await p.uncheck('#voice-clips');
    await example('count',1);
    assert.match((await spoken()).at(-1)[0],/さわって/);
    await action('listen');await action('hint');
    assert.doesNotMatch((await spoken()).at(-1)[0],/にこ|ふたつ/);
    await example('sounds1',5);
    await action('listen');await action('hint');await action('hint');
    assert.doesNotMatch((await spoken()).slice(-4).map(x=>x[0]).join(''),/おちゃ/);
    await answer(true);await action('listen');
    assert.match((await spoken()).at(-1)[0],/おちゃ/);
    await example('sum10',0);await answer(false);
    assert.ok(await p.evaluate(()=>NiwatchiLines.lines.retry.flat().some(t=>audioQA.utterances.at(-1).text.startsWith(t))));
    await p.waitForFunction(()=>!document.querySelector('.mb-choice:not(.miss)').disabled);
    await answer(true);
    assert.ok(await p.evaluate(()=>NiwatchiLines.lines.recovered.flat().includes(audioQA.utterances.at(-1).text)));
    await example('sum10',0);await answer(true);
    assert.ok(await p.evaluate(()=>NiwatchiLines.lines.quick.flat().includes(audioQA.utterances.at(-1).text)));
    await action('listen');
    await p.waitForTimeout(1300);
    assert.equal(await p.evaluate(()=>person().learningPath.current.phase),'right');
    await action('next');
    assert.equal(await p.evaluate(()=>person().learningPath.current.phase),'ask');
    await example('enInformationDialog0',0);
    assert.deepEqual((await spoken()).at(-1),['What is your name?','en-US','english',.75]);
    await p.evaluate(()=>{home();start(3,false);answer(q.choices.indexOf(q.answer),document.createElement('button'))});
    assert.ok(await p.isVisible('#next'));
    await click('#next');
    assert.equal(await p.evaluate(()=>session.n),1);
    await p.evaluate(()=>{home();document.querySelector('#sound').click()});
    await panel();assert.ok(await p.isDisabled('#voice-all'));
    const muted=(await spoken()).length,mediaBefore=await countAudio();
    await p.evaluate(()=>{speak('無音');englishSay('Quiet');GardenSpeech.reaction('right')});
    await p.evaluate(()=>setNoListening(true));
    await example('count',2);
    assert.equal(await p.locator('[data-month=listen]').count(),0);
    assert.equal((await spoken()).length,muted);assert.equal(await countAudio(),mediaBefore);
    assert.ok((await spoken()).every(([text])=>!text.includes('非公開')));

    // Serve the exact static files below a Pages-style subdirectory. Fail
    // the first Japanese pack request, then use the loaded assets offline.
    const nested=url+'math-garden/dist/';
    await p.evaluate(()=>localStorage.clear());
    let missing=true,requested=0;
    await p.route(nested+'**',async route=>{
      const relative=route.request().url().slice(nested.length);
      if(relative.startsWith('voices/ja.js')){
        requested++;
        if(missing)return route.abort('failed');
      }
      return route.fulfill({response:await p.request.get(url+relative)});
    });
    await p.goto(nested);
    assert.equal(await p.evaluate(()=>document.baseURI),nested);
    await p.evaluate(()=>audioQA.populate());
    await click('.profile-button');
    await p.waitForFunction(()=>audioQA.utterances.length>0);
    assert.equal(requested,1);
    assert.ok(await p.evaluate(()=>NiwatchiLines.lines.hello.flat().includes(audioQA.utterances.at(-1).text)));
    missing=false;
    await p.evaluate(()=>GardenVoice.load('ja').then(()=>true));
    assert.equal(requested,2);
    await p.context().setOffline(true);
    await p.evaluate(()=>GardenSpeech.reaction('pet'));
    await p.waitForFunction(()=>audioQA.started.length>0);
    await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.ok(await p.evaluate(()=>audioQA.audio.every(a=>a.paused)));
    await example('sum10',0);
    assert.match((await spoken()).at(-1)[0],/たす/);
    assert.equal(requested,2);
    assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
    console.log('PASS',family,browser.version(),'voice settings, delayed list, interruptions, lessons, English, no outbound requests and mute');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
