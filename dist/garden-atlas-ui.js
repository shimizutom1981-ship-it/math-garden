(function(root){
  'use strict';
  const A=root.GardenAtlas,T=root.GardenTown,M=root.GardenMap;
  root.GardenAtlasUI=function(ctx){
    const {render,button:B,tip,commit,state:s,box}=ctx;
    let k='map',area=-1,id=0,solved=false;
    const name=p=>`<b>${p.name}</b><small>${p.kana}</small>`;
    const amount=()=>s[k].length+' / 47';
    const note='<small class="atlas-note">上が 北。学習用の 略図だよ。島の 一部は 省略し、沖縄本島の まわりは 別の わくに 入れたよ。<br>地図データ　Natural Earth</small>';
    const regionName=i=>A.regions[i][0];
    const total=i=>A.inRegion(i).filter(n=>s[k].includes(n)).length;
    const ticket=p=>`<div class="atlas-ticket"><i>${p.icon}</i><span>${name(p)}<small>${p.id===13?'都庁の ばしょ':p.name.slice(-1)+'庁の ばしょ'}　${p.capital}</small></span></div>`;
    function overview(mode){
      k=mode;id=0;area=-1;
      const map=k==='map',done=s[k].length===47;
      const regions=A.regions.map(([title],i)=>{
        const n=total(i),all=A.inRegion(i).length;
        return B('region',`<b>${title}</b><small>${n===all?'✓ ':''}${n} / ${all}</small>`,'at-region',i);
      }).join('');
      const msg=done?(map?'日本地図が かんせい！':'47の スタンプが そろったね！'):
        map?'「？」の 場所に 名前を はめて 地図に 色を ぬろう。':'行きたい 地方を えらんで、旅の スタンプを あつめよう。';
      render(map?'日本地図を つくろう':'日本を 旅しよう',tip(2,msg)+
        `<div class="at-cover"><div><div class="at-total">${map?'地図':'旅'}　${amount()}</div>${M.paint(s[k])}</div>
        <div class="at-regions">${regions}</div></div>
        <div class="lab-row">${B('atlas',map?'旅に 出る':'地図を つくる','soft',map?'trip':'map')}${B('city','町へ')}</div>${note}`,'city','← 町へ','at-page');
    }
    function region(i){
      area=i;
      if(k==='map'){
        const next=T.nextPlace(s,k,area);
        if(next)return visit(next);
      }
      list();
    }
    function list(){
      id=0;
      const ids=A.inRegion(area);
      const buttons=ids.map(n=>{
        const p=A.get(n);
        return B('visit',`<i>${s[k].includes(n)?'✓':k==='map'?'？':p.icon}</i><span>${name(p)}</span>`,'at-town',n);
      }).join('');
      const ready=total(area)===ids.length;
      render(regionName(area),`<div class="at-total">${ready?'✓ そろったね！　':''}${total(area)} / ${ids.length}</div>`+
        M.paint(s[k],area)+`<h2>${k==='map'?'たしかめる 場所は？':'どこへ 行く？'}</h2>
        <div class="lab-grid at-places">${buttons}</div><div class="lab-row">${B('areas','ほかの 地方へ','main')}${B('city','町へ')}</div>${note}`,'areas','← 日本地図','at-page');
    }
    function visit(n){
      id=n;solved=false;
      const p=A.get(id),map=k==='map',region=regionName(area);
      const head=`<div class="at-progress"><b>${region}</b><small>${amount()}</small></div>`;
      const question=map?'「？」に はまるのは どれ？':p.question;
      const intro=map?'':ticket(p)+`<p class="at-fact">${p.text}</p>`;
      const spoken=map?question+'。'+A.choices(id).map(n=>A.get(n).kana).join('。'):
        p.kana+'。'+p.text+'。'+p.question+'。'+A.sort([0,1,2],id+area*2).map(v=>p.options[v]).join('。');
      const answers=map?A.choices(id).map(v=>
        B('match',M.shape(v)+'<span>'+name(A.get(v))+'</span>','at-match',v)).join(''):
        A.sort([0,1,2],id+area*2).map(v=>B('match',p.options[v],'option',v)).join('');
      render(map?'地図パズル':'旅の スタンプ',head+
        `<div class="at-shape">${M.paint(s[k],area,id,!map)}</div><div class="at-quiz">${intro}
        <h2>${question}</h2>${ctx.say(spoken)}<div class="${map?'at-names':'at-answers'}">${answers}</div>
        <div class="at-hint" role="status"></div></div>`,'atlas-list','← いちらん','at-page '+(map?'at-puzzle':'at-trip'));
    }

    function match(v,el){
      if(solved)return;
      const first=s[k].length===0,correct=T.solve(s,k,id,v);
      if(correct==null)return;
      const p=A.get(id),map=k==='map',page=box();
      if(!correct){
        el.disabled=true;
        const hint=page.querySelector('.at-hint');
        hint.innerHTML=tip(2,map?'形を くらべよう。「'+p.kana[0]+'」で はじまるよ。':'もういちど 旅の メモを よんでみよう。');
        hint.scrollIntoView({block:'nearest'});return;
      }
      solved=true;commit(false,k==='trip'?'trip.'+id:null);
      const next=T.nextPlace(s,k,area,id),complete=s[k].length===47;
      page.querySelector('.at-shape').innerHTML=M.paint(s[k],area,id,true);
      const gift=first?(map?'町に 駅が できたよ。':'町に 列車が 来たよ。'):'';
      const message=complete?(map?'日本地図が できあがったね！':'全国の 旅を たっせい！'):map?'ぴったり！ 地図に 色が ついたね。':'旅の スタンプを おしたよ。';
      const result=page.querySelector('.at-quiz');
      result.innerHTML=ticket(p)+tip(2,message+gift)+`<div class="lab-row">
        ${next?B('visit',map?'つぎの 場所へ →':'つぎの 旅へ →','main',next):B('areas',complete?'全国を 見る':'ほかの 地方へ →','main')}
        ${B('cross',map?'ここへ 旅する':'地図で さがす')}${B('city','町へ')}</div>`;
      page.querySelector('.at-progress small').textContent=amount();
      result.scrollIntoView({block:'nearest'});
    }
    function click(a,v,el){
      if(a==='atlas')return overview(v);
      if(a==='areas')return overview(k);
      if(a==='region')return region(Number(v));
      if(a==='atlas-list')return list();
      if(a==='visit')return visit(Number(v));
      if(a==='cross'){k=k==='map'?'trip':'map';return visit(id)}
      if(a==='match')return match(Number(v),el);
    }
    return {click};
  };
})(globalThis);
