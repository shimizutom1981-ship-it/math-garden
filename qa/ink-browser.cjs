
const {run,sizes,assert}=require('./studio-tools.cjs');
run(async({p,act,tap,resize,shot,profile,state,child})=>{
  const baseline=await profile();
  await act('studio');await shot('atelier');
  await tap('enter','write');await shot('kana');
  await tap('letter','あ');await p.waitForSelector('.ink-paper');
  let rect;
  async function draw(x,y,x2,y2){
    const paper=p.locator('.ink-paper');
    await paper.scrollIntoViewIfNeeded();
    rect=await paper.boundingBox();
    const xy=(i,j)=>[rect.x+i*rect.width/100,rect.y+j*rect.height/100];
    await p.mouse.move(...xy(x,y));await p.mouse.down();
    await p.mouse.move(...xy(x2,y2),{steps:9});await p.mouse.up();
  }
  for(const size of sizes){
    await resize(size);await shot('ink-'+size[0]);
  }
  await resize(sizes[0]);
  await draw(20,32,60,29);
  assert.match(await p.locator('.ink-steps b').innerText(),/2 \/ 3/);
  await tap('hide');assert.equal(await p.locator('.ink-word').isVisible(),false);
  await draw(50,19,50,79);await tap('color',1);await draw(63,42,36,77);
  await tap('compare');await shot('overlay');await tap('finish');
  assert.deepEqual((await state()).ink.chars,['あ']);
  await tap('tool','eraser');
  await p.locator('.ink-paper').scrollIntoViewIfNeeded();
  rect=await p.locator('.ink-paper').boundingBox();
  await p.touchscreen.tap(rect.x+rect.width*.5,rect.y+rect.height*.72);
  assert.equal((await state()).ink.pages.write.lines.length,2);
  await tap('undo');await tap('clear');assert.equal((await state()).ink.pages.write.lines.length,0);
  await tap('undo');assert.equal((await state()).ink.pages.write.lines.length,3);
  await tap('pick-page');await p.fill('#ink-find','やま');await tap('letter','山');
  await p.waitForSelector('.ink-paper');await shot('yama');
  await tap('pick-page');await tap('tab',7);
  await p.locator('[data-lab=letter].lab-glyph').last().tap();await p.waitForSelector('.ink-paper');
  await tap('pick-page');await tap('hub');await tap('enter','math');
  await shot('math-index');await tap('book','sub');await tap('newer');await tap('newer');
  await draw(23,30,65,30);await tap('compare');await shot('sub');await tap('finish');
  assert.deepEqual((await state()).ink.checked,['sub2']);
  await tap('pick-page');await tap('book','shape');await tap('tool','l');await draw(20,30,80,30);
  await tap('tool','c');await draw(50,50,75,50);await shot('shapes');
  assert.equal(await p.locator('.ink-dry circle').count(),1);

  // Exercise browser-generated touch and pen pointer streams in addition
  // to mouse drawing. A cancelled stroke must not be persisted.
  await tap('tool','p');
  const paper=p.locator('.ink-paper');
  await paper.scrollIntoViewIfNeeded();
  const area=await paper.boundingBox();
  const cdp=await p.context().newCDPSession(p);
  const pointers=()=>p.evaluate(()=>window.qaPointers);
  await paper.evaluate(el=>{
    window.qaPointers=[];
    el.addEventListener('pointerdown',e=>qaPointers.push(e.pointerType));
  });
  const point=x=>({x:area.x+x*area.width,y:area.y+x*.84*area.height});
  const drag=async (type,x)=>{
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[point(x)]:[]});
    // Model a stroke over several frames. A burst of moves within a
    // millisecond can be classified as a fling by Chromium, consuming
    // the next tap even when the intervening pen stroke is omitted.
    await p.waitForTimeout(50);
  };
  const lines=async()=>(await state()).ink.pages.math.lines.length;
  const base=await lines();
  await drag('touchStart',.15);await drag('touchMove',.42);await drag('touchCancel');
  assert.equal(await lines(),base);
  await drag('touchStart',.12);await drag('touchMove',.46);await drag('touchMove',.64);await drag('touchEnd');
  assert.equal(await lines(),base+1);
  for(const [type,x] of [['mousePressed',.19],['mouseMoved',.57],['mouseReleased',.67]]){
    await cdp.send('Input.dispatchMouseEvent',{type,pointerType:'pen',button:'left',buttons:type==='mouseReleased'?0:1,
      force:type==='mouseReleased'?0:.4,...point(x)});
  }
  assert.deepEqual(await pointers(),['touch','touch','pen']);
  assert.equal(await lines(),base+2);
  await cdp.detach();
  assert.equal(await profile(),baseline);
  // Require the first real tap after the pen to generate a native
  // click on the return button. No second tap or scripted activation.
  await p.locator('[data-lab=pick-page]').evaluate(el=>{
    window.qaReturn=[];
    for(const type of ['pointerdown','pointerup','click']){
      el.addEventListener(type,e=>qaReturn.push([e.type,e.pointerType,e.isTrusted]));
    }
  });
  await tap('pick-page');
  assert.deepEqual(await p.evaluate(()=>window.qaReturn),[
    ['pointerdown','touch',true],['pointerup','touch',true],['click','touch',true]
  ]);
  await tap('hub');await tap('home');
  await act('start');await act('next');await act('next');
  const before=await profile();await act('studio');await draw(20,30,75,65);
  await tap('lesson');assert.equal(await profile(),before);
  await act('studio');await shot('memo');assert.equal(await p.locator('.ink-dry>*').count(),1);
  await p.reload();await child(1);assert.equal(await state(),undefined);
  await p.evaluate(()=>showWelcome());await child(0);
  assert.deepEqual((await state()).ink.chars,['あ']);
  console.log('PASS stroke order, hide, compare, undo, eraser, tools, grades, scratchpad, isolated records and five viewports');
});
