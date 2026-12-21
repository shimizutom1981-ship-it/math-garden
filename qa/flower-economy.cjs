// Usage from the repository root: node qa/flower-economy.cjs [--seed 20261221 | --random] [--people 1000] [--out PATH]
// No network, user files or clock. Each route uses the actual adaptive learning engine.
// Each population then replays the checked deposits and the production lottery sampler.
const fs=require('node:fs'),assert=require('node:assert/strict');
const args=process.argv.slice(2);
const arg=(flag,defaultValue)=>args.includes(flag)?args[args.indexOf(flag)+1]:defaultValue;
const seed=args.includes('--random')?require('node:crypto').randomBytes(4).readUInt32LE():Number(arg('--seed',20261221));
const people=Number(arg('--people',1000)),out=arg('--out','');
assert.ok(Number.isInteger(seed)&&seed>=0&&seed<2**32&&Number.isInteger(people)&&people>0);
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const M=run('LearningPath');
for(const file of ['settings','rewards','catalog','store','lottery'])require('../dist/flower-'+file+'.js');
const {rarity,lesson}=FlowerSettings,C=FlowerCatalog,L=FlowerLottery,S=FlowerStore,R=FlowerRewards;
const tiers=Object.keys(rarity);
const initialOnly=args.includes('--initial');
if(initialOnly){
  // Rebuild only this process's stock, using the original 240 priced IDs.
  C.items=C.items.slice(0,C.initialCount);
  for(const k in C.groups)C.groups[k]=C.items.filter(i=>i.series===k);
  for(const t of tiers)C.pools[t]=C.items.filter(i=>i.rarity===t);
  FlowerSettings.draw.unseenWeight=2;
}
const timepoints=[30,90,180,365];
// Continue ONLY the economy beyond year one. Reuse the verified annual
// sequence of rewards until discovery of every ID or 12 years of use.
const followDays=12*12*20;
const courses={intro:{m:0,j:0,e:0,mode:'three'},standard:{m:2,j:2,e:2,mode:'three'},
  upper:{m:5,j:5,e:5,s:5,g:5,mode:'five'}};
