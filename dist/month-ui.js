/* Child view: a single primary action, no need to configure a book or choose a subject. */
(() => {
  'use strict';
  if (typeof learningCycle!=='function'||typeof MonthPlan==='undefined')return;
  const M=MonthPlan,T=MonthTopics,A=RainbowArt;
  const ico={m:A.seed,j:A.book,e:A.sun,s:A.flower(0),g:A.shop};
  const names={m:'算数',j:'国語',e:'英語',s:'理科',g:'社会'};
  const bands=['はじめの一歩（幼児目安）','基礎（小1〜2目安）','発展（小3〜4目安）'];
  const voiceOn=()=>data.sound&&!data.noListening&&'speechSynthesis' in window;
  const quiet=()=>{if('speechSynthesis'in window)speechSynthesis.cancel()};
  const button=(action,label,cls='mb-main',attrs='')=>'<button type="button" data-month="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
  const clock=()=>Date.now();
  let owner,shownAt=0,say='',voice='',currentRoot,renderNumber=0;
  const book=()=>person().monthBook;
  const validBook=()=>M.valid(book())?book():null;
  function meter(n){
    return '<div class="mb-meter" role="img" aria-label="'+n+'回 おわったよ。ぜんぶで20回">'+
      Array.from({length:20},(_,i)=>'<i class="'+(i<n?'on':i===n?'now':'')+'"></i>').join('')+'</div>';
  }
  function control(b){
    const p=M.progress(b),finished=p.complete,resume=!!(b.current||p.slot);
    const action=finished?'ひとつきの きろく':resume?'つづきから':'きょうの がくしゅう';
    return '<div class="mb-entry">'+button('start','<span>'+A.book+'</span><strong>'+action+'</strong><span>→</span>')+
      '<div class="mb-progress">'+meter(p.visit)+'<b>'+p.visit+' / 20 かい</b></div></div>';
  }
  // Keep the existing garden actions, keyboard controls and reward handlers intact.
  const hostHome=home;
  home=function(){
    currentRoot=null;hostHome();
    const scene=app.querySelector('.rw-home');
    if(!scene?.querySelector('.rw-land')?.after)return;
    const b=validBook()||M.create(M.defaults(person()));
    const land=scene.querySelector('.rw-land');
    const more=document.createElement('details');
    more.className='mb-more';
    more.innerHTML='<summary>'+(learningCycle().pending?'ごほうびの タイル ・ ':'')+'にわで あそぶ ・ いつもの れんしゅう</summary>';
    // Preserve DOM order and listeners, including the old 5-question sessions.
    while(land.nextElementSibling)more.append(land.nextElementSibling);
    while(scene.nextElementSibling)more.append(scene.nextElementSibling);
    land.insertAdjacentHTML('afterend',control(b));
    scene.after(more);
    scene.setAttribute('aria-label','きょうの がくしゅう');
    // Both shortcuts also exist in the garden menu. Only show a ready reward.
    land.querySelector('.rw-secret')?.remove();
    if(!learningCycle().pending){
      land.querySelector('.rw-egg')?.remove();
      scene.querySelector('.rw-bubble').textContent=person().name+'、いっしょに やろう！';
    }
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
    owner=person();view='month';session=null;englishSession=null;practiceContinuation=null;
    cancelAutoNext();timingStop();leaveQuizScreen();quiet();
    app.innerHTML='<section class="mb-page">'+html+'</section>';
    currentRoot=app.querySelector('.mb-page');renderNumber++;
    window.scrollTo?.(0,0);
    currentRoot?.querySelector('h1')?.focus?.({preventScroll:true});
  }
  const back=()=>button('home','← にわへ','mb-soft');
  const title=t=>'<h1 tabindex="-1">'+t+'</h1>';
  function speakStep(){
    if(!voiceOn())return;
    if(voice)englishSay(voice);else if(say)speak(say);
  }
  function showLesson(){
    const b=book(),c=b.current,p=M.progress(b),id=c.q?.id||c.id;
    const lesson=T[id],guide=lesson.guide,preview=c.phase==='guide'||c.phase==='reveal';
    const section=preview?'にわっちの おてほん':c.q.review?'おもいだそう':c.mixed?'おさらい':'やってみよう';
    let html='<div class="mb-top">'+back()+'<span>'+(p.visit+1)+'かいめ ・ '+(p.slot+1)+' / '+p.subjects.length+' レッスン</span></div>'+
      '<article class="mb-lesson"><div class="mb-meta"><i>'+ico[c.kind]+'</i><span>'+M.labels[c.kind]+'　'+lesson.title+'</span></div>';
    let actions='',feedback='';
    say='';voice='';
    const audio=voiceOn()?button('listen','🔊 きく','mb-soft'):'';
    html+='<div class="mb-section">'+(preview?'<div class="mb-teacher">'+petArt(FRIENDS[0],false)+'</div>':'')+section+'</div>';
    if(preview){
      const reveal=c.phase==='reveal';
      html+=title(guide.lead)+'<div class="mb-visual">'+(reveal?guide.after:guide.art)+'</div>';
      if(reveal)html+='<p class="mb-why">'+guide.why+'</p>';
      actions=button('next',reveal?'やってみる →':guide.action);
      say=reveal?guide.why:guide.lead;
      if(c.kind==='e'&&reveal)voice=id==='talk'?'How old are you? I’m nine.':lesson.make(0).voice;
    }else{
      const t=M.question(b),q=c.q,right=c.phase==='right';
      html+=title(t.text)+'<div class="mb-visual">'+t.art+'</div>';
      const long=t.choices.some(x=>Array.from(x).length>4);
      html+='<div class="mb-answers'+(long?' mb-long':'')+'">'+t.choices.map((s,i)=>{
        const chosen=right&&s===t.answer,miss=q.wrong.includes(i);
        return button('answer',esc(s),'mb-choice'+(chosen?' win':'')+(miss?' miss':''),
          'data-i="'+i+'" '+(right||miss?'disabled':''));
      }).join('')+'</div>';
      let hint=t.hint;
      if(q.note==='ten')hint='じゅうの くらいを もういちど。10を かりた あと、ひとつ へらしたかな？';
      if(q.note==='border')hint='ふちの長さを数えていないかな？ 中のマスを、たて × 横で数えてみよう。';
      if(q.wrong.length>=t.choices.length-1)hint+=' こたえは「'+t.answer+'」。おしてみよう。';
      if(right){
        feedback='✓ '+(q.help?'いっしょに できたね！':'できたね！');
        actions=button('next','つぎへ →');
      }else{
        if(q.help)feedback=hint;
        else actions=button('hint','ヒント','mb-soft');
      }
      say=feedback||(t.art.includes('mb-text')?t.art.replaceAll('<br>','。').replace(/<[^>]*>/g,'')+'。':'')+t.text;
      if(!feedback)voice=t.voice;
    }
    html+='<div class="mb-feedback" role="status">'+esc(feedback)+'</div><div class="mb-actions">'+audio+actions+'</div></article>';
    openPage(html);
    if(c.phase==='ask'&&!c.q.help)shownAt=clock();
    if(!c.q||c.phase!=='right')speakStep();
  }
  function begin(){
    if(book()&&!validBook()){
      openPage(back()+title('きろくを たしかめよう')+'<p>月コースを読み込めません。記録は上書きしていません。おうちの方へお知らせください。</p>');return;
    }
    const b=person().monthBook??=M.create(M.defaults(person()));
    if(b.done.length===50)return summary(b);
    M.start(b,todayKey());save();showLesson();
  }
  function reward(result) {
    if(!result.end)return;
    const w=person().rainbow=RainbowWorld.read(person().rainbow);
    game().coins+=8;person().flowers=Number(person().flowers||0)+1;
    RainbowWorld.grow(w,(result.visit-1)%4);
  }
  function finishStep(result,task){
    const b=book();
    if(!result.end){
      const p=M.progress(b),l=M.outline(b);
      openPage('<article class="mb-lesson"><i class="mb-medal">'+A.seed+'</i>'+
        title('ひとつ できたね！')+'<p>こたえは「'+esc(task.answer)+'」</p>'+
        '<p>'+p.slot+' / '+p.subjects.length+' レッスン</p>'+
        button('start','つぎは '+M.labels[l.kind]+' →')+'</article>'+back());
      return;
    }
    const last=b.done.at(-1);
    openPage('<article class="mb-lesson"><i class="mb-medal">'+A.flower((result.visit-1)%4)+'</i>'+
      title(result.complete?'20かい できたよ！':'きょうの ぶん、できたよ！')+
      '<p>こたえは「'+esc(task.answer)+'」</p>'+meter(result.visit)+
      '<p>'+result.visit+' / 20 かい　・　おはな ＋1　<span style="white-space:nowrap">🪙 ＋8</span></p>'+
      (last.again?'<p>つぎも いっしょに やってみよう。</p>':'')+
      button('home','にわへ もどる')+'<div class="mb-actions">'+button('start',result.complete?'きろくを みる':'もう 1かい すすむ','mb-soft')+'</div></article>');
  }
  function summary(b){
    const r=M.report(b,todayKey());
    openPage('<article class="mb-lesson"><i class="mb-medal">'+A.rainbow+'</i>'+title('ひとつきの はなたば')+
      meter(20)+'<p>20かい・50レッスン　できたよ！</p><p>おぼえていた テーマ　'+r.steady+'こ</p>'+
      button('home','にわへ もどる')+'<div class="mb-actions">'+button('replay','おさらいの たびへ','mb-soft')+'</div></article>');
  }
  app.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-month]');
    if(!el||el.disabled||!app.contains(el))return;
    const a=el.dataset.month;
    if(view==='home'&&a==='start')return begin();
    if(view==='parent'&&a==='settings')return configure();
    if(view!=='month'||owner!==person()||!currentRoot?.contains(el))return;
    if(a==='home')return home();
    if(a==='start')return begin();
    const b=validBook();if(!b)return;
    if(a==='replay'&&b.done.length===50){
      person().monthBook=M.create({...b.levels,wide:b.wide},b);save();return begin();
    }
    const c=b.current;if(!c)return;
    if(a==='listen')return speakStep();
    if(a==='hint'&&c.phase==='ask'){c.q.help=true;save();return showLesson()}
    if(a==='next'&&c.phase!=='ask'){M.next(b);save();return showLesson()}
    if(a!=='answer'||c.phase!=='ask')return;
    const task=M.question(b),date=todayKey();
    const success=M.answer(b,Number(el.dataset.i),date,clock()-shownAt>=450);
    const result=success&&M.conclude(b,date);
    if(result)reward(result);
    save();
    if(result)return finishStep(result,task);
    showLesson();
    // The same button remains available to proceed manually. Ignore stale callbacks.
    if(success){
      const token=renderNumber;
      setTimeout(()=>{
        if(!document.hidden&&view==='month'&&b===book()&&token===renderNumber&&c.phase==='right'){
          M.next(b);save();showLesson();
        }
      },1900);
    }
  });
  const priorRefresh=refresh;
  refresh=function(){
    priorRefresh();
    if(view==='month'&&person()===owner&&currentRoot?.querySelector('.mb-meta')&&validBook()?.current)showLesson();
  };
  function configure(){
    const b=validBook()||M.create(M.defaults(person()));
    if(book()&&!validBook())return;
    const levels=Object.fromEntries(['m','j','e'].map(k=>[k,Number(document.querySelector('#mb-'+k).value)]));
    if(!Object.values(levels).every(n=>[0,1,2].includes(n)))return;
    const wide=document.querySelector('#mb-wide').checked;
    person().monthBook=M.configure(b,levels,wide);
    save();parents();document.querySelector('#mb-status').textContent='保存しました。進行中のレッスンはそのままです。';
  }
  function panel(){
    const b=validBook()||M.create(M.defaults(person())),p=M.progress(b),r=M.report(b,todayKey());
    if(book()&&!validBook())return '<p>月コースの記録を読み込めません。バックアップをご確認ください。</p>';
    const locked=!M.canChangeSubjects(b);
    const choice=(k)=>'<label>'+names[k]+'<select id="mb-'+k+'">'+bands.map((s,i)=>'<option value="'+i+'" '+(b.levels[k]===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>';
    const weak=r.weak?'一緒に試すなら「'+T[r.weak].title+'」。'+T[r.weak].guide.why:'今週、くり返し助けが必要なテーマはまだありません。';
    const c=b.current||M.outline(b);
    return '<section class="panel mb-report"><h2>'+esc(person().name)+'さんの月コース'+(b.round>1?'（おさらい）':'')+'</h2>'+
      '<b>'+p.visit+' / 20回　・　'+b.done.length+' / 50レッスン</b>'+meter(p.visit)+
      '<p>'+(p.complete?'1冊終了。次は同じ範囲のおさらいです。':'次は '+names[c.kind]+'「'+esc(c.title)+'」')+'</p>'+
      '<p>直近7日間　'+r.days+'日・'+r.questions+'問 ／ 日をあけた自力正解 '+(r.checks?r.passed+' / '+r.checks:'まだ記録なし')+'</p>'+
      '<p>'+weak+'</p><details><summary>月コースの範囲・明細</summary>'+
      '<p>20回で1冊。月が変わっても続きからです。3教科は算国各20・英10、5教科は算国各16・英8・理社各5。1回2〜3レッスン。正解が続けば短く、つまずいたら練習を追加します。</p>'+
      '<p>このコースは教科別の入門・基礎・発展から選ぶ独立教材です。開始時は従来の学年設定を参考にし、設定がなければ入門から。従来の5問練習の進級、上下限、漢字・くり上がりスイッチは月コースと別です。基礎以上は漢字やくり上がりを含みます。</p>'+
      ['m','j','e'].map(choice).join('')+'<label><input type="checkbox" id="mb-wide" '+(b.wide?'checked ':'')+(locked?'disabled':'')+'> 理科と社会を含める（小3〜4目安）</label>'+
      '<p>'+(locked?'理科・社会の切り替えはこの1冊を終えてからできます。':'理科・社会の切り替えは4レッスン目を始める前までできます。')+'難易度の変更は、次のレッスンから反映します。</p>'+
      button('settings',p.complete?'この範囲でもう一度始める':'月コースの設定を保存')+
      '<p>練習したテーマと確認状況</p><ul>'+Object.keys(b.memory).filter(k=>Object.hasOwn(T,k)).map(id=>{
        const m=b.memory[id];
        return '<li>'+T[id].title+'　'+(m.needsHelp?'もう一度':m.step>=3?'★ 7日以降も自力正解':m.step?'別の日に自力正解':'次の確認待ち')+'</li>';
      }).join('')+'</ul><p>自力正解は初回・ヒントなし・表示から0.45秒以上。確認の目安は1・3・7・30・90日後です。授業範囲の網羅や習得の認定ではありません。5問練習の記録は下にあります。</p></details><p id="mb-status" role="status"></p></section>';
  }
  const priorParents=parents;
  parents=function(){
    currentRoot=null;quiet();priorParents();
    app.insertAdjacentHTML('afterbegin',panel());
    const report=app.querySelector('.mb-report');
    if(report?.prepend){
      const back=app.querySelector('[onclick="home()"]');
      if(back)report.prepend(back);
      window.scrollTo?.(0,0);
    }
  };
  document.querySelector('#parent').onclick=parents;
  if(view==='home')home();
})();
