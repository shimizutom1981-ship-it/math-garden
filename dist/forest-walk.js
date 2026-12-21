/* A side trip without rewards or progress writes. The animation belongs to
 * the visible scene only. Leaving it or changing profiles cancels the walk. */
const ForestWalk = (() => {
  'use strict';

  const actions = {walk:'あるく',hold:'てを つなぐ',rest:'ひとやすみ'};
  const lines = {
    walk:'いち、に、いち、に。いっしょに あるこう！',
    hold:'ぎゅっ。ずっと いっしょだよ。',
    rest:'木かげで、ひと休みしようか。'
  };
  function scene(mode){
    const a=avatarState();
    const [x,y]=ForestArt.hand(a);
    const baby=ForestArt.formFor(a,mainPetLevel())[0]===1;
    const point=`--ax:${baby?11.3:7.8}%;--ay:${baby?29.1:27.1}%;--px:${(315+x)/12.1}%;--py:${(48+y)/10.8}%`;
    const pose=mode==='rest'?'nap':mode==='hold'?'reach':'';
    const pet=ForestArt.pet(FRIENDS[0],mainPetLevel(),game().equipped,a,false,new Date(),pose);
    return `<div class="fg-field fg-${mode}" style="${point}">
      <div class="fg-track"><div class="fg-cast">
        ${mode==='hold'?ForestArt.step(a,baby):''}
        <button class="fg-child" data-walk="turn" aria-label="アバターを くるりと まわす">
          ${mode==='rest'?ForestArt.seated(a):avatarArt()}</button>
        <button class="fg-buddy" data-walk="turn" aria-label="にわっちを なでる">${pet}</button>
        ${mode==='hold'?'<span class="fg-hearts" aria-hidden="true">♥</span>':''}
        ${mode==='rest'?'<span class="fg-snooze" aria-hidden="true">z ᴢ Z</span>':''}
      </div></div>
    </div>`;
  }
  function select(mode){
    if(view!=='forest'||!Object.hasOwn(actions,mode))return;
    const panel=app.querySelector('.fg-walk-panel');
    if(!panel)return;
    panel.querySelector('.fg-window').innerHTML=scene(mode);
    panel.querySelector('.fg-line').textContent=lines[mode];
    speak(lines[mode]);
    for(const button of panel.querySelectorAll('nav [data-walk]')){
      button.setAttribute('aria-pressed',String(button.dataset.walk===mode));
    }
    // No global timer. An inactive or detached scene cannot put a new
    // learner to sleep. Reduced motion leaves the three choices manual.
    if(mode==='walk'){
      const track=panel.querySelector('.fg-track');
      track.addEventListener('animationend',event=>{
        if(event.target===track&&event.animationName==='fg-route'&&track.isConnected)select('rest');
      });
    }
  }
  function open(){
    if(view!=='home')return;
    leaveQuizScreen();view='forest';session=null;
    app.innerHTML=`<section class="fg-walk-panel panel">
      <div class="fg-walk-top"><button class="sub" onclick="home()">← にわへ</button>
        <h1 tabindex="-1">ふたりの おさんぽ</h1><button class="sub" onclick="avatarRoom()">きせかえ</button></div>
      <div class="fg-window"></div>
      <p role="status" class="fg-line"></p>
      <nav aria-label="ふたりの あそび">${Object.entries(actions).map(([id,name])=>
        `<button type="button" class="sub" data-walk="${id}">${name}</button>`).join('')}</nav>
    </section>`;
    const panel=app.querySelector('.fg-walk-panel');
    panel.addEventListener('click',event=>{
      const button=event.target.closest?.('[data-walk]');
      if(!button||view!=='forest'||!panel.isConnected)return;
      const action=button.dataset.walk;
      if(action!=='turn'){select(action);return}
      panel.querySelector('.fg-line').textContent=button.classList.contains('fg-child')?'くるん！ じょうずに まわれたよ。':'えへへ、だいすき！';
      if(button.classList.contains('fg-child'))speak('くるん！');
      else GardenSpeech.reaction('pet');
      if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
        button.firstElementChild.animate?.([
          {transform:'rotateY(0)'},{transform:'translateY(-9%) rotateY(175deg)'},{transform:'rotateY(360deg)'}
        ],{duration:790,easing:'ease-in-out'});
      }
    });
    select('walk');
    panel.querySelector('h1').focus({preventScroll:true});
    window.scrollTo?.(0,0);
  }
  return {open,scene};
})();
