(function(root){
  'use strict';
  const {make,shelf}=root.StoryShelf;
  const S=root.GardenStudio,{keys,own,uint,list,distinct}=S;
  const series={bell:'すずの ゆくえ',sail:'池の図書室',guide:'にわの ずかん',how:'なぜかな？',news:'にわしんぶん'};
  const ids=[...Object.keys(shelf),'daily'];
  const fields=['note','letter',...ids.map(k=>'retell_'+k)];
  const blank=()=>({runs:{},scores:{},drafts:{},posts:[]});
  const count=s=>Object.keys(s.scores).length+s.posts.length;
  const word=t=>typeof t==='string'&&t.length<=360;
  const snapshot=d=>keys(d,['day','id'])&&uint(d.day,3650000)&&(own(root.PathTopics,d.id)||feature(d.id));
  const maxPosts=36;
  function valid(s){
    if(!keys(s,['scores','runs','drafts','posts','latest','daily','draftSource'])||
      !keys(s.scores,ids)||Object.values(s.scores).some(m=>!uint(m,7))||
      !keys(s.runs,ids)||!keys(s.drafts,fields)||Object.values(s.drafts).some(t=>!word(t))||
      s.latest!=null&&!own(s.runs,s.latest)||s.daily!=null&&!snapshot(s.daily)||
      (s.runs.daily||own(s.scores,'daily'))&&!s.daily||
      (own(s.drafts,'retell_daily')?!snapshot(s.draftSource):s.draftSource!=null))return false;
    if(!list(s.posts,maxPosts,p=>keys(p,['key','day','text','mood'])&&fields.includes(p.key)&&
      uint(p.day,3650000)&&word(p.text)&&p.text.trim()&&uint(p.mood,3)))return false;
    return Object.values(s.runs).every(r=>keys(r,['phase','ok','miss','mask','seq'])&&uint(r.phase,4)&&uint(r.mask,7)&&
      typeof r.ok==='boolean'&&typeof r.miss==='boolean'&&distinct(r.seq,3,v=>uint(v,2))&&r.seq.every((v,i)=>v===i)&&
      (r.phase===3?r.ok===(r.seq.length===3):!r.seq.length)&&(!(r.phase===0||r.phase===4)||(!r.ok&&!r.miss)));
  }
  const keyDay=date=>root.LearningPath.day(date);

  // A newspaper source is a date and a fixed catalogue key. No free text,
  // child name or media can be read aloud, even from an imported file.
  function feature(id){
    if(typeof id!=='string'||id.length>32)return false;
    const [type,k,page]=id.split('.');
    if(type==='trip')return /^trip\.([1-9]|[1-3]\d|4[0-7])$/.test(id);
    if(type==='lab')return id==='lab.'+k+'.'+page&&/^[012]$/.test(page)&&own(root.GardenScience.labs,k);
    if(type==='en')return id==='en.'+k&&own(root.GardenEnglish.games,k);
    return type==='town'&&id==='town.'+k&&own(root.GardenTown.buildings,k);
  }
  function validNews(rows){
    return list(rows,2,row=>snapshot(row)&&feature(row.id))&&new Set(rows.map(row=>row.day)).size===rows.length;
  }
  function remember(studio,date,id){
    const day=keyDay(date);
    if(!feature(id)||!uint(day,3650000))return;
    const previous=studio.news?.find(row=>row.day===day-1);
    studio.news=previous?[{day,id},previous]:[{day,id}];
  }
  function featureArticle(id){
    const [type,k,page]=id.split('.');
    const makeNews=(art,body,quiz,evidence,clue,why,events,example)=>
      make('daily','news',1,art,'きのうの にわだより',body,quiz,evidence,clue,why,events,example);
    if(type==='trip'){
      const p=root.GardenAtlas.get(+k);
      return makeNews('boat',
        `きのう、日本の 旅で ${p.name}（${p.kana}）の スタンプが ついたよ。|けさ、そらっちが 旅の ノートを ひらきました。|${p.text}|そらっちは この ひみつを はがきに かいて、ももっちに おくりました。`,
        [p.question,...p.options].join('|'),2,'旅の ひみつを 説明して いる ところは？',
        'ノートを ひらいた あとに 書いてあるね。','スタンプが つく|ノートを ひらく|はがきを おくる',
        `そらっちは ${p.name}の ひみつを 読んで、ももっちに はがきを おくった。`);
    }
    if(type==='town'){
      const T=root.GardenTown,[label,kana,role]=T.buildings[k],others=T.requests.find(([tag])=>tag===k)[2];
      return makeNews('letter',
        `きのう、町に ${label}（${kana}）が できました。|にわっちは 朝いちばんに 見に いきました。|かんばんに こんな 説明が あります。|「${role}」|にわっちは 町の 地図に 建物の 名前を かきこみました。`,
        ['きのう、町に できたのは？',label,...others.map(key=>T.buildings[key][0])].join('|'),
        3,'建物の 仕事が わかるのは？','かんばんの 説明を 見つけたね。',
        '町に 建物が できる|かんばんを 読む|地図に かく',`にわっちは ${label}の 仕事を 知って、地図に 名前を かいた。`);
    }
    if(type==='en'){
      const E=root.GardenEnglish,g=E.games[k],place=E.sets[g.type][0];
      return makeNews('bird',
        `きのうの えいごの 広場で「${place}」の「${g.title}」が おわりました。|そらっちは おいわいに、赤い 紙で メダルを つくりました。|雨が ふって きたので、ぬれないように メダルを 箱に いれました。|晴れたら わたしに いく そうです。`,
        'メダルを 箱に いれたのは なぜ？|雨から まもるため|なくしたから|色を かえるため',
        2,'箱に いれた わけが わかるのは？','雨で ぬれると 紙が やぶれやすいね。',
        'えいごの 場面が おわる|メダルを つくる|箱に いれる','そらっちは おいわいの メダルを 雨から まもった。');
    }
    const t=root.GardenScience.labs[k];
    return makeNews(k==='plant'?'seed':'sun',
      `きのう「${t.name}」で はっけんが あったよ。|ほしっちは 実験ノートに こう かきました。|「${t.goals[page][3]}」|そのあと ほしっちは、ノートの よこに えんぴつで 図を かきたしました。`,
      'ほしっちが あとから かきたしたのは？|図|手紙|歌の 名前',
      2,'実験で わかったことが かいて あるのは？','かぎかっこの 中が 実験の まとめだね。',
      'はっけんを する|ノートに 文を かく|図を かきたす','ほしっちは 実験で わかったことを 文と 図で のこした。');
  }
  function yesterday(p,date){
    const day=keyDay(date)-1;
    const featured=p.studio?.news?.find(row=>row.day===day);
    if(featured)return {...featured};
    const prev=p.learningPath?.recent?.find(l=>keyDay(l.date)===day&&own(root.PathTopics,l.id));
    return prev?{day,id:prev.id}:null;
  }
  function article(d){
    if(feature(d.id))return featureArticle(d.id);
    const name=root.PathTopics[d.id].title;
    return make('daily','news',0,'letter','きのうの にわだより',
      `きのう、にわの きろくに「${name}」の レッスンが のりました。|きょう、ももっちは その きろくを よんで、ひとこと かきました。|「おぼえている ことを ひとつ、にわっちに おしえてね。」|ももっちは それを ポストに いれました。`,
      'きろくに のった レッスンは いつのもの？|きのう|あした|らいねん',
      0,'レッスンの なまえが でてくるのは？','さいしょの「きのう」が てがかりだよ。',
      'レッスンが きろくに のる|ももっちが よむ|ポストに いれる','ももっちは きのうの きろくを よみ、おたよりを かいた。');
  }
  const text=(s,id)=>id==='daily'&&s.daily?article(s.daily):shelf[id];
  function begin(s,id,d,reset=false){
    if(id==='daily'&&d&&snapshot(d)&&d.day!==s.daily?.day){
      s.daily=d;delete s.runs.daily;delete s.scores.daily;
    }
    if(!ids.includes(id)||!text(s,id))return;
    s.latest=id;
    if(reset||!s.runs[id])s.runs[id]={phase:0,ok:false,miss:false,mask:0,seq:[]};
    return s.runs[id];
  }
  function next(s){
    const r=s.runs[s.latest];
    if(!r||r.phase===4||r.phase&&!r.ok)return false;
    r.phase++;r.ok=false;r.miss=false;r.seq=[];
    if(r.phase===4)s.scores[s.latest]??=r.mask;
    return true;
  }
  function answer(s,n){
    const r=s.runs[s.latest],b=text(s,s.latest);
    if(!r||r.phase<1||r.phase>3||r.ok||!uint(n,r.phase===2?b.paragraphs.length-1:2))return;
    const goal=r.phase===1?0:r.phase===2?b.evidence:r.seq.length;
    if(r.phase===3&&n<goal)return;
    if(n!==goal){r.miss=true;return false}
    if(r.phase===3){r.seq.push(n);if(r.seq.length<3)return true}
    if(!r.miss)r.mask|=1<<(r.phase-1);
    r.ok=true;return true;
  }
  // Stable on resume. The three sequence cards never begin in time order.
  function options(id,phase,day=0){
    const seed=Array.from(id).reduce((a,k)=>a+k.charCodeAt(0),id==='daily'?day:0);
    const permutations=[[2,0,1],[1,2,0],[0,2,1],[1,0,2],[2,1,0],[0,1,2]];
    return permutations[(seed+phase)%(phase===3?5:6)];
  }
  function put(s,key,value,source=s.daily){
    if(!fields.includes(key)||typeof value!=='string')return;
    const clean=value.slice(0,360).replace(/[\uD800-\uDBFF]$/,'');
    if(key==='retell_daily'){
      if(!s.daily||!snapshot(source))return;
      if(clean)s.draftSource??={...source};
      else delete s.draftSource;
    }
    if(clean)s.drafts[key]=clean;
    else delete s.drafts[key];
    return clean;
  }
  function finish(s,key,mood,date){
    if(!fields.includes(key)||s.posts.length>=maxPosts||!uint(mood,3)||!uint(keyDay(date),3650000))return false;
    const value=s.drafts[key]?.trim();
    if(!value)return false;
    s.posts.unshift({key,mood,day:keyDay(date),text:value});
    delete s.drafts[key];
    if(key==='retell_daily')delete s.draftSource;
    return true;
  }

  function report(s){
    if(!count(s))return '';
    const results=Object.values(s.scores);
    const rows=['内容','根拠','順序'].map((k,i)=>`${k} ${results.filter(m=>m&(1<<i)).length} / ${results.length}`);
    const n=s.posts.filter(p=>p.key==='note').length,t=s.posts.filter(p=>p.key==='letter').length;
    return '<p><b>おはなしと作文</b><br>'+(results.length?`最後まで読んだ作品の初回に、最初の答えでできたもの<br>${rows.join(' ・ ')}<br>`:'')+
      `保存中の要約 ${s.posts.length-n-t}本 ・ ひとこと ${n}本 ・ 手紙 ${t}通。文章は本人の作品として残し、採点していません。</p>`;
  }
  root.GardenReading={blank,valid,validNews,remember,series,shelf,ids,fields,text,article,yesterday,begin,next,answer,options,put,finish,maxPosts};
  S.register({id:'reading',tiles:[['story','おはなしの 森','よむ ・ てがみを かく']],
    blank,valid,report,count,mount:ctx=>root.GardenReadingUI(ctx)});
})(globalThis);
