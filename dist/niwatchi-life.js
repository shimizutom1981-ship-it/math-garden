/* Niwatchi's daily life. Local, per-child saves; play never changes learning scores. */
(function(){
'use strict';
const {furniture,clothes,foods,ingredients,recipes,trips,stories,rewards,tabs,gifts}=window.NiwatchiContent;
const C=FlowerCatalog,S=FlowerStore,A=FlowerArt;
let tab='play',slot=0,renderToken=0,renderProfile=null,chosen=[];
const validObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const ids=(x,allowed)=>Array.isArray(x)?[...new Set(x.filter(id=>allowed.includes(id)))]:[];
const capacity=()=>mainPetLevel()>=50?5:mainPetLevel()>=20?4:3;
const friendLevel=id=>id==='main'?mainPetLevel():1+Math.floor((game().friends?.[id]?.growth||0)/3);
const storyOpen=s=>mainPetLevel()>=FRIENDS.find(f=>f.id===s.friend).at&&friendLevel(s.friend)>=s.level;
function state(){
 const g=game(),r=roomState();friendState();let l=g.life;if(!validObject(l))l=g.life={};l.version=1;
 if(!Array.isArray(l.placements))l.placements=[r.furniture,'none','none','none','none'];
 l.placements=Array.from({length:5},(_,n)=>ROOM_ITEMS.some(i=>i.id===l.placements[n]&&i.slot==='furniture'&&r.owned.includes(i.id))?l.placements[n]:'none');
 l.completed=ids(l.completed,stories.map(s=>s.id));l.souvenirs=ids(l.souvenirs,gifts.map(i=>i.id));l.cooked=ids(l.cooked,recipes.map(i=>i.id));
 if(!validObject(l.trip)||!trips.some(t=>t.id===l.trip.id)||![0,1,2].includes(l.trip.step)||!Array.isArray(l.trip.picks)||l.trip.picks.length!==l.trip.step||l.trip.picks.some(n=>n!==0&&n!==1))l.trip=null;
 if(!validObject(l.story)||!stories.some(s=>s.id===l.story.id)||![0,1,2].includes(l.story.step)||!Array.isArray(l.story.picks)||l.story.picks.length!==l.story.step||l.story.picks.some(n=>n!==0&&n!==1))l.story=null;
 if(!recipes.some(r=>r.id===l.dish))l.dish=null;
 const allowed=['hello','room',...FRIENDS.map(f=>'friend-'+f.id),...trips.map(t=>'trip-'+t.id),...stories.map(s=>'story-'+s.id),...recipes.map(r=>'cook-'+r.id)];
 const seen=new Set();l.album=(Array.isArray(l.album)?l.album:[]).filter(m=>validObject(m)&&allowed.includes(m.id)&&validObject(m.photo)&&!seen.has(m.id)&&seen.add(m.id)).slice(0,40);
 return l;
}
function snapshot(friend=selectedFriend().id){return {friend,level:friendLevel(friend),mainLevel:mainPetLevel(),wall:roomState().wall,floor:roomState().floor||'none',items:[...state().placements],equipped:{...(friend==='main'?game():game().friends[friend]).equipped},avatar:{...avatarState()},avatarStage:avatarGrowthStage(),date:todayKey()};}
function remember(id,title,icon,friend){const l=state();if(l.album.some(m=>m.id===id))return false;const photo=snapshot(friend);l.album.push({id,title,icon,photo});return true;}
function sync(persist=true){
 const before=JSON.stringify(game());const l=state();syncFriendKeepsakes(false);
 remember('hello','にわっちとの まいにち','🌱');
 for(const f of FRIENDS.slice(1))if(mainPetLevel()>=f.at)remember('friend-'+f.id,f.name+'が なかまに！',f.icon,f.id);
 if(l.placements.filter(x=>x!=='none').length>=3)remember('room','はじめての おへやづくり','🏡');
 if(persist&&JSON.stringify(game())!==before)save();
}
function btn(action,value,label,disabled=false,extra=''){return `<button class="sub" onclick="NiwatchiLife.act('${action}','${value}',${renderToken})" ${disabled?'disabled':''} ${extra}>${label}</button>`;}
const lock=(level,owned=false)=>!owned&&mainPetLevel()<level;
function placed(){
 return '<div class="nl-furniture" aria-label="かざっている かぐ">'+state().placements.slice(0,capacity()).map((id,n)=>
  '<span class="nl-place nl-place-'+n+'" title="'+(C.get(id)?.name||'')+'">'+A.icon(id)+'</span>').join('')+'</div>';
}
function nextReward(){
 const level=mainPetLevel(),next=rewards.find(r=>r.level>level);
 const xp=FlowerRewards.status(game().bloom.xp);
 const line=next?'🎁 つぎは Lv.'+next.level+'　'+next.name:'🌈 '+xp.title+'　Lv.'+level;
 return '<details class="nl-unlocks"><summary>'+line+'</summary>'+
  '<p>にわっちの しょうごう　<strong>'+xp.title+'</strong><br>いままでに '+xp.xp.toLocaleString('ja-JP')+' XP</p>'+
  '<p>おべんきょうで そだつよ。おやすみしても ちいさく ならないよ。</p>'+
  '<ol>'+rewards.map(r=>'<li class="'+(r.level<=level?'nl-earned':'')+'">'+(r.level<=level?'✓ ':'🔒 ')+'Lv.'+r.level+' '+r.name+'</li>').join('')+'</ol></details>';
}
function playPanel(){const f=selectedFriend();return `<h2>${f.name}と あそぼう</h2><p>タップでも なでなで できるよ。あそびは いつでも むりょう。</p><div class="nl-grid nl-play">${[['stroke','🤲','なでなで',1],['tickle','💗','こちょこちょ',2],['jump','🐾','ジャンプ',4],['ball','⚽','ボールあそび',7],['fly','☁️','そらを とぶ',15]].map(([id,icon,name,lv])=>btn('play',id,icon+' '+name+(lock(lv)?'<small>にわっち Lv.'+lv+'</small>':''),lock(lv))).join('')}${btn('play','five','🙌 ハイタッチ'+(petLevel()<3?'<small>'+f.name+' Lv.3</small>':''),petLevel()<3)}${btn('play','dance','🎵 なかよし ダンス'+(petLevel()<5?'<small>'+f.name+' Lv.5</small>':''),petLevel()<5)}</div><h3>いっしょに あそぶ ともだち</h3>${friendPicker()}<p class="nl-note">すきな ともだちを えらんで、ごはんや おはなしを たのしもう。</p>`;}
function roomPanel(){
 const l=state();
 const buttons=Array.from({length:capacity()},(_,n)=>btn('slot',String(n),(n+1)+' '+(A.icon(l.placements[n])||'あき'),false,'aria-pressed="'+(slot===n)+'"'));
 return '<h2>じぶんだけの おへや</h2><p>ばしょを えらんで かざろう。いま '+capacity()+'こ かざれるよ。</p>'+
  '<div class="nl-slots">'+buttons.join('')+'</div>'+
  '<button class="primary" onclick="FlowerShop.open(\'room\','+slot+')">かぐ・かべ・ゆかを えらぶ</button>'+
  btn('furniture','none','ここを かたづける',l.placements[slot]==='none')+btn('theme','','テーマを そろえる')+
  '<p class="nl-note">かべがみに あわせて、もっている かぐを ならべるよ。</p>';
}
const matches=[{id:'marine',name:'マリン',pet:'sailorhat',outfit:'sailor',accessory:'sailorbow'},{id:'berry',name:'いちご',pet:'berryhat',outfit:'berrydress',accessory:'ribbon'},{id:'star',name:'ほしぞら',pet:'starnecklace',outfit:'star',accessory:'starclip'}];
function dressPanel(){
 const pet=friendState();
 const on=Object.values(C.clean(pet.equipped)).map(id=>btn('dress',id,A.icon(id)+'<small>'+C.get(id).name+'を はずす</small>')).join('');
 const pairs=matches.map(m=>{
   const i=C.get(m.pet),own=S.owns(game(),i),sold=S.inBox(game(),i.id);
   return '<div class="nl-card"><span class="nl-icon">'+A.icon(i.id)+'</span><strong>'+m.name+'</strong>'+
    btn('match',m.id,own?'おそろいに きがえる':sold?'もどす はこに あるよ':i.cost+'コインで おそろい',sold||!own&&game().coins<i.cost)+'</div>';
 }).join('');
 return '<h2>'+selectedFriend().name+'の きせかえ</h2>'+
  '<button class="primary" onclick="FlowerShop.open(\'wear\')">きがえる・コーデを みる</button>'+
  '<button class="sub" onclick="FlowerShop.open(\'shop\')">おみせで ためす</button>'+
  '<p class="nl-note">ともだちごとに おぼえるよ。</p><div class="nl-grid nl-worn">'+on+'</div>'+
  '<h3>じぶんと おそろい</h3><button class="sub fg-pair-link" onclick="avatarRoom()">ふたりの おそろい 10しゅるい</button>'+
  '<div class="nl-match-preview">'+gardenPortrait(selectedFriend())+'</div><div class="nl-grid">'+pairs+'</div>';
}
function foodCard(food){
 const locked=lock(food.level||1),short=game().coins<PLAY_COST.meal;
 const label=locked?'🔒 Lv.'+food.level:short?'コインが たりないよ':PLAY_COST.meal+'🪙で あげる';
 return `<button type="button" class="nl-card" onclick="NiwatchiLife.act('food','${food.id}',${renderToken})" ${locked||short?'disabled':''}><span class="nl-icon" aria-hidden="true">${food.emoji}</span><strong>${food.name}</strong><small>${label}</small></button>`;
}
function foodPanel(){const l=state(),f=selectedFriend(),dish=recipes.find(r=>r.id===l.dish);return `<h2>${f.name}の ごはん</h2><p>どれも ${PLAY_COST.meal}🪙。いっしょに おいしく たべよう。せいちょうは おべんきょうで！</p><div class="nl-grid">${PET_FOODS.map(foodCard).join('')}</div><h3>ふたつの ざいりょうで おりょうり</h3>${mainPetLevel()<8?'<p>🔒 にわっち Lv.8で キッチンが ひらくよ。</p>':dish?'<div class="nl-recipe"><span class="nl-icon">'+dish.icon+'</span><h3>'+dish.name+'が できたよ！</h3><p>あとで あげても だいじょうぶ。'+FRIENDS.find(f=>f.id===dish.favorite).name+'の だいこうぶつ！</p>'+btn('serve',dish.id,f.name+'に あげる（おかねは いらないよ）')+'</div>':'<p>レシピを みて、ざいりょうを ふたつ えらぼう。</p><div class="nl-ingredients">'+ingredients.map(i=>btn('ingredient',i.id,i.icon+' '+i.name,false,'aria-pressed="'+chosen.includes(i.id)+'"')).join('')+'</div>'+btn('cook','','🍳 '+PLAY_COST.meal+'🪙で つくる',chosen.length!==2||game().coins<PLAY_COST.meal)}<div class="nl-grid">${recipes.map(r=>'<div class="nl-card"><strong>'+r.icon+' '+r.name+'</strong><p>'+r.pair.map(id=>{const i=ingredients.find(x=>x.id===id);return i.icon+' '+i.name}).join(' ＋ ')+'</p><small>'+(lock(r.level)?'🔒 にわっち Lv.'+r.level:l.cooked.includes(r.id)?'✓ つくったことが あるよ':'つくれるよ')+'</small></div>').join('')}</div>`;}
function trainPicture(){const r=railState();return `<div class="nl-train-window"><div class="nl-train" style="--train:${RAIL_COLORS[r.color][1]}">${Array.from({length:r.cars},(_,i)=>`<div class="nl-car ${i===0?'nl-engine':''}"><div>${i===0?'<span class="nl-driver">'+avatarArt()+'</span>':''}${i===0?r.passengers.map(id=>FRIENDS.find(f=>f.id===id)).filter(Boolean).map(f=>petArt(f,false)).join(''):'🪟 🪟'}</div><small>${i===0?({local:'でんしゃ',express:'とっきゅう',steam:'きかんしゃ'}[r.head]):''} ${{stripe:'━━',stars:'★ ★',dots:'● ●'}[r.pattern]}</small></div>`).join('')}</div></div>`;}
function tripPanel(){const l=state(),p=l.trip,t=trips.find(t=>t.id===p?.id);if(t){return `<h2>${t.icon} ${t.name}</h2><div class="nl-destination" style="background:${t.color}"><div class="nl-landscape">${t.scene}</div>${trainPicture()}</div><p class="nl-step">たびの きろく ${p.step+1} / 3</p><div class="nl-event">${p.step===0?'<p>'+t.intro+'</p><div class="nl-grid">'+t.choices.map((v,n)=>btn('tripChoice',String(n),v)).join('')+'</div>':p.step===1?'<p>'+t.results[p.picks[0]]+'</p><p>'+t.event+'</p><div class="nl-grid">'+t.options.map((v,n)=>btn('tripChoice',String(n),v)).join('')+'</div>':'<p>'+t.end[p.picks[1]]+'</p><span class="nl-icon">'+t.giftIcon+'</span><p>'+t.giftName+'を おへやに かざろう。</p>'+btn('tripFinish',t.id,'🎁 おみやげを もって かえる')}</div>${btn('tripPause','','あとで つづける')}`;}
 return `<h2>じぶんの でんしゃで おでかけ</h2><p>おでかけは むりょう。おみやげと おもいでを あつめよう。</p>${trainPicture()}${btn('train','','🚆 でんしゃ・のる ともだちを えらぶ')}<div class="nl-grid">${trips.map(t=>'<div class="nl-card"><span class="nl-icon">'+t.icon+'</span><strong>'+t.name+'</strong><small>'+t.giftIcon+' '+t.giftName+'</small>'+btn('tripStart',t.id,lock(t.level)?'🔒 にわっち Lv.'+t.level:'しゅっぱつ！',lock(t.level))+'</div>').join('')}</div>`;}
function storyPanel(){const l=state(),p=l.story,s=stories.find(s=>s.id===p?.id),f=selectedFriend();if(s){return `<h2>${s.icon} ${s.name}</h2><p>${FRIENDS.find(f=>f.id===s.friend).name}の おはなし ${p.step+1} / 3</p><div class="nl-event">${p.step===0?'<p>'+s.intro+'</p><div class="nl-grid">'+s.choices.map((v,n)=>btn('storyChoice',String(n),v)).join('')+'</div>':p.step===1?'<p>'+s.results[p.picks[0]]+'</p><p>'+s.event+'</p><div class="nl-grid">'+s.options.map((v,n)=>btn('storyChoice',String(n),v)).join('')+'</div>':'<p>'+s.end+'</p>'+btn('storyFinish',s.id,'📷 おもいでに のこす')}</div>${btn('storyPause','','あとで つづける')}`;}
 return `<h2>${f.name}の おはなし</h2><p>えらびながら いっしょに あそぼう。${f.id==='main'?'にわっちの Lv.1・5・10':'ともだちの Lv.1・3・5'}で おはなしが ふえるよ。</p>${friendPicker()}<div class="nl-grid">${stories.filter(s=>s.friend===f.id).map(s=>'<div class="nl-card"><span class="nl-icon">'+s.icon+'</span><strong>'+s.name+'</strong>'+btn('storyStart',s.id,!storyOpen(s)?'🔒 '+f.name+' Lv.'+s.level:l.completed.includes(s.id)?'もういちど あそぶ':'おはなしを はじめる',!storyOpen(s))+'</div>').join('')}</div>${friendKeepsakeProgress()}`;}
function photo(m){const p=m.photo,f=FRIENDS.find(f=>f.id===p.friend)||FRIENDS[0],wall=ROOM_ITEMS.find(i=>i.id===p.wall&&i.slot==='wall')||ROOM_ITEMS[0],level=Number.isSafeInteger(p.level)&&p.level>0?p.level:1,e=validObject(p.equipped)?p.equipped:{},items=Array.isArray(p.items)?p.items:[];
 const avatar={avatar:validObject(p.avatar)?{...p.avatar}:{},game:{growth:3*((Number.isSafeInteger(p.mainLevel)&&p.mainLevel>0?Math.min(p.mainLevel,100):1)-1)}};
 const date=typeof p.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.date)?new Date(p.date+'T12:00:00'):new Date();
 const costume=C.clean(e);
 const friend=ForestArt.pet(f,level,costume,avatarState(avatar),false,Number.isFinite(date.valueOf())?date:new Date());
 return `<div class="nl-photo" style="background:${wall.color}">${window.FlowerRoom?.scenery(wall.id,p.floor)||''}<span class="nl-photo-avatar">${avatarArt(avatar,p.avatarStage??null)}</span>${friend}<div>${items.slice(0,5).map(id=>C.get(id)?.slot==='furniture'?A.icon(id):'').join(' ')}</div><small>${f.name} Lv.${level}</small></div>`;
}
function albumPanel(){const l=state();return `<h2>おもいで アルバム <small>${l.album.length}まい</small></h2><p>はじめての おでかけ、おりょうり、おはなしを じどうで のこすよ。しゃしんは そのときの きせかえと おへや。</p><div class="nl-grid">${[...l.album].reverse().map(m=>'<article class="nl-memory">'+photo(m)+'<strong>'+esc(String(m.icon||'📷'))+' '+esc(String(m.title||'おもいで'))+'</strong><small>'+esc(String(m.photo.date||''))+'</small></article>').join('')}</div><h3>おでかけの たからもの</h3><div class="nl-grid">${gifts.map(i=>'<div class="nl-card"><span class="nl-icon">'+(l.souvenirs.includes(i.id)?A.icon(i.id):'🔒')+'</span><strong>'+i.name+'</strong><small>'+(l.souvenirs.includes(i.id)?'おへやに かざれるよ':'おでかけで みつけよう')+'</small></div>').join('')}</div>${friendKeepsakeShelf()}`;}
function render(message=''){
 const oldPanel=app.querySelector('.nl-content'),scroll=view==='pet'&&renderProfile===person()?(oldPanel?.scrollTop||0):0;
 if(renderProfile!==person()){tab='play';chosen=[];slot=0;renderProfile=person()}
 renderToken++;leaveQuizScreen();view='pet';session=null;sync();slot=Math.min(slot,capacity()-1);
 const panel={play:playPanel,room:roomPanel,dress:dressPanel,food:foodPanel,trip:tripPanel,story:storyPanel,album:albumPanel}[tab];
 app.innerHTML=`<section class="nl-room"><div class="nl-top"><button class="sub" onclick="home()">← にわへ</button><strong>🌱 にわっちと ともだち</strong><span class="coin">🪙 ${game().coins}</span></div><div class="nl-layout"><aside class="nl-preview" style="background:${roomColor()}"><h1>${esc(person().name)}の ${selectedFriend().name}</h1><div class="nl-stage">${window.FlowerRoom?.scenery(roomState().wall,roomState().floor)||''}<div class="pet-room-cast">${petArt()}</div>${placed()}<span class="nl-ball" aria-hidden="true">⚽</span></div><div class="nl-level">${petLevelBadge()}</div><p class="game-status" role="status" aria-live="polite">${esc(message||'きょうは なにして あそぼう？')}</p>${selectedFriend().id==='main'?'<button class="sub fg-form-link" onclick="avatarRoom(\'\',\'form\')">すがたを えらぶ</button>':''}${nextReward()}</aside><div class="nl-workspace"><nav class="nl-tabs" aria-label="にわっちの あそび">${tabs.map(([id,icon,name])=>btn('tab',id,icon+'<span>'+name+'</span>',false,'aria-pressed="'+(id===tab)+'"')).join('')}</nav><div class="nl-content pet-room-controls" tabindex="-1">${panel()}</div></div></div></section>`;
 const next=app.querySelector('.nl-content');if(next)next.scrollTop=scroll;
}
function purchase(i){
 if(!i)return false;
 return i.id==='none'||S.owns(game(),i)||S.buy(game(),i);
}
function react(kind){
 const f=selectedFriend(),lv={stroke:1,tickle:2,ball:7,jump:4,fly:15};if(lv[kind]&&lock(lv[kind])||kind==='five'&&petLevel()<3||kind==='dance'&&petLevel()<5)return;
 const words={main:['ほっぺが ゆるんじゃう。だいすき！','くすぐったいよ〜！ えへへ！','ころころ、まてまて！'],momo:['はなびら ふわり。ありがとう！','くすくす！ はなびらが ゆれるよ！','はなびらと いっしょに ボールを ぽん！'],sora:['ふわふわ、きもちいいな。','ふふふっ！ くもが ぷるぷる！','ふわりと とんで、ボールを キャッチ！'],hoshi:['うれしくて きらきら しちゃう！','あはは！ ほしが ぴかぴか！','ぴょーん！ ほしの ジャンプで キャッチ！']};
 const message=kind==='jump'?'ぴょーん！ とべたよ！':kind==='fly'?'ふわり！ おそらが みえるよ！':kind==='five'?'ぱちん！ '+f.name+'と ハイタッチ！':kind==='dance'?f.name+'と なかよし ダンス！':words[f.id][['stroke','tickle','ball'].indexOf(kind)];
 if(!message)return;const status=app.querySelector('.game-status');if(status)status.textContent=message;
 petReaction(kind==='fly'?'pet-flying':kind==='stroke'?'pet-petted':kind==='tickle'?'pet-dance':kind==='dance'?'pet-dance':'pet-hop',kind==='ball'?'⚽ ✨':kind==='five'?'🙌 ♥':'♥ ♥ ♥');
 if(kind==='ball'){const stage=app.querySelector('.nl-stage');stage?.classList.remove('nl-playing-ball');if(stage){void stage.offsetWidth;stage.classList.add('nl-playing-ball')}}
 if(kind==='stroke'&&f.id==='main')GardenSpeech.reaction('pet');
 else speak(message);
 playFeedSound(kind==='dance');
}
const originalFeed=feedPet;
feedPet=function(id='apple'){const food=PET_FOODS.find(f=>f.id===id);if(!food||lock(food.level||1))return;const before=game().coins;originalFeed(id);if(game().coins<before){const favorites={main:'sandwich',momo:'strawberry',sora:'rice',hoshi:'pudding'};if(favorites[selectedFriend().id]===id){const status=app.querySelector('.game-status');if(status)status.textContent+=' だいこうぶつ！ とびきり うれしい！';petReaction('pet-dance','✨ '+food.emoji+' ✨')}}};
petNiwatchi=function(){if(view==='pet')react('stroke')};
function act(action,value,token){
 if(view!=='pet'||renderProfile!==person()||token!==renderToken)return;
 const l=state(),g=game();let message='';
 const prior=JSON.stringify(g),ingredientsBefore=chosen.slice();
 if(action==='tab'){if(!tabs.some(t=>t[0]===value))return;tab=value;render();const content=app.querySelector('.nl-content');if(content)content.scrollTop=0;return}
 if(action==='play'){react(value);return}
 if(action==='slot'){const n=Number(value);if(!Number.isInteger(n)||n<0||n>=capacity())return;slot=n}
 else if(['furniture','wall','floor','theme','dress','match'].includes(action)){
  const ok=S.commit(()=>{
   if(action==='dress'){
    const i=C.get(value);
    if(!i||i.room||!purchase(i))return false;
    message='きせかえしたよ！';
    return S.wear(g,friendState(),i,true);
   }
   if(action==='match'){
    const m=matches.find(m=>m.id===value);if(!m)return false;
    const i=C.get(m.pet);if(!purchase(i))return false;
    S.wear(g,friendState(),i);
    delete avatarState().pair;
    Object.assign(avatarState(),{outfit:m.outfit,accessory:m.accessory});
    message='じぶんも '+selectedFriend().name+'も おそろい！';
    return true;
   }
   const r=roomState();
   if(action==='theme'){
    const theme=ROOM_THEMES[r.wall],series=C.get(r.wall)?.series;
    const items=ROOM_ITEMS.filter(i=>i.slot==='furniture'&&r.owned.includes(i.id)&&(theme&&i.theme===theme||series&&i.series===series));
    if(!items.length){message='この テーマの かぐが まだ ないよ。';return false}
    l.placements=Array.from({length:5},(_,n)=>n<capacity()?items[n]?.id||'none':l.placements[n]);
    r.furniture=l.placements[0];message='テーマを そろえて かざったよ！';
    return true;
   }
   const i=ROOM_ITEMS.find(i=>i.id===value&&i.slot===action);
   if(!purchase(i))return false;
   if(action==='furniture'){
    l.placements[slot]=value;
    r.furniture=l.placements[0];
   }else r[action]=value;
   message='おへやを かざったよ！';
   return true;
  });
  render(ok?message:'えらべなかったよ。コインや きろくを たしかめてね。');
  return;
 }
 else if(action==='food'){feedPet(value);return}
 else if(action==='ingredient'){if(lock(8)||l.dish||!ingredients.some(i=>i.id===value))return;if(chosen.includes(value))chosen=chosen.filter(x=>x!==value);else if(chosen.length<2)chosen.push(value);else{render('ふたつ えらんでいるよ。かえるときは、もういちど タップして はずそう。');return}}
 else if(action==='cook'){
  if(lock(8)||l.dish||chosen.length!==2||g.coins<PLAY_COST.meal)return;
  const r=recipes.find(r=>r.pair.every(x=>chosen.includes(x)));if(!r){render('この くみあわせは レシピに ないみたい。したの レシピを みてみよう。');return}
  if(lock(r.level)){render('この レシピは にわっち Lv.'+r.level+'で つくれるよ。');return}
  g.coins-=PLAY_COST.meal;l.dish=r.id;chosen=[];if(!l.cooked.includes(r.id))l.cooked.push(r.id);remember('cook-'+r.id,r.name+'を つくったよ',r.icon);message='おりょうり できあがり！';
 }
 else if(action==='serve'){
  const r=recipes.find(r=>r.id===value&&l.dish===value);if(!r)return;
  l.dish=null;message=r.icon+' '+selectedFriend().name+'が おいしく たべたよ！'+(selectedFriend().id===r.favorite?' だいこうぶつ！ とっても うれしい！':'');
 }
 else if(action==='train'){tab='trip';save();railRoom();return}
 else if(action==='tripStart'){const t=trips.find(t=>t.id===value);if(!t||lock(t.level)||l.trip)return;railState();l.trip={id:value,step:0,picks:[]}}
 else if(action==='tripChoice'){if(!l.trip||l.trip.step>=2||!['0','1'].includes(value))return;l.trip.picks.push(Number(value));l.trip.step++}
 else if(action==='tripFinish'){
  const t=trips.find(t=>t.id===value&&l.trip?.id===value);if(!t||l.trip.step!==2)return;
  if(!l.souvenirs.includes(t.gift))l.souvenirs.push(t.gift);const r=roomState();if(!r.owned.includes(t.gift))r.owned.push(t.gift);if(!g.bloom.seen.includes(t.gift))g.bloom.seen.push(t.gift);
  remember('trip-'+t.id,t.name+'へ はじめての たび',t.icon);l.trip=null;message='おかえり！ おみやげは おへや、しゃしんは アルバムに あるよ。';
 }
 else if(action==='tripPause'){tab='play';message='たびの つづきは「おでかけ」で いつでも あそべるよ。'}
 else if(action==='storyStart'){const s=stories.find(s=>s.id===value);if(!s||!storyOpen(s)||l.story)return;l.story={id:value,step:0,picks:[]}}
 else if(action==='storyChoice'){if(!l.story||l.story.step>=2||!['0','1'].includes(value))return;l.story.picks.push(Number(value));l.story.step++}
 else if(action==='storyFinish'){const s=stories.find(s=>s.id===value&&l.story?.id===value);if(!s||l.story.step!==2)return;if(!l.completed.includes(value))l.completed.push(value);remember('story-'+value,s.name,s.icon,s.friend);l.story=null;message='おはなしの おもいでが アルバムに ふえたよ！'}
 else if(action==='storyPause'){tab='play';message='おはなしの つづきは「おはなし」で また あそぼう。'}
 else return;
 if(!save()){
  person().game=JSON.parse(prior);chosen=ingredientsBefore;
  render('ほぞん できなかったよ。おうちの ひとと たしかめてね。');return;
 }
 render(message);
 // Read the authored scene only. The album and the child's data stay on screen.
 if(action==='serve')GardenSpeech.reaction('meal');
 else if(action==='tripStart'||action==='tripChoice'||action==='storyStart'||action==='storyChoice'){
  const trip=action.startsWith('trip'),p=trip?l.trip:l.story;
  const scene=(trip?trips:stories).find(s=>s.id===p.id);
  speak(NiwatchiScenes.scene(scene,p.step,p.picks));
 }else if(message)speak(message);
 if(['tripStart','tripChoice','tripFinish','storyStart','storyChoice','storyFinish'].includes(action)){const panel=app.querySelector('.nl-content');if(panel)panel.scrollTop=0}if(action==='serve'){petReaction('pet-dance','✨ ♥ ✨');playFeedSound(true)}
}
petRoom=render;
window.NiwatchiLife={act,state,sync,token:()=>renderToken,rewards,trips,stories,recipes,clothes,furniture,capacity,storyOpen,photo};
const oldRailRoom=railRoom;
railRoom=function(message=''){oldRailRoom(message);app.querySelector('.rail-room')?.insertAdjacentHTML('beforeend','<div class="nl-rail-link"><h2>🚂 でんしゃで おでかけ</h2><p>おはなばたけ・うみ・ゆきの まち・ほしの おかへ。</p><button class="primary" onclick="NiwatchiLife.openTrips()">いきさきを えらぶ →</button></div>')};
window.NiwatchiLife.openTrips=function(){if(view!=='rail')return;renderProfile=person();tab='trip';render()};
})();
