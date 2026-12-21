/* Brims, combs, hairpins and lenses sit on different anchors. */
(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const rim=(f=gold)=>p('M20 65Q60 74 100 65L97 79Q60 87 23 79Z',f,brass)+l('M25 74Q60 81 94 74',white,1.8);
  const jewels=(f=rose)=>mirror(60,gem(35,56,7,f)+pearl(23,32,5)+pearl(44,40,3));
  const crest=p('M21 69L10 25L39 45L60 14L81 45L110 25L99 69Q60 77 21 69Z',gold,brass,3);
  const wool=(x,y,r,f)=>at(x,y,radial(0,0,9,dot(0,-6,5,f,edge,1.2))+dot(0,0,8,f),r/11);
  register('hat',120,90,{
    rainVisor:()=>p('M15 61V42Q53 20 108 38L111 62Q50 53 15 61Z',mint)+
      p('M24 41Q45 17 100 27L110 37L89 44L47 39Z',cream)+
      p('M15 49Q82 36 112 56L105 74Q57 59 8 82L2 72Z',prism)+
      l('M11 66Q50 49 97 61',white,3)+cloud(86,37,41)+gem(96,49,9,blue),
    saucer:()=>p('M31 62Q13 49 9 62L3 78L18 80L42 67Z',navy)+
      e(61,60,48,20,ink)+e(61,45,54,17,silver)+p('M27 38Q60-21 94 38L93 42Q62 50 26 41Z',blue)+
      l('M38 32Q47 16 67 19',white,5)+e(61,54,54,14,ink)+
      repeat(6,i=>pearl(14+i*18.4,53+10*Math.sin(i*Math.PI/5),4.8,i%2?mint:gold))+spark(96,18,10,gold),
    poppy:()=>p('M11 77Q60 45 107 75Q70 91 11 77Z',green)+
      repeat(5,n=>at(60,54,p('M0 13Q-35-9-23-33Q0-47 23-33Q38-7 0 13Z',n%2?ruby:coral),.9,-65+n*32))+
      e(60,54,19,14,cocoa)+repeat(6,i=>pearl(46+i*5.5,52+i%2*6,2.8,gold))+leaf(79,23,19,44),
    cap:()=>p('M18 68Q14 18 65 17Q105 15 106 65L92 74Z',green)+
      l('M61 20Q35 30 43 65M63 20Q85 29 86 66','#436e53',2)+e(62,17,8,4,cream)+
      p('M94 67Q52 50 9 65Q-4 75 22 81Q60 87 94 67Z',mint)+l('M13 72Q47 80 74 69',white,2,'3 4')+leaf(64,55,25,20,cream),
    flower:()=>leaf(65,66,45,-64)+leaf(63,66,49,66)+flower(58,41,38,rose,6)+gem(58,41,9,gold)+
      dot(56,38,2,white),
    crown:()=>crest+rim()+mirror(60,gem(31,55,7,blue)+pearl(11,24,5))+pearl(60,14,6)+gem(60,51,14),
    sailorhat:()=>p('M13 52C-3 19 39 8 65 16Q122 19 104 55Z',cream,'#4e6b89')+
      box(16,49,88,22,5,navy)+p('M102 64Q82 85 10 74L17 64Z',white)+
      ring(61,25,4,brass,2)+l('M61 30V48M53 35H69M47 40Q61 58 75 40',brass,3)+l('M20 57H98',gold,2.5),
    berryhat:()=>p('M21 69C8 24 38 19 63 17Q106 19 101 71Q61 87 21 69',ruby)+
      repeat(10,i=>e(30+i%5*15+(i>4?4:0),40+20*Math.floor(i/5),2.6,4,cream,brass,1))+
      [-71,-23,25,70].map(a=>leaf(60,23,29,a)).join('')+rim(cream)+flower(93,60,15,white),
    rainbowcrown:()=>p('M13 60L11 30L27 51L36 16L48 36L60 7L72 36L84 16L93 51L109 30L107 60L99 76H21Z',opal,brass,2.6)+
      mirror(60,star(35,19,9)+pearl(12,31,5)+gem(28,55,10,blue)+l('M15 42L22 63M41 28L43 47',white,2))+
      star(60,13,11)+rainbow(60,63,26,3.2)+rim(prism)+gem(60,57,14,opal)+
      mirror(60,spark(15,14,10,gold)+spark(30,37,5)+pearl(38,73,3.5)+pearl(49,76,3))+star(60,74,8),
    snowhat:()=>p('M17 65Q25 20 60 17Q98 19 100 65Z',blue,'#4c6897')+
      repeat(5,i=>l('M'+(44+i*8)+' 29L'+(27+i*16)+' 66','#f7fcff',2.5))+
      box(12,60,96,20,8,cream)+repeat(10,i=>l('M'+(21+i*8.5)+' 66v8','#c9ae9c',1.5))+wool(60,15,14,white),
    roseTiara:()=>l('M12 44Q60 99 108 44M20 44Q60-10 100 44',brass,6)+
      mirror(60,leaf(39,62,37,-42)+leaf(50,48,36,-77)+at(34,52,flower(0,0,18,ruby,6)+flower(0,0,12,rose,4))+
        pearl(16,42,5)+pearl(44,27,5)+spark(24,19,10,gold))+
      heart(60,51,19,rose,brass)+gem(60,22,16,rose)+arc(60,26,51,11,pearl(0,0,3.6),145,215),
    pearlVeil:()=>p('M29 29Q60 3 91 29L115 75Q99 86 83 77Q62 86 39 76Q24 85 6 71Z','#fffefaef','#b998a5')+
      mirror(60,l('M29 39Q14 65 29 75M45 34Q30 62 42 73','#dbc1d4',2)+flower(29,39,14,rose))+
      arc(60,85,63,11,pearl(0,0,5),-39,39)+flower(60,26,17,white,7)+gem(60,52,13,opal),
    moonWitch:()=>e(60,68,56,14,ink)+p('M21 66Q51-15 95 17L75 22Q89 44 95 67Q60 77 21 66Z',violet)+
      p('M30 48Q58 56 86 46L93 61Q65 71 24 61Z',ink)+moon(59,53,14)+star(90,25,9)+star(46,37,4)+
      l('M13 71Q61 86 107 70',gold,2.6)+spark(71,28,7),
    potionCap:()=>p('M44 23H76V37C116 54 99 82 60 82S4 53 44 37Z','#c1eff699','#426b86')+
      p('M24 58Q44 39 70 53Q92 63 96 57Q93 81 59 79Q28 77 24 58Z',mint)+
      box(43,7,34,18,3,wood)+box(38,19,44,10,4,cream)+bow(82,35,36,ruby,25)+
      pearl(40,61,5)+pearl(47,45,4)+star(66,63,10)+l('M32 49Q35 43 42 43',white,3),
    silkHat:()=>e(60,69,54,13,navy)+p('M29 65L19 17Q60 4 101 17L91 65Q60 74 29 65Z',ink)+
      e(60,17,41,7,navy)+p('M27 49Q60 55 94 49L91 64Q60 72 29 64Z',ruby)+
      l('M33 28L36 44',white,3)+star(71,58,10),
    mushroom:()=>p('M31 51L89 51L84 79Q58 85 36 78Z',cream)+
      p('M8 55Q9 21 43 11C84-4 114 35 112 54Q55 75 8 55Z',coral)+
      e(58,24,12,10,white,'none')+e(26,43,8,7,white,'none')+e(90,42,11,9,white,'none')+
      l('M37 64L39 73M51 64V75M68 63V75M82 63L80 73','#bf8e6d',2),
    acorn:()=>p('M21 40C26 88 92 100 100 42Z',wood)+l('M40 54Q42 65 51 69','#ffd594',4)+
      p('M53 19Q55 9 67 3L75 7L63 23',green)+p('M14 46Q12 17 57 15Q102 11 108 48Q62 60 14 46Z',cocoa)+
      repeat(5,i=>l('M'+(27+i*13)+' 34l8 10M'+(35+i*13)+' 34l-8 10','#e6ab72',2.5))+leaf(67,20,34,72),
    lilyBell:()=>p('M16 69C37 59 23 11 60 16C98 14 82 58 107 67Q93 84 80 72Q58 91 43 72Q30 86 16 69Z',cream)+
      mirror(60,l('M50 28Q36 61 42 69','#e2a990',2))+leaf(62,19,42,-82)+leaf(58,19,32,72)+
      pearl(49,76,4,gold)+pearl(62,81,4,gold)+pearl(72,76,4,gold),
    lionHat:()=>arc(60,57,38,12,at(0,0,p('M-10 8L-13-5L0-15L12-4L9 10Z',honey)), -100,100)+
      mirror(60,dot(31,37,13,cream,edge,2)+dot(31,37,7,coral))+e(60,55,34,25,gold)+
      mirror(60,dot(48,51,3,edge)+e(53,63,8,6,cream,edge,1.5))+p('M55 57H65L60 62Z',cocoa),
    owlet:()=>box(26,35,68,43,15,wood)+mirror(60,dot(44,56,12,cream,edge,1.5)+dot(45,54,5,edge)+dot(46,52,2,white))+
      p('M53 60H67L60 69Z',gold)+p('M4 25L60 7L116 25L60 42Z',navy)+l('M60 24L105 29V60',brass,3)+
      p('M105 50L98 71H111Z',gold),
    cometHat:()=>p('M16 73Q11 47 4 29L36 46L42 22L64 44L105 14L95 71Q58 89 16 73Z',navy,brass,2.7)+
      p('M105 29Q66 71 14 51Q59 79 99 52Z',gold)+star(89,34,22,opal,6)+
      star(44,36,11)+star(25,48,7)+rim(ink)+repeat(7,i=>pearl(29+10*i,74-Math.abs(i-3),3.5))+spark(67,28,8,gold),
    puddingHat:()=>e(58,72,52,9,cream)+p('M16 68L29 25H90L104 67Q60 82 16 68',gold)+
      p('M27 35L29 24Q58 13 89 24L94 42Q85 40 74 37C67 59 61 46 59 39Q45 30 27 35Z',cocoa)+
      dot(60,17,11,ruby,edge,1.8)+l('M64 12Q65 6 73 4M35 45L32 60',white,2.8),
    macaronHat:()=>[rose,mint,violet].map((color,i)=>at(60,67-25*i,
      box(-40,-5,80,12,6,cream)+p('M-38-3Q-37-16 0-15Q37-16 38-3Z',color)+
      p('M-38 5Q-32 16 0 14Q36 15 38 5Z',color)+l('M-24-9L-13-11',white,2),1-i*.09,i%2?9:-5)).join(''),
    pirate:()=>p('M12 41Q29 50 38 28Q60-1 84 27Q92 48 114 35L100 77Q63 68 21 78Z',navy)+
      l('M12 44Q33 51 39 29Q63-1 84 32Q96 51 111 40',gold,5)+rim(ruby)+
      ring(61,36,5,white,3)+l('M61 40V59M54 46H68M49 52Q61 67 73 52',white,3),
    coralCrown:()=>mirror(60,l('M42 67Q25 43 30 17M29 42Q15 39 12 25M30 33L43 24M29 55Q14 58 9 44','#a14346',9)+
      l('M42 67Q25 43 30 17M29 42Q15 39 12 25M30 33L43 24M29 55Q14 58 9 44','#ff9982',6)+
      pearl(30,16,5)+star(30,60,11)+spark(12,13,9,gold))+
      rim(mint)+shell(60,47,26,opal)+gem(60,61,11,blue)+pearl(60,14,7),
    cloudBeret:()=>p('M19 60Q-2 25 50 18Q120 10 106 47Q94 73 19 60',blue)+
      box(22,57,76,16,6,mint)+l('M65 16Q71 4 80 11','#43658a',6)+cloud(77,43,48,white)+spark(33,33,7),
    knightHelm:()=>p('M30 36Q52-16 103 11Q86 9 79 31Q70 10 55 36Z',ruby)+
      p('M19 69Q21 23 59 20Q106 21 102 69Z',silver)+box(13,52,95,22,8,navy)+
      repeat(6,i=>l('M'+(26+i*14)+' 56v13','#cad7e5',4))+p('M52 22H68L62 76H56Z',gold)+
      gem(60,50,10,blue)+mirror(60,pearl(22,46,4,gold)),
    archedHat:()=>p('M14 74Q22 38 60 15L104 65Q71 81 14 74',green)+
      p('M4 62Q36 76 78 49Q95 38 116 49Q65 91 5 75Z',wood)+leaf(69,58,60,46,ruby)+
      box(62,52,19,14,2,gold)+l('M67 59H76',edge,3),
    samurai:()=>e(60,58,40,31,ink)+mirror(60,p('M30 45L5 73L32 82L45 61Z',navy)+l('M13 68L34 74M20 61L37 67',gold,3))+
      mirror(60,p('M59 59Q17 53 7 8Q25 35 60 39Z',gold,brass)+l('M24 34Q32 47 53 49',white,2))+
      box(22,60,76,16,6,ruby)+repeat(7,i=>pearl(31+i*10,67,3.1))+dot(60,40,15,gold,edge,2)+
      dot(60,40,9,ruby)+spark(55,36,5),
    straw:()=>p('M3 60L60 18L117 60Q58 81 3 60',gold)+
      repeat(9,i=>l('M60 22L'+(16+i*11)+' '+(62+Math.sin(i*Math.PI/8)*6),'#b67b36',1.5))+
      l('M22 47Q60 62 98 47M35 37Q60 48 85 37','#eaa556',3)+e(60,18,8,4,wood),
    pilot:()=>p('M10 70Q3 8 64 9Q116 11 108 76L92 78Q70 56 23 77Z',wood)+
      box(9,29,101,20,6,cocoa)+mirror(60,e(37,45,21,17,blue,edge,5)+l('M24 42L34 34',white,3)+box(5,49,14,25,5,gold)),
    planetHat:()=>dot(61,46,35,violet,edge,2)+p('M28 38Q71 56 93 34L96 52Q56 75 27 52Z',rose,brass,1.4)+
      g('rotate(-16 60 48)',l('M5 42C-8 78 132 76 114 39',brass,9)+l('M5 42C-8 78 132 76 114 39','#ffe08e',6))+
      star(98,23,12)+star(26,18,7)+spark(49,24,9)+dot(72,30,6,cream),
    sunBonnet:()=>e(60,63,56,15,gold)+p('M23 58Q22 12 64 14Q99 16 97 61Q65 70 23 58Z',honey)+
      repeat(4,i=>l('M'+(38-i*4)+' '+(24+7*i)+'q'+(26+i*4)+' 12 '+(47+7*i)+' 2','#fbe297',2))+
      p('M24 49Q59 60 96 49L97 62Q67 72 23 61Z',green)+leaf(85,62,28,60)+flower(87,50,22,gold,11,cocoa)
  });
  const feather=(x,y,a,f)=>at(x,y,p('M0 0Q-29-36-1-68Q13-41 8-30L3-26L9-25L7-17L2-13L6-13Z',f)+
    l('M-2 7L-2-52M-2-34L-9-43M-2-19L-11-30M-2-26L5-39',white,2),1,a);
  register('bow',100,84,{
    northStar:()=>at(50,40,star(0,0,34,blue,8)+star(0,0,27,gold,4)+gem(0,0,12,opal),1,8)+
      mirror(50,l('M30 51L18 66',brass,2)+pearl(16,68,6)+spark(12,25,7,gold)),
    droplet:()=>box(7,35,86,12,6,blue)+repeat(3,i=>at(22+28*i,39,
      p('M0-24Q-29 11 0 18Q28 11 0-24Z',[mint,blue,violet][i])+l('M-5-5L-7 3',white,3),1-i%2*.22,(i-1)*19)),
    compassPin:()=>l('M22 25L79 60M26 56L70 18',cocoa,9)+ring(50,42,31,gold,7)+
      dot(50,42,27,cream)+rays(50,42,25,12)+at(50,42,
        p('M0-25L8 0H-8Z',ruby)+p('M0 25L8 0H-8Z',navy)+pearl(0,0,6),1,33),
    ribbon:()=>bow(50,36,96,ruby,-7)+pearl(50,37,6,cream),
    bluebow:()=>mirror(50,p('M49 47L12 70L27 71L24 80L52 51Z',navy)+p('M48 40L26 13Q7 3 9 32Q5 61 49 47Z',blue)+
      l('M19 21L18 43M25 25L23 45',white,2))+ring(50,42,10,cream,5)+l('M50 31V54M42 40H58M40 47Q50 63 60 47',brass,2.4),
    mintbow:()=>mirror(50,p('M51 33Q0-11 8 37Q5 50 44 44Q14 53 20 65L33 57L37 70Z',mint,'#35796d')+
      repeat(4,i=>dot(17+i*6,27+i%2*10,2.7,white)))+leaf(52,32,22,37)+flower(50,38,13,cream,6),
    laceBow:()=>mirror(50,arc(35,33,24,9,dot(0,0,7,white,'#b27e92',1.5),-208,-14))+
      bow(50,33,90,rose)+mirror(50,l('M16 20L20 33M30 51L27 60',white,2.5,'2 3'))+heart(50,35,10,ruby),
    rubyComb:()=>repeat(7,i=>box(14+i*11,35,5,43-Math.abs(i-3)*3,3,gold,brass,1.2))+
      p('M7 34Q50-14 93 34L93 47Q50 29 7 47Z',berry)+l('M11 36Q50 3 89 36','#ffd779',3)+
      mirror(50,pearl(22,35,5)+gem(33,29,9))+gem(50,23,17,ruby)+spark(75,12,9,gold),
    quill:()=>l('M9 61H86L14 76Q6 74 9 61',brass,3)+feather(34,62,42,violet)+moon(27,57,15),
    familiar:()=>p('M17 14L36 26Q49 23 62 26L83 13L80 46Q88 73 49 73Q9 73 18 48Z',ink)+
      mirror(50,p('M24 24L32 31L24 37Z',rose)+l('M24 55L9 53M25 62L11 66',edge,2)+dot(35,46,5,gold))+
      moon(51,31,7)+l('M45 56Q48 62 51 57Q54 61 57 56',white,2),
    clover:()=>l('M77 17L28 75Q16 75 21 62L77 17',brass,4)+
      radial(50,35,4,heart(0,-13,13,green,'#456843'))+pearl(50,35,5),
    butterflyBow:()=>mirror(50,p('M50 40Q15 44 20 75L39 63Q45 56 50 40',violet)+
      p('M48 38Q-2-26 7 28Q8 43 42 45Z',blue)+dot(20,24,7,opal,brass,1.5)+gem(28,55,9,rose))+
      butterfly(50,40,28,opal,violet)+mirror(50,pearl(12,38)+spark(11,57,9,gold))+gem(50,41,16),
    beePin:()=>mirror(50,e(34,25,14,18,blue,'#725969'))+e(48,50,34,23,honey)+
      p('M46 28Q35 48 47 72M60 31Q53 53 62 70','none',edge,8)+dot(26,48,4,edge)+l('M17 39L10 28M81 51L89 47',edge,3)+
      dot(10,28,4,edge)+l('M20 59Q28 65 33 58',edge,2),
    bunnyBow:()=>mirror(50,at(44,51,e(0,-22,13,28,cream)+e(0,-22,6,19,rose,'none'),1,-24))+
      bow(50,53,72,rose)+dot(50,54,7,cream,edge,1.4),
    meteorPin:()=>p('M4 68Q25 41 56 28L70 39Q43 64 4 68Z',navy)+
      l('M13 65L69 32M20 76L60 52M21 47L49 29',brass,2.4)+star(66,36,27)+star(30,17,10,rose)+spark(89,61,10,gold),
    moonChain:()=>l('M20 15Q37 60 85 18M75 27V63M58 31V51M38 32V58',brass,2)+
      repeat(7,i=>pearl(25+i*9,22+13*Math.sin(i*Math.PI/6),3))+moon(27,26,21)+
      star(38,62,10)+gem(58,58,12,opal)+star(76,66,12)+star(80,20,14),
    wrappedCandy:()=>mirror(50,p('M30 39L10 16L5 27L11 39L4 51L10 62Z',blue)+l('M13 30L23 38L14 47',white,2))+
      dot(50,39,26,rose,edge,2.4)+p('M30 23L41 15L71 54L60 63ZM24 39L46 64Q27 62 24 39M52 14L75 40Q75 20 52 14',cream,'none')+spark(39,30,7),
    cherry:()=>l('M26 58Q34 26 56 14Q67 29 72 56','#50763a',4)+leaf(55,16,40,77)+
      mirror(50,pearl(28,56,19,ruby))+bow(51,16,37,green),
    jelly:()=>repeat(5,i=>l('M'+(24+i*13)+' 44q-9 12 0 18q6 7 0 14',i%2?'#4b9ec1':'#aa67b4',4))+
      p('M10 45Q10 9 50 8Q90 9 90 45Q75 56 62 45Q48 59 35 45Q22 53 10 45Z',opal)+
      l('M24 27Q27 20 38 18',white,4)+mirror(50,dot(39,34,3,edge)),
    shellClip:()=>p('M81 14Q20 7 15 39Q6 83 60 72Q80 65 89 36Z',cream)+
      l('M79 14C99 40 59 68 35 57C18 43 38 19 57 33Q71 45 51 47','#cb8a6c',5)+
      mirror(50,pearl(16,59,6,mint))+star(64,59,13,rose),
    rainPin:()=>rainbow(49,51,40,5.3)+cloud(20,53,36,white)+cloud(79,53,35,white)+
      gem(29,70,11,blue)+gem(49,61,12,opal)+gem(70,70,9,blue)+spark(86,12,8,gold),
    feather:()=>p('M8 62L80 55L89 65L12 74Z',wood)+feather(48,59,41,coral)+feather(42,64,10,green)+
      box(36,57,19,12,4,gold),
    cord:()=>mirror(50,l('M50 41C34-10 0 13 18 35C29 46 43 43 54 36C44 70 30 46 15 73','#822845',10)+
      l('M50 41C34-10 0 13 18 35C29 46 43 43 54 36C44 70 30 46 15 73','#ff9c8e',5,'6 3')+
      box(12,65,10,13,2,gold))+at(50,40,box(-12,-12,24,24,4,gold),1,45)+gem(50,40,10,mint),
    kanzashi:()=>mirror(50,l('M16 15L68 77',brass,5)+pearl(17,15,7,rose)+
      l('M22 34V63M32 30V52',brass,2)+gem(22,69,11,ruby)+pearl(32,56,5))+
      flower(50,29,25,ruby)+flower(50,29,16,rose,5)+flower(74,22,13,white)+spark(9,43,10,gold),
    saturnPin:()=>at(49,42,dot(0,0,27,violet,edge,2.4)+e(0,2,45,10,'none',brass,7)+
      e(0,2,45,10,'none','#ffe385',4)+p('M-25-3Q-15-39 16-16L25-2Z',violet,'none')+spark(7,-12,9),1,-20)+star(21,16,10),
    daisy:()=>leaf(41,56,40,116)+leaf(39,47,32,-115)+flower(44,35,29,gold,12,honey)+flower(74,49,16,cream,9),
    plum:()=>p('M10 62L88 16L54 42L79 39L46 49Z',wood)+flower(62,31,23,ruby,5)+flower(31,50,22,rose,5)+
      flower(64,60,12,white)+repeat(4,i=>pearl(42+i*6,70+i%2*5,2.5)),
    hydrangea:()=>leaf(48,59,47,-62)+leaf(51,64,48,59)+
      [[49,17],[30,26],[70,28],[45,37],[23,44],[60,50],[37,55],[79,46]].map(([x,y],i)=>
        flower(x,y,15,[blue,violet,mint][i%3],4)).join('')+gem(52,67,11,blue)
  });
  // Transparent lenses track the two eye anchors, including angled faces.
  const glasses=(frame,color,decoration='')=>mirror(84,l('M24 35L8 27',edge,5)+
    at(49,40,p(frame,'#d8f9ff13',edge,6)+p(frame,'none',color,3.8)+l('M-17-12L-11-18',white,2.7))+
    decoration)+l('M77 39Q84 32 91 39',edge,4);
  const round='M-29 0A29 29 0 1 1 29 0A29 29 0 1 1-29 0Z';
  const square='M-28-24H24Q30-24 30-16L27 16Q26 25 15 25H-17Q-30 25-30 12V-16Q-30-24-28-24Z';
  register('eyes',168,82,{
    moonGlasses:()=>glasses('M-26-12Q-8-34 23-16Q39 18 13 23Q-29 28-26-12Z','#b57831',
      moon(17,19,14)+star(31,6,5,gold)+spark(18,52,6,gold)),
    gravityLens:()=>glasses('M-30-8L-18-25H14L29-10V12L15 26H-15L-29 13Z','#6273c8',
      box(6,28,14,25,5,navy)+pearl(12,39,5,mint)+l('M26 12L41 5H66L75 18',mint,4)+
      l('M41 73L24 61',violet,3)+star(68,64,7,opal)),
    heartLens:()=>glasses('M0 30C-62-8-20-43 0-20C20-43 62-8 0 30Z','#ed6284',spark(19,14,8,gold)),
    monocle:()=>ring(118,39,31,gold,4)+l('M147 40Q176 65 145 75',brass,2.5)+
      pearl(143,75,5,blue)+l('M101 22L111 16',white,3),
    roundLens:()=>glasses(round,'#668091'),
    mothLens:()=>glasses('M-28-18Q-12-30 21-19Q34-17 27 12Q17 34-15 23Q-29 17-28-18Z','#967fd2',
      p('M21 43C-6 33 7 10 24 13Q12 24 21 43M22 45C-3 46 13 73 26 58Z',opal)+pearl(14,39,4,rose)),
    catLens:()=>glasses('M-35-29L-5-20Q23-27 28-10Q35 19 8 24Q-21 30-26 1Z','#994267',dot(21,21,3,cream)),
    starLens:()=>glasses('M0-35L13-19L34-11L25 8L22 32L0 24L-23 32L-25 9L-35-11L-12-19Z','#ffcd55',
      star(12,14,9,opal)+spark(26,71,8,gold)),
    sugarLens:()=>glasses(round,'#dd745b',ring(49,40,30,rose,7)+arc(49,40,30,11,l('M-2 0L2 1','#fff6a6',2),-160,170)),
    diver:()=>glasses(square,'#4eaab5',box(10,30,11,24,3,navy))+
      l('M151 47H162V9H151','#487aa7',6)+box(145,5,15,10,3,honey)+p('M77 49L84 43L91 49L94 60H74Z','#87dedd99','#4998a4'),
    prismLens:()=>glasses('M-29-18L-18-26H18L30-14L26 14L11 27H-14L-30 12Z',prism,
      p('M25 21L49 15L69 19L21 47Z','#c093dd38','none')+gem(14,32,9,opal)+spark(41,10,8,gold)),
    squareLens:()=>glasses(square,'#446259'),
    mask:()=>mirror(84,p('M10 45L7 7L36 15L54 9L76 22L84 15V35Q47-2 15 40L22 62Z',cream,brass)+
      l('M11 17L19 28L33 20M35 68L45 73L61 69','#c53757',4)+
      flower(12,46,11,ruby))+gem(84,25,12,ruby),
    visor:()=>box(11,12,146,55,18,'#72dfff22','#334f79',5)+
      box(14,14,140,50,15,'none','#5ee0f4',3)+mirror(84,box(4,24,13,28,6,silver)+
      l('M31 20H67M23 27H33',white,3))+l('M75 61H94','#d5fcff',3),
    bloomLens:()=>glasses('M0-26Q17-42 23-19Q45-19 30 3Q38 21 17 23Q5 42-8 26Q-27 32-28 12Q-45-6-26-15Q-21-34 0-26Z','#eb7890',
      leaf(20,25,23,-37)),
    foxFace:()=>mirror(84,p('M17 31L33 15L9 4Q4 23 17 31M13 45Q11 65 40 70L18 56L36 56Z',coral)+
      l('M31 70L46 76','#e9434a',4))+star(84,21,11,gold,4),
    whiskers:()=>mirror(84,l('M25 45L4 41M24 54L3 57M29 60L10 73',edge,3.3)+dot(33,57,3,edge))+
      p('M76 53Q84 49 92 53Q84 67 76 53Z',rose)
  });
})();
