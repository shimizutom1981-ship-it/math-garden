
const {run,sizes,assert}=require('./studio-tools.cjs');
run(async({p,tap,find,act,child,resize,profile,shot,state})=>{
  const baseline=await profile(),go=async()=>{await act('studio');await tap('enter','town')};
  const check=async label=>{
    for(const size of sizes){await resize(size);await shot(label+'-'+size[0],size!==sizes[2])}
    await resize(sizes[0]);
  };
  await go();await check('city');
  await tap('atlas','map');await check('map');
  await tap('region',2);await check('kanto');
  const wrong=await p.evaluate(()=>GardenAtlas.choices(8).find(x=>x!==8));
  await tap('match',wrong);await tap('match',8);await shot('hit');
  await tap('cross');await shot('trip');await tap('match',2);await tap('match',0);
  await tap('atlas-list');await tap('areas');await tap('region',7);await shot('south');await tap('visit',47);await tap('match',0);
  await tap('cross');await shot('inset');await tap('match',47);
  await tap('city');await tap('build');await check('build');
  const requests=await p.evaluate(()=>GardenTown.requests);
  await tap('permit','library');
  for(const [i,[k]] of requests.entries()){
    await tap('permit',k);
    if(!i){await p.reload();await child(0);await go();await tap('build');await shot('plan')}
    await tap('lot',i);await tap('build');
  }
  await tap('move');await tap('lot',0);await tap('lot',1);await shot('move');
  assert.deepEqual((await state()).town.lots,['fire','school','water','clinic','police','library']);
  await tap('city');await tap('business');await shot('business');
  for(const k of ['farm','fish','works']){
    await tap('work',k);await tap('produce',1);await tap('produce',0);await shot('jobs-'+k);
    for(let i=1;i<4;i++)await tap('produce',0);
    await tap('business');
  }
  await tap('city');await tap('timeline');await shot('history');await tap('meet',1);await shot('message');
  await tap('remember',0);await tap('meet',2);await tap('remember',0);await tap('city');
  await tap('gifts');await tap('enter','science');await tap('lab','plant');
  for(const [i,pair] of [['0-1','2-2'],['0-0','2-2'],['1-0','2-2']].entries()){
    if(i)await tap('round',i);for(const arg of pair)await tap('set',arg);await tap('keep');
  }
  await tap('enter','town');await shot('growing');
  const progress=await state();
  assert.deepEqual(progress.town.map,[8,47]);assert.deepEqual(progress.town.trip,[8,47]);
  assert.deepEqual(progress.town.past,[1,2]);
  assert.match(await p.locator('.city-view svg').getAttribute('aria-label'),/おくりもの 1つ/);
  await p.evaluate(()=>{
    const s=person().studio.town,q=person().studio.science;
    for(const p of GardenAtlas.records){
      GardenTown.solve(s,'map',p.id,p.id);GardenTown.solve(s,'trip',p.id,0);
    }
    for(const [i] of GardenTown.history.entries())GardenTown.solve(s,'past',i,0);
    const setups={lamp:[[1,2,1],[1,2,0],[2,1,1]],shadow:[[0],[2],[4]],magnet:[[2,0,0],[4,0,0],[3,0,0]],lever:[[0,0,0,1],[1,0,0,1],[2,1,1,2]]};
    for(const [id,steps] of Object.entries(setups))steps.forEach((args,i)=>{
      GardenScience.begin(q,id,i);args.forEach((v,j)=>GardenScience.set(q,j,v));GardenScience.keep(q);
    });
    save();
  });
  await p.reload();await child(0);await go();await check('complete');await tap('gifts');await shot('gifts');
  await tap('city');await tap('atlas','map');await shot('all-japan');

  await p.evaluate(()=>{
    window.prompts=[];
    speechSynthesis.speak=u=>prompts.push(u.text);
    setNoListening(false);data.sound=true;refresh();
  });
  await tap('atlas','trip');await tap('region',3);await tap('visit',20);await tap('read-fixed');
  assert.match(await p.evaluate(()=>prompts.at(-1)),/ながのけん.+レタス/);
  await tap('atlas-list');await tap('city');await tap('timeline');await tap('meet',8);await tap('read-fixed');
  assert.match(await p.evaluate(()=>prompts.at(-1)),/いのうただたか/);
  await p.evaluate(()=>setNoListening(true));
  assert.equal(await find('read-fixed').isVisible(),false);
  assert.equal(await profile(),baseline);
  await p.evaluate(()=>showWelcome());await child(1);assert.equal(await state(),undefined);
  console.log('PASS atlas, journey, all buildings and rearrangements, all production chains, history, five gifts and town linked to experiments');
});
