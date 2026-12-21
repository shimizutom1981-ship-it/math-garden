(function(root){
  'use strict';
  const A=root.GardenAtlas,T=root.GardenTown,Q=root.GardenScience,art=root.GardenTownArt;
  root.GardenTownUI=function(ctx){
    const {render,state:s,commit,box,tip,button:B}=ctx;
    const atlas=root.GardenAtlasUI(ctx);
    const science=()=>person().studio?.science;
    const scene=()=>`<div class="city-view">${art.scene(s,science())}</div>`;
    const stamp=(m,n)=>`<small>${m===n?'✓ ':''}${m} / ${n}</small>`;
    const caption=(title,hint,n,total)=>`<span><b>${title}</b><small>${hint}</small></span>${stamp(n,total)}`;
    const industries=T.industries;
    let swap=false,holding=-1,line='',who=-1;
    function menu(){
      const earned=Q.earned(science());
      const list=[
        ['build','🏘️','町を つくろう','町の人の おねがい',T.built(s),6],
        ['business','🚜','町の しごと','農業 ・ 漁業 ・ 工業',T.business(s).length,3],
        ['atlas','🗾','日本地図','場所を あてよう',s.map.length,47,'map'],
        ['atlas','🚃','日本の 旅','スタンプを あつめよう',s.trip.length,47,'trip'],
        ['timeline','📜','時間旅行','昔の 人に 会いにいこう',s.past.length,T.history.length],
        ['gifts','🎁','発見の 公園','実験の おくりもの',earned.length,5]
      ];
      const links=list.map(([a,icon,t,h,n,total,v])=>B(a,`<i>${icon}</i>`+caption(t,h,n,total),'city-link',v)).join('');
      const prizes=[s.map.length&&'駅',s.trip.length&&'列車',s.past.length&&'博物館',...earned.map(id=>Q.labs[id].gift)].filter(Boolean);
      const msg=prizes.length?'町の 名物　'+prizes.join(' ・ '):'地図を ひとつ うめると、町に 駅が できるよ。';
      render('わたしの 町',scene()+`<p class="city-intro">${msg}</p><div class="city-list">${links}</div>`,'hub','← もどる','city-home');
    }
    function gifts(){
      const got=Q.earned(science());
      const parks=Q.ids.map(id=>{
        const lab=Q.labs[id],done=got.includes(id);
        return `<div class="city-gift ${done?'arrived':''}">${art.present(id)}
          <div><b>${lab.gift}</b><small>${lab.name}　${science()?Q.progress(science(),id):0} / 3</small></div>${done?'✓':''}</div>`;
      }).join('');
      render('発見の 公園',scene()+tip(3,'実験で 3つ 発見すると、町の 手前に なかま入り！')+
        parks+`<div class="lab-row">${B('enter','実験室へ →','main','science')}</div>`,'city','← 町へ');
    }
    function site(k){
      const [name,kana]=T.buildings[k];
      return art.icon(k)+'<b>'+name+'</b><small>'+kana+'</small>';
    }
    function lots(){
      return '<div class="city-lots">'+s.lots.map((k,i)=>{
        const active=swap?!!k||holding!==-1:!!s.plan&&!k;
        const content=k?site(k):'<i>＋</i><b>空き地 '+(i+1)+'</b>';
        return active?B('lot',content,'city-lot',i,`aria-pressed="${holding===i}"`):
          '<div class="lab-city-lot">'+content+'</div>';
      }).join('')+'</div>';
    }
    function build(moving=false){
      swap=moving;
      const n=T.built(s),r=T.requests[n];
      let msg,body='';
      if(swap){
        msg=holding===-1?'うごかしたい 建物を えらんでね。':'どこに うつす？ 建物の ある 所は 入れかえられるよ。';
      }else if(s.plan)msg=T.buildings[s.plan][0]+'を どこに 建てよう？ 空き地を えらんでね。';
      else if(r){
        msg=r[1];
        const options=A.sort([r[0],...r[2]],n*2+1);
        body=`<div class="city-pick">${options.map(k=>B('permit',site(k),'city-lot',k)).join('')}</div><div class="city-hint"></div>`;
      }else msg='みんなの おねがいが かなったよ。建物を ならべかえてみよう！';
      render('町を つくろう',`<div class="at-progress"><b>${swap?'ならべかえ':'町の人の おねがい'}</b>${stamp(n,6)}</div>`+
        tip(1,msg)+ctx.say(msg)+body+lots()+`<div class="lab-row">${n&&!s.plan?B(swap?'build':'move',swap?'ならべかえ おわり':'ならべかえる'):''}${B('city','町を 見る')}</div>`,'city','← 町へ');
    }
    function retry(el,msg){
      el.disabled=true;
      Niwatchi.read({role:'hint',text:msg,grade:4},'retry');
      const h=box().querySelector('.city-hint');h.innerHTML=tip(1,msg);
      h.scrollIntoView({block:'nearest'});
    }
    function permit(k,el){
      if(T.choose(s,k)){
        commit();holding=-1;return build();
      }
      retry(el,T.buildings[k][2]+' 今回は どこかな？');
    }
    function lot(i){
      if(swap){
        if(holding<0)holding=i;
        else{
          if(T.swap(s,holding,i))commit();
          holding=-1;
        }
        return build(true);
      }
      const k=s.plan;
      if(!T.place(s,i))return;
      commit(true,'town.'+k);
      render(T.buildings[k][0]+'が できた！',scene()+tip(1,T.buildings[k][2])+ctx.say(T.buildings[k][2])+
        `<div class="lab-row">${B('build',T.built(s)===6?'ならびを 見る':'つぎの おねがい →','main')}${B('city','町へ')}</div>`,'city','← 町へ');
      speak(T.buildings[k][0]+'ができたよ！');
    }

    function business(){
      const lines=T.lines.map(k=>{
        const d=industries[k];
        return B('work',art.icon(k)+caption(d.name,d.place,s.work[k],d.steps.length),'city-link',k);
      }).join('');
      render('町の しごと',scene()+tip(0,'仕事を つなげて、町の 店に 品物を とどけよう！')+
        `<div class="city-list one">${lines}</div>`,'city','← 町へ');
    }
    function route(k){
      return '<div class="city-route">'+industries[k].steps.map(([t,icon],i)=>
        `<span class="${i<s.work[k]?'done':i===s.work[k]?'current':''}"><i>${icon}</i>${t}</span>`).join('')+'</div>';
    }
    function buttons(a,labels,seed,n=''){
      return `<div class="at-answers">${A.sort([0,1,2],seed).map(v=>B(a,labels[v],'option',v,`data-index="${n}"`)).join('')}</div><div class="city-hint"></div>`;
    }
    function work(k,after=false){
      line=k;
      const d=industries[k],n=s.work[k],finished=T.finished(s,k);
      const steps=d.steps;
      const before=after?tip(0,steps[n-1][6]):'';
      let body;
      if(finished){
        const chain=steps.map(([label,icon,,method,,,effect])=>`<li><b>${icon} ${label}　${method}</b><p>${effect}</p></li>`).join('');
        body=scene()+before+`<h2>${d.icon} ${d.product}が とどいたよ！</h2>
          <ol class="city-chain">${chain}</ol><div class="lab-row">${B('city','町を 見る','main')}${B('business','ほかの 仕事')}</div>`;
      }else{
        const step=steps[n];
        body=`${route(k)}${before}<div class="lab-panel"><h2>${step[1]} ${step[0]}</h2><p>${step[2]}</p>`+
          ctx.say(NiwatchiScenes.industry(k,n))+buttons('produce',step.slice(3,6),T.lines.indexOf(k)+n+1,n)+'</div>';
      }
      render(d.name,body,'business','← しごと');
    }
    function timeline(){
      const items=T.history.map(([era,name,kana,icon],i)=>
        B('meet',`<i>${icon}</i><span><small>${era}</small><b>${name}</b><small>${kana}</small></span><em>${s.past.includes(i)?'✓':'›'}</em>`,'city-link',i)).join('');
      render('時間旅行',tip(3,'むかし から 今へ。会いたい 人を えらぼう！')+
        `<div class="at-progress"><b>時代の じゅん</b>${stamp(s.past.length,T.history.length)}</div>
        <div class="city-list city-time">${items}</div>`,'city','← 町へ');
    }
    function meet(n){
      who=n;
      const [era,name,kana,icon,text,question,...opts]=T.history[n];
      render('時間旅行',`<div class="city-scroll"><span>${era}</span><i>${icon}</i><h2>${name}</h2><small>${kana}</small>
        <p>${text}</p><small>歴史を もとに 作った お話だよ。</small></div>
        <div class="city-ask"><h2>${question}</h2>
        ${ctx.say(NiwatchiScenes.history(n))}
        ${buttons('remember',opts,n+Math.floor(n/3))}</div>`,'timeline','← 時代へ');
    }
    function recall(v,el){
      const first=!s.past.length;
      if(!T.solve(s,'past',who,v))return retry(el,'もう一度、お話の 中に 手がかりを さがそう。');
      commit();
      const n=who+1,all=s.past.length===T.history.length,area=box().querySelector('.city-ask');
      area.innerHTML=tip(3,'そう、'+T.history[who][6]+'！ '+(first?'町に 博物館が できたよ。':all?'みんなに 会えたね！':''))+
        `<div class="lab-row">${n<T.history.length?B('meet','つぎの 人へ →','main',n):B('timeline','時代を 見る','main')}${B('city','町へ')}</div>`;
      GardenSpeech.reaction('right',5);
      area.scrollIntoView({block:'nearest'});
    }
    function click(a,v,el){
      if(a==='city')return menu();
      if(a==='gifts')return gifts();
      if(a==='build'||a==='move'){holding=-1;return build(a==='move')}
      if(a==='permit')return permit(v,el);
      if(a==='lot')return lot(Number(v));
      if(a==='business')return business();
      if(a==='work')return work(v);
      if(a==='produce'){
        const ok=T.produce(s,line,Number(el.dataset.index),Number(v));
        if(ok===undefined)return;
        if(!ok)return retry(el,'どんな 工夫が ひつようかな？ お仕事を もう一度 見てみよう。');
        commit();work(line,true);return GardenSpeech.reaction('right',4);
      }
      if(a==='timeline')return timeline();
      if(a==='meet')return meet(Number(v));
      if(a==='remember')return recall(Number(v),el);
      return atlas.click(a,v,el);
    }
    return {start:menu,click};
  };
})(globalThis);
