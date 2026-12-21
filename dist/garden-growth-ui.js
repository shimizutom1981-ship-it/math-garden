
/* The field picker and the short trips share the regular lesson's navigation,
   keypad, counting pictures and sound settings. */
(function(root){
  'use strict';
  root.GardenGrowthUI=function({openPage,button,title,back,validBook,voiceOn,clock,counting,tapObject,entryPad,ico,names}){
    const F=root.GardenGrowth,H=root.GardenTrail,M=root.LearningPath,T=root.PathTopics,G=root.GardenTutor;
    const band=g=>g?'小'+g:'入門';
    const act=(a,label,cls='mb-soft',attrs='')=>button('gro-'+a,label,cls,attrs);
    let shown=0;
    const short=(a,label)=>act(a,label,'gro-link');

    const E=root.GardenExam;
    function examInvite(b){
      if(!E.ready(b)&&b.trip?.type!=='exam')return '';
      const name=b.trip?'ぼうけんの つづき':'にわっちの ぼうけんしけん';
      return '<div class="gro-exam">'+act('exam','<i>'+ico.e+'</i><span>'+name+'</span><small>5もん</small>','gro-ticket')+'</div>';
    }
    function examResult(b,x){
      const count=x.log.filter(q=>q.ok).length;
      const next=x.log.find(q=>!q.ok);
      openPage('<article class="mb-lesson gro-result"><div class="gro-star">'+ico.e+'</div>'+
        title('ぼうけん かんりょう！')+'<p class="mb-gift"><span>ごほうび</span><span>🪙 ＋'+FlowerSettings.practice.exam+'</span></p>'+
        '<p>'+(count?'じぶんで '+count+'もん できたよ！':'さいごまで すすんだね！')+'</p>'+
        (next?'<p class="gro-caption">つぎは「'+esc(T[next.id].title)+'」を<br>いっしょに やろう。</p>':'<p>ぜんぶ できたね！</p>')+
        act('discard','にわへ もどる','mb-main')+'</article>');
    }
    function examReport(b){
      const r=b.exam;
      const last=r?'<p>'+esc(r.date)+'　'+r.at+'回目の冒険 ・ 自力で '+r.log.filter(i=>i.ok).length+' / 5問</p><ul>'+
        r.log.map(q=>'<li>'+esc(T[q.id].title)+(q.applied?'（応用）':q.entry?'（入力）':'')+'　'+
          (q.ok?'自力で正解':q.help?'ヒントと一緒に':'もう一度確認')+'</li>').join('')+'</ul>':'';
      return '<details class="gro-report"><summary>にわっちの冒険試験</summary>'+
        '<p>学習5回ごとに、今までの内容から5問。復習、文章題、自分で入力する問題、苦手に近い問題、応用を組み合わせます。参加は自由で、ヒントを使っても最後にコインをもらえます。学年の進み具合は変わりません。</p>'+
        (last||'<p>まだ冒険の記録はありません。</p>')+'</details>';
    }
    function invite(b){
      return examInvite(b)+'<div class="gro-links">'+short('garden','まなびの にわ')+
        (b.trip?.type==='exam'?'':short('forest',b.trip?'もりの つづき':'ちからだめしの もり'))+'</div>';
    }
    function tabs(b,k,action){
      return '<nav class="gro-tabs" aria-label="きょうか">'+M.kinds.filter(s=>F.enabled(b,s)).map(s=>
        act(action,'<i>'+ico[s]+'</i>'+M.labels[s],'gro-tab','data-subject="'+s+'" aria-pressed="'+(s===k)+'"')).join('')+'</nav>';
    }

    // One plant for each theme. The label and the silhouette both distinguish
    // stages, even without colour. These illustrations use no downloaded assets.
    const art=F.steps.map((name,i)=>{
      const leaves='<path d="M34 53Q36 39 33 30" stroke="#468052" stroke-width="4" fill="none" stroke-linecap="round"/>'+
        '<path fill="#66a457" d="M34 46Q15 50 11 32Q28 29 34 46"/>'+
        '<path fill="#88bc59" d="M34 40Q38 24 56 30Q53 43 34 40"/>';
      const bloom=i===2?'<path d="M33 32Q14 29 23 11L30 15L34 8L38 15L45 11Q51 30 33 32" fill="#e98c72"/><path d="M20 23L33 27L47 23Q36 43 20 23" fill="#589b51"/>':
        i===3?Array.from({length:6},(_,j)=>'<ellipse cx="34" cy="10" rx="7" ry="9" fill="#fa987d" transform="rotate('+60*j+' 34 20)"/>').join('')+
          '<circle cx="34" cy="20" r="8" fill="#ffdb62"/><circle cx="31" cy="17" r="2" fill="#fff2ac"/>':
        i===4?'<path d="M33 13Q34 9 30 4" stroke="#804526" stroke-width="3" fill="none"/><path d="M34 9Q40 -2 50 5Q47 12 34 9" fill="#4d9452"/>'+
          '<path d="M34 12C52 4 53 26 39 34L34 33L29 34C15 26 16 4 34 12" fill="#dc5c42"/><ellipse cx="26" cy="17" rx="3" ry="4" fill="#ffbea2"/>':'';
      return '<svg viewBox="0 0 68 63" aria-hidden="true"><ellipse cx="34" cy="54" rx="26" ry="6" fill="#dbc4a0"/>'+
        '<path d="M12 54Q24 41 55 54" fill="#b4855b"/>'+
        (i?(i===1?'<g transform="translate(0 6)">'+leaves+'</g>':leaves+bloom):
          '<path d="M25 43Q21 32 42 30Q46 48 30 47Z" fill="#a4663d"/><path d="M28 39Q31 35 37 34" stroke="#e3bc80" stroke-width="3" fill="none" stroke-linecap="round"/>')+'</svg>';
    });
    const legend=()=>'<div class="gro-legend">'+F.steps.map((s,i)=>'<span>'+art[i]+s+'</span>').join('')+'</div>';
    function gained(b,id){
      if(!id)return '';
      const i=F.stage(b,id);
      const line=['','ふたばが でたよ','つぼみが ついたよ','おはなが さいたよ','みが なったよ'][i];
      return '<div class="gro-gain" role="status">'+art[i]+'<span>「'+esc(T[id].title)+'」<br>'+line+'</span></div>';
    }
    function garden(b,k,key){
      k=k||b.recent.at(-1)?.kind||'m';
      if(!M.kinds.includes(k)||!F.enabled(b,k))k='m';
      const last=b.recent.slice().reverse().find(l=>l.kind===k);
      key=key||F.fieldOf[last?.id];
      const f=F.fields[key]?.k===k?F.fields[key]:F.list(k)[0];
      const g=F.position(b,f);
      const stats=F.planted(b,f.topics);
      const beds=f.bands.map(n=>{
        const items=F.within(f,n).map(id=>{
          const i=F.stage(b,id);
          return '<li>'+button('gc-open','<i>'+art[i]+'</i><span><b>'+esc(T[id].title)+'</b><small>'+F.steps[i]+'</small></span><em>▶ じゅぎょう</em>',
            'gro-plant','data-topic="'+id+'"')+'</li>';
        }).join('');
        return '<details class="gro-bed" '+(n===g||F.within(f,n).some(id=>F.stage(b,id))?'open':'')+'><summary>'+band(n)+(n===g?' ・ いまの ところ':'')+'</summary><ul>'+items+'</ul></details>';
      }).join('');
      openPage('<div class="mb-top">'+back()+short('forest',b.trip?'もりの つづき':'ちからだめしの もり')+'</div>'+
        '<article class="mb-lesson gro-garden">'+title('まなびの にわ')+legend()+
        '<p class="gro-caption">ひとりで できると はなが さくよ。<br>べつの ひに つかえると みが なるよ！</p>'+
        tabs(b,k,'garden')+'<div class="gro-choose">'+F.list(k).map(item=>
          act('garden',item.title,'gro-tag','data-field="'+item.key+'" data-subject="'+k+'" aria-pressed="'+(item===f)+'"')).join('')+'</div>'+
        '<div class="gro-bed-title">'+f.title+'<small>おはな '+stats[3]+' ・ みのり '+stats[4]+'</small></div>'+beds+
        '<div class="mb-actions">'+(b.trip?'':act('place','ここで ちからだめし','mb-soft','data-field="'+f.key+'"'))+back()+'</div></article>');
    }
    function growthReport(b){
      const active=Object.keys(b.memory);
      const recent=active.filter(id=>b.memory[id].issue).sort((a,z)=>b.memory[z].issue.day-b.memory[a].issue.day).slice(0,4);
      const help=recent.map(id=>{
        const issue=b.memory[id].issue;
        return '<li>'+esc(T[id].title)+'　'+esc(GardenReview.notes[issue.key])+'。'+
          (issue.resolved?'小さな確認はできました。次は似た問題で確かめます。':
           issue.pre?'次に「'+esc(T[issue.pre].title)+'」を短く復習します。':'もう一度、別の問題で確かめます。')+'</li>';
      }).join('');
      const labels=F.meaning.map((s,i)=>'<li><strong>'+F.steps[i]+'</strong>　'+s+'</li>').join('');
      const rows=M.kinds.map(k=>{
        const fields=F.list(k).map(f=>{
          const touched=f.topics.filter(id=>F.stage(b,id)>0);
          if(!touched.length)return '';
          const states=touched.map(id=>'<li>'+esc(T[id].title)+'　<b>'+F.steps[F.stage(b,id)]+'</b></li>').join('');
          return '<details><summary>'+f.title+'　'+touched.length+' / '+f.topics.length+'テーマ</summary><ul>'+states+'</ul></details>';
        }).join('');
        return fields?'<h3>'+names[k]+'</h3>'+fields:'';
      }).join('');
      return '<details class="gro-report"><summary>学びの庭 ・ 理解度の5段階</summary>'+legend()+'<ul>'+labels+
        '</ul><p>これまでに見せた力を表示します。復習で助けを使っても、育った花は残ります。以前の記録で正解の仕方がわからないものは、つぼみまで引き継ぎます。</p>'+
        (help?'<h3>一緒に確認するところ</h3><p>答え方から考えられる手がかりです。</p><ul>'+help+'</ul>':'')+
        (active.length?rows:'<p>学習を始めるとテーマごとに表示します。</p>')+'</details>';
    }
    function forest(b,k='m'){
      if(b.trip)return trip(b);
      if(!M.kinds.includes(k)||!F.enabled(b,k))k='m';
      openPage('<div class="mb-top">'+back()+'<span>すきな ときに できるよ</span></div>'+
        '<article class="mb-lesson gro-forest"><div class="gro-hero">'+
        '<i class="mb-teacher">'+petArt(FRIENDS[0],false)+'</i><div>'+title('ちからだめしの もり')+
        '<p>どこから はじめよう？<br>すきな ところで 4もん ためそう。</p></div></div>'+
        tabs(b,k,'forest')+'<div class="gro-grid">'+F.list(k).map(f=>act('place',f.title+'<span>›</span>','gro-field','data-field="'+f.key+'"')).join('')+
        '</div><p class="gro-caption">わからない ときは「パス」で だいじょうぶ。<br>あとで えらびなおせるよ。</p></article>');
    }
    function result(b,x){
      const f=F.fields[x.key],first=F.within(f,x.grade).find(id=>!M.mastered(b,id))||F.within(f,x.grade)[0];
      openPage('<article class="mb-lesson gro-result"><i class="mb-teacher">'+petArt(FRIENDS[0],false)+'</i>'+
        title('ぴったりの ばしょを みつけたよ！')+'<p>'+f.title+' は ここから どうかな？</p>'+
        '<div class="gro-start"><small>'+M.labels[f.k]+' ・ '+band(x.grade)+'</small><strong>'+esc(T[first].title)+'</strong></div>'+
        '<p class="gro-caption">「'+f.title+'」だけ かわるよ。<br>いまの れんしゅうは そのまま。</p>'+
        act('use','ここから はじめる','mb-main')+'<div class="mb-actions">'+act('discard','いまの まま')+'</div></article>');
    }
    function trip(b){
      const x=b.trip;
      if(!x)return forest(b);
      const exam=x.type==='exam',total=exam?5:4;
      if(x.phase==='result')return exam?examResult(b,x):result(b,x);
      const q=x.q,t=H.question(x),k=M.byId[q.id].k,right=x.phase==='answer';
      const long=t.choices.some(s=>Array.from(s).length>4&&!GardenAnswers.picture(q.id,s));
      const prompt=exam?E.labels[x.log.length]:F.fields[x.key].title;
      const art=t.touch?counting(t,q,right,q.help).replaceAll('data-month="count"','data-month="gro-count"'):t.art;
      let html='<div class="mb-top">'+back()+'<span>'+prompt+'　'+(x.log.length+1)+' / '+total+'</span></div>'+
        '<article class="mb-lesson gro-trip"><div class="gro-track" aria-hidden="true">'+
        Array.from({length:total},(_,i)=>'<i class="'+(i<x.log.length||right&&i===x.log.length?'done':i===x.log.length?'here':'')+'"></i>').join('')+
        '</div>'+title(esc(t.text))+'<div class="mb-visual">'+art+'</div>';
      if(q.help&&!right)html+='<p class="tutor-hint" role="status">'+esc(GardenAnswers.label(t.hint))+'</p>';
      if(q.input&&!right&&!q.help)html+=entryPad(q,t).replaceAll('data-month="','data-month="gro-');
      else html+='<div class="mb-answers'+(long?' mb-long':'')+'">'+t.choices.map((s,i)=>
        act('answer',GardenAnswers.choice(q.id,s),'mb-choice'+(right&&s===t.answer?' win':''),'data-i="'+i+'" '+(right?'disabled':''))).join('')+'</div>';
      if(right)html+='<div role="status" class="mb-feedback">'+(q.correct?'✓ できたね！':'「'+esc(GardenAnswers.label(t.answer))+'」だよ。')+
        '</div><p class="gro-caption">'+esc(G.reason(q.id,t,q.index))+'</p>';
      html+='<div class="mb-actions">'+(voiceOn()?act('listen','🔊 きく'):'')+
        (right?act('next',x.log.length===total-1?'ゴールへ →':'つぎへ →','mb-main'):
          (exam&&!q.help?act('hint','ヒント'):'')+act('skip','パス'))+'</div></article>'+
        act('discard',exam?'ぼうけんを やりなおす':'もりを おわる','gro-quiet');
      openPage(html);
      const input=app.querySelector('.gro-trip #path-answer');
      if(input)input.value=q.draft||'';
      shown=clock();
      if(!right&&!q.help)listen(x);
    }
    function listen(x,intro){
      if(!voiceOn())return;
      const t=H.question(x),q=x.q,id=q.id;
      const part=x.phase==='answer'?Niwatchi.explanation(id,t,G.reason(id,t,q.index)):
        q.help?Niwatchi.clue(id,t,G.support(id,t,{...q,wrong:[]}),q):Niwatchi.question(id,t);
      Niwatchi.read(part,intro);
    }
    function panel(b){
      const settings=Object.entries(b.starts||{}).map(([key,g])=>{
        const f=F.fields[key];
        return '<p>'+names[f.k]+' ・ '+f.title+'　'+band(g)+'から　'+act('reset','解除','gro-quiet','data-field="'+key+'"')+'</p>';
      });
      return growthReport(b)+examReport(b)+'<details class="gro-report"><summary>分野別の実力診断</summary>'+
        '<p>4問で開始位置の目安を探します。結果を採用すると、その分野だけ次のレッスンから調整します。飛ばしたテーマは未確認のまま残ります。設定は何度でも変更できます。</p>'+
        settings.join('')+act('forest',b.trip?'続きから開く':'ちからだめしの森へ')+'</details>';
    }
    function click(el){
      const a=el.dataset.month.slice(4),b=validBook();
      if(!b)return;
      if(a==='reset'&&view==='parent'&&F.fields[el.dataset.field]){
        const key=el.dataset.field,k=F.fields[key].k;
        if(b.starts)delete b.starts[key];
        if(b.priority?.[k]===key)delete b.priority[k];
        save();parents();return;
      }
      if(a==='garden')return garden(b,el.dataset.subject,el.dataset.field);
      if(a==='forest')return forest(b,el.dataset.subject);
      if(a==='exam'){
        if(b.trip?.type!=='exam'&&!E.build(b,todayKey()))return;
        person().learningPath=b;save();return trip(b);
      }
      if(a==='place'){
        if(!H.place(b,el.dataset.field))return;
        person().learningPath=b;save();return trip(b);
      }
      const x=b.trip;if(!x)return;
      if(a==='listen'&&x.q)return listen(x);
      if(a==='key'&&x.phase==='ask'&&x.q.input&&!x.q.help){
        const input=el.closest('.gro-trip').querySelector('#path-answer');
        input.value=(el.dataset.key==='back'?input.value.slice(0,-1):input.value+el.dataset.key).slice(0,24);
        input.dispatchEvent(new Event('input',{bubbles:true}));return;
      }
      if(a==='hint'&&x.type==='exam'&&x.phase==='ask'){
        x.q.help=true;save();trip(b);return listen(x,'hint');
      }
      if(a==='count'&&x.phase==='ask')return tapObject({current:{...x,tutor:1}},el);
      if(a==='use'||a==='discard'){
        const restart=x.type==='exam'&&x.phase!=='result';
        if(restart&&!confirm('さいしょの もんだいから やりなおす？'))return;
        if(!H.close(b,a==='use'))return;
        if(restart&&E.build(b,todayKey())){save();return trip(b)}
        save();home();return;
      }
      if(a==='next'){
        const snapshot=x.type==='exam'?JSON.stringify(b):null;
        if(!H.next(b,todayKey()))return;
        if(x.type==='exam'&&x.phase==='result'){
          const g=game(),before=g.coins;
          g.coins+=FlowerSettings.practice.exam;
          if(!Number.isSafeInteger(g.coins)||!save()){
            g.coins=before;
            trip(person().learningPath=JSON.parse(snapshot));
            app.querySelector('.gro-trip').insertAdjacentHTML('afterbegin',
              '<p role="alert">ほぞん できなかったよ。おうちの ひとと たしかめてね。</p>');
            return;
          }
          trip(b);GardenSpeech.reaction('adventure');return;
        }
      }else if(a==='answer'||a==='skip'||a==='check'){
        const value=a==='check'?el.closest('.gro-trip').querySelector('#path-answer').value:a==='skip'?null:Number(el.dataset.i);
        if(!H.answer(b,value,clock()-shown>=450))return;
      }else return;
      save();trip(b);
      if(x.phase==='result')GardenSpeech.reaction('adventure');
      else if(x.phase==='answer'){
        if(x.q.correct)GardenSpeech.reaction('right',Niwatchi.grade(x.q.id));
        else listen(x);
      }
    }
    return {invite,click,panel,examInvite,gained};
  };
})(globalThis);
