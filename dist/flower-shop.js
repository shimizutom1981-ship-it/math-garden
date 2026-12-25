/* Flower market. Rendering a card or fitting a piece never edits inventory. */
(function(root){
  'use strict';
  const C=FlowerCatalog,S=FlowerStore,A=FlowerArt,D=FlowerTrail;
  const {coin,ticket}=D;
  const rarity=Object.keys(FlowerSettings.rarity);
  const frame=(body,view='0 0 48 48')=>'<svg viewBox="'+view+'" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const {p,l,box,dot,flower,leaf,heart,gold,cream,mint,coral,rose,wood,blue,green,brass}=A.kit;
  const sign=frame(box(6,16,36,27,4,cream)+box(12,26,10,17,1,wood)+box(27,26,11,10,2,blue)+
    p('M3 16L8 5H40L45 16Z',coral)+[3,13.5,24,34.5].map((x,i)=>p('M'+x+' 16h10.5v2a5.25 5.25 0 0 1-10.5 0Z',i%2?cream:coral)).join(''));
  const sprout=frame(leaf(23,39,19,-48)+leaf(24,41,18,64,mint)+l('M23 41V18','#508643',3)+flower(24,17,15,rose,7));
  const petal=frame(p('M24 43Q-3 19 15 5L24 12L33 5Q51 19 24 43Z',rose,'#a44865',2)+l('M24 36L25 23','#fff4e7',3));
  const tick=frame(dot(24,24,20,green,'#397455',2)+l('M12 24L20 32L36 15',cream,5));
  const lock=frame(l('M13 24V14A11 11 0 0 1 35 14V24',brass,5)+box(8,20,32,23,4,gold)+heart(24,32,7,rose));
  const tabs={shop:'おみせ',wear:'きせかえ',room:'おへや',book:'ずかん',box:'もどす箱'};
  const pageSize=12;
  let ui,owner,generation=0,busy=false;
  const live=()=>view==='flower'&&person()===owner;
  const btn=(action,id,label,cls='',extra='')=>'<button type="button" class="fl-btn '+cls+'" data-fl="'+action+'" data-id="'+id+'" '+extra+'>'+label+'</button>';
  const badge=item=>'<span class="fl-rank fl-'+item.rarity+'">'+(item.rarity||'おくりもの')+'</span>';
  const coinLabel=n=>'<span class="fl-coins">'+coin+n.toLocaleString('ja-JP')+'</span>';
  const petalLabel=n=>'<span class="fl-coins">'+petal+n+'</span>';
  const large=n=>n.toLocaleString('ja-JP');
  const friend=()=>FRIENDS.find(f=>f.id===ui.friend)||FRIENDS[0];
  const pet=()=>friendState(friend().id);
  const level=()=>1+Math.floor(pet().growth/3);
  function options(list,current){
    return Object.entries(list).map(([id,name])=>'<option value="'+id+'" '+(current===id?'selected':'')+'>'+name+'</option>').join('');
  }
  function reset(tab='shop',place=0){
    const recent=['wear','room','book'].includes(tab)&&FlowerRewards.summary(game().bloom).items.length;
    ui={tab,page:0,category:'',series:'',sort:recent?'recent':'catalog',filter:'',only:false,place,friend:game().activeFriend||'main',
      message:'',detail:'',confirm:'',lastY:0};
  }
  function goal(){
    const g=game(),item=C.get(g.bloom.wishes[0]);
    if(!item)return '';
    const cost=S.price(g,item),left=cost-g.coins;
    return btn('target',item.id,A.icon(item.id)+'<span><strong>'+item.name+
      '</strong><progress aria-label="もくひょうの コイン" value="'+Math.min(g.coins,cost)+'" max="'+cost+'"></progress></span>'+
      '<b>'+(left>0?'あと '+left+'コイン！':'えらべるよ')+'</b>','fl-goal');
  }
  function entry(){
    const g=game();
    const free=g.bloom.days[FlowerRewards.jst()]?.finished;
    const more=free?'<div>'+btn('open','book',A.icon('rainbowcrown')+'ずかん')+
      btn('open','room',A.icon('bed')+'おへや')+'</div>':'';
    return (root.FlowerFestival?.invitation()||'')+'<section class="fl-entry" aria-label="きせかえと おかいもの">'+goal()+'<div>'+
      btn('open','shop',sign+'おみせ '+coinLabel(g.coins))+
      btn('open','wear',A.icon('bluebow')+'きせかえ')+
      (root.FlowerDraw?.entry()||btn('open','room',A.icon('bed')+'おへや'))+'</div>'+more+'</section>';
  }
  function open(tab='shop',place=0,id='',lesson=null){
    if(!['home','pet','flower','month'].includes(view))return;
    owner=person();
    leaveQuizScreen();session=null;view='flower';
    NiwatchiLife.state();
    reset(tab,Math.max(0,Math.min(place,NiwatchiLife.capacity()-1)));
    ui.detail=id;
    if(tab==='draw'){
      ui.lesson=lesson;
      ui.friend='main';
      ui.place=Math.max(0,NiwatchiLife.state().placements.slice(0,NiwatchiLife.capacity()).indexOf('none'));
    }
    show();
  }
  const select=(key,list,value,label)=>'<select aria-label="'+label+'" data-fl-select="'+key+'">'+options(list,value)+'</select>';
  function friendPick(){
    const list=Object.fromEntries(FRIENDS.filter(f=>mainPetLevel()>=f.at).map(f=>[f.id,f.name]));
    return Object.keys(list).length>1?select('friend',list,ui.friend,'ためす こ'):'<b>'+friend().name+'</b>';
  }
  function funds(){
    const g=game(),f=g.bloom;
    return '<div class="fl-funds" aria-label="もっている かず">'+coinLabel(g.coins)+
      '<span class="fl-coins">'+ticket+f.tickets+'</span>'+petalLabel(f.petals)+'</div>';
  }
  function filters(){
    const cats=Object.fromEntries(Object.entries(C.categories).filter(([slot])=>
      ui.tab==='room'?C.roomSlots.includes(slot):ui.tab==='wear'?C.wearSlots.includes(slot):true));
    const choices={shop:'ぜんぶ',wear:'もっている ふく',room:'おへやの もの',book:'ぜんぶ',box:'もどす箱',exchange:'こうかんできる もの'};
    const filter={'':'すべて',new:'まだ もってない',own:'もっている',want:'ほしいもの',favorite:'おきにいり',missing:'みつけていない'};
    if(ui.tab==='box'||ui.tab==='wear')for(const k of ['new','want','missing'])delete filter[k];
    return '<div class="fl-filters">'+select('category',{'':choices[ui.tab],...cats},ui.category,'しゅるい')+
      select('series',{'':'ぜんシリーズ',...C.series},ui.series,'シリーズ')+
      select('sort',{catalog:'ならびかた',recent:'あたらしい じゅん',cheap:'やすい じゅん',dear:'たかい じゅん',rare:'レアな じゅん',common:'レアどが ひくい じゅん'},ui.sort,'ならびかた')+
      (ui.tab==='exchange'?'':select('filter',filter,ui.filter,'もっている・ほしい'))+
      (ui.tab!=='wear'?'<label><input type="checkbox" data-fl-select="only" '+(ui.only?'checked':'')+'>'+
        (ui.tab==='exchange'?'とりかえられる':'かえる もの')+'</label>':'')+'</div>';
  }
  function listed(){
    const g=game(),f=g.bloom,t=ui.tab;
    const arr=C.all.filter(i=>{
      const own=S.owns(g,i),known=f.seen.includes(i.id),box=S.inBox(g,i.id);
      if(!i.rarity&&t!=='room'&&t!=='book')return false;
      if(t==='box'&&!box||t==='wear'&&(!own||i.room)||t==='room'&&!i.room||t==='exchange'&&known)return false;
      if(ui.category&&i.slot!==ui.category||ui.series&&i.series!==ui.series)return false;
      if(ui.filter==='new'&&own||ui.filter==='own'&&!own||ui.filter==='want'&&!f.wishes.includes(i.id)||
         ui.filter==='favorite'&&!f.favorites.includes(i.id)||ui.filter==='missing'&&known)return false;
      if(ui.only&&(t==='exchange'?f.petals<FlowerSettings.rarity[i.rarity].exchange:
        own||!i.rarity||g.coins<S.price(g,i)))return false;
      return true;
    });
    if(ui.sort==='recent'){
      const order=new Map(Object.keys(f.foundOn||{}).map((id,n)=>[id,n+1]));
      arr.sort((a,b)=>(order.get(b.id)||0)-(order.get(a.id)||0));
    }
    if(ui.sort==='cheap'||ui.sort==='dear')arr.sort((a,b)=>(ui.sort==='cheap'?1:-1)*(S.price(g,a)-S.price(g,b)));
    if(ui.sort==='rare'||ui.sort==='common')arr.sort((a,b)=>(ui.sort==='rare'?-1:1)*(rarity.indexOf(a.rarity)-rarity.indexOf(b.rarity)));
    if(ui.filter==='want'&&ui.sort==='catalog')arr.sort((a,b)=>f.wishes.indexOf(a.id)-f.wishes.indexOf(b.id));
    return arr;
  }
  function card(i){
    const g=game(),own=S.owns(g,i),box=S.inBox(g,i.id);
    const on=own&&(i.room?S.placed(g,i):pet().equipped[i.slot]===i.id);
    const hint=ui.tab==='book'?(own?tick+'もっている':box?'もどす箱':'みつけてない'):
      ui.tab==='exchange'?petalLabel(FlowerSettings.rarity[i.rarity].exchange):
      on?'つかっている':own?tick+'もっている':box?'はこ '+coinLabel(S.price(g,i)):i.rarity?coinLabel(i.cost):'おでかけ';
    const label=g.bloom.favorites.includes(i.id)?lock:g.bloom.wishes.includes(i.id)?frame(heart(24,25,18,rose)):'';
    const fresh=g.bloom.foundOn?.[i.id]===FlowerRewards.jst()?'<span class="fl-new">NEW</span>':'';
    return btn('try',i.id,fresh+'<span class="fl-icon">'+A.icon(i.id)+'</span><strong>'+i.name+'</strong>'+
      '<span class="fl-label">'+badge(i)+'<span>'+hint+'</span></span>'+(label?'<span class="fl-mark">'+label+'</span>':''),
      'fl-card'+(on?' fl-on':''));
  }
  function shelf(){
    const list=listed(),pages=Math.max(1,Math.ceil(list.length/pageSize));
    ui.page=Math.min(ui.page,pages-1);
    const cards=list.slice(ui.page*pageSize,(ui.page+1)*pageSize).map(card).join('');
    const pager=pages>1?'<div class="fl-pager">'+btn('page','-1','← まえ','',!ui.page?'disabled':'')+
      '<b>'+(ui.page+1)+' / '+pages+'</b>'+btn('page','1','つぎ →','',ui.page===pages-1?'disabled':'')+'</div>':'';
    return filters()+'<div class="fl-count"><b>'+list.length+'しゅるい</b> タップして ためそう</div>'+
      (cards?'<div class="fl-grid">'+cards+'</div>'+pager:'<div class="fl-empty">'+sprout+
      '<p>'+(ui.tab==='box'?'うった ものは ここに のこるよ。':'あてはまる ものが ないよ。')+'</p>'+
      btn('clear','','ぜんぶ みる')+'</div>');
  }
  function stage(equipped,who=friend(),lv=level()){
    const avatar=avatarState();
    const model=root.FlowerFitting?.enabled&&ForestArt.petKey(who.id,lv,avatar,new Date())==='main';
    return '<div class="fl-fit">'+ForestArt.pet(who,lv,equipped,avatar,false)+
      (model?root.FlowerFitting.stage(equipped):'')+'</div>';
  }
  function preview(item){
    if(item.room)return root.FlowerRoom?.preview(item,ui.place)||'<div class="fl-fit">'+A.icon(item.id)+'</div>';
    return stage(C.wear({...pet().equipped},item));
  }
  // The optional 3D build adds a read-only fitting room for Niwatchi.
  function fittingButton(item){
    if(!root.FlowerFitting||friend().id!=='main'||item?.room)return '';
    const match=ForestArt.petKey('main',level(),avatarState(),new Date())==='main';
    return (match?btn('fit-mode','',root.FlowerFitting.enabled?'2Dに もどす':'3Dに する'):'')+
      btn('fit-3d',item?.id||'',match?'3D しちゃくしつ':'Lv.5で 3Dしちゃく');
  }
  function detail(i){
    const g=game(),f=g.bloom,own=S.owns(g,i),saved=S.inBox(g,i.id);
    const cost=S.price(g,i),left=cost-g.coins,fav=f.favorites.includes(i.id);
    const on=own&&(i.room?S.placed(g,i):pet().equipped[i.slot]===i.id);
    const wanted=f.wishes.includes(i.id),ex=f.seen.includes(i.id)?0:FlowerSettings.rarity[i.rarity]?.exchange;
    const lockMsg=S.reason(g,i);
    const swap=ex&&root.FlowerDraw?btn('ask','exchange',petalLabel(ex)+'で とりかえる','',ex>f.petals?'disabled':''):'';
    let actions='';
    if(ui.confirm)return confirmCard(i);
    if(own){
      actions=btn('use',i.id,i.room?i.slot==='furniture'?ui.place+1+' に かざる':'おへやに つかう':on?'はずす':'つける','fl-yes')+
        (i.rarity?btn('favorite',i.id,lock+(fav?'ロックを はずす':'おきにいりで まもる'),'','aria-pressed="'+fav+'"')+
          (lockMsg?'<small>'+lockMsg+'</small>':btn('ask','sell',coinLabel(S.salePrice(i))+'で うる','fl-sell')):'');
    }else if(i.rarity){
      actions=btn('ask',saved?'recover':'buy',coinLabel(cost)+(saved?'で もどす':'で かう'),'fl-yes',left>0?'disabled':'')+
        (left>0?'<small>あと '+large(left)+'コイン</small>':'')+swap+
        btn('wish',i.id,wanted?'ほしいものから はずす':'ほしいものに いれる','','aria-pressed="'+wanted+'"')+
        (wanted&&f.wishes[0]!==i.id?btn('first',i.id,'いちばん ほしい！'):'');
    }
    const way='おみせ・おはなガチャ・はなびらで こうかん';
    const where=i.rarity?saved?'みつけたよ。もどす箱で いつでも もどせるよ。':
      own?'もっているよ。'+(ui.tab==='book'?'<br>みつけかた　'+way:''):way:i.source;
    const trial=!i.room&&!on;
    const compare=trial?btn('compare','',ui.actual?'ためす':'いまの すがた') : '';
    const clash=i.slot==='suit'?'ぼうしと ふくは はずれるよ。':
      pet().equipped.suit&&['dress','hat'].includes(i.slot)?'きぐるみは はずれるよ。':'';
    return '<div class="fl-single"><div class="fl-sample">'+(trial&&ui.actual?stage(pet().equipped):preview(i))+
      '<div class="fl-chooser">'+(i.room?root.FlowerRoom?.picker(i,ui.place)||'':friendPick()+compare+fittingButton(i))+'</div></div>'+
      '<div class="fl-info"><div>'+badge(i)+' '+(C.series[i.series]||'')+' ・ '+C.categories[i.slot]+'</div>'+
      '<h2>'+i.name+'</h2><p>'+where+' '+clash+'</p><div class="fl-actions">'+actions+'</div></div></div>';
  }
  function confirmCard(i){
    const a=ui.confirm,g=game(),sale=a==='sell',exchange=a==='exchange',save=S.inLooks(g,i);
    const amount=sale?S.salePrice(i):exchange?FlowerSettings.rarity[i.rarity].exchange:S.price(g,i);
    const old=exchange?g.bloom.petals:g.coins,units=exchange?petalLabel:coinLabel;
    const label={buy:'かう',recover:'もどす',sell:'うる',exchange:'とりかえる'}[a];
    return '<div class="fl-confirm">'+A.icon(i.id)+'<h2>'+i.name+'</h2><p>'+units(amount)+'で '+label+'？</p>'+
      '<p>'+(exchange?'はなびら':'コイン')+'　'+large(old)+' → <b>'+large(old+amount*(sale?1:-1))+'</b></p>'+
      (sale?'<p>もどす箱から おなじ ねだんで いつでも もどせるよ。</p>'+
        (save.length?'<strong>「'+save.map(x=>esc(x.name)).join('」「')+'」の コーデで つかっているよ。</strong>':''):'')+
      '<div class="fl-actions">'+btn('cancel','','やめる')+btn('confirm',i.id,label,sale?'fl-sell':'fl-yes')+'</div></div>';
  }
  function content(){
    const t=ui.tab;
    if(ui.festival)return root.FlowerFestival.scene(ui.festival);
    if(ui.detail)return detail(C.get(ui.detail));
    if(t==='draw')return root.FlowerDraw.page();
    if(t==='book'&&root.FlowerCollection)return root.FlowerCollection.book();
    if(t==='looks'&&root.FlowerCollection)return root.FlowerCollection.looks();
    if(t==='room'&&root.FlowerRoom)return root.FlowerRoom.page();
    if(t==='exchange')return root.FlowerDraw.exchange()+shelf();
    const intro=t==='wear'?'<div class="fl-dresser">'+stage(pet().equipped)+'<div>'+friendPick()+
      fittingButton()+(root.FlowerCollection?.wardrobe()||'')+btn('pet','','ともだちと あそぶ')+'</div></div>':
      t==='box'?'<p>うった ときと おなじ コインで、いつでも もどせるよ。</p>':
      '<div class="fl-quick">'+btn('want','','ほしいもの '+game().bloom.wishes.length,'','aria-pressed="'+(ui.filter==='want')+'"')+
      (root.FlowerDraw?.link()||'')+'</div>';
    return intro+shelf();
  }
  function show(message='',y=0){
    if(!live())return;
    const t=ui.tab,inside=!!ui.festival||!!ui.detail||t==='looks'||t==='exchange'||t==='draw';
    generation++;
    const welcome=t==='draw'||ui.festival||ui.confirm?'':root.FlowerFestival?.invitation()||'';
    const decision=ui.lesson&&game().bloom.pending&&!ui.opening;
    const header=decision?'':'<header>'+btn(inside?'back':'home','',inside?'← もどる':'← にわへ')+funds()+'</header>';
    app.innerHTML='<section class="fl-shop'+(game().bloom.still?' fl-still':'')+(decision?' fd-lesson':'')+'">'+header+
      (inside?'':'<nav aria-label="おみせと もちもの">'+Object.entries(tabs).map(([id,name])=>btn('tab',id,name,'','aria-pressed="'+(id===t)+'"')).join('')+'</nav>')+
      '<div class="fl-note" role="status" aria-live="polite">'+esc(message)+'</div>'+welcome+content()+'</section>';
    window.scrollTo?.(0,y);
    const shop=app.querySelector('.fl-shop');
    shop?.setAttribute('tabindex','-1');
    shop?.focus?.({preventScroll:true});
    if(t==='draw')root.FlowerDraw.mounted();
  }
  // Two tabs may start with the same snapshot. Use an origin lock when it
  // exists and recheck both the rendered screen and the saved JSON inside.
  async function write(action,success,includeLesson=false){
    if(busy||!live())return;
    busy=true;
    const epoch=generation;
    let entered=false;
    const failed=()=>{
      ui.confirm='';
      show('きろくできなかったよ。おうちの ひとと たしかめてね。');
    };
    const run=()=>{
      entered=true;
      if(!live()||epoch!==generation)return;
      const result=S.commit(action,includeLesson);
      if(!result)return failed();
      success(result);
    };
    try{
      if(navigator.locks?.request)await navigator.locks.request('kazunoniwa-v1',run);
      else run();
    }catch(error){
      // A policy can expose the Locks API but deny its use. Never replay an
      // operation which might already have touched the inventory.
      if(entered)throw error;
      if(live()&&epoch===generation)failed();
    }finally{busy=false}
  }
  function back(){
    if(ui.festival){delete ui.festival;return show('',ui.beforeShow)}
    if(ui.confirm){ui.confirm='';return show()}
    if(ui.lookEdit!=null){delete ui.lookEdit;delete ui.erase;return show()}
    if(ui.detail){ui.detail='';return show('',ui.lastY)}
    if(ui.tab==='draw')return root.FlowerDraw.back();
    if(ui.tab==='looks'||ui.tab==='exchange'){
      const chosen=ui.friend;
      reset(ui.tab==='looks'?'wear':'shop');ui.friend=chosen;
      return show();
    }
    home();
  }
  function transact(item){
    const kind=ui.confirm;
    const action={buy:S.buy,sell:S.sell,recover:S.recover,exchange:root.FlowerDraw?.trade}[kind];
    if(!item||ui.detail!==item.id||!action)return;
    write(g=>action(g,item),()=>{
      ui.confirm='';
      if(kind==='sell'){reset('box');show('もどす箱に しまったよ。');return}
      show(kind==='recover'?'もどしたよ。':'もちものに ふえたよ！');
    });
  }
  function act(action,id){
    if(busy||!live())return;
    const i=C.get(id);
    switch(action){
      case 'tab':{
        const chosen=ui.friend;
        reset(id);ui.friend=chosen;
        return show();
      }
      case 'home':return home();
      case 'pet':return petRoom();
      case 'back':case 'cancel':return back();
      case 'clear':reset(ui.tab);return show();
      case 'page':ui.page+=Number(id);return show();
      case 'want':ui.filter=ui.filter==='want'?'':'want';ui.page=0;return show();
      case 'try':
        if(!i)return;
        ui.lastY=window.scrollY;
        ui.detail=id;ui.actual=false;
        if(i.slot==='furniture'&&S.placed(game(),i)&&ui.tab!=='room'){
          ui.place=NiwatchiLife.state().placements.indexOf(i.id);
        }
        if(i.slot==='furniture'&&!S.placed(game(),i)&&ui.tab!=='room'){
          const n=NiwatchiLife.state().placements.slice(0,NiwatchiLife.capacity()).indexOf('none');
          ui.place=Math.max(0,n);
        }
        return show();
      case 'wish':case 'first':
        return write(g=>S.wish(g,i,action==='first'),()=>show(game().bloom.wishes[0]===id?'にわの めあてに したよ。':'ほしいものを かえたよ。'));
      case 'favorite':return write(g=>S.favorite(g,i),()=>show(game().bloom.favorites.includes(id)?'うれないように まもったよ。':'ロックを はずしたよ。'));
      case 'ask':ui.confirm=id;return show();
      case 'confirm':return transact(i);
      case 'fit-mode':
        if(!root.FlowerFitting)return;
        root.FlowerFitting.enabled=!root.FlowerFitting.enabled;
        return show();
      case 'fit-3d':{
        if(!root.FlowerFitting||friend().id!=='main'||i?.room)return;
        const outfit=C.clean(pet().equipped);
        if(i&&!ui.actual)C.wear(outfit,i);
        return root.FlowerFitting.open(outfit);
      }
      case 'compare':ui.actual=!ui.actual;return show();
      case 'use':
        if(i.room)return root.FlowerRoom?.use(i);
        return write(g=>S.wear(g,pet(),i,true),()=>{ui.actual=true;show('きがえたよ！')});
      default:
        if(action.startsWith('draw-'))return root.FlowerDraw?.act(action,id);
        if(action.startsWith('room-'))return root.FlowerRoom?.act(action,id);
        if(action.startsWith('book-'))return root.FlowerCollection?.act(action,id);
    }
  }
  app.addEventListener('click',event=>{
    const button=event.target.closest?.('button[data-fl]');
    if(!button||button.disabled||!app.contains(button))return;
    const {fl,id}=button.dataset;
    if(fl==='festival')return root.FlowerFestival.start(id);
    if(fl==='open')return open(id);
    if(fl==='target')return open('shop',0,id);
    act(fl,id);
  });
  app.addEventListener('change',event=>{
    const field=event.target.dataset?.flSelect;
    if(!field||!live()||busy||!app.contains(event.target))return;
    ui[field]=field==='only'?event.target.checked:field==='place'?Number(event.target.value):event.target.value;
    ui.page=0;ui.actual=false;
    show('',field==='theme'?0:window.scrollY);
    app.querySelector('[data-fl-select="'+field+'"]')?.focus?.({preventScroll:true});
  });
  root.FlowerShop={home:entry,goal,open,show,reset,btn,stage,preview,shelf,card,select,friend,friendPick,pet,level,
    badge,coinLabel,petalLabel,frame,sign,sprout,petal,lock,write,live,get ui(){return ui},
    drawButton:button=>root.FlowerDraw.button(button),rules:()=>root.FlowerDraw?.rules()||''};
})(globalThis);
