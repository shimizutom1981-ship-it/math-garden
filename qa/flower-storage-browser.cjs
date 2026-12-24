// Use the real pre-flower JavaScript to generate a two-child family and an
// interrupted visit. Requires node preview.cjs and the pre-upgrade git object.
const {launch,mobile}=require('./flower-platform.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const previous=process.env.PREVIOUS_RELEASE||'0abf5118d3899e50a23d69ad05b250ff71a72419';
const url='http://127.0.0.1:4173/';
const key='kazunoniwa-v1';
function oldFamily(){
  const load=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run');
  const run=load(name=>name==='node:fs'?{readFileSync(file,encoding){
    return execFileSync('git',['show',previous+':'+file.replace('/./','/')],{encoding,maxBuffer:10000000});
  }}:require(name));
  const prepare=()=>{
    const p=person(),g=game(),a=avatarState(),r=roomState(),N=NiwatchiLife;
    p.name='ためし';data.profiles[1].name='もうひとり';
    g.growth=3*57+2;g.coins=3231;
    g.owned=SHOP.map(i=>i.id);
    const outfit=n=>Object.fromEntries(['hat','bow','badge','hand'].map(slot=>{
      const items=SHOP.filter(i=>i.slot===slot);
      return [slot,items[n%items.length].id];
    }));
    g.equipped=outfit(1);
    for(const [i,f] of FRIENDS.slice(1).entries())Object.assign(friendState(f.id),{equipped:outfit(i+2),growth:31+i});
    g.activeFriend='sora';
    r.owned=ROOM_ITEMS.map(i=>i.id);r.wall='nightroom';r.furniture='plant';
    const l=N.state(),later=N.trips[1],s=N.stories[0];
    l.placements=['plant','bed','sofa','bear',NiwatchiContent.gifts[0].id];
    Object.assign(l,{souvenirs:NiwatchiContent.gifts.map(i=>i.id),cooked:[N.recipes[0].id],
      dish:N.recipes[0].id,completed:[s.id],story:{id:N.stories[1].id,step:1,picks:[1]},
      trip:{id:later.id,step:2,picks:[0,1]}});
    a.accessory='bowblue';a.outfit='sailor';
    railState().cars=5;
    petRoom();home();parents();home();
    const b=p.learningPath=LearningPath.create({m:3,j:4,e:3,mode:'five'}),M=LearningPath;
    for(let i=0;i<500;i++){
      M.start(b,'2026-12-15');
      const c=b.current;
      if(c.phase!=='ask'){M.next(b);continue}
      if(b.visits===4&&b.slot===1&&c.n===2){
        c.q.help=true;c.q.hintLevel=1;
        break;
      }
      const task=M.question(b);
      if(!M.answer(b,c.q.input?task.answer:task.choices.indexOf(task.answer),'2026-12-15',true,2200))throw Error('Wrong');
      M.conclude(b,'2026-12-15');
    }
    if(!M.valid(b)||!b.current?.q?.help)throw Error('Invalid example');
    GardenTrail.place(b,'plus');
    const reading=GardenReading.blank();
    GardenReading.put(reading,'note','ひみつの したがき');
    p.studio={version:1,reading};
    data.noListening=true;data.sound=false;data.music=false;
    const gifts=['outfit','accessory'].flatMap(slot=>AVATAR_OPTIONS[slot]
      .filter(([id,,level=1])=>id!=='none'&&level<=mainPetLevel()).map(([id])=>slot+'/'+id));
    const other=data.profiles[1];
    other.game={growth:10,coins:57,owned:['crown'],equipped:{hat:'crown'},days:{}};
    if(!save())throw Error('Previous release could not write a record');
    return JSON.stringify({family:data,gifts});
  };
  return JSON.parse(run('('+String(prepare)+')()'));
}

const errors=[];
const stored=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const state=p=>p.evaluate(()=>person());
const pick=(p,n=0)=>p.locator('.profile-button').nth(n).click();
async function open(ctx){
  const p=await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(e.stack));
  await p.goto(url,{timeout:25000});
  await pick(p);
  return p;
}
const context=(browser,raw=null)=>browser.newContext({viewport:{width:390,height:844},isMobile:mobile,hasTouch:true,
  reducedMotion:'reduce',acceptDownloads:true,storageState:raw?{cookies:[],origins:[{
    origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}]}:undefined});
