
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
      return '<div class="gro-links">'+short('forest',b.trip?'もりの つづき':'ちからだめしの もり')+'</div>';
    }
    function tabs(b,k,action){
      return '<nav class="gro-tabs" aria-label="きょうか">'+M.kinds.filter(s=>F.enabled(b,s)).map(s=>
        act(action,'<i>'+ico[s]+'</i>'+M.labels[s],'gro-tab','data-subject="'+s+'" aria-pressed="'+(s===k)+'"')).join('')+'</nav>';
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
      const long=t.choices.some(s=>Array.from(s).length>4);
      const prompt=F.fields[x.key].title;
      const art=t.touch?counting(t,q,right,q.help).replaceAll('data-month="count"','data-month="gro-count"'):t.art;
      let html='<div class="mb-top">'+back()+'<span>'+prompt+'　'+(x.log.length+1)+' / 4</span></div>'+
        '<article class="mb-lesson gro-trip"><div class="gro-track" aria-hidden="true">'+
        [0,1,2,3].map(i=>'<i class="'+(i<x.log.length||right&&i===x.log.length?'done':i===x.log.length?'here':'')+'"></i>').join('')+
        '</div>'+title(esc(t.text))+'<div class="mb-visual">'+art+'</div>';
      html+='<div class="mb-answers'+(long?' mb-long':'')+'">'+t.choices.map((s,i)=>
        act('answer',esc(s),'mb-choice'+(right&&s===t.answer?' win':''),'data-i="'+i+'" '+(right?'disabled':''))).join('')+'</div>';
      if(right)html+='<div role="status" class="mb-feedback">'+(q.correct?'✓ できたね！':'「'+esc(t.answer)+'」だよ。')+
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
      return '<details class="gro-report"><summary>分野別の実力診断</summary>'+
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
