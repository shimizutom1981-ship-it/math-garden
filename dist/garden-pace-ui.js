
/* Child-selected size and ungraded practice. Leave the main lesson intact. */
(function(root){
  'use strict';
  root.GardenPaceUI=function({openPage,button,title,back,begin,validBook,voiceOn,clock,counting,answerGrid,guardRetry,ico,timer}){
    const P=root.GardenPace,M=root.LearningPath,G=root.GardenTutor,A=root.GardenAnswers;
    const btn=(action,text,cls='mb-soft',attr='')=>button('pace-'+action,text,cls,attr);
    const options={
      short:['ちょこっと','3ぷん','やさしい 3もん',ico.m],
      back:['おかえり','3ぷん','おぼえてるかな？ 3もん',ico.m],
      normal:['いつもどおり','8〜12ふん','きょうの レッスン',ico.j],
      long:['たっぷり','15〜20ぷん','レッスンと おまけ 6もん',ico.s],
      more:['もっと やる','じゆう','ちょうせん 3もんと けんきゅう',ico.e]
    };
    const short=mode=>mode==='short'||mode==='back';
    const recommendation=(b,p)=>p.mode==='back'||(!b.current&&!b.slot&&p.mode==='short');
    function entry(b){
      const pick=P.suggest(b,todayKey()),mode=pick.mode,r=b.pace?.run;
      const auto=!!r||recommendation(b,pick);
      const [name,time]=options[mode];
      const plain=mode==='normal'&&!r,tag=r?'つづき':pick.reason==='chosen'?'えらんだ コース':plain?'きょうの めやす':'おすすめ';
      const desc=r?name+'　'+(r.at+1)+' / '+r.deck.length:plain?time:name+'　'+time;
      const menu='<div class="pace-strip'+(!plain?' pace-offer':'')+'">'+btn('menu',
        '<span><small>'+tag+'</small> '+desc+'</span><b>かえる ›</b>','pace-change')+'</div>';
      return {auto,menu,label:r?'つづきから':mode==='back'?'おかえり 3もん':'3もん おさらい',
        promise:short(mode)?'いっしょに おもいだそう！':'おまけに ちょうせん！'};
    }
    function menu(b){
      const pick=P.suggest(b,todayKey()),r=b.pace?.run;
      const list=[pick.mode==='back'?'back':'short','normal','long','more'];
      const info=pick.mode==='back'?'おかえり！ おぼえている ところから やろう。':
        pick.mode==='short'?'きょうは すこしでも いいよ。':'どれに する？ じかんは めやすだよ。';
      const cards=list.map(mode=>{
        const [label,time,detail,icon]=options[mode],on=mode===pick.mode;
        const status=r?.mode===mode?'つづき':pick.reason==='chosen'?'えらんだよ':'おすすめ';
        return btn('pick','<i>'+icon+'</i><span><b>'+label+'</b><small>'+detail+'</small></span>'+
          '<span class="pace-length">'+(on?'<em>'+status+'</em>':'')+time+'</span>',
          'pace-size'+(on?' preferred':''),'data-size="'+mode+'"');
      }).join('');
      openPage('<div class="mb-top">'+back()+'</div><article class="mb-lesson pace-picker">'+
        title('きょうの きぶんは？')+'<p>'+info+'</p>'+cards+
        '<p class="pace-foot">'+(r?'コースを かえると おまけは おわるよ。':'')+
        (b.current||b.slot?'とちゅうの レッスンは のこるよ。':'いつでも やすんで いいよ。')+'</p></article>');
      if(voiceOn())speak(info);
    }
    function listen(q,intro){
      if(!voiceOn())return;
      const t=P.task(q),h=G.support(q.id,t,q);
      Niwatchi.read(q.right?Niwatchi.explanation(q.id,t,h.explain):
        q.help?Niwatchi.clue(q.id,t,h,q):Niwatchi.question(q.id,t),intro);
    }
    function play(b,announce=true,intro){
      const r=b.pace.run,q=P.current(b),t=P.task(q),h=G.support(q.id,t,q),last=r.at===r.deck.length-1;
      const desc=t.form||root.PathTopics[q.id].title;
      const art=t.touch?counting(t,q,q.right,q.help,'pace-count'):
        q.help&&t.hintArt&&!q.right?t.hintArt:t.art;
      const hint=q.help&&!q.right?'<div class="tutor-hint" role="status">'+h.art+esc(A.label(h.hint))+'</div>':'';
      const buttons=(voiceOn()?btn('listen','🔊 きく'):'')+(q.right?btn('next',last?'やったね！ →':'つぎへ →','mb-main'):
        h.level<3?btn('hint',['ヒント','もうすこし','こたえを みる'][h.level]):'');
      const feedback=q.right?'<div class="mb-feedback" role="status">✓ '+esc(A.label(h.explain))+'</div>':'';
      const name=options[r.mode][0];
      openPage('<div class="mb-top">'+back()+'<span>'+name+'　'+(r.at+1)+' / '+r.deck.length+'</span></div>'+
        '<article class="mb-lesson pace-quiz"><div class="mb-meta"><i>'+ico[M.byId[q.id].k]+'</i>'+esc(desc)+'</div>'+
        title(t.text)+'<div class="mb-visual">'+art+hint+'</div>'+answerGrid(q.id,t,q,q.right,h,'pace-answer')+
        feedback+'<div class="mb-actions">'+buttons+'</div></article>');
      if(!q.right){guardRetry(q);if(!document.hidden)timer.start(q)}
      if(announce&&!q.right)listen(q,intro);
    }
    function done(r){
      const quest=r.mode==='more'?P.quest(r.deck[0].id):'';
      const line=r.deck.length+'もん できたね！';
      openPage('<article class="mb-lesson pace-done"><i class="mb-medal">'+ico.s+'</i>'+title(line)+
        (quest?'<aside class="pace-quest"><b>ちいさな けんきゅう</b><p>'+esc(quest)+'</p>'+
          (voiceOn()?btn('quest','🔊 きく','mb-soft','data-topic="'+r.deck[0].id+'"'):'')+'</aside>':'<p>きょうは ここまででも いいよ。</p>')+
        '<div class="mb-actions">'+button('home','にわへ もどる →')+'</div>'+btn('menu','ほかの コースも みる','gro-link')+'</article>');
      GardenSpeech.reaction('finish',Niwatchi.grade(r.deck.at(-1).id));
    }
    function after(b,result){
      if(!result.end){
        const p=P.suggest(b,todayKey());
        if(!short(p.mode))return '';
        return '<div class="pace-after"><p>きょうは すこし やすむ？</p>'+
          button('home','きょうは ここまで','mb-soft')+btn('pick','3もん おさらい','gro-link','data-size="short"')+'</div>';
      }
      return '<div class="pace-after">'+(result.extra?
        btn('pick','おまけ 6もんへ →','mb-main','data-size="long" data-extra="yes"')+'<p>きょうは ここまででも いいよ。</p>':
        btn('pick','ちょうせん 3もんと けんきゅう ›','gro-link','data-size="more"'))+'</div>';
    }
    function click(el){
      const b=validBook();if(!b)return;
      const a=el.dataset.month.slice(5);
      if(a==='menu')return menu(b);
      if(a==='quest'&&voiceOn())return speak(P.quest(el.dataset.topic));
      if(a==='auto'||a==='pick'){
        const mode=a==='auto'?P.suggest(b,todayKey()).mode:el.dataset.size;
        if(!Object.hasOwn(options,mode))return;
        person().learningPath=b;
        const addOn=el.dataset.extra||b.pace?.run?.mode==='long';
        if(mode==='normal'||mode==='long'&&!addOn){
          P.plan(b,mode,todayKey());return begin();
        }
        P.start(b,mode);save();return play(b);
      }
      const q=P.current(b);
      if(!q)return;
      if(a==='listen')return listen(q);
      if(a==='hint'&&!q.right)P.hint(q);
      else if(a==='answer'&&!q.right){
        const success=P.answer(b,Number(el.dataset.i),todayKey(),timer.read(q));
        if(success===false)q.retryUntil=clock()+800;
      }else if(a==='next'&&q.right){
        const r=P.next(b,todayKey());
        if(r){save();return done(r)}
      }else return;
      save();
      play(b,true,a==='answer'?'retry':a==='hint'&&q.hintLevel<3?'hint':null);
      if(a==='answer'&&q.right)GardenSpeech.reaction(Niwatchi.right(q),Niwatchi.grade(q.id));
    }
    return {entry,click,play,after};
  };
})(globalThis);
