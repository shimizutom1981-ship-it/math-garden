const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({
  rand:(a,b)=>Math.floor(Math.random()*(b-a+1))+a,
  data:{sound:false,noListening:true},
  englishSay:()=>assert.fail('no English voice in quiet mode'),
  clockReading:(h,m)=>h+'時'+m+'分',clockMinuteReading:m=>m+'分',
  speak(){},person:()=>({name:'テスト'}),esc:String,
  petArt:()=>'',FRIENDS:[{}],ThinkingContent:{shuffle:a=>a.slice().reverse()}
});
for(const part of ['world','art','kitchen','town','play']){
  vm.runInContext(fs.readFileSync('dist/rainbow-'+part+'.js','utf8'),context);
}
const [W,P,kitchen,games]=vm.runInContext('[RainbowWorld,RainbowPlay,RainbowKitchen,RainbowTown]',context);
const w=W.read();
const cycle=rounds=>({rounds,pending:true,done:['jp','en','math']});
assert.equal(W.hatch(w,{...cycle(0),done:['jp','jp','math']}),false);
assert.equal(W.hatch(w,{...cycle(0),pending:false}),false);
assert.equal(W.hatch(w,cycle(0)),true);
assert.equal(W.hatch(w,cycle(0)),false);
w.book[0].name=W.name('  もっち  ');
assert.equal(w.book[0].name,'もっち');
assert.equal(W.move(w,0,11),true);
assert.equal(w.plots[11],0);
assert.equal(W.place(w,0,2),false);
assert.equal(W.move(w,11,3),true);
assert.equal(W.hatch(w,cycle(1)),true);
assert.equal(W.move(w,0,4),true);
assert.equal(W.rainbowPair(w),false,'row wrap is not adjacent');
assert.equal(W.move(w,4,7),true);
assert.equal(W.rainbowPair(w),true);
assert.equal(W.hatch(w,cycle(2)),true);
assert.equal(w.stock[4],1);
assert.equal(W.place(w,-1,3),true);
assert.equal(W.loose(w,0),1);
assert.equal(W.place(w,0,6),true);
for(let i=3;i<21;i++)assert(W.hatch(w,cycle(i)));
assert.equal(w.book.filter(Boolean).length,10);
assert.equal(w.book[0].name,'もっち');
assert.equal(w.book[0].visits,3);
assert.equal(w.plots.filter(x=>x>=0).length,12);
assert.equal(w.stock.reduce((a,b)=>a+b),w.harvests+w.stock[4]);
assert.deepEqual(W.read(JSON.parse(JSON.stringify(w))),w);
assert.equal(W.remember(w,'math:3+4',true),false);
assert.equal(W.remember(w,'math:1+2',false),false);
assert.equal(W.remember(w,'math:3+4',false),true);
assert.equal(W.remember(w,'math:3+4',false),false);
for(let i=0;i<100;i++)W.remember(w,'jp:'+i,true);
assert.equal(w.review.length,20);
const broken=W.read({book:[{visits:-1}],stock:[1],plots:[0,0,9],seed:9,companion:4});
assert.equal(broken.plots.filter(x=>x>=0).length,1);
assert.equal(broken.companion,-1);
assert.equal(broken.seed,0);
assert.equal(W.name('a'.repeat(240)).length,12);
const all=new Set();
for(let i=0;i<365;i++){
  const event=W.eventFor(new Date(2026,0,i+1,0,1));
  assert.equal(W.eventFor(new Date(2026,0,i+1,23,59)),event);
  assert.notEqual(event,W.eventFor(new Date(2026,0,i)));
  all.add(event);
}
assert.equal(all.size,6);
assert.deepEqual(Array.from(W.subjects).flatMap(s=>[0,1,2,3,4].map(n=>W.chapter(s,n))),
  [0,0,0,1,1,2,2,2,2,2,3,3,3,4,4]);
console.log('PASS garden positions, crossing, overflow, persistence, repeat hatches, daily encounters, chapters');

for(let kind=0;kind<3;kind++)for(let level=0;level<=1;level++){
  P.start(-1,kind,w,level);
  for(let i=0;i<6;i++){
    const initial=P.render();
    assert(!initial.includes('data-rw="hear"'));
    P.act('help',0,w);
    P.act('retry',0,w);
    assert.equal(P.render(),initial);
    const before=w.lessons;
    P.act('play','no',w);
    if(P.render().includes('fix0')){
      P.act('play','fix0',w);
      assert.equal(w.lessons,before);
      P.act('play','fix2',w);
    }else P.act('play','yes',w);
    P.act('play','yes',w);
    assert.equal(w.lessons,before+1);
    assert(P.render().includes('rw-won'));
    P.act('again',0,w);
  }
}
P.start(0,-1,w);
const cakeStart=P.render();
for(const action of ['cut3','plate0','plate1','plate2','plate2'])P.act('play',action,w);
assert.equal(w.rounds[0][0],1);
assert.equal(w.rounds[0][1],0);
P.start(0,-1,W.read(w));
assert.notEqual(P.render(),cakeStart);
assert.match(P.render(),/2にん/);
console.log('PASS teaching all subjects, both difficulties, correction, replay, quiet mode');

