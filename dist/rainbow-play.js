/* Free play does not write any practice attempts or currency. */
const RainbowPlay = (() => {
  'use strict';
  const A=RainbowArt;
  const games=[...RainbowKitchen,...RainbowTown];
  function pictureRows(level,kind){
    const row=(animal,ja,en,sound,action)=>({animal,ja,en,sound,action});
    const rows=[
      row(0,'うさぎ','rabbit','う','はねる'),
      row(3,'ねこ','cat','ね','にゃあと なく'),
      row(5,'ひよこ','chick','ひ','ぴよぴよ なく'),
      row(7,'くじら','whale','く','うみを およぐ'),
      row(8,'ふくろう','owl','ふ','よるに そらを とぶ'),
      row(9,'きつね','fox','き','こんこんと なく')
    ];
    const j=rand(0,rows.length-1);
    const options=[rows[j],rows[(j+1)%6],rows[(j+4)%6]];
    const animal=options[0];
    if(kind===1 && level){
      const [lead,friend]=options, order=ThinkingContent.shuffle([lead,friend]);
      const story=order.map(r=>r.ja+'は '+r.action+'。').join(' ');
      return {clue:'おはなしで '+lead.ja+'は なにを する？',picture:A.animal(lead.animal),
        label:story,answers:options.map(r=>r.action),
        help:'「'+lead.ja+'は」の あとの ことばを よもう。',
        why:lead.ja+'は '+lead.action+'よ。'};
    }
    const key=kind===2?'en':'sound';
    const clue=kind===2?'えいごで なんて いうの？':'さいしょの おとは なに？';
    const choices=options.map(r=>key==='en'&&level?'It is '+(/^[aeiou]/.test(r.en)?'an ':'a ')+r.en+'.':r[key]);
    return {clue,picture:A.animal(animal.animal),label:animal.ja,answers:choices,
      help:key==='en'?'「'+animal.ja+'」は '+animal.en[0].toUpperCase()+' で はじまるよ。':
        Array.from(animal.ja).join('・')+'。はじめの おとだよ。',
      why:animal.ja+(key==='en'?' は '+animal.en+'。':' の はじめは「'+animal.sound+'」。')};
  }
  function countRows(level) {
    const a=rand(level?2:1,level?5:3),b=rand(1,level?4:2);
    const answer=level?a+b:a;
    const group=n=>'<span>'+A.flower(1).repeat(n)+'</span>';
    const picture=group(a)+(level?'＋'+group(b):'');
    const label=level?a+' ＋ '+b:'チューリップ';
    return {clue:level?'ぜんぶで いくつ？':'なんぼん あるかな？',picture,label,
      answers:[answer,answer+1,answer-1].map(String),help:'はしから ゆびで ひとつずつ かぞえてみよう。',
      why:(level?label+' ＝ '+answer:'はなは '+answer+'ほん')+' だね。'};
  }
  function newLesson(kind,level,n) {
    const item=kind===0?countRows(level):pictureRows(level,kind);
    const answer=item.answers[0];
    const guess=item.answers[[1,4,5].includes(n%7)?0:rand(1,2)];
    const choices=ThinkingContent.shuffle(item.answers);
    return {...item,level,answer,guess,choices,fix:false};
  }
  function teacher(kind) {
    return {
      id:'teacher',title:'きみが せんせい',create:(level,n)=>newLesson(kind,level,n),
      tell:s=>(kind===1&&!s.level?'絵を見てね。':s.label+'。')+s.clue+(s.fix?'どれかな？':'にわっちの答えは、合っているかな？'),
      render(s){
        const btn=(a,v)=>'<button data-play="'+a+'">'+v+'</button>';
        const content=s.fix?s.choices.map((v,i)=>btn('fix'+i,v)).join(''):btn('yes','○ あってる')+btn('no','ちがうよ');
        return `<div class="rw-teach">
          <h2>${s.label}<br>${s.clue}</h2>
          <div class="rw-props ${kind===0?'rw-count':''}">${s.picture}</div>
          <div class="rw-talk"><div class="rw-pet">${petArt(FRIENDS[0],false)}</div>
          <div>${s.solved?'わかった！<br>'+s.why:'「<b>'+s.guess+'</b>」かな？<br>'+(s.fix?'おしえて、せんせい！':'あってる？')}</div></div>
          <div class="rw-options">${s.solved?'':content}</div>
        </div>`;
      },
      hint:s=>kind===1&&!s.level?'絵の名前を、ゆっくり言ってみよう。':s.help,
      act(s,a){
        const right=s.answer===s.guess;
        if(s.solved)return;
        if(!s.fix && a==='no' && !right){
          s.fix=true;
          return {message:'ほんとだ！ じゃあ どれかな？'};
        }
        if((s.fix && s.choices.indexOf(s.answer)>=0 && a==='fix'+s.choices.indexOf(s.answer))||(!s.fix && a==='yes' && right)){
          s.solved=true;
          return {won:true,message:'ありがとう、'+person().name+'せんせい！'};
        }
        return {message:'いっしょに たしかめよう。'+s.help};
      }
    };
  }
  function menu(w) {
    const cards=games.map((g,i)=>`<button data-rw="game:${i}">
      ${g.icon}<strong>${g.title}</strong><small>${g.topic}</small>
      ${w.badges&(1<<i)?'<span aria-label="できた">'+(w.rounds[i].every(Boolean)?'★★':'★')+'</span>':''}</button>`).join('');
    const wins=games.filter((_,i)=>w.badges&(1<<i)).length;
    const both=games.filter((_,i)=>w.rounds[i].every(Boolean)).length;
    const cheer=both===games.length?'どちらの むずかしさも ぜんぶ できたね！':
      wins===games.length?'ぜんぶの おしごとが できたね！':'できたら ★、ふたつの むずかしさで ★★！';
    return `<p class="rw-intro">${cheer}</p>
      <p class="rw-tally">★ ${wins} / ${games.length}　★★ ${both} / ${games.length}</p>
      <div class="rw-games">${cards}</div>`;
  }
  let current;
  function start(index,kind,w,level=0){
    const slot=kind>=0?games.length+kind:index;
    const round=w.rounds[slot][level];
    const game=kind>=0?teacher(kind):games[index];
    const s=game.create(level,round);
    current={game,index,kind,level,slot,s,initial:JSON.stringify(s),won:false,message:''};
  }
  function render(){
    const {game,level,kind,s,won,message}=current;
    const choices=(options,key,selected)=>'<div class="rw-switch">'+options.map((label,i)=>
      `<button data-rw="${key}:${i}" aria-pressed="${i===selected}">${label}</button>`).join('')+'</div>';
    const actions=won?'<button class="rw-main" data-rw="again">もう いっかい →</button>':
      '<button data-rw="help">ヒント</button><button data-rw="retry">やりなおす</button>';
    return `${kind>=0?choices(RainbowWorld.lessons,'teacher',kind):''}
      ${choices(['やさしい','ちょうせん'],'level',level)}
      <div class="rw-playfield" ${won?'inert':''}>${game.render(s)}</div>
      <div class="rw-message ${won?'rw-won':''}" role="status">${won?'★ ':''}${esc(message)}</div>
      <div class="rw-bar">${data.sound&&!data.noListening&&'speechSynthesis'in window?'<button data-rw="hear">きく</button>':''}${actions}</div>`;
  }
  // A visual worked example may include the solution. Offer the strategy first.
  const tips={
    cake:'一人分を、人数分並べてみよう。',shop:'大きいお金から、一枚ずつ考えよう。',
    pizza:'ピザをいくつに分けたかな？ そのうちの何切れかな？',
    cooking:'レシピの順番と、今のパフェを見比べよう。',
    potion:'一回でどれだけ増えるかな？ 目盛りを見てみよう。',
    train:'短い針と長い針を、順に見てみよう。',fishing:'魚の色と模様を、よく見てね。',
    house:['角の数に注目してみよう。','同じ数ずつ、まっすぐ並べてみよう。'],
    detective:'手がかりを一つずつ、確かめよう。',
    vet:['体のどこを診てほしいのかな？','先に聞こえたところから、順に診てあげよう。']
  };
  function playTip(game,s,kind){
    if(kind===2)return '絵の名前を、英語で言うとどうなるかな？';
    const tip=tips[game.id];
    return (Array.isArray(tip)?tip[s.level]:tip)||game.hint(s);
  }
  function act(key,value,w){
    const {s,index,kind,level,slot,game,won}=current;
    if(['retry','again','level'].includes(key))globalThis.GardenSpeech?.stop();
    const result=()=>kind>=0?'教えてくれて、ありがとう！':game.id==='vet'?'診てくれて、ありがとう！':current.message;
    switch(key){
      case 'retry': current.s=JSON.parse(current.initial);current.message='';break;
      case 'again': if(won)start(index,kind,w,level);break;
      case 'level': if(level!==value)start(index,kind,w,value);break;
      case 'help':
        current.message=game.hint(s);
        speak(playTip(game,s,kind),{role:'hint'});break;
      case 'hear': speak(won?result():game.tell(s),{role:won?'right':'question'});return;
      case 'play': {
        if(won)return;
        const outcome=game.act(s,value);
        current.message=outcome?.message||'';
        if(outcome?.won){
          current.won=true;
          w.rounds[slot][level]++;
          if(kind>=0)w.lessons++;
          else w.badges|=1<<index;
          speak(result(),{role:'right'});
        }
        break;
      }
    }
  }
  return {start,act,render,menu,title:()=>current.game.title,level:()=>current.level};
})();
