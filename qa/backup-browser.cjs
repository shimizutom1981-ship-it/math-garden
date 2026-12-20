
// Run against node preview.cjs with Playwright. All storage is isolated and synthetic.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const errors=[];
  try{
    async function family(options={}){
      const context=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,acceptDownloads:true});
      const p=await context.newPage();
      p.setDefaultTimeout(10000);
      p.on('pageerror',e=>errors.push(e.stack));
      if(options.init)await p.addInitScript(options.init);
      await p.goto('http://127.0.0.1:4173/');
      await p.locator('.profile-button').first().click();
      return p;
    }
    const file=s=>'[data-file="'+s+'"]';
    const open=async p=>{
      await p.locator('#parent').click();await p.locator(file('open')).click();
      assert.ok(await p.locator('#garden-files').evaluate(el=>el.open));
    };
    const shot=async(p,n)=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' overflow');
      if(process.env.SCREEN_DIR)await p.screenshot({path:process.env.SCREEN_DIR+'/backup-'+n+'.png'});
    };
    const download=async(p,which)=>{
      const [d]=await Promise.all([p.waitForEvent('download'),p.locator(file(which)).click()]);
      assert.match(d.suggestedFilename(),/^kazunoniwa-record-.*\.json$/);
      return fs.readFileSync(await d.path());
    };
    const read=async(p,file)=>p.locator('#restore').setInputFiles({name:'family.json',mimeType:'application/json',buffer:file});
    const preview=async(p,buffer)=>{
      await read(p,buffer);
      await p.locator('.file-summary').waitFor();
    };
    const raw=p=>p.evaluate(()=>localStorage.getItem('kazunoniwa-v1'));
    const profiles=async p=>JSON.parse(await raw(p)).profiles;
    const apply=async(p,mode,ok=true)=>{
      await p.locator('.file-confirm > summary').click();
      if(mode==='all')await p.locator('.file-confirm details summary').click();
      p.once('dialog',dialog=>ok?dialog.accept():dialog.dismiss());
      await p.locator('[data-mode="'+mode+'"]').click();
      if(ok)await p.locator('#importStatus').filter({hasText:'記録を読み込みました'}).waitFor();
    };
    const child=await family();
    await child.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:2,j:1});
      person().name='はな';person().flowers=52;
      data.profiles[1].name='つき';
      person().sampleHistory='あ'.repeat(395000);
      GardenGrowth.setStart(b,'clock',1);LearningPath.start(b,todayKey());
      GardenTrail.place(b,'plus');
      save();
    });
    await open(child);
    await shot(child,'panel');
    const single=await download(child,'single'),all=await download(child,'all');
    assert.ok(single.length>1000000);
    assert.equal(JSON.parse(single).profiles.length,1);
    assert.ok(!single.toString().includes('つき'));
    assert.equal(JSON.parse(all).profiles.length,2);
    const adult=await family();
    await adult.evaluate(()=>{person().name='今の子';person().flowers=9;data.profiles[1].name='きょうだい';save()});
    await open(adult);
    const original=await raw(adult);
    await preview(adult,all);
    assert.equal(await raw(adult),original);
    assert.equal(await adult.locator('.file-summary article').count(),2);
    await shot(adult,'preview');
    await apply(adult,'one',false);assert.equal(await raw(adult),original);
    await adult.locator(file('close')).click();
    await adult.locator(file('open')).click();
    for(const buffer of [Buffer.from('bad JSON'),Buffer.from('{"version":1,"profiles":[]}'),Buffer.from('{"__proto__":{}}'),
      Buffer.from(JSON.stringify({...JSON.parse(single),profiles:[{...JSON.parse(single).profiles[0],learningPath:{v:3}}]})),Buffer.alloc(8*1024*1024+1)]){
      await read(adult,buffer);
      await adult.locator('#importStatus').filter({hasText:'読み込めませんでした'}).waitFor();
      assert.equal(await raw(adult),original);
      assert.equal(await adult.locator('.file-summary').count(),0);
    }
    const markup=JSON.parse(single);
    markup.profiles[0].name='<b>ひみつ</b>';
    await preview(adult,Buffer.from(JSON.stringify(markup)));
    assert.equal(await adult.locator('.file-summary article b b').count(),0);
    await preview(adult,single);
    assert.equal(await adult.locator('[data-mode="all"]').count(),0);
    await apply(adult,'one');
    const one=await profiles(adult);
    assert.equal(one[0].flowers,52);
    assert.equal(one[0].learningPath.trip.key,'plus');
    assert.equal(one[0].learningPath.current.id,'hour');
    assert.deepEqual(one[1],JSON.parse(original).profiles[1]);
    await adult.locator(file('local')).click();
    await adult.locator('#file-list button').filter({hasText:'取り込み前'}).first().click();
    await shot(adult,'before');
    await apply(adult,'all');
    assert.equal((await profiles(adult))[0].flowers,9);
    await preview(adult,single);await apply(adult,'add');
    const added=await profiles(adult);
    assert.equal(added.length,3);assert.equal(added[0].name,'今の子');
    assert.equal(added[1].name,'きょうだい');assert.equal(added[2].name,'はな');
    await preview(adult,all);await apply(adult,'all');
    assert.equal((await profiles(adult))[1].name,'つき');
    await adult.reload();await adult.locator('.profile-button').first().click();
    assert.equal((await profiles(adult))[0].name,'はな');
    assert.equal(await adult.evaluate(()=>GardenTrail.valid(person().learningPath)),true);
    const slots=await adult.evaluate(async()=>{
      const real=todayKey;
      for(let i=1;i<=12;i++){
        todayKey=()=>'2027-01-'+String(i).padStart(2,'0');
        person().flowers=100+i;save();GardenFiles.flush();
      }
      todayKey=real;
      return (await GardenFiles.copies()).map(x=>({id:x.id,before:x.before,flowers:JSON.parse(x.raw).profiles[0].flowers}));
    });
    assert.equal(slots.filter(i=>i.before).length,3);
    assert.equal(slots.filter(i=>!i.before).length,7);
    assert.ok(slots.some(i=>i.id==='day:2027-01-12'&&i.flowers===112));
    console.log('PASS separate family devices, read-only viewing, cancelled/invalid/large files, single/add/all restores and bounded rollback');
    const old=await family();
    const peer=await old.context().newPage();
    await peer.goto('http://127.0.0.1:4173/');
    await peer.locator('.profile-button').first().click();
    await peer.evaluate(()=>{person().flowers=444;save()});
    assert.equal(await old.evaluate(()=>{person().flowers=8;return save()}),false);
    assert.equal((await profiles(old))[0].flowers,444);
    assert.match(await old.locator('#storageWarning').innerText(),/ほかの画面/);
    const broken=await family({init:()=>localStorage.setItem('kazunoniwa-v1','{broken')});
    await open(broken);
    assert.equal(await raw(broken),'{broken');
    assert.equal((await download(broken,'raw')).toString(),'{broken');
    await preview(broken,single);await apply(broken,'one');
    assert.equal((await profiles(broken))[0].name,'はな');
    const low=await family();
    await open(low);await preview(low,single);
    const prior=await raw(low);
    await low.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}});
    low.once('dialog',d=>d.accept());
    await low.locator('.file-confirm > summary').click();
    await low.locator('[data-mode="one"]').click();
    await low.locator('#importStatus').filter({hasText:'取り込めません'}).waitFor();
    assert.equal(await raw(low),prior);
    assert.equal(await low.evaluate(()=>person().name),JSON.parse(prior).profiles[0].name);
    const lost=await family();
    await lost.evaluate(async()=>{
      person().flowers=78;save();await GardenFiles.copies();
      localStorage.removeItem('kazunoniwa-v1');
    });
    await lost.reload();await lost.locator('.profile-button').first().click();
    assert.ok(await lost.evaluate(async()=>(await GardenFiles.copies()).some(row=>JSON.parse(row.raw).profiles[0].flowers===78)));
    await open(lost);
    await lost.locator(file('local')).click();
    await lost.locator('#file-list button').filter({hasText:'取り込み前'}).first().click();
    await apply(lost,'all');
    assert.equal((await profiles(lost))[0].flowers,78);
    const privateTab=await family({init:()=>{
      Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('unavailable','SecurityError')}});
    }});
    await open(privateTab);
    await privateTab.locator(file('local')).click();
    await privateTab.locator('#importStatus').filter({hasText:'端末内の控えを開けません'}).waitFor();
    assert.equal(JSON.parse(await download(privateTab,'all')).profiles.length,2);
    assert.deepEqual(errors,[]);
    console.log('PASS recover after loss of localStorage alone and export with IndexedDB unavailable');
    console.log('PASS stale-tab conflict protection, corrupt original retained, quota failure leaves both memory and disk untouched');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
