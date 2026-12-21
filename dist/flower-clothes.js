/* Local pattern pieces with a common neckline and different cuts and trims. */
(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const both=body=>mirror(80,body);
  const buttons=(f=gold,x=80,n=3,y=34)=>repeat(n,i=>pearl(x,y+i*17,4,f));
  const pocket=(x,y,f)=>at(x,y,p('M-11-7H11V5Q0 15-11 5Z',f)+l('M-10-3H10',white,1.6,'3 2'));
  const sleeves=(f,t=cream)=>both(p('M52 8Q24 7 10 52L29 64L56 39Z',f)+p('M12 44L33 55L27 66L6 55Z',t));
  const puff=(f,t=cream)=>both(p('M49 9Q16 5 12 35Q13 48 32 45L49 30Z',f)+l('M18 30Q20 20 28 18',white,3)+at(29,41,box(-13,-4,26,9,4,t),1,-23));
  // Keep the anchor at the neck fixed while changing the silhouette.
  const short=(f,t)=>both(p('M50 8Q30 5 15 29L34 45L55 30Z',f)+p('M13 29L19 23L39 37L33 45Z',t));
  const flare=(f,t)=>both(p('M46 7Q26 13 4 60Q12 74 36 77L55 22Z',f)+p('M9 49Q19 60 40 61L36 75Q11 73 4 61Z',t));
  const wings=(f,t)=>both(p('M59 27Q40 0 7 7Q17 27 35 28L19 32Q24 45 49 40Z',f)+l('M17 12L49 28',t,3));
  const straps=f=>both(p('M48 25V4H60L67 22Z',f)+pearl(55,9,3,gold));
  const cuff=(f,t)=>both(box(24,92,51,14,5,f)+l('M31 99H67',t,2.5,'3 4'));
  const train=f=>p('M43 39Q15 44 2 101L42 96Q80 121 118 96L158 101Q145 44 117 39Z',f);
  const underskirt=f=>p('M51 39L25 79L80 99L135 79L109 39Z',f);
  const blossomSkirt=(f,t,n)=>repeat(n,i=>at(80,42,
    p('M-7 0Q-24 45 0 65Q24 45 7 0Z',i%2?t:f)+l('M0 21V51','#fff4c3',2.5),1,-65+130*i/(n-1)));
  const shirt=(f,tail=94)=>p('M44 8Q80 18 116 8L129 '+tail+'Q80 '+(tail+12)+' 31 '+tail+'Z',f);
  const collar=(f=cream)=>both(p('M44 6Q36 18 58 37L80 18Q56 16 44 6Z',f));
  const belt=(f=wood,y=50,w=98)=>box(80-w/2,y,w,13,5,f);
  const vest=f=>p('M46 7L80 44L114 7L131 84L104 100L80 82L56 100L29 84Z',f);
  const bodice=f=>p('M39 12Q65-2 80 21Q95-2 121 12L112 54H48Z',f);
  const skirt=f=>p('M48 40Q19 50 6 90Q80 121 154 90Q141 50 112 40Z',f);
  const pleats=(s='#a85965')=>both(l('M53 54Q37 69 29 92M66 59L58 95',s,2.6));
  const trim=(f=cream,y=94)=>repeat(13,i=>{const k=i-6;return e(80+k*10.9,y-k*k*.32,6.2,5,f,'#bc8765',1)});
  const gems=(f=opal,n=7)=>repeat(n,i=>{const k=i-(n-1)/2;return gem(80+k*18,87-k*k*.86,8,f)});
  const frill=(f,t=gold)=>both(p('M77 49Q57 76 12 69Q26 49 48 39Z',f)+l('M16 66Q52 73 73 49','#ffe5af',3)+pearl(28,72,4,t)+pearl(46,71,3,t));
  const trousers=f=>p('M37 59H123L133 99Q107 110 83 102L80 83L77 102Q53 110 27 99Z',f);
  const rope=both(l('M46 17Q42 41 80 44','#efbd5b',3)+pearl(46,18,4));
  const constellation=l('M47 69L65 49 86 62 77 78 47 69M65 49L82 33 106 36 116 25','#dbdcff',2)+
     [[47,69],[65,49],[86,62],[77,78],[82,33],[106,36],[116,25]].map(([x,y],i)=>star(x,y,i%2?6:8)).join('');
  const robe=f=>p('M43 9L23 21L4 69L32 77L29 101Q80 108 131 101L128 77L156 69L137 21L117 9Q80 24 43 9Z',f);
  const piping=both(l('M42 13L24 66M37 95Q56 98 76 97','#ffedb8',3));
  const lapel=(f,t)=>p('M42 7L103 44L116 33L55 4Z',f)+p('M108 4L43 42L56 53L119 11Z',t);
  register('dress',160,110,{
    saturnSash:()=>sleeves(ink,blue)+bodice(navy)+skirt(ink)+
      p('M19 71Q94 92 135 26L146 43Q113 94 15 88Z',opal)+
      repeat(7,i=>star(30+i*16,71-2*i*i+i*6,5,i%2?gold:cream))+
      at(76,48,dot(0,0,17,blue,brass,1.8)+e(0,0,30,7,'none',gold,4),1,-19),
    lotus:()=>straps(mint)+bodice(rose)+both(leaf(53,28,40,-113,mint))+underskirt(mint)+
      repeat(5,i=>at(80,50,g('rotate('+((i-2)*27)+')',p('M0-5Q-25 19 0 57Q25 19 0-5Z',i%2?cream:rose)+
        l('M0 9V47',white,2))))+belt(gold,40,79)+flower(80,47,15,opal,8)+both(pearl(21,76,6)),
    ballGown:()=>puff(rose,gold)+bodice(rose)+both(l('M48 17Q64 19 67 37','#fff7cd',5))+
      skirt(berry)+pleats('#f9989f')+trim(cream,98)+gems(gold)+frill(rose)+belt(gold,37,81)+
      both(flower(42,44,12,ruby)+flower(28,55,8,rose)+spark(40,86,8)+spark(17,76,7,gold))+
      bow(80,43,58,rose)+heart(80,46,12,ruby,brass)+spark(88,35,8),
    roseGown:()=>straps(ruby)+bodice(cream)+
      p('M44 37Q17 63 15 88Q30 105 48 97Q80 122 112 97Q130 105 145 88Q143 63 116 37Z',rose)+pleats('#ad4562')+l('M14 85Q80 110 146 85',white,4,'5 5')+
      both(leaf(66,45,27,-90)+leaf(63,49,23,-130,mint)+flower(57,47,12,ruby))+flower(80,45,18,rose)+flower(80,83,9,cream),
    ballet:()=>both(p('M41 8L57 4L70 23L53 27Z',coral))+bodice(rose)+
      p('M46 40Q37 61 3 68Q13 88 32 84Q41 99 56 93Q80 113 104 93Q119 99 128 84Q147 88 157 68Q123 61 114 40Z',cream)+
      p('M42 44L9 63Q32 79 50 70Q80 94 110 70Q128 79 151 63L118 44Z',rose)+belt(berry,37,78)+bow(80,44,43,cream),
    tuxedo:()=>sleeves(navy)+both(p('M38 54L19 108L71 85Z',navy))+shirt(cream,78)+vest(ink)+both(p('M48 7L39 24L50 27L44 33L80 50Z',navy)+pocket(51,70,navy))+
      buttons(gold,80,2,56)+bow(80,17,46,ruby),
    spellRobe:()=>robe(ink)+piping+p('M80 26L110 104H50Z',violet)+both(l('M44 9L80 32L54 101','#ecb651',3.8)+star(30,55,8))+
      rope+gem(80,35,13,blue)+moon(80,80,15)+star(86,73,6),
    apprentice:()=>sleeves(mint)+shirt(mint)+both(l('M54 9V37',edge,12)+l('M54 9V37',white,8))+
      p('M48 26H112L132 91Q80 112 28 91Z',cream)+both(pearl(55,35,4,wood))+pocket(80,72,mint)+spark(80,71,8),
    magicCoat:()=>flare(berry,ink)+both(star(24,62,7,gold))+shirt(violet)+vest(berry)+p('M112 7L57 45L30 82Q88 74 116 45Z',ink)+
      both(buttons(gold,47,3,35))+star(84,39,13)+l('M100 76L115 70','#ffdf82',4),
    dewSkirt:()=>puff(mint)+bodice(blue)+underskirt(blue)+both(p('M64 45Q53 89 19 95Q3 62 64 45Z',green)+p('M79 39Q87 85 50 104Q25 61 79 39Z',mint)+
      l('M61 62L52 90',white,2)+pearl(32,81,6,blue))+p('M80 43Q48 92 80 108Q112 92 80 43Z',opal)+belt(cream,35,84)+butterfly(80,43,20,violet,blue),
    leafTunic:()=>sleeves(green,mint)+p('M43 10Q80 23 117 10L135 85L113 81L92 103L74 89L48 101L46 87L26 91Z',green)+
      l('M115 12Q78 75 34 85','#488044',4)+l('M84 53L58 28M70 65L113 66','#e7ffae',3)+leaf(93,47,30,53),
    budGown:()=>both(leaf(76,41,46,-62)+leaf(52,28,32,-126))+
      p('M42 34Q-25 101 73 106Q174 103 118 34Z',coral)+both(p('M80 50Q51 15 39 43Q3 80 73 103Q43 82 80 50Z',rose))+
      p('M45 27L80 45L115 27Q127 38 124 49L80 61L36 49Q33 38 45 27Z',green)+flower(80,44,13,cream),
    pawHoodie:()=>sleeves(honey)+shirt(honey)+p('M30 15Q32-2 56 5Q80 20 104 5Q128-2 130 15Q119 49 80 35Q41 49 30 15Z',coral)+
      both(l('M64 27V47',white,4)+dot(64,48,4,wood,edge,1))+pocket(80,81,coral)+paw(80,59,16),
    ranch:()=>short(cream,honey)+shirt(cream,67)+trousers(navy)+box(35,29,90,52,9,blue)+
      both(box(46,7,15,36,4,navy)+pearl(54,34,5,gold))+pocket(80,56,navy)+l('M32 94H69M91 94H128',white,3,'2 4'),
    stripeCoat:()=>both(p('M45 8L21 12L4 42L16 39L12 55L23 52L28 69L50 31Z',honey)+
      p('M13 26L34 27L10 35ZM19 14L41 17L16 21Z',cocoa,edge,1))+shirt(honey)+both(p('M40 22L65 30L39 33ZM36 45L66 52L35 56ZM33 69L63 76L32 82Z',cocoa,edge,1))+
      p('M55 7L80 20L105 7L97 99H63Z',cream)+buttons(cocoa,80,4,29),
    nightBall:()=>wings(ink,'#eac975')+bodice(ink)+train(navy)+skirt(ink)+trim(silver,97)+gems(blue)+frill(navy)+
      both(l('M11 85Q38 88 66 48','#f2ca70',2)+spark(51,69,8)+star(23,51,6)+star(49,28,5))+
      belt(gold,35,84)+moon(80,49,17)+star(88,41,8)+spark(80,71,7),
    moonPajamas:()=>sleeves(violet)+trousers(violet)+cuff(silver,'#906bb5')+shirt(silver,70)+collar(violet)+buttons(violet,80,3,29)+moon(52,48,13)+star(105,57,10),
    ursa:()=>sleeves(navy,blue)+shirt(navy)+constellation+both(l('M32 85L77 90','#7cd5ed',5)),
    cakeGown:()=>puff(cream,rose)+bodice(coral)+
      p('M35 37H125V63Q147 61 149 75L153 92Q80 112 7 92L11 75Q13 61 35 63Z',rose)+trim(cream,98)+gems(ruby)+
      p('M39 40L16 67Q27 84 39 69Q53 89 65 70Q80 93 95 70Q107 89 121 69Q133 84 144 67L121 40Z',cream)+
      repeat(5,i=>at(36+22*i,43-3*Math.abs(i-2),leaf(0,0,13,45)+heart(0,6,9,ruby)))+bow(80,18,34,cream),
    pastry:()=>both(p('M49 6Q19 6 14 47L15 71L42 69L56 29Z',cream)+
      box(11,56,30,17,4,ruby)+pearl(20,64,3,cream))+shirt(cream)+p('M113 8L58 25V95',cream)+both(buttons(ruby,66,4,31))+pocket(110,70,rose)+heart(110,68,6,ruby),
    melonBread:()=>sleeves(honey,cream)+p('M42 7Q80 22 118 7Q183 112 80 100Q-23 112 42 7Z',honey)+
      both(l('M42 16L124 88M29 42L89 96M80 17L131 60M33 72L51 88','#fff1ab',5))+
      belt(cream,90,100)+collar(honey),
    chocoVest:()=>puff(cream,cocoa)+shirt(cream,83)+vest(cocoa)+both(repeat(3,i=>box(43,32+i*18,20,15,3,wood)+l('M47 '+(36+i*18)+'h11',white,1.6)))+buttons(gold,80,2,56),
    mermaid:()=>bodice(violet)+both(p('M58 61Q3 55 6 98Q33 89 48 103L79 77Z',blue)+l('M14 88L58 67M39 90L62 72','#bcf5ed',2))+
      p('M42 21Q20 70 80 106Q140 70 118 21Z',mint)+both(shell(49,25,23,opal)+spark(29,70,8))+
      repeat(3,j=>repeat(5-j,i=>at(42+9*j+i*18,43+j*16,l('M0 0Q9 17 18 0','#f6f7dc',2.5))))+pearl(80,29,9,cream)+gem(80,89,9,blue),
    sailorSuit:()=>short(cream,navy)+shirt(cream)+both(l('M20 27L34 37',white,2))+p('M37 6L80 22L123 6L118 30L80 58L42 30Z',navy)+
      l('M46 20L80 46L114 20',white,3)+bow(80,44,50,ruby)+belt(navy,84,93),
    waveDress:()=>sleeves(blue)+bodice(cream)+skirt(blue)+p('M6 90Q21 60 40 79Q63 102 89 74Q113 49 138 70L154 90Q71 131 6 90Z',navy)+
      l('M13 84Q22 67 40 84Q63 107 91 79Q111 58 139 74',white,3)+pearl(94,59,6)+pearl(105,47,4)+bow(82,34,50,blue),
    coralDance:()=>bodice(coral)+both(shell(36,25,23,rose))+
      p('M48 38L17 49L22 62L4 84Q24 102 41 97L52 108L72 100L80 108L88 100L108 108L119 97Q136 102 156 84L138 62L143 49L112 38Z',cream)+frill(coral)+gems(mint)+
      both(l('M18 87L40 67V52M32 75L24 60M40 63L55 55M52 90L62 82V66M62 78L70 72','#cb555b',4.4)+star(30,50,8,honey))+
      belt(mint,33,81)+shell(80,42,14,rose),
    rainDress:()=>wings(prism,white)+bodice(opal)+skirt(prism)+
      repeat(9,i=>at(80,42,g('rotate('+(-64+i*16)+')',p('M0 0L-10 45Q0 71 10 45Z',[ruby,coral,honey,green,mint,blue,violet,berry,rose][i],'#975567',1.4)+spark(0,41,6))))+
      trim(cream,99)+both(cloud(36,60,46)+pearl(37,81,5,opal)+spark(43,28,9)+star(21,85,8,gold))+
      belt(gold,33,91)+bow(80,39,60,prism)+gem(80,42,14,opal)+spark(83,36,8),
    raincoat:()=>sleeves(honey)+p('M46 8Q80 19 114 8L143 96Q80 110 17 96Z',honey)+
      p('M47 3Q20 10 31 32L80 23L129 32Q140 10 113 3Q80 21 47 3Z',cream)+buttons(coral,80,4,31)+both(pocket(48,72,coral)),
    cloudSkirt:()=>bodice(blue)+skirt(blue)+trim(cream)+both(cloud(40,75,73)+star(51,55,8))+cloud(80,78,66,white)+belt(mint,35,77)+bow(80,42,36,gold),
    armor:()=>sleeves(navy,silver)+trousers(ink)+p('M38 11L80 25L122 11L129 68L80 92L31 68Z',silver)+
      both(p('M51 6Q11 4 5 42L36 47L56 27Z',navy)+l('M13 38Q17 21 40 15','#ffcb64',4)+gem(31,29,8,ruby)+
      p('M34 48L80 70V83L30 60Z',gold)+l('M33 67L79 90','#4d6287',3.5))+star(80,45,24,gold,6)+gem(80,45,13,ruby)+spark(87,35,7),
    explorer:()=>short(mint,green)+shirt(green)+vest(wood)+
      both(box(20,61,25,28,4,cocoa)+p('M20 61H45V69L32 75L20 69Z',wood)+pearl(32,69,3,gold))+both(pocket(54,68,cream)+box(44,34,19,6,2,cream))+buttons(cream,80,2,51),
    archer:()=>both(p('M58 13Q23 12 7 32L25 35L7 59L42 53Z',green)+l('M16 28L47 24',white,2))+
      shirt(green)+p('M117 34L157 7L131 71L111 84Z',wood)+leaf(129,40,37,26,mint)+p('M107 5L33 77L42 96L122 17Z',cocoa)+belt(wood,61)+box(67,57,26,21,4,gold)+
      box(73,62,14,10,2,cocoa)+leaf(66,45,30,-23,mint)+leaf(72,43,25,-62),
    ninja:()=>p('M87 19Q121 8 152 4L142 21L155 29L111 39Z',ruby)+
      sleeves(ink,berry)+trousers(ink)+both(l('M30 96L63 92M38 88L60 85',rose,3))+shirt(navy,66)+lapel(ink,ink)+belt(berry,55)+
      at(107,62,star(0,0,17,silver,4,edge)+dot(0,0,4,ink),1,20),
    yukata:()=>robe(blue)+lapel(cream,silver)+belt(violet,45,103)+l('M41 54H119','#f5d579',4)+
      flower(40,81,15,violet)+flower(62,94,9,rose)+flower(115,29,12,blue)+bow(101,48,40,violet),
    kimono:()=>both(p('M54 12Q38 3 7 24L3 97L44 91L52 40Z',berry)+p('M9 57Q34 40 42 60L40 83L8 89Z',ruby)+flower(24,67,13,cream)+
      flower(15,43,8,rose)+flower(37,33,9,gold))+shirt(ruby,99)+lapel(rose,cream)+
      l('M80 63L57 103','#ffe4a3',4)+flower(94,85,17,rose)+flower(112,72,11,cream)+flower(66,78,8,opal)+
      box(33,39,94,24,4,ink)+belt(gold,45,100)+bow(80,47,48,coral)+gem(80,49,9,ruby),
    happi:()=>robe(navy)+p('M56 9Q80 31 104 9V101H56Z',cream)+both(p('M44 6H58L70 104H54Z',ink)+
      l('M55 28L60 70',white,3,'3 5')+l('M10 54L35 60','#ffe89c',5))+belt(ruby,71,101)+dot(80,48,12,ruby),
    suitSpace:()=>sleeves(silver,navy)+trousers(silver)+box(31,12,98,67,19,silver)+box(41,6,78,20,10,navy)+
      box(56,31,48,34,6,navy)+l('M62 43H72L80 36L86 48L95 42','#76f3db',2)+
      repeat(3,i=>pearl(67+i*13,57,3,[ruby,gold,mint][i]))+both(l('M45 40V57Q45 72 66 71','#8597b3',4)+star(24,38,7)),
    rocketCoat:()=>both(p('M44 27Q9 42 5 89L23 76L39 78Z',navy)+
      p('M10 78L18 56L23 66Z',gold))+sleeves(coral,navy)+trousers(coral)+shirt(coral,67)+l('M80 16V77',white,5)+
      both(box(43,24,22,29,5,silver)+l('M47 30H61M47 36H61M47 42H61','#45537f',3))+belt(navy,60,103)+star(80,65,11),
    orbitGown:()=>puff(ink,violet)+bodice(ink)+skirt(violet)+pleats('#704384')+
      at(80,71,e(0,0,77,15,'none','#ffe58a',5)+pearl(-44,-12,7,blue)+pearl(47,11,10,rose),1,-13)+
      both(spark(44,82,7)+star(27,58,8,gold))+belt(ink,31,79)+at(80,39,dot(0,0,15,blue,edge,2)+e(0,0,22,5,'none','#ffad55',3),1,13),
    tulipDress:()=>both(leaf(56,36,40,-63,mint))+bodice(cream)+
      p('M38 37Q59 54 12 91Q76 117 148 91Q101 54 122 37Z',ruby)+p('M16 92Q50 99 80 56Q110 99 144 92Q80 122 16 92Z',rose)+
      both(leaf(80,52,44,-67))+p('M80 46Q59 41 64 19L74 25L80 12L87 25L96 19Q101 41 80 46Z',ruby),
    sunflower:()=>short(green,honey)+bodice(cream)+blossomSkirt(gold,honey,9)+
      both(leaf(71,49,42,-94)+flower(32,79,12,honey,10,cocoa))+flower(80,42,24,gold,13,cocoa)+flower(87,79,11,cream,8,honey),
    wisteria:()=>flare(violet,silver)+bodice(mint)+train(violet)+trim(silver,97)+frill(mint)+
      both(leaf(68,39,31,-49)+repeat(3,i=>repeat(3+i,j=>e(28+18*i+3*(j%2),53+j*9,7-j*.65,6,[violet,rose,opal][i],'#7e5497',1.4))))+
      belt(green,31,77)+flower(80,39,14,violet)
  });
})();
