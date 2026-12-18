/* Permanent collections. The learning cycle alone owns the three subject flags.
 * Keep a bounded save and derive each reward from the cycle number, even on restore. */
const RainbowWorld = (() => {
  'use strict';
  const subjects = ['math', 'jp', 'en'];
  const lessons = ['さんすう', 'こくご', 'えいご'];
  const supplies = ['たね','おみず','ひかり'];
  const flowers = ['ひまわり', 'チューリップ', 'あおい ほし', 'すずらん', 'にじの はな'];
  const eggs = ['しろい', 'もりの', 'みずの', 'まほうの', 'にじの'];
  const animals = [
    ['もっちうさぎ','ながい みみで たねの おとを きくよ。'],
    ['こもれびようせい','はっぱの うらで おひるね するよ。'],
    ['しずくりゅう','あまつぶを あつめて にじを つくるよ。'],
    ['まほうねこ','ひげを ゆらすと ほしが ふるよ。'],
    ['にじのユニコーン','ひづめの あとに はなが さくよ。'],
    ['たんぽぽひよこ','わたげと いっしょに おさんぽするよ。'],
    ['どんぐりりす','たからものを しっぽに かくすよ。'],
    ['そらいろくじら','くもまで とどく しおを ふくよ。'],
    ['つきのふくろう','よるの もりで えほんを よむよ。'],
    ['ほしのきつね','ながれぼしに のって やってきたよ。']
  ];
  const chapters = [
    ['ふしぎな もり','まいごの うさぎを さがそう','みんな そろった！ はしへ いこう。',0,0,3],
    ['こわれた はし','いたを ならべて はしを なおそう','はしが つながった！ おしろに いけるよ。',0,3,2],
    ['まほうの おしろ','てがみの あんごうを とこう','「りゅうの こ」だ！ どうくつへ いこう。',1,0,5],
    ['りゅうの どうくつ','えいごで りゅうに はなしかけよう','りゅうが うたって くれたよ！',2,0,3],
    ['にじの おか','そらに いろを もどそう','にじが もどった！ うたが にわに ひびくよ。',2,3,2]
  ];
  const events = [
    ['あまやどり','はっぱの したで ケロケロ。かえるを さがそう！','かえると あめの うたを うたったよ。','🐸'],
    ['ほしあつめ','おおきな ほしを 3つ あつめよう。','きらきらの せいざが できた！','⭐'],
    ['ひみつの たから','つちの なかに たからばこ！ ほってみよう。','たからばこの なかに きんの かぎ！','🗝️'],
    ['にわっちの てがみ','ポストに てがみが とどいたよ。','おへんじが にわっちに とどいたよ！','💌'],
    ['なぞの あしあと','あしあとの ぬしは だあれ？','うさぎが あそびに きたよ。','🐾'],
    ['にわの おまつり','ちょうちんを 3つ ともそう。','きれいな あかりで おまつりが はじまった！','🏮']
  ];
  const seasons = ['ふゆの ゆきまつり','はるの はなまつり','なつの よまつり','あきの みのりまつり'];
  const count = x => Number.isSafeInteger(x) && x >= 0 ? Math.min(x,1e7) : 0;
  const index = (n,len) => Number.isInteger(n) && n>=0 && n<len ? n : -1;
  const name = v => typeof v==='string' ? Array.from(v.trim().replace(/[\x00-\x1f\x7f]/g,'')).slice(0,12).join('') : '';
  function read(raw) {
    const r = raw || {};
    const book = animals.map((_,i) => {
      const pet = r.book?.[i];
      return count(pet?.visits) ? {visits:count(pet.visits),name:name(pet.name)} : null;
    });
    const companion = index(r.companion,animals.length);
    const lastPet=index(r.lastPet,animals.length);
    const stock = flowers.map((_,i)=>count(r.stock?.[i]));
    const available = stock.slice();
    const plots = Array.from({length:12},(_,i)=>{
      const f=index(r.plots?.[i],flowers.length);
      return f>=0 && available[f]-- > 0 ? f : -1;
    });
    const stamp = v => typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    return {
      version:1, book, companion:book[companion]?companion:-1, stock, plots,
      seed:Math.max(0,index(r.seed,4)), harvests:count(r.harvests),
      lastRound:book[lastPet] && Number.isSafeInteger(r.lastRound) && r.lastRound>=0 ? r.lastRound : -1,
      lastFlower:Math.max(0,index(r.lastFlower,4)), lastPet, bonus:r.bonus===true,
      stamps:events.map((_,i)=>!!r.stamps?.[i]), day:stamp(r.day), visit:stamp(r.visit),
      // Two columns for each of the ten jobs and the three teacher subjects.
      rounds:Array.from({length:13},(_,i)=>[0,1].map(l=>count(r.rounds?.[i]?.[l]))),
      badges:count(r.badges)&1023, lessons:count(r.lessons),
      review:Array.isArray(r.review)?Array.from(r.review).filter(k=>typeof k==='string'&&k.length<=128).slice(-20):[],
      story:r.story!==false
    };
  }
  function loose(w,f) {return w.stock[f]-w.plots.filter(x=>x===f).length}
  function place(w,f,slot) {
    if(index(slot,w.plots.length)<0 || (f!==-1 && (index(f,flowers.length)<0 || loose(w,f)<1)))return false;
    w.plots[slot]=f;
    return true;
  }
  function move(w,from,to) {
    if(index(from,12)<0 || index(to,12)<0 || w.plots[from]<0)return false;
    [w.plots[to],w.plots[from]]=[w.plots[from],w.plots[to]];
    return true;
  }
  function rainbowPair(w) {
    return w.plots.some((f,i)=>f===0 && [i-4,i+4,i%4?i-1:-1,i%4<3?i+1:-1].some(k=>w.plots[k]===1));
  }
  function grow(w,f){
    w.stock[f]++;
    const slot=w.plots.indexOf(-1);
    if(slot>=0)place(w,f,slot);
  }
  function hatch(w,c) {
    if(!c.pending || !subjects.every(k=>c.done.includes(k)) || !Number.isSafeInteger(c.rounds) || c.rounds<=w.lastRound)return false;
    w.lastRound=c.rounds;
    const id=w.harvests%animals.length;
    const pet=w.book[id] ||= {visits:0,name:''};
    pet.visits++;
    w.companion=w.lastPet=id;
    w.lastFlower=w.seed;
    grow(w,w.seed);
    w.bonus=rainbowPair(w);
    if(w.bonus)grow(w,4);
    w.seed=(w.seed+1)%4;
    w.harvests++;
    return true;
  }
  // A different encounter each day, in a shuffled order per six-day block.
  function schedule(block) {
    const order=[0,1,2,3,4,5];
    let seed=block+753;
    for(let n=5;n>0;n--){
      seed=(seed*16807)%2147483647;
      const k=seed%(n+1);
      [order[n],order[k]]=[order[k],order[n]];
    }
    return order;
  }
  function eventFor(d) {
    const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
    const block=Math.floor(day/6),order=schedule(block);
    if(order[0]===schedule(block-1)[5])[order[0],order[1]]=[order[1],order[0]];
    return order[day%6];
  }
  // Only remember the most recent helped questions. This does not change
  // learning scores, the order of questions or the rewards for a set.
  function remember(w,key,helped){
    if(!key || key.length>128)return false;
    const seen=w.review.indexOf(key);
    if(seen>=0)w.review.splice(seen,1);
    if(helped){
      w.review.push(key);
      if(w.review.length>20)w.review.shift();
    }
    return seen>=0&&!helped;
  }
  function progress(c) {return subjects.filter(k=>c.done.includes(k)).length}
  function chapter(kind,n) {
    return chapters.findIndex(([, , ,s,start,length])=>subjects[s]===kind && n>=start && n<start+length);
  }
  return {read,name,lessons,subjects,supplies,flowers,eggs,animals,chapters,events,seasons,loose,place,move,rainbowPair,grow,hatch,eventFor,remember,progress,chapter};
})();
