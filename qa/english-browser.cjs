
// Only use Chromium's synthetic audio source. No personal audio or records.
const {run,assert,sizes}=require('./studio-tools.cjs');
run(async({p,tap,find,act,child,resize,profile,state,shot})=>{
  const baseline=await profile();
  const page=async(k,id=k+'1')=>{await tap('topic',k);await tap('begin',id)};
  const done=async()=>{await tap('select');await tap('places')};
  const waitAudio=async()=>p.waitForFunction(()=>document.querySelector('.en-status')?.textContent.includes('もういちど'));
  const slug=async()=>p.evaluate(()=>person().studio.english.latest);
  const answer=async()=>{
    const n=await p.evaluate(()=>{
      const s=person().studio.english,r=s.runs[s.latest];
      return GardenEnglish.choices(r).indexOf(GardenEnglish.card(r).answer);
    });
    await tap('choose',n);
  };
  await act('studio');await tap('enter','english');
  for(const size of sizes){await resize(size);await shot('english-'+size[0])}
  await resize(sizes[0]);
  await page('walk');await shot('walk');
  await tap('choose',0);await tap('choose',1);await shot('walk-ok');
  assert.equal((await state()).english.read[1],0);
  await tap('next');await answer();await done();
  await page('shop');await shot('shop');await answer();await shot('shop-got');
  await tap('next');await answer();await tap('next');await answer();await tap('next');await shot('basket');
  assert.deepEqual((await state()).english.finished,['shop1']);
  await tap('places');await page('cook');await answer();await tap('next');await shot('cook');await done();
  await page('read','read6');await shot('eng-read');await answer();await tap('next');await answer();await done();
  await page('spell');await tap('letter','c');await tap('letter','a');await shot('spell');
  await p.reload();await child(0);await act('studio');await tap('enter','english');await tap('begin','spell1');
  assert.equal(await p.locator('#en-word').inputValue(),'ca');
  await tap('letter','t');await tap('check');assert.deepEqual((await state()).english.spell,[1,1]);
  await done();await page('chat');await shot('chat');await tap('choose',1);await tap('said');
  assert.equal(await find('open-mic').count(),0);
  assert.equal((await state()).english.said,1);await done();
  assert.deepEqual((await state()).english.listen,[0,0]);
  await p.evaluate(()=>{setNoListening(false);data.sound=true;data.music=false;refresh()});
  await page('walk','walk3');await waitAudio();
  assert.equal(await p.locator('.en-prompt .en-line').count(),0);
  await answer();assert.deepEqual((await state()).english.listen,[1,1]);await tap('next');
  await tap('words');await answer();assert.deepEqual((await state()).english.listen,[1,1]);
  await done();await page('chat','chat2');await waitAudio();await tap('choose',0);
  await tap('open-mic');assert.equal(await p.evaluate(()=>captures.length),0);
  await tap('record');await find('stop-rec').waitFor();
  await p.waitForFunction(()=>captures[0]?.getTracks()[0].readyState==='live');
  await p.waitForTimeout(740);await tap('stop-rec');await find('own').waitFor();
  await p.waitForFunction(()=>captures[0].getTracks().every(t=>t.readyState==='ended'));
  await shot('microphone');await tap('own');
  await p.waitForFunction(()=>document.querySelector('.en-status')?.innerText.includes('じぶんの こえ'));
  await tap('model');await find('compared').waitFor();await tap('compared');
  assert.equal((await state()).english.compared,1);
  await tap('next');assert.equal(await p.evaluate(()=>activeURLs.size),0);
  await tap('words');await tap('choose',1);await tap('open-mic');
  await p.evaluate(()=>window.deny=true);await tap('record');
  await p.getByText('マイクが つかえなかったよ。',{exact:false}).waitFor();
  await p.evaluate(()=>window.deny=false);
  await tap('record');await find('stop-rec').waitFor();
  await p.evaluate(()=>showWelcome());await child(1);
  assert.equal(await state(),undefined);
  assert.ok(await p.evaluate(()=>captures.every(c=>c.getTracks().every(t=>t.readyState==='ended'))));
  await p.evaluate(()=>showWelcome());await child(0);
  assert.equal(await profile(),baseline);
  assert.equal(await slug(),'chat2');
  assert.ok(await p.evaluate(()=>!JSON.stringify(person().studio).includes('blob:')&&!JSON.stringify(person().studio).includes('base64')));

  await act('studio');await tap('enter','english');await tap('begin','chat2');
  await tap('open-mic');await p.evaluate(()=>window.delay=true);
  const pending=await p.evaluate(()=>captures.length);
  await tap('record');await p.waitForFunction(()=>window.permit);
  await tap('close-mic');await p.evaluate(()=>{window.permit();window.delay=false});
  await p.waitForFunction(n=>captures[n]?.getTracks().every(t=>t.readyState==='ended'),pending);
  assert.equal(await find('own').count(),0);
  await tap('open-mic');await tap('record');await find('stop-rec').waitFor();
  await find('own').waitFor({timeout:13000});
  assert.equal(await p.evaluate(()=>activeURLs.size),1);
  await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
  assert.equal(await p.evaluate(()=>activeURLs.size),0);
  assert.equal(await find('own').count(),0);
  const decoded=await p.evaluate(async()=>{
    const ctx=new AudioContext(),done=new Set();
    try{
      for(const id of Object.keys(GardenEnglishData.sets)){
        const pack=await GardenVoice.load(id);
        for(const [k,v] of Object.entries(pack)){
          const b=await ctx.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer);
          if(b.duration<.45||b.duration>25||!b.getChannelData(0).some(x=>x>.08))throw Error(k);
          done.add(k);
        }
      }
    }finally{await ctx.close()}
    return done.size;
  });
  assert.equal(decoded,166);
  console.log('PASS English scenes, audio, text alternative, spoken reflection, spelling, permission denied and media cleanup');
},{
  args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'],
  init:()=>{
    window.captures=[];window.activeURLs=new Set();
    if(!navigator.mediaDevices)return;
    const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async c=>{
      if(window.delay)await new Promise(resolve=>window.permit=resolve);
      if(window.deny)throw new DOMException('no','NotAllowedError');
      const stream=await get(c);captures.push(stream);return stream;
    };
    const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
    URL.createObjectURL=b=>{const url=create(b);activeURLs.add(url);return url};
    URL.revokeObjectURL=url=>{activeURLs.delete(url);revoke(url)};
  }
});
