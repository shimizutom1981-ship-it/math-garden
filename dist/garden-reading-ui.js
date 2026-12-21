(function(root){
  'use strict';
  const R=root.GardenReading;
  const motif={
    book:'<path d="M-54-25Q-26-33 0-18Q26-33 54-25V31Q24 24 0 39Q-24 24-54 31Z" fill="#ffcc74"/><path d="M-49-30Q-25-37 0-23Q25-37 49-30V24Q23 17 0 32Q-23 17-49 24Z" fill="#fffce9"/><path d="M0-23V32M-38-16l27 5m-27 9 27 5m24-10 25-6m-25 18 25-6" stroke="#93ab9d"/><path d="M23-29V-7l7-7 7 4V-32" fill="#dc7158"/>',
    letter:'<g transform="rotate(-9)"><rect x="-55" y="-31" width="110" height="70" rx="9" fill="#ffe5ab"/><path d="M-51 35 0-7 51 35M-51-27 0 14 51-27Z" fill="#fff9e6"/><circle cy="11" r="12" fill="#e88670"/><path d="M0 17C-16 5 0 2 0 9C0 2 16 5 0 17Z" fill="#fff" stroke="none"/></g>',
    bell:'<path d="M-6-32q-38-6-30-22Q-24-67 0-32Q26-66 34-52Q39-39 6-32M0-32q-7 40 50 25l-5 10" fill="#6ba8d3" stroke="#336890" stroke-width="6"/><circle cy="33" r="10" fill="#af6126"/><path d="M-35 28C-18 4-36-26 0-31C36-26 18 4 35 28Z" fill="#ffcc4d"/><path d="M-14-8q1-10 11-12" stroke="#fff4b7" stroke-width="6"/><rect x="-39" y="22" width="78" height="11" rx="5" fill="#f4ad3c"/><path d="M-56-8l-9-4m15 21-14 5m115-22 12-6m-9 23 13 6" stroke="#fff3b6" stroke-width="5"/>',
    wing:'<path d="M0-6Q-43-69-56-44Q-72-12-27 4Q-50 40-17 37Q-4 33 0 12Q18 56 37 31Q50 17 25 5Q71-15 54-43Q42-62 0-6" fill="#fffcdd"/><path d="M-57-29q0-31 28-9M57-29q0-31-28-9" fill="#545e6c"/><path d="M-6-2l-6-21M6-2l6-21"/><ellipse rx="6" ry="24" fill="#4a6049"/><circle cx="-31" cy="-15" r="5" fill="#6b6d69"/><circle cx="31" cy="-15" r="5" fill="#6b6d69"/>',
    boat:'<path d="M-53 13H53L34 36H-33Z" fill="#b7764c"/><path d="M0 13V-49"/><path d="M6-47 45 6H6Z" fill="#e6775c"/><path d="M-6-36-42 6H-6Z" fill="#fff9e7"/><path d="M-62 37q13 9 25 0t25 0t25 0t25 0t25 0" stroke="#fff" stroke-width="5"/>',
    bird:'<path d="M37-22l22 6-21 6" fill="#ffbf52"/><path d="M39-15C37-47-2-40-7-17L-41-4-61-17-50-2-58 8-38 4Q-13 47 20 23Q37 14 39-15Z" fill="#435d77"/><path d="M35-7Q21 2 7-10L-18 17Q21 45 35-7Z" fill="#fff5bd" stroke="none"/><path d="M-6-10Q-31-10-39-40Q-10-39 8-11" fill="#5982a2"/><circle cx="22" cy="-21" r="3.5" fill="#fff"/>',
    seed:'<path d="M-8-1Q-4 18-13 47" stroke="#5b8960" stroke-width="6"/><path d="M-9 40Q35 41 28 12Q3 18-9 40M-12 43Q-46 33-49 17Q-16 14-12 43" fill="#92c775"/>'+Array.from({length:12},(_,i)=>`<ellipse transform="rotate(${i*30} -8 -14)" cx="-8" cy="-34" rx="8" ry="14" fill="#fffef3" stroke="#ddc680"/>`).join('')+'<circle cx="-8" cy="-14" r="13" fill="#fbbf40"/>',
    pond:'<ellipse rx="68" ry="12" cy="37" fill="none" stroke="#ebffff" stroke-width="5"/><path d="M0-49C-4-23-40-5-26 21C-18 40 18 40 26 21C40-5 4-23 0-49Z" fill="#77c9ec" stroke="#387ca5"/><path d="M-13 0q-8 14 1 18" stroke="#fff" stroke-width="6"/>',
    sun:'<ellipse cx="11" cy="37" rx="47" ry="8" fill="#507859" stroke="none"/><circle r="32" cy="-10" fill="#ffdc5c" stroke="#c78534"/>'+Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 0 -10)" d="M0-50v-7" stroke="#ffec92" stroke-width="6"/>`).join(''),
    wind:'<path d="M0 50V0" stroke-width="6" stroke="#946144"/>'+['#ed8263','#fff0b0','#ffc34d','#87c67d'].map((c,i)=>`<path transform="rotate(${i*90})" d="M0 0-37-37H5Q26-15 0 0Z" fill="${c}"/>`).join('')+'<circle r="7" fill="#fffae1"/>'
  };
  function banner(b){
    const water=['boat','pond'].includes(b.art);
    return `<svg viewBox="0 0 490 136" preserveAspectRatio="xMidYMid slice" class="story-banner" role="img" aria-label="${esc(b.title)}の さしえ">
      <rect width="490" height="136" fill="#bce6f0"/><circle cx="412" cy="26" r="22" fill="#fff2b5"/>
      <path d="M39 38q-2-21 21-16 18-30 39 2 17-2 17 14Zm281 9q1-15 15-9 16-22 28 0 8-7 18 9Z" fill="#fffcf2"/>
      <path d="M0 73Q91 23 201 90T490 55V136H0" fill="#90bf94"/>
      <path d="M0 89Q357 38 490 88V136H0" fill="#bbd97c"/>
      <path d="M0 106Q109 89 265 101T490 90V136H0" fill="${water?'#65bbc8':'#89ba65'}"/>
      ${[18,86,125,363,460].map((x,i)=>`<g transform="translate(${x} ${i%2?74:57}) scale(${i%2?.68:1})"><rect x="-4" y="12" width="9" height="33" rx="4" fill="#926142"/>
      <path d="M-24 0Q-4-89 24 0Q34 37 0 32Q-34 30-24 0" fill="${i%2?'#549e6d':'#358268'}"/><circle cx="-8" cy="-6" r="5" fill="#ffc76a"/></g>`).join('')}
      <g transform="translate(246 70)" stroke="#685638" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${motif[b.art]}</g></svg>`;
  }
  root.GardenReadingUI=function(ctx){
    const {render,button:B,state:s,commit,box,voiceOn}=ctx;
    const moods=['にっこり','びっくり','しょんぼり','わくわく'];
    const notes=['ひとこと','てがみ','ようやく'];
    const category=k=>notes[k==='note'?0:k==='letter'?1:2];
    const title=k=>k==='note'?'ひとこと さくぶん':k==='letter'?'にわっちへ':'「'+(R.shelf[k.slice(7)]?.title||'にわだより')+'」の まとめ';
    const label=d=>{const t=new Date(d*86400000);return (t.getUTCMonth()+1)+'月'+t.getUTCDate()+'日'};
    const books=Object.values(R.shelf);
    const section=b=>R.series[b.series]+'　'+(books.filter(t=>t.series===b.series).indexOf(b)+1)+(b.series==='sail'||b.series==='bell'?'話':'');
    let tab='bell',key='',edition=null,mood=0,kana=false,bank=0,allowDelete=-1,afterPost=false;
    const pick=(a,v,title,selected)=>B(a,title,'pick',v,'aria-pressed="'+selected+'"');
    const daily=()=>R.yesterday(person(),todayKey());
    function menu(){
      const prev=R.text(s,s.latest);
      const d=daily(),fresh=d&&d.day!==s.daily?.day;
      const entries=books.filter(t=>t.series===tab);
      const shelf=entries.map((b,i)=>{
        const read=Object.hasOwn(s.scores,b.id),inProgress=s.runs[b.id]?.phase<4;
        const stamp=inProgress?'つづき':read?'✓ よんだよ':['やさしい','ふつう','じっくり'][b.level];
        return B('read',banner(b)+`<span><small>${i+1}　${stamp}</small><b>${esc(b.title)}</b></span><em>›</em>`,'story',b.id);
      }).join('');
      render('おはなしの 森',
        '<div class="story-writing">'+B('compose','✎ ひとこと','soft','note')+B('compose','✉ てがみ','soft','letter')+
        B('album','わたしの 本 '+s.posts.length,'soft')+'</div>'+
        (prev&&s.runs[prev.id]?.phase<4?B('read','つづき　'+esc(prev.title)+' →','main',prev.id):'')+
        (d&&(fresh||s.latest!=='daily'||s.runs.daily?.phase===4)?B('today','✉ きのうの にわだより','news'):'')+
        '<nav class="story-tabs" aria-label="よみもの">'+Object.entries(R.series).map(([k,v])=>pick('shelf',k,v,k===tab)).join('')+'</nav>'+
        '<div class="story-shelf">'+shelf+'</div>'+
        (tab==='news'?'<p class="lab-note">にわの なかの おはなしで できた 新聞だよ。</p>':''),
        'hub','← もどる','reading');
    }
    const listen=()=>voiceOn()?B('listen','▶ よむ','soft'):'';
    function body(b,r){
      const select=r?.phase===2;
      const marks=b.paragraphs.map((p,i)=>{
        const label=`<span>${i+1}</span><span>${esc(p)}</span>`;
        const marked=r&&(r.phase>2||select&&r.ok)&&b.evidence===i?' read-light':'';
        return select?B('answer',label,'line'+marked,i,r.ok?'disabled':''):`<p class="read-line${marked}">${label}</p>`;
      }).join('');
      return `<div class="read-paper ${b.level===0?'read-young':''}">${marks}</div>`;
    }
    function run(){
      const id=s.latest,b=R.text(s,id),r=s.runs[id],stage=r.phase;
      const top=`<div class="story-track"><b>${id==='daily'?label(s.daily.day+1)+'の にわだより':section(b)}</b>${listen()}</div>`;
      const head=`<h2>${esc(b.title)}</h2>`;
      let panel='',action='';
      if(stage===0){
        panel=banner(b)+head+body(b);
        action=B('next','よんだよ →','main');
      }else if(stage===4){
        const next=books[books.indexOf(b)+1];
        const prize=['ないよう','てがかり','じゅんばん'].map((name,i)=>`<span>${name}<b>${r.mask&(1<<i)?'ひとりで':'いっしょに'}</b></span>`).join('');
        panel=banner(b)+head+ctx.tip(1,'さいごまで よめたね！ どんな おはなしだったかな？')+
          `<div class="read-result">${prize}</div>`;
        action=B('compose','じぶんの ことばで まとめる','main','retell_'+id)+
          (next&&b.series===next.series?B('read','つぎへ　'+esc(next.title)+' →','soft',next.id):'')+
          B('retry','もういちど よむ','bare');
      }else{
        const prompt=stage===1?b.ask:stage===2?b.clue:'おきた じゅんに おそう。';
        const question=`<div class="story-ask"><small>${['','① ないよう','② てがかり ・ ぶんを おそう','③ じゅんばん'][stage]}</small><h2>${esc(prompt)}</h2></div>`;
        let items='';
        if(stage!==2){
          items=R.options(id,stage,s.daily?.day).map(i=>{
            const chosen=stage===3?r.seq.includes(i):r.ok&&i===0;
            return B('answer',(chosen?'✓ ':'')+esc((stage===1?b.choices:b.order)[i]),'answer'+(chosen?' read-light':''),i,r.ok||chosen?'disabled':'');
          }).join('');
        }
        const order=stage===3?'<ol class="story-order">'+[0,1,2].map(i=>
          `<li>${r.seq.length>i?esc(b.order[i]):'…'}</li>`).join('')+'</ol>':'';
        const msg=r.ok?(stage===1?'そうだね！ こんどは、てがかりを さがそう。':stage===2?b.why:'じゅんに ならんだね！'):
          r.miss?(stage===2?'もういちど よんでみよう。'+(b.evidence<b.paragraphs.length/2?'まえの ほうを みてね。':'うしろの ほうに あるよ。'):
            stage===3?'つぎは「'+b.order[r.seq.length]+'」だよ。':'もういちど 本を ひらいて みよう。'+b.clue):'';
        panel=question+(stage===2?body(b,r):'')+order+(items?'<div class="story-answers">'+items+'</div>':'')+
          (msg?ctx.tip(1,esc(msg)):'');
        action=(r.ok?B('next',stage===3?'よみおわり →':'つぎへ →','main'):'')+
          (stage!==2?`<details class="story-again"${r.miss&&!r.ok?' open':''}><summary>本文を もう一度 みる</summary>${body(b,r)}</details>`:'');
      }
      render('よみもの',`<div class="story-reader">${top}${panel}<div class="story-bottom">${action}</div></div>`,'books','← ほんだな','reading');
    }
    function read(id,d=null,reset=false){
      if(!R.begin(s,id,d,reset))return menu();
      commit();if(id!=='daily')tab=R.shelf[id].series;
      run();
    }

    const kanaRows=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','やゆよわを','らりるれろ','んっゃゅょ',
      'がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ','ぁぃぅぇぉ','ー、。！？'];
    function keyboard(){
      const groups=['あ〜の','は〜ょ','が〜ぽ','小・。'];
      const tabs=groups.map((t,i)=>pick('group',i,t,bank===i)).join('');
      return '<div class="story-banks">'+tabs+'</div><div class="story-keys">'+kanaRows.slice(bank*5,bank*5+5).join('').split('').map(c=>B('insert',c,'key',c)).join('')+'</div>';
    }
    const paper=()=>box().querySelector('#story-text');
    const status=()=>box().querySelector('.story-autosave');
    function sync(value){
      const draft=R.put(s,key,value,edition),saved=commit();
      status().textContent=Array.from(draft).length+'もじ ・ '+(saved?(draft?'したがきを のこしたよ':'まだ かいていないよ'):'ほぞん できなかったよ');
      box().querySelector('[data-lab=publish]').disabled=!draft.trim()||s.posts.length>=R.maxPosts;
    }
    function insert(v){
      const el=paper(),a=el.selectionStart,b=el.selectionEnd;
      if(v==='backspace'&&a===b){
        if(!a)return;
        const n=Array.from(el.value.slice(0,a)).at(-1).length;
        el.setRangeText('',a-n,b,'end');
      }else{
        const str=v==='newline'?'\n':v==='space'?'　':v==='backspace'?'':v;
        if(el.value.length-b+a+str.length>360)return;
        el.setRangeText(str,a,b,'end');
      }
      el.scrollTop=el.scrollHeight;sync(el.value);
    }
    function compose(){
      const retell=key.startsWith('retell_'),letter=key==='letter',value=s.drafts[key]||'';
      const b=edition?R.article(edition):retell?R.text(s,key.slice(7)):null;
      const hint=retell?'だれが、なにを したかな？ だいじな ことを みじかく かこう。':
        letter?'にわっちに おしえたい ことや、きいてみたい ことを かこう。':'きょうの できごとを ひとつ かいてみよう。';
      const stems=retell?['はじめに、','そのあと、','だから、']:letter?['きょうは、','こんど、','ありがとう。']:['きょう、','いちばん ','たのしかった。'];
      const caps=(v,label)=>B('insert',label,'key',v);
      render('かいてみよう',`${ctx.tip(retell?1:0,hint)}
        ${edition?`<b>${label(edition.day+1)}の にわだより</b>${edition.day!==s.daily.day?'<p>まえの したがきだよ。本に のこすと、新しい 号も かけるよ。</p>':''}`:''}
        ${b?`<details class="story-again"><summary>本文を ひらく</summary>${body(b)}</details>`:''}
        <div class="story-letter"><label for="story-text">${esc(title(key))}</label>
          <textarea id="story-text" maxlength="360" rows="5" autocomplete="off" spellcheck="false" placeholder="ここに かこう"></textarea>
          <small class="story-autosave" role="status"></small>
        </div>
        <div class="story-stems">${stems.map(v=>caps(v,v)).join('')}</div>
        <div class="story-type">${B('kana',kana?'かなを とじる':'かなで かく','soft')}${caps('space','あける')}${caps('newline','改行')}${caps('backspace','1じ けす')}</div>
        <div class="story-keyboard">${kana?keyboard():''}</div>
        ${retell?`<details class="story-again"><summary>まとめの れいを みる</summary><p>${esc(b.example)}</p><small>じぶんの ことばで かけたかな？</small></details>`:''}
        <h3>いまの きもち</h3><div class="story-moods">${moods.map((m,i)=>pick('mood',i,m,i===mood)).join('')}</div>
        <div class="story-bottom">${B('publish',letter?'わたしの 本に とじる ✉':'わたしの 本に のこす','main','',!value.trim()||s.posts.length>=R.maxPosts?'disabled':'')}
        ${s.posts.length>=R.maxPosts?B('album','本が いっぱいだよ。ひらく','soft'):''}</div>
        <p class="lab-note">おうちの きろくに のこるよ。ほんみょうや じゅうしょは かかないでね。</p>`,
        retell&&s.latest===b.id?'reader':'books','← もどる','reading');
      paper().value=value;paper().setSelectionRange(value.length,value.length);
      status().textContent=value?Array.from(value).length+'もじ ・ したがき':'360もじ まで';
    }
    function album(){
      const replies=['にっこりしたんだね。ぼくも うれしいな。','びっくりしたんだね。なにが いちばん おどろきだった？',
        'しょんぼりしたんだね。ここで いっしょに ひとやすみ しよう。','わくわく するね。つぎは どんな ことを したい？'];
      const posts=s.posts.map(({text,day,mood,key},i)=>{
        const note=`<article class="story-page"><small>${label(day)}　${moods[mood]}</small><h3>${esc(title(key))}</h3><p>${esc(text)}</p>`+
          (key==='letter'?ctx.tip(0,'おてがみ ありがとう！ '+replies[mood]):'')+
          (allowDelete===i?`<p>この 1まいを けす？</p><div class="lab-row">${B('keep','のこす')}${B('remove','けす','soft',i)}</div>`:B('confirm','この 1まいを けす','bare',i))+'</article>';
        return `<details class="story-again" ${(!i&&afterPost||allowDelete===i)?'open':''}><summary>${label(day)}　${category(key)}　${esc(Array.from(text).slice(0,12).join(''))}</summary>${note}</details>`;
      }).join('');
      const drafts=Object.keys(s.drafts).map(k=>B('compose','✎ '+esc(title(k))+' の つづき','soft',k)).join('');
      render('わたしの 本',(afterPost?ctx.tip(1,'すてきな 1まいが ふえたね！'):'')+
        `<p>${s.posts.length} / ${R.maxPosts} まい</p>${posts||'<p>まだ まっしろ。はじめての 1まいを かこう。</p>'}`+
        (drafts?'<h2>したがき</h2><div class="lab-row">'+drafts+'</div>':'')+
        '<div class="lab-row">'+B('compose','ひとこと かく','main','note')+B('compose','てがみを かく','soft','letter')+'</div>',
        'books','← ほんだな','reading');
    }

    function click(a,v){
      if(a==='books')return menu();
      if(a==='shelf'){tab=v;return menu()}
      if(a==='reader')return run();
      if(a==='today')return read('daily',daily());
      if(a==='read')return read(v);
      if(a==='retry')return read(s.latest,null,true);
      if(a==='next'&&R.next(s)){commit();return run()}
      if(a==='answer'){
        const ok=R.answer(s,Number(v));
        if(ok!==undefined){
          commit();run();
          const r=s.runs[s.latest];
          if(!ok||r.ok)GardenSpeech.reaction(!ok?'retry':r.miss?'recovered':'right',[0,2,4][R.text(s,s.latest).level]);
        }
        return;
      }
      if(a==='listen'&&voiceOn()){
        const b=R.text(s,s.latest),r=s.runs[b.id];
        const prompt=NiwatchiScenes.book(b,r.phase,s.daily?.day);
        // The daily article reflects the learner's actual history.
        const localOnly=s.latest==='daily';
        if(localOnly&&!GardenSpeech.choices().some(v=>v.localService)){
          return speak('にわだよりは、画面を見ながら読んでみよう。');
        }
        return speak(prompt,{role:r.phase===0?'talk':'question',localOnly});
      }
      if(a==='compose'&&R.fields.includes(v)){
        key=v;edition=key==='retell_daily'?(s.draftSource||s.daily):null;
        mood=0;kana=false;return compose();
      }
      if(a==='mood'){
        mood=Number(v);
        box().querySelectorAll('[data-lab=mood]').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mood)));
      }
      if(a==='insert')return insert(v);
      if(a==='group'){
        bank=Number(v);
        box().querySelector('.story-keyboard').innerHTML=keyboard();
        return;
      }
      if(a==='kana'){
        kana=!kana;bank=0;
        paper().setAttribute('inputmode',kana?'none':'text');
        box().classList.toggle('story-keyed',kana);
        box().querySelector('.story-keyboard').innerHTML=kana?keyboard():'';
        box().querySelector('[data-lab=kana]').textContent=kana?'かなを とじる':'かなで かく';
        if(kana)box().querySelector('.story-letter').scrollIntoView({block:'start'});
      }
      if(a==='album'){allowDelete=-1;afterPost=false;return album()}
      if(a==='publish'){
        if(!R.finish(s,key,mood,todayKey()))return;
        afterPost=true;allowDelete=-1;commit(true);return album();
      }
      if(a==='confirm'){afterPost=false;allowDelete=Number(v);return album()}
      if(a==='keep'){allowDelete=-1;return album()}
      if(a==='remove'&&allowDelete>=0&&allowDelete===Number(v)){
        s.posts.splice(allowDelete,1);allowDelete=-1;commit();return album();
      }
    }
    return {start(){
      if(s.latest&&s.latest!=='daily')tab=R.shelf[s.latest].series;
      menu();
    },click,input(el){if(el===paper())sync(el.value)},refresh(){if(box().querySelector('.story-reader'))run()}};
  };
})(globalThis);
