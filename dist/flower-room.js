/* Room previews use temporary positions. Only the explicit place action saves. */
(function(root){
  'use strict';
  const A=FlowerArt,C=FlowerCatalog,H=FlowerShop;
  const {g,box}=A.kit;
  function scenery(wall,floor){
    const sky=C.get(wall)?.slot==='wall'?wall:'garden';
    const ground=C.get(floor)?.slot==='floor'?A.piece(floor):box(0,0,360,200,0,'#e6d0ae','none');
    return '<span class="fl-background">'+H.frame(g('scale(1 .94)',A.piece(sky))+
      g('translate(0 187) scale(1 .43)',ground),'0 0 360 273').replace('<svg ','<svg preserveAspectRatio="none" ')+'</span>';
  }
  function preview(item,place){
    const r=roomState(),placements=[...NiwatchiLife.state().placements];
    if(item?.slot==='furniture')placements[place]=item.id;
    const wall=item?.slot==='wall'?item.id:r.wall,floor=item?.slot==='floor'?item.id:r.floor;
    const pieces=placements.slice(0,NiwatchiLife.capacity()).map((id,n)=>'<span class="fl-place fl-place-'+n+
      (item?.slot==='furniture'&&n===place?' fl-planned':'')+'">'+A.icon(id)+'</span>').join('');
    return '<div class="fl-space">'+scenery(wall,floor)+pieces+petArt(FRIENDS[0],false)+'</div>';
  }
  function picker(item,place){
    if(item.slot!=='furniture')return '';
    const slots=NiwatchiLife.state().placements.slice(0,NiwatchiLife.capacity()).map((id,n)=>
      [n,(n+1)+' ・ '+(C.get(id)?.name||'あいてる')]);
    return '<b>ばしょ</b>'+H.select('place',Object.fromEntries(slots),String(place),'おく ばしょ');
  }
  function page(){
    return preview(null)+picker({slot:'furniture'},H.ui.place)+H.btn('pet','','おへやに いく')+H.shelf();
  }
  function install(g,item,place){
      if(!item.room||!FlowerStore.owns(g,item)||!Number.isInteger(place)||place<0||place>=NiwatchiLife.capacity())return false;
      if(item.slot==='furniture'){
        const slots=NiwatchiLife.state().placements;
        slots[place]=item.id;
        g.room.furniture=slots[0];
      }else g.room[item.slot]=item.id;
      NiwatchiLife.sync(false);
      return true;
  }
  function use(item){
    H.write(g=>install(g,item,H.ui.place),()=>H.show('おへやに かざったよ！'));
  }
  root.FlowerRoom={page,preview,picker,use,scenery,install};
})(globalThis);
