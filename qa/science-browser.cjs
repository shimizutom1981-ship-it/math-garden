
const {run,assert,sizes}=require('./studio-tools.cjs');
run(async({p,tap,find,act,child,resize,profile,state,shot})=>{
  const baseline=await profile();
  const trials={
    plant:[['0-1','2-2'],['0-0','2-2'],['1-0','2-2']],
    lamp:[['0-1','1-2'],['2-0'],['0-2','1-1']],
    shadow:[['0-0'],['0-2'],['0-4']],
    magnet:[['0-2','1-0'],['0-4'],['2-1']],
    lever:[['3-2'],['3-1'],['1-1','3-2']]
  };
  await act('studio');await tap('enter','science');
  await resize(sizes[0]);await shot('sc-menu');
  for(const [id,goals] of Object.entries(trials)){
    await tap('lab',id);await tap('keep');
    assert.equal(await find('keep').count(),0);
    for(const [j,actions] of goals.entries()){
      if(j)await tap('round',j);
      for(const v of actions)await tap('set',v);
      if(j===0){
        for(const size of sizes){await resize(size);await shot(id+'-'+size[0],size===sizes[0]||size===sizes[4])}
        await resize(sizes[0]);
      }
      if(id==='lamp'&&j===2){await p.reload();await child(0);await act('studio');await tap('enter','science');await tap('lab','lamp')}
      await tap('keep');
      assert.ok((await state()).science.book[id][j],id+j);
    }
    await shot(id+'-award');
    await tap('round','3');await tap('set','0-0');await tap('room');
  }
  assert.equal(await p.evaluate(()=>GardenScience.earned(person().studio.science).length),5);

  await tap('lab','lamp');
  assert.equal(await find('read-fixed').isVisible(),false);
  await p.evaluate(()=>{
    window.prompts=[];
    speechSynthesis.speak=u=>prompts.push(u.text);
    setNoListening(false);data.sound=true;refresh();
  });
  await tap('round',0);await tap('read-fixed');
  assert.match(await p.evaluate(()=>prompts.at(-1)),/マイナス.+プラス/);
  await tap('set','2-0');await tap('read-fixed');
  assert.match(await p.evaluate(()=>prompts.at(-1)),/とぎれた/);
  await p.evaluate(()=>setNoListening(true));
  assert.equal(await find('read-fixed').isVisible(),false);await tap('room');
  await shot('all-discoveries');
  await tap('hub');await tap('home');
  assert.equal(await profile(),baseline);
  await p.evaluate(()=>showWelcome());await child(1);assert.equal(await state(),undefined);
  console.log('PASS five labs, all 15 discoveries, setup after reload, town gifts, no ordinary score or sibling changes');
});
