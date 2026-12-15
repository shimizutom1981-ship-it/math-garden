/* Play by setting a clock, catching fish, building, investigating and listening.
 * Each round is independent of scored practice and never writes learner data. */
const RainbowTown = (() => {
  'use strict';
  const list = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  function shuffled(values) {
    const a = values.slice();
    for (let i=a.length-1; i>0; i--) {
      const j = rand(0,i);
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  const svg = (art, box='0 0 96 80', label='') =>
    `<svg viewBox="${box}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  const sparkle = (x,y) => `<path transform="translate(${x} ${y})" d="M0 -8Q1 -1 7 0Q1 1 0 8Q-1 1 -7 0Q-1 -1 0 -8" fill="#ffc342"/>`;
  const heart = (x,y,k=1,color='#f0666f') => `<path transform="translate(${x} ${y}) scale(${k})" fill="${color}" d="M0 8C-17 -3 -6 -12 0 -5C6 -12 17 -3 0 8Z"/>`;
  const prompt = text => `<p class="rt-ask">${text}</p>`;
  const helper = text => `<p class="rt-helper">${text}</p>`;
  const check = text => `<button class="rt-check" data-play="check">${text}</button>`;
  const done = (s,message) => {s.won=true; return {won:true,message}};
  function toggle(array,id) {
    const i = array.indexOf(id);
    if (i<0) array.push(id);
    else array.splice(i,1);
  }

  // Train. Use minutes throughout, including both hand angles and the hour rollover.
  const engine = `<g stroke="#294e5c" stroke-width="2.5">
    <rect x="7" y="13" width="70" height="49" rx="10" fill="#fff6ce"/>
    <path d="M7 30H73Q83 30 87 48L88 57Q88 63 80 63H14Q7 63 7 56Z" fill="#f17554"/>
    <rect x="5" y="9" width="72" height="10" rx="5" fill="#438b92"/>
    <g fill="#b8edfa"><rect x="14" y="24" width="14" height="20" rx="3"/><rect x="34" y="24" width="14" height="20" rx="3"/>
      <path d="M56 24H69Q77 24 80 42H56Z"/></g>
    <path d="M10 51H77" stroke="#ffdb72" stroke-width="5"/>
    <circle cx="82" cy="51" r="5" fill="#fffbd1"/>
    <path d="M7 63H89" stroke-width="5"/>
    ${[22,66].map(x=>`<circle cx="${x}" cy="65" r="9" fill="#476174"/><circle cx="${x}" cy="65" r="3" stroke="none" fill="#d4e6eb"/>`).join('')}
  </g>`;
  const stations = ['ひまわり','さくら','しおかぜ','にじ','どんぐり','ほしぞら'];
  function railway(won) {
    const tree = '<path d="M0 0v-17" stroke="#855a3f" stroke-width="3"/><path d="M-9 -9Q-8 -27 0 -31Q8 -27 9 -9Q0 -4 -9 -9" fill="#5c9970"/>';
    return svg(`<rect width="380" height="72" rx="16" fill="#ceeef4"/>
      <circle cx="273" cy="21" r="15" fill="#ffd46a"/>
      <path d="M105 25q-4 -12 9 -12q7 -18 20 -4q13 -2 12 9q8 0 9 7Z" fill="white"/>
      <path d="M0 37Q63 12 126 46Q214 6 285 36Q350 17 380 32V60H0Z" fill="#9ecfa6"/>
      <path d="M0 53Q90 25 166 47Q225 55 304 32Q365 24 380 32V62H0Z" fill="#cbe798"/>
      ${[6,105,201,253,371].map((x,i)=>`<g transform="translate(${x} 54) scale(${.6+i%3*.2})">${tree}</g>`).join('')}
      <g stroke="#725238" stroke-width="2"><path d="M307 53V25H352V53" fill="#fff5cd"/>
        <path d="M301 26L312 13H347L358 26Z" fill="#42898d"/>
        <rect x="324" y="34" width="11" height="19" fill="#d08d5d"/>
        <path d="M3 64H377" stroke-width="7" stroke-dasharray="5 5"/><path d="M1 59H379" stroke="#4b6475" stroke-width="4"/></g>
      <g class="${won?'rt-arrive':''}" transform="translate(${won?295:22} 6) scale(.72)">${engine}</g>`, '0 0 380 72');
  }
  const hour = t => Math.floor(t/60)%12 || 12;
  const minutes = n => n+(n%10===0?'ぷん':'ふん');
  const time = t => hour(t)+'じ'+(t%60?' '+minutes(t%60):'');
  function clock(t) {
    const marks = list(60,i=>`<path transform="rotate(${i*6})" d="M0 -80v${i%5===0?7:3}" stroke="${i%5===0?'#43575d':'#b4b7a6'}" stroke-width="${i%5===0?2.5:1.2}"/>`);
    const labels = list(12,i=>{
      const a=i*Math.PI/6;
      return `<text x="${Math.sin(a)*60}" y="${6-Math.cos(a)*60}">${i||12}</text>`;
    });
    return svg(`<circle r="88" fill="#fffef1" stroke="#477a77" stroke-width="5"/>${marks}
        <g fill="#304e50" text-anchor="middle" font-size="17" font-weight="800">${labels}</g>
        <path d="M0 5V-33" transform="rotate(${t*.5})" stroke="#275a96" stroke-width="8"/>
        <path d="M0 9V-47" transform="rotate(${t*6})" stroke="#da5c42" stroke-width="4.5"/>
        <circle r="6" fill="#f6be54" stroke="#5a503d" stroke-width="2"/> `, '-92 -92 184 184',time(t));
  }
  const train = {
    id:'train', title:'でんしゃの うんてんし', topic:'とけい・じかん', icon:svg(engine),
    create(level,round) {
      const start = (7+rand(0,3))*60+(level?[15,25,40,45,50,55][rand(0,5)]:0);
      const ride = level ? 5*rand(3,11) : 60*rand(1,2)+30*(round%2);
      return {level,start,ride,at:start,station:stations[round%stations.length]};
    },
    tell(s) {
      const read = t => clockReading(hour(t),t%60);
      return s.level ? `${read(s.start)}に しゅっぱつ。 ${clockMinuteReading(s.ride)} のるよ。つく じこくに とけいを あわせよう。` :
        `${s.station}えき ゆき。 ${read(s.start+s.ride)}に あわせて しゅっぱつしよう！`;
    },
    render(s) {
      const step = n => `<button data-play="go:${n}" ${s.level && (s.at+n<s.start || s.at+n>s.start+90) ? 'disabled':''}>${n>0?'＋':'−'}${Math.abs(n)===60?'1じかん':minutes(Math.abs(n))}</button>`;
      return prompt(s.level ? `${time(s.start)}に しゅっぱつ。 ${minutes(s.ride)} のるよ。<br>つく じこくに とけいを あわせよう！` :
        `${s.station}えき ゆき　${time(s.start+s.ride)} はつ<br>とけいを あわせて しゅっぱつ！`)+
        `<div class="rt-track">${railway(s.won)}</div>
        <div class="rt-clock">${clock(s.at)}
          ${s.won?`<strong class="rt-arrival">${time(s.at)}</strong>`:
            `<div class="rt-clock-keys">${s.level ? step(5)+step(10)+step(30)+step(-5) : step(60)+step(-60)+step(30)+step(-30)}</div>`}
        </div>` + (s.won?'':check(s.level?'ここで とまる！':'しゅっぱつ！'));
    },
    act(s,action) {
      if (s.won) return;
      const target=s.start+s.ride;
      if (action==='check') {
        if (s.at%720===target%720) return done(s,s.level ?
          `${time(s.start)}から ${minutes(s.ride)}で ${time(target)}。ぴったり とうちゃく！` :
          `${time(target)}、しゅっぱつ！ ${s.station}えきへ いってきます！`);
        if (s.level) return {message:s.at===s.start?'まだ しゅっぱつの じこくだよ。＋で すすもう。':`いま ${minutes(s.at-s.start)} すすんだよ。${s.at<target?'もうすこし すすもう。':'いきすぎたよ。もどってみよう。'}`};
        return {message:`いまは ${time(s.at)}。`+(s.at%60!==target%60 ?
          `ながい はりを ${target%60===0?12:6}に しよう。`:'みじかい はりで なんじか みよう。')};
      }
      const n=Number(action.split(':')[1]);
      if (!action.startsWith('go:') || !(s.level?[5,10,30,-5]:[60,-60,30,-30]).includes(n)) return;
      const t=s.at+n;
      if (s.level && (t<s.start || t>s.start+90)) return;
      s.at=s.level?t:(t+720)%720;
    },
    hint(s) {
      if (!s.level) return `みじかい はりは ${hour(s.start+s.ride)}${s.ride%60?'と '+hour(s.start+s.ride+60)+'の あいだ':'の ところ'}。ながい はりは ${s.ride%60?6:12}だよ。`;
      const untilHour=60-s.start%60;
      return s.ride>=untilHour ? `しゅっぱつから ${minutes(untilHour)}で ${time(s.start+untilHour)}。${s.ride>untilHour?'そこから '+minutes(s.ride-untilHour)+' すすむよ。':'そこで とまろう！'}` :
        `${minutes(s.start%60)}に ${minutes(s.ride)}を たそう。ながい はりの すうじ ひとつで 5ふんだよ。`;
    }
  };

  // Fishing. Stripes and spots distinguish the two fish independently of color.
  const fishNames=['あかい しましま','あおい みずたま'];
  const countFish = n => n+([1,6,8].includes(n)?'ぴき':n===3?'びき':'ひき');
  function fish(type) {
    const color=type?'#5db1ec':'#ff9c6f', ink=type?'#285788':'#904848', fin=type?'#84dff6':'#ffd174';
    return `<g stroke="${ink}" stroke-width="2.4">
      <path d="M27 17Q32 0 51 8L52 19M29 40Q42 55 48 41" fill="${fin}"/>
      <path d="M59 28Q83 4 79 22L76 29Q87 53 59 36Z" fill="${fin}"/>
      <path d="M6 30Q5 15 29 12Q54 9 66 30Q57 47 31 46Q7 46 6 30Z" fill="${color}"/>
      ${type ? '<g fill="#e2fafb" stroke="none"><circle cx="29" cy="20" r="4"/><circle cx="39" cy="31" r="5"/><circle cx="48" cy="21" r="4"/><circle cx="53" cy="36" r="3"/></g>' :
        '<path d="M27 16Q22 28 28 42M44 16Q38 29 45 41" stroke="#fff7d9" stroke-width="6" fill="none"/>'}
      <circle cx="17" cy="27" r="4" fill="#25475a" stroke="none"/><circle cx="18" cy="26" r="1.3" fill="white" stroke="none"/>
      <path d="M10 35Q15 39 18 34" fill="none"/>
    </g>`;
  }
  const fishBadge = type=>svg(fish(type),'0 0 86 54');
  const caught = (s,type) => s.selected.filter(i=>s.pool[i]===type).length;
  const fishing = {
    id:'fishing',title:'さかなつり',topic:'かず・くらべる',
    icon:svg(`<path d="M6 60Q22 49 39 57T81 57Q95 75 70 76H29Q6 76 6 60" fill="#82d5e1"/>
      <g transform="translate(1 29) rotate(-24) scale(.93)">${fish(0)}</g>
      <circle cx="75" cy="14" r="5" fill="#ccf4fd" stroke="#58b5c6" stroke-width="2"/>${sparkle(21,16)}`),
    create(level,round) {
      const more=round%2, less=1-more;
      const goals=[0,0];
      goals[less]=level?rand(1,3):0;
      goals[more]=level?goals[less]+1+(round%2):rand(1,4);
      const pool=Array.from({length:level?9:6},(_,i)=>i<(level?5:4)?more:less);
      return {level,pool:shuffled(pool),selected:[],goals,more};
    },
    task(s) {
      const m=s.more,l=1-m;
      return s.level ? `ぜんぶで ${countFish(s.goals[m]+s.goals[l])}。${fishNames[m]}を ${fishNames[l]}より ${countFish(s.goals[m]-s.goals[l])} おおく つろう。` :
        `${fishNames[m]}を ${countFish(s.goals[m])} つろう！`;
    },
    tell(s) {
      return this.task(s).replace(/1ぴき/g,'いっぴき').replace(/6ぴき/g,'ろっぴき').replace(/8ぴき/g,'はっぴき');
    },
    render(s) {
      return prompt(this.task(s))+
        `<div class="rt-pond">${s.pool.map((type,i)=>{
          const active=s.selected.includes(i);
          return `<button data-play="fish:${i}" aria-label="${i+1}ばん ${fishNames[type]}を ${active?'にがす':'つる'}" aria-pressed="${active}">${fishBadge(type)}</button>`;
        }).join('')}</div>
        <div class="rt-catch" aria-live="polite">${[0,1].map(type=>`<span>${fishBadge(type)}<b>${caught(s,type)}</b></span>`).join('')}
          <span>ぜんぶで <b>${s.selected.length}</b></span></div>`+
        (s.won?'':helper('さかなを タッチ！　もういちどで にがせるよ。')+check('かずを たしかめる'));
    },
    act(s,action) {
      if (s.won) return;
      const m=s.more,l=1-m;
      if (action==='check') {
        const total=s.goals[m]+s.goals[l], difference=s.goals[m]-s.goals[l];
        if (caught(s,m)===s.goals[m] && caught(s,l)===s.goals[l]) {
          return done(s,s.level ?
            `${s.goals[m]} と ${s.goals[l]}で ${countFish(total)}！ ${fishNames[m]}が ${countFish(difference)} おおいね。` :
            `${fishNames[m]}が ${countFish(total)}！ じょうずに つれたね！`);
        }
        if (!s.level && caught(s,l)>0) return {message:`${fishNames[l]}は にがそう。もういちど タッチ！`};
        const need=total-s.selected.length;
        if (need!==0) return {message:need>0?`ぜんぶで あと ${countFish(need)} つろう！`:`${countFish(-need)} おおいよ。にがしてみよう。`};
        const swap=caught(s,m)>s.goals[m]?m:l;
        return {message:`ぜんぶの かずは ぴったり！ ${fishNames[swap]}を 1ぴき にがして、もう いっぽうを つろう。`};
      }
      const i=Number(action.split(':')[1]);
      if (action.startsWith('fish:') && Number.isInteger(i) && s.pool[i]!==undefined) toggle(s.selected,i);
    },
    hint(s) {
      const m=s.more,l=1-m;
      return s.level ? `まず どちらも ${countFish(s.goals[l])}ずつ つろう。それから ${fishNames[m]}を ${countFish(s.goals[m]-s.goals[l])} たそう！` :
        `${s.more?'まるい もよう':'しろい せん'}を みつけて、${countFish(s.goals[m])} つろう。チェックが ついたら つれたよ。`;
    }
  };

  // Cottage. Young builders match outlines. Then tile any rectangle of a given area.
  const parts=[
    {name:'さんかく',path:'M0 -20L24 18H-24Z',color:'#e97959',edge:'#974734',tip:'かどが 3つの かたちだよ。'},
    {name:'まる',path:'M0 -19A19 19 0 1 1 0 19A19 19 0 1 1 0 -19',color:'#72cee2',edge:'#33657e',tip:'ころころ ころがるよ。かどが ないね。'},
    {name:'ましかく',path:'M-18 -18H18V18H-18Z',color:'#83cb93',edge:'#43785c',tip:'4つの へんが みんな おなじ ながさだよ。'},
    {name:'ながしかく',path:'M-12 -20H12V20H-12Z',color:'#f6bd58',edge:'#915d2b',tip:'たてが ながくて、かどが 4つ あるよ。'}
  ];
  const locations=['やね','ひだりの まど','みぎの まど','ドア'];
  function piece(id,active=false) {
    const p=parts[id];
    return `<path d="${p.path}" fill="${active?'#fff49d':p.color}" stroke="${active?'#714309':p.edge}" stroke-width="2.6" ${active?'stroke-dasharray="4 4"':''}/>`;
  }
  function cottage(slots=[0,1,2,3],count=4) {
    const at=[[95,49,3.2,1.45],[56,98,.8,.8],[134,98,.8,.8],[95,113,1.15,1.15]];
    return `<path d="M31 74H159V136H31Z" fill="#fff2c6" stroke="#8e6643" stroke-width="3"/>
      <path d="M32 79H157" stroke="#c28d5d" stroke-opacity=".28" stroke-width="6"/>
      <rect x="131" y="35" width="13" height="34" fill="#c47e58" stroke="#8e5131" stroke-width="3"/>
      ${slots.map((id,i)=>{
        const [x,y,kx,ky]=at[i];
        return `<g transform="translate(${x} ${y}) scale(${kx} ${ky})" ${i>count?'opacity=".17"':''}>
          ${piece(id,i===count)}
          ${i<count && (id===1 || id===2)?'<path d="M-16 0H16M0 -16V16" stroke="#fff8dd" stroke-width="3"/>':''}
          ${i<count && id===3?'<circle cx="6" r="2.5" fill="#94562a"/>':''}
          ${i===count?`<text x="0" y="${i===0?11:7}" text-anchor="middle" font-size="21" font-weight="900" fill="#753e19" transform="scale(${i===0?.5:1} 1)">?</text>`:''}
        </g>`;
      }).join('')}
      <path d="M9 137Q8 122 22 121Q29 104 43 116Q64 116 62 137M128 137Q130 119 146 122Q163 104 169 123Q184 122 181 137" fill="#65aa71"/>
      <path d="M23 124h.1M42 126h.1M148 128h.1M164 122h.1" stroke="#fff09b" stroke-width="7"/>
      <path d="M12 138H178" stroke="#4f8d63" stroke-width="4"/>`;
  }
  function footprint(selected) {
    const x=selected.map(i=>i%4),y=selected.map(i=>Math.floor(i/4));
    const w=Math.max(...x)-Math.min(...x)+1,h=Math.max(...y)-Math.min(...y)+1;
    return {w,h,x:Math.min(...x),y:Math.min(...y),full:selected.length>0 && w*h===selected.length};
  }
  const house = {
    id:'house',title:'おうちづくり',topic:'かたち・めんせき',
    icon:svg(`<g transform="translate(-1 1) scale(.51)">${cottage()}</g>${sparkle(76,12)}`),
    create(level,round) {
      const dims=[[2,3],[2,4],[3,3],[3,4],[2,2]][round%5];
      return {level,slots:[0,...shuffled([1,2]),3],count:0,choices:shuffled([0,1,2,3]),dims,selected:[]};
    },
    tell(s) {
      return s.level ? `ひとますが いちへいほうメートル。 ${s.dims[0]*s.dims[1]} へいほうメートルの ゆかを つくろう。しかくく、すきまを あけずに ならべてね。` :
        s.count===4?'おうちが できたよ！':`${locations[s.count]}に はまる かたちは どれ？`;
    },
    render(s) {
      if (!s.level) {
        const scene=svg(`<rect width="190" height="150" rx="19" fill="#dff6fa"/>
          <circle cx="31" cy="24" r="14" fill="#ffd166"/><ellipse cx="97" cy="139" rx="97" ry="11" fill="#bde58d"/>
          ${cottage(s.slots,s.count)}${s.won?sparkle(71,19)+sparkle(162,50):''}`, '0 0 190 150',s.won?'かんせいした おうち':locations[s.count]+'の かたちに はてなマーク');
        return prompt(this.tell(s))+`<div class="rt-house">${scene}</div>
          <div class="rt-parts">${s.choices.map(id=>`<button data-play="part:${id}" ${s.slots.indexOf(id)<s.count?'disabled':''}>
            ${svg(piece(id),'-27 -23 54 46')}${parts[id].name}</button>`).join('')}</div>`;
      }
      const area=s.dims[0]*s.dims[1];
      const {w,h,full,x,y}=footprint(s.selected);
      const built=s.won?`<div class="rt-built" style="left:${(x+w/2)*25}%;top:${(y+h/2)*25}%;width:${Math.min(w,h)*24}%">${svg(cottage(),'0 0 190 150','かんせいした おうち')}</div>`:'';
      return prompt(`1マスが 1m²。 ${area}m²の ゆかを つくろう！`)+
        helper('しかくく すきまなく タッチ。もういちどで はがせるよ。')+
        `<div class="rt-floor">${list(16,i=>`<button aria-label="うえから ${Math.floor(i/4)+1}れつめ ひだりから ${i%4+1}ばんめ" aria-pressed="${s.selected.includes(i)}" data-play="tile:${i}"></button>`)}${built}</div>
        <div class="rt-size" aria-live="polite">${full?`たて ${h}m × よこ ${w}m`:s.selected.length?`${s.selected.length}マス おいたよ`:'すきな ところから はじめよう'}</div>`+
        (s.won?'':check('ここに たてる！'));
    },
    act(s,action) {
      if (s.won) return;
      const id=Number(action.split(':')[1]);
      if (!s.level) {
        if (!action.startsWith('part:') || !s.choices.includes(id) || s.slots.indexOf(id)<s.count) return;
        if (id!==s.slots[s.count]) return {message:`これは ${parts[id].name}。${parts[s.slots[s.count]].tip}`};
        s.count++;
        if (s.count===4) return done(s,'ドアも ぴったり！ あたらしい おうちが できたね。');
        return {message:`${parts[id].name}が ぴったり！ つぎは ${locations[s.count]}だよ。`};
      }
      if (action.startsWith('tile:') && Number.isInteger(id) && id>=0 && id<16) toggle(s.selected,id);
      if (action!=='check') return;
      const {w,h,full}=footprint(s.selected);
      const area=s.dims[0]*s.dims[1], missing=area-s.selected.length;
      if (missing!==0) return {message:missing>0?`あと ${missing}マス おいてみよう。`:`${-missing}マス おおいよ。はしから はがそう。`};
      if (!full) return {message:'ひろさは ぴったり！ でこぼこが ないように、れつの ながさを そろえよう。'};
      return done(s,`たて ${h}m × よこ ${w}m ＝ ${area}m²。じょうぶな ゆかの できあがり！`);
    },
    hint(s) {
      if (s.level) return `${s.dims[1]}マスずつ、${s.dims[0]}れつに ならべてみよう。むきを かえても いいよ！`;
      return s.won?'かたちが ぜんぶ そろったね！':parts[s.slots[s.count]].tip;
    }
  };

  // The detective and vet see the same three original animal characters.
  const animals=[
    {name:'うさぎ',coat:'#fff8ed',ink:'#936258',ears:'<path d="M31 44C-7 -7 43 -17 49 34M78 32C94 -19 131 -5 97 46"/><path d="M35 30Q14 0 37 22L41 33M86 30Q109 -6 94 26L90 32" fill="#efa9a0" stroke="none"/>'},
    {name:'ねこ',coat:'#ffca78',ink:'#89542f',ears:'<path d="M20 54L24 11Q26 6 32 11L57 32M71 31L98 10Q103 7 104 13L108 57"/><path d="M28 40L30 19L44 31M84 30L98 19L100 41" fill="#f3907b" stroke="none"/>'},
    {name:'くま',coat:'#d79d68',ink:'#6a4434',ears:'<circle cx="29" cy="29" r="18"/><circle cx="99" cy="29" r="18"/><g stroke="none" fill="#f7c4aa"><circle cx="29" cy="29" r="10"/><circle cx="99" cy="29" r="10"/></g>'}
  ];
  const smile = '<path d="M53 75Q59 81 64 73Q69 81 75 75" fill="none" stroke="#573e37" stroke-width="2.6"/>';
  const nose = '<path d="M59 68Q64 64 69 68Q69 71 64 74Q59 71 59 68" fill="#5d4237" stroke="none"/>';
  const star = (x,y) => `<path transform="translate(${x} ${y})" d="M0 -11L3 -4L11 -3L6 2L7 10L0 6L-7 10L-6 2L-11 -3L-3 -4Z" fill="#ffd448"/>`;
  function animal(index,scarf,badge,happy=false) {
    const a=animals[index];
    const ribbon=scarf?'#2767bb':'#da3f50';
    return `<g stroke="${a.ink}" stroke-width="3" fill="${a.coat}">
      <ellipse cx="64" cy="108" rx="31" ry="29"/>
      <ellipse cx="64" cy="111" rx="19" ry="19" fill="#ffefd5" stroke="none"/>
      <ellipse cx="34" cy="103" rx="10" ry="15" transform="rotate(25 34 103)"/>
      <ellipse cx="94" cy="103" rx="10" ry="15" transform="rotate(-25 94 103)"/>
      <ellipse cx="46" cy="133" rx="15" ry="10"/><ellipse cx="82" cy="133" rx="15" ry="10"/>
      ${a.ears}
      <path d="M21 60C22 14 106 14 107 60C112 107 16 107 21 60Z"/>
      ${index===1?'<path d="M56 29L58 37M64 28V39M72 29L70 37" stroke="#d9893c" stroke-width="5"/><path d="M28 69L12 66M28 75L14 79M100 69L116 66M100 75L114 79" stroke-width="2"/>':''}
      <g stroke="none"><ellipse cx="35" cy="71" rx="7" ry="4.5" fill="#ff9a90"/><ellipse cx="93" cy="71" rx="7" ry="4.5" fill="#ff9a90"/>
        <ellipse cx="64" cy="73" rx="17" ry="11" fill="#fff3db"/>
        ${happy?'<path d="M40 60Q45 51 50 60M78 60Q83 51 88 60" fill="none" stroke="#493431" stroke-width="4"/>':
          '<g fill="#46312e"><ellipse cx="45" cy="58" rx="4" ry="5"/><ellipse cx="83" cy="58" rx="4" ry="5"/></g><path d="M46 56h.1M84 56h.1" stroke="white" stroke-width="2.4"/>'}
      </g>
      ${nose}${smile}
      ${scarf!==undefined?`<path d="M34 87Q64 97 94 87L95 101Q91 106 88 104L92 124L74 126L72 107Q48 109 32 101Z" fill="${ribbon}" stroke="${scarf?'#274e8b':'#953541'}"/>
        ${badge===undefined?'':`<circle cx="64" cy="102" r="15" stroke="#674d48" stroke-width="2" fill="#fffdf2"/>
          <g stroke-width="1.5" stroke="#6f4933">${badge?star(64,102):heart(64,102,1.08)}</g>`}`:''}
    </g>`;
  }
  const ribbons=['あか','あお'], badges=['ハート','ほし'];
  const detectiveNames=['ソラ','リリ','ユキ','モモ','ココ','ハル','ニコ','ポポ'];
  const finds=['ぼうし','おさいふ','てぶくろ','かさ','ハンカチ','スケッチブック','リュック'];
  function clue(field,value,negative) {
    const what=[animals[value]?.name,ribbons[value]+'い マフラー',badges[value]+'の バッジ'][field];
    return what+(negative?'じゃないよ。':'だよ。');
  }
  const labelOf = a=>animals[a[0]].name+' '+ribbons[a[1]]+(a[2]===undefined?'':' '+badges[a[2]]);
  const detective = {
    id:'detective',title:'にわの たんてい',topic:'よむ・すいり',
    icon:svg(`<g stroke="#605347" stroke-width="3"><path d="M54 49L78 70" stroke-width="14"/><path d="M54 49L78 70" stroke-width="9" stroke="#bd754e"/>
      <circle cx="36" cy="31" r="27" fill="#f9ce70"/><circle cx="36" cy="31" r="20" fill="#d8f6ff"/>
      <g transform="translate(36 32) rotate(-14)" fill="#7f6052" stroke="none"><circle cx="-9" cy="-5" r="4"/><circle cx="0" cy="-10" r="4"/><circle cx="9" cy="-5" r="4"/><path d="M-9 7Q0 -9 9 7Q10 13 0 11Q-10 13 -9 7"/></g>
      </g>${sparkle(77,18)}`),
    create(level,round) {
      // Each decoy differs from the owner in exactly one field. Every clue matters.
      const species=shuffled([0,1,2]), owner=[species[0],rand(0,1)];
      if (level) owner.push(rand(0,1));
      const decoys=owner.map((value,i)=>{
        const a=owner.slice();
        a[i]=i===0?species[1]:1-value;
        return a;
      });
      const friends=shuffled([owner,...decoys]);
      const order=shuffled(owner.map((_,i)=>i));
      const clues=owner.map((value,i)=>{
        const negative=level && (i===order[0] || (round%2===1 && i===order[1]));
        return clue(i,negative?decoys[i][i]:value,negative);
      });
      return {level,order,clues,friends,answer:friends.indexOf(owner),names:shuffled(detectiveNames).slice(0,friends.length),item:finds[round%finds.length],selected:-1};
    },
    tell(s) {
      return `おとしものの ${s.item}は だれの？ ${s.order.map(i=>s.clues[i]).join(' ')}`;
    },
    render(s) {
      return prompt(`おとしものの 「${s.item}」は だれの？`)+
        `<ol class="rt-clues">${s.order.map(i=>`<li>${s.clues[i]}</li>`).join('')}</ol>
        <div class="rt-friends ${s.level?'rt-four':''}">${s.friends.map((a,i)=>`<button data-play="pick:${i}" aria-pressed="${s.selected===i}">
          ${svg(animal(a[0],a[1],a[2],s.won && i===s.answer),'0 0 128 129')}
          <b>${s.names[i]}</b><small>${labelOf(a)}</small></button>`).join('')}</div>` +(s.won?'':check('この こに わたす'));
    },
    act(s,action) {
      if (s.won) return;
      const i=Number(action.split(':')[1]);
      if (action.startsWith('pick:') && Number.isInteger(i) && s.friends[i]) s.selected=i;
      if (action!=='check') return;
      if (s.selected<0) return {message:'てがかりに あう こを タッチしよう。'};
      const who=s.names[s.selected];
      if (s.selected===s.answer) return done(s,`${who}「わたしの ${s.item}！ みつけてくれて ありがとう！」`);
      const wrong=s.friends[s.selected].findIndex((v,k)=>v!==s.friends[s.answer][k]);
      const part=[animals[s.friends[s.selected][0]].name,ribbons[s.friends[s.selected][1]]+'い マフラー',badges[s.friends[s.selected][2]]+'の バッジ'][wrong];
      return {message:`${who}は ${part}。${s.order.indexOf(wrong)+1}ばんの てがかりと ちがうよ。もういちど！`};
    },
    hint(s) {
      const first=s.order[0];
      const excluded=s.friends.findIndex(a=>a[first]!==s.friends[s.answer][first]);
      return `1ばんの てがかりで、${s.names[excluded]}は ちがうと わかるよ。のこりの こを くらべよう。`;
    }
  };

  // English is always visible. Speech is opt-in and uses the app's audio settings.
  const body=[
    {word:'ears',name:'みみ',points:[[27,19],[101,19]],art:'<path d="M-13 12Q-32 -35 -3 -8L0 10M13 12Q32 -35 3 -8L0 10" fill="#ffdfd0" stroke="#985e48" stroke-width="2.5"/>'},
    {word:'eyes',name:'め',points:[[45,58],[83,58]],art:'<g fill="#493934"><ellipse cx="-10" rx="5" ry="7"/><ellipse cx="10" rx="5" ry="7"/></g><path d="M-9 -3h.1M11 -3h.1" stroke="white" stroke-width="3"/>'},
    {word:'nose',name:'はな',points:[[64,69]],art:`<g transform="scale(1.65) translate(-64 -72)">${nose}${smile}</g>`},
    {word:'tummy',name:'おなか',points:[[64,110]],art:'<ellipse rx="15" ry="14" fill="#fac174" stroke="#965d39" stroke-width="2"/><ellipse rx="10" ry="11" fill="#fff2cf"/><circle cy="4" r="1.8" fill="#9a684a"/>'},
    {word:'feet',name:'あし',points:[[46,133],[82,133]],art:'<g fill="#ffca78" stroke="#89542f" stroke-width="2"><ellipse cx="-10" rx="9" ry="7"/><ellipse cx="10" rx="9" ry="7"/></g><path d="M-12 4V6M-8 4V6M8 4V6M12 4V6" stroke="#89542f" stroke-width="1.6"/>'}
  ];
  function phrase(s) {
    const words=s.order.map(i=>body[i].word);
    return s.level ? `Check my ${words[0]} first, then my ${words[1]}.` : `Please check my ${words[0]}.`;
  }
  const canSpeakEnglish = () => data.sound && !data.noListening &&
    typeof speechSynthesis!=='undefined' && typeof SpeechSynthesisUtterance!=='undefined';
  const vet={
    id:'vet',title:'どうぶつの おいしゃさん',topic:'からだの えいご',
    icon:svg(`<g transform="translate(9 1) scale(.54)">${animal(0)}</g>
      <circle cx="73" cy="55" r="19" fill="#fff6ee" stroke="#40897d" stroke-width="3"/>${heart(73,55,1.4)}`),
    create(level,round) {
      const options=shuffled([0,1,2,3,4]).slice(0,level?4:3);
      return {level,patient:round%animals.length,order:options.slice(0,level?2:1),options:shuffled(options),step:0};
    },
    tell(s) {
      return s.level?'えいごで たのまれた じゅんに、ふたつ タッチしよう。':'えいごで たのまれた ところを タッチしよう。';
    },
    render(s) {
      const marks=s.order.slice(0,s.step).map(id=>body[id].points.map(([x,y])=>
        `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#26826f" stroke-width="3"/>`).join('')).join('');
      // Mirror the labelled buttons on the picture. The five hit areas share
      // boundaries but never overlap, even when the drawing is scaled.
      const hitAreas=[
        'M0 0H128V40H0Z',
        'M0 40H128V88H78V56H50V88H0Z',
        'M50 56H78V88H50Z',
        'M0 88H128V122H0Z',
        'M0 122H128V147H0Z'
      ].map((d,i)=>`<path d="${d}" aria-hidden="true" class="rt-exam" data-play="body:${i}"/>`).join('');
      const patient=svg(`${animal(s.patient,undefined,undefined,s.won)}${marks}${s.won?heart(10,30)+heart(116,93):hitAreas}`,'0 0 128 147',animals[s.patient].name);
      return prompt(this.tell(s))+
        `<div class="rt-clinic">${patient}
          <div><p lang="en">${s.won?'Thank you!':phrase(s)}</p>${!s.won && canSpeakEnglish()?'<button data-play="listen">▶ えいごを きく</button>':''}</div>
        </div>
        <div class="rt-vet-options">${s.options.map(id=>{
          const order=s.order.slice(0,s.step).indexOf(id);
          return `<button data-play="see:${id}" ${order<0?'':'disabled'}>${svg(body[id].art,'-23 -18 46 36')}${order<0?'':'✓ '}${body[id].name}</button>`;
        }).join('')}</div>`;
    },
    act(s,action) {
      if (action==='listen' && canSpeakEnglish()) return englishSay(phrase(s));
      if (s.won) return;
      const id=Number(action.split(':')[1]);
      if (!body[id] || !(action.startsWith('body:') || (action.startsWith('see:')&&s.options.includes(id))))return;
      if(s.order.slice(0,s.step).includes(id))return {message:'そこは もう みたね。つぎは '+body[s.order[s.step]].word+' だよ。'};
      const chosen=body[id], goal=body[s.order[s.step]];
      if (id!==s.order[s.step]) return {message:`${chosen.name}は ${chosen.word}。${s.step?'つぎ':'いま'}は ${goal.word}を さがそう。`};
      s.step++;
      if (s.step===s.order.length) return done(s,s.order.map(i=>body[i].word+' は「'+body[i].name+'」').join('、')+'。Thank you! げんきだよ！');
      return {message:`${goal.word}は ${goal.name}！ つぎは ${body[s.order[s.step]].word} だよ。`};
    },
    hint(s) {
      const part=body[s.order[s.step]??s.order[0]];
      return (s.level?'first は「はじめに」、then は「つぎに」。':'')+`${part.word} は「${part.name}」だよ。`;
    }
  };
  return [train,fishing,house,detective,vet].map(game=>({
    ...game,
    render:s=>`<div class="rt-screen">${game.render(s)}</div>`
  }));
})();
