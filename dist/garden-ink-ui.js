(function(root){
  'use strict';
  const I=root.GardenInk,cache=new Map(),colors=['#163d49','#ce453f','#2777ba'];
  // Packs are static local scripts, also usable when opening a copied folder.
  function paths(group){
    if(root.GardenStrokes[group])return Promise.resolve(root.GardenStrokes[group]);
    if(!cache.has(group))cache.set(group,new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='./strokes/'+group+'.js?v=1';
      s.onload=()=>root.GardenStrokes[group]?resolve(root.GardenStrokes[group]):reject(Error('strokes'));
      s.onerror=()=>reject(Error('strokes'));
      document.head.appendChild(s);
    }).catch(e=>{cache.delete(group);throw e}));
    return cache.get(group);
  }
  function stroke(s,width){
    const a=I.points(s),[x,y]=a[0];
    const style=`stroke="${colors[s[1]]}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
    if(s[0]==='c')return `<circle cx="${x}" cy="${y}" r="${I.distance(a[0],a[1])}" ${style}/>`;
    if(a.length===1)return `<circle cx="${x}" cy="${y}" r="${width/2}" fill="${colors[s[1]]}"/>`;
    return `<polyline points="${a.map(p=>p.join(',')).join(' ')}" ${style}/>`;
  }
  function pen(svg,lines,width,onChange){
    const current=svg.querySelector('.ink-current'),dry=svg.querySelector('.ink-dry');
    let down=null,tool='p',color=0,history=[];
    const position=e=>{
      const rect=svg.getBoundingClientRect();
      const part=(x,a,b)=>Math.max(0,Math.min(1000,Math.round((x-a)*1000/b)));
      return [part(e.clientX,rect.left,rect.width),part(e.clientY,rect.top,rect.height)];
    };
    const draw=()=>{dry.innerHTML=lines.map(s=>stroke(s,width)).join('')};
    const replace=next=>{
      history.push(lines.slice());if(history.length>12)history.shift();
      lines.splice(0,lines.length,...next);draw();onChange();
    };
    const erase=p=>{
      for(let i=lines.length-1;i>=0;i--){
        if(I.hit(lines[i],p)){replace(lines.filter((s,j)=>i!==j));break}
      }
    };
    const cancel=()=>{down=null;current.innerHTML=''};
    function update(e){
      if(!down||e.pointerId!==down.id)return;
      const track=e.getCoalescedEvents?.();
      for(const part of track?.length?track:[e]){
        const a=down.coords;
        const v=position(part);
        if(tool==='p'){
          if(I.distance(v,a.at(-1))>=3)a.push(v);
          if(a.length>768)down.coords=a.filter((_,n)=>!(n%2));
        }else a[1]=v;
      }
      current.innerHTML=stroke(I.encode(tool,color,down.coords),width);
    }
    svg.addEventListener('pointerdown',e=>{
      if(down||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      const first=position(e);
      if(tool==='eraser')return erase(first);
      if(lines.length>=I.maxStrokes)return onChange();
      svg.setPointerCapture(e.pointerId);
      down={id:e.pointerId,coords:tool==='p'?[first]:[first,first]};update(e);
    });
    svg.addEventListener('pointermove',update);
    svg.addEventListener('pointerup',e=>{
      if(!down||e.pointerId!==down.id)return;
      update(e);const a=down.coords;cancel();
      if(tool!=='p'&&I.distance(a[0],a[1])<6)return;
      replace(lines.concat(I.encode(tool,color,a)));
    });
    for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,e=>{if(down?.id===e.pointerId)cancel()});
    svg.addEventListener('contextmenu',e=>e.preventDefault());
    draw();
    return {
      cancel,
      use(k){cancel();tool=k},color(n){cancel();color=n;if(tool==='eraser')tool='p'},
      undo(){
        cancel();
        if(history.length)lines.splice(0,lines.length,...history.pop());
        else if(lines.length)lines.pop();
        draw();onChange();
      },
      clear(){cancel();if(lines.length)replace([])},
      get canUndo(){return !!(history.length||lines.length)},
      get current(){return {tool,color}}
    };
  }
  function glyph(paths,at,mode){
    if(!paths||mode==='blind')return '';
    const check=mode==='check';
    const base=paths.map(d=>`<path d="${d}"/>`).join('');
    let step='';
    if(!check&&at<paths.length){
      const d=paths[at],start=d.match(/^[Mm]\s*([\d.]+)[ ,]+([\d.]+)/);
      step=`<path d="${d}" stroke="#facb79" stroke-width="5.6"/>
        <path class="ink-motion" d="${d}" pathLength="1" stroke="#ce5727" stroke-width="2"/>`+
        (start?`<circle cx="${start[1]}" cy="${start[2]}" r="3.4" fill="#cd5033" stroke="#fff" stroke-width=".8"/>`:'');
    }
    return `<g transform="scale(${1000/109})" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="${check?'#e56029':'#d3ddd9'}" stroke-width="${check?3.2:5}">${base}</g>${step}</g>`;
  }
  // Column boundaries and decimal points stay under the ink on every redraw.
  const decimalGrid=()=>'<g aria-hidden="true"><path d="M50 200H950M50 440H950M50 680H950M50 920H950M350 200V920M650 200V920" stroke="#adcaca" stroke-width="5" fill="none"/>'+
    ['一の位','0.1の位','0.01の位'].map((s,i)=>'<text x="'+(200+300*i)+'" y="140" text-anchor="middle" fill="#326461" font-size="57">'+s+'</text><circle cx="350" cy="'+(390+i*240)+'" r="18" fill="#b94a31"/>').join('')+'</g>';
  const grid=(step=100)=>`<defs><pattern id="paper-rules" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
    <path d="M0 ${step}V0H${step}" fill="none" stroke="#add0d7" stroke-width="4"/></pattern></defs>
    <rect width="1000" height="1000" fill="url(#paper-rules)"/>`;
  const cross='<path d="M0 500H1000M500 0V1000" stroke="#a3c5bd" stroke-dasharray="19 17" stroke-width="3"/>';
  root.GardenInkUI=function(ctx){
    const {state:s,id,lesson,render,button:B,live,box}=ctx;
    const {letters,groups,examples}=I.catalogue();
    const from=lesson?'lesson':'hub',back=lesson?'← もんだい':'← もどる';
    const write=id==='write',memo=id==='memo';
    const choice=(key,label,v,selected)=>B(key,label,'pick',v,`aria-pressed="${selected}"`);
    let type,page,model,group=0,mode='trace',at=0,pad,task,done=false,marker=0;
    function menu(){
      marker++;pad=null;page=null;
      if(write){
        const prev=s.pages.write;
        const tabs=I.tabs.map((t,i)=>choice('tab',t,i,group===i)).join('');
        render('もじを かく',`<div class="ink-tabs">${tabs}</div>
          <div class="ink-search"><label for="ink-find">もじを さがす</label><input id="ink-find" maxlength="8" autocomplete="off" placeholder="あ・山・やま">
          ${B('reset-search','けす')}</div>
          ${prev?B('letter','つづき　'+prev.key+' →','soft',prev.key):''}
          <p class="lab-note">かきたい もじを おそう。✓ は くらべた しるし。</p>
          <div class="ink-letters"></div>`,'hub','← もどる','ink-choose');
        search('');
      }else{
        const cards=Object.keys(I.math).map(k=>{
          const prev=k==='free'?s.pages.free:s.pages.math;
          const n=s.checked.filter(x=>x.startsWith(k)).length;
          const desc=k==='free'?'じょうぎ ・ コンパス':n+' / '+I.math[k][1].length+' もん';
          const sample={add:'27 ＋ 8',sub:'52 − 18',mul:'23 × 12',div:'72 ÷ 3',frac:'½ ＋ ⅓',shape:'△　○　□',free:'✎ ほうがん'}[k];
          return B('book',`<span>${sample}</span><b>${I.math[k][0]}</b><small>${prev?.key===k&&prev.lines.length?'つづき ・ ':''}${desc}</small>`,'book',k);
        }).join('');
        render('さんすうノート','<div class="lab-grid ink-books">'+cards+'</div><p class="lab-note">さんすうの つづきと じゆうな 紙は べつに のこるよ。</p>');
      }
    }
    function search(value){
      const query=value.trim(),out=box().querySelector('.ink-letters');
      if(!out)return;
      const found=Array.from(query?letters:groups[group]).filter(c=>!query||query.includes(c)||
        examples[c]?.reading.includes(query)||examples[c]?.word.includes(query));
      // Keep each kana row under its five vowels at every screen width.
      const kana=!query&&group<=1;
      out.classList.toggle('ink-goju',kana);
      const rows=kana?[...found.slice(0,35),found[35],'',found[36],'',found[37],...found.slice(38,43),
        found[43],'','','',found[44],found[45],'','','','',...found.slice(46,76),...found.slice(76,79),'',found[79],...found.slice(80)]:found;
      out.innerHTML=rows.map(c=>c?B('letter',c,'glyph'+(s.chars.includes(c)?' ink-known':''),c):'<span aria-hidden="true"></span>').join('')||
        '<p class="lab-note">ひらがなや 学校で ならう かんじを 入れてね。</p>';
    }
    function open(key,i=0){
      const token=++marker;
      type=memo?'memo':write?'write':key==='free'?'free':'math';
      const prev=s.pages[type];
      page=prev?.key===key&&prev.at===i?prev:{key,at:i,lines:[]};
      model=null;at=0;mode='trace';done=false;
      task=write||memo?null:I.exercise(key,i);
      if(write){
        group=groups.findIndex(str=>str.includes(key));
        if(group<0)return menu();
        const ready=bank=>{
          if(token!==marker)return;
          model=bank[key];at=Math.min(page.lines.length,model.length-1);
          board();
        };
        if(root.GardenStrokes[group])return ready(root.GardenStrokes[group]);
        render('もじを かく','<p role="status">おてほんを ひらいているよ…</p>',from,back);
        paths(group).then(bank=>{if(live())ready(bank)}).catch(()=>{
          if(token===marker&&live())render('もじを かく','<p>おてほんが よみこめなかったよ。</p>'+B('letter','もういちど','main',key),from,back);
        });
      }else board();
    }
    function start(){
      if(memo){
        const q=lesson.q;
        return open([lesson.id,q.id,q.index,q.seed||0,lesson.asked,person().learningPath.lessons].join('.'));
      }
      if(write&&I.letter(ctx.v))return open(ctx.v);
      if(write&&s.pages.write)group=groups.findIndex(set=>set.includes(s.pages.write.key));
      menu();
    }

    function board(){
      const {key,lines}=page,blank=type==='free'||memo;
      const t=memo&&root.LearningPath.question(person().learningPath);
      const decimal=memo&&lesson.q.id==='decimal'&&!t.applied;
      const name=write?'もじを かく':memo?'けいさんようし':I.math[key][0];
      const guide=write?`${B('hide','おてほんを かくす','soft')}<div class="ink-steps">
        ${B('prev-stroke','‹','soft','','aria-label="まえの かく"')}<b aria-live="polite"></b>
        ${B('next-stroke','›','soft','','aria-label="つぎの かく"')}</div>`:'';
      let prompt='';
      if(memo){
        const picture=decimal?'<div class="ink-values">'+t.choices.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>':t.art;
        prompt='<div class="ink-question"><b>'+t.text+'</b><div class="mb-visual">'+picture+'</div></div>';
      }else if(write){
        const ex=examples[key];
        prompt='<div class="ink-word"><b>'+key+'</b>　'+(ex?esc(ex.word)+'（'+esc(ex.reading)+'）':I.tabs[group])+'</div>';
      }else prompt='<p><strong>'+esc(task.prompt)+'</strong></p>';
      const tools=Object.entries({p:'ペン',...(write?{}:{l:'じょうぎ',c:'コンパス'}),eraser:'けしゴム'})
        .map(([k,label])=>choice('tool',label,k,k==='p')).join('');
      const inks=colors.map((color,i)=>B('color',`<i style="background:${color}"></i>`,'color',i,
        `aria-pressed="${i===0}" aria-label="${['くろ','あか','あお'][i]}"`)).join('');
      const next=write?'つぎの もじ':'つぎの もんだい';
      const doneBar=blank?(memo?B('lesson','もんだいに もどる →','main'):''):
        `<div class="lab-options ink-check">${B('compare','おてほんと くらべる','main')}${B('finish','たしかめた！','main')}</div>
        <div class="ink-feedback" role="status"></div>`;
      const number=type==='math'?`<div class="ink-numbers">${B('older','‹','soft','','aria-label="まえの もんだい"')}<b>${page.at+1} / ${I.math[key][1].length}</b>${B('newer','›','soft','','aria-label="つぎの もんだい"')}</div>`:'';
      render(name,`<article class="ink-sheet ${write?'ink-trace':''}">${number}${prompt}
        <div class="ink-controls">${guide}</div>
        <div class="ink-tools">${tools}</div>
        <div class="ink-frame"><svg viewBox="0 0 1000 1000" class="ink-paper" role="img" aria-label="ゆびや ペンで かく ところ">
          ${write?cross:decimal?decimalGrid():grid()}<g class="ink-base">${task?.base||''}</g><g class="ink-guide"></g>
          <g class="ink-dry"></g><g class="ink-current"></g><g class="ink-answer"></g>
        </svg></div>
        <div class="ink-tray">${inks}${B('undo','↶ もどす')}${B('clear','ぜんぶけす')}</div>
        <p class="ink-help lab-note" role="status"></p>${doneBar}
        ${!lesson&&!blank?B('newer',next+' →','bare'):''}
        <small class="lab-note">${memo?'この もんだいの メモだよ。':blank?'さいごに かいた かみが のこるよ。':(write?'もじ':'さんすう')+'の れんしゅうは さいごに かいた 1まいが のこるよ。'}</small>
        ${write?'<small class="lab-note ink-credit">筆順見本　<a target="_blank" rel="noopener noreferrer" href="https://kanjivg.tagaini.net/">KanjiVG</a> © Ulrich Apel<br>パスを抽出・着色　<a href="./strokes/LICENSE.txt" target="_blank" rel="noopener">CC BY-SA 3.0</a></small>':''}
        </article>`,lesson?'lesson':'pick-page',lesson?'← もんだい':'← えらぶ','ink-lab');
      pad=pen(box().querySelector('svg.ink-paper'),lines,write?22:12,()=>{
        if(!live())return;
        s.pages[type]=page;
        if(model)at=Math.min(model.length-1,page.lines.length);
        done=false;
        if(mode==='check')mode=write?'blind':'trace';
        ctx.commit();update();
      });
      update();
    }

    const el=a=>box().querySelector('[data-lab="'+a+'"]');
    function update(){
      const {tool,color}=pad.current,n=page.lines.length,check=mode==='check';
      const get=sel=>box().querySelector(sel);
      for(const e of box().querySelectorAll('[data-lab=tool],[data-lab=color]')){
        e.setAttribute('aria-pressed',String(e.dataset.v===String(e.dataset.lab==='tool'?tool:color)));
      }
      el('undo').disabled=!pad.canUndo;el('clear').disabled=!n;
      if(el('compare')){
        el('compare').disabled=!n;
        el('compare').textContent=check?'みほんを とじる':'おてほんと くらべる';
        el('finish').hidden=!check||done;
        el('compare').className=check?'lab-soft':'lab-main';
        get('.ink-feedback').innerHTML=done?ctx.tip(write?1:0,'じぶんで たしかめたね！'):'';
      }
      get('.ink-dry').style.opacity=check?'.56':'1';
      if(write){
        el('hide').textContent=mode==='trace'?'みほんを かくす':'なぞって かく';
        get('.ink-steps').hidden=mode!=='trace';
        get('.ink-word').hidden=mode==='blind';
        get('.ink-steps b').textContent=(at+1)+' / '+model.length+' かく';
        el('prev-stroke').disabled=!at;el('next-stroke').disabled=at===model.length-1;
        get('.ink-guide').innerHTML=mode==='trace'?glyph(model,at,mode):'';
        get('.ink-answer').innerHTML=check?glyph(model,at,mode):'';
      }else get('.ink-answer').innerHTML=check?task.layer:'';
      get('.ink-help').textContent=n>=I.maxStrokes&&!check?'かみが いっぱいだよ。すこし けしてね。':
        check?(write?`みほんは ${model.length}かく。じぶんの せんは ${n}ほん。はじまりと おわりを くらべよう。`:task.why):
        tool==='eraser'?'けしたい せんに さわろう。':tool==='c'?'まんなかから そとへ ひっぱろう。':tool==='l'?'はじめの 点から おわりの 点まで ひこう。':
        !write?'ゆびや ペンで かけるよ。':mode==='blind'?'おもいだして かいてみよう。':
        n>=model.length?'みほんと くらべてみよう。':'あかい てんから なぞってみよう。';
    }
    function click(action,v){
      if(action==='pick-page')return menu();
      if(action==='letter')return open(v);
      if(action==='tab'){group=Number(v);return menu()}
      if(action==='reset-search'){box().querySelector('#ink-find').value='';return search('')}
      if(action==='book'){
        const previous=s.pages.math;
        return open(v,previous?.key===v?previous.at:0);
      }
      if(!page||!pad)return;
      if(action==='newer'||action==='older'){
        const {key}=page;
        if(write)return open(groups[group][(groups[group].indexOf(key)+1)%groups[group].length]);
        const total=I.math[key][1].length;
        return open(key,(page.at+total+(action==='older'?-1:1))%total);
      }
      if(action==='undo')return pad.undo();
      if(action==='clear')return pad.clear();
      if(action==='tool')pad.use(v);
      if(action==='color')pad.color(Number(v));
      if(action==='prev-stroke'&&at)at--;
      if(action==='next-stroke'&&at<model.length-1)at++;
      if(action==='hide')mode=mode==='trace'?'blind':'trace';
      if(action==='compare'&&page.lines.length)mode=mode==='check'?(write?'blind':'trace'):'check';
      if(action==='finish'&&mode==='check'&&page.lines.length){
        const k=write?page.key:page.key+page.at,a=write?s.chars:s.checked;
        if(!a.includes(k))a.push(k);
        done=true;ctx.commit(true);
        speak('次は、何を書こうか？');
      }
      update();
    }
    return {start,click,stop(){marker++;pad?.cancel()},pause(){pad?.cancel()},
      input(target){if(target.id==='ink-find')search(target.value)}};
  };
})(globalThis);