const priceTotal=C.items.reduce((s,i)=>s+i.cost,0);
const cheap=C.items.slice().sort((a,b)=>a.cost-b.cost);
const ordered=Object.values(C.groups).map(g=>g.slice().sort((a,b)=>a.cost-b.cost));
const policies={save:[],cheap,series:ordered.flat(),dear:[...cheap].reverse()};
function rng(seed){
  // Mulberry32. Only for reproducible experiments.
  return ()=>{
    let x=seed=(seed+0x6d2b79f5)>>>0;
    x=Math.imul(x^(x>>>15),x|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return ((x^(x>>>14))>>>0)/4294967296;
  };
}
const calendar=[];
for(let n=1,active=0;calendar.length<Math.max(followDays,Math.ceil(priceTotal/lesson.coins));n++){
  const d=new Date(Date.UTC(2027,0,n));
  if(d.getUTCDate()===1)active=0;
  if(d.getUTCDay()!==0&&d.getUTCDay()!==6&&active<20){
    active++;calendar.push({day:n,date:d.toISOString().slice(0,10)});
  }
}
const days=timepoints.map(checkpoint=>calendar.filter(d=>d.day<=checkpoint).length);
assert.deepEqual(days,[20,60,120,240]);
function deposits(initial,laps,stream){
  run('Math.random=('+rng.toString()+')('+stream+')');
  const b=M.create(initial),g={coins:0,growth:0,owned:[],equipped:{}};
  const timeline=[],topics=new Set();
  let count=0,short=Infinity,long=0,hints=0,errors=0,added=0;
  while(b.visits<240*laps){
    const date=calendar[Math.floor(b.visits/laps)].date,start=count;
    const before=b.visits;
    while(b.visits===before){
      if(count>30000)throw Error('Visit did not finish');
      M.start(b,date);
      const c=b.current;
      if(c.phase!=='ask'){M.next(b);continue}
      const progress=M.progress(b),q=M.question(b),i=q.choices.indexOf(q.answer);
      topics.add(c.kind);
      R.begin(g,b.visits,date);
      count++;
      if(count%11===0){
        const wrong=c.q.input?'#':(i+1)%q.choices.length;
        assert.equal(M.answer(b,wrong,date),false);
        assert.equal(R.settle(g,{...progress,c},date),null);
        errors++;
      }else if(count%7===0){c.q.help=true;hints++}
      assert.equal(M.answer(b,c.q.input&&!c.q.help?q.answer:i,date,true,1200),true);
      const result=M.conclude(b,date);
      const receipt=R.settle(g,{...progress,c,done:!!result},date);
      assert.ok(receipt.deltaCoins>0&&receipt.deltaXP>0);
      if(c.asked>c.min)added++;
      if(result?.end){
        assert.equal(receipt.coins,lesson.coins*R.multiplier(before%laps+1));
        assert.equal(receipt.xp,lesson.xp);
        timeline.push(receipt.coins);
      }
    }
    short=Math.min(short,count-start);
    long=Math.max(long,count-start);
  }
  assert.equal(g.bloom.tickets,timeline.length);
  assert.equal(topics.size,initial.mode==='five'?5:3);
  assert.equal(Object.keys(g.bloom.days).length,240);
  assert.ok(R.valid(g)&&M.valid(b));
  return {timeline,stats:{questions:count,min:short,max:long,hints,errors,added,subjects:[...topics].sort().join('')}};
}
function resale(){
  const g={growth:0,owned:[],equipped:{},coins:priceTotal};
  S.init(g);
  for(const i of C.items){
    assert.ok(S.buy(g,i));
    const before=g.coins;
    for(let t=0;t<10;t++){
      assert.ok(S.sell(g,i));assert.equal(S.sell(g,i),false);
      assert.equal(S.grant(g,i),false);
      assert.ok(S.recover(g,i));assert.equal(S.recover(g,i),false);
      assert.equal(g.coins,before);
    }
  }
  assert.equal(g.coins,0);assert.ok(R.valid(g));
  return {cycles:C.items.length*10,net:g.coins};
}
const position=new Map(C.items.map((item,n)=>[item,n]));
function simulate({timeline,laps,policy,stream,audit}){
  const priorities=policy==='series'?ordered.slice(stream%ordered.length).concat(ordered.slice(0,stream%ordered.length)).flat():policies[policy];
  const stock=L.groups([]),known=new Set(),random=rng(stream);
  const counts=Object.fromEntries(tiers.map(t=>[t,0]));
  let next=0,coins=0,petals=0,earned=0,supply=0,bonus=0,spent=0,given=0,bought=0,traded=0,firstUR=0,firstURDraw=0,finish=0;
  const snapshots=[];
  // Validate one complete year per condition against draw / buy / exchange /
  // dismiss, including inventory order, cash and petals after every receipt.
  let reference,other;
  if(audit){
    reference={growth:0,owned:[],equipped:{},coins:0};S.init(reference);other=rng(stream);
  }
  function find(i,n){
    const {fresh,found}=stock[i.rarity],index=fresh.indexOf(i);
    if(index<0)throw Error('Cannot rediscover '+i.id);
    fresh.splice(index,1);
    // Match groups()'s canonical catalog order even after a purchase.
    let at=found.length;
    while(at>0&&position.get(found[at-1])>position.get(i))at--;
    found.splice(at,0,i);
    known.add(i);
    if(!firstUR&&i.rarity==='UR')firstUR=n;
    if(!finish&&known.size===C.items.length)finish=n;
  }
  for(let turn=0;turn<timeline.length||(!finish&&turn<followDays*laps);turn++){
    const n=turn+1,deposit=timeline[turn%timeline.length];
    coins+=deposit;earned+=deposit;
    const pick=L.select(stock,turn,random);
    counts[pick.rarity]++;
    if(!firstURDraw&&pick.rarity==='UR')firstURDraw=n;
    const duplicate=known.has(pick);
    if(audit){
      reference.coins+=deposit;
      reference.bloom.tickets++;
      const receipt=L.draw(reference,other);
      assert.equal(receipt.id,pick.id);assert.equal(receipt.duplicate,duplicate);
      assert.ok(L.dismiss(reference,n));
    }
    if(duplicate){
      const reward=L.recycle(pick);
      coins+=reward.coins;bonus+=reward.coins;
      petals+=reward.petals;supply+=reward.petals;
    }else find(pick,n);
    while(next<priorities.length){
      const want=priorities[next];
      if(known.has(want)){next++;continue}
      const exchange=rarity[want.rarity].exchange;
      if(petals>=exchange){
        if(audit)assert.ok(L.trade(reference,want));
        petals-=exchange;given+=exchange;traded++;
      }else if(coins>=want.cost){
        if(audit)assert.ok(S.buy(reference,want));
        coins-=want.cost;spent+=want.cost;bought++;
      }else break;
      find(want,n);next++;
    }
    if(audit){
      assert.equal(reference.coins,coins);
      assert.equal(reference.bloom.petals,petals);
      assert.equal(reference.owned.length+reference.room.owned.length-2,known.size);
    }
    if(snapshots.length===days.length||n!==days[snapshots.length]*laps)continue;
    assert.equal(earned+bonus,coins+spent);
    assert.equal(supply,petals+given);
    const row={coins,earned,total:earned+bonus,bonus,supply,petals,bought,traded,
      dupes:n+bought+traded-known.size,items:known.size,finish,firstUR,firstURDraw};
    for(const t of tiers){row['draw_'+t]=counts[t];row['have_'+t]=stock[t].found.length}
    snapshots.push(row);
  }
  assert.equal(earned+bonus,coins+spent);
  assert.equal(supply,petals+given);
  return {snapshots,finish};
}
const pct=(x,total)=>round(100*x/total);
const round=x=>Math.round(x*100)/100;
const quantile=(arr,p)=>arr.length?arr[Math.max(0,Math.ceil(arr.length*p)-1)]:null;
const dayOf=(turn,laps)=>turn&&calendar[Math.ceil(turn/laps)-1].day;
function describe(rows,laps,index){
  const active=days[index],visits=laps*active;
  const mean=key=>round(rows.reduce((sum,row)=>sum+row[key],0)/people);
  const sorted=key=>rows.map(row=>row[key]).sort((a,b)=>a-b);
  const found=sorted('items'),elapsed=sorted('finish').filter(Boolean),first=sorted('firstUR').filter(Boolean);
  const lucky=sorted('firstURDraw').filter(Boolean);
  const xp=lesson.xp*visits,level=R.status(xp).level;
  const coinsOnly=Math.ceil(priceTotal/(rows[0].earned/active));
  const stats={day:timepoints[index],active,visits,xp,level,earned:rows[0].earned,totalMean:mean('total'),
    walletMean:mean('coins'),bonusMean:mean('bonus'),petalsEarned:mean('supply'),petalsLeft:mean('petals'),
    buys:mean('bought'),trades:mean('traded'),draws:visits,dupPct:pct(mean('dupes'),visits)};
  for(const t of tiers){stats['draw_'+t]=mean('draw_'+t);stats['have_'+t]=mean('have_'+t)}
  const dayMedian=arr=>arr.length>=Math.ceil(people/2)?dayOf(arr[Math.ceil(people*.5)-1],laps):'';
  return {...stats,
    itemP10:quantile(found,.1),itemP50:quantile(found,.5),itemP90:quantile(found,.9),
    pctP10:pct(quantile(found,.1),C.items.length),pctP50:pct(quantile(found,.5),C.items.length),pctP90:pct(quantile(found,.9),C.items.length),
    completePct:pct(elapsed.length,people),completeDayP50:dayMedian(elapsed),
    firstURPct:pct(first.length,people),firstURDayP50:dayMedian(first),
    firstDrawURPct:pct(lucky.length,people),firstDrawURDayP50:dayMedian(lucky),
    shopOnlyActive:coinsOnly,shopOnlyDay:calendar[coinsOnly-1].day};
}
const result={seed,people,itemCount:C.items.length,priceTotal,
  dayOne:cheap.filter(i=>i.cost<=lesson.coins).length,dayThree:cheap.filter(i=>i.cost<=lesson.coins*3).length,
  resale:resale(),courses:{},rows:[],completion:[]};
console.log('Seed',seed,'people per condition',people,'total price',priceTotal);
let scenario=0;
for(const [course,initial] of Object.entries(courses)){
  for(const laps of [1,2,3]){
    const {timeline,stats}=deposits(initial,laps,seed+scenario);
    result.courses[course+laps]=stats;
    for(const policy of Object.keys(policies)){
      const streams=rng((seed+Math.imul(++scenario,0x9e3779b9))>>>0);
      const samples=timepoints.map(()=>[]),finishes=[];
      for(let n=0;n<people;n++){
        const trial=simulate({timeline,laps,policy,stream:Math.floor(streams()*2**32),audit:n===0});
        trial.snapshots.forEach((row,index)=>samples[index].push(row));
        if(trial.finish)finishes.push(trial.finish);
      }
      const conditions=samples.map((rows,index)=>({seed,people,products:C.items.length,course,laps,policy,...describe(rows,laps,index)}));
      result.rows.push(...conditions);
      finishes.sort((a,b)=>a-b);
      // Keep the full population in the denominator even when right-censored.
      const turnAt=q=>finishes[Math.ceil(people*q)-1];
      const dayAt=q=>dayOf(turnAt(q),laps)||'';
      const last=conditions.at(-1);
      assert.equal(last.completePct,pct(finishes.filter(t=>t<=timeline.length).length,people));
      if(last.completeDayP50)assert.equal(last.completeDayP50,dayAt(.5));
      result.completion.push({seed,people,products:C.items.length,course,laps,policy,
        maxActive:followDays,censored:people-finishes.length,dayP10:dayAt(.1),dayP50:dayAt(.5),dayP90:dayAt(.9),
        activeP50:turnAt(.5)?Math.ceil(turnAt(.5)/laps):'',visitP50:turnAt(.5)||''});
      console.log(course,laps,policy,conditions.map(r=>r.pctP50+'% ('+r.completePct+'%)').join(' / '));
    }
  }
}
assert.equal(result.rows.length,144);
if(out){
  fs.writeFileSync(out+'.json',JSON.stringify(result,null,2)+'\n');
  for(const [suffix,list] of [['',result.rows],['-completion',result.completion]]){
    const keys=Object.keys(list[0]);
    fs.writeFileSync(out+suffix+'.csv',[keys.join(','),...list.map(row=>keys.map(k=>row[k]).join(','))].join('\n')+'\n');
  }
}
