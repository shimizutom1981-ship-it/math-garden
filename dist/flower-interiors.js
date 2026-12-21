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
    library:()=>fill('#58486d')+windowFrame(ink)+moon(144,60,21)+stars+pair(
      box(3,4,84,185,7,wood)+repeat(4,j=>at(10,12+j*44,
        box(0,0,69,39,3,cocoa)+repeat(5,i=>at(3+i*13,0,
          box(0,4+i*j%9,11,34-i*j%9,2,[green,berry,coral,navy,violet][(i+j)%5],edge,1)+
          l('M2 18H9M2 31H9',gold,1.8)+spark(6,23,3))))))+
      baseboard()+bunting()+repeat(4,i=>star(101+i*51,125-i%2*28,10,opal)),
    burrow:()=>fill('#ffd799')+hills+pair(p('M0 3H62Q128 102 57 192L0 199Z',wood)+
      l('M25 27Q98 113 26 182M16 59Q54 94 29 139M59 21Q125 106 52 191','#986244',6)+
      dot(50,97,18,cocoa)+e(47,96,8,13,wood)+leaf(69,133,62,53)+leaf(72,133,40,15,mint))+
      p('M0 0H360V40Q333 55 269 31Q202 56 140 29Q66 60 0 39Z',green)+
      repeat(5,n=>at(43+n*68,32,e(0,11,9,14,honey)+e(0,1,12,6,cocoa)+l('M0-3L5-10',edge,3)))+baseboard(),
    coralPalace:()=>fill('#3475ad')+
      repeat(7,i=>at(i*62,2,p('M0 0L-75 200H13L20 0Z','#b6fffa40','none')))+
      repeat(26,i=>at(9+i*57%344,14+i*77%171,dot(0,0,4+i%7,'#c7fcff58','#bcffff',1)+spark(-2,-2,2)))+
      pair(box(12,16,29,176,12,opal,brass,2.6)+box(5,171,46,21,6,gold)+box(4,20,47,18,4,gold)+
        l('M27 176V43M15 71H38M15 143H38',white,3)+gem(27,93,13,blue)+
        at(70,105,p('M23 1Q-5-17-26-5Q-19 12 6 14L26 25Z',coral)+p('M25 3L36-9L40 5L36 26L24 16Z',honey)+
          dot(-17,0,3,edge)+l('M-4-7Q-10 0-2 10M10-4L13 17',white,4))+
        l('M75 191Q42 153 62 128M57 153L35 135M71 178L94 153M80 172L78 141',coral,9)+
        shell(112,175,21,opal)+leaf(49,190,46,51,mint))+
      p('M0 0H360Q262 13 180 56Q98 13 0 0Z',mint,brass,3)+shell(180,33,34,opal)+pearl(180,47,11)+
      repeat(16,i=>pearl(14+22*i,187+5*Math.sin(i),7,i%3?cream:opal)),
    shoji:()=>fill('#36385e')+moon(203,47,31)+
      p('M0 125Q70 138 148 62Q216 138 360 126V180H0Z',ink,'none')+
      p('M111 92L148 62L182 95L162 87L147 98L136 83Z',cream,'none')+
      baseboard()+pair(box(0,0,85,189,0,cream)+repeat(3,i=>l('M'+(5+i*38)+' 0V188',wood,8))+
        repeat(6,j=>l('M0 '+(j*35)+'H85',wood,5))+box(63,74,11,32,5,cocoa)+
        at(111,41,l('M0-41V8',edge,3)+e(0,14,17,27,ruby)+repeat(4,i=>l('M-13 '+(2+i*8)+'h26','#fcb07c',2))+
          box(-10,-15,20,5,2,gold)+box(-10,37,20,6,2,gold)))+
      posts(wood)+box(0,0,360,12,0,cocoa),
    winterGarden:()=>fill('#b1e6dc')+hills+cloud(78,61,92)+cloud(244,41,81)+
      repeat(6,n=>l('M'+n*72+' 167V49L180 0','#477c6e',5))+
      l('M0 164V52H360V164M0 107H360',white,5)+
      pair(l('M52 0V73M25 4V34',edge,2)+at(52,74,p('M-24 0H24L14 29H-14Z',coral)+
        leaf(-10,2,32,-33)+leaf(5,1,32,60)+flower(2,-7,15,cream)+flower(-19,0,11,rose)))+
      baseboard()+repeat(10,i=>at(18+i*36,179,leaf(-2,4,28,-61)+leaf(1,3,28,58,mint)+flower(0,-9-i%3*8,13,[rose,cream,honey][i%3]))),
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
    pawFloor:()=>fill('#efd4ad')+box(12,12,336,176,21,'#f0b780','#a56b4e',3)+
      l('M22 28H338V172H22Z',cream,5,'4 7')+
      repeat(12,i=>at(36+i*26,110+48*Math.sin(i*.64)+(i%2?13:-13),paw(0,0,16,i%2?cream:cocoa),1,45+i%3*15)),
    milkyWay:()=>fill('#353365')+p('M0 123Q80-8 213 96T360 30V139Q290 232 175 128T0 200Z',violet,'none')+
      stars+repeat(6,n=>at(26+n*60,86+45*Math.sin(n*1.13-1.64),star(0,0,16,opal)+spark(9,-13,7)))+
      l('M7 118Q68 24 176 109T351 81','#fff1d1',3,'2 10')+moon(301,42,25),
    castleFloor:()=>fill('#a4abc4')+
      repeat(6,j=>repeat(6,i=>box(i*69-j%2*35,j*34,66,31,6,(i+j)%2?'#dcdae3':'#c7cad6','#7e8094',1.6)))+
      p('M130 0H230L266 200H94Z',berry,brass,2)+l('M141 0L108 200M219 0L252 200',gold,5)+
      repeat(5,i=>gem(180,22+i*39,15,gold)),
    petalFloor:()=>fill('#afd28d')+p('M114 0Q18 61 153 101Q273 131 173 200H281Q366 112 228 82Q108 61 206 0Z','#f6d9ad','none')+
      repeat(20,i=>at(11+i*151%340,16+i*47%173,p('M-8 0Q-9-13 0-8Q10-10 6-1L-3 10Z',rose,'#b66b59',1.3),.9,i*81))+
      pair(repeat(5,j=>at(21+j%2*32,23+j*38,leaf(5,5,28,72)+flower(0,0,17,j%2?rose:ruby)))),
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
