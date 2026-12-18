/* Child view: a single primary action, no need to configure a book or choose a subject. */
(() => {
  'use strict';
  if (typeof learningCycle!=='function'||typeof LearningPath==='undefined')return;
  const M=LearningPath,T=PathTopics,A=RainbowArt;
  const ico={m:A.seed,j:A.book,e:A.sun,s:A.flower(0),g:A.shop};
  const names={m:'算数',j:'国語',e:'英語',s:'理科',g:'社会'};
  const bands=['入門（就学前）','小1','小2','小3','小4','小5','小6'];
  const voiceOn=()=>data.sound&&!data.noListening&&'speechSynthesis' in window;
  const quiet=()=>{if('speechSynthesis'in window)speechSynthesis.cancel()};
  const button=(action,label,cls='mb-main',attrs='')=>'<button type="button" data-month="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
  const clock=()=>Date.now();
  let owner,shownAt=0,say='',voice='',currentRoot,renderNumber=0;
  const book=()=>person().learningPath;
  const validBook=()=>{const b=M.migrate(person());return M.valid(b)?b:null};
  const blossom=(visit)=>RainbowWorld.flowers[visit%4];
  const forOlder=b=>Math.max(b.levels.m,b.levels.j)>=3;
  function goal(b){
    if(!forOlder(b))return '';
    const g=game();
    const items=SHOP.filter(s=>s.cost>0&&!g.owned.includes(s.id));
    const item=items.find(s=>s.id==='cap')||items.sort((a,b)=>a.cost-b.cost).find(s=>s.cost>g.coins)||items[0];
    if(!item)return '';
    const left=item.cost-g.coins;
    return '<p class="mb-goal">きせかえやさんで '+esc(item.name)+(left>0?'まで あと'+left+'コイン':'が えらべるよ')+'</p>';
  }
  // Only the visit number drives the next bud. There is no calendar expiry.
  function nextBud(visit){
    return '<span class="mb-bud bud-'+visit%4+'" aria-hidden="true"><i></i></span>';
  }
  function bouquet(n){
    return '<div class="mb-bouquet" role="img" aria-label="そだてた おはな '+n+'ほん">'+
      Array.from({length:n},(_,i)=>'<span>'+A.flower(i%4)+'</span>').join('')+'</div>';
  }
  function control(b){
    const p=M.progress(b),action=b.current||p.slot?'つづきから':'きょうの がくしゅう';
    return '<div class="mb-entry">'+button('start','<span>'+A.book+'</span><strong>'+action+'</strong><span>→</span>')+
      '<div class="mb-promise">'+nextBud(p.visit)+'<span>'+blossom(p.visit)+'を さかせよう！</span><b>🪙 ＋8</b></div>'+
      (p.visit?'<div class="path-total">いままでに そだてた おはな　'+p.visit+'ほん</div>':'')+'</div>';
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
  function counting(task,state,showAll=false,help=false){
    return '<div class="mb-counts">'+task.touch.map(([icon,n],row)=>{
      const order=M.marks(state,row,n),all=Array.from({length:n},(_,i)=>i);
      const unmarked=all.filter(i=>!order.includes(i));
      if(showAll)order.push(...unmarked);
      const items=all.map(i=>{
        const step=order.indexOf(i)+1;
        const next=help&&i===unmarked[0]&&!step;
        const label=icon+(step?'、'+step+'ばんめ':'を かぞえる');
        return button('count','<span>'+icon+'</span><b>'+(step||'')+'</b>',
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
    if(voiceOn())speak(japaneseNumber(n));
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
      if(token===renderNumber&&view==='month'&&book()?.current?.q===q)
        buttons.forEach(el=>el.disabled=false);
    },left);
  }
  // A touch keypad keeps the prompt in view. Always accept hardware-keyboard input too.
  function entryPad(q,t){
    const number=q.input==='number';
    let symbols='1234567890';
    if(!number){
      const chars=new Set(t.answer.toLowerCase());
      const needed=Math.min(10,chars.size+3);
      for(let i=0;chars.size<needed&&i<26;i++)chars.add('abcdefghijklmnopqrstuvwxyz'[(q.seed+i*7)%26]);
      symbols=[...chars].sort().join('');
    }
    const keys=[...symbols].map(s=>button('key',s,'path-key','data-key="'+s+'"')).join('');
    const erase=button('key','⌫','path-key erase','data-key="back" aria-label="ひとつ けす"');
    return '<div class="path-try"><input id="path-answer" inputmode="none" autocorrect="off" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="24" aria-label="こたえ" placeholder="'+
      (number?'数字でこたえる':'文字をならべよう')+'">'+button('check','決定')+'</div>'+
      '<div class="path-pad" aria-label="こたえのキー">'+keys+erase+'</div>';
  }
  function showLesson(){
    const b=book(),c=b.current,p=M.progress(b),id=c.q?.id||c.id;
    const lesson=T[id],guide=lesson.guide,preview=c.phase==='guide'||c.phase==='reveal';
    const section=c.support&&(preview||id===c.bridge)?'にわっちと いっしょに':preview?'にわっちの おてほん':c.q.review?'おもいだそう':c.mixed?'おさらい':'やってみよう';
    let html='<div class="mb-top">'+back()+'<span>'+(p.visit+1)+'かいめ ・ '+(p.slot+1)+' / '+p.subjects.length+' レッスン</span></div>'+
      '<article class="mb-lesson"><div class="mb-meta"><i>'+ico[c.kind]+'</i><span>'+M.labels[c.kind]+'　'+lesson.title+'</span></div>';
    let actions='',feedback='';
    say='';voice='';
    const audio=voiceOn()?button('listen','🔊 きく','mb-soft'):'';
    html+='<div class="mb-section">'+(preview?'<div class="mb-teacher">'+petArt(FRIENDS[0],false)+'</div>':'')+section+'</div>';
    if(preview){
      const reveal=c.phase==='reveal';
      const picture=guide.touch?counting(guide,c,reveal):reveal?guide.after:guide.art;
      html+=title(guide.touch&&reveal?'ぜんぶで いくつ？':guide.lead)+'<div class="mb-visual">'+picture+'</div>';
      if(reveal)html+='<p class="mb-why">'+guide.why+'</p>';
      actions=button('next',reveal?'やってみる →':guide.action);
      say=reveal?guide.why:guide.lead;
      if(c.kind==='e'&&reveal)voice=id==='talk'?'How old are you? I’m nine.':lesson.make(0).voice||'';
    }else{
      const t=M.question(b),q=c.q,right=c.phase==='right';
      const picture=t.touch?counting(t,q,right,q.help):
        right&&t.solution?'<div class="mb-solution">'+esc(t.solution)+'</div>':
        q.help&&t.hintArt?t.hintArt:t.art;
      const column=q.input==='number'&&!q.help&&!right&&id==='diff1000';
      const vertical=column?t.art.match(/(\d+) − (\d+)/):null;
      const detail=vertical?'<div class="path-column"><div>'+vertical[1]+'</div><div>− '+vertical[2]+'</div></div>':picture;
      html+=title(t.text)+'<div class="mb-visual">'+detail+'</div>';
      const long=t.choices.some(x=>Array.from(x).length>4);
      if(q.input&&!right&&!q.help){
        html+=entryPad(q,t);
      }else html+='<div class="mb-answers'+(long?' mb-long':'')+'">'+t.choices.map((s,i)=>{
        const chosen=right&&s===t.answer,miss=q.wrong.includes(i);
        return button('answer',esc(s),'mb-choice'+(chosen?' win':'')+(miss?' miss':''),
          'data-i="'+i+'" '+(right||miss?'disabled':''));
      }).join('')+'</div>';
      let hint=t.hint;
      if(q.note==='ten')hint='じゅうの くらいを もういちど。10を かりた あと、ひとつ へらしたかな？';
      if(q.note==='border')hint='ふちの長さを数えていないかな？ 中のマスを、たて × 横で数えてみよう。';
      if(q.wrong.length>=t.choices.length-1)hint+=' こたえは「'+t.answer+'」。おしてみよう。';
      if(right){
        const praise=['できたね！','そのとおり！','みつけたね！'];
        feedback='✓ '+(t.why||(q.help?'いっしょに できたね！':praise[(p.visit+c.n-1)%praise.length]));
        actions=button('next','つぎへ →');
      }else{
        if(q.help)feedback=hint;
        else actions=button('hint','ヒント','mb-soft');
      }
      say=feedback||(t.art.includes('mb-text')&&!id.startsWith('kanji')?t.art.replaceAll('<br>','。').replace(/<[^>]*>/g,'')+'。':'')+t.text;
      if(!feedback)voice=t.voice;
      if(t.touch&&!feedback)say+=' えを さわって かぞえてみよう。';
    }
    html+='<div class="mb-feedback" role="status">'+esc(feedback)+'</div><div class="mb-actions">'+audio+actions+'</div></article>';
    openPage(html);
    if(c.phase==='ask'){
      if(!c.q.help)shownAt=clock();
      const input=currentRoot.querySelector('#path-answer');
      if(input)input.value=c.q.draft||'';
      guardRetry(c.q);
    }
    if(!c.q||c.phase!=='right')speakStep();
  }
  function begin(){
    const b=validBook();
    if(!b){
      openPage(back()+title('きろくを たしかめよう')+'<p>学習記録を読み込めません。記録は上書きしていません。おうちの方へお知らせください。</p>');return;
    }
    person().learningPath=b;
    M.start(b,todayKey());save();showLesson();
  }
  function reward(result) {
    if(!result.end)return;
    const w=person().rainbow=RainbowWorld.read(person().rainbow);
    game().coins+=8;person().flowers=Number(person().flowers||0)+1;
    RainbowWorld.grow(w,(result.visit-1)%4);
  }
  function finishStep(result,task){
    const b=book(),v=result.visit;
    if(!result.end){
      const p=M.progress(b),l=M.outline(b,todayKey());
      const tip=task.solution?'<div class="mb-tip"><b>'+esc(task.solution)+'</b><br>'+esc(task.why)+'</div>':'';
      openPage('<article class="mb-lesson mb-between"><i class="mb-medal">'+(p.slot===1?A.water:A.sun)+'</i>'+
        title(p.slot===1?'おみずを あげたよ！':'おひさまが でたよ！')+tip+
        '<p>あと '+(p.subjects.length-p.slot)+'つで '+blossom(v-1)+'が さくよ</p>'+
        button('start','つぎは '+M.labels[l.kind]+' →')+'</article>'+back());
      if(voiceOn())speak('あと '+(p.subjects.length-p.slot)+'つ。つぎは '+M.labels[l.kind]+'！');
      return;
    }
    const name=blossom(v-1),line=name+'が さいたよ！';
    const next=('<div class="mb-promise">'+nextBud(v)+'<span>つぎは '+blossom(v)+'の つぼみ</span></div>');
    const hero='<div class="mb-celebrate"><span class="mb-teacher">'+petArt(FRIENDS[0],false)+'</span>'+
      '<i class="mb-medal">'+A.flower((v-1)%4)+'</i></div>';
    openPage('<article class="mb-lesson mb-end">'+hero+
      title(result.milestone?v+'かい できたよ！':line)+
      (result.milestone?'<p class="path-bunch">'+line+' <span>はなたば '+v/20+'こめ！</span></p>'+bouquet(20):'')+
      '<p class="mb-gift"><span>ぜんぶで '+v+' かい</span><span>おはな ＋1</span><span>🪙 ＋8</span></p>'+
      button('home','さいた はなを みにいく →')+next+goal(b)+
      '<div class="mb-actions">'+button('start','もう 1かい すすむ','mb-soft')+'</div></article>');
    if(voiceOn())speak((result.milestone?v+'かい できたよ！ ':'')+line+' にわで みてみよう！');
  }
  app.addEventListener('keydown',e=>{
    if(e.target.id==='path-answer'&&e.key==='Enter'&&!e.isComposing){
      e.preventDefault();currentRoot.querySelector('[data-month="check"]')?.click();
    }
  });
  app.addEventListener('input',e=>{
    if(e.target.id==='path-answer'&&view==='month'&&book()?.current?.q?.input){
      book().current.q.draft=e.target.value.slice(0,24);save();
    }
  });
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
    const c=b.current;if(!c)return;
    if(a==='listen')return speakStep();
    if(a==='count')return tapObject(b,el);
    if(a==='key'&&c.phase==='ask'&&c.q.input&&!c.q.help){
      const input=currentRoot.querySelector('#path-answer');
      input.value=(el.dataset.key==='back'?input.value.slice(0,-1):input.value+el.dataset.key).slice(0,24);
      input.dispatchEvent(new Event('input',{bubbles:true}));
      return;
    }
    if(a==='hint'&&c.phase==='ask'){c.q.help=true;save();return showLesson()}
    if(a==='next'&&c.phase!=='ask'){M.next(b);save();return showLesson()}
    if(!['answer','check'].includes(a)||c.phase!=='ask')return;
    const task=M.question(b),date=todayKey();
    const value=a==='check'?currentRoot.querySelector('#path-answer').value.trim():Number(el.dataset.i);
    if(value==='')return currentRoot.querySelector('#path-answer').focus();
    const success=M.answer(b,value,date,clock()-shownAt>=450);
    if(!success)c.q.retryUntil=clock()+800;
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
      },task.solution?3300:1100);
    }
  });
  const priorRefresh=refresh;
  refresh=function(){
    priorRefresh();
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
    if(!b)return '<p>学習記録を読み込めません。バックアップをご確認ください。</p>';
    const date=todayKey(),r=M.report(b,date),p=M.progress(b);
    const c=b.current||M.outline(b,date);
    const opt=(v,label,selected)=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+label+'</option>';
    const choice=k=>'<label>'+names[k]+'<select id="mb-'+k+'">'+bands.map((s,i)=>i>=M.base(k)?opt(i,s,b.levels[k]):'').join('')+'</select></label>';
    const weak=r.weak?'一緒に試すなら「'+T[r.weak].title+'」。'+esc(T[r.weak].guide.why):'くり返し助けが必要なテーマはまだありません。';
    const rows=M.kinds.map(k=>{
      const on=M.wide(b)||M.base(k)===0,list=M.scope(b,k),passed=list.filter(id=>M.mastered(b,id)).length;
      const topic=c.kind===k?c.id:list.find(id=>!M.mastered(b,id));
      const info=!on?(b.mode==='auto'?'算数か国語が小3に進むと開始':'お休み中'):
        M.finished(b,k)?'小6の収録テーマを終えて復習中':T[topic]?.title||'復習中';
      return '<li><b>'+names[k]+'</b><span>'+(!on?'―':bands[b.levels[k]])+'</span><small>'+info+'</small>'+
        (on?'<progress max="1" value="'+M.progressShare(b,k)+'" aria-label="'+names[k]+'の進み具合"></progress><small>'+passed+' / '+list.length+'テーマ習得</small>':'')+'</li>';
    }).join('');
    return '<section class="panel mb-report"><h2>'+esc(gardenName())+'の学習記録</h2>'+
      (b.recovered?'<p role="status">以前の記録に一部読めない箇所があり、確認できた分を引き継ぎました。元の記録とごほうびは残っています。</p>':'')+
      '<b>これまでに '+p.visit+'回 ・ '+b.lessons+'レッスン</b>'+
      '<p>次は '+names[c.kind]+'「'+esc(c.title)+'」</p>'+
      '<ul class="path-grades">'+rows+'</ul>'+
      '<p>直近7日間　'+r.days+'日・'+r.questions+'問 ／ 後日の自力正解 '+(r.checks?r.passed+' / '+r.checks:'記録待ち')+'</p><p>'+weak+'</p>'+
      '<details><summary>教科ごとの開始位置・設定</summary>'+
      '<p>今の学年目安を教科ごとに調整できます。進み具合は教科別に保存します。新しい設定は次のレッスンから、教科の組み合わせは次の回からです。</p>'+
      M.kinds.map(choice).join('')+'<label>理科と社会<select id="path-mode">'+
      opt('auto','算数か国語が小3から自動で開始',b.mode)+opt('five','今から含める',b.mode)+opt('three','お休みする',b.mode)+'</select></label>'+
      button('settings','この設定を保存')+
      '<p>月20回ほどで約1か月分を想定しています。実際の進みは理解度で変わります。学年は収録教材の目安で、学校の全範囲や学力を認定するものではありません。従来の5問練習の設定とは別です。</p></details>'+
      '<p id="mb-status" role="status"></p>'+
      '<details><summary>テーマごとの確認状況</summary>'+
      '<p>バーには練習中の進み具合も含みます。同じテーマの判定は完了日ごとに1回。収録テーマをすべて習得した学年に戻した場合も、別の日に復習してから次へ進みます。ヒント・選び直し・表示から0.45秒未満の回答は自力正解に数えません。習った内容は1・3・7・30・90日後を目安に復習します。</p>'+
      [...new Set([...Object.keys(b.memory),...Object.keys(b.records).filter(id=>b.records[id].prior)])].map(id=>{
        const m=b.memory[id]||{},rec=b.records[id];
        return '<p>'+names[M.byId[id].k]+' ・ '+T[id].title+'　'+(rec?.prior&&!rec.days?'前の記録あり・たしかめ待ち':rec?.misses>=3?'一緒に確認':m.needsHelp?'もう一度':
          m.step>=3?'後日の復習もクリア':rec?.passed?'先へ進み、復習中':m.step?'別の日に自力正解':'次の確認待ち')+'</p>';
      }).join('')+'</details></section>';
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
