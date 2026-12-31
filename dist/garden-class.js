
/* A lesson is four short scenes and an ungraded activity. Scene builders are
   pure: viewing a lesson must never draw a card or update the child's record. */
(function(root){
  'use strict';
  const teachers={m:0,j:1,e:2,s:3,g:3};
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const svg=(body,name,h=180)=>`<svg viewBox="0 0 360 ${h}" role="img" aria-label="${name}">${body}</svg>`;
  const label=(x,y,s,color='#244e40',size=22)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="800">${s}</text>`;
  const rect=(x,y,w,h,color='#fffdf7',r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
  const moving=(body,dx,dy,delay=0)=>`<g class="gc-move" style="--x:${dx}px;--y:${dy}px;--delay:${delay}ms">${body}</g>`;
  const mark=s=>'<b class="gc-mark">'+s+'</b>';
  const line=s=>'<div class="gc-equation">'+s+'</div>';
  const frame=(art,caption,voice='')=>({art,caption,voice});
  const move=(prompt,steps,action,draw,done)=>({prompt,steps,action,draw,done});
  const choose=(prompt,art,answer,choices,done,tip)=>({prompt,art,answer,choices,done,tip});
  const apple=(x,y,gold=false,r=1)=>`<g transform="translate(${x} ${y}) scale(${r})">
    <ellipse cy="11" rx="10" ry="2" fill="#68502a" opacity=".13"/>
    <path d="M0 -6Q-10 -12 -11 -2C-12 5 -6 13 0 10C6 13 12 5 11 -2Q10 -12 0 -6" fill="${gold?'#ed982e':'#da5647'}"/>
    <path d="M0 -6Q-2 -11 0 -14" stroke="#875033" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M1 -8Q3 -16 11 -13Q10 -7 1 -8" fill="#49864a"/>
    <ellipse cx="-6" cy="-3" rx="2" ry="3" fill="#fff" opacity=".6"/></g>`;
  function tenFrame(left,right,moved,prev=moved,size=10){
    const point=(side,i)=>[23+186*side+(i%5)*32,52+Math.floor(i/5)*36];
    const tray=side=>rect(4+side*186,29,166,83,'#c9a168',13)+rect(4+side*186,26,166,82,'#ebcea0',13)+
      repeat(size,i=>{const [x,y]=point(side,i);return `<circle cx="${x}" cy="${y}" r="14" fill="#fff9e9"/>`});
    const put=(side,i,from,j,gold)=>{
      const [x,y]=point(side,i),[a,b]=point(from,j);
      const item=apple(x,y,gold);
      return side===from?item:moving(item,a-x,b-y,140*(j-prev));
    };
    return svg(tray(0)+tray(1)+repeat(left,i=>apple(...point(0,i)))+
      repeat(right,i=>i<moved?put(0,left+i,i<prev?0:1,i,true):put(1,i,1,i,true))+
      label(86,143,left+moved)+label(274,143,right-moved)+label(180,143,'＋'),`ひだり ${left+moved}こ、みぎ ${right-moved}こ`,155);
  }
  function makeTen(){
    const show=(n,from=n)=>tenFrame(8,7,n,from);
    return {frames:[
      frame(show(0)+line('8 ＋ 7 ＝ ？'),'りんごが 8こと 7こ。ぜんぶで いくつかな？'),
      frame(show(0)+line('8 ＋ '+mark('2')+' ＝ 10'),'ひだりの あきは 2つ。10に すると かんたんだよ。'),
      frame(show(2,0)+line('7 ＝ '+mark('2')+' ＋ 5'),'みぎから 2こ うつすよ。みぎは 5こに なったね。'),
      frame(show(2)+line('10 ＋ 5 ＝ '+mark('15')),'8と 7を あわせると 15。うつしても ぜんぶの かずは おなじだね。')],
      exercise:move('こんどは 6 ＋ 7。ひだりを 10に しよう。',4,'1こ うつす',n=>
        tenFrame(6,7,n,Math.max(0,n-1))+line('6 ＋ 7 ＝ '+(n===4?mark('13'):'？')),'4こ うつせたね。10と 3で 13だよ！')};
  }
  function remove(n,take,prev=take){
    const all=repeat(n,i=>{
      const x=i>=10?243+(i-10)*39:40+i%5*39,y=i<5||i>=10?48:92;
      const hidden=i<take;
      return `<circle cx="${x}" cy="${y}" r="18" fill="#fffdf7"/>`+
        (hidden?(i>=prev?moving(apple(26+i*31,147,true,.85),x-(26+i*31),y-147,(i-prev)*90):apple(26+i*31,147,true,.85)):apple(x,y,i>=10,1.16));
    });
    return svg(rect(17,20,201,100,'#d8e5bc',22)+rect(12,128,324,38,'#f3ddba',16)+all+
      label(278,154,take+'こ とった','#834523',16),`10から ${take}こ とって ${10-take}こ。となりに ${n-10}こ。`);
  }
  function borrow(){
    return {frames:[
      frame(remove(13,0)+line('13 − 6 ＝ ？'),'13こから 6こ あげよう。ばらの 3こでは たりないね。'),
      frame(remove(13,0)+line('13 ＝ '+mark('10')+' ＋ 3'),'10こと 3こに わけて、10の ほうから とろう。'),
      frame(remove(13,6,0)+line('10 − 6 ＝ 4'),'6こ とったよ。みどりの おさらに 4こ のこったね。'),
      frame(remove(13,6)+line('4 ＋ 3 ＝ '+mark('7')),'となりの 3こを あわせて 7こ。13 ひく 6は 7だよ。')],
      exercise:move('12 − 5。みどりの おさらから 5こ とってみよう。',5,'1こ とる',n=>remove(12,n,Math.max(0,n-1))+line('12 − 5 ＝ '+(n===5?mark('7'):'？')),'5こ と 2こ。のこりは 7こだね！')};
  }
  function gather(id){
    const count=id==='count',a=count?0:id==='fill10'?7:id==='fill5'?3:2,total=count?4:id==='fill10'?10:id==='join'?3:5;
    const initial=count?3:total-a;
    const draw=(n,from=n,b=a,t=total)=>tenFrame(b,t-b,n,from,t>5?10:5);
    const talk=count?'ひだりへ ひとつずつ うつしながら かぞえよう。':`${a}こ あるよ。あと いくつで ${total}こに なるかな？`;
    return {frames:[
      frame(draw(0,0,a,a+initial),talk),
      frame(draw(1,0,a,a+initial),`1こ うつすと ${a+1}こ。`),
      frame(draw(initial,1,a,a+initial),`ぜんぶで ${a+initial}こ。ひとつずつ みてね。`),
      frame(draw(initial,initial,a,a+initial)+line(count?mark('1　2　3'):`${a} ＋ ${initial} ＝ ${mark(total)}`),
        count?'さいごに いった かずが、ぜんぶの かずだよ。':`${a}こと ${initial}こで ${total}こに なったね。`)],
      exercise:move(`つぎは ひだりを ${total}こに しよう。`,count?total:total-a+1,'1こ うつす',
        n=>draw(n,Math.max(0,n-1),count?0:a-1),`ぴったり ${total}こ！ かぞえられたね。`)};
  }


  // A rod always contains ten individual blocks. Exchange one rod for ten
  // single blocks before taking any away, keeping the represented sum fixed.
  function blocks(tens,ones,equation,change=''){
    const rod=i=>repeat(10,j=>rect(20+i*28,37+10*j,16,9,'#448e69',2));
    const sticks=repeat(tens,i=>change==='rod'&&i===tens-1?moving(rod(i),0,-34):rod(i));
    const loose=repeat(ones,i=>{
      const x=197+i%5*31,y=50+Math.floor(i/5)*30;
      const item=rect(x,y,18,18,'#da922d',5)+rect(x+3,y+2,10,3,'#ffeac2',2);
      if(change==='split'&&i>=ones-10){
        const j=i-ones+10;
        return moving(item,20+tens*28-x,37+j*10-y,55*j);
      }
      return change==='ones'?moving(item,0,-12,40*i):item;
    });
    return svg(rect(4,2,170,175,'#e2f0d6',17)+rect(185,2,171,175,'#fff0d2',17)+
      label(89,26,'10の たば','#305b45',18)+label(270,26,'ばら','#865327',18)+
      sticks+loose+label(89,163,tens+'たば')+label(270,163,ones+'こ'),
      '10が '+tens+'たば、ばらが '+ones+'こ。')+line(equation);
  }
  function handsOn(stages,boards,done){
    const work=stages.map(([prompt,answer,other,tip])=>({prompt,answer,choices:[answer,other],tip}));
    return {...move(work[0].prompt,work.length,'えらぶ',n=>blocks(...boards[n]),done),work};
  }
  function placeValue(id){
    const skip=id==='tenSkip';
    return {frames:[
      frame(blocks(1,0,'10'),'みどりの たばには 10こ。ひとつずつ かぞえてみよう。'),
      frame(blocks(2,0,'10 ＋ 10 ＝ 20','rod'),'たばが 2つに なると 20だね。'),
      frame(blocks(2,4,'20 ＋ 4 ＝ 24','ones'),'ばらを 4こ おくと、20と 4で 24だよ。'),
      frame(blocks(3,4,'24 ＋ 10 ＝ '+mark('34'),'rod'),'たばを ひとつ ふやすと 34。ばらは 4この ままだね。')],
      exercise:skip?handsOn([
        ['16に 10を たそう。なにを おく？','1たば','ばら 1こ','10こ いっしょの ほうだよ。'],
        ['さらに 10を たすと、たばは いくつ？','3たば','2たば','2たばの となりに もう 1たばだよ。'],
        ['たばと ばら。ぜんぶで いくつ？','36','63','たばは 10が 3つ。そこに ばらを たそう。']
      ],[[1,6,'16 ＋ 10'],[2,6,'26 ＋ 10','rod'],[3,6,'30 ＋ 6 ＝ ？','rod'],[3,6,'30 ＋ 6 ＝ '+mark('36')]],
      '16、26、36。10ずつ ふやしても、おしまいは 6だね！'):
      handsOn([
        ['32を つくろう。10の たばを いくつ おく？','3たば','2たば','32の ひだりを みよう。30は 10が いくつ？'],
        ['30まで できたね。ばらは あと いくつ？','2こ','3こ','32の みぎが ばらの かずだね。']
      ],[[0,0,'32'],[3,0,'30 ＋ ？ ＝ 32','rod'],[3,2,'30 ＋ 2 ＝ '+mark('32'),'ones']],
      '10の たばが 3つと、ばらが 2こ。32が できたよ！')};
  }
  // Exchange a hundred for ten rods, then one rod for ten units.
  function acrossZero(){
    function board(h,t,u,eq,swap){
      const columns=['百','十','一'].map((name,i)=>rect(120*i+2,1,116,178,['#e4edf9','#dff4e8','#fff0cf'][i])+
        label(60+120*i,25,name,'#244e40',20)+label(60+120*i,168,[h,t,u][i])).join('');
      const plates=repeat(h,i=>rect(14+i%2*49,33+Math.floor(i/2)*36,43,31,'#4877bd',4));
      const rods=repeat(t,i=>{
        const stick=rect(132+i%5*20,34+Math.floor(i/5)*52,14,46,'#198263',3);
        return swap==='hundred'?moving(stick,-120,0,45*i):stick;
      });
      const units=repeat(u,i=>{
        const cube=rect(251+i%5*20,47+Math.floor(i/5)*30,16,16,'#df8015',3);
        return swap==='ten'&&i>=u-10?moving(cube,-120,0,45*(i-u+10)):cube;
      });
      return svg(columns+plates+rods+units,'百が'+h+'こ、十が'+t+'こ、一が'+u+'こ')+line(eq);
    }
    const work=[
      ['603 − 208。百を1こくずすと、十は何こ？','10こ','1こ','100は10がいくつかな？'],
      ['十を1こくずすと、一は何こ？','13こ','10こ','もとの3こに10こをたそう。'],
      ['一の位は13 − 8。十は9こ、百は5こから2こ引くよ。答えは？','395','405','百は3こ。十を1こくずしたことも思い出そう。']
    ].map(([prompt,answer,other,tip])=>({prompt,answer,choices:[answer,other],tip}));
    const practice=[[6,0,3,'603 − 208'],[5,10,3,'500 ＋ 100 ＋ 3','hundred'],
      [5,9,13,'500 ＋ 90 ＋ 13','ten'],[3,9,5,'603 − 208 ＝ '+mark('395')]];
    return {frames:[
      frame(board(4,0,4,'404 − 186'),'4から6は引けないね。十の位も0。百の位からくずそう。'),
      frame(board(3,10,4,'404 ＝ 300 ＋ 100 ＋ 4','hundred'),'百を1こ、十のたば10こにかえたよ。ぜんぶで404のまま。'),
      frame(board(3,9,14,'404 ＝ 300 ＋ 90 ＋ 14','ten'),'十のたばを1こくずそう。十は9こ、一は4と10で14こだよ。'),
      frame(board(2,1,8,'404 − 186 ＝ '+mark('218')),'一は14−6で8。十は9−8で1。百は3−1で2。答えは218だね。')],
      exercise:{...move(work[0].prompt,work.length,'えらぶ',n=>board(...practice[n]),'百から十へ、十から一へ。395になったね！'),work}};
  }
  function columns(id){
    if(id==='tens')return {frames:[
      frame(blocks(5,2,'52 − 18'),'52から 18を 引くよ。ばらは 2こ。8こを 取るには たりないね。'),
      frame(blocks(4,12,'52 ＝ 40 ＋ '+mark('12'),'split'),'10の たばを 1つ くずそう。ばらは 12こ。合計は 52の ままだよ。'),
      frame(blocks(4,4,'12 − 8 ＝ '+mark('4')),'ばらの 12こから 8こ 取ると 4こ。たばは 4つ のこっているね。'),
      frame(blocks(3,4,'52 − 18 ＝ '+mark('34')),'18の うち、あと 10を 引こう。たばを 1つ 取ると 30と 4で 34！')],
      exercise:handsOn([
        ['43 − 16。ばらが 3こ。6こ 取るには？','1たば くずす','1たば ふやす','ぜんぶで 43の まま、ばらを ふやそう。'],
        ['ばら 13こから 6こ 取るよ。のこりは？','7こ','3こ','10から 6を 引いて、3を たそう。'],
        ['16の うち、あと 10を 引くよ。のこる たばは？','2たば','3たば','今ある 3たばから 1たば 取ろう。'],
        ['のこった たばと ばらを 合わせると？','27','72','10が 2つと、ばらが 7こだよ。']
      ],[[4,3,'43 − 16'],[3,13,'13 − 6 ＝ ？','split'],[3,7,'37 − 10 ＝ ？'],[2,7,'20 ＋ 7 ＝ ？'],[2,7,'43 − 16 ＝ '+mark('27')]],
      '10の たばを ひらいても、ぜんぶの 数は 同じ。27に なったね！')};
    if(id==='sum100')return {frames:[
      frame(blocks(2,3,'23 ＋ 14'),'23に 14を たすよ。14を 10と 4に わけよう。'),
      frame(blocks(2,7,'23 ＋ 4 ＝ 27','ones'),'まず ばらを 4こ たしたよ。3こと 4こで 7こ。'),
      frame(blocks(3,7,'27 ＋ 10 ＝ 37','rod'),'10の たばも 1つ たそう。たばは 3つに なったね。'),
      frame(blocks(3,7,'23 ＋ 14 ＝ '+mark('37')),'たばは たば、ばらは ばらで 合わせたよ。')],
      exercise:handsOn([
        ['32 ＋ 25。まず ばらを いくつ たす？','5こ','2こ','25の 一の位を 見よう。'],
        ['次に、10の たばを いくつ たす？','2たば','5たば','25の うち あとは 20だよ。'],
        ['ぜんぶで いくつに なった？','57','75','10が 5つと ばら 7こだね。']
      ],[[3,2,'32 ＋ 25'],[3,7,'37 ＋ ？','ones'],[5,7,'50 ＋ 7 ＝ ？','rod'],[5,7,'32 ＋ 25 ＝ '+mark('57')]],'32に 5を たして 37。20を たして 57だよ！')};
    return {frames:[
      frame(blocks(4,7,'47 − 25'),'47から 25を 引くよ。25を 20と 5に わけよう。'),
      frame(blocks(4,2,'47 − 5 ＝ 42'),'はじめに ばらを 5こ 取るよ。のこりの ばらは 2こだね。'),
      frame(blocks(2,2,'42 − 20 ＝ 22'),'10の たばを 2つ 取ると、たばは 2つ のこったね。'),
      frame(blocks(2,2,'47 − 25 ＝ '+mark('22')),'20と 2で 22。たばと ばらに わけると わかりやすいね。')],
      exercise:handsOn([
        ['56 − 23。はじめに ばらを いくつ 取る？','3こ','2こ','23の 一の位を 見よう。'],
        ['つぎは たばを いくつ 取る？','2たば','3たば','23の うち あとは 20だよ。'],
        ['のこりは ぜんぶで？','33','53','たばは 3つ のこったね。']
      ],[[5,6,'56 − 23'],[5,3,'53 − ？'],[3,3,'30 ＋ 3 ＝ ？'],[3,3,'56 − 23 ＝ '+mark('33')]],'ばらから 3こ、たばから 2つ 取って 33だよ！')};
  }
  function countSteps(id){
    const plus=['sum10','order'].includes(id),one=id==='order',amount=one?1:2,start=plus?4:6;
    const display=(first,moves)=>{
      const n=first+(plus?moves:-moves),from=plus?-33:33;
      const all=repeat(10,i=>rect(4+35*i,110,33,34,i+1===n?'#ffda86':'#fffdf5')+label(21+35*i,134,i+1,'#24513c',18));
      return svg(all+moving(apple(21+(n-1)*35,73,false,1.5),moves?from:0,0)+
        `<path d="M${21+(n-1)*35} 93l-6 -6h12Z" fill="#805237"/>`,`${first}から ${moves}つ ${plus?'すすむ':'もどる'}と ${n}`,155);
    };
    const direction=plus?'すすむ':'もどる',sign=plus?'＋':'−';
    return {frames:[
      frame(display(start,0)+line(`${start} ${sign} ${amount}`),`はじめは ${start}。りんごの ばしょを みよう。`),
      frame(display(start,0),plus?'たすときは みぎへ すすむよ。':'ひくときは ひだりへ もどるよ。'),
      frame(display(start,1),'ひとつ めは 5！ はじめの ばしょは かぞえないよ。'),
      frame(display(start,amount)+line(`${start} ${sign} ${amount} ＝ ${mark(one?5:plus?6:4)}`),
        one?'4の つぎは 5。ひとつ おおきい かずだよ。':`${amount}つ ${direction}と ${plus?6:4}だね。`)],
      exercise:move(`7から ${one?1:3}つ ${plus?'すすんで':'もどって'}みよう。`,one?1:3,`1つ ${direction}`,n=>display(7,n),one?'7の つぎは 8だよ。':plus?'7 ＋ 3で 10！':'7 − 3で 4！')};
  }
  function compare(){
    const pair=(num,n,prev=n)=>svg(repeat(num,i=>{
      const x=48+65*i;
      return rect(x-28,22,56,114,i<n?'#ffe0a1':'#fffdf7',18)+apple(x,52,false,1.5)+
        (i<num-1?moving(apple(i<n?x:x+32,105,true,1.5),i<prev?0:i<n?32:0,0):'');
    }),'あかい りんごが '+num+'こ。きいろい りんごが '+(num-1)+'こ。',150);
    return {frames:[
      frame(pair(4,0),'あかと きいろ。おおいのは どっちかな？'),
      frame(pair(4,1,0),'あかと きいろを ひとつずつ くみに するよ。'),
      frame(pair(4,3,1),'3くみ できたね。ひとりぼっちは どっち？'),
      frame(pair(4,3)+line(mark('4')+' と 3'),'あかが ひとつ あまったよ。あかが おおいね！')],
      exercise:move('くみを つくってみよう。',4,'くみに する',n=>pair(5,n,Math.max(0,n-1)),'あかは 5こ、きいろは 4こ。あかが ひとつ おおいよ。')};
  }
  function measure(){
    const ruler=(x,n)=>svg(rect(8,92,344,62,'#f5d595')+
      repeat(11,i=>`<path d="M${20+i*32} 92v19" stroke="#654f38" stroke-width="2"/>`+label(20+i*32,136,i,'#59452c',17))+
      rect(20+x*32,51,32*n,24,'#d66852',4)+repeat(n,i=>`<g class="gc-tile" style="--delay:${i*120}ms">`+label(36+(x+i)*32,43,i+1,'#246647',17)+'</g>'),
      `${x}から ${x+n}までの ながさ`,160);
    return {frames:[
      frame(ruler(2,5),'2から 7まで あるよ。ながさは なんcmかな？'),
      frame(ruler(2,1),'はじめは 2。3までの ひとめもりで 1cmだよ。'),
      frame(ruler(2,5),'めもりの あいだを かぞえると、いつつ あるね。'),
      frame(ruler(2,5)+line('7 − 2 ＝ '+mark('5 cm')),'おわりの かずから はじめの かずを ひくよ。')],
      exercise:move('3から 9まで のばしてみよう。',6,'1cm のばす',n=>ruler(3,n),'9 − 3 ＝ 6。6cmだね！')};
  }
  function plates(groups,per,n,from=n,byRow=false){
    const total=groups*per,gap=348/groups;
    const fruit=repeat(total,i=>{
      const group=byRow?Math.floor(i/per):i%groups,idx=byRow?i%per:Math.floor(i/groups);
      const x=6+gap/2+group*gap+((idx%2)-.5)*26,y=92+Math.floor(idx/2)*30;
      const sx=180+(i-(total-1)/2)*25;
      return i>=n?apple(sx,28,true,.9):i<from?apple(x,y):moving(apple(x,y),sx-x,28-y,85*(i-from));
    });
    return svg(repeat(groups,i=>rect(12+gap*i,62,gap-12,86,'#d1e8db',20)+rect(16+gap*i,65,gap-20,77,'#fffefa',19)+
      label(6+gap/2+i*gap,169,byRow?Math.max(0,Math.min(per,n-i*per)):Math.floor((n+groups-1-i)/groups)))+fruit,`${groups}さらに ${n}こ おいたよ`);
  }
  function share(id){
    const times=['groups','table'].includes(id);
    if(times)return {frames:[
      frame(plates(4,3,0)+line('3 × 4'),'おさら 1まいに 3こずつ、4さらに おくよ。'),
      frame(plates(4,3,3,0,true)+line(mark('3')+' × 4'),'これが 1さらぶん。りんごは 3こだね。'),
      frame(plates(4,3,12,3,true)+line('3 ＋ 3 ＋ 3 ＋ 3'),'おなじ かずずつ おくと、3の まとまりが 4つ。'),
      frame(plates(4,3,12)+line('3 × 4 ＝ '+mark('12')),'1さらの かず かける さらの かず。ぜんぶで 12こ！')],
      exercise:move('2こずつ 3さらに おいてみよう。',3,'2こ おく',n=>plates(3,2,2*n,Math.max(0,2*n-2),true),'2 ＋ 2 ＋ 2 は 6。2 × 3 ＝ 6だね！')};
    const g=id==='halves'?2:3,t=g*4;
    return {frames:[
      frame(plates(g,4,0)+line(`${t} ÷ ${g}`),`${t}この りんごを ${g}人に おなじ かずずつ わけよう。`),
      frame(plates(g,4,g,0),`みんなに 1こずつ くばると、のこりは ${t-g}こ。`),
      frame(plates(g,4,t,g),'まだ あるから、なくなるまで おなじ ように くばるよ。'),
      frame(plates(g,4,t)+line(`${t} ÷ ${g} ＝ ${mark('4')}`),`1人ぶんは 4こ。4 × ${g} ＝ ${t}で たしかめられるね。`)],
      exercise:move(`${g*3}こを ${g}人に わけてみよう。`,3,'みんなに 1こずつ',n=>plates(g,3,n*g,Math.max(0,(n-1)*g)),`1人 3こだね！ ${g*3} ÷ ${g} ＝ 3。`)};
  }
  function clock(hour,tick,prev=tick){
    const angle=(a,b,len,width,color)=>`<g transform="rotate(${a} 180 89)"><path class="gc-hand" d="M180 89v-${len}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" style="--spin:${b-a}deg"/></g>`;
    return svg('<circle cx="180" cy="89" r="85" stroke="#78a680" stroke-width="5" fill="#fffef5"/>'+
      repeat(60,i=>`<path d="M180 10v${i%5?4:8}" transform="rotate(${i*6} 180 89)" stroke="${i%5?'#bbd1b7':'#32715f'}" stroke-width="2"/>`)+
      repeat(12,i=>label(180+60*Math.sin(Math.PI*i/6),95-60*Math.cos(Math.PI*i/6),i||12,'#244e40',16))+
      angle(hour*30+tick*2.5,hour*30+prev*2.5,40,8,'#244e40')+angle(tick*30,prev*30,66,4,'#d2583a')+
      '<circle cx="180" cy="89" r="5" fill="#dd9740"/>',`${hour+Math.floor(tick/12)}時${5*(tick%12)}分`);
  }
  function time(id){
    const full=id==='hour'||id==='hours2',n=full?12:6,delta=full?3:1;
    return {frames:[
      frame(clock(3,0),'みじかい はりは 3。ながい はりは 12。3じ ちょうどだよ。'),
      frame(clock(3,1,0),'ながい はりが 1まで すすむと、5ふん たつよ。'),
      frame(clock(3,n,1),full?'ひとまわりで 60ぷん。みじかい はりも うごくよ。':'5、10、15、20、25、30。はんぶんで 30ぷん。'),
      frame(clock(3,n)+line(mark(full?'4じ':'3じ 30ぷん')),full?'1じかん たって、4じに なったね。':'みじかい はりは 3と 4の あいだ。3じ はんだね。')],
      exercise:move(full?'6じから 7じに すすめよう。':'6じから 6じ 15ふんに すすめよう。',full?4:3,delta*5+'ふん すすめる',i=>clock(6,i*delta,Math.max(0,i*delta-delta)),full?'ひとまわりで 7じだね！':'ながい はりは 3。6じ 15ふんだね！')};
  }
  function area(){
    const tile=(w,h,n)=>svg(repeat(w*h,i=>`<g class="${i<n?'gc-tile':''}" style="--delay:${(i%w)*115}ms">`+
      rect(80+(i%w)*43,10+Math.floor(i/w)*42,40,39,i<n?'#74b493':'#fffaf0',6)+
      (i<n?label(100+(i%w)*43,37+Math.floor(i/w)*42,i+1,'#103d31',18):'')+'</g>')+
      label(79+w*21,30+h*42,w+' cm')+label(43,18+h*20,h+' cm'),`${w}列、${h}行、色をぬったマスは${n}こ。`);
    return {frames:[
      frame(tile(4,3,0),'1辺が1cmの正方形をしきつめるよ。1マスが1cm²。'),
      frame(tile(4,3,4),'横に4マス。横1列で4cm²だね。'),
      frame(tile(4,3,12),'同じ列が縦に3段。まわりの長さと、中の広さを区別しよう。'),
      frame(tile(4,3,12)+line('3 × 4 ＝ '+mark('12 cm²')),'長方形の面積は、縦の長さ × 横の長さで求められるよ。')],
      exercise:move('縦3cm、横5cm。1列ずつぬってみよう。',3,'1列ぬる',n=>tile(5,3,n*5),'3 × 5 ＝ 15。面積は15cm²だね。')};
  }
  function fractions(id){
    const minus=id==='subUnlike5',same=['fraction','fractionUnit','equiv5'].includes(id);
    const bar=(y,num,den,color,extra=0)=>repeat(den,i=>`<g class="gc-tile" style="--delay:${75*i}ms">`+
      rect(30+i*300/den,y,300/den-3,38,i<num?color:i<num+extra?'#f7b14d':'#fffdf8',5)+'</g>');
    const pair=(d1,d2,a,b)=>svg(bar(23,a,d1,'#65aa80')+bar(101,b,d2,'#f7b14d')+
      label(180,83,a+'/'+d1)+label(180,163,b+'/'+d2),`${a}/${d1} と ${b}/${d2}`);
    const last=minus?1:5;
    if(id==='fraction'||id==='fracMinus4'){
      const take=id==='fracMinus4',s=take?'−':'＋',a=take?4:1,answer=take?2:3;
      const band=(n,b=0)=>svg(bar(65,n,6,'#65aa80',b),'6等分。ぬったのは'+(n+b)+'つ分');
      return {frames:[
        frame(band(a)+line(a+'/6 '+s+' 2/6'),'分母はどちらも6。1切れ分は同じ大きさだね。'),
        frame(pair(6,6,a,2),'下の数はそのまま。1/6 がいくつ分かを考えよう。'),
        frame(take?band(2):band(1,2),take?'4切れから2切れとるよ。':'1切れに2切れをつけたよ。'),
        frame(band(answer)+line(a+'/6 '+s+' 2/6 ＝ '+mark(answer+'/6')),'分子だけを計算するよ。1/6 が'+answer+'つ分だね。')],
        exercise:move(take?'5/6 から 3/6 を引こう。':'2/6 に 3/6 をたそう。',3,take?'1切れとる':'1切れたす',n=>take?band(5-n):band(2,n),
          take?'5つから3つを引いて 2/6 だね。':'2つと3つを合わせて 5/6 だね。')};
    }
    if(same)return {frames:[
      frame(svg(bar(60,0,1,'#65aa80'),'1本のテープ'),'同じ長さのテープを使うよ。1本分を1とするよ。'),
      frame(svg(bar(60,1,3,'#65aa80'),'3等分した一つ分'),'同じ大きさに3つに分けるよ。1つ分が 1/3。'),
      frame(pair(3,3,1,2),'下の数は分けた数。上の数はそのうちのいくつ分かだよ。'),
      frame(pair(3,6,2,4)+line('2/3 ＝ '+mark('4/6')),'2つ分で 2/3。さらに1つずつを半分に切ると 4/6。長さは同じだね。')],
      exercise:move('4等分したテープの 3/4 に色をぬろう。',3,'1つ分をぬる',n=>svg(bar(62,n,4,'#65aa80'),'4等分したうちの'+n+'つ分'),'1/4 が3つで 3/4 だね！')};
    const op=minus?'−':'＋';
    return {frames:[
      frame(pair(2,3,1,1)+line('1/2 '+op+' 1/3'),'もとの長さは同じでも、1切れの大きさがちがうね。'),
      frame(pair(6,3,3,1),'2と3の公倍数は6。1/2 の上下を3倍して 3/6 にしよう。'),
      frame(pair(6,6,3,2)+line('3/6 '+op+' 2/6'),'1/3 は上下を2倍して 2/6。これで1切れの大きさがそろったよ。'),
      frame(svg(bar(60,minus?1:3,6,'#65aa80',minus?0:2),`${last}/6`)+line('3/6 '+op+' 2/6 ＝ '+mark(`${last}/6`)),`1/6 が${last}つ分。分母をそのままにして、分子を${minus?'引く':'たす'}よ。`)],
      exercise:move('1/2 と同じ長さまで下のテープをぬろう。',4,'1/8 だけぬる',n=>pair(2,8,1,n),'上下を4倍して 1/2 ＝ 4/8。長さがぴったり！')};
  }
  root.GardenClass={teachers,frame,move,choose,svg,label,rect,repeat,moving,line,mark,apple,
    buildMath(id){
      if(id==='diff1000')return acrossZero();
      if(id==='tenPlace'||id==='tenSkip')return placeValue(id);
      if(['sum100','diff100','tens'].includes(id))return columns(id);
      if(id==='more')return compare();
      if(id==='length')return measure();
      if(['take','order','sum10','diff10'].includes(id))return countSteps(id);
      if(id==='carry')return makeTen();
      if(id==='borrow')return borrow();
      if(['count','join','fill5','fill10'].includes(id))return gather(id);
      if(['split','groups','table','halves'].includes(id))return share(id);
      if(['clock','hour','hours2'].includes(id))return time(id);
      if(id==='area')return area();
      if(['unlike','subUnlike5','equiv5','fraction','fracMinus4','fractionUnit'].includes(id))return fractions(id);
    }};
})(globalThis);

(function(root){
  'use strict';
  const C=root.GardenClass,G=root.GardenTutor,T=root.PathTopics,M=root.LearningPath;
  const {frame,move,choose,svg,label,rect,repeat,moving,line,mark}=C;
  const tiles=(s,focus=-1)=>'<div class="gc-tiles">'+Array.from(s).map((ch,i)=>
    `<span class="gc-tile ${i===focus?'gc-mark':''}" style="--delay:${i*135}ms">${ch}</span>`).join('')+'</div>';
  function sounds(id){
    const front=id==='head',last=id==='tail',num=id==='sounds';
    const picture=icon=>`<div class="gc-animal">${icon}</div>`;
    const target=front?'う':last?'ぎ':num?'3':'うさぎ';
    return {frames:[
      frame(picture('🐱'),'にゃあ、にゃあ。この どうぶつの なまえを いってみよう。'),
      frame(picture('🐱')+tiles('ねこ',0),'「ね」で ぽん。さいしょに きこえるのは「ね」。'),
      frame(picture('🐱')+tiles('ねこ',1),'「こ」で ぽん。さいごに きこえるのは「こ」。'),
      frame(picture('🐱')+tiles('ねこ',front?0:last?1:-1)+line(num?mark('2')+'つ':'ね・こ'),
        front?'はじめの おとで とめると「ね」だね。':last?'しっぽの おとは「こ」だね。':num?'2かい てを たたいたから おとは 2つ。':'ね と こ。つなげて よむと ねこ！')],
      exercise:choose(front?'うさぎの はじめの おとは？':last?'うさぎの さいごの おとは？':num?'うさぎの おとは いくつ？':'このこの なまえは？',
        picture('🐰')+(front||last||num?tiles('うさぎ'):''),target,
        front||last?['さ','う','ぎ']:num?['2','3','4']:['うなぎ','うさぎ','きつね'],
        `う・さ・ぎ。${target} だね！`,'みみが ながいね。「う」「さ」「ぎ」と ゆっくり いおう。')};
  }
  function sentence(id){
    const particle=id==='particles',why=id==='reason',subject=id==='subject2'||id==='who';
    if(why)return {frames:[
      frame(line('あめが ふったので、<br>かさを さした。'),'かさを さしたのは どうしてかな？'),
      frame(line('あめが ふった'+mark('ので')+'、<br>かさを さした。'),'「ので」を みつけよう。'),
      frame(line(mark('あめが ふった')+'ので、<br>かさを さした。'),'「ので」の まえが、わけを おしえてくれるよ。'),
      frame(line('あめが ふった。<br>↓<br>かさを さした。'),'あめが ふったから、かさを さしたんだね。')],
      exercise:choose('まどを あけた わけは？',line('あついので、まどを あけた。'),'あつい',['くらい','あつい','さむい'],'あついから あけたんだね。','「ので」の まえを みよう。')};
    const draw=(i,verb='たべる。')=>line(['くまが',' りんご','を ',' '+verb].map((s,j)=>i===j?mark(s):s).join(''));
    return {frames:[
      frame(line('🐻　🍎')+draw(-1),'くまが りんごを たべる。だれが なにを するのかな？'),
      frame(draw(0),'だれが？ 「くまが」だね。'),
      frame(draw(2),'なにを？ たべる ものは りんご。その あとに「を」を おくよ。'),
      frame(draw(3),'どうする？ 「たべる」だね。「くまが」と「たべる」が つながったよ。')],
      exercise:particle?choose('ぴったりの もじは？',line('ねこが さかな□ たべる。'),'を',['へ','を','の'],'さかなを たべる。つながったね！','たべる ものの あとだね。'):
        choose(subject?'だれが けるのかな？':'どうするのかな？',line('うさぎが ボールを ける。'),subject?'うさぎが':'ける',
          ['ボールを','ける','うさぎが'],'うさぎが ける。だれが、どうするか わかったね！',subject?'「が」が ついた ところを さがそう。':'うごきを あらわす ことばを さがそう。')};
  }

  function firstEnglish(id){
    const [a,first,jp,b,second,jp2,other]={
      animals:['cat','🐱','ねこ','dog','🐶','いぬ','🐻'],
      food:['apple','🍎','りんご','banana','🍌','バナナ','🍇'],
      things:['book','📕','ほん','chair','🪑','いす','⚽'],
      colors:['red','🔴','あか','blue','🔵','あお','🟡'],
      bodyEN:['eye','👁','め','ear','👂','みみ','👃']
    }[id];
    const pair=(w,pic)=>line(`<span class="gc-animal">${pic}</span>`)+tiles(w);
    return {frames:[
      frame(pair(a,first),`「${jp}」は えいごで ${a} だよ。`,a),
      frame(pair(b,second),`「${jp2}」は ${b}。まねして いってみよう。`,b),
      frame(line(first+'　'+second)+line(mark(a)+'　'+b),`${jp}を ゆびさしてみよう。`,a),
      frame(line(first+'　'+second)+line(a+'　'+mark(b)),`こんどは ${jp2}を ゆびさしてみよう。`,b)],
      exercise:{...choose('この ことばの えは どれ？',line(mark(b)),second,[first,other,second],
        `${b} は ${jp2}。みつけたね！`,`「${jp2}」を さがそう。`),voice:b}};
  }
  function conversation(id){
    const can=id==='can4',q=can?'Can you swim?':'Do you like apples?',yes=can?'Yes, I can.':'Yes, I do.',no=can?'No, I can’t.':'No, I don’t.';
    const ask=line(`<span lang="en">${mark(can?'Can':'Do')} ${q.split(' ').slice(1).join(' ')}</span>`);
    return {frames:[
      frame(ask,can?'泳げるか、聞いているよ。':'りんごが好きか、聞いているよ。',q),
      frame(ask+line('↓<br>'+mark(can?'can':'do')),'質問のはじめに注目。返事にも同じことばを使うよ。'),
      frame(line('○　'+yes),can?'泳げるなら Yes で始めて、最後は can。':'好きなら Yes で始めて、最後は do。',yes),
      frame(line('×　'+no),can?'泳げないなら No で始めて、最後は can’t。':'好きではないなら No で始めて、最後は don’t。',no)],
      exercise:choose(can?'走れるよ、とこたえよう。':'ねこは好きだよ、とこたえよう。',line(can?'Can you run?':'Do you like cats?'),yes,[no,can?'Yes, I do.':'Yes, I can.',yes],
        'はじめの言葉に合わせられたね！',can?'Can で聞かれたよ。':'Do で聞かれたよ。')};
  }
  function shade(){
    const sky=(s,shadow)=>{
      const sun=180+123*s;
      return svg(rect(0,0,360,180,'#d9eeef',18)+rect(0,111,360,69,'#c4e3ad',12)+
        (shadow?moving(`<path d="M180 133l${-112*s} 14" stroke="#506f55" opacity=".66" stroke-width="12" stroke-linecap="round"/>`,8*s,-2):'')+
        `<circle cx="${sun}" cy="35" r="21" fill="#efac32"/>`+
        repeat(8,i=>`<path d="M${sun} 8v-5" transform="rotate(${45*i} ${sun} 35)" stroke="#d99524" stroke-width="3"/>`)+
        `<path d="M180 132V64" stroke="#855734" stroke-width="13" stroke-linecap="round"/>`+
        `<path class="gc-ray" d="M${sun-24*s} 40 L${180+7*s} 67" stroke="#cc8217" stroke-width="4" fill="none" />`+
        label(36,169,'西')+label(326,169,'東'),`太陽は${s>0?'東':'西'}${shadow?'、かげは'+(s>0?'西':'東'):''}`);
    };
    return {frames:[
      frame(sky(1,false),'東の空に太陽があるね。棒のかげはどちらにできるかな？'),
      frame(sky(1,true),'光はまっすぐ進むよ。棒が光をさえぎったところが、かげ。'),
      frame(sky(-1,true),'夕方、太陽が西にあるとき、かげは東にのびるね。'),
      frame(sky(1,true)+line('かげ　←　棒　←　太陽'),'太陽と反対のほうがかげになるよ。太陽を直接見ないでね。')],
      exercise:choose('太陽が西のとき、かげは？',sky(-1,false),'東',['西','東','上'],'棒をはさんで反対の東だね。','太陽の反対側を指でたどろう。')};
  }
  function magnet(){
    const pull=(material,move)=>svg(
      `<path d="M106 57H41V123H106" fill="none" stroke="#cf5146" stroke-width="27" stroke-linejoin="round"/>
       <path d="M41 92V123H106" stroke="#4b83b8" stroke-width="27" fill="none" stroke-linejoin="round"/>`+
      label(89,65,'N','#fff',18)+label(89,130,'S','#fff',18)+
      moving(rect(move?122:245,52,13,75,'#587685')+rect(move?116:239,48,25,8,'#3a535e',3),move?123:0,0)+
      label(242,161,material,'#244e40',18),material+(move?'が磁石につく':'と磁石'));
    return {frames:[
      frame(pull('鉄のくぎ',false),'磁石を近づけるとどうなるかな？ 材料を見よう。'),
      frame(pull('鉄のくぎ',true),'鉄のくぎは磁石に引きつけられるね。'),
      frame(pull('アルミのくぎ',false),'同じ形でも、アルミのくぎはくっつかないよ。'),
      frame(line('鉄　'+mark('つく')+'<br>アルミ　つかない'),'金属なら何でも磁石につくわけではないよ。')],
      exercise:choose('磁石につくのはどれ？',line('🧲'), '鉄のクリップ',['紙','銅の線','鉄のクリップ'],'形が変わっても鉄は磁石につくね。','くぎの材料を思い出そう。')};
  }
  function map(){
    const city=(target=-1)=>{
      const p=[[180,34,'公園'],[300,96,'駅'],[180,157,'学校'],[60,96,'店']];
      return svg(rect(0,0,360,180,'#e4ead5',18)+rect(162,29,36,131)+rect(39,69,277,41)+
        repeat(4,i=>{const [x,y,n]=p[i];return rect(x-34,y-23,68,34,i===target?'#ffcf77':'#fffaf0')+label(x,y,n,'#2d5447',18)})+
        label(180,96,'家')+label(54,35,'↑ 北')+
        (target>=0?`<path class="gc-ray" d="M180 73v-19" transform="rotate(${90*target} 180 90)" stroke="#d05b28" stroke-width="5"/>`:''),
        '北が上。家を中心に上に公園、右に駅、下に学校、左に店');
    };
    return {frames:[
      frame(city(),'まずは地図の北の印を見つけよう。この地図では上が北だよ。'),
      frame(city(0),'家から真上に進むと公園。公園は家の北にあるね。'),
      frame(city(1),'北から時計回りに、東、南、西。家から駅へ行く方向は東だよ。'),
      frame(city(2),'北の反対は南。家から学校へは南に進むよ。')],
      exercise:choose('家から店へは、どの方角？',city(3),'西',['北','東','南','西'],'北を向いたときの左が西だね！','店は駅と反対側にあるね。')};
  }

  // Reconstruct a spoken form. Correct letters stay put, an incorrect
  // choice can be tried again, and the same key can appear more than once.
  function assemble(id,t){
    const jp=/^kanji/.test(id);
    const english=id.startsWith('wordEN_')||id.startsWith('enSpelling')||id==='daysEN'||id==='monthsEN';
    if(!jp&&!english)return;
    const text=jp||id.startsWith('enSpelling')?t.answer:t.voice;
    if(!text||!(jp?/^[ぁ-んー]+$/u:/^[a-zA-Z]+$/).test(text))return;
    const parts=Array.from(text),keys=[...new Set(parts)];
    if(parts.length<2||parts.length>10||keys.length<2)return;
    const focus=jp?'「'+G.term(t)+'」':id.startsWith('enSpelling')?G.plain(t.art):t.answer;
    const prompt=jp?'よみかたを じゅんに おそう。':'英語の文字を順番に押そう。';
    const draw=n=>line(focus)+'<div class="gc-slots">'+parts.map((v,i)=>
      '<span class="'+(i===n?'here':i===n-1?'gc-tile':'')+'">'+(i<n?v:'＿')+'</span>').join('')+'</div>';
    return {...move(prompt,parts.length,'もじを おす',draw,
      jp?focus+'は「'+text+'」。つながったね！':text+' のできあがり！'),keys,parts,voice:jp?'':text};
  }
  function transfer(id,t){
    const word=assemble(id,t);
    if(word)return word;
    // Appended cards are separate from both the model and the first
    // scored application. The lesson itself never consumes a deck index.
    const offset=({talk:2,enSocialDialog1:2,world6:2,plant3:2,temperature:2,sky4:2})[id]||1;
    const index=T[id].size+offset,card=G.task(id,index);
    const title=card.form||card.text;
    return {...choose(title,card.art,card.answer,card.choices.slice(),card.why,G.cue(id,card)),
      voice:card.voice,spoken:G.plain(card.art)};
  }
  // For the other subjects, use the worked example's own evidence. Only
  // animate plain card data; keep diagrams, fractions and reading frames intact.
  function example(id){
    const {k,g}=M.byId[id],guide=G.guide(id);
    const t=G.task(id,G.lessons[id].sample||0);
    const {lead,art,why,after,voice}=guide;
    const key=G.kanji(id)?G.term(t):k==='e'&&voice?voice:'';
    const focus=key?line(key):t.art;
    const choice=transfer(id,t);
    const clues=G.lessons[id].sample==null?G.lessons[id].focus:G.cue(id,t);
    const hints=G.midway(id,t);
    const note=why.split(/(?<=[。！])/u);
    const final=note.length>1&&note.at(-1)?note.pop():why;
    const reason=note.join('')||why;
    const leadIn=({m:g<=2?'えや かずを ゆびで たどってみよう。':'式や図を指でたどってみよう。',g:'資料の中の手がかりをさがそう。',s:'どんな変化が起こるかな？',
      j:g<3?'ことばを ゆっくり いってみよう。':'文の中の言葉を確かめよう。',e:g<3?'いっしょに いってみよう。':'聞こえた言葉と、意味を結びつけよう。'})[k];
    const pairs=G.kanji(id)||id.startsWith('wordEN_')||id.startsWith('enSpelling')||id.startsWith('alphabet');
    if(pairs){
      const word=G.kanji(id)||id.startsWith('enSpelling')?t.answer:key;
      const letters=tiles(word);
      const clue=G.kanji(id)?'「 」の ことばを こえに だそう。':id.startsWith('alphabet')?'大文字と小文字で形が変わるよ。':'文字を左から順番に見てみよう。';
      return {frames:[frame(art,lead,voice),frame(focus,clue),frame(letters,reason,voice),frame(focus+after,final)],exercise:choice};
    }
    const steps=guide.answer?art+line('↓')+after:after;
    const similar=s=>s&&s!==why&&s!==reason&&s!==clues;
    return {frames:[
      frame(art,lead,voice),
      frame('<div class="gc-spot">'+(guide.answer?focus:art)+'</div>',clues),
      frame('<div class="gc-under">'+(guide.answer?focus:after)+'</div>',similar(hints)&&guide.answer?hints:reason!==final?reason:leadIn,voice),
      frame(steps,final===why?why:similar(hints)&&guide.answer?why:final)],exercise:choice};
  }
  function build(id){
    if(!Object.hasOwn(M.byId,id))return null;
    const math=C.buildMath(id);
    if(math)return math;
    if(['head','tail','sounds','word','kanaPic'].includes(id))return sounds(id);
    if(['particles','reason','subject2','who','verb','verb2'].includes(id))return sentence(id);
    if(['animals','food','things','colors','bodyEN'].includes(id))return firstEnglish(id);
    if(id==='can4'||id==='like3')return conversation(id);
    if(id==='shadow')return shade();
    if(id==='magnet')return magnet();
    if(id==='map')return map();
    return example(id);
  }
  C.build=build;
})(globalThis);
