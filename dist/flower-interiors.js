(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const fill=f=>box(0,0,360,200,0,f,'none');
  const pair=body=>mirror(180,body);
  const baseboard=(f=wood)=>box(0,183,360,17,0,f,'none')+l('M0 184H360',white,2);
  const posts=(f)=>repeat(12,i=>box(6+i*30,143,16,54,6,f,edge,1.5))+box(0,157,360,12,4,f,edge,1.5);
  const hills=p('M0 130Q66 70 185 124T360 91V200H0Z',mint,'none')+p('M0 166Q73 84 229 139Q301 92 360 131V200H0Z',green,'none');
  const windowFrame=(f,t=cream)=>box(96,19,168,132,33,t)+box(108,31,144,106,24,f)+
    l('M180 31V137M110 83H250','#fff1c9',7)+box(87,139,186,13,4,t);
  const drapes=f=>pair(p('M45 0Q47 59 76 87L52 168Q74 188 97 163Q78 83 92 82Q115 51 128 0Z',f)+
    l('M68 0Q65 55 81 78M82 90Q71 120 72 163','#ffffffab',4)+bow(81,84,44,cream));
  const trees=pair(box(33,30,26,169,12,wood)+cloud(67,36,124,green)+cloud(38,74,76,mint)+
    leaf(38,120,43,49)+leaf(45,113,42,-39)+l('M39 99L46 162','#ffdeb0',2));
  const stars=repeat(31,i=>spark(10+i*173%340,10+i*71%146,3+(i*7)%6,i%4?white:gold));
  const bunting=()=>l('M0 10Q180 95 360 10',edge,2.5)+repeat(12,i=>at(16+i*30,11+41*(1-((i-5.5)/6)**2),
    p('M-13 0H13L0 25Z',[rose,mint,cream,honey,violet][i%5]),1,(5.5-i)*4.1));
  register('wall',360,200,{
    garden:()=>fill('#cdeef4')+cloud(67,49,95)+cloud(291,67,105)+hills+posts(cream)+
      repeat(13,i=>leaf(12+i*28,194,18,i%2?32:-35)+flower(12+i*28,174+i*11%19,9+i%4,[honey,rose,cream][i%3])),
    pinkroom:()=>fill('#fee2df')+repeat(12,i=>box(i*30,0,12,200,0,'#f7c6cf','none'))+
      windowFrame(blue)+drapes(rose)+pair(heart(25,51,14,rose)+heart(28,139,12,ruby))+
      repeat(6,i=>at(116+i*26,163,leaf(0,-4,12,-50)+heart(0,5,9,ruby)))+baseboard(cream),
    skyroom:()=>fill(blue)+rainbow(196,136,108,9)+pair(cloud(52,65,88)+cloud(85,138,145,white)+
      cloud(54,168,110)+spark(79,31,11,gold))+baseboard(silver),
    nightroom:()=>fill(ink)+stars+moon(269,70,42)+star(288,61,18)+l('M36 102L80 85L103 110L142 67L180 80L213 32','#ffecac',2.5)+
      [[36,102],[80,85],[103,110],[142,67],[180,80],[213,32]].map(([x,y])=>star(x,y,10)).join('')+
      repeat(6,i=>cloud(41+i*55,166+i*9%17,84,violet))+baseboard(navy),
    candywall:()=>fill('#fcddc7')+repeat(9,i=>box(6+i*40,13,29,168,3,honey,brass,1.4))+
      repeat(3,j=>repeat(9,i=>at(22+i*40,58+j*48,heart(0,0,9,[cream,rose,mint][(i+j)%3]))))+
      windowFrame(rose,cocoa)+pair(at(62,125,l('M0 0V72','#85472f',6)+dot(0,0,28,ruby,edge,2)+
       l('M0 0Q14 14 16-3C18-31-36-22-20 11Q-15 25 6 22',white,6)))+
      repeat(12,i=>e(15+i*30,13,17,23-(i%3)*3,cream,brass,1.5))+box(0,0,360,13,0,cream,'none')+baseboard(cocoa),
    forestwall:()=>fill('#fbf1b3')+hills+trees+pair(leaf(12,186,63,27)+leaf(334,198,38,27,mint)+
      cloud(103,174,95,green)+butterfly(89,94,17,rose,honey))+bunting(),
    aurorawall:()=>fill(navy)+g('',p('M0 0H281Q234 179 102 85Q62 58 0 173Z',mint,'none')+
      p('M340 0Q290 171 172 88Q224 170 0 185Q276 138 360 24V0Z',opal,'none'),'opacity=".75"')+stars+
      p('M0 160L40 124L85 165L101 143L180 168L223 147L265 164L298 104L360 153V200H0Z',silver,'none')+
      p('M0 185Q109 133 200 173Q309 136 360 166V200H0Z',violet,'none')+
      at(71,61,dot(0,0,24,rose,brass,2)+e(0,0,39,8,'none','#ffe478',5),1,-26),
    skyterrace:()=>fill(blue)+dot(298,59,32,gold)+hills+pair(cloud(76,91,125)+cloud(53,129,99)+
      box(16,15,31,181,6,cream)+l('M25 33V165M36 33V165','#dcad72',3)+box(8,9,47,22,5,cream)+box(9,165,44,31,4,cream))+
      posts(silver)+bunting()
  });
  const lines=(n,d,f='#f9e6cb')=>repeat(n,i=>l(d(i),f,2));
  const tiles=(color,decor=()=>'')=>repeat(4,j=>repeat(6,i=>at(i*60,j*50,box(0,0,60,50,2,color(i,j),'#fff8de',1.6)+decor(i,j))));
  register('floor',360,200,{
    marble:()=>tiles((i,j)=>(i+j)%2?'#e4eff4':'#f8fcfb',(i,j)=>(i+j)%2?
      l('M5 36L21 29L28 21L53 9M27 22L25 11','#c1d4e2',1.5):l('M5 13L15 19L26 18L46 38','#dee6f1',2))+
      repeat(3,j=>repeat(5,i=>star(60+i*60,50+j*50,12,gold,4))),
    parquet:()=>fill('#d69b65')+repeat(5,j=>repeat(4,i=>at(90*i,j*40,box(0,0,90,40,0,(i+j)%2?'#dfaa76':'#ecbf8c','#a96e4a',1.6)+
       l('M8 9Q18 6 29 10T83 12M21 32Q50 27 61 31','#c68f60',2)+e(51,17,13,4,'none','#c68f60',1.4)))),
    grass:()=>fill('#b6db87')+repeat(49,i=>at(14+i*191%330,12+i*43%175,p('M-7 4L-10-5L-1 2L0-9L5 1L10-5L6 4Z',i%2?'#89bd66':'#d7eea3','none')))+
      repeat(8,i=>flower(15+i*91%330,11+i*71%174,8,i%2?cream:honey)),
    checker:()=>tiles((i,j)=>(i+j)%2?'#bc7656':'#fbd89e',(i,j)=>(i+j)%2?
      l('M7 7H53V43H7Z','#f2bd8a',2,'3 5')+heart(30,25,12,cream):repeat(4,k=>dot(21+k%2*18,k<2?16:34,3,'#b3764a'))),
    lagoon:()=>fill('#72cddc')+repeat(5,j=>repeat(6,i=>at(i*60,j*40,p('M0 19Q30-12 60 19Q30 52 0 19Z',(i+j)%2?'#abeaf1':'#57b8d8','#e2fffe',1.4))))+
      pair(shell(30,162,17,cream)+star(63,48,14,coral)+pearl(92,137,7,blue)),
    rainTile:()=>tiles((i,j)=>['#ffc2d7','#ffcf8c','#ffecaa','#b8ebbf','#93dbe8','#cbb2fa'][(i+j)%6],(i,j)=>(i+j)%3?spark(30,25,10):cloud(30,25,45)),
    tatami:()=>fill('#d4cd87')+lines(50,i=>'M0 '+(i*4)+'H360','#e7e1a7')+l('M0 5H360M0 100H360M0 195H360M120 5V100M251 100V195','#478872',10)+
      l('M0 5H360M0 100H360M0 195H360','#f2de90',2,'3 7'),
    moonRock:()=>fill('#b1accf')+repeat(12,i=>at(40+i*133%280,28+i*47%143,e(0,0,25,13,'#e4d6f7','none')+
      e(0,-3,24,12,ink,'#6f69a0',1.6)+e(33,12,7,4,violet,'#776194',1.5),.55+i%4*.15))+pair(star(24,154,13)+spark(72,39,11))
  });
})();
