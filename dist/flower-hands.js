/* Each grip passes through (60,88) in a 100 × 130 box. */
(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const handle=(f=wood,w=10)=>box(60-w/2,35,w,85,w/2,f)+l('M58 58V95','#fff2bd',1.6);
  const loop=(x,y,w,h)=>e(x,y,w,h,'none',edge,9)+e(x,y,w,h,'none','#f2b76d',5);
  const bucket=f=>p('M8 78L15 117Q49 131 81 117L90 78Z',f)+e(49,79,42,7,cream)+l('M21 92L25 110',white,3);
  const canopy=(colors,lacy)=>{
    const fan=repeat(5,i=>{
      const x=i*19+3;
      return p('M50 16Q'+(x+6)+' 14 '+x+' 63Q'+(x+10)+' 50 '+(x+19)+' 63Q'+(x+18)+' 23 50 16Z',colors[i],edge,1.7)+
        (lacy?flower(x+9,52,6,cream):spark(x+9,47,5));
    });
    return l('M50 12L65 111Q69 127 78 116',edge,9)+l('M50 12L65 111Q69 127 78 116','#ffdf93',5)+fan+pearl(50,13,6);
  };
  register('hand',100,130,{
    acornPipe:()=>p('M19 51Q-4 82 40 95Q73 109 83 84L95 52L79 44L59 56Z',wood)+
      l('M23 56Q34 24 62 34',green,9)+leaf(45,43,26,36)+
      p('M8 55Q21 22 61 49L66 63L12 69Z',cocoa)+l('M22 46L42 65M35 40L52 60M19 64L39 44M36 63L50 48',wood,2)+
      repeat(3,n=>dot(32+n*18,77-n*4,5,edge))+box(76,43,20,10,4,honey),
    waffle:()=>box(53,66,14,55,6,wood)+box(19,16,67,68,15,cocoa)+box(15,10,68,67,12,cream)+
      box(10,6,70,66,10,honey)+repeat(4,i=>repeat(4,j=>box(17+i*15,12+j*15,11,10,2,wood,'#c28239',1.5)))+
      p('M9 48L9 15Q13 3 26 5H58Q60 24 43 21Q14 12 33 39Q28 52 9 48Z',berry)+pearl(23,17,5),
    chime:()=>handle(wood)+at(60,45,ring(0,-26,11,gold,5)+
      p('M-32 30Q-21 14-20-5Q0-31 20-5Q22 14 32 30Z',prism)+e(0,28,31,9,honey)+pearl(0,31,8,cream)+
      star(0,5,12,cream))+bow(60,33,74,rose,-9)+l('M8 21L15 25M5 39H13M90 11L86 19',brass,3),
    victoryFlag:()=>l('M58 13L61 123',edge,9)+l('M58 13L61 123',wood,6)+
      p('M56 17Q27 33 4 14L11 41L4 60Q25 74 56 61Z',ruby)+star(32,43,17,gold)+
      gem(58,13,9,honey)+bow(59,58,31,cream)+l('M57 46L79 56L77 45L95 48',gold,4),
    dango:()=>l('M57 13L61 122',edge,8)+l('M57 13L61 122',wood,5)+
      repeat(3,i=>at(57+i,20+i*25,dot(0,0,15,[rose,cream,green][i],edge,2)+l('M-10-4L-4-9',white,3)))+
      leaf(51,79,32,-50),
    cosmicBot:()=>box(25,39,59,73,11,silver)+l('M69 39V11',ink,6)+
      dot(69,10,7,mint,edge,2)+box(32,47,43,33,7,ink)+l('M40 60V69M51 53V71M62 58V66',mint,4)+
      l('M49 10Q29 21 46 35M36 5Q13 17 27 36',blue,4)+repeat(3,i=>pearl(38+16*i,94,5,[ruby,honey,blue][i])),
    sprig:()=>l('M65 119Q60 20 49 19Q18 2 14 40',edge,7)+l('M65 119Q60 20 49 19Q18 2 14 40',green,4)+
      leaf(60,85,60,47)+leaf(62,102,41,-52)+
      repeat(3,i=>at(16+i*16,44+i*9,l('M0 0Q-2-24 8-24','#497b4b',3)+
        p('M-12 12Q-12-10 0-9Q12-9 12 12L5 9L0 14L-6 9Z',cream)+pearl(0,13,4),.9-i*.1,i*7)),
    basket:()=>loop(49,71,27,29)+bucket(wood)+p('M12 76L32 64L58 80L85 68L91 81L51 94L19 88Z',ruby)+
      l('M19 95L81 99M21 106L80 110M29 88L32 119M47 92V121M68 90L65 120','#ffcf87',3)+bow(49,77,28,cream),
    wand:()=>handle(violet)+ring(60,40,24,gold,5)+star(60,38,33)+gem(60,39,13,ruby)+
      bow(60,69,39,rose)+spark(18,27,12,gold)+spark(29,58,7,white)+pearl(60,121,6,opal),
    flowerhand:()=>mirror(50,leaf(49,77,49,-49)+leaf(54,70,47,-78,mint))+
      p('M11 45Q51 64 90 41L66 94L72 122L41 125L48 91Z',cream)+
      flower(24,40,17,honey)+flower(61,21,18,rose)+flower(78,44,18,mint)+flower(45,43,19,ruby)+bow(57,87,41,rose),
    starhand:()=>p('M25 41H79L70 95H34Z',gold)+box(19,35,66,12,5,navy)+box(29,93,48,12,5,navy)+
      l('M30 35Q45-6 69 35M77 54Q106 61 70 85',edge,5)+star(52,70,23,honey)+spark(50,68,8)+pearl(52,111,7,blue),
    mirror:()=>handle(gold,15)+e(51,44,34,40,gold)+e(51,43,27,33,silver,brass)+
      l('M33 45L53 21M44 56L67 29',white,4)+heart(52,11,9,ruby)+pearl(60,120,6),
    parasol:()=>canopy([cream,rose,cream,rose,cream],true)+bow(50,14,37,rose)+l('M16 41Q50 16 84 41','#c55983',2,'3 3'),
    broom:()=>at(60,88,box(-4,-85,8,114,4,wood)+p('M-7-73L-28-24L-13-29L-7-21L4-28L18-19L13-68Z',honey)+
      l('M-3-60L-13-34M4-59L6-32',brass,2)+box(-10,-73,26,9,3,berry)+bow(3,-67,32,violet),1,-22),
    book:()=>p('M10 26L71 16L90 28L87 106L27 121L10 109Z',cocoa)+p('M12 32L71 23L88 29L27 43Z',cream)+
      p('M25 40L91 28V105L25 119Z',ink)+l('M33 49L84 38V98L33 109Z','#ffc85f',2)+moon(56,72,19)+star(68,63,9)+
      p('M50 32L60 30L58 51L54 45L50 50Z',ruby),
    sprinkler:()=>loop(74,78,19,22)+p('M44 70L14 49L10 58L33 96Z',mint)+at(12,53,box(-6,-14,12,28,5,green),1,42)+
      box(28,59,52,55,12,mint)+e(54,61,27,7,green)+leaf(53,61,34,-41)+leaf(55,61,26,53)+flower(54,86,14,cream),
    net:()=>handle(wood)+p('M10 32Q-5 87 54 79L93 32Z','#a7e6ff77')+l('M14 42L49 75M33 50L57 70M54 50L28 71M75 46L38 76','#7095b7',2)+
      e(52,33,42,18,'none',edge,9)+e(52,33,42,18,'none','#e7754c',5),
    fishToy:()=>l('M31 33Q7 31 14 64Q18 85 30 104Q48 122 60 93','#317894',4)+
      p('M15 44Q32 5 70 32L89 17L87 61L69 49Q35 77 15 44Z',blue)+dot(34,38,5,ink)+
      l('M49 26Q40 44 52 56M56 31L65 38L59 47',white,3)+box(54,70,12,49,6,coral),
    harp:()=>p('M12 14Q44 30 91 8Q80 32 40 29Q22 68 78 103L70 117Q12 99 10 41Z',gold,brass,3)+
      repeat(6,i=>l('M'+(28+i*9)+' 26V'+(64+i*7),'#c4802e',2))+
      p('M76 17L91 9L82 108L66 108Z',gold)+p('M19 61L84 102L77 119L29 91Z',navy,brass,3)+
      star(77,20,18,opal)+moon(25,37,13)+star(46,87,12)+gem(71,100,13,blue)+
      repeat(3,i=>spark(39+i*13,39+i*12,7,gold))+bow(65,111,38,opal),
    iceCream:()=>p('M24 60H87L58 126Z',honey)+l('M39 78L66 100M57 74L75 88M46 99L72 73M41 86L55 72',brass,2)+
      p('M28 70Q8 61 26 48Q17 35 40 28Q58 24 49 5Q83 15 72 38Q94 42 81 55Q102 70 78 73Z',cream)+
      l('M24 49Q67 49 72 38M81 55Q64 62 30 59','#d4718c',4),
    candyStick:()=>handle(cream,13)+dot(53,43,36,ruby,edge,2)+l('M54 43C42 25 29 55 50 60C81 68 88 21 54 17Q25 17 23 46Q20 70 57 75',white,7)+
      bow(60,82,46,mint),
    trident:()=>handle(gold)+p('M23 18L39 33L31 32Q29 52 54 50L54 24L46 26L60 1L74 26L66 24V50Q89 51 87 32L81 34L95 13L99 35L94 33Q95 60 65 62L63 72H57L54 62Q17 59 22 31L15 34Z',gold)+
      shell(60,60,15,blue)+pearl(60,61,6)+gem(60,115,9,blue)+spark(70,34,9,gold),
    bucket:()=>loop(48,77,35,39)+bucket(blue)+p('M12 80L27 69Q48 43 84 79Z',honey)+shell(47,69,12,rose)+star(37,102,11)+pearl(69,107,4),
    balloon:()=>l('M50 75C36 85 88 93 49 123',edge,2)+p('M50 76C-1 51 9 4 50 4C93 4 99 53 50 76Z',prism)+
      p('M50 74L40 85H60Z',rose)+l('M26 31Q26 21 37 17',white,5)+cloud(60,52,30),
    umbrella:()=>canopy([ruby,honey,green,blue,violet],false)+cloud(26,62,35)+cloud(80,61,37)+gem(38,79,8,blue)+gem(79,84,10,mint),
    sword:()=>handle(berry,13)+p('M60 1L78 30L69 83H51L42 30Z',silver)+p('M60 1V80L43 31Z',cream,brass,1.3)+
      p('M20 56L54 70H66L98 56L88 80L61 87L32 80Z',gold)+star(60,74,21,gold,8)+gem(60,74,13,ruby)+
      gem(60,117,10,blue)+spark(69,26,10,white)+spark(34,44,10,gold),
    shield:()=>p('M50 9Q66 24 93 23V57Q90 100 50 119Q8 100 7 57V23Q34 24 50 9Z',gold)+
      p('M50 20Q66 31 84 31Q90 78 50 107Q10 78 16 31Q34 31 50 20Z',green)+leaf(48,88,47,7,cream)+
      leaf(45,78,31,-52,mint)+leaf(55,85,33,59)+pearl(50,34,6,gold),
    fan:()=>p('M57 100L1 41Q38-6 98 31Z',cream)+p('M13 53L1 41Q38-6 98 31L90 45Q45 18 13 53Z',ruby)+
      repeat(7,i=>l('M57 100L'+(10+i*13)+' '+(25+(i-3)**2*2.7),'#b17447',1.7))+
      flower(45,41,14,rose)+flower(66,55,9,ruby)+pearl(57,99,6,gold)+l('M57 104Q51 116 61 122',edge,2),
    lantern:()=>loop(50,34,19,21)+box(31,27,38,15,4,ink)+box(14,36,72,64,24,ruby)+
      repeat(5,i=>l('M17 '+(48+i*10)+'h65','#9e3c4b',1.6))+box(31,95,38,13,3,ink)+l('M44 109V123M50 108V126M56 109V123','#e79938',4)+flower(50,68,18,cream),
    telescope:()=>box(54,54,13,66,6,wood)+at(53,56,box(-43,-12,88,25,5,gold)+box(-44,-16,54,31,3,navy)+
      box(-50,-18,12,36,4,gold)+e(-49,0,7,16,blue)+box(33,-15,8,30,3,cocoa)+star(-16,0,9),1,32),
    satellite:()=>handle(silver)+mirror(50,box(3,30,24,43,3,navy)+l('M14 33V70M5 45H26M5 58H26','#ffe09b',1.6))+
      l('M50 30V11',edge,4)+pearl(50,10,7,ruby)+box(25,24,50,50,12,silver)+box(31,31,38,22,8,ink)+
      mirror(50,pearl(41,42,5,mint))+l('M40 62H59',brass,3)+spark(81,15,10,gold),
    pinwheel:()=>handle(wood,8)+at(51,47,repeat(4,i=>g('rotate('+(i*90)+')',p('M0 0L-28-27L9-41Q25-14 0 0Z',[mint,rose,honey,violet][i])+
      p('M0 0L-27-27L-3-24Z',cream))))+pearl(51,47,7,honey)
  });
})();
