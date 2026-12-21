/* Completing a series unlocks a reusable stage. No paid bonuses. */
(function(root){
  'use strict';
  const C=FlowerCatalog,H=FlowerShop,A=FlowerArt;
  const {at,p,e,dot,box,repeat,mirror,pearl,gem,heart,star,spark,moon,flower,leaf,shell,
    gold,rose,brass,mint,violet,white,honey,ruby,cream,green,blue,opal,paw,butterfly,rainbow,cloud}=A.kit;
  const scenes={
    princess:['おしろの ワルツ','waltz','#f6b5d0','#fff5d2',()=>heart(0,0,15,rose)+gem(0,0,7,gold)],
    magic:['つきよの まほう','float','#5b529e','#e4c2ff',()=>moon(0,0,16,gold)+star(7,-6,6,opal)],
    fairy:['ちょうちょと さんぽ','float','#91dfb0','#fffbca',()=>butterfly(0,0,16,rose,mint)],
    animals:['にくきゅう ステップ','hop','#f8c278','#fff5ce',()=>paw(0,0,15,honey)],
    stars:['ほしふる よる','waltz','#263869','#8582d9',()=>star(0,0,15,gold)+spark(9,-10,5)],
    candy:['こんぺいとう マーチ','hop','#eeaaba','#fff0ef',()=>star(0,0,15,mint,8)+pearl(0,0,7,rose)],
    sea:['なみのり ダンス','float','#62bdda','#bbfde8',()=>shell(0,0,16,opal)+pearl(0,5,5)],
    rainbow:['にじの むこうへ','hop','#8fcff4','#fff7d8',()=>cloud(0,0,37,white)],
    hero:['ゆうきの ポーズ','bow','#ffab78','#ffe9a5',()=>gem(0,0,16,ruby)+spark(3,-6,6)],
    japan:['おまつり おんど','bow','#8991d1','#ffceb2',()=>flower(0,0,16,ruby,6,cream)],
    space:['ほしを ひとまわり','float','#232854','#6459b3',()=>dot(0,0,13,violet,brass,1.2)+e(0,0,20,5,'none',gold,2.9)],
    flowers:['はなびらの おじぎ','bow','#b6e5e1','#fff5cd',()=>leaf(9,13,19,38,green)+flower(0,0,15,rose)]
  };
  function backdrop(id){
    const [,,top,bottom,charm]=scenes[id];
    const night=['magic','stars','space'].includes(id);
    const arch=id==='rainbow'?rainbow(200,183,167,10):
      id==='princess'?mirror(200,box(34,84,47,155,4,cream,brass,1.5)+
        p('M25 86L57 25L90 86Z',rose,brass,2)+box(48,102,18,39,8,blue,brass,1.5)):
      id==='sea'?repeat(26,n=>dot(14+n*57%375,14+n*97%198,5+n%7,'#fffff546','#fffeeaba',1.6)):
      id==='space'?at(200,127,e(0,0,219,66,'none','#eee4ff91',2),1,-19):
      night?moon(317,51,34):cloud(77,66,92,cream)+cloud(332,102,100,white);
    const sparkle=repeat(20,n=>spark(12+n*61%379,12+n*83%198,3+n%6));
    const flowers=repeat(10,n=>at(27+(n%2?291:0)+(n*37%56),31+Math.floor(n/2)*46,
      charm(),.77+n%4*.11,25-n*6));
    const floor=e(200,257,286,54,night?'#887fcf':'#b3d581','none')+
      e(200,223,148,19,night?'#aaa0ec':'#f2edb5','#fff9d1',3);
    return '<div class="fc-art" style="background:linear-gradient('+top+','+bottom+')">'+
      H.frame(arch+sparkle+floor+'<g class="fc-confetti">'+flowers+'</g>','0 0 400 256')+'</div>';
  }
  function invitation(){
    const f=game().bloom,id=f.celebrations?.[0];
    if(!id||f.pending)return '';
    return H.btn('festival',id,H.sprout+'<span>'+C.series[id]+'が そろったよ！<br>おいわいを みる</span>','fc-invite'+(f.still?' fl-still':''));
  }
  function scene(id){
    if(!game().bloom.series.includes(id))return '';
    const [name,move]=scenes[id];
    return '<div class="fc-show"><h2>'+C.series[id]+'が そろったよ！</h2>'+
      '<div class="fc-scene" data-series="'+id+'" data-dance="'+move+'">'+backdrop(id)+petArt(H.friend(),false)+'</div>'+
      '<h2>'+name+'</h2><p>ずかんから いつでも あそべるよ。</p><div class="fl-actions">'+
      H.btn('festival',id,'もういちど みる','fl-yes')+H.btn('back','','もどる')+'</div></div>';
  }
  function start(id){
    if(!game().bloom.series.includes(id))return;
    if(!H.live())H.open('book');
    if(!H.live()||H.ui.tab==='draw')return;
    const display=()=>{
      if(!H.ui.festival)H.ui.beforeShow=window.scrollY;
      H.ui.festival=id;
      H.show();
    };
    if(!game().bloom.celebrations?.includes(id))return display();
    H.write(g=>{
      g.bloom.celebrations=g.bloom.celebrations.filter(key=>key!==id);
      return true;
    },display);
  }
  root.FlowerFestival={invitation,start,scene,scenes};
})(globalThis);
