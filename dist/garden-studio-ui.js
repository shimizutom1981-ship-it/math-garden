(function(root){
  'use strict';
  const S=root.GardenStudio;
  const iconShapes={
    write:`<rect x="15" y="10" width="49" height="57" rx="6" fill="#f7bf74"/>
      <rect x="11" y="7" width="49" height="56" rx="5" fill="#fffef4"/>
      <path d="M19 22h31m-31 9h23m-23 10h13" stroke="#92b6ba" stroke-width="3"/>
      <g transform="rotate(32 52 39)"><rect x="44" y="12" width="15" height="43" rx="3" fill="#ffc050"/>
      <path d="M44 22h15v-7q0-6-7-6t-8 6Z" fill="#fa867c"/><path d="M44 54h15l-7 13Z" fill="#ffe2b5"/>
      <path d="M48 61h8l-4 6Z" fill="#375947"/><path d="M49 27v22" stroke="#fff1a6" stroke-width="3"/></g>`,
    math:`<g transform="rotate(-9 38 39)"><rect x="14" y="8" width="48" height="60" rx="9" fill="#6eb5ae"/>
      <rect x="20" y="14" width="36" height="16" rx="4" fill="#fffbe4"/>
      <path d="M26 19h6l-5 7m14-7h6v3h-6v4h6"/><rect x="43" y="36" width="11" height="23" rx="4" fill="#ffd177"/>
      <path d="M46 45h5m-5 5h5"/>${[40,54].map(y=>[25,36].map(x=>`<circle cx="${x}" cy="${y}" r="4" fill="#fffbe8"/>`).join('')).join('')}</g>`,
    story:`<path d="M6 25q17-7 32 2 12-8 32-2v36Q52 57 38 65 24 57 6 61Z" fill="#f38d6f"/>
      <path d="M9 18q17-6 29 3 13-9 29-3v36q-16-4-29 6-13-10-29-6Z" fill="#ffffe9"/>
      <path d="M38 21v39M16 43l13 2m18-13 13-3M47 40l13-3m-13 11 13-3" stroke="#89ac99"/>
      <path d="M23 37q-10-4-8-11 9 0 8 11 0-12 9-13 1 9-9 13" fill="#84be74"/>
      <path d="M49 15v14l4-4 4 3V14" fill="#ffc052"/>`,
    english:`<path d="M36 25q-6 4-6 15v6q0 12 11 12h6l10 9v-9h4q9 0 10-12V36q0-10-12-11Z" fill="#ffd077"/>
      <path d="M6 24q0-13 13-13h20q13 0 13 13v10q0 11-14 11H28L16 55V45Q6 44 6 34Z" fill="#94d3df"/>
      <path d="M18 35V21m12 0v14M18 28h12m9 0v7m0-14v1" stroke-width="4"/>
      <path d="M44 51q7 5 15-2"/>`,
    science:`<path d="M24 9h27v7H46v16l19 25q4 9-8 9H18q-12 0-7-9l18-25V16h-5Z" fill="#f3ffff"/>
      <path d="M22 42q12 6 30 0l13 15q4 9-8 9H18q-12 0-7-9Z" fill="#69c7b7"/>
      <path d="M30 16h16M33 37h9" stroke="#98afac"/>
      <circle cx="30" cy="55" r="4" fill="#fff9e2"/><circle cx="45" cy="50" r="2.5" fill="#fff9e2"/>
      <path d="M58 32q-4-15 12-17-1 14-12 17Z" fill="#98c966"/><circle cx="14" cy="26" r="5" fill="#ffe498"/>`,
    town:`<path d="M8 41h55v24H8Z" fill="#e1b377"/><path d="M5 40h21l-8-10H13Z" fill="#5eaaa5"/>
      <rect x="24" y="24" width="39" height="41" rx="3" fill="#fff2cc"/><path d="M17 28 44 7l26 21Z" fill="#fa9172"/>
      <path d="M38 65V54a6 6 0 0 1 12 0v11Z" fill="#72b4aa"/>
      <circle cx="44" cy="36" r="7" fill="#fff"/><path d="M44 32v4l4 1M13 53h5"/>
      <path d="M64 62v7"/><path d="M55 54q2-15 9-17 7 1 9 17 0 8-9 8t-9-8" fill="#95ca72"/>`
  };
  function icon(k){
    return `<svg viewBox="0 0 78 78" aria-hidden="true"><ellipse cx="39" cy="68" rx="31" ry="5" fill="#6f5529" opacity=".13"/>
      <g fill="none" stroke="#375949" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${iconShapes[k]}</g></svg>`;
  }
  function button(action,label,style='soft',v='',attrs=''){
    return '<button type="button" data-lab="'+action+'" data-v="'+esc(v)+'" class="lab-'+style+'" '+attrs+'>'+label+'</button>';
  }
  function actor(i){
    const f=FRIENDS[i];
    return '<div class="lab-pet">'+(f.id==='main'?petArt(f,false):ForestArt.pet(f,1,{},{},false))+'</div>';
  }
  const tip=(i,text)=>'<div class="lab-tip">'+actor(i)+'<p role="status">'+text+'</p></div>';
  const launch=(k,label,v='',kind='lab-open')=>'<button type="button" class="'+kind+'" data-month="studio" data-place="'+k+'" data-v="'+esc(v)+'">'+label+'</button>';
  const invite=()=>launch('hub',icon('write')+'<span>にわの アトリエ</span><strong>›</strong>','','lab-invite');
  root.GardenStudioArt={actor,tip,icon,button,invite,launch};

  root.GardenStudioUI=function({openPage,voiceOn,quiet,inView,returnLesson}){
    let active=null,box=null,child=null,lesson=null;
    const live=()=>!!box?.isConnected&&person()===child&&inView(box);
    // Only authored lesson lines are passed here, never the child's text.
    const say=text=>button('read-fixed','🔊 よんで','say',text,voiceOn()?'':'hidden');
    function stop(){
      active?.controller?.stop?.();
      active=null;box=null;child=null;lesson=null;
    }
    function page(name,html,back='hub',label='← もどる',cls=''){
      openPage(`<div class="lab ${cls}"><div class="lab-head">${button(back,label)}<h1 tabindex="-1">${name}</h1></div>${html}</div>`);
      box=app.querySelector('.lab');
    }
    function hub(){
      stop();child=person();
      if(!S.valid(child.studio)){
        page('アトリエ','<p>きろくが ひらけないよ。おうちの ひとと たしかめよう。</p>','home','← にわへ');
        return;
      }
      const tiles=S.tiles(child),done=tiles.filter(t=>t.score);
      const shelf=tiles.map(t=>button('enter',icon(t.id)+'<span><b>'+t.title+'</b><small>'+t.caption+'</small></span>'+
        (t.score?'<em aria-label="たいけんしたよ">✓</em>':''),'tile lab-'+t.id,t.id)).join('');
      const badge=done.length?'<div class="lab-stamps"><b>あつめた はんこ</b>'+done.map(t=>icon(t.id)).join('')+'</div>':'';
      page('にわの アトリエ',`<div class="lab-welcome">${actor(0)}<b>${done.length===tiles.length?'ぜんぶの はんこが そろったね！':'きょうは なにを しよう？'}</b></div>
        <div class="lab-shelf">${shelf}</div>${badge}`,'home','← にわへ','lab-hub');
    }
    function enter(id,v='',fromLesson=false){
      if(id==='hub')return hub();
      stop();child=person();
      const part=S.types.get(id);
      if(!part||!S.valid(child.studio))return hub();
      if(fromLesson)lesson=child.learningPath?.current||null;
      const state=child.studio?.[part.id]||part.blank();
      const token=active={};
      const same=()=>token===active&&person()===child;
      const ctx={id,v,state,actor,tip,icon,button,voiceOn,quiet,say,
        lesson,live:()=>same()&&live(),box:()=>same()?box:null,
        render:(...args)=>{if(same())page(...args)},
        commit(checkpoint=false,news=null){
          if(!same()||!part.valid(state))return false;
          child.studio??={version:1};
          child.studio[part.id]=state;
          if(news)root.GardenReading.remember(child.studio,todayKey(),news);
          const saved=save();
          if(saved&&checkpoint)root.GardenFiles.flush();
          return saved;
        }};
      token.controller=part.mount(ctx);
      token.controller.start();
    }
    app.addEventListener('click',e=>{
      const el=e.target.closest?.('[data-lab]');
      if(!el||el.disabled||!live()||!box.contains(el))return;
      const {lab:a,v}=el.dataset;
      if(a==='read-fixed'){
        if(voiceOn()&&!el.hidden)speak(v,{role:'explain'});
        return;
      }
      if(box.querySelector('.lab-say'))quiet();
      if(a==='home')return home();
      if(a==='hub')return hub();
      if(a==='lesson'){
        const back=lesson&&child.learningPath?.current===lesson;
        stop();if(back)return returnLesson();return home();
      }
      if(a==='enter')return enter(v);
      active?.controller?.click(a,v,el);
    });
    for(const type of ['change','input'])app.addEventListener(type,e=>{
      if(live()&&box.contains(e.target))active?.controller?.[type]?.(e.target,e);
    });
    const suspend=()=>{if(active){quiet();active.controller?.pause?.()}};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
    root.addEventListener?.('pagehide',suspend);
    return {stop,enter,live,refresh(){
      if(!live())return;
      for(const btn of box.querySelectorAll('.lab-say'))btn.hidden=!voiceOn();
      active?.controller?.refresh?.();
    }};
  };
})(globalThis);
