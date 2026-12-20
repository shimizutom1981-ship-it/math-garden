(function(root){
  'use strict';
  const S=root.GardenStudio,A=root.GardenAtlas,D=root.GardenTownData;
  const {own,uint,keys,distinct}=S;
  const {buildings,requests,industries,history}=D;
  const lines=Object.keys(industries),sites=Object.keys(buildings);
  const blank=()=>({map:[],trip:[],past:[],lots:Array(6).fill(''),plan:'',work:{farm:0,fish:0,works:0}});
  const built=s=>s.lots.filter(Boolean).length;
  const finished=(s,k)=>s.work[k]===industries[k].steps.length;
  const business=s=>lines.filter(k=>finished(s,k));
  const townCount=s=>s.map.length+s.trip.length+s.past.length+built(s)+lines.reduce((n,k)=>n+s.work[k],0);
  const number=n=>uint(n,47)&&n>0;
  function valid(s){
    if(!keys(s,Object.keys(blank()))||!distinct(s.map,47,number)||!distinct(s.trip,47,number)||
       !distinct(s.past,history.length,n=>uint(n,history.length-1))||
       !keys(s.work,lines)||!lines.every(k=>uint(s.work[k],industries[k].steps.length))||
       !Array.isArray(s.lots)||s.lots.length!==6||s.lots.some(k=>k!==''&&!sites.includes(k)))return false;
    const n=built(s);
    return requests.slice(0,n).every(([id])=>s.lots.includes(id))&&
      (s.plan===''||n<requests.length&&requests[n][0]===s.plan);
  }
  function nextPlace(s,kind,area,after=0){
    const ids=A.inRegion(area);
    const start=ids.indexOf(after)+1;
    return ids.slice(start).concat(ids.slice(0,start)).find(id=>!s[kind].includes(id))||0;
  }
  function solve(s,k,id,choice){
    if(!['map','trip','past'].includes(k)||
       !(k==='past'?uint(id,history.length-1):number(id))||
       !(k==='map'?A.choices(id).includes(choice):uint(choice,2)))return;
    if(choice!==(k==='map'?id:0))return false;
    if(!s[k].includes(id))s[k].push(id);
    return true;
  }
  function choose(s,k){
    const i=built(s);
    if(s.plan||i===requests.length||!sites.includes(k))return;
    if(requests[i][0]!==k)return false;
    s.plan=k;return true;
  }
  function place(s,n){
    if(!uint(n,5)||!s.plan||s.lots[n])return false;
    s.lots[n]=s.plan;s.plan='';return true;
  }
  function swap(s,i,j){
    if(!uint(i,5)||!uint(j,5)||i===j||!s.lots[i])return false;
    [s.lots[j],s.lots[i]]=[s.lots[i],s.lots[j]];return true;
  }
  function produce(s,k,i,n){
    if(!own(industries,k)||!uint(n,2)||finished(s,k)||s.work[k]!==i)return;
    if(n!==0)return false;
    s.work[k]++;
    return true;
  }
  function report(s){
    if(!townCount(s))return '';
    const items=business(s).map(k=>industries[k].name);
    return '<p><b>日本の旅と町づくり</b>　地図 '+s.map.length+' / 47 ・ 旅 '+s.trip.length+' / 47<br>'+
      '施設 '+built(s)+' / 6 ・ 産業 '+items.length+' / 3'+(items.length?'（'+items.join('、')+'）':'')+
      ' ・ 歴史の人物 '+s.past.length+' / '+history.length+'</p>';
  }
  root.GardenTown={...D,lines,sites,blank,valid,built,finished,business,nextPlace,solve,choose,place,swap,produce};
  S.register({id:'town',tiles:[['town','わたしの 町','日本の 旅 ・ 町づくり']],
    blank,valid,report,count:townCount,mount:ctx=>root.GardenTownUI(ctx)});
})(globalThis);
