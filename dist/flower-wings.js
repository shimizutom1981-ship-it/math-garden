(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const pair=part=>mirror(115,part);
  const flight=(f,t,n=5)=>repeat(n,i=>at(107,88,p('M0 0Q-68-15-111-6Q-104 12-68 13Q-19 17 0 0Z',f)+l('M-90-1Q-41 6-12 2',t,2.6),1-i*.06,43-i*18));
  const plume=f=>p('M110 88Q85 54 32 43Q18 59 53 65Q34 74 71 80Q55 91 110 88Z',f);
  const vein= l('M103 90L16 23M63 56L25 57M77 66L66 33',white,2.7);
  const cape=f=>p('M106 31Q36 32 9 128Q60 118 115 143Q170 118 221 128Q194 32 124 31Z',f);
  const folds=color=>pair(l('M94 46Q66 69 45 115M105 52Q82 91 80 128',color,4));
  const cord=pair(l('M26 117Q61 111 115 133','#ffdf8b',4,'5 6')+pearl(33,111,5));
  const pack=(f,t)=>box(85,40,60,77,10,f)+box(96,48,38,18,6,t)+repeat(3,i=>l('M99 '+(74+i*10)+'h32',edge,4));
  register('back',230,145,{
    crescentWing:()=>pair(p('M108 83Q48 79 32 6Q-34 82 92 122Q49 92 108 83Z',gold)+
      p('M83 91Q31 82 23 43Q13 84 73 106Z',violet)+l('M54 90V120M75 100V123',brass,2)+
      star(54,119,12,opal)+gem(75,125,10,blue)+star(56,39,16)+spark(78,58,11)),
    cloudBow:()=>pair(rainbow(60,84,52,6)+cloud(57,83,104,cream)+
      l('M25 90V110M58 90V126M83 87V105','#527dac',2)+
      pearl(25,111,8,rose)+gem(58,127,11,blue)+star(83,105,12,gold)+spark(27,23,9,cream)),
    windsock:()=>pair(at(109,81,g('rotate(26)',p('M2-16Q-17-38-77-19L-103-30L-94-2L-104 21L-79 15Q-14 42 2 16Z',ruby)+
      repeat(3,i=>at(-52-i*11,0,l('M0-18Q-16-11-2-2Q-16 6-1 16',gold,3)))+
      e(-24,-5,11,12,cream)+dot(-24,-5,7,ink)+pearl(-22,-8,3)+e(0,0,6,17,wood)))+
      p('M107 90L29 122L48 125L44 137L111 103Z',blue)+flower(86,101,9,cream)),
    swan:()=>pair(flight(cream,'#e5b883')+plume(silver)+l('M32 48Q91 59 107 88',white,4)+pearl(76,73,7)+pearl(90,81,5)),
    velvet:()=>cape(berry)+folds('#d16475')+cord+pair(p('M97 32Q64 31 44 64Q63 84 113 51Z',cream)+l('M54 62L103 42','#cc9d54',3))+gem(115,53,14,ruby),
    wizard:()=>p('M91 34Q33 0 17 37Q39 64 2 126L43 114L52 142L86 123L115 145L144 123L178 142L187 114L228 126Q191 64 213 37Q197 0 139 34Z',ink)+
      folds('#8b6ec5')+pair(moon(44,76,17)+star(58,103,9)+star(27,101,6)+l('M26 38Q65 23 98 48','#ffd088',3)),
    raven:()=>pair(flight(ink,'#9588ca',6)+plume(navy)+gem(80,74,13,violet)+l('M50 54L95 75','#f6cd83',3)),
    pixie:()=>pair(p('M108 81C95 14 52-5 3 7Q6 80 69 87C20 89 6 117 21 140Q92 142 108 81Z',opal,brass,3)+
      p('M98 77Q68 17 18 21Q42 70 98 77ZM97 90Q50 92 33 129Q78 124 97 90Z',mint,brass,1.8)+
      l('M108 81Q41 50 8 10M100 91Q64 104 22 135M49 41L60 19M58 47L28 49M78 62L71 34',white,3)+
      gem(32,34,14,rose)+gem(48,114,13,blue)+flower(85,81,13,rose)+pearl(74,68,6,opal)+spark(17,76,13,gold)+spark(57,27,10))+heart(115,88,19,rose),
    leafBack:()=>pair(p('M107 92Q102 14 8 14Q3 103 107 92Z',green,'#4e714d',3)+vein+leaf(100,92,58,-121,mint)),
    dragonfly:()=>pair(p('M112 81Q44-23 5 21Q-3 48 112 81ZM112 83Q-2 66 11 112Q40 144 112 83Z','#b5f1f0ba','#44938d',2.6)+
      l('M109 81L12 23M104 83L23 108M54 49L34 51M55 49L53 27M59 96L42 90','#68bcb6',2.2)+pearl(99,82,8,mint)),
    ladybug:()=>pair(at(63,82,e(0,0,53,39,ruby)+p('M-45 15Q-52-28 7-36Q-17-14-45 15',rose,'none')+
      dot(-22,-6,11,ink)+dot(9,-19,10,ink)+dot(9,13,13,ink),1,-39))+dot(115,45,18,ink),
    owlWing:()=>pair(p('M109 53Q52 15 10 58Q9 78 18 92Q4 115 32 104Q30 128 57 113Q68 131 109 97Z',wood)+
      repeat(3,i=>at(26+26*i,75-i*7,p('M-13 3Q0 25 13 1L0 6Z',cream)))+l('M18 60Q58 27 102 58','#855032',6)),
    nightCape:()=>cape(ink)+folds('#795eac')+cord+pair(l('M21 110L43 81L61 94L71 65L94 53','#ffdc89',2)+star(44,81,13)+star(71,65,8)+
      star(61,95,6)+moon(36,110,13)+spark(84,113,10)+spark(90,45,10))+cloud(115,43,94),
    wafer:()=>pair(at(57,65,box(-46,-22,98,45,8,honey)+l('M-40-11H43M-40 1H43M-40 12H43M-26-17V16M-8-17V16M10-17V16M28-17V16','#fff4b5',4),1,30)+
      at(69,103,box(-34,-12,77,27,7,cream)+l('M-28 0H35','#ef9d64',5),1,-13))+bow(115,88,61,rose),
    fins:()=>pair(p('M110 83Q35 10 4 18Q30 39 13 62Q44 67 40 91Q61 88 49 127Q109 116 110 83Z',blue)+
      l('M105 85L7 21M105 88L19 61M106 91L43 91M105 92L53 121',white,3)+shell(89,88,19,opal)+pearl(25,97,7,blue)+pearl(14,114,4)),
    waveCape:()=>cape(mint)+pair(p('M8 129Q19 75 51 75Q73 74 60 94Q48 86 43 103Q78 96 92 68Q75 123 115 143Z',blue)+
      l('M18 116Q36 69 58 81M41 110Q62 112 79 96',white,3.7)+pearl(65,60,6)+pearl(48,51,4)),
    rainWing:()=>pair(repeat(6,i=>at(112,86,p('M0 0Q-80-40-110-2Q-89 29 0 0Z',[ruby,honey,gold,green,blue,violet][i],brass,2)+
      spark(-85,0,9),1-i*.037,42-14*i))+cloud(91,88,67)+star(72,94,13)+gem(94,70,10,opal)),
    heroCape:()=>p('M72 33Q115 59 158 33L224 110Q166 152 114 121L48 134L7 102Z',ruby)+
      pair(l('M79 49L22 97L49 117L109 108','#ffcf62',6)+star(51,88,14))+bow(115,46,65,cream),
    griffin:()=>pair(p('M109 84Q97 45 3 6Q18 44 39 54L7 48L48 82L19 81L64 106L44 111Q74 130 109 96Z',honey)+
      plume(cocoa)+l('M27 30L95 82M46 69L93 89M49 92L90 95','#ffdf80',3)+star(79,78,12)+gem(99,88,13,ruby)),
    crane:()=>pair(p('M111 77L4 9L44 86L23 121L90 100L108 110Z',cream)+p('M4 9L67 86L111 77Z',rose)+p('M23 121L66 86L44 86Z',ruby)+
      l('M44 86L109 77',brass,2)+flower(69,83,13,ruby)),
    jetpack:()=>pack(silver,blue)+pair(at(60,64,p('M-17 33L0 76L17 33Z',coral)+p('M-7 33L0 61L7 33Z',gold)+
      box(-24,-38,48,78,12,silver)+p('M-24-28Q-22-47 0-60Q22-47 24-28Z',ruby)+box(-25,23,50,14,3,navy)+
      dot(0,-6,16,blue,edge,2)+spark(0,-6,10),1,22)),
    solarWing:()=>pack(blue,gold)+pair(at(49,66,box(-36,-34,76,71,3,navy)+
      repeat(3,i=>l('M'+(-18+i*20)+'-33V36','#90d8ff',2.7))+l('M-35-10H39M-35 12H39','#fad77f',3),1,19)),
    petalCape:()=>pair(repeat(4,i=>at(111,42,p('M0 0C-45 44-35 96-8 87L0 96L7 86Q47 97 0 0Z',[coral,rose,ruby,rose][i])+
       l('M0 19L-5 73',white,2),1,68-i*20)))+flower(115,44,25,honey)
  });
  const corners=(body)=>at(100,100,repeat(4,i=>g('rotate('+(i*90)+') translate(0 -89)',body)));
  const ringOf=(n,fn)=>at(100,100,repeat(n,i=>g('rotate('+(360*i/n)+') translate(0 '+(-92+(i%3)*4)+') rotate('+(-360*i/n)+')',fn(i))));
  const meteor=(x,y,scale)=>at(x,y,p('M0 0L40-29L35-15L11 6Z',blue,brass,1)+star(0,0,13)+spark(35,-25,8,gold),scale);
  const lights=(n,color)=>ringOf(n,i=>spark(0,0,i%2?6:10,color));
  register('glow',200,200,{
    bonbonAura:()=>repeat(9,i=>at(100,100,g('rotate('+40*i+') translate(0 -79)',
      mirror(0,p('M-4 0L-17-9L-17 9Z',mint))+dot(0,0,10,i%2?rose:honey,edge,1.5)+
      l('M-3-7Q-7-5 1 0T2 7',white,3)+star(20,8,5,gold)))),
    fireworks:()=>[[39,45,rose],[149,39,mint],[161,134,gold],[33,145,opal]].map(([x,y,f],i)=>
      at(x,y,dot(0,0,35,'#534b9718')+radial(0,0,13,
        l('M0-9Q2-19 1-25','#793f83',4.2)+l('M0-9Q2-19 1-25',f,3)+dot(0,-33,2.6,gold,brass,.8))+
        radial(0,0,6,star(0,-18,4,i%2?gold:cream))+spark(0,0,9,white),.82+i%2*.17,i*14)).join('')+
      repeat(13,n=>spark(13+n*83%168,20+n*67%168,4+n%5,n%2?white:gold)),
    heartAura:()=>ringOf(10,i=>heart(0,0,i%2?9:14,i%3?rose:ruby))+mirror(100,spark(65,35,9,gold)+spark(30,148,12,gold)),
    glyphAura:()=>ring(100,100,91,gold,3)+dot(100,100,78,'none','#7b5dc0',2.5)+
      p('M100 12L176 144H24ZM100 188L24 56H176Z','#b395ee22','#9964bb',2)+rays(100,100,87,36,'#c78844')+
      ringOf(6,()=>gem(0,0,13,violet))+mirror(100,moon(14,101,12)+star(33,48,9)),
    dustAura:()=>ringOf(18,i=>dot(0,0,10,'#ffd76e61')+spark(0,0,8,i%2?honey:green)+dot(0,0,1.8,white))+
      at(30,137,butterfly(0,0,22,mint,honey),1,27)+at(162,51,butterfly(0,0,25,gold,mint),1,-24),
    pawAura:()=>mirror(100,repeat(4,i=>at([46,22,15,37][i],169-i*43,paw(0,0,13,i%2?honey:rose),1,i*15-17))),
    meteorAura:()=>meteor(19,78,1.2)+meteor(152,43,.9)+meteor(134,181,1.4)+meteor(23,166,.7)+
      l('M11 126Q22 27 125 12M100 191Q187 175 192 84','#65bdff',3,'6 7')+lights(12,blue),
    bubbleAura:()=>ringOf(9,i=>at(0,0,dot(0,0,15,'#82deed44',i%2?'#55b1c4':'#b18bd5',1.8)+
      l('M-10-4Q-7-12 1-11',white,4)+l('M8 8Q5 12 1 11','#ed93b1',2.5)+dot(10,-9,2.5,white),i%2?.7:1)),
    prismAura:()=>rainbow(100,104,91,5)+mirror(100,cloud(25,98,50)+gem(25,122,10,opal)+star(48,43,13)+pearl(32,57,6,opal)+
      butterfly(44,135,17,opal,mint)+spark(70,29,9))+
      arc(100,81,100,13,leaf(0,-4,17,-135)+flower(0,0,15,opal,7,gold),127,233)+lights(17,gold),
    flameAura:()=>mirror(100,repeat(4,i=>at([78,43,20,14][i],181-i*30,p('M0 16Q-24 4-6-9L-7-27Q8-16 7-8L14-11Q20 10 0 16Z',coral)+
      p('M0 13Q-9 4 0-6Q10 4 0 13Z',gold,'none'),1-i*.12,25-i*8))+spark(15,46,9,honey)),
    cosmosAura:()=>corners(star(0,0,11,opal))+at(100,100,e(0,0,104,45,'none','#7974c4',3)+
      e(0,0,105,58,'none','#d29748',2)+dot(-96,18,16,violet,brass,2)+e(-96,18,22,6,'none','#ffd85d',3)+
      dot(99,-11,12,coral,brass,2)+moon(-63,-48,14)+spark(50,-47,12,blue),1,-33)+lights(14,violet),
    sakuraAura:()=>ringOf(15,i=>i%3===0?flower(0,0,13,rose):at(0,0,p('M0 10Q-14-2-4-9L0-6L4-9Q14-1 0 10Z',rose,'#bc677a',1),.83,i*29))
  });
})();
