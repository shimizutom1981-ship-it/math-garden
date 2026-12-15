// Self-contained, replayable play sets. All quantities are integer counts (yen, mL, pieces).
const RainbowKitchen = (() => {
  'use strict';
  const times = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const sum = (list) => list.reduce((n,x)=>n+x,0);
  const at = (list,round) => list[round % list.length];
  const svg = (w,h,body,x=0,y=0) => `<svg aria-hidden="true" focusable="false" viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const icon = body => svg(96,80,body);
  const group = (x,y,k,body) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
  const star = (x,y,k=1) => group(x,y,k,'<path d="M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z" fill="#ffe885" stroke="#b77831" stroke-width="1.2"/>');
  const eyes = '<g fill="#533c38"><circle cx="-6" cy="-1" r="1.8"/><circle cx="6" cy="-1" r="1.8"/><path d="M-2 2Q0 5 2 2" fill="none" stroke="#533c38" stroke-width="1.5" stroke-linecap="round"/></g><g fill="#f58e86"><ellipse cx="-10" cy="2" rx="2.5" ry="1.5"/><ellipse cx="10" cy="2" rx="2.5" ry="1.5"/></g>';
  const face = (i,happy=false) => {
    const fur = ['#fff8ea','#dfaa78','#ffd28c','#f7c3c8'][i];
    const ears = [
      '<ellipse cx="10" cy="-14" rx="5" ry="13"/><ellipse cx="10" cy="-14" rx="2" ry="8" fill="#f9bbb3" stroke="none"/>',
      '<circle cx="13" cy="-9" r="6"/><circle cx="13" cy="-9" r="3" fill="#c78357" stroke="none"/>',
      '<path d="M4 -8L15 -19Q18 -19 16 -3"/><path d="M10 -10L14 -15L15 -7Z" fill="#f19279" stroke="none"/>',
      '<path d="M5 -10Q7 -24 17 -18Q21 -12 15 -5"/>'
    ][i];
    return `<g fill="${fur}" stroke="#6e4839" stroke-width="1.6" stroke-linejoin="round">${ears}<g transform="scale(-1 1)">${ears}</g><ellipse cy="1" rx="17" ry="14"/></g>`+
      (happy ? '<path d="M-10 0q3 -6 6 0M4 0q3 -6 6 0" stroke="#583d30" stroke-linecap="round" stroke-width="2" fill="none"/><path d="M-5 3q5 10 10 0" fill="#b75555"/>'+star(18,-16,.57) : eyes);
  };
  const animal = ['うさぎ','くま','ねこ','こぶた'];
  const berries = [
    ['いちご','<path fill="#f75857" stroke="#a43e36" stroke-width="1.3" d="M0 11C-6 10 -18 -6 -5 -8Q0 -9 5 -8C18 -6 6 10 0 11Z"/><path fill="#48865a" d="M-9 -9L-3 -9L0 -13L3 -9L9 -9L3 -6L0 -3L-3 -6Z"/><path stroke="#ffe99e" stroke-width="1.7" stroke-linecap="round" d="M-5 -3v1M4 -3v1M0 1v1M-3 4v1"/>'],
    ['ベリー','<circle r="10" fill="#6b77c1" stroke="#3c4189" stroke-width="1.4"/><circle r="3" cx="-3" cy="-4" fill="#a8bbee"/><path d="M4 -3L6 0L9 1L6 3L5 6L2 4L-1 4L1 1L1 -2Z" fill="#3c438c"/>'],
    ['みかん','<circle r="10" fill="#ffba45" stroke="#bd7028" stroke-width="1.5"/><path d="M0 -7Q2 -16 12 -10Q10 -5 0 -7" fill="#478655"/><path d="M-5 -4l-1 2" stroke="#ffe798" stroke-width="3.2" stroke-linecap="round"/>']
  ];
  const button = (id,content,cls='',attrs='') => `<button type="button" class="rk-btn ${cls}" data-play="${id}" ${attrs}>${content}</button>`;
  const go = text => button('check',text,'rk-go');
  const back = (s,label='ひとつ もどす') => button('back','↶ '+label,'rk-undo',s.moves.length?'':'disabled');
  const panel = (title,body) => `<div class="rk-panel"><div class="rk-task">${title}</div>${body}</div>`;
  const row = (n,body) => `<div class="rk-row" style="--rk-n:${n}">${body}</div>`;
  const response = (message,won=false) => ({message,won});
  const point = (r,angle) => [r*Math.sin(angle),-r*Math.cos(angle)].map(x=>+x.toFixed(3));
  const turn = 2*Math.PI;
  function wedge(radius,n,i) {
    const a=i*turn/n,b=(i+1)*turn/n;
    return `M0 0L${point(radius,a)}A${radius} ${radius} 0 0 1 ${point(radius,b)}Z`;
  }

  // Cake. The target specifies both the number of people and their portions.
  // Even an unhelpful cut can be tried, shared, and re-cut without a penalty.
  const icing = ['#ffdfdb','#dfdbff','#ffebac'];
  function cakePicture(flavor,n,given=0) {
    const base='<ellipse cy="6" rx="94" ry="92" fill="#bdcbbd"/><circle r="92" fill="#fffff9" stroke="#9ccaba" stroke-width="2"/><circle r="84" fill="#e4f2ed"/>';
    const cream = (x,y) => `<circle cx="${x}" cy="${y}" r="9" fill="#fffdf2" stroke="#e2b786" stroke-width="1.5"/>`;
    let cake;
    if(!n){
      cake='<circle r="77" fill="#c77c42" cy="4"/><circle r="77" fill="'+icing[flavor]+'" stroke="#cd8e63" stroke-width="2"/>'+
        times(22,i=>cream(...point(68,i*turn/22)))+
        times(7,i=>group(...point(41,i*turn/7),1.27,berries[flavor][1]))+
        group(0,0,1.7,eyes);
    }else{
      cake=times(n,i=>{
        if(i<given)return '';
        const [x,y]=point(4,(i+.5)*turn/n);
        const slice=wedge(75,n,i);
        const roses=Math.floor(20/n);
        return group(x,y,1,`<path d="${slice}" fill="#d9985d" transform="translate(0 5)" stroke="#b97645"/><path d="${slice}" fill="${icing[flavor]}" stroke="#b76f4a" stroke-width="1.6"/>`+
          times(roses,j=>cream(...point(66,(i+(j+.5)/roses)*turn/n)))+
          group(...point(40,(i+.5)*turn/n),1.23,berries[flavor][1]));
      });
    }
    return svg(200,206,group(100,100,1,base+cake));
  }
  const cake = {
    id:'cake',title:'ケーキやさん',topic:'わけっこ',
    icon:icon('<ellipse cx="47" cy="66" rx="42" ry="8" fill="#83c5b2"/><rect x="13" y="32" width="68" height="34" rx="9" fill="#ffdb8d" stroke="#b56b40" stroke-width="2"/><path d="M14 49h66" stroke="#ef7670" stroke-width="6"/><path d="M11 32Q11 20 47 20T83 32V40Q78 49 71 41Q62 55 53 41Q45 48 39 41Q31 56 23 41Q11 50 11 38Z" fill="#fff6ec" stroke="#b56b40" stroke-width="2"/>'+group(31,22,1,berries[0][1])+group(62,22,1,berries[0][1])+group(47,14,1,berries[0][1])+star(84,12,.75)),
    create(level,round){
      const [people,each]=at(level?[[3,2],[4,2],[2,3],[2,2]]:[[3,1],[2,1],[4,1]],round);
      return {people,each,choices:level?[4,6,8]:[2,3,4],flavor:round%3,parts:0,moves:[]};
    },
    tell(s){
      return `${s.people}にんに ${s.each}きれずつ、ケーキを わけよう。`+(s.parts?'おさらに タッチして くばってね。':'おなじ おおきさで いくつに きる？');
    },
    render(s){
      const {parts,people,each,moves}=s;
      const complete=moves.length===people*each && parts===moves.length;
      const recut=!complete && (parts===moves.length || moves.length===people*each);
      const friends=times(people,i=>svg(50,48,group(25,30,1,face(i))));
      const plates=times(people,i=>{
        const count=moves.filter(j=>j===i).length;
        const slices=times(count,j=>group(32+(j-(count-1)/2)*15,51,1,
          `<path d="M-7 4V-2L0 -5L7 -2V4Z" fill="${icing[s.flavor]}" stroke="#ac6032" stroke-width="1.4"/>`+
          group(0,-4,.33,berries[s.flavor][1])));
        const dish=svg(64,62,group(32,29,1.03,face(i,count===each))+
          '<ellipse cx="32" cy="52" rx="28" ry="8" fill="#fff" stroke="#73abad" stroke-width="2"/>'+slices);
        return button('plate'+i,dish+count+'きれ','rk-plate',
          `aria-label="${animal[i]}、いま ${count}きれ"${recut||complete?' disabled':''}`);
      });
      const cuts=s.choices.map(n=>button('cut'+n,svg(80,80,group(40,40,1,
        times(n,i=>`<path d="${wedge(36,n,i)}" stroke="#984728" stroke-width="2.8" fill="${icing[s.flavor]}"/>`)))+
        n+' きれ','rk-cut',`aria-label="${n}きれに きる"`)).join('');
      const status=parts ? `のこり ${parts-moves.length} きれ` : 'いくつに きる？';
      if(complete)return panel('みんなで いただきます！',
        '<div class="rk-served">'+row(people,plates)+`<b>${parts}きれ ÷ ${people}にん ＝ ${each}きれ</b></div>`);
      return panel(`${people}にんに <b>${each}きれずつ</b> わけよう`,
        `<div class="rk-cake">${!parts?'<span class="rk-friends">'+friends+'</span>':''}${cakePicture(s.flavor,parts,moves.length)}<div>${status}</div></div>`+
        (parts ? '<div class="rk-note">'+(recut?'きりなおして みよう！':'おさらに タッチして くばろう')+'</div>'+row(people,plates)+
          '<div class="rk-controls">'+back(s)+button('recut','きりなおす',recut?'rk-go':'rk-undo')+'</div>' : row(3,cuts)));
    },
    act(s,id){
      const {people,each,moves}=s;
      if(id==='recut'){s.parts=0;s.moves=[];return}
      if(id==='back'){moves.pop();return}
      if(!s.parts && s.choices.some(n=>id==='cut'+n)){s.parts=Number(id.slice(3));return}
      if(!/^plate[0-3]$/.test(id)||moves.length>=s.parts)return;
      const i=Number(id.slice(5));
      if(i>=people)return;
      if(moves.length===people*each)return response(`${s.parts-moves.length}きれ あまったね。すこし すくなく きりなおそう。`);
      if(moves.filter(n=>n===i).length===each)return response(`${animal[i]}さんは もう ${each}きれ あるよ。すくない おさらに あげよう。`);
      moves.push(i);
      if(moves.length===s.parts && s.parts!==people*each)return response(`${people*each-s.parts}きれ たりないね。きりなおして みよう！`);
      if(moves.length===people*each){
        if(s.parts>moves.length)return response(`${s.parts-moves.length}きれ あまったね。すこし すくなく きりなおそう。`);
        return response(`${s.parts}きれを ${people}にんで わけて、ひとり ${each}きれ！ みんな にっこり！`,true);
      }
    },
    hint(s){
      const {parts,people,each}=s;
      if(!parts||parts!==people*each)return `${Array(people).fill(each).join(' ＋ ')} ＝ ${people*each}。ケーキを ${people*each}きれに きろう。`;
      return 'ひとりに ひときれずつ、じゅんばんに。みんなが '+each+'きれに なれば だいせいこう！';
    }
  };

  // Shop. The same coin tray works for paying the exact price and making change.
  function stall(fruit,happy=false){
    return '<rect x="15" y="18" width="66" height="53" rx="4" fill="#fff2cf" stroke="#935536" stroke-width="2"/>'+
      group(60,42,1,face(2,happy))+group(28,45,.98,berries[fruit][1])+
      '<rect x="10" y="51" width="76" height="23" rx="5" fill="#ebb269" stroke="#a36640" stroke-width="2"/><path d="M15 68H81" stroke="#d09852" stroke-width="4"/>'+
      times(5,i=>`<path d="M${14+i*13.6} 6h13.6L${24+i*16} 22a8 8 0 0 1 -16 0Z" fill="${i%2?'#fff9e7':'#f37d67'}" stroke="#ad5d43" stroke-width="1.5"/>`);
  }
  function coin(n) {
    const [fill,stroke]=n===5?['#ffe190','#966625']:n===10?['#f1af79','#8f4c27']:['#e1e8ec','#526779'];
    const hole=n===5||n===50;
    return svg(54,54,`<circle cx="27" cy="27" r="25" fill="${fill}" stroke="${stroke}" stroke-width="2"/><circle cx="27" cy="27" r="21" fill="none" stroke="${stroke}" stroke-dasharray="2 3" stroke-width="1.6"/>`+
      (hole?`<circle cx="27" cy="17" r="5" fill="white" stroke="${stroke}" stroke-width="1.8"/>`:'')+
      `<text x="27" y="${hole?40:34}" font-size="${hole?18:n===100?20:23}" font-weight="900" fill="${stroke}" text-anchor="middle">${n}</text>`);
  }
  const shop = {
    id:'shop',title:'おかいもの',topic:'おかね・おつり',icon:icon(stall(0)),
    create(level,round){
      const price=at(level?[70,46,130,85,62,135,90,172,39,54]:[7,13,4,9,15,12,6,17,8,11],round);
      return {fruit:round%3,price,paid:level?(price>100?200:100):0,coins:level?[1,5,10,50,100]:[1,5,10],moves:[]};
    },
    tell(s){
      const price=berries[s.fruit][0]+'は '+s.price+'えん。';
      return price+(s.paid?s.paid+'えん あずかったよ。おつりを わたしてね。':'ぴったり はらってね。')+'おかねを おして、トレーに のせよう。';
    },
    render(s){
      const total=sum(s.moves),mode=s.paid?'おつり':'はらう おかね';
      const tray=s.coins.map(n=>{
        const count=s.moves.filter(v=>v===n).length;
        return count ? button('remove'+n,coin(n)+'×'+count,'rk-return',`aria-label="${n}えんが ${count}まい。1まい もどす"`) : '';
      }).join('');
      const drawer=s.coins.map(n=>button('add'+n,coin(n),'rk-pay',`aria-label="${n}えんを だす"`)).join('');
      if(s.complete)return panel('おかいもの できた！',
        `<div class="rk-served"><div class="rk-stall">${icon(stall(s.fruit,true))}<div>${berries[s.fruit][0]}<br><strong>${s.price}えん</strong></div></div>
        <div class="rk-tray"><strong>${mode}　${total}えん</strong><div class="rk-till">${tray}</div></div></div>`);
      return panel(s.paid?`<b>${s.paid}えん</b> あずかった！ おつりは？`:'ぴったり はらって かおう！',
        `<div class="rk-stall">${icon(stall(s.fruit))}<div>${berries[s.fruit][0]}<br><strong>${s.price}えん</strong></div></div>`+
        `<div class="rk-tray"><strong>${mode}　${total}えん</strong><div class="rk-till">${tray || '<span>ここに おかねを のせるよ</span>'}</div></div>`+
        '<div class="rk-note">したで だす ・ トレーで もどす</div>'+row(s.coins.length,drawer)+
        go(s.paid?'おつりを わたす':'これで かう'));
    },
    act(s,id){
      const total=sum(s.moves),amount=s.paid?s.paid-s.price:s.price;
      if(id==='check'){
        if(total!==amount)return response(total<amount?`あと ${amount-total}えん。したの おかねを おそう。`:`${total-amount}えん おおいよ。トレーの おかねを おして もどそう。`);
        s.complete=true;
        return response(s.paid?`${s.paid} − ${s.price} ＝ ${total}。おつりは ${total}えん！ ありがとう！`:`ぴったり ${s.price}えん！ ${berries[s.fruit][0]}を どうぞ！`,true);
      }
      for(const n of s.coins){
        if(id==='add'+n){
          if(total+n>s.paid+100)return response('トレーが いっぱい！ おかねを もどしてみてね。');
          s.moves.push(n);
        }else if(id==='remove'+n && s.moves.includes(n))s.moves.splice(s.moves.indexOf(n),1);
      }
    },
    hint(s){
      let left=s.paid?s.paid-s.price:s.price;
      const picks=[];
      for(const n of [...s.coins].reverse()){
        if(left>=n)picks.push(n+'えんを '+Math.floor(left/n)+'まい');
        left%=n;
      }
      return (s.paid?s.paid+' − '+s.price+' ＝ '+(s.paid-s.price)+'。':'')+picks.join('、')+' だすと ぴったり！';
    }
  };

  // Pizza sectors are full-size buttons clipped to the actual wedge, not tiny topping targets.
  const toppings=[
    ['トマト','<circle r="12" fill="#f85f4d" stroke="#a5372d" stroke-width="2"/><path d="M-9 0H9M0 -9V9" stroke="#ffbe7f" stroke-width="3"/><g fill="#ffe999"><circle cx="-4" cy="4" r="1.6"/><circle cx="4" cy="-4" r="1.6"/><circle cx="4" cy="4" r="1.6"/><circle cx="-4" cy="-4" r="1.6"/></g>'],
    ['ピーマン','<path d="M0 -8C12 -17 16 -3 8 0C16 10 5 15 0 8C-9 17 -15 5 -8 0C-15 -7 -7 -16 0 -8Z" fill="none" stroke="#296540" stroke-width="5.8"/><path d="M0 -8C12 -17 16 -3 8 0C16 10 5 15 0 8C-9 17 -15 5 -8 0C-15 -7 -7 -16 0 -8Z" fill="none" stroke="#76b64f" stroke-width="3"/>']
  ];
  function pizzaArt(n){
    return '<circle r="96" fill="#df9247" stroke="#a05d2a" stroke-width="2"/><circle r="86" fill="#cc532c"/><circle r="81" fill="#ffe691" stroke="#fff4c2" stroke-width="4"/>'+
      times(24,i=>group(...point(89,i*turn/24+.1),1,'<circle r="2.2" fill="#ac6735"/>'))+
      times(n,i=>`<path d="${wedge(96,n,i)}" stroke="#975126" fill="none" stroke-width="2.5"/>`+
        group(...point(36,(i+.32)*turn/n),1,'<circle r="3" fill="#f7bc54"/>')+
        group(...point(68,(i+.77)*turn/n),1,'<circle r="4" fill="#ffc95f"/>'));
  }
  function pizzaSlice(s,i){
    const t=s.items[i],n=s.items.length;
    // Use each actual sector's bounding box. The centre of a switch-control
    // or keyboard activation rect must land within that slice too.
    const points=[[0,0],...Array.from({length:13},(_,j)=>point(98,turn*(i+j/12)/n))];
    const bounds=k=>{
      const values=points.map(p=>p[k]),lo=Math.min(...values);
      return [lo,Math.max(...values)-lo];
    };
    const [x,w]=bounds(0),[y,h]=bounds(1);
    const coords=points.map(([a,b])=>((a-x)*100/w)+'% '+((b-y)*100/h)+'%').join(',');
    const box=`left:${(100+x)/2}%;top:${(100+y)/2}%;width:${w/2}%;height:${h/2}%`;
    const topping=t===null?'チーズだけ':toppings[t][0];
    const slice=`<path class="rk-rim" d="${wedge(94,n,i)}"/>`+
      (t===null?'':group(...point(55,turn*(i+.5)/n),1.53,toppings[t][1]));
    return button('slice'+i,svg(w,h,slice,x,y),
      'rk-slice',`style="${box};clip-path:polygon(${coords})" aria-label="${i+1}きれめ、${topping}" aria-pressed="${t!==null}"`);
  }
  const pizza = {
    id:'pizza',title:'ピザやさん',topic:'ぶんすう',
    icon:icon(group(48,40,.386,pizzaArt(6)+times(6,i=>group(...point(54,turn*(i+.5)/6),1.6,toppings[i%2][1])))),
    create(level,round){
      // [slice count, first numerator/denominator, second numerator/denominator]
      const [n,a,b,c,d]=at(level?[[6,2,6,3,6],[8,1,2,1,4],[4,1,4,3,4],[6,1,3,1,2],[8,3,8,5,8],[6,1,6,2,3]]:[[2,1,2],[3,2,3],[4,1,4],[3,1,3],[4,3,4],[4,2,4]],round);
      const orders=[{t:round%2,num:a,den:b,count:n*a/b}];
      if(level)orders.push({t:1-round%2,num:c,den:d,count:n*c/d});
      return {items:Array(n).fill(null),orders,current:orders[0].t};
    },
    tell(s){
      return 'ピザは '+s.items.length+'きれ。'+s.orders.map(x=>x.den+'ぶんの '+x.num+'に '+toppings[x.t][0]).join('、')+'を のせよう。'+
        (s.orders.length>1?'のせたい ものを えらんで、':'')+'ピザを タッチ。もういちど おすと とれるよ。';
    },
    render(s){
      const orders=s.orders.map(({t,num,den})=>{
        const [name,art]=toppings[t];
        return button('select'+t,
          `<span>${svg(30,30,group(15,15,1,art))}${name}</span>`+
          `<span class="rk-frac"><b>${num}</b><b>${den}</b></span>`,
          'rk-topping',`aria-pressed="${t===s.current}" aria-label="${name}を ${den}ぶんの ${num}"`);
      }).join('');
      const n=s.items.length;
      const counts=s.orders.map(({t})=>toppings[t][0]+' '+s.items.filter(x=>x===t).length+'きれ');
      if(s.complete)return panel('あつあつ ピザの できあがり！',
        `<div class="rk-served"><div class="rk-pizza">${svg(200,200,group(100,100,1,pizzaArt(n)))}${times(n,i=>pizzaSlice(s,i))}</div>
        <div class="rk-count">${counts.join(' ・ ')}</div></div>`);
      return panel(n+'きれの ピザに のせよう',
        row(s.orders.length,orders)+
        `<div class="rk-note">${toppings[s.current][0]}を のせるよ。ピザを タッチ！</div>`+
        `<div class="rk-pizza">${svg(200,200,group(100,100,1,pizzaArt(n)))}${times(n,i=>pizzaSlice(s,i))}</div>`+
        `<div class="rk-count">${counts.join(' ・ ')}</div>`+go('やきあげる'));
    },
    act(s,id){
      if(id==='check'){
        const counts=t=>s.items.filter(x=>x===t).length;
        const off=s.orders.find(x=>counts(x.t)!==x.count);
        if(off){
          s.current=off.t;
          const delta=off.count-counts(off.t),name=toppings[off.t][0];
          return response(delta>0?`${name}を あと ${delta}きれに のせよう。`:`${name}が ${-delta}きれ おおいね。もういちど おして はずそう。`);
        }
        s.complete=true;
        return response('こんがり やけたよ！ '+s.orders.map(x=>toppings[x.t][0]+'は '+x.den+'ぶんの '+x.num).join('、')+'！',true);
      }
      if(s.orders.some(x=>id==='select'+x.t))s.current=Number(id.slice(6));
      if(/^slice[0-7]$/.test(id)){
        const i=Number(id.slice(5));
        if(i<s.items.length)s.items[i]=s.items[i]===s.current?null:s.current;
      }
    },
    hint(s){
      const n=s.items.length;
      return s.orders.map(x=>toppings[x.t][0]+'は '+(n===x.den?n+'きれの うち '+x.num+'きれ':n+' ÷ '+x.den+' × '+x.num+' ＝ '+x.count+'きれ')).join('。')+'。おなじ ところを もういちど おすと とれるよ。';
    }
  };

  // A recipe in three steps. Filling the glasses in batches makes the factors visible.
  const cream='<path d="M-11 9C-16 5 -12 1 -8 0C-12 -4 -3 -6 -2 -13C2 -10 8 -8 6 -4C11 -2 10 2 9 2C17 8 8 11 3 11H-6Z" fill="#fffef2" stroke="#bc8247" stroke-width="1.5"/><path d="M-9 1Q-1 5 6 -3M-4 8Q2 8 9 3" fill="none" stroke="#eac8a1" stroke-width="2.4"/>';
  const cookie='<circle r="11" fill="#f1b866" stroke="#ae7139" stroke-width="2"/><path stroke="#925132" stroke-width="4" stroke-linecap="round" d="M-4 -4h0M5 -3h0M1 4h0M-6 3h0"/>';
  const mint='<path d="M0 8Q-19 0 -11 -10Q1 -11 0 8Q3 -14 13 -7Q15 5 0 8Z" fill="#77c574" stroke="#397943" stroke-width="1.6"/><path d="M-7 -4L0 8L9 -3" stroke="#397943" stroke-width="1.5" fill="none"/>';
  const choc='<path d="M-11 -10H11V10H-11Z" fill="#a86140" stroke="#773c2c" stroke-width="2"/><path d="M0 -9V9M-10 0H10" stroke="#773c2c" stroke-width="2.6"/><path d="M-7 -6H-4M4 -6H7" stroke="#e2a175" stroke-width="2" stroke-linecap="round"/>';
  const recipes=[
    [['クリーム',cream,'#fff6da'],berries[0],['ビスケット',cookie]],
    [['チョコ',choc,'#ba7451'],berries[1],['ミント',mint]],
    [['ビスケット',cookie,'#f1b866'],berries[2],['クリーム',cream]],
    [['チョコ',choc,'#ba7451'],berries[0],['クリーム',cream]],
    [['クリーム',cream,'#fff6da'],berries[1],['チョコ',choc]],
    [['クリーム',cream,'#fff6da'],berries[2],['ミント',mint]]
  ];
  function glass(recipe,base,count,top) {
    return '<ellipse cx="36" cy="99" rx="27" ry="4" fill="#c3ded5"/><path d="M8 27L16 79Q18 87 36 87T56 79L64 27Z M36 87V96M22 96H50" fill="#effcff" stroke="#639c9d" stroke-width="4" stroke-linecap="round"/>'+
      (base?`<path d="M15 57L19 78Q22 84 36 84T53 78L57 57Z" fill="${recipe[0][2]}" stroke="#c48853" stroke-width="1.4"/>`+
        group(36,70,1,eyes):'')+
      times(count,i=>count===5
        ?group(i<2?27+i*18:20+(i-2)*16,i<2?48:32,.73,recipe[1][1])
        :group(count===1?36:26+(i%2)*20,48-16*Math.floor(i/2),.8,recipe[1][1]))+
      (top?group(36,11,.97,recipe[2][1])+star(58,13,.63):'');
  }
  const cooking = {
    id:'cooking',title:'おりょうり',topic:'かけざん・じゅんばん',
    icon:icon(group(1,5,.69,glass(recipes[1],true,4,true))+group(35,0,.76,glass(recipes[0],true,3,true))+star(12,12,.8)),
    create(level,round){
      const [cups,each]=at(level?[[3,4],[4,3],[3,5],[4,4],[4,5],[3,3]]:[[2,2],[3,1],[2,3],[3,2],[2,1]],round);
      return {recipe:round%recipes.length,cups,each,order:at([[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]],round),step:0,moves:[]};
    },
    tell(s){
      const [base,fruit,top]=recipes[s.recipe];
      if(s.step===2)return `${fruit[0]}を カップひとつに ${s.each}こずつ。${s.cups}こぶんで、ぜんぶで いくつ？`;
      return `${s.cups}この パフェを つくろう。${base[0]}、${fruit[0]}、${top[0]}の じゅんだよ。つぎは どれかな？`;
    },
    render(s){
      const r=recipes[s.recipe],total=sum(s.moves),step=s.step;
      const recipe=r.map(([name,art],i)=>
        `<div class="rk-ingredient ${step>[0,2,3][i]?'rk-done':''}"><div><span>${step>[0,2,3][i]?'✓':i+1}</span>${svg(30,30,group(15,15,1,art))}</div>${name}</div>`).join('');
      const glasses=times(s.cups,i=>svg(72,105,glass(r,step>0,Math.max(0,Math.min(s.each,total-i*s.each)),step===4)));
      let actions='';
      if(step===2){
        const extra=total-s.each*s.cups;
        const load=n=>button('load'+n,svg(30,30,group(15,15,1,r[1][1]))+'＋'+n+'こ','rk-load');
        actions=`<div class="rk-count">${r[1][0]}を ひとつに ${s.each}こずつ。<br>いま <b>${total}こ</b>${extra>0?'　（'+extra+'こ あまり）':''}</div>`+
          '<div class="rk-controls">'+back(s,'もどす')+load(1)+(s.each>1?load(s.each):'')+'</div>'+go('これで いい？');
      }else if(step<4){
        actions='<div class="rk-note">'+(step===0?'さいしょに いれるのは？':'つぎに いれるのは？')+'</div>'+
          row(3,s.order.map(i=>button('item'+i,svg(38,38,group(19,19,1.35,r[i][1]))+r[i][0],'rk-pick')).join(''));
      }else{
        actions=`<div class="rk-count">${s.each}こ × ${s.cups}カップ ＝ ${total}こ</div>`;
      }
      return panel(step===4?'パフェの できあがり！':`パフェを <b>${s.cups}こ</b> つくろう`,
        row(3,recipe)+`<div class="rk-glasses ${step===4?'rk-served':''}">${glasses}</div>`+actions);
    },
    act(s,id){
      const r=recipes[s.recipe],need=s.each*s.cups;
      if(s.step===2){
        if(id==='back'){s.moves.pop();return}
        if(id==='load1'||id==='load'+s.each){
          if(sum(s.moves)>=need)return response(sum(s.moves)===need?'ぴったり だよ。「これで いい？」を おしてね。':'カップは いっぱい！ あまりは もどそう。');
          s.moves.push(Number(id.slice(4)));
        }
        if(id==='check'){
          const left=need-sum(s.moves);
          if(left>0)return response(`まだ ${left}こ はいるよ。すくない カップを みつけてね。`);
          if(left<0)return response(`${-left}こ あまったね。「もどす」で へらして、1こずつ たしてみよう。`);
          s.step=3;
          return response(`${s.each}こずつ ${s.cups}カップで ${need}こ！ さいごの かざりは？`);
        }
        return;
      }
      if(!/^item[0-2]$/.test(id)||s.step===4)return;
      const next=s.step===3?2:s.step;
      if(id!=='item'+next)return response(`レシピの ${next+1}ばんを みよう。${r[next][0]}を さがしてね。`);
      s.step++;
      if(s.step===4)return response(`パフェが できたよ！ ${r[1][0]}は ${s.each}こずつ ${s.cups}カップで ${need}こ！`,true);
    },
    hint(s){
      if(s.step>=4)return 'できあがり！';
      if(s.step===2)return Array(s.cups).fill(s.each).join(' ＋ ')+` ＝ ${s.cups*s.each}。カップ ${s.cups}こに おなじ かずずつ いれよう。`;
      const next=s.step===3?2:s.step;
      return 'レシピの '+(next+1)+'ばんは '+recipes[s.recipe][next][0]+'だよ。';
    }
  };

  // Potion workshop. Both scales have ten numbered intervals. On the second
  // level the first ingredient stays in the beaker and the target is a total.
  const liquid=['#75ceef','#ffc75a','#88d59e','#cc9de7','#ff9d93'];
  function vial(color) {
    return `<path d="M-9 -20H9V-8A22 22 0 1 1 -9 -8Z" fill="#e8fbff" stroke="#476776" stroke-width="2.6"/><path d="M-19 10Q-10 5 1 10T19 10A19 19 0 1 1 -19 10" fill="${color}"/><rect x="-7" y="-29" width="14" height="10" rx="2" fill="#de9f66" stroke="#8b5a39" stroke-width="2"/><rect x="-12" y="-22" width="24" height="6" rx="3" fill="#c2f3ed" stroke="#476776" stroke-width="2"/><circle cx="-12" cy="4" r="4" fill="#fff"/>\n`+group(0,16,1,eyes);
  }
  function measure(s){
    const held=sum(s.moves),total=held+s.start,unit=s.first?100:10;
    const goal=s.first&&!s.start?s.first:s.final;
    const y=ml=>211-ml*18/unit;
    const layer=(low,high,color)=>`<rect x="89" y="${y(high)}" width="124" height="${18*(high-low)/unit}" fill="${color}"/>`;
    const finish=s.complete?group(151,10,.8,'<path d="M0 19V-1M0 17Q-26 16 -18 7Q-9 4 0 17M0 17Q26 16 18 7Q9 4 0 17" fill="#82c659" stroke="#3d8240" stroke-width="2"/>'+
      times(5,i=>group(...point(8,i*turn/5),1,'<circle r="7" fill="#ff858c"/>'))+'<circle r="6" fill="#ffdb72"/>')+star(23,41,1.1)+star(236,59,.9):'';
    return svg(270,237,
      '<ellipse cx="151" cy="219" rx="95" ry="13" fill="#c9e3da"/><path d="M85 18H214L231 11Q232 23 216 34V213Q216 218 209 218H93Q85 218 85 210Z" fill="#eefcfc" stroke="#517b8f" stroke-width="3"/>'+
      (s.complete?layer(0,total,s.first?liquid[2]:liquid[s.color]):layer(0,s.start,liquid[0])+layer(s.start,total,s.start?liquid[1]:liquid[s.color]))+
      times(11,i=>`<path d="M85 ${y(i*unit)}h${i%5?15:25}" stroke="#38576a" stroke-width="2"/><text x="78" y="${y(i*unit)+5}" fill="#244b59" text-anchor="end" font-size="15" font-weight="700">${i*unit}</text>`)+
      '<text x="78" y="15" font-size="14" font-weight="700" text-anchor="end" fill="#244b59">mL</text>'+
      `<path d="M88 ${y(goal)}H218" fill="none" stroke="#973350" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M219 ${y(goal)}l18 -9v18Z" fill="#ac3150"/>`+
      group(151,133,1.75,eyes)+finish);
  }
  const potion = {
    id:'potion',title:'まほうの くすり',topic:'かさ・たんい',
    icon:icon(group(48,36,1.1,vial(liquid[3]))+star(11,38,.9)+star(78,13,.82)+star(84,61,.65)),
    create(level,round){
      const [first,final]=level?at([[300,750],[400,900],[200,650],[500,1000],[100,450],[300,850]],round):[0,at([30,70,40,90,60,100,80,50],round)];
      return {first,final,color:level?0:at([3,4,0,2],round),moves:[],start:0,sizes:level?[50,100,200]:[10,20,50],complete:false};
    },
    tell(s){
      if(!s.first)return `はなが さく くすりを ${s.final}ミリリットル つくろう。びんを おして そそいでね。`;
      return s.start?`つぎは きいろを たして、ぜんぶで ${s.final}ミリリットルに してね。`:`まず あおを ${s.first/100}デシリットル いれよう。`;
    },
    render(s){
      const target=s.first&&!s.start?s.first:s.final;
      const intro=!s.first?'はなが さく くすりを つくろう':s.start?'きいろを たして ぜんぶで':'まず あおを いれよう';
      const title=s.complete?'まほうの はなが さいた！':intro+' <b>'+(s.first&&!s.start?s.first/100+' dL':target+' mL')+'</b>';
      const sizes=s.sizes.map(n=>button('pour'+n,svg(54,68,group(27,31,1,vial(s.start?liquid[1]:liquid[s.color])))+'＋'+n+' mL','rk-pour')).join('');
      return panel(title,
        `<div class="rk-measure">${measure(s)}<div class="rk-meter">いま<br><strong>${s.start+sum(s.moves)} mL</strong></div></div>`+
        (s.complete?'':row(3,sizes)+'<div class="rk-controls">'+back(s)+go(s.first&&!s.start?'つぎの いろへ':'まぜる')+'</div>'));
    },
    act(s,id){
      if(s.complete)return;
      if(id==='back'){s.moves.pop();return}
      const total=s.start+sum(s.moves),goal=s.first&&!s.start?s.first:s.final;
      for(const n of s.sizes){
        if(id!=='pour'+n)continue;
        if(total+n>(s.first?1000:100))return response('こぼれちゃう！ すこしずつ いれてみよう。');
        s.moves.push(n);
        return;
      }
      if(id!=='check')return;
      if(total<goal)return response(`あと ${goal-total} mL。あかい せんまで そそごう。`);
      if(total>goal)return response(`${total-goal} mL おおいよ。「ひとつ もどす」で へらそう。`);
      if(s.first&&!s.start){
        s.start=s.first;s.moves=[];
        return response(`${s.first/100} dL は ${s.first} mL。つぎは きいろを たそう！`);
      }
      s.complete=true;
      return response((s.first?`${s.first} ＋ ${s.final-s.first} ＝ `:'')+s.final+' mL！ まほうが かかったよ！',true);
    },
    hint(s){
      if(s.start)return `あおは ${s.start} mL。きいろは ${s.final} − ${s.start} ＝ ${s.final-s.start} mL いれよう。`;
      if(s.first)return `1 dL は 100 mL。あおを 100 mL ずつ ${s.first/100}かい いれよう。`;
      return `ひとめもりは 10 mL。10 mL を ${s.final/10}かい いれると あかい せんだよ。`;
    }
  };
  return [cake,shop,pizza,cooking,potion];
})();
