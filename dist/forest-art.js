/* Original garden illustrations. All atlas coordinates are in source pixels.
 * Keep the renderers pure: the same parts can be used in a live scene, a
 * wardrobe thumbnail or a memory belonging to an older version of a profile. */
const ForestArt = (() => {
  'use strict';

  // The order is shared by the two rows of the pet mantle sheet.
  const pairs = [
    ['blossom','さくらの プリンセス',1],
    ['stargazer','ほしよみの まほうつかい',2],
    ['ranger','もりの ぼうけんか',0],
    ['fairy','はなの ようせい',3],
    ['kitten','ねこみみ パーカー',4],
    ['ballet','バレリーナ',5],
    ['ocean','うみの おうこく',6],
    ['ice','ゆきの けっしょうドレス',7],
    ['rocket','うちゅう たんけんたい',8],
    ['prism','にじの おうこく',9]
  ];
  const forms = [
    [1,'ふたばの あかちゃん'],[5,'わかばの しっぽ'],[10,'はなかんむり'],
    [20,'もりの ようせい'],[40,'そらとぶ つばさ'],[60,'きせつの せいれい'],
    [80,'ひかりの まもりて'],[100,'でんせつの にじの せいれい']
  ];
  const footwear = {
    shoes:[['auto','ふくに あわせる'],['boots','あみあげ ブーツ'],['lace','さくらの くつ'],['stars','ほしの ブーツ'],['sport','スニーカー'],['snow','ゆきの ブーツ'],['gold','おうさまの くつ']],
    socks:[['auto','ふくに あわせる'],['ivory','しろい レース'],['berry','いちごミルク'],['mint','ミント'],['night','よぞら'],['cocoa','チョコレート']]
  };
  const groups = {pair:'おそろい',form:'にわっち',shoes:'くつ',socks:'くつした'};
  // Date.getMonth() starts at zero. Spring begins in March (month 2).
  const season = month => Math.floor(((month+10)%12)/3);
  const seasonName = ['さくら','ひまわり','もみじ','ゆき'];
  function formFor(a,level) {
    const unlocked = forms.filter(([min])=>min<=level);
    return unlocked.find(([min])=>a.form===String(min)) || unlocked[unlocked.length-1] || forms[0];
  }
  function unlock(before,after){
    const form=forms.find(([at])=>before<at&&at<=after);
    return form?'✨ '+form[1]+'を えらべるよ！':'';
  }
  function options(key) {
    if(key==='pair')return [['none','いつもの ふく'],...pairs.map(([id,label])=>[id,label])];
    if(key==='form')return [['auto','おまかせ'],...forms.map(([at,label])=>[String(at),label,at])];
    return footwear[key];
  }
  function choice(a,key,level=1) {
    const rows=options(key);
    return (rows.find(([id,,at=1])=>id===a[key]&&at<=level)||rows[0])[0];
  }
  const sheets = {'picnic-2':[1263,1246],headpieces:[1983,793],greeting:[1448,1086],nap:[1448,1086],picnic:[1448,1086],heads:[1774,887],mantles:[1983,793]};
  // A nested SVG crops a single atlas cell. No per-frame canvas work or
  // per-instance fragment IDs, even when a dozen memories share one page.
  function tile(name,box,x,y,w,h,attrs='') {
    const [width,height]=sheets[name]||(name.startsWith('outfits-')?[1536,1024]:[1254,1254]);
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box.join(' ')}" preserveAspectRatio="none" overflow="hidden" ${attrs}><image href="./art/${name}.webp" width="${width}" height="${height}"/></svg>`;
  }
  const icon=(frame,art)=>`<svg class="avatar-option-icon" viewBox="${frame}" aria-hidden="true" focusable="false">${art}</svg>`;
  const filterStyle=effect=>effect?`style="filter:${effect}"`:'';
  const clip=(shape,content)=>`<g style="clip-path:path('${shape}') view-box">${content}</g>`;
  // The face is kept separate from the hair tint. The alignment marks are
  // chin, far eye, near eye, mouth and the skin boundary along the bangs.
  const heads = {
    bob:  [[0,0,490,390],321,348,292,245,374,258,326,307,'M198 251Q215 224 239 246L261 198 283 194 311 198 329 165 326 220 359 193 375 171 399 211 400 263 380 316 319 353 245 305 203 288Z'],
    short:[[500,0,382,386],736,349,705,245,789,256,742,307,'M607 250Q621 228 642 247L665 196 695 195 733 163 719 207 752 191 744 217 772 201 790 165 823 213 807 277 797 312 735 353 655 304 614 286Z'],
    long: [[883,0,420,445],1150,332,1114,229,1198,239,1153,291,'M1020 242Q1035 203 1049 240L1077 195 1109 177 1108 191 1155 194 1180 164 1176 184 1204 175 1225 213 1212 293 1149 334 1072 294 1027 277Z'],
    twin: [[1304,0,470,404],1587,349,1556,245,1638,255,1592,309,'M1462 253Q1476 224 1499 247L1521 195 1548 193 1589 166 1580 213 1610 191 1626 168 1659 207 1655 264 1641 310 1588 354 1513 314 1472 286Z'],
    pony: [[0,407,495,480],331,780,300,672,383,686,336,737,'M202 678Q217 651 244 678L268 630 303 620 335 590 328 650 365 625 380 592 410 643 404 687 392 742 332 783 256 744 206 719Z'],
    bun:  [[503,399,368,428],730,790,698,684,784,697,736,749,'M598 685Q612 665 635 688L660 636 691 633 727 600 721 654 758 632 781 606 811 653 803 704 789 748 730 794 652 756 603 719Z'],
    wave: [[876,451,493,436],1167,751,1132,648,1216,661,1171,710,'M1038 663Q1048 632 1078 660L1091 611 1116 590 1158 572 1150 622 1187 597 1201 567 1243 620 1234 673 1223 713 1168 755 1091 718 1044 691Z'],
    crop: [[1380,438,394,412],1606,784,1574,675,1659,689,1610,740,'M1475 684Q1489 660 1514 685L1538 637 1570 622 1610 593 1597 633 1630 615 1616 642 1658 601 1688 656 1673 710 1663 753 1606 787 1528 740 1484 717Z']
  };
  const hairTint = {
    brown:'',black:'saturate(.26) brightness(.54)',gold:'hue-rotate(24deg) saturate(1.4) brightness(1.39)',
    pink:'hue-rotate(-44deg) brightness(1.26)',blue:'hue-rotate(189deg) saturate(.9)',
    purple:'hue-rotate(249deg) saturate(.8) brightness(1.13)',silver:'saturate(.07) brightness(1.62) contrast(.74)',
    red:'hue-rotate(-14deg) saturate(1.5)'
  };
  const skinTint = {light:'',warm:'brightness(.85) saturate(1.08)',deep:'brightness(.60) saturate(1.24)'};
  function headpiece(a,thumbnail=false) {
    const i=pairs.findIndex(([id])=>id===a.pair);
    if(i<0||(!thumbnail&&(a.noPairHat===true||!['none','railbag'].includes(a.accessory))))return '';
    const edges=i<5?[0,405,819,1156,1582,1983]:[0,400,791,1175,1560,1983];
    const col=i%5;
    const box=[edges[col],i<5?0:396,edges[col+1]-edges[col],396];
    if(thumbnail)return icon('0 0 120 100',tile('headpieces',box,0,-10,120,120));
    const [x,y,w,h]=[
      [-76,-23,170,157],[-131,-52,264,184],[-98,13,83,78],[-98,-22,194,161],
      [-91,-33,197,157],[-98,12,95,98],[-83,-19,179,166],[-84,-19,184,165],
      [-86,0,185,145],[-81,-41,186,174]
    ][i];
    const dy=i===1?0:{long:-12,twin:-8,bun:-5,wave:-9,short:-11}[a.hair]||0;
    return tile('headpieces',box,x,y+dy,w,h,'class="fg-tiara"');
  }
  function face(a,back=false) {
    const [box,cx,cy,x1,y1,x2,y2,mx,my,skin]=heads[a.hair];
    const [x,y,w,h]=box;
    const hair=tile('heads',box,x,y,w,h,filterStyle(hairTint[a.color]));
    const base=tile('heads',box,x,y,w,h,filterStyle(skinTint[a.skin]));
    const long=['long','wave'].includes(a.hair);
    // Keep the long back hair behind the shoulders and the face in front.
    const front=long?`M${x} ${y}h${w}V${cy-39}H${cx+63}L${cx} ${cy+5}l-80 -43H${x}Z`:'';
    const art=hairTint[a.color]||skinTint[a.skin]?hair+clip(skin,base):hair;
    const mount=`translate(19 222) scale(.655) translate(${-cx} ${-cy})`;
    if(back)return long?`<g class="fg-locks"><g transform="${mount}">${hair}</g></g>`:'';
    const color={light:'#ffdbc1',warm:'#dfae91',deep:'#9e735c'}[a.skin];
    function eye(x,y,k,closed) {
      const spark=a.face==='spark'?`<path d="M0 -18Q2 -3 14 0Q2 2 0 17Q-2 2 -14 0Q-2 -3 0 -18" fill="#fffde1"/>`:'';
      const line=a.face==='sleepy'?'M-27 -2Q0 20 25 -1':'M-26 7Q-7 -16 22 3';
      return `<g transform="translate(${x} ${y}) rotate(9) scale(${k} 1)">${spark}
        <g class="${closed?'fg-closed':'fg-blink'}"><ellipse cx="-1" cy="-3" rx="32" ry="27" fill="${color}"/>
        <path d="${line}" fill="none" stroke="#542d29" stroke-linecap="round" stroke-width="6"/></g></g>`;
    }
    const mouth=['sleepy','surprise'].includes(a.face)?
      `<g transform="translate(${mx} ${my}) rotate(8)"><ellipse rx="26" ry="18" fill="${color}"/>`+
      (a.face==='surprise'?'<ellipse rx="11" ry="14" fill="#a54a3c"/>':'<path d="M-13 -3Q0 11 13 -3" fill="none" stroke="#793e31" stroke-width="4" stroke-linecap="round"/>')+'</g>':'';
    const shut=a.face==='sleepy'||a.face==='happy';
    const accessory=a.accessory==='railbag'?'':avatarAccessoryArt(a.accessory,AVATAR_HAIR_COLORS[a.color]);
    return `<g class="fg-head"><g transform="${mount}">${front?clip(front,art):art}
      ${eye(x1,y1,1,shut)}${eye(x2,y2,.77,shut||a.face==='wink')}${mouth}</g>
      ${headpiece(a)}<g transform="translate(-167 3) scale(1.91)">${accessory}</g></g>`;
  }

  // Neck centre, knee centres, last exposed row above the shoe, and edge
  // of the collar. Each column is an independent pose with its own anchors.
  const bodies = [
    [294,225,355,774,227],[776,706,824,888,238],[1282,1230,1338,843,233],
    [295,220,339,898,238],[777,701,820,881,227],[1271,1193,1314,847,238],
    [295,222,344,904,242],[781,705,828,782,232],[1276,1199,1330,797,228],
    [293,233,346,813,237],[775,713,825,829,232],[1252,1194,1306,905,237],
    [272,207,322,895,237],[752,685,805,920,241],[1260,1199,1307,885,237],
    [292,218,345,795,232],[776,701,826,839,232],[1258,1181,1304,902,237],
    [294,222,344,896,239],[773,702,824,872,242],[1256,1184,1306,839,231]
  ];
  const bootIndex={boots:0,lace:1,stars:2,sport:12,snow:7,gold:9};
  const stockings={ivory:'#fff4e2',berry:'#ffb3c4',mint:'#7eddc2',night:'#46407c',cocoa:'#633e35'};
  // The 38 earned outfits retain their ids and level gates. Related cuts
  // share a paper pattern, with their own dye and embroidered insignia.
  const wardrobe={
    everyday:[0],driver:[10,-23],conductor:[10],flower:[3,-54],star:[2,18],royal:[1,-69],rainbow:[9,32],
    sport:[12],marine:[11],berry:[18,-22],forest:[20],magic:[2,56],space:[8],angel:[17],
    sprout:[0,25],sunny:[12,24],cloud:[15,168],heart:[5,-28],railholiday:[10,-43],runner:[12,187],
    sailor:[11,33],flowerdress:[1,12],catshirt:[4],ocean:[11,-55],baker:[13],berrydress:[18],
    raincoat:[15],explorer:[20,63],sunflower:[19],prince:[16],mermaid:[6],wizardrobe:[2],
    festival:[14],moonpilot:[8,184],snowdress:[7],jeweldress:[5],auroradress:[9,-116],gardenroyal:[9]
  };
  function dressFor(a){
    const pair=pairs.find(([id])=>id===a.pair);
    return pair?[pair[2]]:wardrobe[a.outfit];
  }
  function cloth(i,top,bottom,effect='',side=-1) {
    const [nx,l,r]=bodies[i], col=i%3;
    const edges=i<3?[0,543,1014,1536]:[0,521,1016,1536];
    const mid=Math.floor((l+r)/2);
    const x=side===1?mid:edges[col],w=(side===0?mid:edges[col+1])-x;
    return tile('outfits-'+(1+Math.floor(i/3)),[x,top,w,bottom-top],x-nx,top,w,bottom-top,filterStyle(effect));
  }
  function legs(a,i,dye){
    const [nx,l,r]=bodies[i];
    const style=choice(a,'shoes'), sock=choice(a,'socks');
    const shoe=bootIndex[style]??i, [ox,sl,sr,hem]=bodies[shoe];
    const bare=[1,3,4,9,10,11,12,13,14,15,16,18,19,20].includes(shoe);
    const tint=style==='auto'?dye:'';
    return [l,r].map((knee,side)=>{
      const delta=knee-nx-((side?sr:sl)-ox);
      const leg=cloth(shoe,sock==='auto'?712:hem,1015,tint,side);
      let sockArt='';
      const k=(side?sr:sl)-ox;
      if(bare&&(skinTint[a.skin]||tint)){
        const end=[0,740,0,899,733,0,0,0,0,749,745,743,779,837,885,795,722,0,743,872,810][shoe];
        sockArt=cloth(shoe,shoe===13?742:712,end,skinTint[a.skin],side);
      }
      if(sock!=='auto'){
        const tone=stockings[sock];
        const offsets=[[-24,2],[-45,-5],[-40,-3],[-43,-5],[-42,-7],[-34,-1],[-40,1],[-25,0],[-18,-4],[-19,-1],[-21,-1],[-35,-4],[-30,7],[-31,-4],[-33,2],[-25,0],[-40,-3],[-44,0],[-36,-4],[-37,-2],[-32,-4]];
        const d=hem-714, edge=offsets[shoe][side]/d, stripe=sock==='night'?'#ffda83':'#fff9e7';
        // The cuff follows the angle of the calf, independent of the boot.
        sockArt=`<g transform="translate(${k} 714)">
          <path d="M-28 -4Q0 1 28 -4Q${d*edge*.48+25} ${d*.45} ${d*edge+20} ${d+4}q-20 5 -40 0Q${d*edge*.51-27} ${d*.5} -28 -4Z" fill="${tone}" stroke="#956e61" stroke-width="2"/>
          <path d="M-20 9L${d*edge-15} ${d}" stroke="#532b3f" opacity=".13" stroke-width="9"/>
          <path d="M10 18L${d*edge+7} ${d-6}" stroke="#fff" opacity=".24" stroke-linecap="round" stroke-width="7"/>
          <path d="M-28 3Q0 12 28 3M-27 15Q0 24 27 15" fill="none" stroke="${stripe}" stroke-width="6"/>
          ${sock==='night'?avatarStar(-5,38,10,stripe):avatarFlower(-5,35,9,stripe,'#f0bf74')}</g>`;
      }
      return `<g class="fg-leg fg-leg-${side}" style="transform-origin:${knee-nx}px 716px"><g transform="translate(${delta} 0)">${sock==='auto'?leg+sockArt:sockArt+leg}</g></g>`;
    }).join('');
  }
  function body(a,i,dye) {
    const top=bodies[i][4],end=i===13?746:717;
    // Remove the original head. Preserve the pointed wings above the fairy's
    // shoulders on either side and the visible neck below the jaw.
    const cut=`M-340 ${i===3?193:top}H-110L-76 ${top}H-18V197L17 216V${top}H46L67 ${Math.max(top,241)}H117L135 ${i===3?196:top}H320V${end}H-340Z`;
    let garment=cloth(i,193,end,dye);
    if(dye||skinTint[a.skin]){
      const neck='M-17 198L18 209V238L37 252L12 263L-41 239Z';
      const arms=[
        'M-118 478l31 16 -28 98h-67ZM161 344l-4 92h111V323Z',
        'M-92 367l-33 67 -120 120 49 33 98 -117 47 -85ZM84 376l25 65 104 145 22 -60 -104 -165Z',
        'M-127 457l-113 139h60l89 -112ZM127 456l98 124h-48l-87 -100Z',
        'M-106 340L-202 562l41 10 96 -200ZM78 365l112 210 35 -21 -106 -216Z',
        'M-165 490l-53 81 29 4 57 -69ZM158 488l44 74 -27 11 -52 -68Z',
        'M-91 297l-103 261 46 20 99 -253ZM88 301l121 255 -28 9 -123 -240Z',
        'M-119 362l-90 200 42 13 96 -193ZM96 373l92 203 37 -14 -96 -208Z',
        'M-92 366l-129 202 40 14 116 -190ZM88 382l98 191 41 -10 -105 -201Z',
        'M-151 478l-49 83 32 8 49 -78ZM159 473l40 91 -29 4 -46 -76Z',
        'M-101 372l-95 195 26 14 103 -183ZM91 379l91 192 27 -10 -89 -211Z',
        'M-136 476l-53 89 26 7 66 -80ZM137 480l58 84 -30 12 -61 -82Z',
        'M-137 481l-63 84 41 8 52 -79ZM141 482l66 75 -36 15 -60 -79Z',
        'M-104 375L-178 582 -139 586 -66 398ZM90 389L145 584 187 576 108 376Z',
        'M-104 374L-176 574 -137 581 -66 389ZM95 386L148 582 187 577 108 366Z',
        'M-141 466L-181 562 -135 583 -108 490ZM127 493L151 586 189 567 144 475Z',
        'M-149 483L-192 555 -145 583 -108 506ZM125 477L162 578 196 550 147 462Z',
        'M-146 481L-190 555 -144 582 -115 499ZM121 495L160 573 200 552 150 483Z',
        'M-75 321L-200 556 -166 583 -45 329ZM59 334L161 578 208 555 83 328Z',
        'M-108 350L-208 547 -181 568 -63 364ZM81 364L176 570 213 545 111 352Z',
        'M-108 350L-208 547 -181 568 -63 364ZM81 364L176 570 213 545 111 352Z',
        'M-113 381L-209 552 -181 579 -74 401ZM94 394L169 574 219 542 124 378Z'
      ][i];
      const kneeTop=[0,682,0,650,595,0,0,0,0,684,575,650,570,0,699,601,600,0,649,636,607][i];
      const thigh=kneeTop?`M-155 ${kneeTop}H130V718H-155Z`:'';
      const chest=[1,3,5,6,17,19].includes(i)?'M-47 240L44 253L24 281L-22 280Z':'';
      garment+=clip(neck+arms+thigh+chest,cloth(i,193,end,skinTint[a.skin]));
    }
    const old=!pairs.some(([id])=>id===a.pair);
    let detail='';
    if(old&&a.outfit==='driver'){
      detail='<path d="M37 341h54v27l-27 16-27-16z" fill="#284b77" stroke="#f1ce7e" stroke-width="4"/>'+avatarStar(64,358,13,'#f8d587');
    }
    const extra=old&&i<12&&AVATAR_EXTRA_OUTFITS.find(o=>o.id===a.outfit);
    if(extra){
      detail=`<g transform="translate(54 400)"><circle r="24" fill="${extra.color}" stroke="#ffda85" stroke-width="4"/><text text-anchor="middle" y="11" font-size="32" fill="#fff6c8">${extra.motif}</text></g>`;
    }
    if(a.accessory==='railbag')detail+=`<g transform="translate(-327 -139) scale(3.55)">${avatarAccessoryArt('railbag')}</g>`;
    return `<g class="fg-clothes">${clip(cut,garment)}${detail}</g>`;
  }
  function human(a,frame='-315 -48 610 1070',small=false,stage=null) {
    const [i,hue]=dressFor(a);
    const dye=hue?`hue-rotate(${hue}deg)`:'';
    // Keep the feet on the ground and both layers of hair at the collar.
    // Old album pictures and wardrobe icons retain their original proportions.
    const growing=!small&&Number.isInteger(stage)&&stage>=0&&stage<=9;
    const scale=growing?0.73+0.03*stage:1;
    const collar=985-(985-222)*scale;
    const headScale=0.91+0.01*stage;
    const head=part=>!growing||!part?part:
      `<g transform="translate(0 ${collar}) scale(${headScale}) translate(0 -222)">${part}</g>`;
    const clothes=legs(a,i,dye)+body(a,i,dye);
    const dressed=growing?`<g transform="translate(0 985) scale(${scale}) translate(0 -985)">${clothes}</g>`:clothes;
    const content=head(face(a,true))+dressed+head(face(a));
    if(small)return icon(frame,content);
    return `<svg class="avatar-art" viewBox="${frame}" data-cut="${i}"${growing?' data-avatar-stage="'+stage+'"':''} role="img" aria-label="じぶんの アバター">
      <ellipse cx="-17" cy="985" rx="198" ry="24" fill="#42391b" opacity=".18"/>
      <g class="fg-person">${content}</g></svg>`;
  }

  // Local anchors for the two eyes, crown, collar, garment width and paws.
  // Coordinates are relative to the 627 px cell, even for the small baby.
  const pets={
    baby:  ['sprouts',0,216,272,309,297,273,212,251,370,334],
    main:  ['companions',0,177,215,275,235,238,163,206,313,370],
    bloom: ['sprouts',1,165,229,255,255,208,174,190,324,379],
    forest:['spirits',0,177,200,264,221,219,143,210,295,425],
    sky:   ['spirits',1,174,200,264,221,219,143,208,298,391],
    sun:   ['spirits',2,177,188,264,211,212,129,207,287,427],
    legend:['spirits',3,182,196,267,218,221,143,211,298,417],
    spring:['seasons',0,174,214,263,238,221,157,210,309,401],
    summer:['seasons',1,162,214,251,238,204,157,200,309,389],
    fall:  ['seasons',2,171,209,263,234,217,153,212,318,407],
    winter:['seasons',3,159,209,249,234,202,153,197,318,379],
    momo:  ['companions',1,217,226,303,251,270,165,239,324,336],
    sora:  ['companions',2,169,146,272,173,218,83,203,263,361],
    hoshi: ['companions',3,163,185,270,211,214,120,193,277,376],
  };
  function petKey(id,level,a,date){
    if(id!=='main')return id;
    const at=formFor(a,level)[0];
    if(at===60)return ['spring','summer','fall','winter'][season(date.getMonth())];
    return {1:'baby',5:'main',10:'bloom',20:'forest',40:'sky',80:'sun',100:'legend'}[at];
  }
  function mantle(n,cx,y,size) {
    const box=[n%5*396.6,n<5?0:396.5,396.6,396.5];
    return tile('mantles',box,cx-size/2,y-size*.16,size,size*.88,'class="fg-mantle"');
  }
  function petDrawing(key,a={}){
    const [atlas,cell,x1,y1,x2,y2,,,cx,cy,size]=pets[key];
    const fur=tile(atlas,[cell%2*627,cell<2?0:627,627,627],0,0,627,627);
    const pair=pairs.findIndex(([id])=>id===a.pair);
    let cape='';
    if(pair!==-1){
      cape=mantle(pair,cx,cy,size);
      // Round paws and the baby's acorn sit in front of the cape.
      const paws={
        baby:'M173 425Q176 391 223 396L236 372Q273 357 293 393L284 406Q354 399 339 452L315 460 269 446Q248 467 226 439L191 455Q163 456 173 425Z',
        main:'M114 356Q127 310 177 333Q207 372 150 397Q104 402 114 356ZM219 357Q236 317 299 353Q346 414 287 413Q226 413 219 357Z',
        bloom:'M94 361Q109 327 150 335Q194 376 129 396Q74 407 94 361ZM207 368Q227 334 272 353Q334 391 278 423Q223 412 207 368Z',
      }[key];
      if(paws)cape+=clip(paws,fur);
    }
    function blink(x,y,k){
      return `<g transform="translate(${x} ${y}) rotate(19) scale(${k} 1)"><ellipse cy="-2" rx="37" ry="33" fill="#ffead4"/>
        <path d="M-30 8Q4 26 31 -5" stroke="#6e3b2c" fill="none" stroke-linecap="round" stroke-width="7"/></g>`;
    }
    const eyeColor={momo:'#ffe2d6',sora:'#bfdff8',hoshi:'#fff2ed'}[key]||'#ffead4';
    const eyelids=(blink(x1,y1,.8)+blink(x2,y2,1)).replaceAll('#ffead4',eyeColor);
    return `${fur}${cape}<g class="fg-blink fg-pet-blink">${eyelids}</g>`;
  }
  const poseCell={baby:0,main:1,bloom:2,forest:3,sky:4,sun:5,legend:6,spring:8,summer:9,fall:10,winter:11};

  function poseDrawing(key,a,pose){
    const i=poseCell[key],col=i%4,row=Math.floor(i/4);
    const y=pose==='nap'?[0,362,703,1086]:[0,362,724,1086];
    const box=[col*362,y[row],362,y[row+1]-y[row]];
    const fur=tile(pose==='nap'?'nap':'greeting',box,0,0,627,627);
    if(pose==='nap')return fur;
    const n=pairs.findIndex(([id])=>id===a.pair);
    if(n<0)return fur;
    const baby=i===0;
    const cape=mantle(n,baby?269:221,baby?362:326,baby?314:370);
    const raised=baby?'M92 302L161 249 245 353 189 433 106 343Z':'M52 297L121 222 194 328 131 396Z';
    return fur+cape+clip(raised,fur);
  }
  function step(a,baby){
    const [hx,hy]=hand(a);
    const x=315+hx+(baby?129:148), feet=48+hy+(baby?275:302);
    // The stump supports the pet at the correct height for this sleeve.
    const height=(1042-feet)*1.41, width=height>340?557:444;
    return `<svg class="fg-stump" viewBox="0 0 1210 1080" aria-hidden="true">
      <ellipse cx="${x}" cy="1025" rx="${width*.45}" ry="27" fill="#594126" opacity=".22"/>
      ${tile('greeting',[1099,523,339,170],x-width/2,feet-height*.21,width,height)}
    </svg>`;
  }
  function pet(friend,level,equipped,a,interactive=false,date=new Date(),pose=''){
    const key=petKey(friend.id,level,a,date);
    const [,,,,,,hx,hy,cx,cy]=pose==='reach'?[0,0,0,0,0,0,248,key==='baby'?207:162,228,323]:pets[key];
    const costume=petCostume(equipped);
    const controls=interactive?`role="button" tabindex="0" onclick="petNiwatchi()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();petNiwatchi()}"`:'role="img"';
    const label=`レベル${level}の ${friend.name}${interactive?'を なでる':''}`;
    const pins=`--hx:${(hx||0)/6.27}%;--hy:${(hy||0)/6.27}%;--cx:${(cx||0)/6.27}%;--cy:${(cy||0)/6.27}%`;
    return `<span class="pet-scene fg-pet" ${controls} aria-label="${label}" data-spirit="${key}">
      <span class="pet-body friend-${friend.id}" style="${pins}"><span class="fg-fur">
        <svg viewBox="0 0 627 627" aria-hidden="true"><ellipse cx="280" cy="${key==='baby'?568:586}" rx="201" ry="22" fill="#635228" opacity=".18"/>${pose?poseDrawing(key,a,pose):petDrawing(key,a)}</svg>
        ${pose==='nap'?'':costume.hat+costume.bow+costume.badge+(pose?'':costume.hand)+costume.necklace}
      </span></span></span>`;
  }
  function petIcon(key,a){
    return icon('0 0 627 627',petDrawing(key,a));
  }
  function preview(key,id,a,level){
    if(key==='form'){
      const form=petKey('main',id==='auto'?level:Number(id),{},new Date());
      return petIcon(form,a);
    }
    if(key==='pair'){
      const styled={...a,pair:id};
      return `<span class="fg-set">${human(styled,'-315 -48 610 1070',true)}${petIcon(petKey('main',level,a,new Date()),styled)}</span>`;
    }
    if(key==='outfit')return human({...a,outfit:id,pair:'none'},'-312 235 602 487',true);
    if(key==='hair'||key==='face'){
      return icon(key==='face'?'-95 72 213 164':'-220 -53 407 345',face({...a,[key]:id,accessory:'none'},true)+face({...a,[key]:id,accessory:'none'}));
    }
    const [i,hue]=dressFor(a);
    return icon('-206 716 390 297',legs({...a,[key]:id},i,hue?`hue-rotate(${hue}deg)`:''));
  }
  function hint(a,key,level) {
    if(key==='pair')return 'ふたりで きがえよう！ コインは いらないよ。';
    if(key==='form'){
      const [current,name]=formFor(a,level);
      const next=forms.find(([min])=>min>level);
      const seasonal=current===60?`（${seasonName[season(new Date().getMonth())]}）`:'';
      return `いまは ${name}${seasonal}。${next?'つぎは Lv.'+next[0]+'で '+next[1]+'！':'ぜんぶの すがたを えらべるよ。'}<br>すがたを かえても レベルは そのまま。`;
    }
    return '';
  }


  // Masks in each seated pose's neck-centred coordinates. The second
  // sheet has a longer torso and wider stance. Keep both arms, hands and
  // visible knees out of the fabric dye, but keep gloves and tights in it.
  const foldedHands='M13 132L24 118 38 123 52 117 61 119 75 137 69 145 45 142 28 141Z';
  const shortSleeves='M-36 77L-14 68 -6 96 35 119 46 119 36 102 37 74 48 71 58 97 65 120 74 134 68 142 40 140 -17 113 -27 102Z';
  const crossedLegs='M41 150L64 140 87 144 117 165 110 184 96 180 86 206 42 200 19 182Z';
  const longSleeves='M26 162L38 145 53 151 65 143 79 146 99 171 89 181 51 176Z';
  const picnicArms='M-38 103L-11 94 -4 119 52 149 61 149 49 129 45 99 63 95 75 121 83 149 99 170 88 180 50 175 -19 143 -29 130Z';
  const picnicLegs='M48 197L67 187 90 194 111 176 127 178 162 196 151 216 125 212 116 236 53 234 29 222Z';
  const sittingSkin=[
    foldedHands,
    shortSleeves+crossedLegs+'M-27 9L35 8 4 32Z',
    foldedHands,
    shortSleeves+crossedLegs+'M-32 13L31 9 17 30 -18 30Z',
    foldedHands,
    'M-33 65L-11 54 -3 90 33 120 47 119 31 87 36 58 46 55 58 88 63 117 75 136 66 144 36 140 -19 110Z M-24 8L19 8 31 15 48 19 57 33 47 44 31 35 11 42 -13 36 -41 43 -40 26Z',
    shortSleeves+crossedLegs+'M-33 10L39 12 48 36 20 39 7 46 -39 39Z',
    foldedHands,foldedHands,
    shortSleeves+crossedLegs+'M-16 6L27 10 19 22 -12 17Z',
    foldedHands+'M-8 194L8 160 28 150 39 151 55 142 79 142 105 155 94 181 74 173 61 202 29 185 -8 196Z',
    foldedHands+'M-10 195L13 159 37 150 46 150 60 137 100 154 88 178 67 171 57 203 27 184Z',
    'M-35 121L-11 109 1 121 43 151 62 152 48 117 64 108 77 129 81 150 94 169 85 181 47 175 -26 141Z M-32 212L-11 198 15 174 46 175 69 181 91 172 114 163 129 177 119 199 90 194 73 232 -22 235Z',
    picnicArms+'M27 229L44 204 62 187 84 198 111 179 155 199 148 215 122 208 119 235 76 236Z',
    longSleeves+'M32 227L48 202 79 184 97 190 114 176 140 185 152 207 134 213 127 238 76 235Z',
    longSleeves+'M-14 227L-9 199 17 172 39 174 45 172 80 177 109 166 125 165 135 190 130 205 82 193 70 235 35 226Z',
    longSleeves+'M-14 231L-9 197 8 173 43 175 74 177 87 172 111 166 126 180 116 202 81 191 64 236 36 226Z',
    picnicArms+'M-22 8L29 11 16 30 -6 21Z',
    picnicArms+picnicLegs+'M-24 10L24 8 18 20 -4 18Z',
    picnicArms+picnicLegs+'M-33 8L25 10 34 36 -16 40Z',
    'M-35 108L-9 99 -1 115 57 149 67 148 49 118 52 102 68 95 82 127 86 149 99 170 88 180 43 173 -24 137Z M-7 229L1 197 21 173 42 172 63 181 78 175 111 161 135 179 131 202 97 194 86 236 40 226Z'
  ];
  // Reuse the hair and headwear of the walking figure.
  function seated(a){
    const [i,hue]=dressFor(a);
    const second=i>=12,n=second?i-12:i,across=second?3:4;
    const columns=second?[0,422,817,1263]:[0,366,723,1081,1448];
    const rows=second?[0,422,834,1246]:[0,362,721,1086];
    const col=n%across,row=Math.floor(n/across),x=columns[col],y=rows[row];
    const nx=[175,526,877,1231,175,531,878,1238,175,531,887,1234,195,590,985,195,590,985,195,590,985][i];
    const ny=[140,139,139,139,498,498,498,498,857,857,857,857,171,171,171,587,587,587,996,996,996][i];
    const box=[x,y,columns[col+1]-x,rows[row+1]-y];
    const garment=effect=>tile(second?'picnic-2':'picnic',box,x-nx,y-ny,box[2],box[3],filterStyle(effect));
    const collar=[3,6,5,10,9,9,10,2,1,9,2,4,7,9,8,7,8,11,11,11,7][i];
    const shape=`M-225 ${i===3?-37:collar}H-70L-48 ${collar}H-11V-12L11 -2V${collar}H48L70 ${i===3?-37:collar}H235V262H-225Z`;
    let clothArt=garment(hue?`hue-rotate(${hue}deg)`:'');
    if(hue||skinTint[a.skin]){
      clothArt+=clip('M-11 -12H12V12H-13Z'+sittingSkin[i],garment(skinTint[a.skin]));
    }
    return `<svg viewBox="-318 -46 649 642" class="avatar-art fg-sitting" role="img" aria-label="きのしたで ひとやすみ">
      <ellipse cx="16" cy="565" rx="269" ry="23" fill="#5c4719" opacity=".2"/>
      ${face(a,true)}<g transform="translate(0 222) scale(${second?1.41:1.58})">${clip(shape,clothArt)}</g>${face({...a,face:'sleepy'})}</svg>`;
  }
  // The point where the illustrated hand meets Niwatchi's raised paw.
  function hand(a){
    return [[183,396],[181,529],[184,534],[176,533],[165,531],[181,528],
      [184,535],[185,535],[166,535],[180,534],[174,542],[170,536],
      [149,534],[159,534],[153,539],[148,523],[155,519],[171,525],[178,520],[178,521],[181,522]][dressFor(a)[0]];
  }
  return {headpiece,seated,hand,step,unlock,groups,options,choice,formFor,season,petKey,preview,pet,human,hint};
})();
