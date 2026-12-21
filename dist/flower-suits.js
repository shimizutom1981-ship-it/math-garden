(()=>{
  'use strict';
  const {gold,silver,cream,rose,ruby,berry,violet,ink,navy,blue,mint,green,wood,cocoa,honey,coral,opal,
    edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,gem,heart,star,spark,moon,
    flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register}=FlowerArt.kit;
  const prism='url(#fl-rainbow)';
  const both=part=>mirror(90,part);
  const point=(f,inside)=>both(p('M31 66L22 12Q59 19 71 48Z',f)+p('M35 50L33 26L55 40Z',inside));
  const round=(f,inside)=>both(dot(39,44,23,f,edge,2.6)+dot(39,44,14,inside,edge,2));
  const horns=both(p('M33 64Q2 29 31 10Q33 40 56 35Z',gold)+l('M19 31L36 24M25 44L41 34',brass,3));
  const snout=(f=cream)=>e(90,48,25,13,f,edge)+p('M82 44Q90 40 98 44Q90 56 82 44Z',cocoa)+
    l('M90 50Q86 56 79 51M90 50Q94 56 101 51',edge,1.6);
  const eyes=(x=58,y=48,r=6)=>both(dot(x,y,r,'#4b3842')+dot(x-1,y-2,r*.37,white));
  const beak=p('M73 48Q90 28 107 48L90 58Z',honey)+l('M78 47H102','#bb6e38',2);
  const bib=(f=cream)=>e(90,172,35,31,f,edge,2)+l('M62 176Q77 215 117 181',brass,2,'3 5');
  const flippers=(f,t)=>both(p('M44 134Q16 125 8 175Q27 172 47 161Z',f)+l('M37 146L24 162',t,4));
  const hood='M90 21C33 21 8 62 14 102Q22 156 90 154Q158 156 166 102C172 62 147 21 90 21Z'+
    'M90 61C127 61 146 74 146 94C146 117 119 133 90 133C61 133 34 117 34 94C34 74 53 61 90 61Z';
  function suit(main,contrast,ears,face,belly,tail=''){
    const jumper=tail+both(p('M52 132Q24 122 14 168L39 178L50 164Z',main)+
      p('M47 182L38 209Q63 223 83 212L92 184Z',main)+l('M44 202L74 206',contrast,5))+
      p('M49 125Q4 208 90 208Q176 208 131 125Z',main)+belly;
    const mask=ears+p(hood,main,edge,3)+at(90,0,bothSeam(contrast))+face+bow(90,141,38,contrast);
    return '<g data-jumper="">'+jumper+'</g><g data-hood="">'+mask+'</g>';
  }
  function bothSeam(f){
    return l('M-60 96C-60 44 60 44 60 96M-57 110Q-41 138 0 138T57 110',f,3.8,'4 5');
  }
  register('suit',180,220,{
    firefly:()=>suit(ink,mint,both(l('M63 33Q55 5 33 14',navy,8)+dot(33,15,10,gold,brass,2)),
      eyes(54,45)+gem(90,42,14,gold)+both(star(28,60,10,mint)),
      bib(honey)+e(90,173,22,24,gold,'#fff5a4',3)+spark(90,171,20)+
      both(l('M48 134Q68 161 46 190',mint,6)),
      both(p('M43 177Q-18 127 28 132Q56 131 71 172Z',opal))),
    honeyBee:()=>suit(honey,cocoa,both(l('M69 31L54 12',edge,6)+heart(54,11,9,berry)),
      eyes(63,46)+both(l('M35 39L58 24M21 58L48 58',cocoa,6))+flower(90,42,12,cream),
      p('M46 151Q90 174 134 151L136 165Q90 189 44 165Z',cocoa)+
      p('M47 180Q90 199 133 180L128 192Q90 211 52 192Z',cocoa)+
      both(at(33,154,e(0,0,14,24,opal),1,-38))),
    peacock:()=>suit(navy,mint,repeat(3,i=>at(90,41,g('rotate('+(32*i-32)+')',
      l('M0-4V-30',gold,4)+e(0,-28,7,10,mint)+gem(0,-29,5,blue)))),
      eyes()+beak+both(leaf(37,54,27,-64,mint)),
      bib(mint)+gem(90,174,20,opal)+both(pearl(50,159,5,gold)),
      both(repeat(3,i=>at(51,180,g('rotate('+(-63+i*23)+')',e(0,-20,15,34,mint)+e(0,-38,10,13,gold)+dot(0,-38,7,ink)))))),
    lion:()=>suit(honey,cream,arc(90,94,71,13,e(0,0,17,19,wood),-112,112)+round(honey,rose),
      eyes(60,44)+snout(cream)+both(l('M49 32L64 37',edge,4))+star(90,29,9,gold),
      bib()+both(l('M64 142L90 175',brass,4))+star(90,178,17,ruby)),
    kitten:()=>suit(honey,cream,point(honey,rose),eyes()+snout()+
      l('M76 25L80 34M90 23V32M104 25L100 34',brass,5)+both(l('M31 55L9 48M30 60L6 62',edge,3)),bib()+paw(90,173,20,coral)),
    rabbit:()=>suit(cream,rose,both(at(48,39,e(0,-6,18,35,cream)+e(0,-8,8,22,rose),1,-19)),
      eyes()+snout(white)+heart(90,46,7,rose),bib(white)+
      at(90,171,p('M-12-11Q0-17 12-11L0 22Z',honey)+leaf(0,-10,14,37)+l('M-9-6H2M-2 5H6',brass,2),1,28)),
    grizzly:()=>suit(wood,cream,both(dot(47,34,26,wood,edge,2.6)+dot(47,34,16,cocoa))+
      p('M75 24L64 16L84 17L92 6L105 24Z',wood),eyes()+snout(cream),bib()+buttons()),
    panda:()=>suit(cream,ink,round(ink,navy),both(at(58,45,e(0,0,16,12,ink),1,-35))+eyes(58,45)+snout(white),
      p('M42 141Q90 163 138 141L145 167Q90 183 35 167Z',ink)+leaf(85,195,32,27)+leaf(87,190,27,-37)),
    frog:()=>suit(green,mint,both(dot(50,36,25,green,edge,2)+dot(50,34,17,cream,edge,1))+eyes(50,36,10),
      l('M71 43Q90 58 109 43',edge,4)+both(e(30,60,12,6,rose,'none')),bib(mint)+e(90,181,22,10,green)+flower(93,168,16,rose)),
    chick:()=>suit(gold,honey,at(90,22,p('M-17 6Q-38-19-15-12Q-3-31 8-12Q32-16 13 6Z',ruby)),
      eyes()+beak+both(e(39,60,10,6,coral,'none')),p('M34 166L59 184L74 162L90 185L112 165L125 182L146 160Q145 211 90 211Q35 211 34 166Z',cream)),
    penguin:()=>suit(navy,cream,'',both(e(62,47,16,14,cream,'none'))+eyes(62,46)+beak,
      bib(white)+bow(90,155,35,ruby),flippers(navy,white)),
    fox:()=>suit(coral,cream,both(p('M31 76L8 6Q49 14 67 53Z',coral)+p('M26 16L9 8L18 33Z',ink)+
      p('M34 59L26 29L53 46Z',cream)),both(p('M33 44L69 51L41 59Z',cream)+l('M47 46L60 53',edge,3)+l('M34 76L16 69M32 83L12 81','#a62438',4))+
      snout()+gem(90,30,12,ruby),p('M46 145L68 165L90 151L112 165L134 145Q131 199 90 204Q49 199 46 145Z',cream)+flower(94,180,16,ruby)),
    lamb:()=>suit(cream,rose,both(at(27,43,e(0,0,24,14,rose),1,45))+arc(90,91,61,9,dot(0,0,17,cream,edge,1.6),-78,78),
      both(l('M47 48Q56 39 65 47',edge,3))+snout(rose)+both(at(23,68,dot(0,0,20,honey,edge,2)+l('M-15 1C-15-18 10-18 10-1Q9 10-1 8Q-10 5-4-3',edge,3))),
      bib(rose)+cloud(90,173,49)),
    bat:()=>suit(ink,violet,point(ink,violet),eyes()+both(p('M67 43L76 43L73 56Z',cream))+moon(90,39,13),bib(violet)+star(90,173,19),flippers(ink,'#b093ff')),
    dragon:()=>suit(mint,gold,horns+both(p('M36 52L6 33L15 62L4 66L22 83Z',green))+arc(90,79,54,3,p('M-11 4L0-19L11 4Z',gold),-24,24),
      eyes()+e(90,47,23,11,green)+both(dot(82,44,3,edge)+p('M36 85L18 73L35 109Z',gold)),bib(gold)+both(l('M62 165Q78 177 90 171M62 178Q77 190 90 184',brass,3))+gem(90,152,13,ruby),flippers(mint,'#f5d385')),
    unicorn:()=>suit(opal,violet,point(cream,rose)+arc(90,89,54,7,dot(0,0,14,opal,brass,1),-66,66),
      eyes()+p('M76 39L90 1L104 39Z',gold)+l('M81 31L99 23M85 19L96 14',brass,2.5)+
      both(flower(34,54,17,rose)+flower(20,75,11,blue)+spark(15,30,11,gold)+pearl(28,97,8))+gem(90,45,14,opal),
      bib()+rainbow(90,183,27,4)+both(cloud(67,181,29)+spark(44,161,9))+heart(90,189,8,ruby),flippers(cream,'#ffd15e')),
    axolotl:()=>suit(rose,mint,both(repeat(3,i=>at(30,76+i*15,p('M0 0Q-32-9-26 6Q-14 12 0 6Z',coral),1,40-i*41))),
      eyes()+l('M76 49Q90 55 104 49',edge,3)+both(pearl(37,64,6,opal))+flower(87,27,14,mint),
      bib(cream)+both(e(77,174,8,12,rose)+pearl(78,174,4))+gem(90,186,10,mint)),
    shark:()=>suit(blue,silver,p('M63 30Q100-4 129 3L115 32Z',navy),
      eyes()+repeat(7,i=>at(90,91,g('rotate('+((i-3)*14)+') translate(0 -35)',p('M-7 0L0 12L7 0Z',cream))))+
      both(l('M23 82L27 94M17 89L21 101','#426298',3)),bib(cream)+shell(90,176,18,coral),flippers(navy,'#acd4ef')),
    alien:()=>suit(violet,blue,both(l('M50 45L35 12',edge,6)+pearl(35,13,10,mint)),
      repeat(3,i=>dot(62+i*28,45,11,cream,edge,2)+dot(60+i*28,44,6,ink)+dot(58+i*28,41,2,white)),
      box(54,157,72,34,14,ink)+repeat(3,i=>pearl(69+i*21,174,7,[rose,gold,mint][i])))
  });
  function buttons(){return repeat(3,i=>pearl(90,156+i*16,5,cocoa))}
})();
