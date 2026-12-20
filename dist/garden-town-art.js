(function(root){
  'use strict';
  const Q=root.GardenScience,T=root.GardenTown;
  const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const group=(x,y,art,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
  const oval=(x,y,w,h,color)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" stroke="none"/>`;
  const roof=(fill='#cb6653')=>`<path fill="${fill}" d="M-39-39-29-57H29L39-39Z"/><path d="M-31-46h62" stroke="#fff" opacity=".35" stroke-width="3"/>`;
  const base=(fill='#ffedb4')=>`<rect x="-33" y="-40" width="66" height="40" rx="2" fill="${fill}"/>`;
  const door=`<path d="M-7 0v-14q0-7 7-7t7 7V0" fill="#8e6043"/><circle cx="3" cy="-9" r="1.1" fill="#fff7ae" stroke="none"/>`;
  const windowpane=`<rect x="-6" y="-7" width="12" height="14" rx="2" fill="#b7e4ee"/><path stroke-width="1.6" d="M0-6V6m-6-6H6"/>`;
  const lowWindows=[-20,20].map(x=>group(x,-14,windowpane)).join('');
  const dial=`<circle r="9" fill="#fff7d8"/><path d="M0-6v6l4 2" fill="none"/>`;
  const home=roofColor=>base()+roof(roofColor)+door+lowWindows;
  const tree=(x,y,k=1,fill='#76b563')=>group(x,y,oval(0,0,20,4,'#85b85d')+
    `<path fill="#a87c45" d="M-3 0v-22h6V0Z"/><path d="M-15-22Q-14-43 0-50Q13-45 15-22C17-3-18-3-15-22Z" fill="${fill}"/>
    <path d="M-8-25Q-6-37-2-39" stroke-width="4" stroke="#c7e38e" fill="none"/>`,k);
  const flower=(x,y,fill)=>group(x,y,'<path d="M0 0v-7m0 6 4-3"/><circle cy="-7" r="4" fill="'+fill+'" stroke="#fff" stroke-width="2"/>');
  const house={
    school:home('#db8650')+group(0,-40,dial)+
      '<path d="M-1-57v-16l20 6-20 4" fill="#ef7761"/>',
    clinic:base('#fff9ed')+roof('#76b5b2')+lowWindows+door+
      '<path d="M-5-54H5v7h7v10H5v7H-5v-7h-7v-10h7Z" fill="#4fa2c1" stroke="#fff"/>',
    fire:base('#ee947a')+roof('#c24736')+
      '<path d="M-24 0v-26h48V0" fill="#765a4a"/><path d="M-20-18h40v14h-40Z" fill="#fb6342"/><path d="M-16-11v-4h32v4" fill="#cff2fa"/><circle cx="-14" cy="-3" r="4"/><circle cx="14" cy="-3" r="4"/><path d="M15-58v-13h12v13" fill="#ffdf6e"/>',
    police:base('#e5f0fa')+roof('#4a7897')+door+lowWindows+
      '<circle cy="-59" r="6" fill="#ec6445"/><path d="M0-45l5 5 8 1-3 9-10 5-10-5-3-9 8-1Z" fill="#ffd468"/>',
    library:base('#f5c780')+roof('#9e83bf')+lowWindows+door+
      '<path d="M0-47q-7-4-16-3v18q8-1 16 4 7-5 16-4v-18q-9-1-16 3v19" fill="#fffaf0"/>',
    water:'<path d="M-20 0l6-42H14L20 0M-15-30l33 23M15-30-18-7" fill="none" stroke="#587479" stroke-width="4"/>'+
      '<rect x="-25" y="-59" width="50" height="30" rx="9" fill="#86cbdf"/><path d="M-29-56 0-69 29-56Z" fill="#608baa"/><path d="M0-52q-15 20 0 20t0-20" fill="#fff"/>',
    farm:base('#d97355')+`<path d="M-40-36-25-59 0-68 25-59 40-36Z" fill="#a04339"/><path d="M-15-1v-30h30v30Z" fill="#984f39"/>
      <path d="M-14-30 14-2M14-30-14-2" stroke="#ffeab7" stroke-width="4"/>`+group(0,-47,windowpane),
    works:`<path d="M14-18v-47h12l4 47" fill="#bb8875"/><path d="M-36 0v-48l24 13v-13l24 13v-13l24 13V0Z" fill="#e8b674"/>
      <path d="M-26-28h11v8h-11ZM-5-28H6v8H-5Zm21 0h11v8H16Z" fill="#d4eff0"/>
      <path d="M-23 0v-10h46V0" fill="#8e7664"/>`,
    fish:`<path d="M-42-20h84L24 0h-51Z" fill="#f08857"/><path d="M-20-20v-22h34v22Z" fill="#fff4dd"/>
      <path d="M-28-41h49M22-21v-41l18 6-18 6" fill="#f5af4e"/>`+group(-3,-31,windowpane,.76),
    station:home('#588ba2')+group(0,-39,dial,1.15),
    museum:`<rect x="-37" y="-5" width="74" height="6" fill="#dfbb8c"/>`+
      rep(4,i=>`<rect x="${-31+18*i}" y="-40" width="9" height="35" fill="#fff4d0"/>`)+
      `<path d="M-38-39 0-61 38-39Z" fill="#976c5f"/><path d="M-14-45 0-53 14-45Z" fill="#fff4d0"/>`
  };
  const parks={
    plant:`<path d="M-28 0v-25L0-43 28-25V0Z" fill="#c5f2ee"/><path d="M-28-25h56M0-43v43m-14 0v-33m28 0v-33"/>`+
      group(-6,-4,'<path d="M0 0q-23-3-19-18Q0-17 0 0t16-22Q20-1 0 0" fill="#80be63"/>'),
    lamp:`<path d="M0 0v-48m-7 48H7" stroke-width="5"/><circle cy="-42" r="22" fill="#fffbc0" opacity=".7" stroke="none"/>
      <path d="M-11-47h22l-4 16H-7Z" fill="#ffdc4a"/><path d="M-14-47 0-60 14-47Z" fill="#5c9183"/>`,
    shadow:`<ellipse rx="27" ry="10" fill="#ebd17f"/><path d="M0 0l-20 2" stroke-width="4"/><path d="M0-25V0l13-2Z" fill="#d49439"/>`+
      [-24,24].map(x=>flower(x,-10,'#ff866c')).join(''),
    magnet:`<path d="M-18 0v-24a18 18 0 1 1 36 0V0" stroke="#dd5f4f" stroke-width="11" fill="none"/><path d="M18 0v-24a18 18 0 0 0-18-18" stroke="#4684b7" stroke-width="11" fill="none"/>`,
    lever:`<path d="M0-18 11 0H-11Z" fill="#e4a34f"/><path d="M-29-26 29-10" stroke="#b16b42" stroke-width="7"/><path d="M-28-26h10M17-12h11" stroke="#e36f53" stroke-width="8"/>`
  };

  const svg=(w,h,label,body)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" stroke="#405442" stroke-width="2.5"
    fill="#405442" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const icon=k=>svg(98,88,T.buildings[k]?.[0]||T.industries[k]?.name||'',oval(49,79,44,6,'#e5e9c8')+group(49,77,house[k]));
  const present=k=>svg(82,76,Q.labs[k].gift,oval(41,61,34,9,'#d5edac')+group(41,60,parks[k]));
  const wagon=group(0,0,`<rect x="-32" y="-23" width="63" height="22" rx="6" fill="#f2a54d"/>
    ${rep(4,i=>`<rect x="${i*14-26}" y="-18" width="10" height="9" rx="2" fill="#eefaff"/>`)}
    <circle cx="-18" r="5"/><circle cx="18" r="5"/>`);
  function scene(s,science){
    const gifts=Q.earned(science),busy=k=>T.finished(s,k);
    const lots=s.lots.map((k,i)=>{
      const x=78+i%3*123,y=192+Math.floor(i/3)*96;
      return group(x,y,`<rect x="-54" y="-70" width="108" height="79" rx="18" fill="${k?'#d2eb8c':'#b1dc82'}" stroke="${k?'none':'#88bb63'}" stroke-dasharray="7 8"/>`+
        (k?oval(0,0,47,7,'#9cbf6b')+house[k]:tree(-13,-8,.82)+tree(12,-7,.56,'#98c75e')+flower(37,-13,'#ffa357')));
    }).join('');
    const field=`<path d="M422 114h138v26H422Z" fill="#bbd365" stroke="none"/>`+
      rep(6,i=>`<path d="M${417+i*24} 138l16-24" stroke="#ffdc7d" stroke-width="9"/>`);
    const train=s.trip.length?group(141,96,wagon,.8)+(s.trip.length>=10?group(195,96,wagon,.8):'')+(s.trip.length>=25?group(249,96,wagon,.8):''):'';
    const land=`<rect width="560" height="378" fill="#bfe7ed" stroke="none"/>
      <circle cx="419" cy="44" r="26" fill="#ffe18a" stroke="#fff2b4" stroke-width="5"/>
      ${[65,122,291].map((x,i)=>oval(x,23+i*9,35,7,'#fbffff')+oval(x-8,16+i*9,15,11,'#fbffff')).join('')}
      <g stroke="none"><path d="M0 72L93 34l39 25 52-37 50 40 24-14 82 23 144-54 76 43v64H0" fill="#8ec8ac"/>
      <path d="M0 57Q65 25 156 69Q250 39 303 77Q436 46 510 65L560 41v75H0Z" fill="#83bc74"/>
      <path d="M0 89Q189 78 361 92L560 80V379H0Z" fill="#b7dd85"/>
      <path d="M404 255Q443 249 560 211V379H404Z" fill="#7acbdb"/></g>
      ${rep(8,i=>`<path d="M${431+i%3*35} ${266+13*i}q8 4 16 0" stroke="#dcf8ed" stroke-width="3"/>`)}
      <path d="M0 105H395V378M0 212H395M0 308H396M396 148H560M396 236H496" stroke="#f9e5ac" stroke-width="18" fill="none"/>
      <path d="M0 212H395V378M396 148H560" stroke="#fffcdd" stroke-width="3" stroke-dasharray="14 12" fill="none"/>
      ${s.map.length||s.trip.length?'<path d="M0 100h377" stroke="#998266" stroke-width="5"/>':''}
      ${rep(9,i=>tree(12+44*i,91,.48+(i%3)*.09))}
      ${s.map.length?group(73,98,house.station,.77):''}${train}
      ${s.past.length?group(325,98,house.museum,.82):''}
      ${lots}
      ${busy('farm')?field+group(479,120,house.farm,.92):tree(452,121,1)+tree(503,106,.7)}
      ${busy('works')?group(477,228,house.works):tree(472,224)+tree(512,218,1.2)}
      ${busy('fish')?group(487,338,house.fish,1.05):''}
      ${Q.ids.map((id,i)=>group(42+i*76,356,gifts.includes(id)?parks[id]:
        flower(-12,0,'#ff977c')+flower(1,-8,'#fff6ac')+flower(12,2,'#fff7fe'))).join('')}`;
    return svg(560,378,`町の 景色　建物 ${T.built(s)}けん、産業 ${T.business(s).length}つ、実験の おくりもの ${gifts.length}つ`,land);
  }
  root.GardenTownArt={scene,icon,present};
})(globalThis);
