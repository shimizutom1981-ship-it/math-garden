
/* Narrow-screen sweep for long labels, changing controls and in-order play.
   Uses the actual UI event handlers, with a new, synthetic child. */
const {run,assert,sizes}=require('./studio-tools.cjs');
run(async({p,act,resize,profile})=>{
  const start=await profile();
  await act('studio');
  for(const size of [sizes[0],sizes[4]]){
    await resize(size);
    const result=await p.evaluate(()=>{
      const failures=[];
      let screens=0;
      const tap=(k,v)=>{
        const btn=document.querySelector(`[data-lab="${k}"]`+(v==null?'':`[data-v="${v}"]`));
        if(!btn||btn.disabled||btn.hidden)throw Error(k+' '+v+' at '+document.querySelector('.lab-head')?.innerText);
        btn.click();
      };
      const check=name=>{
        screens++;
        const bad=[...document.querySelectorAll('.lab button,.lab input,.lab textarea')].filter(b=>
          b.offsetWidth&&(b.getBoundingClientRect().right>innerWidth+1||b.offsetHeight<43||b.offsetWidth<43||
            b.tagName==='BUTTON'&&b.scrollWidth>b.clientWidth+2)).map(b=>b.innerText?.slice(0,30));
        if(document.documentElement.scrollWidth>innerWidth+1||bad.length)failures.push([name,bad]);
      };
      // Do a new circuit on each viewport without modifying other profiles.
      delete person().studio;
      tap('enter','story');
      for(const b of Object.values(GardenReading.shelf)){
        tap('shelf',b.series);tap('read',b.id);check(b.id);
        for(const [i,answers] of [[0,[0]],[1,[b.evidence]],[2,[0,1,2]]]){
          tap('next');check(b.id+' ask '+i);
          for(const a of answers)tap('answer',a);check(b.id+' feedback '+i);
        }
        tap('next');check(b.id+' summary');tap('compose','retell_'+b.id);
        check(b.id+' compose');tap('reader');tap('books');
      }
      tap('hub');tap('enter','english');
      for(const g of Object.values(GardenEnglish.games)){
        tap('topic',g.type);tap('begin',g.id);
        for(const c of g.cards){
          const r=person().studio.english.runs[g.id];
          check(g.id+' '+r.at);
          if(g.type==='spell'){
            for(const ch of c.answer)tap('letter',ch);
            tap('check');
          }else tap('choose',g.type==='chat'?r.at%2:GardenEnglish.choices(r).indexOf(c.answer));
          check(g.id+' answered '+r.at);tap('next');
        }
        check(g.id+' prize');tap('places');
      }
      tap('hub');tap('enter','town');
      setNoListening(false);data.sound=true;refresh();
      tap('atlas','map');
      for(const [i] of GardenAtlas.regions.entries()){
        tap('region',i);
        for(const n of GardenAtlas.inRegion(i)){
          check('map '+n);tap('match',n);check('ticket '+n);
          tap('cross');check('trip '+n);tap('match',0);
          tap('cross');tap('match',n);
          const another=GardenTown.nextPlace(person().studio.town,'map',i,n);
          if(another)tap('visit',another);
        }
        tap('areas');
      }
      tap('city');tap('timeline');tap('meet',0);
      for(const [i] of GardenTown.history.entries()){
        check('history '+i);tap('remember',0);
        if(i+1<GardenTown.history.length)tap('meet',i+1);
      }
      tap('city');tap('hub');setNoListening(true);
      return {screens,failures,stamps:person().studio.town.trip.length};
    });
    assert.equal(result.stamps,47);
    assert.deepEqual(result.failures,[]);
    console.log('PASS '+result.screens+' screens at '+size.join('×')+', all passages, English scenes, prefectures and time stops');
  }
  assert.equal(await profile(),start);
});
