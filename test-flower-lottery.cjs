const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [C,S,L,R,rates]=run('[FlowerCatalog,FlowerStore,FlowerLottery,FlowerRewards,FlowerSettings.rarity]');
function fresh(tickets){
  const g={coins:0,growth:0,owned:[],equipped:{}};
  S.init(g);g.bloom.tickets=tickets;
  return g;
}
let seed=213534593;
function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
const g=fresh(0);
g.coins=100000;assert.equal(L.draw(g),false);assert.equal(g.coins,100000);
const odds=Object.fromEntries(Object.keys(rates).map(r=>[r,0])),pool=L.groups([]);
for(let k=0;k<500000;k++)odds[L.select(pool,0,random).rarity]++;
for(const [r,n] of Object.entries(odds))assert.ok(Math.abs(100*n/500000-rates[r].odds)<.18,r);
assert.deepEqual([0,.44999,.45,.74999,.75,.8999,.90,.97999,.98,.9999].map(x=>L.rank(x)),['N','N','R','R','SR','SR','SSR','SSR','UR','UR']);
console.log('PASS 500,000 independent tier rolls, boundaries and no coin entry',odds);
for(let t=0;t<1000;t++){
  const g=fresh(8),f=g.bloom;
  if(t%2)for(const i of C.pools.N)S.grant(g,i);
  for(let k=0;k<7;k++){
    const count=f.seen.length,r=L.draw(g,random);
    assert.ok(!r.duplicate);
    assert.equal(f.seen.length,count+1);
    assert.equal(f.tickets,7-k);
    assert.equal(r.number,k+1);
    assert.equal(L.draw(g,random),false);
    assert.equal(L.dismiss(g,k),false);
    assert.equal(L.dismiss(g,k+1),true);
    assert.equal(L.dismiss(g,k+1),false);
  }
}
const last=fresh(2);
for(const i of C.items)if(i.id!=='rainDress')S.grant(last,i);
assert.equal(L.draw(last,()=>0).id,'rainDress');
assert.equal(last.bloom.series.length,12);
L.dismiss(last,1);
assert.ok(L.draw(last,()=>0).duplicate);
console.log('PASS first seven are new including depleted ranks, last single item, pending receipt blocks rerolls');
const saved=fresh(350);
for(const i of C.items)assert.ok(S.grant(saved,i));
const f=saved.bloom;
for(const i of C.items)assert.ok(S.sell(saved,i));
assert.ok(R.valid(saved));
for(let n=0;n<350;n++){
  const old=saved.coins,petals=f.petals;
  const r=L.draw(saved,random),i=C.get(r.id),rate=rates[i.rarity];
  assert.ok(r.duplicate);
  assert.equal(saved.coins-old,rate.coins);
  assert.equal(f.petals-petals,rate.petals);
  assert.equal(S.owns(saved,i),false);
  assert.equal(L.trade(saved,i),false);
  assert.equal(S.inBox(saved,i.id),true);
  assert.ok(R.valid(saved));
  assert.ok(L.dismiss(saved,r.number));
}
assert.equal(L.draw(saved,random),false);
assert.equal(Object.keys(f.box).length,288);
for(const i of C.items){
  const t=fresh(0),cost=rates[i.rarity].exchange;
  t.bloom.petals=cost-1;
  assert.equal(L.trade(t,i),false);
  t.bloom.petals++;
  assert.equal(L.trade(t,i),true);
  assert.equal(t.bloom.petals,0);
  assert.ok(S.sell(t,i));
  t.bloom.petals=cost*10;
  assert.equal(L.trade(t,i),false);
  assert.equal(t.bloom.petals,cost*10);
}
const half=C.pools.N.slice(0,C.pools.N.length/2).map(i=>i.id);
const partial=L.groups(half);
let unseen=0;
for(let n=0;n<50000;n++){
  const item=L.select(partial,7,()=>random()*.45);
  assert.equal(item.rarity,'N');
}
for(let n=0;n<50000;n++){
  const numbers=[.1,random()];
  const item=L.select(partial,7,()=>numbers.shift());
  if(!half.includes(item.id))unseen++;
}
assert.ok(Math.abs(unseen/50000-2/3)<.01);
console.log('PASS sold items remain discovered, all 288 exchanges, compensation only after completion, same-tier new-item preference');
assert.equal(run('(()=>{const g=game(),old=save;g.bloom.tickets=1;const before=JSON.stringify(g);save=()=>false;const ok=FlowerStore.commit(g=>FlowerLottery.draw(g));save=old;return !ok&&JSON.stringify(game())===before})()'),true);
console.log('PASS failed save consumes no ticket, adds no item and publishes no result');
