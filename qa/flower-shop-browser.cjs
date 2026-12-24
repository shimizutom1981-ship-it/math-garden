// Fresh local contexts only. Operate the same buttons a child can use.
const {launch,mobile}=require('./flower-platform.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const folder=process.env.SCREEN_DIR;
if(folder)fs.mkdirSync(folder,{recursive:true});
const sizes=[360,390,820,1366];
async function run(browser,width){
  const p=await browser.newPage({viewport:{width,height:width<740?844:960},hasTouch:true,isMobile:mobile&&width<740,deviceScaleFactor:1});
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))});
  p.setDefaultTimeout(6500);
  const tap=async(a,id)=>{
    const el=p.locator('button[data-fl="'+a+'"]'+(id!=null?'[data-id="'+id+'"]':'')).first();
    await el.tap();
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    if(errors.length)throw Error(errors.join('\n'));
  };
  const select=(a,id)=>p.locator('[data-fl-select="'+a+'"]').selectOption(String(id));
  const shot=async name=>{
    const layout=await p.evaluate(()=>({
      scroll:document.body.scrollWidth-innerWidth,
      buttons:[...document.querySelectorAll('.fl-shop button,.fl-entry button,.fc-invite')].filter(
        el=>el.offsetWidth>0&&el.scrollWidth>el.offsetWidth+1).map(el=>el.innerText.slice(0,30))
    }));
    assert.deepEqual(layout,{scroll:0,buttons:[]},name+' '+JSON.stringify(layout));
    if(folder)await p.screenshot({path:folder+'/'+name+'-'+width+'.png',fullPage:true,animations:'disabled'});
  };
  const state=()=>p.evaluate(()=>game());
  const confirm=async(kind,id)=>{await tap('ask',kind);await tap('confirm',id)};
  const check=async(id,n=1)=>assert.equal(await p.locator('[data-fl="'+id+'"]').count(),n,id);
  try{
    await p.goto('http://127.0.0.1:4173/',{timeout:20000});
    await p.evaluate(()=>setNoListening(true));
    await p.locator('.profile-button').first().tap();
    await p.evaluate(()=>{game().coins=100;save();home()});
    await tap('open','shop');await shot('shop');
    await select('sort','rare');await tap('try','rainbowcrown');
    await shot('fitting');assert.equal(await p.locator('[data-fl="ask"][data-id="buy"]').isDisabled(),true);
    await tap('wish');await tap('back');
    await select('sort','catalog');
    await tap('try','flower');await tap('wish');await tap('first');await tap('back');
    await tap('home');await shot('wish');
    assert.deepEqual((await state()).bloom.wishes,['flower','rainbowcrown']);
    await tap('target');await confirm('buy','flower');
    await tap('use','flower');await check('ask',0);
    await tap('favorite');await tap('use','flower');await check('ask',0);
    await tap('favorite');await tap('use','flower');
    await tap('back');await tap('tab','wear');
    await tap('book-looks');await tap('book-new');
    await p.locator('#fc-name').fill('はな <あそび>');
    await tap('book-save',0);
    assert.equal(await p.locator('.fc-look strong').innerText(),'はな <あそび>');
    await tap('book-edit',0);await p.locator('#fc-name').fill('はなと いっしょ');await tap('book-rename',0);
    await tap('back');await tap('book-off');await tap('try','flower');await tap('ask','sell');
    assert.match(await p.locator('.fl-confirm').innerText(),/はなと いっしょ/);
    await shot('sell');await tap('cancel');assert.equal((await state()).coins,0);
    await confirm('sell','flower');
    const after=await state();
    assert.equal(after.coins,50);assert.ok(after.bloom.seen.includes('flower'));
    assert.equal(after.bloom.box.flower,50);
    await tap('tab','book');assert.match(await p.locator('.fc-head').innerText(),/1 \/ 288/);
    await tap('tab','wear');await tap('book-looks');await check('book-apply',0);
    await tap('try','flower');await confirm('recover','flower');await tap('back');await tap('book-apply',0);
    assert.equal((await state()).equipped.hat,'flower');
    assert.equal((await state()).coins,0);
    await tap('back');await tap('tab','shop');await tap('tab','exchange');
    await tap('try','cap');
    assert.equal(await p.locator('[data-fl=ask][data-id=exchange]').isDisabled(),true);
    await p.evaluate(()=>{game().bloom.petals=5;save();FlowerShop.show()});
    await confirm('exchange','cap');assert.equal((await state()).bloom.petals,0);
    await tap('back');await tap('back');
    await p.evaluate(()=>{
      const g=game();
      g.coins=7800;g.growth=3*54;
      g.bloom.xp=FlowerRewards.threshold(55);
      for(const i of FlowerCatalog.groups.flowers)if(i.id!=='plant'&&!FlowerStore.owns(g,i))FlowerStore.grant(g,i);
      for(const id of ['rainDress','rainWing','roundLens','wand','bookshelf','bear','bed','starlamp','starrug','nightroom','lagoon','checker','pinkroom','vanity','canopy','marble','sofa']){
        const i=FlowerCatalog.get(id);
        if(!FlowerStore.owns(g,i))FlowerStore.grant(g,i);
      }
      for(const id of ['rainDress','rainWing','roundLens','wand'])FlowerStore.wear(g,g,FlowerCatalog.get(id));
      friendState();save();FlowerShop.open('shop');
    });
    await select('category','furniture');await tap('try','plant');await confirm('buy','plant');
    await tap('festival','flowers');await shot('celebration');
    await tap('back');await tap('back');await tap('tab','book');
    await shot('book');
    await p.locator('.fc-unlocks summary').tap();await tap('festival','flowers');await tap('back');
    await p.locator('.fc-pickers summary').nth(1).tap();
    await shot('series');await tap('book-series','flowers');
    assert.equal(await p.locator('[data-fl-select=series]').inputValue(),'flowers');
    await tap('tab','wear');await tap('book-looks');await tap('book-new');await tap('book-save',1);await shot('looks');
    await select('friend','momo');await tap('book-apply',1);
    const withFriend=await state();
    assert.deepEqual(withFriend.friends.momo.equipped,withFriend.equipped);
    await tap('book-edit',0);await tap('book-remove',0);await tap('book-erase',0);
    assert.equal((await state()).bloom.looks.length,1);
    await tap('back');await select('friend','main');await tap('tab','room');
    assert.equal(await p.locator('[data-fl-select=sort]').inputValue(),'recent');
    await select('sort','catalog'); // The placement fixture uses the original first shelf.
    await tap('try','bed');await tap('use','bed');
    await tap('room-spot',1);await tap('try','bookshelf');await tap('use','bookshelf');
    await tap('room-move');await tap('room-spot',0);
    assert.deepEqual((await state()).life.placements.slice(0,2),['bookshelf','bed']);
    await tap('room-move');await tap('room-spot',2);await tap('room-store');
    assert.deepEqual((await state()).life.placements,['none','bed','none','none','none']);
    assert.ok((await state()).room.owned.includes('bookshelf'));
    await select('theme','princess');
    const before=await state();await shot('theme');
    assert.equal(before.room.wall,'garden');
    await tap('room-apply','princess');
    const arranged=await state();
    assert.equal(arranged.room.floor,'marble');assert.equal(arranged.room.wall,'pinkroom');
    assert.equal(arranged.coins,before.coins);
    assert.ok(arranged.life.album.find(m=>m.id==='room').photo.items.includes('canopy'));
    await tap('room-spot',3);await tap('try','plant');await tap('use','plant');
    await tap('room-spot',4);await tap('try','bear');await tap('use','bear');
    await shot('room');
    await tap('try','bear');await check('ask',0);await tap('back');
    await p.locator('.fr-edit summary').tap();await tap('room-reset','floor');
    assert.equal((await state()).room.floor,'none');
    await select('category','floor');await tap('try','lagoon');await tap('use','lagoon');
    await tap('pet');await shot('friends');
    await p.evaluate(()=>NiwatchiLife.act('tab','album',NiwatchiLife.token()));
    await p.waitForSelector('.nl-photo');
    assert.ok(await p.locator('.nl-photo [data-piece=rainDress]').count()>0);
    assert.ok(await p.locator('.nl-photo [data-piece=marble]').count()>0);
    await shot('album');
    assert.equal(await p.evaluate(()=>FlowerRewards.valid(game())),true);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'wishlist, filters, fitting, locked sale, looks, buyback, exchange, series, rooms, album');
  }catch(e){
    if(folder)await p.screenshot({path:folder+'/error-'+width+'.png',fullPage:true});
    console.error('While testing',width,errors,await p.locator('#app').innerText().then(s=>s.slice(0,200)));
    throw e;
  }finally{await p.close()}
}
(async()=>{
  const browser=await launch();
  try{for(const w of sizes)await run(browser,w)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
