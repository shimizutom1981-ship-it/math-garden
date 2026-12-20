
// A family report at 320px through tablet sizes. All children and data are fictitious.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const errors=[];
    async function device(){
      const p=await browser.newPage({isMobile:true,hasTouch:true,acceptDownloads:true,viewport:{width:320,height:568}});
      p.setDefaultTimeout(6500);
      p.setDefaultNavigationTimeout(20000);
      p.on('pageerror',e=>errors.push(e.stack));p.on('response',r=>{if(r.status()>399)errors.push(r.url())});
      await p.goto('http://127.0.0.1:4173/');
      await p.locator('.profile-button').first().tap();return p;
    }
    async function measure(p,selector,name){
      assert.ok(await p.evaluate(sel=>{
        const rect=document.querySelector(sel).getBoundingClientRect();
        return document.body.scrollWidth<=innerWidth+1&&rect.left>=-1&&rect.right<=innerWidth+1&&
          [...document.querySelectorAll(sel+' *')].every(el=>!el.offsetWidth||el.scrollWidth<=el.clientWidth+2||getComputedStyle(el).display==='inline');
      },selector),name);
      if(process.env.SCREEN_DIR)await p.locator(selector).screenshot({path:process.env.SCREEN_DIR+'/week-'+name+'.png'});
    }
    const p=await device(),parent=await device();
    await p.evaluate(()=>{
      const M=LearningPath,b=person().learningPath=M.create({m:1,j:1,e:1,mode:'five'});
      const d=M.day(todayKey());
      const row=(id,n,extra={})=>b.week.push({id,i:0,day:d+n,ms:30000,ok:true,delayed:false,help:false,miss:false,direct:false,copy:false,...extra});
      for(const n of [-6,-5,-3,-1,0])row('carry',n,{direct:true,i:-n,delayed:n===0});
      for(const i of [0,1,2,1])row('kanjiSet1_0',-1,{i,direct:true});
      for(const id of ['word','clock','split','animals','shadow','h01'])row(id,-1);
      for(const i of [0,1])row('borrow',0,{miss:true,help:true,ok:false,direct:true,i});
      b.memory.borrow={last:d,due:d+1,cursor:2,step:0,recent:[0,1],issue:{key:'minus',day:d,count:2,index:1,entry:true,resolved:false}};
      b.memory.carry={last:d,due:d+7,cursor:5,step:3,recent:[6,5,3,1,0],skill:{bloom:d-5}};
      b.pace={serial:1,days:[{day:d,ms:150000,regular:3,extra:3,breaks:0}]};
      if(!M.valid(b))throw Error('Bad test fixture');
      person().name='テスト';save();parents();
    });
    const mine='.mb-report > .garden-week',preview='.file-summary article .garden-week';
    const summary=await p.locator(mine).innerText();
    for(const label of ['5日','20問','約10分','3語','入力問題11問のうち、2問は途中で選択肢に切り替えました','要復習','定着の兆し','丸を12個'])assert.ok(summary.includes(label),label+' '+summary);
    assert.equal(await p.locator('.mb-report summary').first().innerText(),'教科ごとの開始位置・設定');
    for(const width of [320,390,768,1024]){
      await p.setViewportSize({width,height:width>=768?1024:700});
      await measure(p,mine,'report-'+width);
      const more=p.locator(mine+' .week-more');
      assert.equal(await p.locator(mine+' .week-fields li:visible').count(),4);
      await more.tap();
      assert.equal(await p.locator(mine+' .week-fields li:visible').count(),9);
      assert.equal(await more.getAttribute('aria-expanded'),'true');
      await measure(p,mine,'all-'+width);
      await more.tap();
    }
    await p.locator('[data-file="open"]').tap();
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-file="single"]').tap()]);
    const data=fs.readFileSync(await download.path());
    await parent.evaluate(()=>{
      const last=LearningPath.day(todayKey())+15;
      todayKey=()=>new Date(last*86400000).toISOString().slice(0,10);
      person().name='ファイルの外';save();parents();
    });
    assert.match(await parent.locator(mine).innerText(),/まだありません/);
    const raw=()=>parent.evaluate(()=>localStorage.getItem('kazunoniwa-v1')),before=await raw();
    await parent.locator('[data-file="open"]').tap();
    await parent.locator('#restore').setInputFiles({name:'record.json',mimeType:'application/json',buffer:data});
    await parent.locator(preview).waitFor();
    assert.equal(await parent.locator(preview).innerText(),summary);
    await parent.locator(preview+' .week-more').tap();
    assert.equal(await parent.locator(preview+' .week-fields li:visible').count(),9);
    await measure(parent,preview,'phone-file');
    assert.equal(await raw(),before);
    await parent.locator('[data-file="close"]').tap();
    assert.equal(await raw(),before);assert.equal(await parent.locator(preview).count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS family report summary, grade bands, expansion, 4 sizes, later read-only mobile preview and separate household');
  }finally{await browser.close()}
})();