const restore=async(p,json)=>{
  await p.evaluate(()=>{home();parents()});
  await p.locator('[data-file=open]').click();
  const before=await stored(p);
  await p.locator('#restore').setInputFiles({name:'local.json',mimeType:'application/json',buffer:Buffer.from(json)});
  await p.locator('.file-summary').waitFor();
  assert.deepEqual(await stored(p),before);
  await p.locator('.file-confirm > summary').click();
  await p.locator('.file-confirm details summary').click();
  p.once('dialog',d=>d.accept());
  await p.locator('[data-mode=all]').click();
  await p.locator('#importStatus').filter({hasText:'記録を読み込みました'}).waitFor();
};
const fl=(p,a,id='')=>p.locator('[data-fl="'+a+'"]'+(id?'[data-id="'+id+'"]':'')).first().click();
const m=(p,a)=>p.locator('[data-month="'+a+'"]').first().click();
function matches(now,old,gifts){
  for(const key of Object.keys(old)){
    if(key!=='game')assert.deepEqual(now[key],old[key],'changed '+key);
  }
  const g=now.game,b=old.game,f=g.bloom;
  for(const key of Object.keys(b)){
    if(key==='room'){
      for(const k of Object.keys(b.room))assert.deepEqual(g.room[k],b.room[k],'changed room '+k);
    }else assert.deepEqual(g[key],b[key],'changed game '+key);
  }
  assert.ok(gifts.every(id=>f.avatarGifts.includes(id)));
  assert.ok([...b.owned,...b.room.owned].every(id=>f.protected.includes(id)&&f.seen.includes(id)));
  assert.equal(f.xp,57*(200+760)/2+Math.ceil(770*2/3));
  assert.equal(f.tickets,0);
  assert.ok(b.life.album.length>=5&&b.life.placements.length===5);
}
async function upgrade(browser){
  const {family,gifts}=oldFamily();
  const raw=JSON.stringify(family),old=family.profiles[0];
  const ctx=await context(browser,raw),p=await open(ctx);
  try{
    const first=await state(p);
    matches(first,old,gifts);
    const snapshot=await p.evaluate(async()=>(await GardenFiles.copies()).filter(r=>r.upgrade).map(r=>r.raw));
    assert.deepEqual(snapshot,[raw]);
    const checks=await p.evaluate(()=>{
      const N=NiwatchiLife,g=game(),S=FlowerStore;
      petRoom();N.act('tab','album',N.token());
      const n=document.querySelectorAll('.nl-photo').length;
      const was=g.activeFriend;
      const wearing=()=>Object.values(friendState().equipped).every(id=>document.querySelector('.nl-stage [data-piece="'+id+'"]'));
      const other=wearing();
      selectFriend('main');const worn=wearing()&&other;
      selectFriend(was);
      const check=g.bloom.protected.filter(id=>FlowerCatalog.get(id)).every(id=>!S.sell(g,FlowerCatalog.get(id)));
      home();
      return [n,worn,check,mainPetLevel(),N.capacity(),data.noListening,!!person().learningPath.current.q.help];
    });
    assert.deepEqual(checks,[old.game.life.album.length,true,true,58,5,true,true]);
    await p.evaluate(()=>showWelcome());await pick(p,1);
    const other=await state(p);
    assert.equal(other.game.growth,10);
    assert.equal(other.game.coins,57);
    assert.ok(other.game.bloom.protected.includes('crown'));
    assert.deepEqual(other.game.equipped,{hat:'crown'});
    for(let i=0;i<3;i++){
      await p.reload();await pick(p);
      const again=await state(p);
      matches(again,old,gifts);
      assert.deepEqual(again.game.bloom,first.game.bloom);
    }
    await m(p,'start');
    assert.deepEqual((await state(p)).learningPath.current,old.learningPath.current);
    await p.evaluate(()=>{
      const b=person().learningPath;
      for(let n=0;n<50&&b.visits===4;n++){
        const c=b.current;
        if(!c){document.querySelector('[data-month=start]').click();continue}
        if(c.phase!=='ask'){document.querySelector('[data-month=next]').click();continue}
        const t=LearningPath.question(b);
        if(c.q.input&&!c.q.help){
          document.querySelector('#path-answer').value=t.answer;document.querySelector('[data-month=check]').click();
        }else document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
      }
    });
    assert.equal(await p.evaluate(async()=>(await GardenFiles.copies()).filter(r=>r.upgrade).length),1);
    const after=await state(p);
    assert.equal(after.learningPath.visits,5);
    assert.equal(after.game.coins,old.game.coins+100);
    assert.equal(after.game.bloom.xp,first.game.bloom.xp+200);
    assert.equal(after.game.bloom.tickets,1);
    await m(p,'stop');await m(p,'home');
    await fl(p,'open','draw');await fl(p,'draw-start');
    await p.locator('.fd-result').waitFor();
    const received=await state(p);
    assert.ok(received.game.bloom.pending);
    await fl(p,'back');
    await p.locator('#parent').click();await p.locator('[data-file=open]').click();
    const [file]=await Promise.all([p.waitForEvent('download'),p.locator('[data-file=all]').click()]);
    const exported=fs.readFileSync(await file.path(),'utf8');
    assert.deepEqual(JSON.parse(exported).profiles[0].game,received.game);
    // Replace with pre-upgrade JSON, then restore the new style from IndexedDB.
    await restore(p,raw);
    const imported=await state(p);
    matches(imported,old,gifts);
    assert.deepEqual(imported.game.bloom,first.game.bloom);
    const before=await p.evaluate(async()=>(await GardenFiles.copies()).find(r=>r.before));
    assert.deepEqual(JSON.parse(before.raw).profiles[0].game,received.game);
    p.once('dialog',d=>d.accept());
    assert.equal(await p.evaluate(raw=>GardenFiles.apply(GardenFiles.parse(raw)),before.raw),true);
    assert.deepEqual((await state(p)).game,received.game);
    await p.reload();await pick(p);
    await fl(p,'open','draw');await p.locator('.fd-result').waitFor();
    assert.deepEqual((await state(p)).game.bloom,received.game.bloom);
    await fl(p,'draw-keep');await p.waitForSelector('.mb-entry');
    await restore(p,exported);
    assert.match(await p.locator('.ft-record').innerText(),/ガチャ券/);
    assert.deepEqual((await state(p)).game,received.game);
    assert.equal((await stored(p)).profiles[1].game.coins,57);
    assert.deepEqual(errors,[]);
    console.log('PASS',previous,'old lesson and all old goods,',gifts.length,'free avatar choices, two profiles, 3 restarts, JSON and IndexedDB with a pending draw');
  }finally{await ctx.close()}
}

