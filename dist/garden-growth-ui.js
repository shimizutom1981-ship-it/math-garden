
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
    function invite(b){
      return '<div class="gro-links">'+short('garden','まなびの にわ')+short('forest',b.trip?'もりの つづき':'ちからだめしの もり')+'</div>';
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
    function garden(b,k='m',key){
      if(!M.kinds.includes(k)||!F.enabled(b,k))k='m';
      const f=F.fields[key]?.k===k?F.fields[key]:F.list(k)[0];
      const g=F.position(b,f);
      const stats=F.planted(b,f.topics);
      const beds=f.bands.map(n=>{
        const items=F.within(f,n).map(id=>{
          const i=F.stage(b,id);
          return '<li class="gro-plant"><i>'+art[i]+'</i><div><b>'+esc(T[id].title)+'</b><small>'+F.steps[i]+'</small></div></li>';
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
      if(x.phase==='result')return result(b,x);
      const q=x.q,t=H.question(x),k=M.byId[q.id].k,right=x.phase==='answer';
      const long=t.choices.some(s=>Array.from(s).length>4&&!GardenAnswers.picture(q.id,s));
      const prompt=F.fields[x.key].title;
      const art=t.touch?counting(t,q,right,q.help).replaceAll('data-month="count"','data-month="gro-count"'):t.art;
      let html='<div class="mb-top">'+back()+'<span>'+prompt+'　'+(x.log.length+1)+' / 4</span></div>'+
        '<article class="mb-lesson gro-trip"><div class="gro-track" aria-hidden="true">'+
        [0,1,2,3].map(i=>'<i class="'+(i<x.log.length||right&&i===x.log.length?'done':i===x.log.length?'here':'')+'"></i>').join('')+
        '</div>'+title(esc(t.text))+'<div class="mb-visual">'+art+'</div>';
      html+='<div class="mb-answers'+(long?' mb-long':'')+'">'+t.choices.map((s,i)=>
        act('answer',GardenAnswers.choice(q.id,s),'mb-choice'+(right&&s===t.answer?' win':''),'data-i="'+i+'" '+(right?'disabled':''))).join('')+'</div>';
      if(right)html+='<div role="status" class="mb-feedback">'+(q.correct?'✓ できたね！':'「'+esc(GardenAnswers.label(t.answer))+'」だよ。')+
        '</div><p class="gro-caption">'+esc(G.reason(q.id,t,q.index))+'</p>';
      html+='<div class="mb-actions">'+(voiceOn()?act('listen','🔊 きく'):'')+
        (right?act('next',x.log.length===3?'ゴールへ →':'つぎへ →','mb-main'):act('skip','パス'))+'</div></article>'+
        act('discard','もりを おわる','gro-quiet');
      openPage(html);
      shown=clock();
      if(!right)listen(x);
    }
    function listen(x){
      if(!voiceOn())return;
      const t=H.question(x);
      if(t.voice)return englishSay(t.voice);
      speak((t.jpSound?t.jpSound+'。':t.art.includes('mb-text')&&!G.kanji(x.q.id)?G.plain(t.art)+'。':'')+t.text);
    }
    function panel(b){
      const settings=Object.entries(b.starts||{}).map(([key,g])=>{
        const f=F.fields[key];
        return '<p>'+names[f.k]+' ・ '+f.title+'　'+band(g)+'から　'+act('reset','解除','gro-quiet','data-field="'+key+'"')+'</p>';
      });
      return growthReport(b)+'<details class="gro-report"><summary>分野別の実力診断</summary>'+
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
      if(a==='place'){
        if(!H.place(b,el.dataset.field))return;
        person().learningPath=b;save();return trip(b);
      }
      const x=b.trip;if(!x)return;
      if(a==='listen'&&x.q)return listen(x);
      if(a==='count'&&x.phase==='ask')return tapObject({current:{...x,tutor:1}},el);
      if(a==='use'||a==='discard'){
        if(!H.close(b,a==='use'))return;
        save();home();return;
      }
      if(a==='next'){
        if(!H.next(b))return;
      }else if(a==='answer'||a==='skip'){
        if(!H.answer(b,a==='skip'?null:Number(el.dataset.i),clock()-shown>=450))return;
      }else return;
      save();trip(b);
    }
    return {invite,click,panel};
  };
})(globalThis);
