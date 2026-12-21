(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const chain=(color='#cf8832',width=3,dip=62)=>l('M7 6Q60 '+dip+' 113 6',color,width);
  const beads=(r,fn,n=15)=>repeat(n,i=>{
    const k=2*i/(n-1)-1;
    return pearl(60+49*k,35-27*k*k,r,fn(i));
  });
  const collar=(f,trim)=>p('M5 6Q60 40 115 6L110 24Q60 56 10 24Z',f)+l('M10 18Q60 50 110 18',trim,2,'3 4');
  register('badge',120,72,{
    rainScarf:()=>collar(prism,white)+cloud(60,35,50,cream)+
      repeat(3,i=>at(40+i*20,53+i%2*5,p('M0-9Q-12 6 0 9Q12 6 0-9Z',[blue,violet,mint][i]))),
    mizuhiki:()=>chain('#b73449',3,57)+chain('#db9630',3,43)+
      repeat(5,n=>at(60,37,e(0,-11,12,15,'none',n%2?'#eec045':'#bc4654',4),1,n*72))+
      mirror(60,l('M44 49L23 63M44 46L20 53','#b63f43',3))+pearl(60,37,8,cream),
    shooting:()=>chain('#6273a0',4,58)+mirror(60,pearl(24,20,6,violet)+star(37,24,6))+
      at(60,45,p('M-19-5L-8-18L14-15L22 6L8 21L-15 14Z',ink)+p('M-8-18L-3 4L14-15Z',blue)+
        p('M-19-5L-3 4L-15 14Z',silver)+gem(6,7,7,violet)),
    star:()=>mirror(60,p('M55 28Q23 23 11 8Q12 34 45 41L21 44Q35 59 55 50Z',honey))+
      star(60,36,29)+gem(60,36,10,ruby),
    butterfly:()=>butterfly(60,36,38,mint,violet)+mirror(60,pearl(14,38,5,rose)+spark(9,24,7,gold)),
    starnecklace:()=>chain()+chain('#eda63b',1.8,38)+moon(29,29,11)+star(59,47,22)+star(89,28,11,blue)+spark(78,52,9,gold),
    shellnecklace:()=>chain('#677ab8')+beads(4,i=>i%2?mint:blue)+shell(60,47,21,rose)+pearl(60,56,6),
    choker:()=>collar(berry,'#ffdd98')+mirror(60,at(32,27,gem(0,0,11,gold),1,-40))+
      heart(60,44,23,gold,brass)+heart(60,43,17,ruby)+spark(71,33,7),
    pearls:()=>chain('#b28459')+beads(5,()=>cream)+mirror(60,l('M30 31Q44 63 60 38','#ca8845',1.6))+
      e(60,49,9,14,cream,brass)+dot(57,43,3,white),
    amulet:()=>chain('#413559',4)+mirror(60,gem(26,23,8,blue)+spark(39,42,7,gold))+
      rays(60,42,28,12)+star(60,42,27,gold,8)+ring(60,42,17)+gem(60,42,21,violet)+spark(66,37,8),
    keyCharm:()=>chain('#966448',3,38)+at(60,31,ring(0,0,10)+box(-3,9,6,26,2,gold)+l('M3 24H12V29H8M3 32H9','#b87b28',4),1,21),
    vine:()=>chain('#427557',4)+mirror(60,leaf(31,26,21,-59)+leaf(47,33,24,-44)+leaf(44,31,21,-119,mint))+
      flower(60,40,13,rose)+pearl(60,60,6,mint),
    catBell:()=>collar(ruby,'#fff5b7')+ring(60,34,7)+pearl(60,51,16,gold)+box(42,44,36,6,3,gold)+dot(60,56,3.4,edge)+l('M60 56V66',edge,3),
    paws:()=>p('M4 8Q60 29 116 8L67 65Q60 70 53 65Z',coral)+l('M11 14L60 61 109 14',white,2,'4 4')+paw(60,37,17),
    cookie:()=>chain('#bb7659',4,43)+pearl(60,43,22,honey)+dot(60,43,18,'none',brass,1.2)+
      radial(60,43,6,e(0,-12,2.5,3.3,cocoa,edge,1))+heart(60,43,6,cocoa),
    dropCandy:()=>chain('#cd6481')+beads(6,i=>[rose,mint,gold,violet][i%4],11)+
      p('M60 64Q25 39 40 28Q49 23 60 36Q71 23 80 28Q95 39 60 64Z',rose)+l('M44 35Q52 49 67 54M57 36L76 46',white,4),
    anchor:()=>chain('#307f9d',4,33)+chain('#fff2cc',1.6,33)+ring(60,24,9)+
      p('M57 31H63V38H74V42H63V57Q79 56 79 46L74 47L84 36L89 51L84 48Q81 61 60 68Q39 61 36 48L31 51L36 36L46 47L41 46Q41 56 57 57V42H46V38H57Z',gold),
    rainCollar:()=>p('M3 9Q60 33 117 9Q107 49 60 59Q13 49 3 9Z',prism,'#8c5373')+
      mirror(60,cloud(24,34,37,white)+pearl(42,49,5,mint))+gem(60,51,16,opal)+spark(58,40,7),
    medal:()=>p('M7 4H27L70 36H53Z',ruby)+p('M113 4H93L50 36H67Z',blue)+
      dot(60,46,21,gold,brass,2)+dot(60,46,17,honey,white,1.7)+star(60,46,15),
    scarf:()=>p('M72 30L109 67L113 50L88 27Z',green)+p('M80 26L87 66L68 63L65 35Z',mint)+
      l('M70 56L85 58M100 54L107 45',white,3)+collar(green,white)+box(58,21,24,21,7,mint)+l('M65 25L74 37','#337358',2),
    magatama:()=>chain('#703e31',4,43)+beads(3,i=>i%2?ruby:cream,9)+
      p('M74 27C106 52 59 75 36 55Q60 57 50 42C39 21 61 14 74 27Z',mint,'#326a63')+
      ring(64,35,5,gold,2)+l('M75 35Q88 50 63 59',white,2.4),
    nebula:()=>chain('#625097')+mirror(60,star(31,25,9,opal)+spark(21,40,8,gold))+
      dot(60,43,22,ink,brass,3)+e(60,43,18,18,'none',white,1)+at(60,43,e(0,0,30,6,'none','#e9b459',3),1,-23)+
      moon(57,40,11)+star(69,35,6)+spark(68,54,6),
    bouquet:()=>mirror(60,leaf(60,44,44,-57)+leaf(60,36,36,-108,mint))+
      flower(42,32,14,cream)+flower(78,35,15,honey)+flower(60,25,20,rose)+bow(60,48,53,coral)
  });
})();