async function failure(browser){
  const ctx=await context(browser),p=await open(ctx);
  const blocked=flag=>p.evaluate(on=>{
    window.failSave=on;
    window.writes=0;
  },flag);
  try{
    await p.evaluate(()=>{
      setNoListening(true);NiwatchiLife.sync();
      const g=game();
      g.coins=500;g.bloom.tickets=1;g.bloom.petals=10;
      save();home();
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='kazunoniwa-v1'){
          window.writes++;
          if(window.failSave)throw new DOMException('test','QuotaExceededError');
        }
        return write.call(this,key,value);
      };
    });
    const blockedAction=async(fn,selector='.fl-note')=>{
      const from=await state(p),before=await stored(p);
      await blocked(true);
      await fn();
      await p.locator(selector).filter({hasText:/できなかったよ/}).waitFor({state:'visible'});
      assert.equal(await p.evaluate(()=>window.writes),1);
      assert.deepEqual(await stored(p),before);
      assert.deepEqual(await state(p),from);
      assert.match(await p.locator('#storageWarning').innerText(),/保存/);
      await blocked(false);
    };
    const ask=async kind=>{await fl(p,'ask',kind);await fl(p,'confirm')};
    await fl(p,'open','shop');await fl(p,'try','cap');
    await blockedAction(()=>ask('buy'));
    await blockedAction(()=>ask('exchange'));
    await ask('buy');await p.waitForSelector('[data-fl=use]');
    assert.equal((await state(p)).game.coins,400);
    await blockedAction(()=>ask('sell'));
    await ask('sell');await p.waitForSelector('.fl-card[data-id=cap]');
    assert.equal((await state(p)).game.bloom.box.cap,50);
    await fl(p,'try','cap');await blockedAction(()=>ask('recover'));
    await fl(p,'back');await fl(p,'home');await fl(p,'open','draw');
    await blockedAction(()=>fl(p,'draw-start'));
    assert.equal(await p.locator('.fd-result,.fd-theatre').count(),0);
    // Select a furniture item through the same rarity-first draw.
    await p.evaluate(()=>{
      const L=FlowerLottery,draw=L.draw;
      const group=FlowerCatalog.pools.N.filter(i=>!game().bloom.seen.includes(i.id));
      const n=group.findIndex(i=>i.slot==='furniture');
      if(n<0)throw Error('No furniture');
      const rolls=[.1,(n+.5)/group.length];
      L.draw=g=>{L.draw=draw;return draw(g,()=>rolls.shift())};
    });
    await fl(p,'draw-start');await p.waitForSelector('.fd-result');
    const win=(await state(p)).game.bloom.pending;
    assert.equal((await state(p)).game.bloom.tickets,0);
    await blockedAction(()=>fl(p,'draw-use'));
    await fl(p,'draw-use');await p.waitForSelector('.fr-edit');
    const confirmed=(await stored(p)).profiles[0].game;
    assert.equal(confirmed.life.placements[0],win.id);
    assert.equal(confirmed.bloom.pending,undefined);
    assert.equal(confirmed.bloom.draws,1);
    // Cross the very last question with storage failing, then retry once.
    await fl(p,'home');await m(p,'start');
    await p.evaluate(()=>{
      const b=person().learningPath;
      for(let i=0;i<50;i++){
        const c=b.current;
        if(!c){document.querySelector('[data-month=start]').click();continue}
        if(c.phase!=='ask'){document.querySelector('[data-month=next]').click();continue}
        const t=LearningPath.question(b),index=t.choices.indexOf(t.answer);
        if(!c.q.review&&b.slot===1&&c.asked+1===c.max){
          window.lastChoice=index;return;
        }
        document.querySelector('[data-month=hint]')?.click();
        document.querySelector('[data-month=answer][data-i="'+index+'"]').click();
      }
      throw Error('Missing final question');
    });
    const final=await p.evaluate(()=>window.lastChoice);
    const answer=()=>p.locator('[data-month=answer][data-i="'+final+'"]').click();
    await blockedAction(answer,'.mb-page [role=alert]');
    assert.equal((await state(p)).game.bloom.tickets,0);
    await answer();await p.waitForSelector('.mb-end');
    const saved=(await stored(p)).profiles[0];
    assert.deepEqual([saved.learningPath.visits,saved.game.coins,saved.game.bloom.xp,saved.game.bloom.tickets],[1,550,200,1]);
    assert.equal(await p.evaluate(()=>window.writes),1);
    assert.deepEqual(await state(p),saved);
    assert.deepEqual(errors,[]);
    console.log('PASS quota failure and safe retry on purchase, exchange, sale, buyback, draw, placement and final answer');
  }finally{await ctx.close()}
}

