// Private loopback server. Synthesize a failed release and a clean successor
// under a project subdirectory, without modifying the build or another origin.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{launch,mobile}=require('./flower-platform.cjs');
const dir=path.resolve('dist'),base='/math-garden/dist/';
const types={'.js':'application/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp',
  '.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
let release='old',disconnected=false;
const requests=[];
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(!url.pathname.startsWith(base)||req.method!=='GET'){res.writeHead(404);return res.end()}
  const key=url.pathname.slice(base.length)||'index.html';
  const file=path.resolve(dir,key);
  if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
  requests.push(key);
  if(disconnected||release==='broken'&&key==='art/sprouts.webp'){res.writeHead(503);return res.end()}
  let body=fs.readFileSync(file);
  if(key==='garden-cache.js'&&release!=='current'){
    body=body.toString().replace(/const release='[^']+';/,"const release='"+release+"';");
  }
  if(key==='index.html')body=body.toString().replace('<title>','<meta name="test-release" content="'+release+'"><title>');
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.end(body);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=server.address().port,url='http://127.0.0.1:'+port+base;
  // Playwright WebKit's network emulation can abort a navigation before
  // it reaches the service worker. Exercise a real connection refusal
  // instead, by stopping this test's private origin at the same point.
  const stopOrigin=process.argv[2]==='webkit'||process.argv.includes('--stop-origin');
  async function disconnect(ctx){
    if(!stopOrigin)return ctx.setOffline(true);
    await new Promise(done=>{server.close(done);server.closeAllConnections()});
    assert.equal(server.listening,false);
  }
  console.log('Offline test:',stopOrigin?'stopped server':'browser offline');
  const b=await launch();
  try{
    const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:mobile,hasTouch:true});
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    const enter=async()=>{
      await p.waitForSelector('#welcome');
      await p.evaluate(()=>setNoListening(true));
      await p.locator('.profile-button').first().tap();
    };
    const cacheInfo=()=>p.evaluate(async()=>{
      const names=(await caches.keys()).filter(k=>k.startsWith('kazunoniwa-materials:'));
      const info=[];
      for(const k of names){
        const c=await caches.open(k),list=(await c.keys()).map(r=>r.url);
        info.push({k,n:list.length,ok:list.every(u=>u.startsWith(location.origin+'/math-garden/dist/')&&
          !/(?:kazunoniwa-v1|\.json\b|blob:|data:)/.test(u)),tiles:list.filter(u=>u.includes('komorebi-reward')).length});
      }
      return info;
    });
    const status=()=>p.locator('#materials-state').innerText();
    await p.goto(url);
    assert.ok(!requests.some(k=>k.startsWith('voices/')),'no unused audio until requested');
    await enter();await p.locator('#parent').tap();
    await p.locator('.ft-materials summary').tap();
    await p.evaluate(()=>caches.open('unrelated-test-cache'));
    await p.locator('#materials-save').tap();
    await p.waitForFunction(()=>document.querySelector('#materials-save')?.disabled===false);
    assert.match(await status(),/保存しました/);
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    const first=await cacheInfo();
    assert.equal(first.length,1);assert.ok(first[0].k.endsWith(':old')&&first[0].ok&&first[0].n>=200&&first[0].tiles===1);
    const learner=await p.evaluate(()=>localStorage.getItem('kazunoniwa-v1'));
    release='broken';
    await p.evaluate(()=>GardenOffline.prepare());
    assert.match(await status(),/前回の教材/);
    assert.deepEqual((await cacheInfo()).filter(r=>r.n>0),first);
    assert.equal(await p.evaluate(()=>localStorage.getItem('kazunoniwa-v1')),learner);
    console.log('PASS interrupted download leaves a complete prior cache and identical learner data');
    // An unreachable host must also return the *prior* HTML and scripts.
    disconnected=true;await p.reload();await p.waitForSelector('#welcome');
    assert.equal(await p.locator('meta[name=test-release]').getAttribute('content'),'old');
    disconnected=false;
    await enter();
    await p.locator('[data-month=start]').first().tap();
    await p.waitForSelector('.mb-meta');
    const question=await p.evaluate(()=>{
      const b=person().learningPath;
      for(let i=0;i<8&&b.current.phase!=='ask';i++)document.querySelector('[data-month=next]').click();
      if(b.current.phase!=='ask')throw Error('Lesson did not reach a question');
      document.querySelector('[data-month=hint]').click();
      if(!b.current.q.help)throw Error('Hint not recorded');
      window.activeLesson=b;
      return {current:b.current,run:game().bloom.run};
    });
    release='current';
    await p.evaluate(()=>GardenOffline.prepare());
    assert.ok(await p.evaluate(()=>window.activeLesson===person().learningPath&&!!document.querySelector('.mb-meta')));
    assert.deepEqual(await p.evaluate(()=>({current:person().learningPath.current,run:game().bloom.run})),question);
    const updated=await cacheInfo();
    assert.equal(updated.length,1);
    assert.ok(!updated[0].k.endsWith(':old')&&updated[0].ok&&updated[0].n===first[0].n);
    assert.equal(await p.evaluate(()=>caches.has('unrelated-test-cache')),true);
    await disconnect(ctx);
    await p.reload();await enter();
    assert.equal(await p.locator('meta[name=test-release]').getAttribute('content'),'current');
    const packs=await p.evaluate(async()=>{
      await Promise.all([GardenVoice.load('ja'),GardenVoice.load('read'),
        new Promise((res,rej)=>{
          const s=document.createElement('script');
          s.src='./strokes/4.js?v=1';s.onload=res;s.onerror=()=>rej(Error('Missing handwriting'));
          document.head.appendChild(s);
        })]);
      const img=new Image();img.src='./art/spirits.webp';await img.decode();
      return [Object.keys(GardenVoicePacks.ja).length,!!GardenStrokes[4],img.width];
    });
    assert.ok(packs[0]>=88&&packs[1]&&packs[2]>600);
    await p.locator('.fl-entry [data-id=shop]').tap();
    await p.locator('[data-fl=try][data-id=cap]').tap();
    await p.locator('.fl-single [data-piece=cap]').first().waitFor({state:'attached'});
    await p.locator('[data-fl=back]').tap();await p.locator('[data-fl=home]').tap();
    await p.locator('[data-month=start]').first().tap();
    await p.waitForSelector('.mb-meta');
    assert.deepEqual(await p.evaluate(()=>({current:person().learningPath.current,run:game().bloom.run})),question);
    const deposit=await p.evaluate(()=>{
      const b=person().learningPath,t=LearningPath.question(b),coins=game().coins;
      document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
      const record=JSON.parse(localStorage.getItem('kazunoniwa-v1')).profiles[0].game;
      return {delta:record.coins-coins,credit:record.bloom.run.coins};
    });
    assert.ok(deposit.delta>0&&deposit.delta===deposit.credit);
    assert.deepEqual(errors,[]);
    console.log('PASS updated without reload of a live lesson, online 503 and offline starts, outfit, lesson, Japanese + English voice, strokes, and image',updated[0].n,'resources');
    await ctx.close();
    if(stopOrigin)await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
    const standalone=await b.newContext();
    await standalone.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
    const home=await standalone.newPage();
    await home.goto(url);
    await home.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await disconnect(standalone);
    await home.reload();await home.waitForSelector('#welcome');
    assert.equal(await home.locator('meta[name=test-release]').getAttribute('content'),'current');
    console.log('PASS simulated standalone startup and offline relaunch in a separate context');
    await standalone.close();
  }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
