/* The room, snapshot, shop and placement preview share these drawings. */
(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const pair=body=>mirror(70,body);
  const legs=(x=20,y=87,h=35)=>pair(box(x,y,10,h,4,wood));
  const board=(y,f=wood,x=8)=>box(x,y,140-2*x,10,4,f);
  const cushion=(x,y,f,angle=0)=>at(x,y,p('M-20-12Q0-24 20-12L18 12Q0 21-20 12Z',f)+l('M-13-10Q0-16 13-10',white,2),1,angle);
  const seat=(f,t)=>legs()+box(13,38,114,68,23,f)+box(11,81,118,32,10,t)+box(14,74,112,23,10,f)+
    pair(box(4,62,25,47,10,t)+l('M10 78Q9 68 17 68',white,2.5));
  const pot=(f,t)=>p('M31 81L44 119Q70 128 96 119L109 81Z',f)+l('M42 95Q70 101 98 95',t,5)+box(27,71,86,16,7,f);
  const books=(x,y,n)=>repeat(n,i=>at(x+i*12,y,box(0,i%2?6:0,11,i%2?22:28,2,[berry,blue,honey,mint,violet,green,coral][i%7])+
    l('M2 12H8M2 23H8',white,1.6)));
  const stand=f=>p('M62 46L58 110H82L78 46Z',f)+e(70,114,37,9,f);
  const flames=repeat(4,i=>at(43+18*i,110,p('M0 14Q-17 3-8-12L0-4L4-25Q20 5 0 14Z',coral)+e(0,4,4,9,gold,'none')));
  const legsBed=legs(10,89,34)+box(7,75,126,33,8,wood);
  const bedding=f=>box(10,64,120,30,10,cream)+cushion(38,62,cream,-7)+p('M60 58H123Q134 59 134 72V101H53L48 70Z',f)+
    box(46,57,15,47,5,cream);
  const dome=()=>dot(70,55,50,'#a7e2f68c','#4f85a8',3)+l('M32 43Q41 21 60 17',white,5);
  const base=f=>box(34,96,72,15,5,f)+box(23,105,94,16,6,f);
  const sparkleOrbit=()=>repeat(8,i=>at(70,55,g('rotate('+(i*45)+')',spark(0,-36,6,i%2?cream:gold))));
  const domeRoof=()=>p('M16 63A54 54 0 0 1 124 63Z',ink)+
    p('M55 63Q56 23 82 11L103 21Q80 30 79 63Z',navy,brass,3)+
    l('M33 42Q39 28 58 22',silver,4)+star(42,51,9,opal)+spark(56,35,5);
  register('furniture',140,130,{
    magicOrrery:()=>stand(wood)+box(25,106,90,12,4,berry)+
      ring(70,55,46,gold,5)+at(70,55,e(0,0,59,17,'none',brass,5)+e(0,0,59,17,'none',gold,3),1,-28)+
      at(70,54,e(0,0,53,29,'none',mint,3),1,58)+dot(70,55,23,ink,brass,2)+
      moon(70,55,13)+star(78,50,7,opal)+pearl(26,82,10,rose)+pearl(114,15,8,blue)+
      sparkleOrbit()+star(70,10,10)+repeat(5,i=>gem(42+i*14,113,5,i%2?mint:opal)),
    podCradle:()=>pair(p('M18 64Q12 12 54 28Q35 45 18 64Z',mint)+l('M18 66Q23 38 43 31','#438757',3))+
      l('M12 100Q67 142 128 100',edge,13)+l('M12 100Q67 142 128 100',wood,9)+
      pair(l('M32 84L44 113',wood,8))+e(70,70,59,28,green)+cushion(52,60,cream,-8)+
      p('M7 56Q68 98 133 56Q124 111 70 106Q23 107 7 56Z',green)+
      repeat(4,i=>pearl(39+20*i,87-Math.abs(i-1.5)*4,7,mint))+flower(111,51,13,rose),
    starScope:()=>l('M68 50L28 117M68 50L110 117M68 50V116',edge,12)+
      l('M68 50L28 117M68 50L110 117M68 50V116',gold,7)+
      pair(box(16,113,25,10,4,ink))+at(70,48,box(-62,-8,35,16,5,navy)+
        box(-42,-17,88,35,6,ink)+box(-42,-17,9,35,2,gold)+box(29,-21,17,43,3,gold)+
        e(45,0,9,21,blue)+l('M43-15Q39-5 42 4',white,3)+moon(-16,0,10)+star(10,0,10),1,-29)+
      ring(70,60,10,gold)+gem(70,60,6,violet)+star(24,19,11)+spark(39,32,8),
    donutSofa:()=>legs(24,91,29)+e(70,55,49,45,wood)+e(70,53,46,42,rose)+
      repeat(12,i=>at(70,53,g('rotate('+30*i+')',box(0,-38,4,10,2,[honey,mint,cream,cocoa][i%4],'none')),1,0))+
      e(70,53,17,14,cream)+e(70,90,56,21,wood)+e(70,84,53,15,cream)+pair(dot(22,80,14,berry,edge,2)),
    cloudSeat:()=>pair(l('M28 12V96','#855d45',6)+l('M28 12V96',gold,3,'4 5')+bow(28,35,34,rose))+
      l('M11 12H129',wood,10)+rainbow(70,90,41,5)+cloud(70,94,125,cream)+
      e(70,105,47,13,blue)+pair(pearl(30,90,6,opal))+gem(70,107,8),
    stoneHearth:()=>box(13,32,114,86,5,silver)+box(34,56,72,60,19,cocoa)+
      pair(repeat(4,j=>box(9,37+j*20,24,19,4,j%2?cream:wood)))+
      repeat(4,n=>box(34+18*n,38,18,18,2,cream))+box(5,25,130,14,3,wood)+
      pair(box(25,10,11,15,3,cream)+p('M31 11Q24 9 31 0Q39 9 31 11Z',honey))+
      at(70,26,p('M-15-10H15V9L0 22L-15 9Z',ruby)+star(0,3,9))+
      l('M46 103L94 108M46 109L94 101',wood,9)+at(7,2,flames,.89)+board(114,silver),
    taiko:()=>pair(l('M20 118L110 78',wood,12)+box(12,112,27,11,3,cocoa))+
      box(25,25,90,78,23,ruby)+e(88,62,31,40,wood)+e(91,62,30,39,cream)+
      repeat(12,n=>{const a=n*Math.PI/6;return dot(91+25*Math.sin(a),62+33*Math.cos(a),2,cocoa)})+
      radial(91,62,3,p('M0 0Q11-25 17-7Q18 2 0 0Z',ink,'none'))+
      l('M27 30V94M51 30V95',gold,5)+l('M12 17L56 50M57 8L17 58',edge,10)+l('M12 17L56 50M57 8L17 58',wood,6),
    observatory:()=>box(13,65,114,54,6,cream)+domeRoof()+
      at(81,39,box(0,-10,45,24,4,navy)+box(36,-15,17,34,3,gold)+e(53,2,5,16,mint),1,-31)+
      board(63,gold)+p('M58 119V95A13 13 0 0 1 84 95V119Z',ink)+l('M71 91V117',gold,3)+
      pair(ring(33,94,11,gold,3)+dot(33,94,8,blue)+spark(31,91,6))+
      star(15,23,11)+moon(121,46,13)+board(117,silver),
    capsule:()=>box(12,29,116,80,40,silver)+e(93,69,32,35,navy)+e(93,69,25,28,blue)+
      l('M79 66Q82 51 98 51',white,5)+l('M32 55V86M47 52V88','#68639f',6)+
      pair(box(23,103,24,15,5,ink))+box(42,17,50,11,5,gold)+dot(66,22,6,ruby),
    teaTable:()=>legs(24,81,39)+board(82,cocoa)+e(70,75,60,21,wood)+
      p('M15 74Q70 55 123 74L79 108L49 108Z',rose)+flower(65,88,11,cream)+
      ring(92,48,13,cream,5)+p('M57 42L24 29Q26 54 58 58Z',cream)+
      e(68,48,25,22,cream)+e(68,31,20,8,mint)+pearl(68,20,6)+flower(70,50,9,rose)+
      pair(box(21,60,18,14,5,mint)+e(30,61,9,4,wood)),
    sofa:()=>seat(rose,berry)+repeat(4,i=>pearl(39+i*20,52,4,gold))+cushion(49,71,cream,-11)+cushion(91,71,rose,9)+heart(91,70,8,ruby),
    bed:()=>legsBed+box(6,33,19,72,7,navy)+pearl(15,31,9,gold)+bedding(blue)+moon(85,81,14)+star(104,72,8)+star(118,90,7),
    plant:()=>l('M69 97Q34 45 30 28M70 84V26M76 84Q112 62 106 35','#508749',5)+
      pair(leaf(59,72,39,-59)+leaf(67,66,28,-24,mint))+flower(31,35,19,rose)+flower(70,23,21,honey)+flower(105,40,18,coral)+pot(wood,'#ffe4ae'),
    bear:()=>pair(dot(40,30,17,wood,edge,2.3)+dot(40,30,11,rose))+e(70,87,33,32,wood)+e(70,94,20,23,cream)+
      pair(at(34,84,e(0,0,14,23,wood),1,30)+dot(39,107,18,wood,edge,2)+paw(39,109,12,rose))+
      e(70,47,42,34,wood)+pair(pearl(53,42,4,cocoa))+e(70,58,17,12,cream)+e(70,53,6,4,cocoa)+
      l('M70 57Q70 65 62 61M70 57Q70 65 78 61',edge,2)+bow(70,80,42,ruby),
    bookshelf:()=>legs(20,83,40)+box(15,10,110,105,5,cocoa)+books(22,27,8)+books(22,68,5)+
      board(55)+board(96)+board(11)+box(88,74,27,21,4,ink)+star(101,82,10),
    rug:()=>p('M5 93Q34 12 129 49Q160 123 5 93Z',green,'#457949',3)+
      l('M12 90L129 50M48 78L41 55M80 67L69 46M99 60L109 84M64 72L70 94','#e5fdb6',4)+flower(105,70,13,cream)+pearl(52,58,6,mint),
    cookiechair:()=>legs(27,83,42)+dot(70,49,42,honey,edge,3)+dot(70,49,36,'none',brass,2)+
      arc(70,49,27,8,dot(0,0,5,cocoa,edge,1),-120,120)+heart(70,47,14,ruby)+box(20,78,100,23,9,wood)+box(18,74,104,17,8,cream),
    aquarium:()=>legs(16,94,31)+box(10,23,120,78,8,silver)+box(12,35,116,61,6,blue,'#466b8a')+
      pair(leaf(32,96,44,-10)+leaf(35,96,29,43,mint)+pearl(37,45,4)+pearl(45,54,3))+
      p('M46 57Q71 34 83 56L97 45V71L83 61Q69 86 46 57Z',coral)+dot(56,55,3,edge)+l('M66 48L70 69M73 48L77 65',white,3)+
      repeat(9,i=>e(22+i*12,92-i%3*2,7,5,[gold,cream,rose][i%3],brass,1))+board(14,navy)+board(98,navy),
    starlamp:()=>stand(navy)+rays(70,46,46,12,'#e7973a')+star(70,46,39)+spark(70,46,17)+moon(80,96,14),
    shellsofa:()=>shell(70,59,53,opal)+pair(shell(34,75,25,rose))+legs(25,91,34)+
      box(16,84,108,30,11,blue)+e(70,85,55,16,cream)+pair(at(19,88,shell(0,0,17,rose),1,-44)+
        pearl(40,104,6)+pearl(54,108,4)+spark(23,49,11,gold))+gem(70,107,12,opal)+heart(70,63,14,rose),
    starrug:()=>e(70,78,65,36,ink)+e(70,78,58,30,'none','#d8b8ff',2.8)+l('M24 80L50 60L69 86L92 66L111 82','#f9c674',2.5)+
      [[24,80],[50,60],[69,86],[92,66],[111,82]].map(([x,y],i)=>star(x,y,9-i%2*2)).join('')+moon(46,90,9),
    canopy:()=>legsBed+bedding(rose)+pair(box(10,19,9,87,4,gold)+
        p('M10 22Q39 55 4 111L37 111Q16 75 56 28Z',rose)+l('M19 33Q30 59 16 97','#fff3e4',4)+bow(21,66,34,berry))+
      p('M7 29Q70-8 133 29Q114 54 92 34Q70 54 48 34Q26 54 7 29Z',berry)+
      gem(70,20,17,gold)+heart(70,25,10,ruby)+pair(pearl(41,37,5)+spark(45,49,9,gold))+flower(100,80,13,cream),
    vanity:()=>legs(17)+e(70,43,40,38,gold)+e(70,43,33,32,silver,brass)+l('M46 47L69 21M56 60L87 27',white,4)+
      pair(flower(38,32,10,rose)+box(16,58,13,17,4,blue)+pearl(23,56,5,gold))+
      board(74,cream)+box(22,84,96,18,4,rose)+pair(pearl(50,93,4,gold))+bow(70,12,40,rose),
    cauldron:()=>flames+pair(ring(24,70,14,cocoa,7))+p('M27 47Q-15 119 70 111Q155 119 113 47Z',ink)+
      e(70,46,52,14,navy)+e(70,46,45,9,mint)+pearl(48,30,10,mint)+pearl(77,17,8,violet)+pearl(99,36,6,mint)+moon(66,86,19)+star(80,81,8),
    logDesk:()=>p('M36 50H104L109 98L128 115H96L80 102L60 117L42 107L11 116L31 93Z',wood)+
      l('M48 66L42 100M69 73L62 92M86 64L91 86',edge,3)+e(70,53,64,20,cocoa)+e(70,42,64,20,cream)+e(70,42,41,12,'none',brass,2)+
      e(70,42,23,6,'none',brass,2)+leaf(106,39,26,46)+leaf(107,39,30,-27),
    catTree:()=>board(113)+box(26,32,16,82,4,wood)+box(90,68,18,46,5,wood)+box(12,17,76,18,6,honey)+
      p('M47 99V67L63 39L78 50L97 47L119 34L127 63V99Z',coral)+dot(89,76,20,cocoa,edge,2)+
      l('M15 31V60M32 47V99',brass,3,'4 3')+dot(15,66,10,blue,edge,2)+paw(49,22,9),
    cakeTable:()=>stand(rose)+box(12,43,116,42,10,honey)+l('M17 65H124',white,7)+e(70,42,60,19,cream)+
      repeat(5,i=>at(24+i*23,42-12*(2-Math.abs(i-2)),leaf(0,-3,12,39)+heart(0,4,10,ruby)))+bow(70,78,50,rose),
    rainPiano:()=>legs(14,83,39)+box(10,23,120,73,12,ink)+p('M19 58V22Q36 6 61 15Q120 0 120 39V58Z',prism)+
      box(6,59,128,34,6,cream)+repeat(13,i=>l('M'+(15+i*9)+' 64V88',edge,1.5)+(i%7===2||i%7===6?'':box(12+i*9,62,6,17,1,ink)))+
      pair(cloud(27,47,48)+spark(17,19,12,gold)+pearl(29,99,6,opal))+star(70,38,18)+
      box(44,104,52,14,5,opal)+pair(box(49,116,6,10,1,navy)),
    rainLamp:()=>stand(violet)+rainbow(70,67,51,7)+pair(cloud(28,62,48)+gem(25,86,12,blue)+pearl(42,93,6,mint))+spark(58,30,9),
    chest:()=>box(16,30,108,88,11,wood)+l('M24 46H116M24 90H116M24 104H116','#8d4c31',3)+
      pair(box(25,30,14,87,4,gold))+board(62,gold,12)+box(55,58,30,28,5,gold)+dot(70,69,5,edge)+l('M70 69V79',edge,4),
    campTent:()=>p('M5 116L58 20L95 31L134 112L96 122Z',honey)+p('M21 116L59 43L91 119Z',cocoa)+
      p('M58 43L36 81L49 89Z',green)+l('M1 114L67 8M102 122L53 10',edge,5)+p('M63 14L102 15L68 31Z',ruby)+star(95,67,11),
    paperLamp:()=>legs(34,100,24)+box(34,21,72,87,5,cream)+board(15,cocoa,27)+board(102,cocoa,27)+
      l('M46 27V101M94 27V101M35 38H104M35 90H104',edge,3)+flower(70,64,19,ruby),
    bonsai:()=>p('M48 91Q91 77 55 52Q37 43 45 23Q62 46 76 43Q101 47 93 26Q119 53 81 59Q104 81 83 92Z',wood)+
      cloud(46,26,77,green)+cloud(97,24,60,mint)+cloud(108,49,49,green)+cloud(45,55,50,green)+
      e(70,89,50,10,green)+box(20,88,100,23,8,navy)+board(110,wood,31)+flower(34,23,10,rose)+flower(55,52,8,rose)+flower(104,40,9,rose),
    rocketShelf:()=>pair(p('M42 69Q4 80 18 121L49 109Z',ruby))+box(34,29,72,91,8,silver)+
      p('M31 36Q42 10 70 3Q98 10 109 36Z',navy)+star(70,22,12)+box(42,41,56,64,3,navy)+books(46,43,4)+board(71,silver,38)+
      e(70,93,10,9,coral)+e(70,93,18,3,'none','#ffeab0',3),
    flowerClock:()=>flower(70,66,59,honey,12)+dot(70,66,39,cream,edge,2)+rays(70,66,34,12)+
      l('M50 52L70 66L88 40',edge,5)+pearl(70,66,6,ruby),
    pressedflower:()=>box(20,9,100,115,5,wood)+box(30,19,80,95,2,cream)+l('M72 102Q53 61 70 46','#599753',4)+
      leaf(67,90,30,-44)+leaf(69,95,33,65)+flower(68,49,25,rose)+flower(91,63,12,honey)+bow(67,96,26,mint),
    shelljar:()=>box(44,12,52,26,5,wood)+p('M39 30H101V43Q133 70 112 112Q70 128 28 112Q7 70 39 43Z','#b6e5f399','#3a86ad',3)+
      e(70,103,42,11,honey)+shell(88,87,17,opal)+shell(55,91,22,rose)+star(74,69,11)+pearl(94,57,5,blue)+bow(70,32,53,blue),
    snowglobe:()=>dome()+e(70,85,37,9,silver)+dot(70,69,20,cream,edge,2)+dot(70,44,16,white,edge,2)+
      pair(dot(64,44,2.5,edge)+spark(38,52,7)+spark(47,74,5)+spark(61,17,5))+box(52,55,36,8,4,ruby)+base(navy)+star(70,110,10,gold),
    starmobile:()=>l('M70 6V36M18 44Q64 8 122 44M22 41V79M118 41V91M70 26V103',brass,3)+
      ring(70,9,7)+moon(23,84,19)+star(117,95,17,blue)+star(70,104,22)+cloud(70,56,49)+pearl(22,55,5,opal)+pearl(118,68,6,mint)
  });
})();
