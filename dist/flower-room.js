/* Previewing, moving and redecorating all use the five original positions. */
(function(root){
  'use strict';
  const A=FlowerArt,C=FlowerCatalog,H=FlowerShop,S=FlowerStore;
  const {g,box,l,repeat}=A.kit;
  const {btn,select}=H;
  const count=()=>NiwatchiLife.capacity();
  const furniture=()=>NiwatchiLife.state().placements;
  const allowed=n=>Number.isInteger(n)&&n>=0&&n<count();
  function scenery(wall,floor){
    const sky=C.get(wall)?.slot==='wall'?wall:'garden';
    const plain=box(0,0,360,200,0,sky==='garden'?'#c5dd8c':'#efd4ae','none')+
      (sky==='garden'?repeat(20,n=>l('M'+(9+n*87%345)+' '+(13+n*71%175)+'l-3-7 5 5 4-7','#98bd75',2)):
        repeat(5,n=>l('M0 '+n*40+'h360','#cfac83',2)+l('M'+(65+n*109%256)+' '+n*40+'v40','#cfac83',2)))+
      l('M0 0H360','#7a623845',2);
    const ground=C.get(floor)?.slot==='floor'?A.piece(floor):plain;
    return '<span class="fl-background">'+H.frame(g('scale(1 .82)',A.piece(sky))+
      g('translate(0 163) scale(1 .55)',ground),'0 0 360 273').replace('<svg ','<svg preserveAspectRatio="none" ')+'</span>';
  }
  function scene({wall,floor,placements},highlight=-1,edit=false){
    const pieces=placements.slice(0,count()).map((id,n)=>{
      const style='fl-place fl-place-'+n+(highlight===n?' fl-planned':'');
      const pic=A.icon(id);
      if(!edit)return '<span class="'+style+'">'+pic+'</span>';
      const label=(n+1)+' '+(C.get(id)?.name||'あいてる');
      return btn('room-spot',n,pic+'<b>'+(n+1)+'</b>',style,'aria-label="'+label+'" aria-pressed="'+(highlight===n)+'"');
    }).join('');
    return '<div class="fl-space">'+scenery(wall,floor)+pieces+petArt(FRIENDS[0],false)+'</div>';
  }
  function current(){
    const {wall,floor}=roomState();
    return {wall,floor,placements:[...furniture()]};
  }
  // Moving to an occupied position swaps the two pieces. Placing an item
  // from storage just puts the previous object back in storage.
  function placeIn(arr,id,n){
    const source=arr.indexOf(id);
    if(source>=0&&source<count())arr[source]=arr[n];
    arr[n]=id;
  }
  function preview(item,place){
    const r=current(),moving=item?.slot==='furniture';
    if(moving)placeIn(r.placements,item.id,place);
    else if(item?.room)r[item.slot]=item.id;
    return scene(r,moving?place:-1);
  }
  function picker(item,place){
    if(item.slot!=='furniture')return '';
    const slots=furniture().slice(0,count()).map((id,n)=>[n,(n+1)+' ・ '+(C.get(id)?.name||'あいてる')]);
    return '<b>ばしょ</b>'+select('place',Object.fromEntries(slots),String(place),'おく ばしょ');
  }
  function plan(id){
    const items=C.groups[id]?.filter(i=>i.room&&S.owns(game(),i));
    if(!items?.length)return null;
    const r=current(),pieces=items.filter(i=>i.slot==='furniture');
    for(const item of items)if(item.slot!=='furniture')r[item.slot]=item.id;
    if(pieces.length)for(let n=0;n<count();n++)r.placements[n]=pieces[n]?.id||'none';
    return r;
  }
  function controls(){
    const {theme,place,moving}=H.ui;
    const r=current(),id=r.placements[place],item=C.get(id);
    const label=place+1+' ・ '+(item?.name||'あいてる');
    const themes=Object.fromEntries(Object.entries(C.series).filter(([key])=>plan(key)));
    const planned=theme&&plan(theme);
    if(planned)return '<div class="fr-edit">'+scene(planned)+'<div><h2>'+C.series[theme]+'の おへや</h2>'+
      '<p>もっている ものを ならべるよ。はずした かぐは のこるよ。</p>'+
      btn('room-apply',theme,'この おへやに する','fl-yes')+btn('room-cancel','','やめる')+'</div></div>';
    const buttons=moving?
      '<p>いきたい すうじを おしてね。そこに かぐが あれば いれかえるよ。</p>'+btn('room-cancel','','やめる'):
      '<div class="fr-actions">'+btn('room-move','','うごかす','',item?'':'disabled')+
        btn('room-store','','しまう','',item?'':'disabled')+'</div>'+
      (Object.keys(themes).length?select('theme',{'':'テーマを ためす',...themes},'','もようがえ'):'')+
      '<details><summary>かべと ゆか</summary><div class="fr-actions">'+
        btn('room-reset','wall','もとの かべ','',r.wall==='garden'?'disabled':'')+
        btn('room-reset','floor','もとの ゆか','',r.floor==='none'?'disabled':'')+'</div></details>'+
      btn('pet','','おへやで あそぶ');
    return '<div class="fr-edit">'+scene(r,place,true)+'<div>'+
      '<strong>'+label+'</strong>'+buttons+'</div></div>';
  }
  function page(){
    return controls()+(H.ui.moving||H.ui.theme?'':'<p class="fc-tip">すうじを おして、おきたい ものを えらぼう。</p>'+H.shelf());
  }
  function update(g,r){
    if(!r)return false;
    g.room.wall=r.wall;
    g.room.floor=r.floor;
    NiwatchiLife.state().placements=r.placements;
    g.room.furniture=r.placements[0];
    NiwatchiLife.sync(false);
    return true;
  }
  function install(g,item,place){
    if(!item?.room||!S.owns(g,item)||!allowed(place))return false;
    const r=current();
    if(item.slot==='furniture')placeIn(r.placements,item.id,place);
    else r[item.slot]=item.id;
    return update(g,r);
  }
  function use(item){
    H.write(g=>install(g,item,H.ui.place),()=>{
      if(H.ui.tab==='room')H.ui.detail='';
      H.show('おへやに かざったよ！');
    });
  }
  function act(action,id){
    const ui=H.ui,from=ui.place;
    if(ui.tab!=='room'||ui.detail||!allowed(from))return;
    const done=msg=>{ui.moving=false;ui.theme='';H.show(msg)};
    if(action==='room-cancel')return done('');
    if(action==='room-apply'&&ui.theme===id)return H.write(g=>update(g,plan(id)),()=>done('もようがえ したよ！'));
    if(action==='room-move'&&furniture()[from]!=='none'){ui.moving=true;return H.show()}
    const r=current();
    if(action==='room-spot'&&allowed(Number(id))){
      const to=Number(id);
      if(!ui.moving||to===from){ui.place=to;return done('')}
      [r.placements[to],r.placements[from]]=[r.placements[from],r.placements[to]];
      return H.write(g=>update(g,r),()=>{ui.place=to;done('うごかしたよ！')});
    }
    if(action==='room-store')r.placements[from]='none';
    else if(action==='room-reset'&&['wall','floor'].includes(id))r[id]=id==='wall'?'garden':'none';
    else return;
    H.write(g=>update(g,r),()=>done('しまったよ。'));
  }
  root.FlowerRoom={page,preview,picker,use,scenery,install,act,placeIn,plan};
})(globalThis);
