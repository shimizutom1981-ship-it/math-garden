/* The garden is a view over the existing subject cycle. Only completion of
 * three different subjects hatches an egg. Side trips never call finish(). */
(() => {
  'use strict';
  if(typeof learningCycle!=='function')return;
  const W=RainbowWorld,A=RainbowArt,P=RainbowPlay;
  const getWorld=()=>person().rainbow;
  const canSpeak=()=>!!(data.sound&&!data.noListening&&'speechSynthesis' in window);
  // Refresh when parents switch audio settings without leaving a side game.
  const refreshHost=refresh;
  refresh=function(){
    refreshHost();
    document.body.classList.toggle('rw-no-voice',!canSpeak());
    if(view==='rainbow' && ['map','game','teacher'].includes(screen))draw();
  };
  const petName=(w,i)=>w.book[i]?.name||W.animals[i][0];
  const pet=(w,i)=>A.animal(i,w.book[i]?.visits);
  const eventTitle=(id,d)=>id===5?W.seasons[Math.floor(((d.getMonth()+1)%12)/3)]:W.events[id][0];
  const btn=(action,content,css='',attrs='')=>`<button class="${css}" data-rw="${action}" ${attrs}>${content}</button>`;
  const pressed=b=>'aria-pressed="'+b+'"';
  const tag=(t)=>'<small class="rw-tag">'+t+'</small>';
  const nextKind=()=>{
    const next=practiceFlow().next;
    return learningCycle().done.includes(next)?W.subjects.find(k=>!learningCycle().done.includes(k))||next:next;
  };
  const nextLabel=()=>learningCycle().pending?'タイルで あそぶ':W.lessons[W.subjects.indexOf(nextKind())]+' 5もん';
  let owner,screen,selection,activePet,encounter,wasAway,patCount=0,repeatSubject=false;
  function supplies(c) {
    return '<div class="rw-supplies">'+[A.seed,A.water,A.sun].map((art,i)=>{
      const has=c.done.includes(W.subjects[i]);
      return `<span class="${has?'got':''}">${art}<span>${W.lessons[i]}<b>${has?'✓ ':''}${W.supplies[i]}</b></span></span>`;
    }).join('')+'</div>';
  }
  function hello(w,d,c) {
    const name=person().name+'、';
    if(wasAway)return name+'おかえり！ あいたかったよ。';
    if(c.pending)return name+petName(w,w.lastPet)+'が うまれたよ！';
    if(W.progress(c))return name+(W.progress(c)===1?'たまごに ひびが はいったよ！':'たまごから おとが するよ！');
    return name+(d.getHours()<10?'ふわぁ… おはよう！':d.getHours()>=18?'こんばんは！ ほしが きれいだね。':'にじを さがしに いこう！');
  }
  function landscape(w,d,c) {
    const hour=d.getHours(),id=W.eventFor(d);
    const available=w.day!==todayKey();
    const plants=w.plots.map((f,i)=>f<0?'':`<span style="left:${1+i%4*24}%;bottom:${49-Math.floor(i/4)*23}%">${A.flower(f)}</span>`).join('');
    const egg=c.pending?pet(w,w.lastPet):A.egg(w.harvests%5,W.progress(c));
    return `<div class="rw-land">
      ${A.meadow(hour<6||hour>=18,id===0&&available,c.pending)}
      ${btn('plot',plants||A.seed,'rw-patch '+(!plants?'empty':''),'aria-label="はなばたけを ひらく"')}
      ${btn('closet',avatarArt(),'fg-traveller','aria-label="じぶんの きせかえ"')}
      ${btn('stroll','おさんぽ','fg-stroll','aria-label="にわっちと おさんぽ"')}
      ${btn('pat',petArt(FRIENDS[0],false),'rw-pet rw-hero '+(wasAway?'returning':hour<10?'sleepy':''),'aria-label="にわっちを なでる"')}
      ${btn('book',egg,'rw-egg','aria-label="'+(c.pending?'うまれた なかまに あう':'たまごを みる')+'"')}
      ${w.companion>=0&&(!c.pending||w.companion!==w.lastPet)?btn('friend:'+w.companion,pet(w,w.companion),'rw-pal','aria-label="'+esc(petName(w,w.companion))+'に あう"'):''}
      ${available?btn('event','<span>'+W.events[id][3]+'</span>','rw-secret','aria-label="きょうの おたのしみ"'):''}
      ${plants?'<span class="rw-butterfly" aria-hidden="true">🦋</span>':''}
    </div>`;
  }
  function homeMarkup(w,c,d){
    const links=[
      ['plot',A.flower(w.seed),'はなばたけ'],
      ['book',A.book,'ずかん'],
      ['teacher:0',A.teacher,'せんせい'],
      ['town',A.shop,'おしごと'],
      ['event',A.letter,'おたのしみ']
    ];
    return `<section class="rw-home rw" aria-label="にじの ぼうけん">
      <div class="rw-bubble" role="status">${esc(hello(w,d,c))}</div>
      ${landscape(w,d,c)}
      <div class="rw-journey">
        ${btn('map',A.rainbow+'<span>にじの ぼうけん<small>ちずを みる ・ '+W.progress(c)*5+' / 15</small></span>','rw-map')}
        ${btn('start',nextLabel()+' →','rw-main')}
      </div>
      <nav class="rw-nav" aria-label="にわの あそび">
        ${links.map(([action,art,label])=>btn(action,art+'<span>'+label+'</span>'+(action==='event'&&w.day!==todayKey()?'<i>！</i>':''))).join('')}
      </nav>
    </section>`;
  }
  const baseHome=home;
  home=function(){
    baseHome();
    owner=person();screen='home';patCount=0;
    if('speechSynthesis' in window)speechSynthesis.cancel();
    const w=owner.rainbow=W.read(owner.rainbow), c=learningCycle(),d=new Date();
    W.hatch(w,c);
    wasAway=!!w.visit && Date.parse(todayKey())-Date.parse(w.visit)>=2*86400000;
    w.visit=todayKey();
    save();
    app.insertAdjacentHTML('afterbegin',homeMarkup(w,c,d));
    // Use one start control. Preserve free choice, wardrobe, pet room and bouquet.
    app.querySelector('.subject-home > .primary')?.remove();
    if(c.pending)app.querySelector('#learningCycle')?.remove();
    if(freeSubjectChoice()&&!c.pending){
      const options=app.querySelector('.subject-home-choices');
      if(options)app.querySelector('.rw-journey')?.after?.(options);
    }
    const title=app.querySelector('.home-avatar-heading h1');
    if(title)title.textContent='きせかえと おせわ';
    window.scrollTo?.(0,0);
  };
  function map(w,c) {
    const next=nextKind();
    const rows=W.chapters.map(([name,prompt,end,s,offset,len],i)=>{
      const done=c.done.includes(W.subjects[s]),now=next===W.subjects[s]&&!done&&offset===0;
      return `<div class="rw-stage ${done?'done':now?'next':''}">
        ${A.chapter(i,done?len:0)}
        <span>${tag((done?'✓ ':now?'つぎ ・ ':'')+W.lessons[s]+' '+(offset+1)+'〜'+(offset+len)+'もんめ')}
          <b>${name}</b>${done?end:prompt}</span></div>`;
    }).join('');
    return `<p class="rw-intro">${c.pending?'にじを とりもどしたよ！ みんなに あいに いこう。':'にじが きえちゃった！ にわっちと いっしょに とりもどそう。<br>5もんずつ すすむと、ちずに のこるよ。'}</p>
      ${supplies(c)}
      ${btn('adventure',nextLabel()+' →','rw-main')}
      <div class="rw-route">${rows}</div>
      ${canSpeak()?btn('narrate','おはなしを きく'):''}`;
  }
  function plots(w,c){
    let instruction='はなを おして、うごかそう。';
    if(selection?.from!=null)instruction='うごかす さきを おしてね。';
    else if(selection?.stock!=null)instruction='かざる ばしょを おしてね。';
    else if(w.plots.every(x=>x<0))instruction='3きょうかで さいた はなを ここに かざれるよ。';
    const tiles=w.plots.map((f,i)=>btn('slot:'+i,f<0?'＋':A.flower(f),'',
      pressed(selection?.from===i)+' aria-label="'+(Math.floor(i/4)+1)+'だんめ '+(i%4+1)+'ばん '+(f<0?'あきち':W.flowers[f])+'"')).join('');
    const seeds=W.flowers.slice(0,4).map((f,i)=>btn('seed:'+i,A.flower(i)+f,'',pressed(i===w.seed))).join('');
    const stock=W.flowers.map((f,i)=>W.loose(w,i)>0?btn('stock:'+i,A.flower(i)+f+' × '+W.loose(w,i),'',pressed(i===selection?.stock)):'').join('');
    return `<h2>${c.pending?'つぎに そだてる はな':'そだてたい はなを えらぼう'}</h2>
      <div class="rw-seeds">${seeds}</div>
      ${c.pending?'<p>つぎの たねは タイルの あとに そだつよ。</p>':supplies(c)}
      <p class="rw-note" role="status">${instruction}</p>
      <div class="rw-soil">${tiles}</div>
      <div class="rw-bar">${selection?btn('cancel','やめる'):''}${selection?.from!=null?btn('store','しまう'):''}</div>
      ${stock?'<h2>てもちの はな</h2><div class="rw-seeds">'+stock+'</div>':''}
      <p class="rw-note">${W.rainbowPair(w)?'にじの はなの よかん！ つぎに さくときは もう 1りん！':'ひまわりと チューリップを たてか よこに ならべると、はなが さくとき にじの はなも さくよ。'}</p>
      ${btn('start',nextLabel()+' →','rw-main')}`;
  }
  function book(w,c) {
    const n=W.progress(c),type=w.harvests%5;
    const label=c.pending?(w.book[w.lastPet]?.visits>1?'いろが かわったよ！':'あたらしい なかま！'):W.eggs[type]+' たまご';
    return `<div class="rw-nest">${c.pending?pet(w,w.lastPet):A.egg(type,n)}
      <div><h2>${label}</h2>${c.pending?btn('friend:'+w.lastPet,esc(petName(w,w.lastPet))+'に あう','rw-main'):'あと '+(3-n)+'きょうかで うまれるよ！<br>5もんずつ、べつの きょうかで あたためよう。'}</div></div>
      ${supplies(c)}${btn('start',nextLabel()+' →','rw-main')}
      <h2>いきものずかん ・ ${w.book.filter(Boolean).length} / ${w.book.length}</h2>
      <p class="rw-note">${w.book.every(Boolean)?'★ みんな そろったね！ ずかん はかせだ！<br>':''}${w.harvests?'すきな こを おして、にわに よんでね。':'まずは しろい たまごを あたためよう。'}</p>
      <div class="rw-book">${w.book.map((entry,i)=>entry?btn('friend:'+i,pet(w,i)+esc(petName(w,i))+(i===w.companion?'<small>いっしょ</small>':'')):'<div>'+A.egg(i%5)+'<span>'+W.eggs[i%5]+' たまご</span></div>').join('')}</div>
      <p>おなじ こが また うまれると いろが かわるよ。</p>`;
  }
  function friend(w) {
    const i=activePet,b=w.book[i];
    return `<div class="rw-friend">${pet(w,i)}</div>
      ${tag(W.eggs[i%5]+' たまご ・ '+b.visits+'かいめ')}
      <h2>${W.animals[i][0]}</h2><p>${W.animals[i][1]}</p>
      <label>なまえ <input id="rw-name" maxlength="12" placeholder="${W.animals[i][0]}" value="${esc(b.name)}" autocomplete="off"></label>
      <div class="rw-bar">${btn('name','なまえを ほぞん','rw-main')}${w.companion===i?'<span>いま にわに いるよ</span>':btn('companion','ほぞんして にわに よぶ')}</div>
      <p class="rw-note" role="status"></p>`;
  }
  function eventScreen(w) {
    const {id,date,picks,tip}=encounter;
    const [,prompt,end,stamp]=W.events[id];
    const finished=w.day===date;
    let task='';
    if(!finished){
      const options=[
        ['🍃','🍃','🍃'], ['⭐','⭐','⭐'], ['⛏️','⛏️','⛏️'],
        ['にこにこ ☺','だいすき ♡'], ['🐥','🐇','🐟'], ['🏮','🏮','🏮']
      ][id];
      const open=['💧','✨','🕳️','','','💡'][id];
      if(id===3)task='<p class="rw-note">'+esc(person().name)+'へ。いっしょに あそぶと こころに はなが さくよ。おへんじ まってるね。にわっちより</p>';
      if(id===4)task='<p>🐾　🐾　🐾<br>みみが ながくて ぴょんぴょん はねるよ。</p>';
      task+='<div class="rw-find rw-e'+id+'">'+options.map((icon,i)=>btn('find:'+i,picks.includes(i)?open:icon,'',
        (picks.includes(i)?'disabled ':'')+'aria-label="'+(i+1)+'ばんめ '+icon+'"')).join('')+'</div>';
    }
    return `<h2>${eventTitle(id,encounter.time)}</h2>
      <div class="rw-event ${id===1||id===5?'dark':''}">
      ${finished?'<div class="rw-prize">'+stamp+'</div>':''}
      <p role="status">${finished?end:prompt}</p>${task}
      ${!finished&&tip?'<p role="status">'+tip+'</p>':''}</div>
      ${finished?btn('home','にわへ →','rw-main'):''}
      <h2>おもいでスタンプ</h2>
      <div class="rw-stamps">${W.events.map((row,i)=>'<span aria-label="'+(w.stamps[i]?row[0]:'これから')+'">'+(w.stamps[i]?row[3]:'？')+'</span>').join('')}</div>
      <p>ひにちが かわると べつの おたのしみが あるよ。</p>`;
  }
  function find(w,i) {
    const {id,date,picks,target}=encounter;
    if(date!==todayKey()){openEvent();return;}
    if(w.day===date||picks.includes(i))return;
    encounter.tip='';
    if(id===4 && i!==1){encounter.tip='ながい みみを さがしてね。';return;}
    picks.push(i);
    if((id===0||id===2)&&i!==target){encounter.tip=id===0?'こっちから こえが するよ！':'ほかの ばしょも ほろう！';return;}
    if((id===1||id===5)&&picks.length<3){encounter.tip='あと '+(3-picks.length)+'つ！';return;}
    w.stamps[id]=true;w.day=date;
    speak(W.events[id][2]);
  }
  function openEvent(){
    const time=new Date();
    encounter={id:W.eventFor(time),date:todayKey(),picks:[],target:rand(0,2),time};
  }
  function draw(fresh=false) {
    const w=getWorld(),c=learningCycle();
    const pages={
      map:['にじの ぼうけん',map],plot:['じぶんの はなばたけ',plots],
      book:['たまごと ずかん',book],friend:['いきものに あう',friend],
      event:['きょうの おたのしみ',eventScreen],town:['おしごとひろば',P.menu],
      game:['',P.render],teacher:['',P.render]
    };
    const [title,render]=pages[screen];
    const back=screen==='friend'?'book':screen==='game'?'town':'home';
    const name=back==='home'?'にわ':back==='book'?'ずかん':'ひろば';
    const last=document.activeElement?.dataset;
    app.innerHTML=`<section class="rw rw-page">
      <div class="rw-top">${btn(back,'← '+name)}<h1 tabindex="-1">${title||P.title()}</h1>${back==='home'?'':btn('home','にわ')}</div>
      ${render(w,c)}
    </section>`;
    if(fresh){
      app.querySelector('.rw-top h1')?.focus({preventScroll:true});
      app.querySelector('.rw-page')?.scrollIntoView?.({block:'start'});
    }else if(last){
      const target=Array.from(app.querySelectorAll('button')).find(b=>
        (last.rw && last.rw===b.dataset.rw)||(last.play && last.play===b.dataset.play));
      target?.focus({preventScroll:true});
    }
  }
  function pat(){
    const lines=['なでなで、だいすき！','えへへ、おはなを あたまに のせちゃった。','つぎは きみが せんせいに なってね。','くすぐったいよー！'];
    const line=person().name+'、'+lines[patCount++%lines.length];
    app.querySelector('.rw-bubble').textContent=line;
    const el=app.querySelector('.rw-hero');
    el.classList.remove('sleepy','returning');
    el.classList.toggle('rw-prank',patCount%4===2);
    if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      el.querySelector('.fg-fur')?.animate?.([
        {transform:'rotateY(0)'},
        {transform:'translateY(-12%) rotateY(165deg)',offset:.36},
        {transform:'translateY(-4%) rotateY(195deg)',offset:.71},
        {transform:'rotateY(360deg)'}
      ],{duration:790,easing:'ease-in-out'});
    }
    speak(line);
  }
  function startSet(c){
    if(c.pending){openTileReward();return;}
    practiceFlow().next=nextKind();
    save();
    view='home';
    startGuidedPractice();
  }
  app.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-rw],[data-play]');
    if(!el||el.disabled||!app.contains(el)||owner!==person()||!['home','rainbow','result'].includes(view))return;
    const w=getWorld(),c=learningCycle();
    const [key,arg]=el.dataset.play!=null?['play',el.dataset.play]:el.dataset.rw.split(':');
    const i=Number(arg);
    if(el.getAttribute('aria-pressed')==='true' && ['teacher','level'].includes(key))return;
    let fresh=false;
    if(key==='home'){home();return;}
    if(key==='pat'){pat();return;}
    if(key==='closet'){avatarRoom();return;}
    if(key==='stroll'){ForestWalk.open();return;}
    if(key==='start'||key==='adventure'){startSet(c);return;}
    if(key==='narrate'){
      speak('きえた にじを とりもどそう。'+W.chapters.map(([name,prompt,end,s])=>name+'。'+(c.done.includes(W.subjects[s])?end:prompt)).join('。'));return;
    }
    if(['map','plot','book','friend','event','town','teacher','game'].includes(key)){
      if(key==='friend'&&!w.book[i])return;
      if('speechSynthesis' in window)speechSynthesis.cancel();
      leaveQuizScreen();session=null;englishSession=null;practiceContinuation=null;
      fresh=screen!==key;
      screen=key;view='rainbow';selection=null;
      if(key==='game')P.start(i,-1,w);
      if(key==='teacher')P.start(-1,i,w,fresh?0:P.level());
      if(key==='friend')activePet=i;
      if(key==='event')openEvent();
    }else if(screen==='teacher'||screen==='game'){
      P.act(key,key==='play'?arg:i,w);
      if(key==='hear')return;
    }else if(screen==='plot'){
      if(key==='seed')w.seed=i;
      if(key==='stock')selection={stock:i};
      if(key==='cancel')selection=null;
      if(key==='store'&&selection?.from!=null){W.place(w,-1,selection.from);selection=null;}
      if(key==='slot'){
        if(selection?.from!=null){W.move(w,selection.from,i);selection=null;}
        else if(selection?.stock!=null){W.place(w,selection.stock,i);selection=null;}
        else if(w.plots[i]>=0)selection={from:i};
        else {app.querySelector('.rw-note').textContent='さきに はなを えらんでね。';return;}
      }
    }else if(screen==='friend'){
      if(key==='name'||key==='companion'){
        w.book[activePet].name=W.name(app.querySelector('#rw-name').value);
        if(key==='companion'){w.companion=activePet;home();return;}
        app.querySelector('#rw-name').value=w.book[activePet].name;
        app.querySelector('.rw-note').textContent=petName(w,activePet)+'、よろしくね！';
        save();return;
      }
    }else if(key==='find')find(w,i);
    save();draw(fresh);
    const feedback=app.querySelector('.rw-message:not(:empty)');
    if(feedback && feedback.getBoundingClientRect().bottom>window.innerHeight){
      feedback.scrollIntoView({block:'nearest'});
    }
  });
  // The host still decides when a set is complete and when a tile unlocks.
  const complete=completePracticeSubject;
  completePracticeSubject=function(kind){
    const c=learningCycle();
    repeatSubject=c.done.includes(kind);
    complete(kind);
    const w=person().rainbow=W.read(getWorld());
    if(W.hatch(w,c))save();
  };
  const continuation=renderSubjectContinuation;
  renderSubjectContinuation=function(){
    continuation();
    const w=getWorld(),c=learningCycle();
    if(!w||!practiceContinuation)return;
    const index=W.subjects.indexOf(practiceContinuation.subject);
    const progress=W.progress(c);
    let result;
    if(c.pending){
      const id=w.lastPet;
      const repeated=w.book[id].visits>1;
      result=`<div class="rw-hatch">${A.rainbow}${pet(w,id)}${A.flower(w.lastFlower)}</div>
        <h2>にじが もどった！</h2>
        <b>${esc(petName(w,id))}が ${repeated?'いろを かえて もどったよ！':'うまれたよ！'}</b>
        <p>${W.flowers[w.lastFlower]}${w.bonus?'と にじの はな':''}が さいたよ。</p>
        ${btn('friend:'+id,repeated?'あいに いく':'なまえを つける')}`;
    }else{
      const message=repeatSubject?'もう いちど できたね！ べつの きょうかに すすもう。':W.supplies[index]+'を みつけた！';
      result=`<div class="rw-nest">${A.egg(w.harvests%5,progress)}
        <div><b>${message}</b><br>あと ${3-progress}きょうかで うまれるよ。</div></div>`;
    }
    app.querySelector('.result-panel')?.insertAdjacentHTML('afterbegin','<section class="rw rw-result">'+result+'</section>');
    app.querySelector('.result-panel')?.scrollIntoView?.({block:'start'});
  };
  const cheered=new WeakMap();
  function celebrateReturn(w,s,english){
    if(cheered.get(s)===s.n)return;
    cheered.set(s,s.n);
    const key=english?['en',s.level,s.word?.[0]]:[subject,q.i,q.id||q.text,q.answer];
    const helped=s.wrong||s.help;
    const recovered=W.remember(w,JSON.stringify(key),helped);
    if(recovered||helped)save();
    if(recovered){
      const status=app.querySelector(english?'#englishFeedback':'#feedback');
      status?.insertAdjacentHTML('beforeend','<span class="rw-cheer rw-comeback">★ まえの もんだい、こんどは ヒントなしで できたね！</span>');
      app.querySelector('.answer-duo')?.classList.add('rw-delight');
    }
  }
  function strip(english,answered=false){
    const w=getWorld(),s=english?englishSession:session;
    if(!w||!s||view!=='quiz'||s.rewarded||s.n>=5)return;
    if(answered && s.done)celebrateReturn(w,s,english);
    if(!w.story)return;
    const kind=english?'en':subject;
    const id=W.chapter(kind,s.n);
    if(id<0)return;
    const [name,task,end,,offset,len]=W.chapters[id];
    const n=s.n-offset+(answered?1:0);
    const step=[
      ['','うさぎを 1ぴき みつけた！','2ひきめ！ あと 1ぴき。'],
      ['','あと はんぶんで わたれるよ！'],
      ['','「り」が みえたよ！','「りゅ」つづきは なにかな？','「りゅう」だ！','「りゅうの」… あと ひとつ！'],
      ['','りゅうが こっちを みたよ。','もう すこしで うたいそう！'],
      ['','にじが みえてきた！']
    ];
    const prompt=n===len?end:answered?step[id][n]:task;
    const html=A.chapter(id,n)+'<span><b>'+name+' ・ '+n+'/'+len+'</b>'+prompt+'</span>';
    if(answered){
      const panel=app.querySelector('.rw-strip');
      if(panel)panel.innerHTML=html;
      if((s.wrong||s.help)&&!app.querySelector('.rw-cheer')){
        const status=app.querySelector(english?'#englishFeedback':'#feedback');
        status?.insertAdjacentHTML('beforeend','<span class="rw-cheer"> もういちど できたね！</span>');
      }
    }else{
      app.querySelector('.quiztop')?.insertAdjacentHTML('afterend','<div class="rw-strip">'+html+'</div>');
    }
  }
  const next=nextQuestion,enNext=englishNext,schedule=scheduleAutoNext;
  nextQuestion=function(){next();strip(false);};
  englishNext=function(){enNext();strip(true);};
  scheduleAutoNext=function(english){schedule(english);strip(english,true);};
  const parentView=parents;
  parents=function(){
    parentView();
    const w=W.read(getWorld());
    app.insertAdjacentHTML('afterbegin',`<section class="panel"><h2>にじの冒険</h2>
      <label><input type="checkbox" id="rainbowStory" ${w.story?'checked':''}> 問題の上に冒険の絵を表示する</label>
      <p>各教科5問でひと区切りです。3教科で花が咲き、たまごがかえります。途中の教科は最初から再開します。「せんせい」と「おしごと」は、成績やコインに影響しない自由な練習です。休んでも花や仲間は減りません。</p></section>`);
    document.querySelector('#rainbowStory').onchange=e=>{person().rainbow={...W.read(getWorld()),story:e.target.checked};save();};
  };
  document.querySelector('#parent').onclick=parents;
  if(view==='home')home();
})();