let cases=0,steps=0;
for (const game of kitchen) for(const level of [0,1]) for(let i=0;i<50;i++){
 let state=game.create(level,i),won;
 function confirm(){
  assert.match(game.render(state),/rk-panel/);
  assert.doesNotMatch(game.render(state),/undefined|NaN|null/);
  assert.ok(game.tell(state));assert.ok(game.hint(state));
 }
 function hit(...moves){
   for(const m of moves){
    assert.ok(!won);
    confirm();
    assert.ok(game.render(state).includes('data-play="'+m+'"'),m+' available');
    const result=game.act(state,m);won=result?.won;
    if(result?.message)assert.doesNotMatch(result.message,/undefined|NaN|null|[a-z]?-\d/);
    steps++;
   }
 }
 if(game.id==='cake'){
   const {people,each}=state,total=people*each;
   for(const n of state.choices.filter(n=>n!==total)){
     hit('cut'+n);
     for(let j=0;j<n;j++)hit('plate'+(j%people));
     hit('recut');
   }
   hit('cut'+total,'plate0','back');
   for(let j=0;j<total;j++)hit('plate'+(j%people));
 }else if(game.id==='shop'){
   hit('check','add1','remove1');
   let remainder=state.paid?state.paid-state.price:state.price;
   for(const n of [...state.coins].reverse())while(remainder>=n){hit('add'+n);remainder-=n}
   hit('check');
 }else if(game.id==='pizza'){
   hit('check','slice0','slice0');
   let j=0; for(const {t,count} of state.orders){hit('select'+t);for(let k=0;k<count;k++)hit('slice'+(j++))}
   hit('check');
 }else if(game.id==='cooking'){
   hit('item1','item0','item1','load1','back','check');
   for(let k=0;k<state.cups;k++)hit('load'+state.each);
   hit('check','item2');
 }else if(game.id==='potion'){
   const n=state.sizes[0];
   hit('pour'+n,'back','check');
   if(level){for(let x=0;x<state.first;x+=n)hit('pour'+n);hit('check')}
   for(let x=state.first;x<state.final;x+=n)hit('pour'+n);
   hit('check');
 }
 assert.ok(won,JSON.stringify(state));
 assert.ok(!game.render(state).match(/undefined|NaN|null/))
 cases++;
}
console.log('PASS',cases,'games,',steps,'actions');
let total=0;
for (let i=0;i<games.length;i++) for (let l=0;l<2;l++) for(let r=0;r<35;r++){
  let g=games[i],s=g.create(l,r);
  function validate(){
    const markup=g.render(s);
    assert(!/undefined|NaN|Infinity|null/.test(markup),'bad markup '+g.id+markup);
    assert(!/undefined|NaN|Infinity|null/.test(g.hint(s)+g.tell(s)));
    assert.equal(s.won,undefined);
  }
  const act=(k,ok=false)=>{
    let result=g.act(s,k);
    if(ok) {
      assert(result?.won, g.id+JSON.stringify(s));
      assert(result.message);
      assert(!/undefined|NaN|Infinity|null/.test(g.render(s)+g.hint(s)+result.message));
    } else assert(!result?.won,g.id+JSON.stringify(s));
    return result;
  };
  validate();
  switch(g.id){
    case 'train':
      act('check');
      if(l){
        act('go:-5');
        assert.equal(s.at,s.start);
        for(let j=0;j<3;j++)act('go:30');
        act('go:30');assert.equal(s.at,s.start+90);
        while(s.at>s.start+s.ride)act('go:-5');
      }else{
        act('go:-60');act('go:60');
        for(let j=0;j<Math.floor(s.ride/60);j++)act('go:60');
        if(s.ride%60)act('go:30');
      }
      validate();act('check',true);break;
    case 'fishing':
      act('check');
      act('fish:0');act('fish:0');assert.equal(s.selected.length,0);
      const remaining=s.goals.slice();
      s.pool.forEach((type,i)=>{ if(remaining[type]>0){ act('fish:'+i);remaining[type]--; }});
      assert.equal(remaining[0]+remaining[1],0);validate();act('check',true);break;
    case 'house':
      if(l){
        act('check');act('tile:0');act('tile:0');assert.equal(s.selected.length,0);
        for(let j=0;j<s.dims[0];j++)for(let k=0;k<s.dims[1];k++)act('tile:'+(j*4+k));
        validate();act('check',true);
      }else{
        act('part:1');
        for(let p of s.slots)act('part:'+p,p===3);
      }
      break;
    case 'detective':
      act('check');
      s.friends.forEach((a,k)=>{
        if(k!==s.answer){
          assert.equal(a.filter((v,h)=>s.friends[s.answer][h]!==v).length,1);
          act('pick:'+k);const wrong=act('check');assert(wrong?.message);
        }
      });
      act('pick:'+s.answer);validate();act('check',true);break;
    case 'vet':
      act('listen');
      if(l) {act('see:'+s.order[1]);assert.equal(s.step,0);}
      act('see:'+s.order[0],!l);
      if(l) {validate();act('see:'+s.order[1],true);}
      break;
  }
  const end=JSON.stringify(s);
  act('check');assert.equal(end,JSON.stringify(s));total++;
}
console.log('PASS',total,'rounds of five games with both levels, win and retry, feedback, quiet mode');
