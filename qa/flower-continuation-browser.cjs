// Use a private server and a fresh browser context. Only the draw's
// random inputs are specified. Every ticket, item and flower goes through the UI.
const {launch,mobile}=require('./flower-platform.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const folder=process.env.SCREEN_DIR;
if(folder)fs.mkdirSync(folder,{recursive:true});
const server=require('../preview.cjs');
const phone={width:390,height:844};
async function run(browser){
  const context=await browser.newContext({viewport:phone,isMobile:mobile,hasTouch:true,
    timezoneId:'America/Los_Angeles',reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap();
  const m=a=>tap('[data-month="'+a+'"]');
  const h=(a,id)=>tap('[data-fl="'+a+'"]'+(id?'[data-id="'+id+'"]':''));
  const pick=n=>p.locator('.profile-button').nth(n).tap();
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kazunoniwa-v1')).profiles[0]);
  const shot=async name=>{
    if(folder)await p.screenshot({path:folder+'/continue-'+name+'.png',animations:'disabled'});
  };
  const burst=a=>p.locator('[data-fl="'+a+'"]').evaluate(el=>{
    for(let n=0;n<10;n++)el.click();
  });
  const finish=async()=>{
    await p.waitForSelector('.mb-meta');
    await p.evaluate(()=>{
      for(let n=0;n<130;n++){
        if(document.querySelector('.mb-end'))return;
        const b=person().learningPath,c=b.current;
        const click=s=>document.querySelector(s).click();
        if(!c){click('[data-month=start]');continue}
        if(c.phase!=='ask'){click('[data-month=next]');continue}
        const t=LearningPath.question(b);
        if(c.q.input&&!c.q.help){
          document.querySelector('#path-answer').value=t.answer;click('[data-month=check]');
        }else click('[data-month=answer][data-i="'+t.choices.indexOf(t.answer)+'"]');
      }
      throw Error('Incomplete lesson');
    });
    assert.equal(await p.locator('.ft-decide button:visible').count(),3);
  };
  const draw=async(id,duplicate=false)=>{
    await m('draw');
    if(id==='rainDress')await shot('ticket');
    await p.evaluate(id=>{
      const f=game().bloom,item=FlowerCatalog.get(id),r=FlowerSettings.rarity,rank=item.rarity;
      const groups=FlowerLottery.groups(f.seen),{fresh,found}=groups[rank];
      const k=FlowerSettings.draw.unseenWeight,known=f.seen.includes(id);
      const offset=Object.keys(r).slice(0,Object.keys(r).indexOf(rank)).reduce((n,key)=>n+r[key].odds,0);
      const index=known?fresh.length*k+found.indexOf(item):fresh.indexOf(item)*k;
      const range=fresh.length*k+(f.draws<FlowerSettings.draw.guaranteed&&fresh.length?0:found.length);
      const rolls=[(offset+r[rank].odds/2)/100,(index+.5)/range];
      const original=FlowerLottery.draw;
      FlowerLottery.draw=g=>{FlowerLottery.draw=original;return original(g,()=>rolls.shift())};
    },id);
    await h('draw-start');await p.waitForSelector('.fd-lesson .fd-result');
    const f=(await saved()).game.bloom;
    assert.deepEqual([f.pending.id,f.pending.duplicate],[id,duplicate]);
    assert.equal(await p.locator('.fd-choices button:visible').count(),2);
    assert.equal(await p.locator('.fd-lesson [data-fl=draw-book],.fd-lesson [data-fl=home]').count(),0);
    return f.pending;
  };
  async function fits(name){
    const layout=await p.evaluate(()=>{
      const rects=Array.from(document.querySelectorAll('.ft-decide button,.fd-choices button,.fd-wear'),el=>el.getBoundingClientRect());
      const area=document.querySelector('.fd-prize');
      return {width:document.body.scrollWidth-innerWidth,y:window.scrollY,
        clipped:rects.some(r=>r.height<44||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth),
        overflow:area?area.scrollHeight-area.clientHeight:0};
    });
    await shot(name);
    assert.deepEqual(layout,{width:0,y:0,clipped:false,overflow:0},name+' '+JSON.stringify(layout));
  }
  try{
    await p.clock.install({time:new Date('2027-01-04T23:30:00+09:00')});
    await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:24000});
    await p.evaluate(()=>setNoListening(true));await pick(0);
    await m('start');await finish();
    await fits('end');await m('draw');await h('back');
    assert.equal((await saved()).game.bloom.tickets,1);
    await draw('rainDress');
    assert.equal((await saved()).game.equipped.dress,undefined);
    assert.equal(await p.locator('.fd-rate').innerText(),'2');
    for(const [width,height] of [[320,568],[360,640],[390,844],[820,1024],[1366,768]]){
      await p.setViewportSize({width,height});await fits('preview-'+width);
    }
    await p.setViewportSize(phone);
    const receipt=(await saved()).game.bloom.pending;
    await p.reload();await pick(1);
    assert.equal(await p.locator('.fd-result').count(),0);
    assert.deepEqual(await p.evaluate(()=>[game().bloom.tickets,game().bloom.draws,game().owned.includes('rainDress')]),[0,0,false]);
    await p.evaluate(()=>showWelcome());await pick(0);await p.waitForSelector('.fd-result');
    assert.deepEqual((await saved()).game.bloom.pending,receipt);
    await burst('draw-wear');await p.waitForSelector('.fd-wearing');
    await fits('worn');
    assert.equal((await saved()).game.equipped.dress,'rainDress');
    await p.reload();await pick(0);await p.waitForSelector('.fd-wearing');
    assert.deepEqual((await saved()).game.bloom.pending,receipt);
    // A failed write cannot dismiss the result or leave an unsaved lesson.
    await p.evaluate(()=>{
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='kazunoniwa-v1'){
          Storage.prototype.setItem=save;
          throw new DOMException('Test only','QuotaExceededError');
        }
        return save.call(this,key,value);
      };
    });
    await h('draw-next');await p.waitForSelector('.fl-note:not(:empty)');
    assert.deepEqual(await p.evaluate(()=>[game().bloom.pending,game().bloom.run||null,person().learningPath.current]),[receipt,null,null]);
    assert.deepEqual((await saved()).game.bloom.pending,receipt);
    await burst('draw-next');await p.waitForSelector('.mb-meta');
    const next=await saved();
    assert.deepEqual([next.game.bloom.pending,next.game.bloom.tickets,next.game.bloom.draws,next.game.bloom.run.round,
      next.game.bloom.run.n,next.learningPath.visits],[undefined,0,1,2,0,1]);
    assert.ok(await p.locator('.mb-lesson [data-piece=rainDress]').count());
    await shot('guide');
    while(await p.locator('[data-month=next]').count())await m('next');
    const answer=await p.evaluate(()=>{const t=LearningPath.question(person().learningPath);return t.choices.indexOf(t.answer)});
    const buddy=async name=>{
      assert.ok(await p.locator('.ft-buddy [data-piece=rainDress]').count());
      await shot(name);
    };
    await buddy('question');await tap('[data-i="'+((answer+1)%3)+'"]');await buddy('retry');
    await p.clock.fastForward(1000);await tap('[data-i="'+answer+'"]');await buddy('right');
    await finish();await p.waitForSelector('.ft-celebrate [data-piece=rainDress]');
    await shot('end2');await draw('crown');
    await h('draw-next');await p.waitForSelector('.mb-meta');
    const skipped=await saved();
    assert.ok(skipped.game.owned.includes('crown'));
    assert.deepEqual(skipped.game.equipped,{dress:'rainDress'});
    await finish();await fits('end3');
    const three=await saved();
    assert.deepEqual([three.game.coins,three.game.bloom.xp,three.game.bloom.draws+three.game.bloom.tickets,three.flowers],[600,600,3,3]);
    await draw('aquarium');await fits('room');
    assert.equal(await p.locator('[data-fl=draw-wear]').count(),0);
    assert.ok((await saved()).game.room.owned.includes('aquarium'));
    assert.ok(!(await saved()).game.life.placements.includes('aquarium'));
    await h('draw-stop');await p.waitForSelector('.ft-summary');
    assert.deepEqual(await p.locator('.ft-summary .ft-earned b').allTextContents(),['600','600','3まい','3ほん']);
    assert.equal(await p.locator('.ft-summary .fl-new').count(),3);
    await shot('summary');await m('home');await shot('garden');
    assert.equal(await p.locator('.mb-entry strong').innerText(),'おべんきょうを つづける');
    await h('open','wear');
    assert.equal(await p.locator('.fl-card .fl-new').count(),2);
    await shot('closet');await h('try','crown');await h('use','crown');
    await p.waitForSelector('.fl-note:not(:empty)');await h('back');await h('tab','room');
    await h('try','aquarium');await h('use','aquarium');await p.waitForSelector('.fl-note:not(:empty)');
    assert.ok((await saved()).game.life.placements.includes('aquarium'));
    await h('home');await m('start');await finish();
    assert.equal((await saved()).game.coins,900);
    await draw('rabbit');await p.setViewportSize({width:320,height:568});await fits('clash');
    assert.deepEqual((await saved()).game.equipped,{hat:'crown',dress:'rainDress'});
    await h('draw-wear');await p.waitForSelector('.fd-wearing');
    const changed=await saved();
    assert.deepEqual(changed.game.equipped,{suit:'rabbit'});
    for(const id of ['rainDress','crown','rabbit'])assert.ok(changed.game.owned.includes(id));
    await h('draw-next');await finish();await fits('small-end');await p.setViewportSize(phone);
    console.log('PASS saved preview, profile switch, equip, reload, quota rollback, bursts, skip, summary, room, wardrobe, conflicts and ×3');
    for(const id of ['cap','lagoon','ribbon']){
      await draw(id);await h('draw-next');await finish();
    }
    const before=await saved(),dup=await draw('cap',true);await fits('duplicate');
    assert.deepEqual([dup.coins,dup.petals],[5,1]);
    const after=await saved();
    assert.deepEqual(after.game.owned,before.game.owned);
    assert.equal(after.game.coins,before.game.coins+5);
    assert.equal(after.game.bloom.days['2027-01-04'].drawCoins,5);
    await p.reload();await pick(0);await p.waitForSelector('.fd-result');
    assert.deepEqual((await saved()).game,after.game);
    await p.clock.fastForward(40*60*1000);
    assert.equal(await p.locator('.fd-rate').innerText(),'1');
    await h('draw-next');await p.waitForSelector('.mb-meta');
    assert.equal((await saved()).game.bloom.run.round,1);
    await finish();
    const today=await saved();
    assert.equal(today.game.coins,after.game.coins+100);
    await m('start');await finish();
    assert.equal((await saved()).game.bloom.tickets,2);
    await m('stop');assert.equal(await p.locator('.ft-bonus').count(),0);await m('home');
    await h('open','draw');await h('draw-start');await p.waitForSelector('.fd-result');
    assert.equal(await p.locator('.fd-result .fl-actions button').count(),3);
    assert.equal(await p.locator('.fd-choices').count(),0);
    await shot('garden-draw');await h('draw-keep');await p.waitForSelector('.mb-entry');
    await p.evaluate(()=>GardenOffline.prepare());
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    // WebKit can reject offline emulation before dispatching a fetch event.
    // Refuse real requests on the private origin for all three engines.
    server.close();server.closeAllConnections();
    if(browser.browserType().name()!=='webkit')await context.setOffline(true);
    await p.reload();await pick(0);
    const hat=(await saved()).game.owned.includes('rainbowcrown')?'moonWitch':'rainbowcrown';
    await m('start');await finish();await draw(hat);
    await p.reload();await pick(0);await p.waitForSelector('.fd-result');
    await h('draw-wear');await p.waitForSelector('.fd-wearing');await h('draw-next');await p.waitForSelector('.mb-meta');
    const offline=await saved();
    assert.equal(offline.game.equipped.hat,hat);
    assert.equal(offline.game.bloom.run.round,4);
    assert.equal(offline.game.bloom.pending,undefined);
    await finish();await draw('cap',true);await h('draw-stop');
    await p.waitForSelector('.ft-bonus');
    const coins=(await saved()).game.bloom.days['2027-01-05'].drawCoins;
    assert.equal(await p.locator('.ft-summary .ft-earned b').first().innerText(),'900');
    assert.ok((await p.locator('.ft-bonus').innerText()).includes('あわせて '+(900+coins)));
    assert.deepEqual(errors,[]);
    console.log('PASS duplicates, JST rollover during receipt, banked tickets, normal draw and offline lesson → draw → reload → wear → next');
  }catch(error){
    await shot('failure');
    console.error((await p.locator('body').innerText()).slice(0,350));throw error;
  }finally{await context.close()}
}
(async()=>{
  const browser=await launch();
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    await run(browser);
  }finally{if(server.listening)server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
