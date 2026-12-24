/* Free lesson tickets only. The simulator also calls select() and recycle(). */
(function(root){
  'use strict';
  const C=root.FlowerCatalog,S=root.FlowerStore;
  const {rarity,draw:config}=root.FlowerSettings;
  const ranks=Object.keys(rarity);
  function groups(seen){
    const known=new Set(seen);
    return Object.fromEntries(ranks.map(r=>{
      const fresh=[],found=[];
      for(const item of C.pools[r])(known.has(item.id)?found:fresh).push(item);
      return [r,{fresh,found}];
    }));
  }
  function rank(roll,available=ranks){
    let v=roll*available.reduce((a,r)=>a+rarity[r].odds,0);
    for(const r of available){
      v-=rarity[r].odds;
      if(v<0)return r;
    }
    return available.at(-1);
  }
  function select(stock,draws,random=Math.random){
    const guarantee=draws<config.guaranteed;
    let r=rank(random());
    // The only exception to the tier odds is the first seven guarantees.
    // When that tier is complete, renormalize over tiers still containing a find.
    if(guarantee&&!stock[r].fresh.length){
      const left=ranks.filter(key=>stock[key].fresh.length);
      if(left.length)r=rank(random(),left);
    }
    const {fresh,found}=stock[r];
    const weight=config.unseenWeight,range=fresh.length*weight;
    const duplicateCount=guarantee&&fresh.length?0:found.length;
    const n=random()*(range+duplicateCount);
    return n<range?fresh[Math.floor(n/weight)]:found[Math.floor(n-range)];
  }
  function recycle(item){
    const {coins,petals}=rarity[item.rarity];
    return {coins,petals};
  }
  // The caller commits this and the ticket decrement in the same write.
  // An unacknowledged receipt is replayed, never rolled again.
  function draw(g,random=Math.random){
    const f=g.bloom;
    if(f.pending||f.tickets<1)return false;
    const item=select(groups(f.seen),f.draws,random);
    const duplicate=f.seen.includes(item.id);
    const {coins,petals}=duplicate?recycle(item):{coins:0,petals:0};
    if(!duplicate&&!S.grant(g,item))return false;
    g.coins+=coins;
    if(duplicate)root.FlowerRewards.recordDrawCoins(f,coins);
    f.petals+=petals;
    f.tickets--;
    f.draws++;
    return f.pending={number:f.draws,id:item.id,duplicate,coins,petals};
  }
  function trade(g,item){
    const f=g.bloom;
    if(!item?.rarity)return false;
    const cost=rarity[item.rarity].exchange;
    if(f.petals<cost||!S.grant(g,item))return false;
    f.petals-=cost;
    return true;
  }
  function dismiss(g,number){
    const f=g.bloom;
    if(!f.pending||f.pending.number!==number)return false;
    delete f.pending;
    return true;
  }
  root.FlowerLottery={groups,rank,select,recycle,draw,trade,dismiss};
})(globalThis);
