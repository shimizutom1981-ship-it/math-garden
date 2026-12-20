(function(root){
  'use strict';
  const {games,foods,sets}=root.GardenEnglishData;
  const S=root.GardenStudio,{own,uint,keys,distinct}=S;
  const ids=Object.keys(games),modes=['listen','read','spell'];
  const blank=()=>({runs:{},finished:[],listen:[0,0],read:[0,0],spell:[0,0],said:0,compared:0});
  function round(id,at){
    return {id,at,shown:false,help:false,wrong:[],draft:'',tried:false,pick:-1,said:false,compared:false};
  }
  const card=r=>games[r.id].cards[r.at];
  const type=r=>games[r.id].type;
  function choices(r){
    if(type(r)==='walk')return [0,1,2,3,4,5,6,7,8];
    if(type(r)==='chat')return [0,1];
    if(type(r)==='spell')return [0];
    const a=[[0,1,2],[2,0,1],[1,2,0],[0,2,1],[1,0,2],[2,1,0]];
    const n=Number(r.id.slice(-1))*5+r.at*7;
    return a[n%a.length].map(i=>card(r).choices[i]);
  }
  function isRight(r,n){
    if(type(r)==='chat')return n===0||n===1;
    if(type(r)==='spell')return r.draft===card(r).answer;
    return choices(r)[n]===card(r).answer;
  }
  function validRun(id,r){
    if(!keys(r,Object.keys(round(id,0)))||r.id!==id||!uint(r.at,games[id].cards.length-1)||
       !['shown','help','tried','said','compared'].every(k=>typeof r[k]==='boolean')||
       typeof r.draft!=='string'||!/^[a-z]*$/.test(r.draft)||r.draft.length>(type(r)==='spell'?card(r).answer.length:0))return false;
    const items=choices(r),solved=r.pick!==-1;
    if(!distinct(r.wrong,items.length,n=>uint(n,items.length-1)&&!isRight(r,n))||
      type(r)==='spell'&&r.wrong.length||solved&&(!uint(r.pick,items.length-1)||!isRight(r,r.pick))||
      (r.said||r.compared)&&!solved||r.compared&&!r.said)return false;
    return r.tried===(solved||r.wrong.length>0||type(r)==='spell'&&r.tried);
  }
  function valid(s){
    return keys(s,['runs','finished','latest','said','compared',...modes])&&keys(s.runs,ids)&&
      (s.latest==null||own(s.runs,s.latest))&&Object.entries(s.runs).every(([id,r])=>validRun(id,r))&&
      distinct(s.finished,ids.length,id=>ids.includes(id))&&modes.every(k=>Array.isArray(s[k])&&s[k].length===2&&
        uint(s[k][0])&&uint(s[k][1],s[k][0]))&&uint(s.said)&&uint(s.compared,s.said);
  }
  function begin(s,id){
    if(!own(games,id))return;
    s.latest=id;
    return s.runs[id]??=round(id,0);
  }
  const change=r=>r.pick===-1;
  function input(r,v){
    if(!change(r)||type(r)!=='spell')return;
    r.draft=String(v).normalize('NFKC').toLowerCase().replace(/[^a-z]/g,'').slice(0,card(r).answer.length);
  }
  function mode(r){
    if(type(r)==='chat')return '';
    if(type(r)==='spell')return 'spell';
    return type(r)==='read'||r.shown?'read':'listen';
  }
  // A text fallback must not become listening evidence. Replays are only
  // counted when a new session is started after finishing the previous one.
  function answer(s,n,heard){
    const r=s.runs[s.latest];
    if(!r||!change(r)||!uint(n,choices(r).length-1)||r.wrong.includes(n))return;
    const t=type(r),k=mode(r);
    if(k==='listen'&&!heard||t==='spell'&&(!heard&&!r.shown||!r.draft))return;
    const good=isRight(r,n);
    if(!r.tried&&k&&s[k][0]<999999){
      s[k][0]++;
      if(good&&!r.help)s[k][1]++;
    }
    r.tried=true;
    if(good)r.pick=n;
    else if(t!=='spell')r.wrong.push(n);
    return good;
  }
  function mark(s,compared){
    const r=s.runs[s.latest];
    if(!r||change(r))return;
    if(!r.said&&s.said<999999){s.said++;r.said=true}
    if(compared&&r.said&&!r.compared&&s.compared<s.said){s.compared++;r.compared=true}
  }
  function next(s){
    const r=s.runs[s.latest];
    if(!r||change(r))return;
    if(r.at+1===games[r.id].cards.length){
      if(!s.finished.includes(r.id))s.finished.push(r.id);
      delete s.runs[r.id];delete s.latest;
      return true;
    }
    s.runs[r.id]=round(r.id,r.at+1);
    // A read-aloud or translation helps with every question about this passage.
    if(type(r)==='read'&&r.help)s.runs[r.id].help=true;
    return false;
  }
  function tiles(r){
    const item=card(r),pool=[...new Set(item.answer)];
    let n=item.answer.charCodeAt(0)+item.answer.length;
    while(pool.length<Math.max(6,new Set(item.answer).size+2)){
      const c=String.fromCharCode(97+(n%26));
      if(!pool.includes(c))pool.push(c);n+=7;
    }
    return pool.sort();
  }
  function feedback(r){
    const c=card(r);
    return type(r)==='chat'?c.replies[r.pick][0]:c.en;
  }
  function report(s){
    if(!s.said&&!s.finished.length&&!modes.some(k=>s[k][0]))return '';
    const ratio=(k,v)=>v+' '+(s[k][0]?s[k][1]+' / '+s[k][0]+'問':'未記録');
    return '<p><b>えいごの広場</b>　'+s.finished.length+'場面を完了<br>'+
      [ratio('listen','聞く'),ratio('read','読む'),ratio('spell','つづり')].join(' ・ ')+'<br>'+
      '話す練習 '+s.said+'回（うち録音を聞き比べた回数 '+s.compared+'回）</p>'+
      '<small>各問でヒントを使わず最初に正解した数です。聞く・読むは最初に答えたときの提示方法で区別します。つづりは文字キーで答えた問題、話す練習は本人の確認です。録音や発音の点数は保存しません。</small>';
  }
  root.GardenEnglish={games,sets,foods,blank,valid,begin,card,type,choices,input,tiles,answer,mark,next,mode,feedback};
  S.register({id:'english',tiles:[['english','えいごの 広場','きく ・ はなす ・ よむ']],
    blank,valid,report,count:s=>s.finished.length,mount:ctx=>root.GardenEnglishUI(ctx)});
})(globalThis);