async function tabs(browser){
  const ctx=await context(browser),p=await open(ctx);
  try{
    await p.evaluate(()=>{
      setNoListening(true);home();
      NiwatchiLife.sync();const g=game();
      g.coins=500;g.bloom.tickets=1;g.bloom.draws=7;
      FlowerStore.grant(g,FlowerCatalog.get('cap'));
      save();home();
    });
    const q=await open(ctx),both=fn=>Promise.all([p,q].map(fn));
    assert.ok(await p.evaluate(()=>!!navigator.locks?.request));
    const reload=async()=>{
      // Load in sequence so both tabs hold a snapshot of exactly the same family.
      for(const tab of [p,q]){await tab.reload();await pick(tab)}
      assert.deepEqual(await both(tab=>tab.evaluate(()=>GardenFiles.original===localStorage.getItem('kazunoniwa-v1'))),[true,true]);
    };
    const race=async(selector,prepare)=>{
      await reload();
      await both(prepare);
      // Queue both operations behind a shared lock before letting either proceed.
      await p.evaluate(async()=>{
        await new Promise(ready=>navigator.locks.request('kazunoniwa-v1',()=>new Promise(release=>{
          window.releaseTest=release;ready();
        })));
      });
      await both(tab=>tab.evaluate(sel=>{
        const el=document.querySelector(sel);
        if(!el||el.disabled)throw Error('Missing operation '+sel);
        for(let i=0;i<8;i++)el.click();
      },selector));
      await p.waitForFunction(async()=>(await navigator.locks.query()).pending.length>=2,undefined,{polling:20});
      const locks=await p.evaluate(async()=>(await navigator.locks.query()).pending.filter(x=>x.name==='kazunoniwa-v1').length);
      assert.equal(locks,2);
      await p.evaluate(()=>window.releaseTest());
      await both(tab=>tab.waitForFunction(selector=>{
        return !document.querySelector(selector)||document.querySelector('.fl-note')?.textContent.includes('できなかったよ');
      },selector));
      const stale=await both(tab=>tab.evaluate(()=>document.querySelector('#storageWarning').textContent));
      assert.equal(stale.filter(s=>s.includes('ほかの画面')).length,1);
      assert.equal((await both(tab=>tab.evaluate(()=>save()))).filter(Boolean).length,1);
      return (await stored(p)).profiles[0].game;
    };
    const transaction=kind=>race('[data-fl=confirm]',async tab=>{
      await fl(tab,'open','shop');await fl(tab,'try','cap');await fl(tab,'ask',kind);
    });
    const sale=await transaction('sell');
    assert.deepEqual([sale.coins,sale.bloom.box.cap,sale.owned.includes('cap')],[550,50,false]);
    const buyback=await transaction('recover');
    assert.deepEqual([buyback.coins,buyback.bloom.box,buyback.owned],[500,{},['cap']]);
    assert.deepEqual(await transaction('sell'),sale);
    const win=await race('[data-fl=draw-start]',async tab=>{
      await fl(tab,'open','draw');
      await tab.evaluate(()=>{
        const draw=FlowerLottery.draw;
        FlowerLottery.draw=g=>{
          const rolls=[.1,.999999];
          return draw(g,()=>rolls.shift());
        };
      });
    });
    assert.deepEqual([win.bloom.draws,win.bloom.tickets,win.bloom.petals,win.coins,win.owned,win.bloom.box],[8,0,1,555,[],{cap:50}]);
    assert.deepEqual(win.bloom.pending,{number:8,id:'cap',duplicate:true,coins:5,petals:1});
    await reload();await fl(p,'open','draw');
    assert.equal(await p.locator('[data-fl=draw-use]').isDisabled(),true);
    assert.match(await p.locator('.fd-result').innerText(),/もどす箱/);
    await fl(p,'draw-keep');await p.waitForSelector('.mb-entry');
    await fl(p,'open','shop');await fl(p,'try','cap');await fl(p,'ask','recover');await fl(p,'confirm');
    await p.waitForSelector('[data-fl=use]');
    assert.equal((await state(p)).game.coins,505);
    // The other tab still has an unacknowledged copy. It cannot reissue a result.
    await fl(q,'open','draw');await fl(q,'draw-book');
    await q.locator('.fl-note').filter({hasText:'できなかったよ'}).waitFor();
    assert.equal((await stored(q)).profiles[0].game.coins,505);
    // Repeat a correct answer from another tab, including the no-Web-Locks path.
    await fl(p,'back');await fl(p,'home');await m(p,'start');await m(p,'next');await m(p,'next');
    await reload();await both(tab=>m(tab,'start'));
    const answer=tab=>tab.evaluate(()=>{
      const t=LearningPath.question(person().learningPath);
      document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
    });
    await answer(p);
    const good=await stored(p);
    assert.ok(good.profiles[0].game.coins>505);
    await answer(q);assert.deepEqual(await stored(q),good);
    assert.ok(await q.locator('.mb-page [role=alert]').count());
    assert.equal((await state(q)).game.coins,505);
    await m(q,'home');
    await q.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
    await fl(q,'open','shop');await fl(q,'try','flower');await fl(q,'ask','buy');await fl(q,'confirm');
    await q.locator('.fl-note').filter({hasText:'できなかったよ'}).waitFor();
    assert.deepEqual(await stored(q),good);
    assert.deepEqual(errors,[]);
    console.log('PASS simultaneous sale / buyback / draw under Web Locks, sold duplicate, stale receipt, lesson and fallback tab');
  }finally{await ctx.close()}
}
async function practice(browser){
  const ctx=await context(browser),p=await open(ctx);
  try{
    await p.evaluate(()=>{
      setNoListening(true);Practice.configure(person(),null,true);
      // Reject just the payout, after the adaptive answers have been saved.
      window.denyCredit=false;
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='kazunoniwa-v1'&&window.denyCredit&&
          JSON.parse(v).profiles[0].game.coins>JSON.parse(localStorage.getItem(k)).profiles[0].game.coins)
          throw new DOMException('Test full storage','QuotaExceededError');
        return write.call(this,k,v);
      };
    });
    for(const [kind,pay] of [['math',10],['math',3],['jp',10],['en',10]]){
      const before=await state(p);
      await p.evaluate(kind=>{
        home();
        if(kind==='en')startEnglish();else start(recommendationFor(kind),true);
        window.denyCredit=true;
        for(let n=0;n<5;n++){
          const button=document.createElement('button');
          practiceClock.start-=2000;
          if(kind==='en'){
            const e=englishSession;
            englishAnswer(e.choices.findIndex(x=>x[0]===e.word[0]),button);englishAdvance();
          }else{
            answer(q.choices.indexOf(q.answer),button);advance();
          }
        }
      },kind);
      await p.getByRole('alert').filter({hasText:'ほぞん'}).waitFor();
      const failed=await state(p);
      assert.equal(failed.flowers,before.flowers);
      assert.equal(failed.game.coins,before.game.coins);
      assert.deepEqual(failed.game.days,before.game.days);
      assert.equal((await stored(p)).profiles[0].game.coins,before.game.coins);
      await p.evaluate(()=>{window.denyCredit=false});
      await p.getByText('もういちど ほぞん',{exact:true}).click();
      await p.evaluate(()=>{finish();englishFinish()});
      const after=await state(p);
      assert.equal(after.game.coins,before.game.coins+pay);
      assert.equal(after.flowers,before.flowers+1);
      assert.deepEqual(after.game.bloom,before.game.bloom);
      assert.equal(after.game.coins,(await stored(p)).profiles[0].game.coins);
    }
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:3,j:3,e:3});
      const M=LearningPath;
      while(b.visits<5){
        M.start(b,todayKey());
        const c=b.current;
        if(c.phase!=='ask'){M.next(b);continue}
        const t=M.question(b);
        M.answer(b,c.q.input?t.answer:t.choices.indexOf(t.answer),todayKey());
        M.conclude(b,todayKey());
      }
      save();home();
    });
    await m(p,'gro-exam');
    for(let i=0;i<5;i++){
      await m(p,'gro-skip');
      if(i<4)await m(p,'gro-next');
    }
    const old=await state(p);
    await p.evaluate(()=>{window.denyCredit=true});
    await m(p,'gro-next');
    await p.locator('.gro-trip [role=alert]').waitFor();
    assert.deepEqual(await state(p),old);
    assert.deepEqual((await stored(p)).profiles[0],old);
    await p.evaluate(()=>{window.denyCredit=false});
    await m(p,'gro-next');
    assert.equal((await state(p)).game.coins,old.game.coins+2);
    assert.deepEqual((await state(p)).game.bloom,old.game.bloom);
    await p.reload();await pick(p);await m(p,'gro-exam');await m(p,'gro-discard');
    assert.equal((await state(p)).game.coins,old.game.coins+2);
    assert.deepEqual(errors,[]);
    console.log('PASS rejected deposits and retry in all five-question sets and the adventure exam');
  }finally{await ctx.close()}
}
async function queued(browser){
  const ctx=await context(browser),p=await open(ctx);
  try{
    await p.evaluate(()=>{
      setNoListening(true);NiwatchiLife.state();game().bloom.tickets=1;save();home();
      Object.defineProperty(navigator,'locks',{configurable:true,value:{
        request:()=>Promise.reject(new DOMException('Denied by browser','SecurityError'))
      }});
    });
    await fl(p,'open','draw');
    const before=await stored(p);
    await fl(p,'draw-start');
    await p.locator('.fl-note').filter({hasText:'できなかったよ'}).waitFor();
    assert.deepEqual(await stored(p),before);
    assert.equal((await state(p)).game.bloom.tickets,1);
    // The old profile is left while the new lock request is still queued.
    await p.evaluate(()=>{
      navigator.locks.request=(_name,run)=>new Promise(resolve=>{
        window.finishQueue=()=>resolve(run());
      });
      document.querySelector('[data-fl=draw-start]').click();
      const picker=document.querySelector('#profile');
      picker.value='1';picker.dispatchEvent(new Event('change'));
      window.finishQueue();
      delete navigator.locks;
    });
    await p.waitForSelector('.fl-entry');
    assert.equal((await stored(p)).current,1);
    assert.equal((await state(p)).game.bloom.draws,0);
    assert.equal((await state(p)).game.bloom.tickets,0);
    assert.deepEqual((await stored(p)).profiles[0].game,before.profiles[0].game);
    await p.reload();await pick(p);
    assert.equal((await state(p)).game.bloom.tickets,1);
    assert.equal((await state(p)).game.bloom.draws,0);
    await fl(p,'open','draw');await fl(p,'draw-start');
    await p.locator('.fd-result').waitFor();
    assert.equal((await state(p)).game.bloom.tickets,0);
    assert.equal((await state(p)).game.bloom.draws,1);
    assert.deepEqual(errors,[]);
    console.log('PASS denied lock, child switch during queued draw, clean retry after reload');
  }finally{await ctx.close()}
}
// RUN ALL
(async()=>{
  const browser=await launch();
  try{await upgrade(browser);await failure(browser);await practice(browser);await tabs(browser);await queued(browser)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
