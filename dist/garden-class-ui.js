
/* Optional, pausable lessons. A detached classroom never reads out loud,
   advances a card or changes the state of a different child. */
(function(root){
  'use strict';
  root.GardenClassUI=function({openPage,button,title,quiet,voiceOn,isHere,leave}){
    const C=root.GardenClass,M=root.LearningPath,T=root.PathTopics;
    const btn=(a,s,cls='mb-soft',attrs='')=>button('gc-'+a,s,cls,attrs);
    const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let room=null;
    const live=()=>!!room&&isHere(room.box);
    const cancel=()=>{if(room)clearTimeout(room.timer)};
    function prompt(){
      const {course,at,hits,miss}=room,x=course.exercise;
      if(at<4)return course.frames[at];
      const done=hits===(x.steps||1);
      const step=x.work?.[hits];
      const tip=step?.tip||(x.parts?'つぎは「'+x.parts[hits]+'」だよ。':x.tip);
      return {caption:done?x.done:miss?tip:step?.prompt||x.prompt,art:x.draw?x.draw(hits):x.art,
        voice:!done&&!miss?x.voice:'',spoken:!done&&!miss?x.spoken:'',done,miss};
    }
    function read(){
      if(!live()||!voiceOn()||document.hidden)return;
      const line=prompt();
      const {id,at,miss,course}=room,trial=at===4&&!line.done;
      if(trial&&miss&&course.exercise.parts)return GardenSpeech.reaction('retry',Niwatchi.grade(id));
      Niwatchi.read(Niwatchi.classroom(id,line,trial),trial&&miss?'retry':null);
    }
    function stop(){
      if(!live())return;
      cancel();room.play=false;quiet();playState();
    }
    function playState(){
      const el=room.box.querySelector('[data-month=gc-play]');
      if(!el)return;
      room.box.classList.toggle('gc-paused',!room.play);
      el.textContent=room.play?'Ⅱ とめる':'▶ うごかす';
      el.setAttribute('aria-label',room.play?'じゅぎょうを とめる':'じゅぎょうを うごかす');
    }
    function schedule(){
      cancel();
      if(!room.play||room.at===4||document.hidden)return;
      const instance=room;
      // Four 5–9 second scenes. Leave time to hear longer captions.
      const ms=Math.min(9000,Math.max(5000,Array.from(prompt().caption).length*175));
      room.timer=setTimeout(()=>{
        if(!live()||room!==instance||!room.play||document.hidden)return;
        room.at++;draw();
      },ms);
    }
    function draw(announce=true){
      if(!live())return;
      cancel();quiet();
      const {course,actor,box,at,hits,miss,fromGarden}=room;
      const {art,caption,done}=prompt(),x=course.exercise;
      const trial=at===4,focus=box.contains(document.activeElement)?document.activeElement.dataset.month:'';
      const stage=box.querySelector('.gc-scene');
      const audio=voiceOn()?btn('read','きく','gc-audio','aria-label="もういちど きく"'):'';
      const label=trial?(done?'できたね！':'やってみよう'):(at+1)+' / 4';
      const action=trial?!done?x.work?
        '<div class="gc-choices gc-work">'+x.work[hits].choices.map((s,i)=>btn('work',esc(s),'mb-choice',
          'data-idx="'+i+'" '+(room.tried.includes(i)?'disabled':''))).join('')+'</div>':x.parts?
        '<div class="gc-letters">'+x.keys.map((s,i)=>btn('letter',esc(s),'mb-choice'+(miss&&s===x.parts[hits]?' gc-guide-key':''),
          'data-idx="'+i+'" '+(room.tried.includes(i)?'disabled':''))).join('')+'</div>':x.draw?
        '<div class="gc-do">'+btn('move',esc(x.action),'mb-main')+
          '<span aria-label="すすみぐあい">'+hits+' / '+x.steps+'</span></div>':
        '<div class="gc-choices">'+x.choices.map((v,i)=>btn('pick',esc(v),'mb-choice','data-idx="'+i+'" '+(room.tried.includes(i)?'disabled':''))).join('')+'</div>':
        '<div class="gc-done">'+btn('exit',fromGarden?'まなびの にわへ':room.fromQuestion?'もんだいに もどる':'おてほんに もどる','mb-main')+'</div>':'';
      const progress=[0,1,2,3].map(i=>`<i class="${i<=at?'lit':''}"></i>`).join('');
      stage.innerHTML=`<div class="gc-progress"><span>${label}</span>${progress}${audio}</div>
        <div class="gc-cast">${actor}<div class="gc-bubble ${done?'won':''}" role="status">${done?'✓ ':''}${esc(caption)}</div></div>
        <div class="gc-board mb-visual">${art}</div>${action}
        <div class="gc-bar">${trial?btn('again','↻ もういちど')+(!done?btn('exit','ここまで'):''):
          btn('prev','← まえ','mb-soft',at===0?'disabled':'')+btn('play','')+btn('next',at===3?'やってみる':'つぎ →','mb-main')}</div>`;
      if(!trial)playState();else box.classList.remove('gc-paused');
      if(focus){
        const next=stage.querySelector('[data-month="'+focus+'"]:enabled')||stage.querySelector('.gc-letters button:enabled, .gc-choices button:enabled, .gc-do button, .gc-done button');
        next?.focus({preventScroll:true});
      }
      if(announce&&(!x.draw||x.work||!trial||hits===0||done||miss))read();
      schedule();
    }
    function enter(id,fromGarden,fromQuestion=false){
      const course=C.build(id);if(!course)return;
      cancel();
      const {k}=M.byId[id],f=FRIENDS[C.teachers[k]];
      // Guest teachers can visit before the child unlocks them as companions.
      const pet=f.id==='main'?petArt(f,false):ForestArt.pet(f,1,{},{},false);
      const actor=`<div class="gc-actor"><div class="mb-teacher">${pet}</div><b>${f.name}</b></div>`;
      const x=course.exercise;
      const lists=x.work?x.work.map(s=>s.choices):[x.keys||x.choices||[]];
      for(const list of lists)for(let n=list.length-1;n>0;n--){
        const i=Math.floor(Math.random()*(n+1));[list[i],list[n]]=[list[n],list[i]];
      }
      openPage(`<article class="mb-lesson gc-room"><div class="gc-header">${btn('exit',fromGarden?'← にわへ':fromQuestion?'← もんだい':'← おてほん')}${title(esc(T[id].title))}</div>
        <div class="gc-scene"></div></article>`);
      room={id,course,at:0,hits:0,tried:[],actor,box:app.querySelector('.gc-room'),play:!reduced(),fromGarden,fromQuestion};
      draw();
    }
    function click(el){
      if(!live())return;
      const a=el.dataset.month.slice(3),x=room.course.exercise;
      if(a==='exit'){cancel();quiet();room=null;return leave()}
      if(a==='read'){if(room.play)stop();return read()}
      if(a==='again'){room.at=0;room.hits=0;room.play=!reduced();room.miss=false;room.tried=[]}
      else if(a==='play'){
        if(room.play)return stop();
        room.play=true;playState();read();schedule();return;
      }else if(a==='prev'&&room.at>0){room.at--;room.play=false}
      else if(a==='next'&&room.at<4)room.at++;
      else if(room.at===4&&a==='work'&&x.work&&room.hits<x.steps){
        const i=Number(el.dataset.idx),step=x.work[room.hits];
        if(!step.choices[i]||room.tried.includes(i))return;
        room.miss=step.choices[i]!==step.answer;
        if(room.miss)room.tried.push(i);
        else{room.hits++;room.tried=[]}
      }else if(room.at===4&&a==='letter'&&x.parts&&room.hits<x.steps){
        const i=Number(el.dataset.idx);
        if(!x.keys[i]||room.tried.includes(i))return;
        room.miss=x.keys[i]!==x.parts[room.hits];
        if(room.miss)room.tried.push(i);
        else{room.hits++;room.tried=[]}
      }else if(room.at===4&&a==='move'&&!x.parts&&!x.work&&x.draw&&room.hits<x.steps)room.hits++;
      else if(room.at===4&&a==='pick'&&x.choices&&!room.hits){
        const i=Number(el.dataset.idx);
        if(!x.choices[i]||room.tried.includes(i))return;
        room.miss=x.choices[i]!==x.answer;
        if(room.miss)room.tried.push(i);else room.hits++;
      }else return;
      draw();
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    return {enter,click,live,refresh(){if(live()){stop();draw(false)}}};
  };
})(globalThis);
