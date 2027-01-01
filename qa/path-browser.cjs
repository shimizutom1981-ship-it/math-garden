// Optional end-to-end check. Start node preview.cjs in another terminal.
// Requires Playwright and Chromium. Never connects to a user's browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message+e.stack?.slice(0,140)));
    p.on('response',r=>{if(r.status()>399)errors.push(r.status()+r.url())});
    p.setDefaultTimeout(7000);
    const tap=async sel=>p.locator(sel).first().tap(),view=()=>p.evaluate(()=>view);
    const shot=async n=>process.env.SCREEN_DIR&&p.screenshot({path:process.env.SCREEN_DIR+'/'+n+'.png'});
    const act=name=>tap('[data-month="'+name+'"]');
    const pick=async n=>p.locator('.profile-button').nth(n).tap();
    const get=()=>p.evaluate(()=>person().learningPath);
    const visit=async()=>{await p.goto('http://127.0.0.1:4173/');await p.waitForSelector('#welcome')};
    await p.addInitScript(()=>{
      window.spoken=[];
      if('speechSynthesis'in window)speechSynthesis.speak=u=>window.spoken.push(u.text);
    });
    await visit();
    await p.evaluate(()=>setNoListening(true));
    for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[844,390]]){
      await p.setViewportSize({width:w,height:h});
      assert.equal(await p.locator('#welcome button:visible').count(),2);
      await pick(0);
      assert.equal(await p.locator('.mb-entry button:visible').count(),1);
      assert.equal(await p.locator('.mb-more button:visible').count(),0);
      const rect=await p.locator('.mb-entry button').boundingBox();
      console.log('Home',w,h,rect.y+rect.height,'scrollWidth',await p.evaluate(()=>document.body.scrollWidth));
      await shot('entry'+w);
      assert.ok(rect.y+rect.height<=h);
      await p.evaluate(()=>showWelcome());
    }
    await p.setViewportSize({width:320,height:568});await pick(0);
    await tap('.mb-more summary');await tap('[data-rw="stroll"]');assert.equal(await view(),'forest');
    await tap('.fg-walk-top button');
    await tap('.mb-more summary');await tap('[data-rw="start"]');assert.equal(await view(),'quiz');await tap('.quiztop button');
    assert.match(await p.locator('.mb-promise').innerText(),/ひまわり/);
    await act('start');assert.equal(await view(),'month');
    await shot('berries');
    assert.equal(await p.locator('.mb-object').count(),3);
    const obj=p.locator('.mb-object').nth(1);
    const box=await obj.boundingBox();assert.ok(box.width>=48&&box.height>=48);
    await obj.tap();assert.equal(await obj.isDisabled(),true);
    await p.touchscreen.tap(box.x+10,box.y+10);
    assert.equal(await p.locator('.mb-object.marked').count(),1);
    assert.equal(await p.evaluate(()=>window.spoken.length),0);
    await p.reload();await pick(0);await act('start');
    assert.equal(await obj.locator('b').innerText(),'1');
    await act('next');assert.equal(await p.locator('.mb-object.marked').count(),3);
    await shot('numbered');await act('next');
    await shot('firstQ');
    const wrong=await p.evaluate(()=>{const t=LearningPath.question(person().learningPath);return t.choices.findIndex(x=>x!==t.answer)});
    await tap('[data-i="'+wrong+'"]');
    assert.equal(await p.locator('.mb-choice:enabled').count(),0);
    assert.equal(await p.locator('.mb-object.point').count(),1);
    await tap('.mb-object.point');
    assert.equal(await p.locator('.mb-object.marked').count(),1);
    await p.locator('.mb-choice:enabled').first().waitFor({state:'visible'});
    assert.equal(await p.locator('.mb-choice.miss:disabled').count(),1);
    await shot('numberHint');
    let before=await get();assert.ok(before.current.q.help);
    await act('home');await p.evaluate(()=>showWelcome());await pick(1);assert.equal(await get(),undefined);
    await tap('#parent');await tap('.mb-report summary');
    for(const k of ['m','j','e'])await p.selectOption('#mb-'+k,'3');
    await shot('parent');await act('settings');await tap('.mb-report [onclick="home()"]');
    assert.equal((await get()).mode,'auto');
    await act('start');await shot('upper');await act('next');await act('next');await shot('upperQ');
    const other=await get();assert.equal(other.current.id,'sum1000');
    assert.equal(await p.evaluate(()=>window.spoken.length),0);
    await p.reload();await pick(0);await act('start');assert.deepEqual(await get(),before);
    const base=await p.evaluate(()=>JSON.stringify([person().stats,person().tileCycle,game().coins,person().flowers]));
    const once=await p.evaluate(()=>{
      const tap=n=>document.querySelector('[data-month="'+n+'"]').click();
      let i=0;
      while(person().learningPath.lessons<2&&i++<100){
        const b=person().learningPath,c=b.current;
        if(!c){tap('start');continue}
        if(c.phase==='ask'){
          const t=LearningPath.question(b);
          document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
        }else tap('next');
      }
      return [person().stats,person().tileCycle,game().coins,person().flowers];
    });
    const prior=JSON.parse(base);assert.deepEqual(once.slice(0,2),prior.slice(0,2));assert.equal(once[2],prior[2]+100);assert.equal(once[3],prior[3]+1);
    await shot('firstFlower');
    assert.match(await p.locator('h1').innerText(),/ひまわり/);
    assert.doesNotMatch(await p.locator('.mb-end').innerText(),/こたえは/);
    await act('stop');await act('home');await shot('bloom');
    assert.match(await p.locator('.mb-bloom').getAttribute('aria-label'),/ひまわり/);
    assert.match(await p.locator('.mb-promise').innerText(),/チューリップ/);
    await tap('.mb-bloom');
    assert.equal(await p.locator('.rw-soil [aria-label*="ひまわり"]').count(),1);
    await tap('.rw-top [data-rw="home"]');
    await p.reload();await pick(0);assert.equal(await p.evaluate(()=>game().coins),once[2]);assert.equal((await get()).lessons,2);
    await p.evaluate(()=>showWelcome());await pick(1);await act('start');assert.deepEqual(await get(),other);
    // Advance the curricular date only. All 20 visits earn the same real JST day's 1x, 2x, then 3x.
    const stats=await p.evaluate(()=>{
      let n=0,over=[],ss=new Set();
      const tap=name=>document.querySelector('[data-month="'+name+'"]').click();
      const b=person().learningPath;
      const real=Date.now,realKey=todayKey;let now=real();Date.now=()=>now;
      todayKey=()=>new Date(Date.UTC(2026,11,18+LearningPath.progress(b).visit)).toISOString().slice(0,10);
      while(b.lessons<50&&n++<1200){
        const c=b.current;
        if(!c){tap('start');continue}
        if(document.body.scrollWidth>innerWidth)over.push([c.id,c.phase,document.body.scrollWidth]);
        if(c.phase==='ask'){
          now+=1500;
          const t=LearningPath.question(b);ss.add(c.q.id);
          if(c.q.input&&!c.q.help){const input=document.querySelector('#path-answer');input.value=t.answer;input.dispatchEvent(new Event('input',{bubbles:true}));tap('check');continue}
          document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
        }else tap('next');
      }
      Date.now=real;todayKey=realKey;
      return [b.lessons,b.recent.reduce((n,d)=>n+d.n,0),game().coins,ss.size,over.slice(0,4),document.body.innerText.slice(0,140)];
    });
    console.log('Advanced path',stats,errors);
    assert.equal(stats[0],50);assert.ok(stats[1]>=200&&stats[1]<=240);
    assert.equal(stats[2],5700);assert.ok(stats[3]>=14);assert.deepEqual(stats[4],[]);
    assert.equal(await p.locator('.unit-nudge').count(),1);
    await shot('finished');
    assert.equal(await p.locator('.mb-bouquet svg').count(),20);
    assert.doesNotMatch(await p.locator('.mb-end').innerText(),/こたえは/);
    await act('stop');await act('home');assert.match(await p.locator('.mb-bloom').getAttribute('aria-label'),/すずらん/);
    const stock=await p.evaluate(()=>person().rainbow.stock);
    assert.deepEqual(stock,[5,5,5,5,0]);await act('start');assert.equal((await get()).visits,20);
    assert.match(await p.locator('.mb-top').innerText(),/21かいめ/);await shot('visit21');
    await p.evaluate(()=>{
      const b=person().learningPath;
      const tap=name=>document.querySelector('[data-month="'+name+'"]').click();
      for(let i=0;i<100&&b.visits===20;i++){
        const c=b.current;
        if(!c){tap('start');continue}
        if(c.phase!=='ask'){tap('next');continue}
        const t=LearningPath.question(b);
        if(c.q.input&&!c.q.help){const input=document.querySelector('#path-answer');input.value=t.answer;input.dispatchEvent(new Event('input',{bubbles:true}));tap('check');continue}
        document.querySelector('[data-i="'+t.choices.indexOf(t.answer)+'"]').click();
      }
    });
    assert.equal((await get()).visits,21);assert.equal(await p.evaluate(()=>game().coins),6000);
    await act('stop');await act('home');await tap('.mb-tools summary');await tap('#listeningMode');assert.equal(await p.evaluate(()=>data.noListening),false);
    // Test a fresh advanced lesson with speech intercepted locally.
    await p.evaluate(()=>{
      data.sound=true;
      const b=person().learningPath=LearningPath.create({m:3,j:3,e:3});
      for(const id of LearningPath.scope(b,'m').slice(0,5))b.records[id]={passed:true,points:1,samples:[]};
      save();home();
    });
    const answerKey=()=>p.evaluate(()=>{const t=LearningPath.question(person().learningPath);return t.choices.indexOf(t.answer)});
    await act('start');await act('next');await act('next');
    assert.doesNotMatch(await p.locator('.mb-visual').innerText(),/÷/);
    const key=await answerKey();
    await tap('[data-i="'+(key+1)%3+'"]');
    await shot('groups');
    assert.ok(await p.locator('.mb-group').count()>=3);
    const paused=await p.evaluate(()=>{
      document.querySelectorAll('.mb-choice').forEach(el=>el.click());
      return person().learningPath.current.q.wrong.length;
    });
    assert.equal(paused,1);
    await tap('[data-i="'+key+'"]');
    assert.match(await p.locator('.mb-solution').innerText(),/÷/);
    assert.equal((await get()).current.independent,0);
    await shot('solution');
    const nextRect=await p.locator('[data-month="next"]').boundingBox();
    assert.ok(nextRect.y+nextRect.height<=568,'Immediate forward within reach at 320px');
    await act('next');assert.equal((await get()).current.phase,'ask');
    await act('home');
    await p.evaluate(()=>{
      delete game().bloom.run; // Replace the synthetic visit and its ledger together.
      person().learningPath=LearningPath.create({m:0,j:0,e:0});
      save();home();
    });
    await act('start');await tap('.mb-object');
    if(await p.evaluate(()=>'speechSynthesis' in window)){
      assert.equal(await p.evaluate(()=>window.spoken.at(-1)),'いち');
    }
    await act('next');await act('next');await act('hint');
    if(await p.evaluate(()=>'speechSynthesis' in window)){
      assert.match(await p.evaluate(()=>window.spoken.at(-1)),/さわって/);
    }
    await tap('[data-i="'+(await answerKey())+'"]');
    await p.waitForFunction(()=>person().learningPath.current.phase==='ask',{},{timeout:1800});
    assert.equal((await get()).current.asked,1);
    await act('home');
    // Simulate an old device mid-lesson with already counted objects.
    await p.evaluate(()=>{
      const b=person().learningPath;
      const c=b.current;delete c.attempts;delete c.support;delete c.bridge;
      person().monthBook={v:1,round:2,levels:{m:0,j:0,e:0},current:c,memory:b.memory,week:b.week,wide:false,done:[]};
      delete person().learningPath;save();home();
    });
    const old=await p.evaluate(()=>person().monthBook);
    await p.reload();await pick(1);await act('start');
    assert.equal((await get()).visits,20);assert.deepEqual((await get()).current.q,old.current.q);
    await act('home');assert.deepEqual(await p.evaluate(()=>person().monthBook),old);
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:6,j:4,e:5});
      for(const id of ['fracMul','fracDiv'])b.records[id]={passed:true,points:1,samples:[]};
      b.records.ratio={days:1,points:1,samples:[]};save();home();
    });
    await act('start');assert.equal((await get()).current.id,'ratio');
    await tap('[data-key="7"]');await tap('[data-key="back"]');await tap('[data-key="3"]');await shot('ratio');
    const hintBox=await p.locator('[data-month="hint"]').boundingBox();
    assert.ok(hintBox.y+hintBox.height<=568,'Hint and keypad at 320px');
    await p.reload();await pick(1);await act('start');
    assert.equal(await p.inputValue('#path-answer'),'3');
    const val=await p.evaluate(()=>LearningPath.question(person().learningPath).answer);
    await p.fill('#path-answer',val.replace(/[0-9]/g,d=>String.fromCharCode(d.charCodeAt(0)+65248)));
    await act('check');assert.equal((await get()).current.phase,'right');await act('home');
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:6,j:4,e:6});
      b.visits=1;b.slot=1;b.session='mes';b.lessons=3;
      for(const id of LearningPath.scope(b,'e').slice(0,-1))b.records[id]={passed:true,points:1,samples:[]};
      b.records.enSpelling2={days:1,points:1,samples:[]};save();home();
    });
    await act('start');assert.equal((await get()).current.id,'enSpelling2');await shot('spelling');
    const spelling=await p.evaluate(()=>LearningPath.question(person().learningPath).answer);
    assert.equal(await p.locator('.unit-copy b').innerText(),spelling);
    for(const letter of spelling.toLowerCase())assert.equal(await p.locator('[data-key="'+letter+'"]').count(),1);
    await tap('[data-key="'+spelling[0].toLowerCase()+'"]');
    assert.equal(await p.inputValue('#path-answer'),spelling[0]);
    await p.fill('#path-answer','?');await p.press('#path-answer','Enter');
    assert.equal((await get()).current.q.help,true);
    await tap('[data-i="'+(await answerKey())+'"]');assert.equal((await get()).current.independent,0);
    await act('home');await tap('#parent');await shot('progress');
    assert.equal(await p.locator('.path-grades progress').count(),5);
    const original=await get(),coins=await p.evaluate(()=>game().coins);
    await tap('.unit-index>summary');
    assert.equal(await p.inputValue('#unit-grade'),'4');
    await p.selectOption('#unit-grade','1');
    await p.selectOption('#unit-stage','2');
    await tap('.unit-subject>summary');
    await tap('.unit-item input');
    assert.match(await p.locator('#unit-count').innerText(),/1 \//);
    await shot('units');
    await p.reload();await pick(1);await tap('#parent');await tap('.unit-index>summary');
    await p.selectOption('#unit-grade','1');
    assert.ok(await p.locator('.unit-item input').first().isChecked());
    assert.equal(await p.inputValue('#unit-stage'),'2');
    assert.deepEqual(await get(),original);
    assert.equal(await p.evaluate(()=>game().coins),coins);
    await p.evaluate(()=>showWelcome());await pick(0);
    assert.equal(await p.evaluate(()=>person().unitActivities),undefined);
    await p.evaluate(()=>showWelcome());await pick(1);await tap('#parent');await tap('.unit-index>summary');
    for(let grade=1;grade<=6;grade++){
      await p.selectOption('#unit-grade',String(grade));
      assert.ok(await p.evaluate(()=>{
        document.querySelectorAll('#unit-content details').forEach(d=>d.open=true);
        return document.body.scrollWidth<=innerWidth;
      }),'grade '+grade);
    }
    await p.evaluate(()=>{
      const b=person().learningPath=LearningPath.create({m:3,j:3,e:3});
      b.records.sum1000={passed:true,points:1,samples:[]};
      b.records.diff1000={days:1,points:1,samples:[]};save();home();
    });
    await act('start');assert.equal(await p.locator('.path-column').count(),1);await shot('columns');
    const difference=await p.evaluate(()=>LearningPath.question(person().learningPath).answer);
    for(const digit of difference)await tap('[data-key="'+digit+'"]');
    await act('check');assert.equal((await get()).current.phase,'right');
    // Check the acoustic mode, readable transcript and full fallback without sound.
    const example=async(id,index,mute=false)=>{
      await p.evaluate(({id,index,mute})=>{
        setNoListening(mute);data.sound=true;
        delete game().bloom.run; // Each worked example has a fresh synthetic book.
        const M=LearningPath,{k,g}=M.byId[id],b=person().learningPath=M.create({[k]:g,mode:'five'});
        b.visits=k==='g'?3:k==='j'?0:1;
        b.session=M.schedule(b.visits,true);b.slot=b.session.indexOf(k);
        for(const key of M.scope(b,k)){
          if(key===id)break;
          b.records[key]={passed:true,samples:[],points:1};
        }
        M.start(b,todayKey());M.next(b);M.next(b);
        b.current.q.index=index;home();
      },{id,index,mute});
      await act('start');
      assert.equal((await get()).current.id,id);
    };
    if(await p.evaluate(()=>'speechSynthesis' in window)){
      await example('like3',0);
      assert.equal(await p.locator('.unit-audio button[data-month="hear"]').count(),3);
      assert.equal(await p.locator('.unit-listen [lang="en"]').isVisible(),false);
      await shot('conversation');
      const original=await get();await act('hear');
      assert.equal(await p.evaluate(()=>window.spoken.at(-1)),await p.evaluate(()=>LearningPath.question(person().learningPath).choices[0]));
      assert.deepEqual(await get(),original);
      await act('script');
      assert.equal(await p.locator('.unit-listen [lang="en"]').isVisible(),true);
      await tap('[data-i="'+(await answerKey())+'"]');assert.equal((await get()).current.phase,'right');
      await example('sounds1',5);
      const neutral=await p.evaluate(()=>window.spoken.at(-1));
      assert.match(neutral,/しかく/);assert.doesNotMatch(neutral,/おちゃ/);
      await act('listen');assert.equal(await p.evaluate(()=>window.spoken.at(-1)),neutral);
      await shot('kana');
      await act('hint');await act('hint');await act('listen');
      assert.doesNotMatch(await p.evaluate(()=>window.spoken.at(-1)),/おちゃ/);
      await tap('[data-i="'+(await answerKey())+'"]');await act('listen');
      assert.match(await p.evaluate(()=>window.spoken.at(-1)),/おちゃ/);
    }
    if(await p.evaluate(()=> 'speechSynthesis' in window)){
      for(const id of ['head','enInformationDialog0']){
        const index=await p.evaluate(id=>PathTopics[id].size,id);
        await example(id,index);
        assert.equal(await p.locator('[data-month=hear]').count(),3);
        const untouched=await get(),i=await answerKey();
        await tap('[data-month=hear][data-option="'+i+'"]');
        assert.equal(await p.evaluate(()=>window.spoken.at(-1)),id==='head'?'さくら':'Three.');
        assert.deepEqual(await get(),untouched);
        const button=await p.locator('[data-month=hint]').boundingBox();
        assert.ok(button.y+button.height<=568,'Audio choices and first hint within reach at 320px, '+id);
        await shot(id+'Sounds');
      }
    }
    await example('can4',0,true);
    assert.equal(await p.locator('.unit-audio').count(),0);
    assert.match(await p.locator('.mb-visual').innerText(),/Can you swim/);
    if(process.env.SCREEN_DIR){
      for(const [id,i] of [['symbols3',9],['band5',22],['abacus3',12],['atlas4_0',0],['net4',6]]){
        await example(id,i,true);
        if(id==='atlas4_0')await act('hint');
        await shot(id);
      }
    }
    // View an actual worked example, then reload after asking for more help.
    await example('unlike',0,true);
    await p.evaluate(()=>{const c=person().learningPath.current;c.phase='guide';delete c.q;save();home()});
    await act('start');await act('next');
    assert.match(await p.locator('.mb-visual').innerText(),/1\/2.*1\/3/);
    assert.equal(await p.locator('.tutor-bars b').count(),5);
    assert.match(await p.locator('.mb-why').innerText(),/3\/6＋2\/6/);
    await shot('fractionHelp');await act('next');
    await example('unlike',0,true);
    await act('hint');assert.doesNotMatch(await p.locator('.tutor-hint').innerText(),/5\/6/);
    await act('hint');assert.equal(await p.locator('.tutor-dim').count(),1);
    assert.equal(await p.locator('.mb-choice:enabled').count(),2);
    const beforeResume=await get();await shot('twoLeft');
    await p.reload();await pick(1);await act('start');assert.deepEqual(await get(),beforeResume);
    await act('hint');assert.match(await p.locator('.tutor-hint').innerText(),/5\/6/);
    assert.equal(await p.locator('[data-month="hint"]').count(),0);
    await tap('[data-i="'+(await answerKey())+'"]');
    assert.equal((await get()).current.q.ok,false);await p.waitForTimeout(1300);
    assert.equal((await get()).current.phase,'right');
    for(const index of [0,12]){
      await example('remainder',index,true);await act('hint');await act('hint');
      await tap('[data-i="'+await answerKey()+'"]');
      const footer=await p.locator('.mb-feedback').innerText();
      if(index===0)assert.match(footer,/2＋1＝3台/);
      else {assert.match(footer,/2袋/);assert.doesNotMatch(footer,/＋1|台/)}
      await shot('remainder'+index);
    }
    await example('plantWater6',1,true);await act('hint');
    assert.match(await p.locator('.tutor-hint').innerText(),/土の中/);await shot('root');
    await example('enSpelling2',1,true);await act('hint');await act('hint');
    assert.match(await p.locator('.tutor-hint').innerText(),/Wed/);await shot('spelling');
    await act('home');await tap('#parent');await tap('.unit-index summary');
    await p.selectOption('#unit-grade','1');
    const sampleState=await get();
    const menu=p.locator('.unit-sample').filter({has:p.locator('[data-month=sample]')}).first();
    await menu.evaluate(el=>{el.closest('.unit-subject').open=true;el.open=true});
    await menu.locator('[data-month=sample]').tap();
    assert.match(await menu.locator('.tutor-sample').innerText(),/応用　2/);
    assert.deepEqual(await get(),sampleState);
    console.log('PASS worked example, progressive help, reload, guided correction and ungraded family examples');
    // On the narrowest viewport, render a long example of every topic.
    // Use a new synthetic profile state for each, without visiting any remote URL.
    const layout=await p.evaluate(()=>{
      const M=LearningPath,G=GardenTutor,bad=[],asked=[];
      let added=0;
      setNoListening(true);
      const tap=name=>document.querySelector('[data-month="'+name+'"]').click();
      const inspect=(id,step)=>{
        const box=document.querySelector('.mb-lesson');
        if(!box||document.body.scrollWidth>innerWidth||box.scrollWidth>box.clientWidth+1)
          bad.push([id,step,document.body.scrollWidth,box?.scrollWidth,box?.clientWidth]);
      };
      for(const [id,{k,g}] of Object.entries(M.byId)){
        const b=person().learningPath=M.create({[k]:g,mode:'five'});
        b.visits=k==='g'?3:1;b.session=M.schedule(b.visits,true);
        if(k==='j'){b.visits=0;b.session='mj'}
        b.slot=b.session.indexOf(k);
        for(const prev of M.scope(b,k)){
          if(prev===id)break;
          b.records[prev]={passed:true,samples:[],points:1};
        }
        M.start(b,todayKey());
        if(b.current.id!==id)throw Error('Unexpected topic '+id);
        home();tap('start');inspect(id,'guide');tap('next');inspect(id,'reveal');tap('next');
        const bank=PathTopics[id];let max=0;
        for(let i=0;i<bank.size;i++){
          const t=bank.make(i),n=t.art.length+t.text.length+t.choices.join('').length;
          if(n>max){max=n;b.current.q.index=i}
        }
        home();tap('start');inspect(id,'ask');tap('hint');inspect(id,'hint');
        if(!document.querySelector('.mb-choice'))throw Error(id);
        tap('hint');inspect(id,'hint2');tap('hint');inspect(id,'answer');
        Object.assign(b.current.q,{index:bank.size,help:false,hintLevel:0,input:null});
        home();tap('start');inspect(id,'challenge');
        for(let j=0;j<3;j++)tap('hint');
        inspect(id,'reason');
        for(let i=1;!id.startsWith('kanjiSet')&&i<G.size(id);i++){
          b.current.q={id,index:bank.size+i,seed:42,wrong:[],help:false};
          home();tap('start');inspect(id,'variant'+i);
          if(!document.querySelector('.case-kind'))throw Error('Missing case '+id+'/'+i);
          tap('hint');inspect(id,'variant-help'+i);
          added++;
        }
        asked.push(id);
      }
      return [asked.length,bad,added];
    });
    assert.deepEqual(layout[1],[]);
    assert.equal(layout[2],1387);
    console.log('PASS narrow layout on',layout[0],'themes and',layout[2],'variants including hints');
    assert.deepEqual(errors,[]);
    console.log('PASS lesson endpoints, cross-profile resume, first completion, migration, typing, old paths and 21 full sessions, no horizontal scrolling');
  } finally { await browser.close() }
})()
