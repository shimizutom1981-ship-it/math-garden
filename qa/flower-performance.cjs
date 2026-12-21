// A private gzip loopback server with the old git tree and current dist in
// memory. This is a comparative developer benchmark, not a device SLA.
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {extname}=require('node:path'),{gzipSync}=require('node:zlib');
const {chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const previous=process.env.PREVIOUS_RELEASE||'0abf5118d3899e50a23d69ad05b250ff71a72419';
const pairs=Number(process.env.PAIRS||9);
const mime={'.js':'application/javascript','.css':'text/css','.html':'text/html',
  '.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon'};
function resource(name,bytes){
  const type=mime[extname(name)],compress=/javascript|text|json/.test(type);
  const body=compress?gzipSync(bytes):bytes;
  return {body,headers:{'Content-Type':type,'Content-Length':body.length,'Cache-Control':'no-store',
    ...(compress?{'Content-Encoding':'gzip'}:{})}};
}
const files=new Map();
const oldPaths=execFileSync('git',['ls-tree','-r','--name-only',previous,'dist/'],{encoding:'utf8'})
  .trim().split('\n').filter(file=>mime[extname(file)]);
const input=oldPaths.map(file=>previous+':'+file+'\n').join('');
const objects=execFileSync('git',['cat-file','--batch'],{input,maxBuffer:64*1024*1024});
let position=0;
for(const file of oldPaths){
  const end=objects.indexOf('\n',position),size=Number(objects.toString('ascii',position,end).split(' ')[2]);
  assert.ok(Number.isInteger(size));
  const bytes=objects.subarray(end+1,end+1+size);
  files.set('/before/'+file.slice(5),resource(file,bytes));position=end+size+2;
}
for(const file of fs.readdirSync('dist',{recursive:true})){
  if(mime[extname(file)])files.set('/after/'+file,resource(file,fs.readFileSync('dist/'+file)));
}
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html');
  const entry=files.get(name);
  if(!entry||req.method!=='GET'){res.writeHead(404);res.end();return}
  res.writeHead(200,entry.headers);res.end(entry.body);
});
const quantile=(a,p)=>[...a].sort((a,b)=>a-b)[Math.ceil(a.length*p)-1];
const summary=a=>({n:a.length,p50:+quantile(a,.5).toFixed(1),p90:+quantile(a,.9).toFixed(1)});
async function cold(browser,base,app){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(base+app+'/',{waitUntil:'load'});
    const report=await p.evaluate(async()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const resources=performance.getEntriesByType('resource').filter(r=>r.responseEnd<=nav.loadEventEnd);
      // Resource timings are the initial shell. Lazy art and audio are tracked
      // separately by the offline test. Header bytes are excluded.
      const code=[nav,...resources.filter(x=>/\.(?:css|js)(?:\?|$)/.test(x.name))];
      const sum=(a,key)=>a.reduce((s,x)=>s+x[key],0);
      const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      setNoListening(true);
      const start=performance.now();
      document.querySelector('.profile-button').click();
      await frame();
      const entry=performance.now()-start;
      if(!document.querySelector('.mb-entry'))throw Error('Home not rendered');
      const out={load:nav.loadEventEnd,entry,codeRequests:code.length,
        codeGzip:sum(code,'encodedBodySize'),codeRaw:sum(code,'decodedBodySize')};
      if(window.FlowerShop){
        const open=performance.now();
        document.querySelector('.fl-entry [data-id=shop]').click();
        await frame();
        out.open=performance.now()-open;
        out.cards=document.querySelectorAll('.fl-card').length;
        if(out.cards!==12)throw Error('Unbounded product grid');
      }
      return out;
    });
    assert.deepEqual(errors,[]);
    return report;
  }finally{await p.context().close()}
}
async function filled(browser,base){
  const p=await browser.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(base+'after/');
    await p.evaluate(()=>setNoListening(true));
    await p.locator('.profile-button').first().click();
    const report=await p.evaluate(async()=>{
      const M=LearningPath,R=FlowerRewards,C=FlowerCatalog,S=FlowerStore;
      const size=x=>new TextEncoder().encode(JSON.stringify(x)).length;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      let seed=12345;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      // Two profiles, three complete visits on 20 separate days every month.
      // Exercise the actual book, including later adaptive/review questions.
      for(let n=0;n<2;n++){
        data.current=n;
        const learner=person(),g=game(),f=g.bloom;
        const b=learner.learningPath=M.create({m:5,j:5,e:5,s:5,g:5,mode:'five'});
        let count=0;
        while(b.visits<720){
          const day=Math.floor(b.visits/3);
          const date=new Date(Date.UTC(2027,Math.floor(day/20),day%20+1)).toISOString().slice(0,10);
          M.start(b,date);
          const c=b.current;
          if(c.phase!=='ask'){M.next(b);continue}
          const progress=M.progress(b),task=M.question(b);
          R.begin(g,b.visits,date);
          check(++count<30000,'Incomplete year');
          if(count%7===0)c.q.help=true;
          check(M.answer(b,c.q.input&&!c.q.help?task.answer:task.choices.indexOf(task.answer),date,true,1800),'Answer');
          const result=M.conclude(b,date);
          check(R.settle(g,{...progress,c,done:!!result},date),'Missing credit');
          if(result?.end){learner.flowers++;growFriends();GardenPace.finishVisit(b,date)}
        }
        check(M.valid(b)&&f.tickets===720&&g.coins===144000&&f.xp===144000&&Object.keys(f.days).length===240,'Annual rewards');
        // Deliberate overload: grant all collectibles in this synthetic family
        // after the real visits, then box 1/4. This is not an economic estimate.
        for(const i of C.items)check(S.grant(g,i),'Grant');
        let k=0;
        for(const group of Object.values(C.groups)){
          g.equipped={};
          for(const slot of C.wearSlots.filter(x=>x!=='suit'))
            check(S.wear(g,g,group.find(i=>i.slot===slot)),'Wear');
          check(S.keepLook(g,g,'main',avatarState(),'にわっちの おでかけ '+(++k),k-1,'2027-12-20'),'Look');
        }
        for(const i of C.items.filter(i=>!S.equipped(g,i)).slice(0,72)){
          check(S.sell(g,i)&&S.wish(g,i),'Box');
        }
        for(const i of C.items.filter(i=>S.owns(g,i)))check(S.favorite(g,i),'Favorite');
        NiwatchiLife.sync(false);
        check(R.valid(g)&&f.looks.length===12&&f.series.length===12,'Inventory');
      }
      data.current=0;home();check(save(),'Write');
      const key='kazunoniwa-v1',raw=localStorage.getItem(key);
      const writes=[],parses=[];
      for(let i=0;i<30;i++){
        const a=performance.now();
        GardenFiles.parse(raw);
        const b=performance.now();
        data.current=1-data.current;check(save(),'Write');
        const c=performance.now();
        parses.push(b-a);writes.push(c-b);
      }
      GardenFiles.flush();
      const copies=await GardenFiles.copies();
      const annual=copies.find(c=>c.raw===raw);
      check(annual,'Daily copy');
      const meters={familyBytes:size(data),characters:raw.length,games:data.profiles.map(p=>size(p.game)),
        ledgers:data.profiles.map(p=>size(p.game.bloom)),books:data.profiles.map(p=>size(p.learningPath)),
        dailyBytes:new TextEncoder().encode(annual.raw).length,writes,parses};
      return meters;
    });
    await p.reload();
    await p.locator('.profile-button').first().click();
    const shelves=await p.evaluate(async()=>{
      const f=game().bloom;
      if(f.tickets!==720||f.looks.length!==12||Object.keys(f.box).length!==72||person().learningPath.visits!==720)throw Error('Reload');
      const times=[],amounts=[],cards=[];
      const layout=()=>{const grid=document.querySelector('.fl-grid');if(!grid)throw Error('Missing grid');return grid.offsetHeight};
      const open=performance.now();
      document.querySelector('.fl-entry [data-id=shop]').click();layout();
      const first=performance.now()-open;
      do{
        const n=document.querySelectorAll('.fl-grid .fl-card').length;
        amounts.push(n);
        cards.push(...Array.from(document.querySelectorAll('.fl-grid .fl-card'),e=>e.dataset.id));
        const next=document.querySelector('[data-fl=page][data-id="1"]');
        if(!next||next.disabled)break;
        const start=performance.now();next.click();layout();times.push(performance.now()-start);
      }while(times.length<30);
      return {first,times,max:Math.max(...amounts),pages:amounts.length,ids:new Set(cards).size};
    });
    assert.deepEqual(errors,[]);
    assert.equal(shelves.max,12);assert.equal(shelves.ids,288);
    return {...report,writes:summary(report.writes),parses:summary(report.parses),
      filledStore:{...shelves,times:summary(shelves.times)}};
  }finally{await p.context().close()}
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const logs={before:[],after:[]};
    for(let i=0;i<pairs;i++){
      const order=i%2?['after','before']:['before','after'];
      for(const app of order)logs[app].push(await cold(browser,base,app));
    }
    const result={browser:browser.version(),previous};
    for(const [key,list] of Object.entries(logs)){
      const {codeRequests,codeGzip,codeRaw}=list[0];
      assert.ok(list.every(r=>r.codeGzip===codeGzip&&r.codeRaw===codeRaw));
      result[key]={codeRequests,codeGzip,codeRaw,load:summary(list.map(r=>r.load)),entry:summary(list.map(r=>r.entry))};
      if(key==='after')result[key].open=summary(list.map(r=>r.open));
    }
    result.large=await filled(browser,base);
    console.log(JSON.stringify(result,null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
