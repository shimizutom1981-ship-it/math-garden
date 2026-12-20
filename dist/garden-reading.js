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
  const snapshot=d=>keys(d,['day','id'])&&uint(d.day,3650000)&&own(root.PathTopics,d.id);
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
  function yesterday(p,date){
    const day=keyDay(date)-1;
    const prev=p.learningPath?.recent?.find(l=>keyDay(l.date)===day&&own(root.PathTopics,l.id));
    return prev?{day,id:prev.id}:null;
  }
  function article(d){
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
  function options(id,phase){
    const seed=Array.from(id).reduce((a,k)=>a+k.charCodeAt(0),0);
    const permutations=[[2,0,1],[1,2,0],[0,2,1],[1,0,2],[2,1,0],[0,1,2]];
    return permutations[(seed+phase)%(phase===3?5:6)];
  }
  function put(s,key,value){
    if(!fields.includes(key)||typeof value!=='string')return;
    const clean=value.slice(0,360).replace(/[\uD800-\uDBFF]$/,'');
    if(key==='retell_daily'){
      if(!s.daily)return;
      if(clean)s.draftSource??={...s.daily};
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
  root.GardenReading={blank,valid,series,shelf,ids,fields,text,article,yesterday,begin,next,answer,options,put,finish,maxPosts};
  S.register({id:'reading',tiles:[['story','おはなしの 森','よむ ・ てがみを かく']],
    blank,valid,report,count,mount:ctx=>root.GardenReadingUI(ctx)});
})(globalThis);
