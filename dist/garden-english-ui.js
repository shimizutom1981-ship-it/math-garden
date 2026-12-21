(function(root){
  'use strict';
  const E=root.GardenEnglish,V=root.GardenVoice;
  const all=Object.values(E.games);
  const lessons=t=>all.filter(g=>g.type===t);
  const num=id=>Number(id.slice(-1));
  const fruit=(value,label=true)=>{
    const n=Number(value.at(-1))||1,k=value.replace(/\d$/,'');
    const [emoji,jp]=E.foods[k];
    return '<span role="img" aria-label="'+jp+(n>1?' '+n+'こ':'')+'">'+emoji.repeat(n)+'</span>'+(label?'<small>'+jp+(n>1?' '+n+'こ':'')+'</small>':'');
  };
  root.GardenEnglishUI=function(ctx){
    const {state:s,button:B,render,live,box,commit,tip}=ctx;
    let topic='',heard=false,showRecorder=false,recordState='',playedSelf=false,playedModel=false,invalid=false;
    const player=V.player(live,notify);
    const r=()=>s.runs[s.latest],card=()=>E.card(r()),game=()=>E.games[s.latest];
    function menu(){
      clean();topic='';
      const cards=Object.entries(E.sets).map(([k,[title,desc,emoji]])=>{
        const n=lessons(k).filter(g=>s.finished.includes(g.id)).length;
        return B('topic',`<i>${emoji}</i><b>${title}</b><small>${desc}</small><span>${n} / 6</span>`,'en-topic',k);
      }).join('');
      const resume=s.latest?B('begin','つづき　'+esc(game().title)+' →','main',s.latest):'';
      render('えいごの 広場',tip(2,V.enabled()?'きいて、えらんで、はなしてみよう！':'もじで あそべるよ。おとは はぐるまから。')+
        `<div class="en-resume">${resume}</div><div class="lab-grid en-topics">${cards}</div>`);
    }
    function select(k){
      clean();topic=k;
      if(V.enabled())V.load(k).catch(()=>{});
      const [title,,emoji]=E.sets[k];
      const note={
        walk:'そらっちを うごかそう。いきたい マスを おしてね。',
        shop:'にわっちの おつかいだよ。かずにも きを つけよう。',
        cook:'キッチンで つかうものを じゅんに えらぼう。',
        chat:'にわっちに なんて こたえる？ すきな へんじを えらぼう。',
        spell:'きこえた ことばを かこう。おとが でない ときは にほんごを みてね。',
        read:'みじかい えいごを よんで、こたえよう。'
      }[k];
      const list=lessons(k).map(g=>B('begin',`<i>${num(g.id)}</i><b>${esc(g.title)}</b><small>${
        s.runs[g.id]?'つづき '+(s.runs[g.id].at+1)+' / '+g.cards.length:s.finished.includes(g.id)?'✓ できたよ':g.cards.length+'つ'}</small>`,'en-set',g.id)).join('');
      render(emoji+' '+title,tip(k==='chat'?0:2,note)+'<div class="en-list">'+list+'</div>','places');
    }
    function clean(){
      player.erase();heard=showRecorder=playedSelf=playedModel=invalid=showSpelling=false;recordState='';
    }
    function start(){
      stopMusic();menu();
    }
    function begin(id){
      clean();const w=E.begin(s,id);if(!w)return;
      topic=game().type;
      beginCard();
    }
    function beginCard(){
      const w=r();
      if(!V.enabled()&&topic!=='read')w.shown=true;
      commit();draw();
      if(w.pick===-1&&V.enabled()&&topic!=='read'&&!w.shown)listen();
    }
    function listen(slow=false){
      if(!V.enabled())return;
      if(topic==='read'&&!r().tried){r().help=true;commit()}
      player.play(topic,card().en,slow,'heard');
    }
    function allowed(){
      return ['read','chat'].includes(topic)||heard||r().shown;
    }
    function line(text){return `<span class="en-line" lang="en">${esc(text)}</span>`}
    const active=()=>live()&&!!box().querySelector('.en-card');
    function notify(event){
      if(!active())return;
      const status=box().querySelector('.en-status');
      const msg={playing:'♪ きいてね',heard:'もういちど きいても いいよ。',model:'おてほんを きいたよ。',own:'じぶんの こえを きいたよ。',
        reply:'',error:'おとを だせなかったよ。もじでも できるよ。'}[event];
      if(status)status.textContent=msg||'';
      // A new answer is allowed from actual audio start, including a long sentence.
      if(event==='audible'||event==='heard'){
        heard=true;
        for(const e of box().querySelectorAll('[data-lab=choose],[data-lab=letter]')){
          e.disabled=r().pick!==-1||e.dataset.lab==='choose'&&r().wrong.includes(Number(e.dataset.v));
        }
        updateSpell();
      }
      if(event==='error'&&r().pick===-1&&!r().shown&&!['read','chat'].includes(topic)){
        r().shown=true;commit();draw();
        box().querySelector('.en-status').textContent='おとを だせなかったので もじで すすめよう。';
      }
      if(event==='model'&&player.hasClip)playedModel=true;
      if(event==='own')playedSelf=true;
      if(['ready','recording','denied','request'].includes(event))recordState=event;
      if(['request','recording','ready','denied','model','own'].includes(event)&&showRecorder)paintRecorder();
    }
    function question(){
      const w=r(),c=card(),done=w.pick!==-1,show=done||w.shown||topic==='read';
      const help=topic==='read'?w.help&&w.shown:done||w.help;
      const listenBtn=V.enabled()?B('listen','▶ きく')+B('slow','ゆっくり'):'';
      const controls=done?'':listenBtn+
        (!show?B('words','もじで みる','soft'):(topic==='read'?!w.shown:!w.help)&&topic!=='spell'?B('help','いみを みる'):'');
      const text=topic==='spell'&&!done?w.shown?`<b>${c.jp}　えいごで かこう。</b>`:'':
        show?line(c.en)+(help?`<small>${esc(c.jp)}</small>`:''):'';
      const prompt=topic==='read'?c.question:done?'':topic==='chat'?'どちらの へんじに する？':
        topic==='walk'?'どの マスに すすむ？':topic==='cook'?'つぎに つかうのは？':topic==='shop'?'どれを かう？':'えいごの もじを ならべよう。';
      return `<div class="en-prompt">${text||tip(topic==='chat'?0:2,'えいごを きいてみよう！')}
        <div class="lab-row">${controls}</div><p class="en-status" role="status"></p>${prompt?'<b>'+esc(prompt)+'</b>':''}</div>`;
    }
    function walk(){
      const w=r(),c=card(),done=w.pick!==-1;
      const tile=['🌷','🌳','🏡','🌲','🌼','🪻','🐿️','🌱','💧'];
      const at=done?c.answer:c.from;
      const cells=tile.map((x,i)=>B('choose',`<span>${x}</span>`,'en-square'+(w.wrong.includes(i)?' en-no':''),i,
        `aria-label="${Math.floor(i/3)+1}だんめ、ひだりから ${i%3+1}ばんめ${at===i?' いま ここ':''}" `+(done||w.wrong.includes(i)||!allowed()?'disabled':''))).join('');
      const deltaX=(c.from%3-at%3)*100,deltaY=(Math.floor(c.from/3)-Math.floor(at/3))*100;
      return `<div class="en-map">${cells}<div class="en-walker${done?' en-hop':''}" style="left:${at%3*100/3}%;top:${Math.floor(at/3)*100/3}%;--fromX:${deltaX}%;--fromY:${deltaY}%">${ctx.actor(2)}</div></div>`;
    }

    function shopping(done){
      const w=r(),g=game();
      const items=g.cards.slice(0,w.at+Number(done)).map(c=>fruit(c.answer,false)).join('');
      return `<div class="en-basket"><i>${topic==='shop'?'🧺':'🥣'}</i>${items||'<small>まだ からっぽ</small>'}</div>`;
    }
    function options(){
      const w=r(),c=card(),done=w.pick!==-1;
      if(topic==='walk')return walk();
      if(topic==='spell')return spelling();
      const food=['shop','cook'].includes(topic);
      const buttons=E.choices(w).map((value,i)=>{
        const content=food?fruit(value):topic==='chat'?line(c.replies[i][0])+'<small>'+esc(c.replies[i][1])+'</small>':esc(value);
        const attrs=done||w.wrong.includes(i)||!allowed()?'disabled':'';
        return B('choose',content,'en-option'+(w.wrong.includes(i)?' en-no':w.pick===i?' en-good':''),i,attrs);
      }).join('');
      return (food?shopping(done):'')+'<div class="en-options '+(food?'en-food':'')+'">'+buttons+'</div>';
    }
    function spelling(){
      const w=r(),c=card();
      if(w.pick!==-1)return '';
      return `<div class="en-spell"><label>えいごで かいてね
        <input id="en-word" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
          maxlength="${c.answer.length}" aria-label="えいごの こたえ" placeholder="${'＿'.repeat(c.answer.length)}" ${allowed()?'':'disabled'}></label>
        <div class="en-keys">${E.tiles(w).map(k=>B('letter',k,'letter',k,allowed()?'':'disabled')).join('')}</div>
        <div class="lab-options">${B('erase','1じ けす')}${B('check','これで いい','main')}</div>
        ${B('help',showSpelling?'みほんを とじる':'みほんを みる','bare')}</div>`;
    }
    function updateSpell(){
      const el=box().querySelector('#en-word');if(!el)return;
      el.disabled=!allowed();el.value=r().draft;
      box().querySelector('[data-lab=erase]').disabled=!r().draft;
      box().querySelector('[data-lab=check]').disabled=!allowed()||r().draft.length!==card().answer.length;
    }
    function paintRecorder(){
      if(!active())return;
      const area=box().querySelector('.en-recorder');if(!area)return;
      if(!showRecorder){
        area.innerHTML=V.enabled()&&V.available()?B('open-mic','マイクで くらべる','bare'):'';
        return;
      }
      const msg=({request:'マイクを つかって いいか たしかめているよ。',recording:'● ろくおんちゅう　8びょうで とまるよ。',
        denied:'マイクが つかえなかったよ。こえに だすだけでも いいよ。',ready:'おてほんと じぶんの こえを きいてみよう。'})[recordState]||
        'おうちの ひとと いっしょに。じぶんの こえを 8びょうまで とれるよ。';
      const buttons=player.busy?(recordState==='recording'?B('stop-rec','■ とめる','main'):''):
        (player.hasClip?B('own','▷ じぶん')+B('model','▶ おてほん'):'')+
        B('record',player.hasClip?'とりなおす':'● ろくおん','main')+
        (playedSelf&&playedModel?B('compared',r().compared?'✓ ききくらべた':'ききくらべた！','soft','',r().compared?'disabled':''):'');
      area.innerHTML=`<aside class="en-compare"><p role="status">${msg}</p><div class="lab-row">${buttons}</div>
        <small>こえは おくらないよ。とじたり、つぎへ いったりすると きえるよ。</small>
        ${B('close-mic',player.hasClip?'こえを けして とじる':'とじる','bare')}</aside>`;
    }

    let showSpelling=false;
    function practice(){
      const w=r(),c=card(),text=E.feedback(w);
      const spoken=topic==='chat'?tip(0,line(c.replies[w.pick][2])+(V.enabled()?B('reply','▶ きく','bare'):'')):'';
      return `<div class="en-say">${spoken}<b>じぶんでも いってみよう</b>${line(text)}
        <div class="lab-row">${V.enabled()?B('model','▶ おてほん'):''}${B('said',w.said?'✓ いってみた':'こえに だした','soft','',w.said?'disabled':'')}</div>
        <div class="en-recorder"></div></div>`;
    }
    function draw(){
      const w=r(),g=game(),c=card(),done=w.pick!==-1;
      const top=`<div class="en-top"><span>${E.sets[topic][0]}</span><b>${w.at+1} / ${g.cards.length}</b></div>`;
      const help=showSpelling&&topic==='spell'&&!done?line(c.answer):'';
      const hint=topic==='spell'&&invalid&&!done?'おしい！ '+(Array.from(c.answer).findIndex((k,i)=>k!==w.draft[i])+1)+'もじめから たしかめよう。':
        !done&&w.wrong.length?'もういちど たしかめよう。'+(w.wrong.length>=2?c.jp:''):'';
      const progress=done?`<div class="en-continue">${B('next',w.at+1<g.cards.length?'つぎへ →':'できあがり！ →','main')}</div>`:'';
      render(g.title,`${top}<div class="en-card">${question()}${options()}${help}
        ${hint?`<div class="en-hint">${tip(2,esc(hint))}</div>`:''}${progress}${done?practice():''}</div>`,'select','← えらぶ','en-room');
      updateSpell();paintRecorder();
    }
    function done(g){
      const index=lessons(topic).indexOf(g),next=lessons(topic)[index+1];
      const prize=topic==='shop'?g.cards.map(c=>fruit(c.answer,false)).join(' '):g.art||E.sets[topic][2];
      const msg=({cook:'できあがり！',walk:'ゴール！',chat:'おはなし できたね！',spell:'ことばが ならんだね！',shop:'おつかい できたね！',read:'さいごまで よめたね！'})[topic];
      render(g.title,`<article class="lab-panel"><div class="en-prize">${prize}</div>${tip(2,msg)}
        <div class="en-list">${next?B('begin',next.title+' →','main',next.id):''}${B('places','えいごの 広場へ')}${B('hub','アトリエへ')}</div></article>`,'select');
    }

    function answer(n){
      const retry=r().tried,success=E.answer(s,n,heard);
      if(success===undefined)return;
      player.silence();invalid=!success;
      if(topic==='read'&&r().wrong.length>=2)r().help=true;
      commit();draw();
      if(success&&topic==='chat')player.play(topic,E.feedback(r()),false,'model');
      else GardenSpeech.reaction(!success?'retry':retry?'recovered':'right',topic==='read'?4:2);
    }
    function input(v){
      E.input(r(),v);invalid=false;box().querySelector('.en-hint')?.remove();
      commit();updateSpell();
    }
    function closeMic(){
      player.erase();playedSelf=playedModel=showRecorder=false;recordState='';
      paintRecorder();
    }
    function click(a,v){
      if(a==='places')return menu();
      if(a==='topic')return select(v);
      if(a==='select')return select(topic);
      if(a==='begin')return begin(v);
      if(!r()||!active())return;
      const w=r();
      if(a==='listen'||a==='slow')return listen(a==='slow');
      if(a==='words'||a==='help'){
        player.silence();w.shown=true;
        if(a==='help'){w.help=true;if(topic==='spell')showSpelling=!showSpelling}
        commit();return draw();
      }
      if(a==='letter'||a==='erase')return input(a==='erase'?w.draft.slice(0,-1):w.draft+v);
      if(a==='check'||a==='choose')return answer(a==='check'?0:Number(v));
      if(w.pick<0)return;
      if(a==='next'){
        const g=game();clean();
        if(E.next(s)){commit(true,'en.'+g.id);done(g);return GardenSpeech.reaction('finish',3)}
        return beginCard();
      }
      if(a==='reply')return player.play(topic,card().replies[w.pick][2],false,'reply');
      if(a==='model')return player.play(topic,E.feedback(w),false,'model');
      if(a==='open-mic'){GardenSpeech.stop();player.silence();showRecorder=true;paintRecorder();box().querySelector('.en-compare')?.scrollIntoView({block:'nearest'});return}
      if(a==='close-mic')return closeMic();
      if(a==='record'){
        stopMusic();playedSelf=playedModel=false;
        return player.record();
      }
      if(a==='stop-rec')return player.stopRecording();
      if(a==='own')return player.play(topic,'',false,'own');
      if(a==='said'||a==='compared'&&playedSelf&&playedModel){
        E.mark(s,a==='compared');commit();
        const btn=box().querySelector('[data-lab=said]');
        btn.disabled=true;btn.textContent='✓ いってみた';
        paintRecorder();
      }
    }
    return {start,click,input(el){if(el.id==='en-word')input(el.value)},
      pause(){if(active())closeMic();else clean()},
      stop(){clean();startMusic()},
      refresh(){
        if(!live())return;
        if(!V.enabled())closeMic();
        if(active()){
          if(!V.enabled()&&topic!=='read'){r().shown=true;commit()}
          draw();
        }else if(!topic)menu();
      }};
  };
})(globalThis);
