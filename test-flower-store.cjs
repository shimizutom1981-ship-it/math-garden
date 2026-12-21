// Exercise the browser's catalog, paths, inventory and migration, without a real learner.
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [C,A,S,R,rates]=run('[FlowerCatalog,FlowerArt,FlowerStore,FlowerRewards,FlowerSettings.rarity]');
const copy=o=>JSON.parse(JSON.stringify(o));
const fresh=(coins=1e6)=>{
  const g={growth:0,coins,owned:[],equipped:{}};
  S.init(g);
  return g;
};
// Tune a single price independently of the other IDs in its band.
const settings=run('FlowerSettings');
assert.ok(Object.values(settings.play).every(n=>n>0&&n%2===0));
settings.prices.cap=122;
assert.equal(settings.price('cap','N',0),122);
for(const price of [123,99,202,NaN]){
  settings.prices.cap=price;
  assert.throws(()=>settings.price('cap','N',0),/price for cap/);
}
delete settings.prices.cap;
assert.equal(settings.price('cap','N',0),100);
const initial={hat:30,bow:25,eyes:15,badge:20,dress:40,suit:15,back:20,hand:25,glow:10,furniture:25,wall:7,floor:8};
const slots={hat:33,bow:28,eyes:17,badge:23,dress:42,suit:19,back:23,hand:32,glow:12,furniture:35,wall:12,floor:12};
assert.equal(C.initialCount,240);
assert.equal(C.items.length,288);
const base=C.items.slice(0,C.initialCount);
for(const [slot,n] of Object.entries(initial))assert.equal(base.filter(i=>i.slot===slot).length,n);
for(const [r,n] of Object.entries({N:96,R:72,SR:42,SSR:22,UR:8}))assert.equal(base.filter(i=>i.rarity===r).length,n);
for(const items of Object.values(C.groups)){
  assert.equal(items.length,24);
  for(const slot of Object.keys(slots))assert.ok(items.some(i=>i.slot===slot));
}
assert.equal(C.extras.length,5);
assert.equal(new Set(C.all.map(x=>x.id)).size,C.all.length);
assert.equal(new Set(C.all.map(x=>x.name)).size,C.all.length);
for(const [slot,n] of Object.entries(slots))assert.equal(C.items.filter(x=>x.slot===slot).length,n);
for(const [r,n] of Object.entries({N:112,R:84,SR:52,SSR:28,UR:12}))assert.equal(C.pools[r].length,n);
assert.equal(Object.keys(C.groups).length,12);
const drawings=new Set();
for(const item of C.all){
  assert.match(item.id,/^[a-zA-Z]+$/);
  assert.equal(C.get(item.id),item);
  assert.ok(A.has(item.id));
  const raw=A.icon(item.id);
  assert.match(raw,/<svg /);
  assert.match(raw,/<(?:path|rect|ellipse) /);
  assert.doesNotMatch(raw,/undefined|NaN|Infinity|<text|<foreignObject|\p{Extended_Pictographic}/u);
  // Remove paint and metadata. A palette swap alone is not a distinct shape.
  const shape=raw.replace(/ (?:data-piece|fill|stroke)="[^"]*"/g,'');
  assert.ok(!drawings.has(shape),item.id);
  drawings.add(shape);
  if(item.rarity){
    assert.ok(C.groups[item.series].includes(item));
    const {min,max}=rates[item.rarity];
    assert.ok(item.cost>=min&&item.cost<=max&&item.cost%2===0);
  }else assert.equal(item.cost,0);
}
console.log('PASS 293 separate SVG drawings excluding changes of paint, 288 even prices, all slots, rarities and collections');
const g=fresh(),start=g.coins;
for(const i of C.items){
  const n=g.coins;
  assert.equal(S.buy(g,i),true);
  assert.equal(S.buy(g,i),false);
  assert.equal(S.favorite(g,i),true);
  assert.equal(S.sell(g,i),false);
  assert.equal(S.favorite(g,i),true);
  if(i.room){
    g.room[i.slot]=i.id;
    assert.equal(S.sell(g,i),false);
    g.room[i.slot]=i.slot==='wall'?'garden':'none';
  }else{
    const other={equipped:{}};
    g.friends={momo:other};
    assert.ok(S.wear(g,other,i));
    assert.equal(S.sell(g,i),false);
    assert.ok(S.wear(g,other,i,true));
  }
  for(let k=0;k<15;k++){
    assert.ok(S.sell(g,i));
    assert.equal(S.sell(g,i),false);
    assert.equal(S.buy(g,i),false);
    assert.equal(S.grant(g,i),false);
    assert.ok(g.bloom.seen.includes(i.id));
    assert.equal(g.bloom.box[i.id],i.cost/2);
    assert.equal(g.coins,n-i.cost/2);
    assert.ok(S.recover(g,i));
    assert.equal(S.recover(g,i),false);
    assert.equal(g.coins,n-i.cost);
    assert.ok(!S.inBox(g,i.id));
  }
  assert.ok(R.valid(g));
}
assert.equal(g.coins,start-C.items.reduce((a,i)=>a+i.cost,0));
assert.equal(g.bloom.series.length,12);
for(const i of C.extras)assert.equal(S.buy(g,i),false);
const t=fresh(100);
assert.ok(S.wish(t,C.get('cap'))&&S.wish(t,C.get('flower'))&&S.wish(t,C.get('flower'),true));
assert.deepEqual(copy(t.bloom.wishes),['flower','cap']);
assert.ok(S.buy(t,C.get('flower')));
assert.deepEqual(copy(t.bloom.wishes),['cap']);
assert.ok(S.sell(t,C.get('flower')));
t.coins=49;
assert.equal(S.recover(t,C.get('flower')),false);
assert.equal(t.coins,49);
assert.equal(S.inBox(t,'flower'),true);
assert.ok(R.valid(t));
const bad=copy(t);bad.owned.push('flower');
assert.equal(R.valid(bad),false);
console.log('PASS 4320 complete sell and recover cycles, locks on every friend and slot, no alternate purchase, wishes, underfunding');
const e={};
for(const id of ['cap','rainDress','wand','roundLens','rainWing','unicorn'])C.wear(e,C.get(id));
assert.deepEqual(e,{hand:'wand',eyes:'roundLens',back:'rainWing',suit:'unicorn'});
C.wear(e,C.get('roseGown'));assert.ok(!e.suit);
C.wear(e,C.get('kitten'));C.wear(e,C.get('crown'));assert.ok(!e.suit);
const old={growth:227,coins:321,owned:['bluebow'],equipped:{bow:'bluebow',hand:'wand'},room:{owned:['garden'],wall:'skyroom'},
 friends:{momo:{equipped:{hat:'crown'}}},life:{placements:['none','plant','bear','none','bed'],souvenirs:['pressedflower']}};
S.init(old);
for(const id of ['bluebow','wand','skyroom','crown','plant','bear','bed','pressedflower','garden']){
  const item=C.get(id);assert.ok(S.owns(old,item));assert.ok(old.bloom.protected.includes(id));assert.ok(!S.sell(old,item));
}
const snapshot=JSON.stringify(old);
S.init(old);assert.equal(JSON.stringify(old),snapshot);
assert.equal(old.growth,227);assert.equal(old.coins,321);
assert.ok(S.buy(old,C.get('flower')));
assert.ok(S.sell(old,C.get('flower')));
const migrated=copy(old);S.init(migrated);
assert.ok(!S.owns(migrated,C.get('flower'))&&S.inBox(migrated,'flower'));
assert.equal(JSON.stringify(migrated),JSON.stringify(old));
assert.equal(run('(()=>{const old=save,raw=JSON.stringify(person());save=()=>false;const ok=FlowerStore.commit(g=>FlowerStore.buy(g,FlowerCatalog.get("cap")));save=old;return !ok&&JSON.stringify(person())===raw})()'),true);
console.log('PASS conflicting and compatible layers, inherited equipment, placed items and gifts, idempotent migration and rollback');
