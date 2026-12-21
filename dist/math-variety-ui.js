/* Add representations within existing stages, without changing any persisted state. */
MathLifeExpansion.install(GardenQuestions);
const beforeFractionVariety=makeCurriculumMath;
makeCurriculumMath=function(i){
 const m=curriculumMathCourses[i];
 if(m?.id==='lifeClock' && m.stage===1){
  const item=beforeFractionVariety(i);
  return item.meta?.op==='clockChoice' && stats(i).ok>=3?MathLifeExpansion.mixedClock(item):item;
 }
 if(!m||m.id!=='mathRational'||m.stage!==0)return beforeFractionVariety(i);
 const intro=FractionVariety.introductory(stats(i).ok||0);
 if(intro)return {...intro,i};
 // Alternate new representations and the original area-diagram generator.
 // Rotation lasts only for this set and never affects learner records.
 const state=session?(session.fractionVariety??={turn:0,seen:[]}):{turn:0,seen:[]};
 if(state.turn++%2===1)return beforeFractionVariety(i);
 return {...FractionVariety.pick(state.seen),i};
};

const beforeLifeMathAnswer=answer;
answer=function(index,button){
 const meta=q?.meta;
 if(view==='quiz' && !session?.done && !button.disabled && meta?.mixed){
  const chosen=meta.shown.find(option=>option.label===q.choices[index]);
  if(chosen && chosen.label!==q.answer){
   q.hint=chosen.m!==meta.m?'ながい はりを みてみよう。はんの ときは 6 だよ。':
    'みじかい はりを みてみよう。どの すうじを すぎたかな？';
  }
 }
 beforeLifeMathAnswer(index,button);
 if(meta?.op==='coinChange' && session?.done){
  document.querySelectorAll('.coin-trays button').forEach(coin=>coin.disabled=true);
 }
};

const beforeCoinHint=showHint;
showHint=function(event){
 beforeCoinHint(event);
 if(view!=='quiz' || !session || session.done || q?.meta?.op!=='coinChange')return;
 const picture=document.querySelector('[data-coin-picture]');
 if(!picture)return;
 const trays=document.createElement('div');
 trays.className='coin-trays';
 const price=q.meta.prices[0];
 trays.innerHTML='<div><strong>てもち</strong><div class="coin-pile"></div></div>'+
  '<div><strong>パンの ねだん（'+price+'えん）</strong><div class="coin-pile"></div></div>';
 const [hand,plate]=trays.querySelectorAll('.coin-pile');
 for(let i=0;i<q.meta.coinCount;i++){
  const coin=document.createElement('button');
  coin.type='button';
  coin.textContent='10円';
  coin.setAttribute('aria-label','10えんを おさらに のせる');
  coin.onclick=()=>{
   if(view!=='quiz' || !session || session.done || !trays.isConnected)return;
   const toPlate=coin.parentNode===hand;
   (toPlate?plate:hand).appendChild(coin);
   coin.setAttribute('aria-label',toPlate?'10えんを てもとに もどす':'10えんを おさらに のせる');
   coin.focus({preventScroll:true});
  };
  hand.appendChild(coin);
 }
 picture.replaceWith(trays);
};
