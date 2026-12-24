/* Pure inventory rules. There is only one coin balance and one owner for a
   piece, even if several friends wear it. The album keeps snapshots of IDs. */
(function(root){
  'use strict';
  const C=root.FlowerCatalog, R=root.FlowerRewards;
  const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const remove=(array,id)=>array.splice(array.indexOf(id),1);
  const inventory=(g,item)=>item.room?g.room?.owned:g.owned;
  const owns=(g,item)=>!!inventory(g,item)?.includes(item.id);
  const salePrice=item=>item.cost/2;
  const inBox=(g,id)=>Object.hasOwn(g.bloom.box,id);
  const price=(g,item)=>inBox(g,item.id)?g.bloom.box[item.id]:item.cost;
  const placements=g=>g.life?.placements||[g.room?.furniture];
  const equipped=(g,item)=>[g,...Object.values(g.friends||{})].some(p=>p?.equipped?.[item.slot]===item.id);
  const placed=(g,item)=>item.slot==='furniture'?placements(g).includes(item.id):g.room?.[item.slot]===item.id;
  const lookLimit=12;
  const inLooks=(g,item)=>g.bloom.looks.filter(look=>look.equipped[item.slot]===item.id);
  function reason(g,item){
    if(!item||!owns(g,item))return 'もっていないよ';
    if(!item.rarity||g.bloom.protected.includes(item.id))return 'たいせつな ひきつぎ・おくりもの';
    if(g.bloom.pending?.id===item.id)return 'おはなの けっかを みてね';
    if(g.bloom.favorites.includes(item.id))return 'おきにいりで まもっているよ';
    if(item.room?placed(g,item):equipped(g,item))return item.room?'おへやに かざっているよ':'おともだちか にわっちが つけているよ';
    return '';
  }
  function valid(g){
    const f=g.bloom;
    if(!Array.isArray(g.owned)||g.room?.owned!=null&&!Array.isArray(g.room.owned))return false;
    const all=[...g.owned,...(g.room?.owned||[])];
    if(new Set(all).size!==all.length)return false;
    if(!f.seen.every(id=>!C.get(id)?.rarity||owns(g,C.get(id))||inBox(g,id)))return false;
    if(!Object.entries(f.box).every(([id,cost])=>{
      const item=C.get(id);
      return item?.rarity&&cost>0&&!owns(g,item)&&f.seen.includes(id)&&!f.protected.includes(id)&&
        !(item.room?placed(g,item):equipped(g,item));
    }))return false;
    if(!f.favorites.every(id=>C.get(id)&&owns(g,C.get(id)))||
      !f.wishes.every(id=>C.get(id)?.rarity&&!owns(g,C.get(id)))||
      !f.series.every(key=>Object.hasOwn(C.series,key)&&C.groups[key].every(i=>f.seen.includes(i.id))))return false;
    if(f.celebrations!==undefined&&(!Array.isArray(f.celebrations)||
      !f.celebrations.every(key=>f.series.includes(key))||f.celebrations.length>f.series.length))return false;
    if(f.looks.length>lookLimit||!f.looks.every(look=>record(look)&&typeof look.name==='string'&&look.name.length<=32&&
      record(look.equipped)&&!(look.equipped.suit&&(look.equipped.hat||look.equipped.dress))&&
      Object.values(look.equipped).every(id=>f.seen.includes(id))&&Object.entries(look.equipped).every(([slot,id])=>C.wearSlots.includes(slot)&&C.get(id)?.slot===slot)))return false;
    if(f.foundOn&&!Object.keys(f.foundOn).every(id=>C.get(id)?.rarity&&f.seen.includes(id)))return false;
    if(f.pending!=null){
      const result=f.pending;
      if(!record(result)||!f.draws||result.number!==f.draws||!C.get(result.id)?.rarity||!f.seen.includes(result.id)||
        typeof result.duplicate!=='boolean'||!result.duplicate&&(!owns(g,C.get(result.id))||result.coins||result.petals)||
        ![result.coins,result.petals].every(n=>Number.isSafeInteger(n)&&n>=0))return false;
    }
    return true;
  }
  // Old records (including the previous five furniture positions) win over
  // incomplete inventory lists. Repair only registered IDs, never sold IDs.
  function init(g){
    const migrating=!g.bloom;
    const worn=[g,...Object.values(g.friends||{})].flatMap(p=>Object.values(C.clean(p?.equipped)));
    const carried=[...g.owned,...(migrating?worn:[])];
    g.owned=[...new Set(carried.filter(id=>C.get(id)&&!C.get(id).room))];
    g.equipped=C.clean(g.equipped,g.owned);
    if(!record(g.room))g.room={};
    const r=g.room,old=[...(Array.isArray(r.owned)?r.owned:[])];
    if(migrating)old.push(r.wall,r.furniture,r.floor,...(Array.isArray(g.life?.placements)?g.life.placements:[]),
      ...(Array.isArray(g.life?.souvenirs)?g.life.souvenirs:[]));
    r.owned=[...new Set(['garden','none',...old.filter(id=>C.get(id)?.room)])];
    for(const [slot,fallback] of [['wall','garden'],['furniture','none'],['floor','none']]){
      if(!r.owned.includes(r[slot])||C.get(r[slot])?.slot!==slot)r[slot]=fallback;
    }
    const f=R.ensure(g);
    for(const id of [...g.owned,...r.owned])if(C.get(id)&&!f.seen.includes(id))f.seen.push(id);
  }
  function grant(g,item){
    const f=g.bloom;
    if(!item?.rarity||f.seen.includes(item.id)||owns(g,item)||inBox(g,item.id))return false;
    inventory(g,item).push(item.id);
    f.seen.push(item.id);
    (f.foundOn??={})[item.id]=R.jst();
    if(f.wishes.includes(item.id))remove(f.wishes,item.id);
    if(!f.series.includes(item.series)&&C.groups[item.series].every(i=>f.seen.includes(i.id))){
      f.series.push(item.series);
      (f.celebrations??=[]).push(item.series);
    }
    return true;
  }
  function buy(g,item){
    if(!item?.rarity||g.coins<item.cost||!grant(g,item))return false;
    g.coins-=item.cost;
    return true;
  }
  function sell(g,item){
    if(reason(g,item)||inBox(g,item.id)||!Number.isSafeInteger(g.coins+salePrice(item)))return false;
    remove(inventory(g,item),item.id);
    g.bloom.box[item.id]=salePrice(item);
    g.coins+=salePrice(item);
    return true;
  }
  function recover(g,item){
    if(!item?.rarity||!inBox(g,item.id)||owns(g,item)||g.coins<price(g,item))return false;
    g.coins-=price(g,item);
    delete g.bloom.box[item.id];
    inventory(g,item).push(item.id);
    if(g.bloom.wishes.includes(item.id))remove(g.bloom.wishes,item.id);
    return true;
  }
  function favorite(g,item){
    if(!item||!owns(g,item))return false;
    const list=g.bloom.favorites;
    if(list.includes(item.id))remove(list,item.id);else list.push(item.id);
    return true;
  }
  function wish(g,item,first=false){
    if(!item?.rarity||owns(g,item))return false;
    const list=g.bloom.wishes;
    if(list.includes(item.id))remove(list,item.id);
    else if(!first)list.push(item.id);
    if(first)list.unshift(item.id);
    return true;
  }
  function wear(g,pet,item,toggle=false){
    if(!item||item.room||!pet||!owns(g,item))return false;
    if(toggle&&pet.equipped[item.slot]===item.id)delete pet.equipped[item.slot];
    else C.wear(pet.equipped,item);
    return true;
  }
  function lookName(value,n){
    const name=String(value||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e]/g,'').trim();
    return [...name].slice(0,16).join('')||'コーデ '+(n+1);
  }
  function keepLook(g,pet,friend,avatar,name,n=g.bloom.looks.length,date=R.jst()){
    const looks=g.bloom.looks;
    if(!pet||!Number.isInteger(n)||n<0||n>looks.length||n>=lookLimit)return false;
    const equipped=C.clean(pet.equipped,g.owned);
    if(!Object.keys(equipped).length)return false;
    // A small snapshot reproduces the thumbnail even after evolution and
    // sale, without embedding a bitmap or a copy of the learner's profile.
    const {pair,form}=avatar;
    looks[n]={name:lookName(name,n),friend,level:1+Math.floor(pet.growth/3),date,pair,form,equipped};
    return true;
  }
  const missing=(g,look)=>Object.values(look.equipped).filter(id=>!g.owned.includes(id));
  function applyLook(g,pet,n){
    const look=g.bloom.looks[n];
    if(!pet||!look||missing(g,look).length)return false;
    pet.equipped=C.clean(look.equipped,g.owned);
    return true;
  }
  function dropLook(g,n){
    if(!Number.isInteger(n)||!g.bloom.looks[n])return false;
    g.bloom.looks.splice(n,1);
    return true;
  }
  // All gameplay fields remain inside the original profile. If the single
  // compare-and-write fails, discard the tentative inventory and receipt.
  function commit(action,includeLesson=false){
    // A lesson draw can acknowledge the result and start the next visit in
    // one save. Roll both back on quota failures or a newer tab's write.
    const p=person(),before=JSON.stringify({game:p.game,avatar:p.avatar,
      learningPath:includeLesson?p.learningPath:undefined});
    let success=false;
    try{
      const result=action(p.game);
      if(!result||person()!==p||!R.valid(p.game)||!save())return false;
      success=true;
      return result;
    }finally{
      if(!success){
        const old=JSON.parse(before);
        p.game=old.game;
        if(includeLesson){
          if(old.learningPath)p.learningPath=old.learningPath;else delete p.learningPath;
        }
        if(old.avatar)p.avatar=old.avatar;else delete p.avatar;
      }
    }
  }
  root.FlowerStore={init,valid,owns,inBox,price,reason,inLooks,placed,equipped,grant,buy,sell,recover,
    favorite,wish,wear,salePrice,commit,lookLimit,lookName,keepLook,missing,applyLook,dropLook};
})(globalThis);
