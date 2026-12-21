/* A single, finite performance. It can display only an already saved receipt. */
(function(root){
  'use strict';
  const H=FlowerShop,A=FlowerArt;
  const {gold,cream,rose,ruby,violet,blue,mint,green,honey,coral,opal,white,brass,ink,g,at,p,l,e,dot,
    repeat,pearl,gem,star,spark,flower,leaf,butterfly,rainbow,cloud}=A.kit;
  const frame=body=>'<svg class="fd-field" viewBox="0 0 480 364" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+body+'</svg>';
  const palette={N:[white,cream],R:[rose,honey,mint,violet,coral],SR:[blue,'#d9f9ff'],SSR:[gold,honey],UR:[opal,rose,mint,gold,blue,violet]};
  const words=['たねを もってきたよ','つちの なかへ','おみずを どうぞ','めが でたよ！',
    'つぼみが ゆらゆら','おはなが さいたよ！','おはなの なかに…','いっしょに よろこぼう！'];
  const pace={N:1,R:1.02,SR:1.12,SSR:1.22,UR:1.36};
  const lengths=[410,360,440,400,370,440,390,510];
  const total=rank=>Math.round(lengths.reduce((a,n)=>a+n,0)*pace[rank]);
  function scenery(){
    return frame(cloud(70,74,115,white)+cloud(398,65,87,white)+cloud(200,29,57,cream)+
      dot(414,86,25,gold,brass,1.5)+p('M0 191Q94 105 234 186Q394 102 480 174V364H0Z','#8dcfac','none')+
      p('M0 176Q118 143 299 205Q417 164 480 177V364H0Z','#bedc8e','none')+
      repeat(13,i=>at(12+i*38,192,l('M0-23V19','#b5ad75',13)+l('M0-23V19','#fff4d8',10)))+
      l('M0 185H480M0 204H480','#fff3d2',6)+
      p('M0 228Q180 177 480 213V364H0Z','#b1d67d','none')+
      p('M0 303Q192 222 480 279V364H0Z','#98c67a','none')+
      e(252,302,208,40,'#cde992','none')+e(295,294,76,19,'#b9824c','#936037',2)+
      e(298,292,54,11,'#986334','none')+
      [236,245,263,310,335,347,364].map((x,i)=>e(x,292+i%3*5,3+i%2*3,3,'#c28b51','none')).join('')+
      repeat(19,i=>at(8+i*26,351-(i%4)*5,leaf(0,6,23,-44)+leaf(2,3,21,58,mint)+
        (i%3?flower(0,-7,10+i%5,[rose,cream,honey][i%3]):''))));
  }
  function flourish(rank){
    const beam=p('M258 283L202 0H377L337 283Z','#fff6b36b','none')+p('M284 275L263 0H315L319 275Z','#fffce891','none');
    const petals=repeat(13,i=>at(20+(i*153)%440,67+(i*51)%200,
      p('M0 12Q-16-4-5-10L0-7L5-10Q16-3 0 12Z',i%2?gold:rose,'none'),.8,41*i));
    const stars=repeat(18,i=>at(28+i*137%420,30+i*63%237,i%3?star(0,0,7+i%5,gold):spark(0,0,13,white)));
    switch(rank){
      case 'N':return dot(296,158,111,'#fffde369')+dot(296,158,92,'#ffffea7d');
      case 'R':return at(159,120,butterfly(0,0,28,rose,violet),1,-21)+at(410,176,butterfly(0,0,32,honey,mint),1,17);
      case 'SR':return dot(296,158,132,'#89e8ff85')+dot(296,158,104,'#d3f8ff87')+stars;
      case 'SSR':return beam+petals+stars;
      case 'UR':return rainbow(242,218,205,13)+stars+repeat(14,i=>at(17+i*34,242-(i%4)*6,
        leaf(0,0,32,-52)+leaf(0,0,34,49)+flower(0,-14,14+i%5,palette.UR[i%6],6)))+petals;
    }
  }
  function blossom(rank){
    const paints=palette[rank];
    const outer=repeat(10,i=>g('rotate('+(36*i)+')',
      p('M0 0C-48-45-27-100 0-82C27-100 48-45 0 0Z',paints[i%paints.length],rank==='SR'?'#437fb2':'#cb934e',2)+
      l('M0-20Q-12-36-9-56M0-22L7-48',white,3)));
    const inner=repeat(10,i=>g('rotate('+(18+36*i)+')',e(0,-26,12,26,paints[(i+1)%paints.length],'#e4ab65',1.5)));
    return outer+inner+dot(0,0,26,gold,brass,2)+repeat(10,i=>g('rotate('+(36*i)+')',pearl(0,-19,4,honey)))+
      (rank==='UR'?gem(0,0,18,opal):star(0,0,14,cream));
  }
  function scene(item){
    const rank=item.rarity;
    const water=repeat(4,i=>at(311+i*10,181-i*18,
      p('M0-12C-3-4-13 5 0 10C13 6 3-5 0-12Z',blue,'#3a97bc',1.6)+spark(1,3,4)));
    const seed=p('M0 17Q-36-3 6-24Q33 8 0 17Z',honey,'#86522a',2.8)+l('M1 12Q-11-3 3-16','#fff3af',3)+leaf(4,-14,21,59);
    const stem=l('M296 292Q271 242 296 154','#397347',11)+l('M295 292Q270 242 295 156','#78c06b',6)+
      leaf(285,253,72,-57)+leaf(285,236,79,59,mint)+leaf(286,214,47,-32);
    const bud=p('M0 29Q-54-4 0-44Q54-4 0 29Z',palette[rank][0],brass,2.6)+
      p('M0 28L-29-4L-4 7L0-9L7 7L30-10Q26 19 0 28Z',green,'#40764a',2)+l('M-15-16L-6-28',white,4);
    const reveal='<svg class="fd-treasure" x="233" y="91" width="126" height="126" viewBox="0 0 126 126">'+
      dot(63,63,62,'#fffcf1',brass,2)+A.icon(item.id).replace('<svg ','<svg x="12" y="12" width="102" height="102" ')+'</svg>';
    const date=new Date(),a=avatarState(),level=mainPetLevel();
    const [x,y]=A.paw(ForestArt.petKey('main',level,a,date));
    // Match the mirrored sprite's paw as it enters. Leave the hands free
    // during planting, then show the entire outfit for the final dance.
    const start='--sx:'+(4.8+(627-x)*223.2/627)+'px;--sy:'+(87.36+y*223.2/627)+'px';
    const actor=ForestArt.pet(FRIENDS[0],level,{},a,false,date);
    return '<div class="fd-theatre fd-'+rank+'" data-step="1">'+scenery()+
      frame('<g class="fd-flourish">'+flourish(rank)+'</g>')+
      '<div class="fd-arrive" style="'+start+'"><div class="fd-actor">'+actor+'</div>'+
      frame('<g class="fd-seed">'+seed+'</g>')+'</div>'+frame(
        '<g class="fd-water">'+at(344,12,A.piece('sprinkler'),1.15,-19)+'</g>'+
        '<g class="fd-drops">'+water+'</g><g class="fd-stem">'+stem+'</g>'+
        '<g class="fd-bud">'+at(296,158,bud)+'</g>'+
        '<g class="fd-bloom">'+at(296,158,blossom(rank))+'</g>'+reveal)+
      '<div class="fd-joy">'+(item.room?FlowerRoom.preview(item,H.ui.place):H.preview(item))+'</div></div>';
  }
  function html(item){
    return '<div class="fd-play">'+scene(item)+
      '<strong class="fd-caption">'+words[0]+'</strong><div class="fd-controls">'+
      H.btn('draw-water','',A.icon('sprinkler')+'おみず','fd-tap')+H.btn('draw-skip','','スキップ')+'</div></div>';
  }
  function mount(){
    const scene=app.querySelector('.fd-theatre');
    if(!scene)return;
    const f=game().bloom,receipt=f.pending,rank=FlowerCatalog.get(receipt.id).rarity;
    const caption=app.querySelector('.fd-caption'),button=app.querySelector('.fd-tap');
    const key=H.ui;
    scene.style.setProperty('--pace',pace[rank]);
    const current=()=>H.live()&&H.ui===key&&scene.isConnected&&game().bloom.pending===receipt;
    const start=performance.now();
    let delay=0;
    function step(i){
      if(!current())return;
      if(i===lengths.length)return finish();
      scene.dataset.step=i+1;
      caption.textContent=words[i];
      if(i>=3)button.disabled=true;
      if(i===5)playFeedSound(rank==='UR'||rank==='SSR');
      delay+=lengths[i]*pace[rank];
      setTimeout(()=>step(i+1),Math.max(0,start+delay-performance.now()));
    }
    step(0);
  }
  function water(){
    const scene=app.querySelector('.fd-theatre');
    if(!scene||scene.dataset.step>3||scene.hasAttribute('data-watered'))return;
    scene.setAttribute('data-watered','');
    const button=app.querySelector('.fd-tap');
    button.disabled=true;
    button.textContent='ありがとう！';
  }
  function finish(){
    if(!H.live()||!H.ui.opening)return;
    H.ui.opening=0;
    H.show();
  }
  root.FlowerBloom={html,mount,water,finish,words,total};
})(globalThis);
