/* Child view: a single primary action, no need to configure a book or choose a subject. */
(() => {
  'use strict';
  if (typeof learningCycle!=='function'||typeof LearningPath==='undefined')return;
  const M=LearningPath,T=PathTopics,G=GardenTutor,A=RainbowArt;
  const ico={m:A.seed,j:A.book,e:A.sun,s:A.flower(0),g:A.shop};
  const D=FlowerTrail,L=FlowerRewards;
  const names={m:'算数',j:'国語',e:'英語',s:'理科',g:'社会'};
  const bands=['入門（就学前）','小1','小2','小3','小4','小5','小6'];
  const N=Niwatchi,S=GardenSpeech,quiet=S.stop;
  const voiceOn=()=>data.sound&&!data.noListening&&S.available();
  const button=(action,label,cls='mb-main',attrs='')=>'<button type="button" data-month="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
  const clock=()=>Date.now();
  const P=GardenPace,timer=P.timer(clock),studioArt=GardenStudioArt;
  let owner,spoken,reviewPart,currentRoot,renderNumber=0;
  const book=()=>person().learningPath;
  const validBook=()=>{const b=M.migrate(person());return M.valid(b)?b:null};
  const blossom=(visit)=>RainbowWorld.flowers[visit%4];
  const forOlder=b=>Math.max(b.levels.m,b.levels.j)>=3;
  // Only the visit number drives the next bud. There is no calendar expiry.
  function nextBud(visit){
    return '<span class="mb-bud bud-'+visit%4+'" aria-hidden="true"><i></i></span>';
  }
  function bouquet(n){
    return '<div class="mb-bouquet" role="img" aria-label="そだてた おはな '+n+'ほん">'+
      Array.from({length:n},(_,i)=>'<span>'+A.flower(i%4)+'</span>').join('')+'</div>';
  }
  function control(b){
    const p=M.progress(b),choice=pace.entry(b),f=game().bloom,today=f.days[L.jst()];
    const action=today?.finished?'おべんきょうを つづける':b.current||p.slot?'つづきから':'きょうの がくしゅう';
    const run=f.run?.visit===p.visit?f.run:null;
    const mult=L.nextMultiplier(f,p.visit);
    const left=FlowerSettings.lesson.coins*mult-(run?.coins||0);
    const path=D.bar(b)+(window.FlowerShop?.home()||'')+
      (today?.finished&&!run&&!b.pace?.run?pace.after(b,{end:true,extra:today.extra}):'');
    if(choice.auto&&(!today?.finished||b.pace?.run))return '<div class="mb-entry">'+button('pace-auto','<span>'+A.seed+'</span><strong>'+choice.label+'</strong><span>→</span>')+
      '<div class="mb-promise">'+choice.promise+'</div></div>'+choice.menu+path+
      button('start','いつもの レッスンへ','mb-soft');
    return '<div class="mb-entry">'+button('start','<span>'+A.book+'</span><strong>'+action+'</strong><span>→</span>')+
      '<div class="mb-promise">'+nextBud(p.visit)+'<span>'+blossom(p.visit)+'を さかせよう！</span><b>🪙 '+(run?.coins?'あと ':'＋')+left+'</b></div>'+
      (p.visit?'<div class="path-total">いままでに そだてた おはな　'+p.visit+'ほん</div>':'')+'</div>'+path+choice.menu;
  }
  // Keep the existing garden actions, keyboard controls and reward handlers intact.
  let homeDate,midnightTimer,finishDate;
  function watchDate(){
    homeDate=L.jst();
    clearTimeout(midnightTimer);
    midnightTimer=setTimeout(syncHomeDate,Date.parse(homeDate+'T00:00:00+09:00')+86400020-Date.now());
  }
  function syncHomeDate(){
    if(document.hidden||homeDate===L.jst())return;
    if(view==='home')return home();
    watchDate();
    if(view==='flower'){
      const rate=app.querySelector('.fd-rate');
      if(rate)rate.textContent=D.nextRate();
      return;
    }
    // Do not promise yesterday's bonus when the decision screen sits open
    // overnight. The receipt below still describes the completed visit.
    if(view==='month'&&finishDate&&owner===person()&&currentRoot?.isConnected){
      const line=currentRoot.querySelector('.ft-praise');
      if(line&&finishDate!==L.jst())line.innerHTML=D.message({finishedOn:finishDate});
      const label=currentRoot.querySelector('.ft-day');
      if(label)label.textContent=dayLabel(finishDate);
    }
  }
  document.addEventListener?.('visibilitychange',syncHomeDate);
  window.addEventListener?.('pageshow',syncHomeDate);
  const hostHome=home;
  home=function(){
    studio.stop();
    if(view==='month'&&person()===owner&&currentRoot?.isConnected&&currentRoot.querySelector('.mb-lesson:not(.pace-quiz) .mb-meta')){
      const b=book(),q=b?.current?.q;
      if(q&&b.current.phase==='ask'&&timer.read(q)>=5000){P.pause(b,todayKey());save()}
    }
    timer.start(null);currentRoot=null;
    const pending=game().bloom.pending;
    if(pending?.lesson){
      refresh();view='home';watchDate();
      return openDraw(pending.lesson);
    }
    hostHome();
    const scene=app.querySelector('.rw-home');
    if(!scene?.querySelector('.rw-land')?.after)return;
    const b=validBook()||M.create(M.defaults(person()));
    watchDate();
    const land=scene.querySelector('.rw-land');
    if(mainPetLevel()>=6)land.insertAdjacentHTML('beforeend',D.garden(mainPetLevel()));
    if(mainPetLevel()>=10)land.classList.add('ft-spring');
    const more=document.createElement('details');
    more.className='mb-more';
    more.innerHTML='<summary>'+(learningCycle().pending?'ごほうびの タイル ・ ':'')+'にわで あそぶ ・ いつもの れんしゅう</summary>';
    // Preserve DOM order and listeners, including the old 5-question sessions.
    while(land.nextElementSibling)more.append(land.nextElementSibling);
    while(scene.nextElementSibling)more.append(scene.nextElementSibling);
    land.insertAdjacentHTML('afterend',control(b)+growth.invite(b)+studioArt.invite());
    scene.after(more);
    scene.setAttribute('aria-label','きょうの がくしゅう');
    // Both shortcuts also exist in the garden menu. Only show a ready reward.
    land.querySelector('.rw-secret')?.remove();
    if(!learningCycle().pending){
      land.querySelector('.rw-egg')?.remove();
      const {visit}=M.progress(b);
      const anonymous=/^こども [12]$/.test(person().name);
      scene.querySelector('.rw-bubble').textContent=visit&&visit%20===0&&!b.current&&!b.slot?'はなたばが できたよ！':
        visit&&!b.current?blossom(visit-1)+'が さいたよ！':
        (anonymous?'きょうも':gardenName()+'、')+' いっしょに やろう！';
    }
    // Keep the latest bloom visible even when all twelve plots are occupied.
    const visit=M.progress(b).visit;
    if(visit>0)land.insertAdjacentHTML('beforeend','<button type="button" data-rw="plot" class="mb-bloom" aria-label="さいた '+blossom(visit-1)+'を はなばたけで みる">'+A.flower((visit-1)%4)+'</button>');
    const old=more.querySelector('.rw-journey');
    if(old){const box=document.createElement('div');box.className='rw';
      more.querySelector('summary').after(box);
      const stroll=land.querySelector('.fg-stroll');
      if(stroll){stroll.className='mb-walk';box.append(stroll)}
      for(const elem of [...more.children])if(elem.matches('.rw-journey,.rw-nav,.subject-home-choices'))box.append(elem)}
  };
  // Audio, music and profile switches are always reachable without a setup screen.
  const bar=document.querySelector('.tools');
  if(bar?.children?.length){
    const menu=document.createElement('details');
    menu.className='mb-tools';menu.innerHTML='<summary aria-label="おと・つかうひとの設定">⚙</summary><div></div>';
    for (const e of [...bar.children])if(e.id!=='parent')menu.querySelector('div').append(e);
    bar.append(menu);
    document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('button'))menu.open=false});
  }
  function openPage(html){
    timer.stop();
    owner=person();view='month';session=null;englishSession=null;practiceContinuation=null;
    cancelAutoNext();timingStop();leaveQuizScreen();
    app.innerHTML='<section class="mb-page">'+html+'</section>';
    currentRoot=app.querySelector('.mb-page');renderNumber++;
    window.scrollTo?.(0,0);
    currentRoot?.querySelector('h1')?.focus?.({preventScroll:true});
  }
  const back=()=>button('home','← にわへ','mb-soft');
  const title=t=>'<h1 tabindex="-1">'+t+'</h1>';
  let gardenPage;
  const classroom=GardenClassUI({openPage,button,title,voiceOn,quiet,
    isHere:box=>view==='month'&&owner===person()&&!!box?.isConnected&&currentRoot?.contains(box),
    leave(){
      if(!gardenPage)return showLesson();
      const {root,opener,top}=gardenPage;
      app.replaceChildren(root);currentRoot=root;renderNumber++;gardenPage=null;
      window.scrollTo?.(0,top);opener.focus({preventScroll:true});
    }});
  function speakStep(intro){
    if(voiceOn())N.read(spoken,intro);
  }
  function counting(task,state,showAll=false,help=false,action='count'){
    return '<div class="mb-counts">'+task.touch.map(([icon,n],row)=>{
      const order=M.marks(state,row,n),all=Array.from({length:n},(_,i)=>i);
      const unmarked=all.filter(i=>!order.includes(i));
      if(showAll)order.push(...unmarked);
      const items=all.map(i=>{
        const step=order.indexOf(i)+1;
        const next=help&&i===unmarked[0]&&!step;
        const label=icon+(step?'、'+step+'ばんめ':'を かぞえる');
        return button(action,'<span>'+icon+'</span><b>'+(step||'')+'</b>',
          'mb-object'+(step?' marked':next?' point':''),
          'data-row="'+row+'" data-object="'+i+'" aria-label="'+label+'" '+(step?'disabled':''));
      });
      return '<div class="mb-count-row">'+items.join('')+'</div>';
    }).join('')+'</div>';
  }
  function tapObject(b,el){
    const n=M.countTap(b,+el.dataset.row,+el.dataset.object);
    if(!n)return;
    save();
    el.classList.add('marked');el.classList.remove('point');el.disabled=true;
    el.querySelector('b').textContent=n;
    el.setAttribute('aria-label',el.querySelector('span').textContent+'、'+n+'ばんめ');
    if(voiceOn())speak(japaneseNumber(n),{role:'count'});
    if(b.current.q?.help)el.parentElement.querySelector('.mb-object:not(:disabled)')?.classList.add('point');
    if(b.current.phase==='guide'&&!currentRoot.querySelector('.mb-object:not(:disabled)')){
      currentRoot.querySelector('[data-month="next"]').textContent='たしかめる ▶';
    }
  }
  // A missed tap is often followed by another tap in the same spot. Pause
  // only the answer keys, leaving the counting picture, audio and Back live.
  function guardRetry(q){
    const left=Math.min(800,(q?.retryUntil||0)-clock());
    if(!(left>0))return;
    const buttons=currentRoot.querySelectorAll('.mb-choice:not(:disabled)');
    buttons.forEach(el=>el.disabled=true);
    const token=renderNumber;
    setTimeout(()=>{
      if(token===renderNumber&&view==='month'&&(book()?.current?.q===q||P.current(book())===q))
        buttons.forEach(el=>el.disabled=false);
    },left);
  }
  // A touch keypad keeps the prompt in view. Always accept hardware-keyboard input too.
  // Split fraction and clock inputs share the existing answer pipeline.
  function entryPad(q,t){
    const {symbols,unit,placeholder}=GardenAnswers.pad(q,t);
    const initial=q.input==='letters'&&/^[A-Z]/.test(t.answer)?t.answer[0]:'';
    const split=q.input==='number'&&symbols.includes('/'),time=q.input==='time';
    const tiles=time?[...'1234567890','じ',...(q.id==='hour'?['ちょうど','はん']:[])]:[...symbols];
    const keys=tiles.map(s=>button('key',esc(s===initial.toLowerCase()?initial:s),'path-key'+(time&&s==='ちょうど'?' path-just':''),'data-key="'+esc(s)+'"'+
      (split&&s==='/'?' aria-label="分母へ"':time&&s==='じ'?' aria-label="分へ"':'') )).join('');
    const erase=button('key','⌫','path-key erase','data-key="back" aria-label="ひとつ けす"');
    const model=GardenAnswers.model(q)?'<div class="unit-copy">お手本を見て うつそう　<b lang="en">'+esc(t.answer)+'</b></div>':'';
    const field=(id,name,hint)=>'<input id="'+id+'" inputmode="none" autocorrect="off" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="'+(split?12:24)+'" aria-label="'+name+'" placeholder="'+hint+'">';
    const fields=split?field('path-answer','分子','分子')+'<span aria-hidden="true">/</span>'+field('path-bottom','分母','分母'):
      time?field('path-answer','なんじ','')+'<span aria-hidden="true">じ</span>'+field('path-minute','なんぷん','')+'<span aria-hidden="true">ふん</span>':field('path-answer','こたえ',placeholder);
    return model+'<div class="path-try'+(split?' path-fraction':time?' path-clock':'')+'">'+fields+
      (unit?'<strong>'+esc(unit)+'</strong>':'')+button('check','決定')+'</div>'+
      (split||time?'<div class="path-note" role="status"></div>':'')+
      '<div class="path-pad'+(q.input==='time'?' pad-time':'')+(symbols.length%4===3?' pad-last':'')+'" aria-label="こたえのキー">'+keys+erase+'</div>';
  }
  function bindEntry(box,q){
    const top=box.querySelector('#path-answer');
    if(!top)return;
    const time=q.input==='time',bottom=box.querySelector(time?'#path-minute':'#path-bottom'),check=box.querySelector('[data-month$="check"]');
    const dot=box.querySelector('[data-key="."]');
    const draft=String(q.draft||'');
    let active=top;
    function select(input){
      active=input;
      if(bottom)for(const el of [top,bottom])el.classList.toggle('path-active',el===input);
    }
    function update(write){
      const value=entryValue(box);
      check.disabled=GardenAnswers.unfinished(q,value)||!!dot&&!value;
      if(time){
        box.querySelector('.path-note').textContent=check.disabled&&(top.value||bottom.value)?'じ と ふんを たしかめよう。':'';
      }else if(bottom){
        const zero=/^0+$/.test(bottom.value);
        bottom.setAttribute('aria-invalid',String(zero));
        box.querySelector('.path-note').textContent=zero?'分母には 0 以外の数を入れよう。':'';
      }
      if(dot)dot.disabled=value.includes('.');
      if(write){
        q.draft=!time&&bottom&&!bottom.value&&active===top?top.value:value;
        if(time){q.timeField=active===bottom?'minute':'hour';q.timeDraft=[top.value,bottom.value]}
        save();
      }
    }
    if(time){
      const parts=GardenAnswers.timeParts(draft),partial=draft.match(/^(\d*):(\d*)$/);
      if(Array.isArray(q.timeDraft)&&q.timeDraft.length===2&&q.timeDraft.every(v=>typeof v==='string'))[top.value,bottom.value]=q.timeDraft;
      else if(partial){top.value=partial[1];bottom.value=partial[2]}
      else if(parts){top.value=parts.hour;bottom.value=parts.minute}
      else top.value=draft;
      select(q.timeField==='minute'||!q.timeField&&partial?.[1]?bottom:top);
      if(draft)active.focus({preventScroll:true});
    }else if(bottom){
      const [n,d]=draft.split('/');
      top.value=n;
      bottom.value=d||'';
      select(d===undefined?top:bottom);
    }else top.value=draft;
    for(const input of [top,bottom].filter(Boolean)){
      input.addEventListener('focus',()=>{
        select(input);
        if(time&&(top.value||bottom.value)&&q.timeField!==(input===bottom?'minute':'hour'))update(true);
      });
      if(time)input.addEventListener('paste',e=>{
        const parts=GardenAnswers.timeParts(e.clipboardData?.getData('text')||'');
        if(!parts)return;
        e.preventDefault();top.value=parts.hour;bottom.value=parts.minute;update(true);
      });
      input.addEventListener('input',()=>{
        if(q.input==='number'){
          const raw=input.value.normalize('NFKC');
          if(bottom){
            const parts=raw.split('/');
            input.value=parts[0].replace(input===top?/[^0-9.]/g:/\D/g,'');
            if(input===top&&parts.length>1){
              bottom.value=parts.slice(1).join('').replace(/\D/g,'').slice(0,12);
              bottom.focus({preventScroll:true});
            }
          }else if(dot){
            const [whole,...decimals]=raw.split('.');
            input.value=decimals.length?whole+'.'+decimals.join(''):whole;
          }
        }
        update(true);
      });
      input.addEventListener('keydown',e=>{
        if(e.isComposing)return;
        if(time&&input===top&&(e.key===':'||e.key==='Enter'&&/^\d+$/.test(top.value.normalize('NFKC'))&&!bottom.value)){
          e.preventDefault();bottom.focus({preventScroll:true});update(true);
        }else if(!time&&bottom&&input===top&&(e.key==='/'||e.key==='Enter'&&!input.value.includes('.'))){
          e.preventDefault();bottom.focus({preventScroll:true});update(true);
        }else if(e.key==='Enter'){e.preventDefault();check.click()}
      });
    }
    box.querySelector('.path-pad').addEventListener('click',e=>{
      const key=e.target.closest('[data-key]');
      if(!key||key.disabled)return;
      const k=key.dataset.key;
      if(time){
        if(k==='じ'){bottom.focus({preventScroll:true});update(true);return}
        if(k==='はん'||k==='ちょうど'){
          bottom.value=k==='はん'?'30':'0';
          bottom.focus({preventScroll:true});update(true);return;
        }
        if(k==='back'&&active===bottom&&!bottom.value){top.focus({preventScroll:true});update(true);return}
        active.focus({preventScroll:true});
      }
      if(bottom&&k==='/'){select(bottom);update(true);return}
      if(bottom&&active===bottom&&k==='back'&&!bottom.value){select(top);update(true);return}
      active.value=(k==='back'?active.value.slice(0,-1):active.value+(active.value?k:key.textContent)).slice(0,active.maxLength);
      active.dispatchEvent(new Event('input',{bubbles:true}));
    });
    update(false);
  }
  function entryValue(box){
    const a=box.querySelector('#path-answer').value.trim(),b=box.querySelector('#path-bottom'),minute=box.querySelector('#path-minute');
    if(minute){
      // A pasted or typed complete clock expression is also accepted.
      const h=a.normalize('NFKC'),m=minute.value.trim();
      if(!/^\d*$/.test(h)&&!m)return a;
      return a+':'+m;
    }
    // A hardware keyboard may supply an equivalent decimal in one field.
    if(!b||a.includes('/')||(!b.value&&a.includes('.')))return a;
    return a+'/'+b.value.trim();
  }
  const R=GardenReview;
  function miniLesson(q,t){
    const item=R.probe(q,t),p=q.probe;
    if(!item||p.done)return '';
    if(!p.open)return '<div class="mini-offer">'+button('mini-open','にわっちと ここだけ やる →','mb-soft')+'</div>';
    const done=p.results.length>p.at;
    return '<aside class="mini-lesson"><small>ここだけ いっしょに　'+(p.at+1)+' / '+item.checks.length+'</small>'+
      '<strong>'+esc(item.text)+'</strong>'+
      (done?'<div role="status">'+(p.results[p.at]?'✓ できたね！':'「'+esc(item.answer)+'」だよ。')+' '+esc(item.why)+'</div>'+
         button('mini-next',p.at+1===item.checks.length?'もとの もんだいへ':'もう ひとつ →','mb-soft'):
        '<div class="mb-answers'+(item.choices.some(v=>v.length>4)?' mb-long':'')+'">'+
          item.choices.map((s,i)=>button('mini-pick',esc(s),'mb-choice','data-i="'+i+'"')).join('')+'</div>'+
          button('mini-back','もとの もんだいへ','gro-quiet'))+'</aside>';
  }
  function answerGrid(id,t,q,right,help,action='answer'){
    const long=t.choices.some(x=>Array.from(x).length>4&&!GardenAnswers.picture(id,x));
    const kana=id==='sounds1'&&t.choices.every(s=>s.length===1);
    return '<div class="mb-answers'+(long?' mb-long':'')+(kana?' unit-kana':'')+'">'+t.choices.map((s,i)=>{
        const chosen=(right||help.level===3)&&s===t.answer,miss=q.wrong.includes(i),ruledOut=!right&&help.skip===i;
        const label=kana&&'っゃゅょッャュョ'.includes(s)?'<span class="unit-small">'+esc(s)+'</span>':GardenAnswers.choice(id,s);
        return button(action,label,'mb-choice'+(chosen?' win':'')+(miss?' miss':'')+(ruledOut?' tutor-dim':''),
          'data-i="'+i+'" '+(right||miss||ruledOut?'disabled':''));
      }).join('')+'</div>';
  }
  function showLesson(intro,receipt){
    const b=book(),c=b.current,p=M.progress(b),id=c.q?.id||c.id;
    const lesson=T[id],preview=c.phase==='guide'||c.phase==='reveal';
    const section=c.support&&(preview||id===c.bridge)?'にわっちと いっしょに':preview?'にわっちの おてほん':c.q.review?'おもいだそう':G.isNew(id,c.q.index)?'べつの もんだいに ちょうせん':c.mixed?'おさらい':'やってみよう';
    let html='<div class="mb-top">'+back()+'<span>'+(p.visit+1)+'かいめ<span class="ft-session"> ・ '+(p.slot+1)+' / '+p.subjects.length+' レッスン</span></span></div>'+D.bar(b,'quiz',receipt)+
      '<article class="mb-lesson"><div class="mb-meta">'+(preview?'<i>'+ico[c.kind]+'</i>':
        '<span class="mb-teacher ft-buddy">'+petArt(FRIENDS[0],false)+'</span>')+'<span>'+M.labels[c.kind]+'　'+lesson.title+'</span></div>';
    let actions='',feedback='';
    spoken=null;
    const audio=voiceOn()?button('listen','🔊 きく','mb-soft'):'';
    const encouragement=!preview&&c.phase==='ask'&&c.q.wrong.length?'だいじょうぶ！ いっしょに やろう。':section;
    html+=receipt?D.gain(receipt):'<div class="mb-section">'+(preview?'<div class="mb-teacher">'+petArt(FRIENDS[0],false)+'</div>':'')+encouragement+'</div>';
    if(preview){
      const reveal=c.phase==='reveal',guide=c.tutor?G.guide(id):lesson.guide;
      const picture=guide.touch?counting(guide,c,reveal):guide.art;
      html+=title(guide.touch&&reveal?'ぜんぶで いくつ？':guide.lead)+'<div class="mb-visual">'+picture+'</div>';
      if(reveal){
        html+='<div class="tutor-work">'+(!guide.touch?'<div class="tutor-after">'+guide.after+'</div>':'')+
          '<p class="mb-why">'+esc(guide.why)+'</p></div>';
      }
      actions=button('next',reveal?'やってみる →':guide.action);
      if(c.tutor)actions+=button('gc-open','▶ うごく じゅぎょう','gc-open','data-topic="'+id+'"');
      if(G.kanji(id)){
        const ch=(G.plain(guide.art).match(/「([^」]+)」/)?.[1]||G.plain(guide.art)).match(/\p{Script=Han}/u)?.[0];
        if(ch&&GardenInk.letter(ch))actions+=studioArt.launch('write','✎ 「'+ch+'」を かく',ch);
      }
      spoken=N.model(id,guide,reveal,c.tutor);
      if(c.kind==='e'){
        const example=guide.voice||(!c.tutor?lesson.make(0).voice:'');
        if(!reveal&&example)spoken=N.english(example);
        else if(example&&voiceOn())actions+=button('model','英語をきく','mb-soft');
      }
    }else{
      const t=M.question(b),q=c.q,right=c.phase==='right',help=G.support(id,t,q);
      if(t.form)html+='<div class="case-kind">'+esc(t.form)+'</div>';
      const mini=!right&&R.probe(q,t);
      if(mini&&help.level===1)help.hint=mini.tip;
      const picture=t.touch?counting(t,q,right,q.help):
        right&&t.solution?'<div class="mb-solution">'+esc(t.solution)+'</div>':
        q.help&&t.hintArt&&(id==='remainder'||help.level>1)?t.hintArt:t.art;
      const spokenChoice=voiceOn()&&!t.form&&G.palette.has(id)&&!q.help&&!right;
      const soundChoices=t.applied&&!t.form&&voiceOn()&&(id==='head'||id==='enInformationDialog0')&&!right;
      const column=q.input==='number'&&!q.help&&!right&&id==='diff1000';
      const vertical=column?t.art.match(/(\d+) − (\d+)/):null;
      const detail=vertical?'<div class="path-column"><div>'+vertical[1]+'</div><div>− '+vertical[2]+'</div></div>':picture;
      html+=title(t.text)+'<div class="mb-visual'+(spokenChoice?' unit-listen':'')+'">'+detail+
        (spokenChoice?button('script','文字も みる','mb-soft'):'')+
        (q.help&&!right?'<div class="tutor-hint" role="status">'+help.art+esc(GardenAnswers.label(help.hint))+'</div>':'')+'</div>';
      if(mini)html+=miniLesson(q,t);
      if(mini&&q.probe.open){
        spoken=N.phrase(id,q.probe.results.length>q.probe.at?mini.why:mini.text);
      }else if(q.input&&!right&&!q.help){
        html+=entryPad(q,t);
      }else if(soundChoices){
        html+='<div class="unit-audio">'+t.choices.map((s,i)=>{
          const miss=q.wrong.includes(i),dim=help.skip===i,win=help.level===3&&s===t.answer;
          return '<div>'+button('hear','🔊 '+(i+1),'mb-soft','data-option="'+i+'" aria-label="'+(i+1)+'ばんを きく"')+
            button('answer',esc(s),'mb-choice'+(win?' win':'')+(miss?' miss':'')+(dim?' tutor-dim':''),
              'data-i="'+i+'" '+(miss||dim?'disabled':''))+'</div>';
        }).join('')+'</div>';
      }else if(spokenChoice){
        html+='<div class="unit-audio">'+t.choices.map((s,i)=>'<div>'+
          button('hear','🔊 '+(i+1),'mb-soft','data-option="'+i+'" aria-label="'+(i+1)+'ばんを きく"')+
          button('answer','<span class="unit-number">'+(i+1)+'ばん</span><span lang="en">'+esc(s)+'</span>','mb-choice','data-i="'+i+'"')+
          '</div>').join('')+'</div>';
      }else html+=answerGrid(id,t,q,right,help);
      if(right){
        const praise=['できたね！','そのとおり！','みつけたね！'];
        feedback='✓ '+(t.solution?G.remainderResult(t):t.why||(q.help&&!t.touch?help.explain:q.help?'いっしょに できたね！':praise[(p.visit+c.n-1)%praise.length]));
        actions=button('next','つぎへ →');
      }else if(help.level<3&&!(mini&&q.probe.open)){
        actions=button('hint',['ヒント','もうすこし','こたえを みる'][help.level],'mb-soft');
      }
      feedback=GardenAnswers.label(feedback);
      if(!spoken)spoken=right?N.explanation(id,t,t.why||help.explain):
        q.help?N.clue(id,t,help,q):N.question(id,t);
      if(q.help&&!right&&G.acrossZero(id,t))actions+=button('gc-open','▶ 0をこえて くり下げる','gc-open','data-topic="diff1000"');
      if(q.review&&!q.help)intro='review';
      if(t.touch&&intro==='hint')intro=null;
      if(t.voice&&voiceOn()&&(q.help||right))actions+=button('model','英語をきく','mb-soft');
    }
    html+=(feedback?'<div class="mb-feedback" role="status">'+esc(feedback)+'</div>':'')+'<div class="mb-actions">'+audio+actions+'</div></article>';
    if(c.phase==='ask'&&M.byId[id].k==='m')html+=studioArt.launch('memo','✎ けいさんようし');
    openPage(html);
    if(c.phase==='ask'){
      if(!document.hidden)timer.start(c.q);
      bindEntry(currentRoot,c.q);
      guardRetry(c.q);
    }
    if(c.phase!=='right')speakStep(intro);
  }
  function prepareVisit(g,b=validBook()){
    if(!b)return false;
    person().learningPath=b;
    M.start(b,todayKey());L.begin(g,b.visits);
    return true;
  }
  function begin(){
    const b=validBook();
    if(!b){
      openPage(back()+title('きろくを たしかめよう')+'<p>学習記録を読み込めません。記録は上書きしていません。おうちの方へお知らせください。</p>');return;
    }
    if(FlowerStore.commit(g=>prepareVisit(g,b),true))showLesson();
  }
  const dayLabel=date=>date===L.jst()?'きょう':Number(date.slice(5,7))+'がつ '+Number(date.slice(8))+'にち';
  function openDraw(date){
    const end=currentRoot;
    const restore=()=>{
      if(!end)return;
      view='month';app.replaceChildren(end);currentRoot=end;
      window.scrollTo?.(0,0);
      if(date!==L.jst()){
        end.querySelector('.ft-praise').innerHTML=D.message({finishedOn:date});
        end.querySelector('.ft-day').textContent=dayLabel(date);
      }
    };
    // A previously unacknowledged garden draw must also be shown just once.
    const pending=game().bloom.pending;
    if(pending&&!pending.lesson&&!FlowerStore.commit(g=>{g.bloom.pending.lesson=date;return true}))return;
    FlowerShop.open('draw',0,'',{date,back:restore,prepare:prepareVisit,show:showLesson,stop:r=>summary(date,r)});
  }
  function summary(date,r){
    const b=book(),f=game().bloom,totals=L.summary(f,date);
    const items=totals.items,drawCoins=f.days[date]?.drawCoins||0;
    if(r&&!r.duplicate&&!items.includes(r.id))items.push(r.id);
    const finds=items.map(id=>'<li>'+FlowerArt.icon(id)+'<span class="fl-new">NEW</span>'+FlowerCatalog.get(id).name+'</li>').join('');
    const flowers=Array.from({length:Math.min(12,totals.finished)},(_,i)=>A.flower((b.visits-1-i)%4)).reverse().join('');
    openPage('<article class="mb-lesson ft-summary"><div class="mb-teacher">'+petArt(FRIENDS[0],false)+'</div>'+
      title('いっしょに できて うれしいな！')+
      '<b class="ft-count"><span class="ft-day">'+dayLabel(date)+'</span>は '+totals.finished+'にちぶん できたよ！</b>'+
      '<div class="ft-flowers">'+flowers+'</div>'+D.rewards(totals,b.visits)+
      (drawCoins?'<p class="ft-bonus">ガチャで ＋'+drawCoins+' コイン。<br>あわせて '+(totals.coins+drawCoins)+' コイン！</p>':'')+
      '<p>ガチャけんは のこり '+f.tickets+'まい。'+(f.tickets?'<br>いつでも つかえるよ。':'')+'</p>'+
      (finds?'<h2>あたらしい もちもの</h2><ul>'+finds+'</ul>':'')+
      button('home','にわで あそぶ','mb-main')+'</article>');
    finishDate=date;watchDate();
  }
  function reward(result) {
    if(!result.end)return;
    const w=person().rainbow=RainbowWorld.read(person().rainbow);
    person().flowers=Number(person().flowers||0)+1;
    // Friends can also grow for free. Snacks and cooking are just play.
    growFriends();
    RainbowWorld.grow(w,(result.visit-1)%4);
  }
  function familyCard(b){
    const activity=UnitCatalog.suggestion(b,completed(),person().activityGrade);
    if(!activity)return '';
    return '<aside class="unit-nudge"><b>🌱 おうちの人と やってみる？</b><div>'+esc(activity.prompt)+
      '</div><small>やっても おやすみでも いいよ。</small>'+(voiceOn()?button('family-voice','🔊 きく','mb-soft','data-activity="'+esc(activity.id)+'"'):'')+'</aside>';
  }
  function completed(){
    const flags=person().unitActivities;
    return flags&&typeof flags==='object'&&!Array.isArray(flags)?flags:{};
  }
  function unitCount(){
    const flags=completed();
    return '試した活動　'+UnitCatalog.activities.filter(x=>flags[x.id]).length+' / '+UnitCatalog.activities.length+'件（全学年）';
  }
  function challenge(id,i){
    const item=G.task(id,T[id].size+i),size=G.size(id);
    return '<p>応用　'+(i+1)+' / '+size+'　'+esc(item.form||item.text)+'</p><div class="mb-visual">'+item.art+'</div>'+
      '<p>'+item.choices.slice().sort().map(esc).join('　／　')+'</p>'+
      '<details><summary>答えと考え方</summary><p>'+esc(item.answer)+'　'+esc(item.why)+'</p></details>'+
      (size>1?button('sample','次の応用問題','mb-soft','data-topic="'+id+'" data-card="'+((i+1)%size)+'"'):'');
  }
  function gradeContent(b,g){
    const done=completed();
    return Object.entries(UnitCatalog.subjects).map(([k,subject])=>{
      const units=UnitCatalog.rows.filter(r=>r.k===k&&r.grades.includes(g));
      if(!units.length)return '';
      const topicCount=new Set(units.flatMap(r=>r.ids.filter(id=>M.byId[id].g===g))).size;
      return '<details class="unit-subject"><summary>'+esc(subject)+'　'+
        (topicCount?topicCount+'テーマ':'活動のヒント')+'</summary>'+
        units.map(r=>{
          const list=r.ids.filter(id=>M.byId[id].g===g);
          const sample=id=>{
            const lesson=T[id],t=G.task(id,G.lessons[id].sample||0);
            return '<details class="unit-sample"><summary>'+esc(lesson.title)+
              (M.mastered(b,id)?'　✓ 確認済み':'')+'</summary><p>'+esc(t.text)+'</p><div class="mb-visual">'+t.art+'</div>'+
              '<p>答え　'+esc(GardenAnswers.label(t.answer))+'</p><p>'+esc(G.reason(id,t,G.lessons[id].sample??0))+'</p><div class="tutor-sample">'+challenge(id,0)+'</div></details>';
          };
          return '<div class="unit-item"><b>'+esc(r.name)+'</b>'+list.map(sample).join('')+
            '<p>別に確かめたいこと　'+esc(r.gap)+'</p>'+
            (r.prompt?'<label><input type="checkbox" data-activity="'+r.id+'" '+(done[r.id]?'checked':'')+
              '><span>'+esc(r.prompt)+'</span></label>':'')+'</div>';
        }).join('')+'</details>';
    }).join('');
  }
  const opt=(v,label,selected)=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+label+'</option>';
  function curriculum(b){
    const g=Math.max(1,b.levels.j);
    return '<details class="unit-index"><summary>学年別の内容と家庭での活動</summary>'+
      '<p>教科を開くと、テーマごとの例題と家庭で試せる活動を見られます。学年を選んでも、学習の開始位置は変わりません。</p>'+
      '<p>実技や話し合いは学校での経験も大切に。試した活動に印を付けられます。印は学年共通の活動で共有し、進級やごほうびには影響しません。</p>'+
      '<label>実技などの活動の目安<select id="unit-stage">'+opt(0,'かんたんな活動',person().activityGrade||0)+
      bands.slice(1).map((label,i)=>opt(i+1,label,person().activityGrade)).join('')+'</select></label>'+
      '<p>5回ごとのお誘いに使います。指定しないときは簡単な遊びを選びます。5教科の活動はそれぞれの進みに合わせます。</p>'+
      '<label>見たい学年<select id="unit-grade">'+bands.slice(1).map((label,i)=>opt(i+1,label,g)).join('')+'</select></label>'+
      '<p id="unit-count" role="status">'+unitCount()+'</p><div id="unit-content">'+gradeContent(b,g)+'</div></details>';
  }
  app.addEventListener('change',e=>{
    if(view!=='parent')return;
    if(e.target.id==='unit-stage'){
      const stage=Number(e.target.value);
      if(Number.isInteger(stage)&&stage>=0&&stage<=6){person().activityGrade=stage;save()}
      return;
    }
    if(e.target.id==='unit-grade'){
      const grade=Number(e.target.value);
      if(grade>=1&&grade<=6)app.querySelector('#unit-content').innerHTML=gradeContent(validBook(),grade);
      return;
    }
    const key=e.target.dataset?.activity;
    if(!key||!UnitCatalog.activities.some(x=>x.id===key))return;
    const flags=completed();
    if(e.target.checked)flags[key]=true;
    else delete flags[key];
    person().unitActivities=flags;
    save();
    app.querySelector('#unit-count').textContent=unitCount();
  });
  function finishStep(result,task,q){
    const b=book(),v=result.visit,receipt=result.receipt;
    reviewPart=N.explanation(q.id,task,G.reason(q.id,task,q.index));
    const review=task.applied||q.help||task.solution?
      '<details class="tutor-review"'+(q.help||task.applied||task.solution?' open':'')+'><summary>さいごの もんだい　✓ '+esc(GardenAnswers.label(task.answer))+'</summary>'+
      '<p>'+esc(task.text)+'</p><div class="mb-visual">'+task.art+'</div><p>'+esc(G.reason(q.id,task,q.index))+'</p>'+
      (voiceOn()?button('review-voice','🔊 きく','mb-soft'):'')+'</details>':'';
    if(!result.end){
      const p=M.progress(b),l=M.outline(b,todayKey());
      openPage('<article class="mb-lesson mb-between"><i class="mb-medal">'+(p.slot===1?A.water:A.sun)+'</i>'+
        title(p.slot===1?'おみずを あげたよ！':'おひさまが でたよ！')+
        '<p>あと '+(p.subjects.length-p.slot)+'つで '+blossom(v-1)+'が さくよ</p>'+
        D.bar(b,'between',receipt)+D.gain(receipt)+review+button('start','つぎは '+M.labels[l.kind]+' →')+pace.after(b,result)+growth.gained(b,result.grown)+'</article>'+back());
      if(result.advanced)S.reaction('advance');
      else if(voiceOn())speak('あと'+(p.subjects.length-p.slot)+'つだね。次は'+names[l.kind]+'だよ。');
      return;
    }
    const name=blossom(v-1),line=name+'が さいたよ！';
    finishDate=receipt.finishedOn;
    const count=game().bloom.days[finishDate].finished;
    const hero='<div class="ft-celebrate"><span class="mb-teacher">'+petArt(FRIENDS[0],false)+'</span>'+
      '<div><b class="ft-count"><span class="ft-day">'+dayLabel(finishDate)+'</span>は '+count+'にちぶん！</b>'+
      title(line)+(receipt.level?'<b>にわっちが Lv.'+receipt.level+' に なったよ！</b>':'')+'</div></div>';
    openPage('<article class="mb-lesson mb-end">'+hero+
      '<p class="ft-praise">'+D.message(receipt)+'</p>'+D.rewards(receipt,v)+D.bar(b,'end',receipt)+
      D.endButtons(button)+
      (result.milestone?'<p class="path-bunch">'+v+'かい できたよ！ はなたば '+v/20+'こめ！</p>'+bouquet(20):'')+
      review+growth.gained(b,result.grown)+familyCard(b)+'</article>');
    watchDate();
    if(result.advanced)S.reaction('advance');
    else if(result.milestone)S.reaction('bouquet');
    else S.reaction(v%3===0?'bloom':'finish',N.grade(q.id));
  }
  app.addEventListener('click',e=>{
    const more=e.target.closest?.('.week-more');
    if(more&&view==='parent'&&app.contains(more)){
      const list=more.nextElementSibling;
      list.hidden=!list.hidden;
      more.setAttribute('aria-expanded',String(!list.hidden));
      more.textContent=list.hidden?'ほかの '+list.children.length+' 分野も見る':'表示を少なくする';
      return;
    }
    const el=e.target.closest?.('[data-month]');
    if(!el||el.disabled||!app.contains(el))return;
    const a=el.dataset.month;
    if(a==='studio'){
      if(view==='home'&&el.dataset.place==='hub')studio.enter('hub');
      else if(view==='month'&&owner===person()&&currentRoot?.contains(el)&&book()?.current)
        studio.enter(el.dataset.place,el.dataset.v,true);
      return;
    }
    if(a.startsWith('pace-')){
      if(view==='home'||view==='month'&&owner===person()&&currentRoot?.contains(el)){
        if(a==='pace-count')return tapObject(P.asBook(P.current(book())),el);
        pace.click(el);
      }
      return;
    }
    if(a.startsWith('gro-')){
      if(view==='home'||view==='parent'||view==='month'&&owner===person()&&currentRoot?.contains(el))growth.click(el);
      return;
    }
    if(view==='home'&&a==='start')return begin();
    if(view==='parent'&&a==='settings')return configure();
    if(view==='parent'&&a==='sample'){
      const id=el.dataset.topic,i=Number(el.dataset.card);
      el.closest('.tutor-sample').innerHTML=challenge(id,i);return;
    }
    if(view!=='month'||owner!==person()||!currentRoot?.contains(el))return;
    if(a==='gc-open'){
      const fromGarden=!!el.closest('.gro-garden');
      gardenPage=fromGarden?{root:currentRoot,opener:el,top:window.scrollY}:null;
      return classroom.enter(el.dataset.topic,fromGarden,!fromGarden&&book()?.current?.phase==='ask');
    }
    if(a.startsWith('gc-'))return classroom.click(el);
    if(a==='home')return home();
    if(a==='stop')return summary(finishDate);
    if(a==='draw')return openDraw(finishDate);
    if(a==='start')return begin();
    const b=validBook();if(!b)return;
    if(a==='review-voice'&&voiceOn())return N.read(reviewPart);
    if(a==='family-voice'&&voiceOn()){
      const activity=UnitCatalog.activities.find(item=>item.id===el.dataset.activity);
      if(activity)N.read(NiwatchiScenes.family(activity));
      return;
    }
    const c=b.current;if(!c)return;
    if(a==='script'){
      currentRoot.querySelector('.mb-lesson').classList.add('unit-transcript');
      el.remove();return;
    }
    if(a==='hear'&&c.phase==='ask'&&voiceOn()){
      const choice=M.question(b).choices[Number(el.dataset.option)];
      return c.kind==='e'?englishSay(choice):speak(choice.split(' ').at(-1));
    }
    // Explicitly asking for the explanation keeps it on screen until Next.
    if(c.phase==='right'&&(a==='listen'||a==='model'))renderNumber++;
    if(a==='listen')return speakStep();
    if(a==='model'&&voiceOn()){
      const sample=c.q?M.question(b).voice:c.tutor?G.guide(c.id).voice:T[c.id].make(0).voice;
      if(sample)englishSay(sample);
      return;
    }
    if(a==='count')return tapObject(b,el);
    if(a.startsWith('mini-')&&c.phase==='ask'&&c.q.probe){
      const q=c.q,t=M.question(b),p=q.probe;
      if(a==='mini-open'&&!p.done)p.open=true;
      else if(a==='mini-back')p.open=false;
      else if(a==='mini-pick')R.tryStep(q,t,Number(el.dataset.i));
      else if(a==='mini-next')R.next(q,t);
      else return;
      save();return showLesson();
    }
    if(a==='hint'&&c.phase==='ask'){
      const q=c.q;q.hintLevel=q.help?Math.min(3,(q.hintLevel||1)+1):1;
      q.help=true;save();return showLesson(q.hintLevel<3?'hint':null);
    }
    if(a==='next'&&c.phase!=='ask'){M.next(b);save();return showLesson()}
    if(!['answer','check'].includes(a)||c.phase!=='ask')return;
    const task=M.question(b),date=todayKey();
    const value=a==='check'?entryValue(currentRoot):Number(el.dataset.i);
    if(value==='')return currentRoot.querySelector('#path-answer').focus();
    if(a==='check'&&GardenAnswers.unfinished(c.q,value))return;
    const ms=timer.read(c.q);
    const snapshot=JSON.stringify(person()),progress=M.progress(b);
    const success=M.answer(b,value,date,ms>=450,ms);
    if(!success){
      c.q.retryUntil=clock()+800;
      c.q.hintLevel=c.q.wrong.length>1?3:Math.max(1,c.q.hintLevel||0);
    }
    const q=c.q;
    const level=b.levels[c.kind],result=success&&M.conclude(b,date);
    if(result)result.advanced=b.levels[c.kind]>level;
    if(result?.end)result.extra=P.finishVisit(b,date);
    let receipt;
    if(success){
      L.begin(game(),progress.visit);
      receipt=L.settle(game(),{...progress,c,done:!!result});
      if(result&&receipt){
        result.receipt=receipt;reward(result);
        if(result.end)game().bloom.days[receipt.finishedOn].extra=!!result.extra;
      }
    }
    // One localStorage write commits the answer, flower, XP, coins and ticket.
    // A failed write must not leave a spendable balance in this tab.
    if((success&&!receipt)||!save()){
      data.profiles[data.current]=JSON.parse(snapshot);
      showLesson();
      currentRoot.insertAdjacentHTML('afterbegin','<p role="alert">ほぞん できなかったよ。おうちの ひとと たしかめてね。</p>');
      return;
    }
    if(result)return finishStep(result,task,q);
    showLesson(success?null:'retry',receipt);
    const fast=success&&!task.applied&&(!q.help||task.touch);
    if(success)S.reaction(N.right(q,fast),N.grade(q.id));
    // The same button remains available to proceed manually. Ignore stale callbacks.
    if(fast){
      const token=renderNumber;
      setTimeout(()=>{
        if(!document.hidden&&view==='month'&&b===book()&&token===renderNumber&&c.phase==='right'){
          M.next(b);save();showLesson();
        }
      },task.solution?3300:q.wrong.length?1600:1100);
    }
  });
  const priorRefresh=refresh;
  refresh=function(){
    priorRefresh();
    if(view==='parent')GardenVoiceSettings.refresh();
    if(studio.live())return studio.refresh();
    if(classroom.live())return classroom.refresh();
    if(view==='month'&&person()===owner&&currentRoot?.querySelector('.pace-quiz')&&validBook()?.pace?.run)return pace.play(book(),false);
    if(view==='month'&&person()===owner&&currentRoot?.querySelector('.mb-meta')&&validBook()?.current)showLesson();
  };
  function configure(){
    const b=validBook();if(!b)return;
    const levels=Object.fromEntries(M.kinds.map(k=>[k,Number(document.querySelector('#mb-'+k).value)]));
    person().learningPath=M.configure(b,levels,document.querySelector('#path-mode').value);
    save();parents();document.querySelector('#mb-status').textContent='保存しました。途中の問題と、今回の教科の順番はそのままです。';
  }
  function panel(){
    const b=validBook();
    if(!b)return '<section class="panel mb-report"><p>学習記録を読み込めません。バックアップをご確認ください。</p>'+GardenFilePanel.html()+'</section>';
    const date=todayKey(),p=M.progress(b);
    const c=b.current||M.outline(b,date);

    const choice=k=>'<label>'+names[k]+'<select id="mb-'+k+'">'+bands.map((s,i)=>i>=M.base(k)?opt(i,s,b.levels[k]):'').join('')+'</select></label>';
    const rows=M.kinds.map(k=>{
      const on=M.wide(b)||M.base(k)===0,list=M.scope(b,k),passed=list.filter(id=>M.mastered(b,id)).length;
      const topic=c.kind===k?c.id:list.find(id=>!M.mastered(b,id));
      const info=!on?(b.mode==='auto'?'算数か国語が小3に進むと開始':'お休み中'):
        M.finished(b,k)?'小6の収録テーマを終えて復習中':T[topic]?.title||'復習中';
      return '<li><b>'+names[k]+'</b><span>'+(!on?'―':bands[b.levels[k]])+'</span><small>'+info+'</small>'+
        (on?'<progress max="1" value="'+M.progressShare(b,k)+'" aria-label="'+names[k]+'の進み具合"></progress><small>'+passed+' / '+list.length+'テーマ確認済み</small>':'')+'</li>';
    }).join('');
    return '<section class="panel mb-report"><h2>'+esc(gardenName())+'の学習記録</h2>'+GardenFilePanel.link()+
      (b.recovered?'<p role="status">以前の記録に一部読めない箇所があり、確認できた分を引き継ぎました。元の記録とごほうびは残っています。</p>':'')+
      GardenWeek.html(b,date)+GardenStudio.report(person())+
      '<b>これまでに '+p.visit+'回 ・ '+b.lessons+'レッスン</b>'+
      '<p>次は '+names[c.kind]+'「'+esc(c.title)+'」</p>'+
      '<ul class="path-grades">'+rows+'</ul>'+
      '<details><summary>教科ごとの開始位置・設定</summary>'+
      '<p>今の学年目安を教科ごとに調整できます。進み具合は教科別に保存します。新しい設定は次のレッスンから、教科の組み合わせは次の回からです。</p>'+
      M.kinds.map(choice).join('')+'<label>理科と社会<select id="path-mode">'+
      opt('auto','算数か国語が小3から自動で開始',b.mode)+opt('five','今から含める',b.mode)+opt('three','お休みする',b.mode)+'</select></label>'+
      button('settings','この設定を保存')+
      '<p>月20回ほどで約1か月分を想定しています。実際の進みは理解度で変わります。学年は収録教材の目安で、学校の全範囲や学力を認定するものではありません。従来の5問練習の設定とは別です。</p></details>'+
      '<p id="mb-status" role="status"></p>'+GardenVoiceSettings.html()+D.parentsPanel(game())+GardenFilePanel.html()+GardenOffline.html()+growth.panel(b)+
      '<details><summary>テーマごとの確認状況</summary>'+
      '<p>7日間のレポートは、各テーマで直近5問までの解き方を参考にします。解き直しが続いた場合や未解決の手がかりがあれば「要復習」。直近3問以上で自力正解が8割以上、または後日の復習に正解し、最後の問題も自力で解ければ「順調」。庭で花が咲き、後日の自力正解が3段階以上進んで、直近の問題がすべて自力正解なら「定着の兆し」です。それ以外は「練習中」とします。</p>'+
      '<p>バーには練習中の進み具合も含みます。同じテーマの判定は完了日ごとに1回。収録テーマをすべて確認した学年に戻した場合も、別の日に復習してから次へ進みます。計算、かな・漢字の読み、英単語のつづりなどは、慣れると少しずつ自分で入力します。これらのテーマは別々の日に2回以上、自力で入力できてから確認済みにします。英語のお手本を写した解答は練習として記録します。ヒント・選び直し・表示から0.45秒未満の回答は自力正解に数えません。習った内容は1・3・7・30・90日後を目安に復習します。</p>'+
      [...new Set([...Object.keys(b.memory),...Object.keys(b.records).filter(id=>b.records[id].prior)])].map(id=>{
        const m=b.memory[id]||{},rec=b.records[id];
        return '<p>'+names[M.byId[id].k]+' ・ '+T[id].title+'　'+(rec?.prior&&!rec.days?'前の記録あり・たしかめ待ち':rec?.misses>=3?'一緒に確認':m.needsHelp?'もう一度':
          m.step>=3?'後日の復習もクリア':rec?.passed?'先へ進み、復習中':m.step?'別の日に自力正解':'次の確認待ち')+'</p>';
      }).join('')+'</details>'+curriculum(b)+'</section>';
  }
  const priorParents=parents;
  parents=function(){
    studio.stop();
    timer.start(null);currentRoot=null;quiet();priorParents();
    app.insertAdjacentHTML('afterbegin',panel());
    const report=app.querySelector('.mb-report');
    if(report?.prepend){
      const back=app.querySelector('[onclick="home()"]');
      if(back)report.prepend(back);
      GardenFilePanel.bind(report);
      GardenVoiceSettings.bind(report);
      GardenOffline.bind(report);
      window.scrollTo?.(0,0);
    }
  };
  document.addEventListener?.('visibilitychange',()=>{
    if(document.hidden)return timer.stop();
    if(view!=='month'||owner!==person()||!currentRoot?.isConnected)return;
    const q=currentRoot.querySelector('.pace-quiz')?P.current(book()):
      currentRoot.querySelector('.mb-lesson .mb-meta')&&book()?.current?.phase==='ask'?book().current.q:null;
    if(q&&!q.right)timer.start(q);
  });
  const studio=GardenStudioUI({openPage,voiceOn,quiet,returnLesson:showLesson,
    inView:el=>view==='month'&&owner===person()&&currentRoot?.contains(el)});
  const priorWelcome=showWelcome;
  showWelcome=function(){studio.stop();return priorWelcome()};
  const pace=GardenPaceUI({openPage,button,title,back,begin,validBook,voiceOn,clock,counting,answerGrid,guardRetry,ico,timer});
  const growth=GardenGrowthUI({openPage,button,title,back,validBook,voiceOn,clock,counting,tapObject,entryPad,bindEntry,entryValue,ico,names});
  document.querySelector('#parent').onclick=parents;
  if(view==='home')home();
})();
