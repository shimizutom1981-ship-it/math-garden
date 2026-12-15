/* Small, self-contained illustrations for the garden and its storybook. */
const RainbowArt = (() => {
  'use strict';
  const svg=(body,w=100,h=100)=>`<svg aria-hidden="true" focusable="false" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const at=(x,y,k,art)=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
  const star=(x,y,k,c='#ffcf4b')=>at(x,y,k,`<path fill="${c}" d="M0 -12 Q3 -2 10 0 Q3 2 0 12 Q-3 2 -10 0 Q-3 -2 0 -12Z"/>`);
  const colors=['#f78a76','#ffb348','#ffe47a','#8ed399','#65c9da','#888bd9','#d198d5'];
  const arch=(n=7)=>repeat(n,i=>`<path d="M${6+i*7} 60a${54-i*7} ${54-i*7} 0 0 1 ${108-i*14} 0" fill="none" stroke="${colors[i]}" stroke-width="7.2"/>`);
  const cloud=oval(0,0,38,11,'#fffdf1')+dot(-10,-9,17,'#fffdf1')+dot(11,-5,13,'#fffdf1');
  const branch='<path d="M-10 4L-5 -32 -28 -62 -20 -66 0 -46 19 -77 25 -69 6 -35 11 4Z" fill="#925843"/>';
  const tree=branch+dot(-22,-67,29,'#3f9570')+dot(26,-62,23,'#408c62')+dot(14,-83,35,'#64ad60')+dot(-22,-89,28,'#76b95d')+dot(-6,-108,25,'#97c85d')+
    [[-22,-80],[14,-99],[25,-63],[-3,-52]].map(([x,y])=>dot(x,y,6,'#ec7052')+dot(x-2,y-2,1.8,'#fff2cd')).join('');
  const pine='<path fill="#387e67" d="M-4 0v-10h-17l12-18h-8l11-17h-6L0-66 13-45h-7l11 17h-7l12 18H4V0Z"/><path fill="#5ea677" d="M0-66v56h-21l12-18h-8l11-17h-6Z"/>';
  const cottage='<path fill="#ffe8b0" d="M0 0V-58L46-89 96-58V0Z"/><path fill="#bd6b48" d="M70-69v-31h15v43Z"/><path fill="#cf5a46" d="M-10-54Q25-83 43-103Q77-68 105-57L100-48 46-82 -6-44Z"/><path fill="#f88d52" d="M-10-54Q27-89 43-103Q77-68 105-57L47-89Z"/><path fill="#8f5237" d="M32 0v-24a14 14 0 0 1 28 0V0Z"/>'+dot(53,-13,2.5,'#ffe074')+dot(45,-57,10,'#fffaf0')+dot(45,-57,7,'#68b4c4')+
    [16,78].map(x=>`<rect fill="#66a2a9" stroke="#fff9db" stroke-width="4" x="${x-8}" y="-36" width="16" height="21" rx="6"/>`).join('');
  const bushes=(x,y,c)=>at(x,y,1,dot(0,0,21,c)+dot(22,-5,31,c)+dot(57,4,24,c));
  const rainbow=svg(arch()+at(15,60,.46,cloud)+at(104,59,.42,cloud),120,76);
  function meadow(night,rain,win){
    const sky=night?'#364877':rain?'#9bc7d7':'#a3def0';
    return svg(`<path fill="${sky}" d="M0 0H640V300H0Z"/>`+
      (night?repeat(16,i=>star(i*69%640,i*39%103,.25+i%3/8,'#ffeab0'))+dot(486,48,26,'#fff2b0')+dot(496,39,23,sky):
      dot(496,53,35,'#ffed9c')+dot(496,53,27,'#ffce56'))+
      (win?at(181,10,2.25,arch()):'')+
      at(146,44,1.12,cloud)+at(421,62,1.15,cloud)+at(574,22,.65,cloud)+
      '<path fill="#82c3b4" d="M0 130Q90 40 180 120Q260 60 365 120Q519 22 640 120V200H0Z"/>'+
      '<path fill="#69b396" d="M0 174Q152 72 328 147Q560 60 640 147V200H0Z"/>'+
      repeat(16,i=>at(i*45,163+(i*47)%19,.63+i%4/8,pine))+
      '<path fill="#a4d576" d="M0 143Q140 160 300 141T640 138V300H0Z"/>'+
      '<path fill="#ffe1a6" d="M540 136Q342 151 380 180Q427 214 202 300H434Q540 212 430 177Q386 154 550 140Z"/>'+
      at(498,145,.97,cottage)+bushes(575,151,'#69ad61')+bushes(452,153,'#589e5f')+
      at(33,174,1.55,tree)+at(133,150,.82,tree)+at(632,163,1.12,tree)+
      '<path fill="#c6e486" d="M0 217Q110 184 280 209Q513 171 640 200V300H0Z"/>'+
      repeat(50,i=>at((i*179)%637,163+(i*33)%135,.5+i%3/5,'<path fill="#8aba63" d="M0 0L-4-7 2-3 6-9 5 0Z"/>'))+
      repeat(9,i=>at(11+i*77,274+(i*31)%27,.34,blossom(i%3)))+
      bushes(-4,279,'#6eae61')+bushes(581,297,'#6eae61')+
      (night?'<rect width="640" height="300" fill="#1a355c" opacity=".22"/>':'')+
      (rain?repeat(38,i=>`<path d="M${i*87%640} ${i*29%160}l-4 10" stroke="#e2fcff" stroke-width="3" stroke-linecap="round"/>`):''),640,300);
  }
  function blossom(f) {
    const petals=['#ffc23c','#fa797d','#7e99ee','#fffdf0'];
    const stem='<path d="M50 88Q57 68 50 43" stroke="#368152" fill="none" stroke-width="6"/><path d="M51 79Q23 80 16 56Q48 53 51 79M52 72Q54 50 86 52Q80 73 52 72" fill="#52a657"/>';
    if(f===1)return stem+'<path fill="#df5366" d="M23 17Q35 19 40 27L50 8 62 27 77 17Q80 60 50 59Q20 56 23 17Z"/><path fill="#ff8e8c" d="M23 17Q66 31 50 59Q20 56 23 17Z"/>';
    if(f===3)return stem+'<path fill="none" stroke="#368152" stroke-width="5" d="M50 64Q45 1 24 30M48 40Q55 5 72 22"/>'+[0,1].map(i=>at(i?71:25,i?22:30,1,'<path fill="#fffdf1" stroke="#b7ccb4" stroke-width="2" d="M-17 16Q-10 12 -11 6A11 11 0 0 1 11 6Q11 12 17 16Q8 22 0 17Q-6 22 -17 16Z"/>')).join('');
    const n=f===0?12:f===2?5:7;
    return stem+repeat(n,i=>`<g transform="rotate(${360*i/n} 50 36)">${oval(50,17,f===0?9:14,16,f===4?colors[i]:petals[f])}</g>`)+dot(50,36,15,f===0?'#9a5732':'#ffdb59')+dot(45,31,3,'#ffe395');
  }
  const flower=f=>svg(blossom(f));
  function egg(type,crack=0){
    const shell=['#fff9df','#c5ec9b','#a7e8f6','#d1bbfa','#ffe599'][type];
    const speck=['#f8b76c','#76bc74','#56b5d3','#a38add','#ff937e'][type];
    return svg(oval(50,81,46,14,'#ab6643')+oval(50,78,44,13,'#e7ac55')+
      `<path d="M50 5C18 5 -6 85 50 85S82 5 50 5Z" fill="${shell}" stroke="#8c6544" stroke-width="3"/>`+
      [[36,31,5],[61,24,7],[46,65,8],[69,55,6],[29,53,4]].map(([x,y,r],i)=>dot(x,y,r,type===4?colors[i+1]:speck)).join('')+
      (crack?'<path fill="none" stroke="#815449" stroke-width="4" stroke-linejoin="round" d="M23 43L43 49 52 38 64 45 77 39'+(crack>1?'M43 49L55 57 50 71 61 83':'')+'"/>':'')+
      '<path fill="none" stroke="#ffe19c" stroke-width="6" stroke-linecap="round" d="M10 79Q33 94 73 80M45 85Q73 94 89 77"/>'+star(83,17,.81)+star(15,30,.46,'#fff'),100,102);
  }
  function animal(i,visits=1) {
    const coat=['#fff7e7','#bde582','#89dce8','#b9a1f5','#fff9ec','#ffde66','#e59957','#87cbed','#b797e5','#ffad63'][i];
    const ink='#65443b';
    const other=visits===1?coat:colors[(i+visits)%7];
    const head=oval(50,55,34,28,other);
    const ears=repeat(2,n=>`<g transform="translate(${n?72:28} 31) rotate(${n?13:-13})">${oval(0,-10,10,20,other)+oval(0,-11,5,13,'#ffa7a0')}</g>`);
    const points='<path fill="'+other+'" d="M17 52L16 9Q36 14 43 34H57Q72 12 84 9L83 52Z"/><path fill="#ffb0ae" d="M23 36L22 20 35 33M77 36L78 20 65 33"/>';
    const wings=oval(14,60,12,20,'#fffaf0')+oval(86,60,12,20,'#fffaf0');
    const top=[
      ears,
      wings+'<path fill="#4f9a57" d="M50 36Q28 33 28 8Q50 10 50 31Q54 9 74 7Q74 29 50 36Z"/>',
      '<path fill="#ffc458" d="M19 48Q4 35 11 16L31 34M81 48Q96 35 89 16L69 34M41 34L50 8 60 34"/>'+wings,
      points,
      points+at(27,6,.4,arch())+'<path d="M41 34L50 2 60 34" fill="#fac44b"/>',
      '<path d="M50 36Q27 7 49 14L52 24Q66 3 69 19L53 35Z" fill="#f3a140"/>',
      dot(77,51,22,'#b16e3b')+dot(26,34,14,other)+dot(74,34,14,other),
      '<path fill="'+other+'" d="M69 66Q83 58 83 35L72 20Q88 16 89 31Q92 18 99 18Q101 32 93 38Q96 74 72 77Z"/>'+dot(41,13,5,'#60c4e5')+dot(54,19,4,'#60c4e5'),
      points,points+star(49,16,1)
    ][i];
    const owl=dot(36,52,14,'#fff9ef')+dot(64,52,14,'#fff9ef');
    const smile='<path d="M44 61Q50 68 56 61" fill="none" stroke="#774940" stroke-width="3" stroke-linecap="round"/>';
    return svg(oval(50,89,36,6,'#34593425')+top+oval(39,81,11,7,other)+oval(61,81,11,7,other)+head+
      (i===8?owl:i===9?'<path fill="#fff7dc" d="M17 53Q34 41 50 63Q68 41 83 53Q76 81 50 81T17 53Z"/>':'')+
      [36,64].map(x=>dot(x,52,4.5,ink)+dot(x-1,50,1.4,'white')).join('')+
      oval(27,61,6,3.5,'#fc9e9a')+oval(73,61,6,3.5,'#fc9e9a')+
      ([5,8].includes(i)?'<path fill="#e88232" d="M42 60L50 56 58 60 50 67Z"/>':smile)+
      ([3,4].includes(i)?star(64,36,.55):'')+(visits>1?star(10,19,.68)+star(90,75,.48):''));
  }
  function chapter(i,n) {
    let scene='';
    if(i===0)scene=at(29,81,.57,tree)+at(181,78,.49,tree)+repeat(3,j=>j<n?'':at(35+j*49,77,.49,bushes(14,0,'#64aa5d')))+repeat(n,j=>at(22+j*49,28,.61,animal(0)));
    if(i===1)scene='<path d="M58 100L91 54H112L152 100" fill="#55bbd8"/><path d="M32 69Q100 34 168 69M32 79V42M168 79V42" fill="none" stroke="#845135" stroke-width="5"/>'+
      repeat(6,j=>`<rect x="${36+j*22}" y="${61-Math.sin(j*.62)*15}" width="21" height="18" rx="4" fill="${j<n*3?'#eeab5b':'#fff6db'}" stroke="#8a603c" stroke-width="2" ${j<n*3?'':'stroke-dasharray="3"'}/>`);
    if(i===2)scene=repeat(3,j=>at(25+j*50,j===1?14:28,1,'<path fill="#ffe8bb" d="M0 54V12H49V54Z"/><path fill="#bb5460" d="M-4 13L25-11 54 13Z"/>'+dot(24,24,6,'#64899f')))+
      repeat(5,j=>at(19+j*33,58,1,`<rect width="29" height="30" rx="7" fill="${j<n?'#fff5c2':'#896490'}"/><text x="14.5" y="22" fill="${j<n?'#744435':'white'}" text-anchor="middle" font-size="19" font-weight="bold">${j<n?'りゅうのこ'[j]:'？'}</text>`));
    if(i===3)scene='<path fill="#856891" d="M11 88Q35 -19 100 4Q171 1 189 88Z"/><path fill="#4e466e" d="M40 88Q64 -7 133 36L164 88Z"/>'+at(63,11,.83,animal(2))+repeat(3,j=>`<text x="${36+j*54}" y="${41-j*7}" fill="${j<n?'#ffe781':'#b49abc'}" font-size="26">♪</text>`);
    if(i===4)scene=at(39,11,1,arch(n===2?7:n*3))+at(45,68,.7,cloud)+at(150,68,.72,cloud)+at(88,58,.38,blossom(4));
    return svg('<rect width="200" height="100" rx="17" fill="#b4e3ef"/>'+at(36,22,.47,cloud)+dot(150,22,14,'#ffce57')+'<path d="M0 62Q63 40 120 58T200 54V83Q200 100 183 100H17Q0 100 0 83Z" fill="#a7d873"/>'+scene,200,100);
  }
  const book=svg('<path d="M5 17H96V87H5Z" fill="#49a394"/><path d="M50 87Q28 74 10 80V12Q32 8 50 19Q73 9 90 12V80Q67 74 50 87Z" fill="#fff9df" stroke="#357f6e" stroke-width="3"/><path d="M50 22V82" stroke="#e6d2a7" stroke-width="3"/>'+at(11,27,.38,animal(0))+at(53,26,.36,blossom(1)));
  const teacher=svg('<rect fill="#9f633f" x="42" y="70" width="14" height="26" rx="4"/><rect fill="#388776" stroke="#d99655" stroke-width="6" x="5" y="12" width="90" height="66" rx="7"/><text x="50" y="55" fill="white" text-anchor="middle" font-size="30" font-weight="bold">1+2</text><path stroke="#ffe692" stroke-linecap="round" stroke-width="7" d="M74 65L93 91"/>');
  const shop=svg(at(3,91,.98,cottage)+'<path stroke="#fff4d2" stroke-width="9" d="M20 35L27 24M40 35L42 24M60 35L58 24M80 35L73 24"/>');
  const letter=svg('<rect x="6" y="22" width="88" height="60" rx="8" fill="#fff8da" stroke="#cd9153" stroke-width="4"/><path fill="#ffde96" stroke="#cd9153" stroke-width="3" d="M7 26L50 59 93 26Z"/><path fill="#f47967" d="M50 48C32 30 22 55 50 70C79 55 68 30 50 48Z"/>'+star(87,15,1));
  const seed=svg(oval(50,78,44,14,'#bd824d')+'<path d="M49 76Q51 41 36 34" fill="none" stroke="#41834e" stroke-width="6"/><path d="M46 50Q11 56 9 20Q46 18 46 50M48 56Q42 19 91 14Q94 51 48 56Z" fill="#6db259"/>');
  const water=svg('<path fill="#62bedc" d="M50 5Q19 43 19 61A31 31 0 0 0 81 61Q81 43 50 5Z"/>'+oval(39,53,7,11,'#c5f8ff'));
  const sun=svg(repeat(8,i=>`<path transform="rotate(${i*45} 50 50)" stroke="#f6b335" stroke-width="7" stroke-linecap="round" d="M50 6V14"/>`)+dot(50,50,26,'#ffcd56')+dot(41,41,6,'#fff7ac'));
  return {meadow,flower,animal,egg,chapter,rainbow,book,teacher,shop,letter,seed,water,sun};
})();
