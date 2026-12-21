(function(root){
  'use strict';
  const Q=root.GardenScience,art=root.GardenScienceArt;
  root.GardenScienceUI=function(ctx){
    const {render,button:B,tip,state:s,box,commit}=ctx;
    const lab=()=>Q.labs[s.latest],r=()=>s.runs[s.latest];
    function menu(){
      const lessons=Q.ids.map(id=>{
        const t=Q.labs[id],n=Q.progress(s,id),args=s.runs[id]?.args||t.goals[0][1];
        return B('lab',`${art(id,args)}<b>${t.name}</b><small>${n===3?'✓ '+t.gift:n+' / 3 の はっけん'}</small>`,'sc-choice',id);
      }).join('');
      render('ふしぎ 実験室',tip(3,'3つ はっけんすると、きみの 町に おくりものが とどくよ！')+
        `<div class="lab-grid sc-shelf">${lessons}${B('enter',ctx.icon('town')+'<b>町を 見にいく</b><small>おくりもの '+Q.earned(s).length+' / 5</small>','sc-choice','town')}</div>`);
    }
    function select(id,page){
      if(!Q.begin(s,id,page))return;
      commit();
      const t=lab(),i=r().page;
      const tabs=[0,1,2,3].map(n=>B('round',n===3?'じゆう':(s.book[id]?.[n]?'✓ ':'')+(n+1),'soft',n,`aria-pressed="${i===n}"`)).join('');
      const controls=t.controls.map(([label,...options],j)=>
        `<div class="sc-control" role="group" aria-label="${label}"><b>${label}</b>`+
        options.map((x,k)=>B('set',x,'option',j+'-'+k)).join('')+'</div>').join('');
      render(t.name,`<div class="sc-tabs">${tabs}</div>
        <div class="sc-aim">${i===3?'すきな 条件で ためそう。':t.goals[i][0]}</div>
        <div class="sc-board"><div class="sc-view"></div>
          <div class="sc-result" role="status"></div></div>
        <div class="sc-panel">${controls}</div><div class="sc-check"></div>
        <div class="sc-notes">${tip(3,t.about)}<p>${t.note}</p>
        <small>条件を しぼって 図で 表しているよ。</small></div>`,'room','← 実験室','sc-page');
      paint();
    }
    function paint(){
      const id=s.latest,{page,args}=r(),t=lab(),el=box();
      el.querySelector('.sc-view').innerHTML=art(id,args);
      const result=t.model(args).result;
      const goal=page===3?t.about:t.goals[page][0];
      const prompt=NiwatchiScenes.experiment(id,goal,result);
      el.querySelector('.sc-result').innerHTML=esc(result)+ctx.say(prompt);
      for(const b of el.querySelectorAll('[data-lab=set]')){
        const [i,k]=b.dataset.v.split('-').map(Number);
        b.setAttribute('aria-pressed',String(args[i]===k));
      }
      const extra=el.querySelector('.sc-check');
      if(page===3){extra.innerHTML=B('room','ほかの 実験へ');return}
      extra.innerHTML=B('keep','これで どうかな？','main');
    }
    function check(){
      const id=s.latest,{page}=r(),t=lab(),el=box().querySelector('.sc-check');
      if(page===3)return;
      const before=Q.progress(s,id);
      if(!Q.keep(s)){
        GardenSpeech.reaction('retry',3);
        el.innerHTML=tip(3,'もうすこし！ '+t.goals[page][0]);
        el.scrollIntoView({block:'nearest'});return;
      }
      commit(true,`lab.${id}.${page}`);
      const n=Q.next(s,id),got=n===3;
      speak(t.goals[page][3],{role:'explain'});
      el.innerHTML=tip(3,'はっけん！ '+t.goals[page][3])+ctx.say(t.goals[page][3])+
        (got?`<b class="sc-gift">🎁 ${t.gift}が 町に ${before===3?'あるよ':'とどいたよ'}！</b>`:'')+
        '<div class="lab-row">'+(got?B('enter','町へ →','main','town')+B('room','ほかの 実験'):B('round','つぎの はっけんへ →','main',n))+'</div>';
      el.scrollIntoView({block:'nearest'});
    }
    function click(a,v){
      if(a==='lab')return select(v);
      if(a==='room')return menu();
      if(a==='round')return select(s.latest,Number(v));
      if(a==='keep')return check();
      if(a==='set'&&Q.set(s,...v.split('-').map(Number))){commit();paint()}
    }
    return {start:menu,click};
  };
})(globalThis);
