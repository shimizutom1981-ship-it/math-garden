(function(root){
  'use strict';
  const label=(x,y,t,size=16,color='#274d45')=>`<text x="${x}" y="${y}" font-weight="bold" text-anchor="middle" fill="${color}" stroke="none" font-size="${size}">${t}</text>`;
  const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const sun=(x,y,r)=>`<g transform="translate(${x} ${y})" stroke="#ea992e">
    ${rep(8,i=>`<path transform="rotate(${45*i})" d="M0 ${r+5}v4" stroke-width="3"/>`)}
    <circle r="${r}" fill="#ffcf53"/><path d="M-7 -2q2-6 7-6" fill="none" stroke-width="3" stroke="#fff8b7"/></g>`;
  function plant([,,d],o){
    function pot(x,item){
      const {water,light,height,wilt,yellow,leafPairs}=item;
      const color=['#65b757','#adc04e','#e4b841'][yellow],edge=['#357243','#70803d','#b8883a'][yellow];
      const top=132-height+wilt*6;
      return `<g transform="translate(${x} 0)">
        ${light?sun(-42,28,11):'<rect x="-88" width="176" height="172" fill="#313b61" opacity=".34" stroke="none"/>'+label(-42,31,'暗い所',15,'#fff')}
        ${water?`<path d="M42 12q-19 24 0 24t0-24" fill="#64bddd" stroke="#3893bf"/><path d="M37 27v2" stroke="#fff"/>`:label(48,30,'水なし',15)}
        <ellipse cy="172" rx="58" ry="6" fill="#685328" opacity=".13" stroke="none"/>
        <path d="M-41 131h82l-10 40h-62Z" fill="#d8895c" stroke="#a16441"/>
        <path d="M-28 148h56M-27 155h54" stroke="#f6ba82"/>
        <rect x="-45" y="129" width="90" height="12" rx="4" fill="#f4af6e" stroke="#a16441"/>
        <ellipse cy="129" rx="44" ry="5" fill="${water?'#865138':'#c59770'}" stroke="#925934"/>
        <g fill="none" stroke="${edge}">
          <path d="M0 131Q-5 108 0 ${top}" stroke-width="5"/>
          ${rep(leafPairs,i=>[-1,1].map(dir=>`<g transform="translate(-1 ${top+i*22+6}) scale(${dir} 1) rotate(${wilt*33-(dir<0?5:0)})">
            <path d="M0 0Q3-26 34-21Q32 4 0 0Z" fill="${color}"/><path d="M1-1l23-14" stroke-width="1.6"/>
          </g>`).join(''))}
        </g>
        ${label(0,199,x<180?'左　くらべる 苗':'右　ためす 苗',16)}</g>`;
    }
    return `<path d="M0 0h360v130H0Z" fill="#dff5fd" stroke="none"/><path d="M0 124h360v56H0Z" fill="#edd7ae" stroke="none"/>
      ${pot(90,o.left)}${pot(270,o.right)}<path d="M180 8v165" stroke="#909f89" stroke-dasharray="4 6"/>
      <rect x="146" y="4" width="68" height="30" rx="11" fill="#fff" stroke="none"/>${label(180,25,d?o.days+'日後':'0日目')}`;
  }
  function lamp([m,p,c],o){
    const glow=o.lit,edge=glow?'#b2781b':'#638898';
    // Wire routing keeps the shell and the bottom contact visibly separate.
    const lead=(minus,v)=>{
      const color=minus?'#3975b0':'#d74d40';
      const path=(minus?'M123 166H48V':'M239 166H251M295 166H312V')+
        (v===0?'88':v===1?'89H'+(minus?159:201):'119H180');
      return `<path stroke-width="6" fill="none" d="${path}" stroke="${color}"/>
        <circle cx="${!v?(minus?48:312):v===1?(minus?159:201):180}" cy="${v===2?119:v===1?89:88}" r="5" fill="#ffdc77" stroke="${color}"/>`;
    };
    return `<rect width="360" height="211" fill="${glow?'#294059':'#e5f3f4'}" stroke="none"/>
      ${glow?`<g transform="translate(180 50)" stroke="none"><circle r="72" fill="#ffc559" opacity=".12"/>
      <circle r="54" fill="#ffdd58" opacity=".3"/>${rep(12,i=>`<path d="M0 -42v-7" transform="rotate(${i*30})" stroke="#ffe682" stroke-width="4"/>`)}</g>`:''}
      <path d="M161 80C162 68 146 67 146 47a34 34 0 0 1 68 0C214 67 198 68 199 80Z" fill="${glow?'#ffed81':'#f4fdff'}" stroke="${edge}"/>
      <path d="M169 82V49l6 3 5-6 5 6 6-3v36" fill="none" stroke="${glow?'#e7801a':'#667880'}" stroke-width="3"/>
      <path d="M156 41q2-10 13-14" stroke="#fff" stroke-width="5"/>
      <path d="M160 79h40v24l-12 10h-16l-12-10Z" fill="#a9bac2" stroke="#5c696f"/>
      <path d="M161 87l38-4m-38 12 38-4m-38 12 38-4" stroke="#738992" stroke-width="4"/>
      <rect x="171" y="113" width="18" height="8" rx="3" fill="#384c5d"/>
      ${lead(true,m)}${lead(false,p)}
      <path d="M251 166L${c?295:285} ${c?166:136}" stroke="#945e3a" stroke-width="6"/>
      ${[251,295].map(x=>`<circle cx="${x}" cy="166" r="6" fill="#ffd56d"/>`).join('')}
      <rect x="227" y="156" width="13" height="20" rx="3" fill="#c8d4d8"/><rect x="122" y="145" width="109" height="42" rx="7" fill="#fffef3"/>
      <path d="M198 146h25q7 0 7 7v26q0 7-7 7h-25Z" fill="#e77559" stroke="none"/>
      ${label(139,173,'−',22,'#275d94')}${label(215,173,'＋',22,'#fff')}
      ${label(111,80,'横',16,glow?'#fff':'#274d45')}${label(224,111,'底',16,glow?'#fff':'#274d45')}
      ${label(177,173,'電池',15)}${label(279,195,c?'とじた':'ひらいた',15,glow?'#fff':'#274d45')}`;
  }

  function shadow([at],o){
    const x=180+135*o.x,y=66+170*o.y,sx=180+55*o.dx,sy=66+55*o.dy;
    return `<rect width="360" height="211" fill="#daefb5" stroke="none"/>
      <g fill="none" stroke="#bdd595">${rep(5,i=>`<circle cx="180" cy="66" r="${(i+1)*27.5}"/>`)}
      <path d="M0 66h360M180 0v210" stroke-dasharray="4 5"/>
      <path d="M63 116Q180 216 297 116" stroke="#d5b455" stroke-width="2" stroke-dasharray="3 6"/></g>
      ${label(180,21,'北')}${label(180,206,'南')}${label(339,71,'東')}${label(21,71,'西')}
      <path d="M180 66L${sx} ${sy}" stroke="#425958" opacity=".92" stroke-width="11"/>
      <path d="M180 66L${x} ${y}" stroke="#e9a320" stroke-width="3" stroke-dasharray="5 5"/>
      <circle cx="180" cy="66" r="9" fill="#fffdf2" stroke="#985638" stroke-width="4"/>
      ${label(at===2?216:180+55*o.dx*.8,at===2?36:sy+35,'かげ',15)}
      ${sun(x,y,15)}${label(at===2?244:x,at===2?173:y+42,o.hour+'時',17)}`;
  }
  const pole=(x,y,n)=>`<g transform="translate(${x} ${y})">
    ${[n,1-n].map((v,i)=>`<rect x="${i*43}" width="43" height="46" fill="${v?'#3c78b6':'#d45647'}" stroke="none"/>
      ${label(i*43+21,31,v?'S':'N',23,'white')}`).join('')}
    <rect width="86" height="46" fill="none" stroke="#3f5264"/>
    <path d="M5 6h76" stroke="#fff" stroke-width="3" opacity=".35"/></g>`;
  function magnet([what,far,p],o){
    const left=far?22:59,x=207+o.shift,notMag=what<3,kind=['鉄','木','アルミ'][what];
    const bar=notMag?`<rect x="${x}" y="74" width="86" height="46" rx="7" fill="${['#809398','#ca935b','#cedfe4'][what]}"/>
      <path d="M${x+9} 81h68" stroke="#fff" opacity=".6" stroke-width="4"/>
      ${label(x+43,105,kind,19,what===0?'#fff':'#2c493f')}`:pole(x,74,what-3);
    const dx=o.action==='pull'?-1:1;
    return `<rect width="360" height="211" fill="#e1f2fa" stroke="none"/>
      <path d="M0 143H360V211H0Z" fill="#f9e1ab" stroke="none"/>
      <path d="M0 151H360" stroke="#d4a462"/>
      ${label(left+43,38,'じしゃく')}${label(x+43,38,notMag?kind:'じしゃく')}
      ${pole(left,74,1-p)}
      <g transform="translate(0 129)" stroke="#46735b" fill="#fffbdb">
        <path d="M${x-5}-5h96" stroke-width="7"/>${[18,68].map(a=>`<circle cx="${x+a}" cy="6" r="8"/>`).join('')}</g>
      <rect x="207" y="73" width="86" height="48" rx="6" stroke="#608082" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
      ${bar}
      ${o.shift?`<g transform="translate(${x+42} 59) scale(${dx} 1)" stroke="#cf5630" stroke-width="5" fill="none">
        <path d="M${far?-7:-27} 0H16m-8-8 8 8-8 8"/></g>`:''}
      ${label(180,181,notMag?'じしゃくと '+kind:(p?'S':'N')+' と '+(what===3?'N':'S')+' が むかい合う',18)}`;
  }
  function lever([a,b,c,d],o){
    const angle=o.tilt*10;
    const side=(dir,n,i)=>{
      const x=dir*(i+1)*37;
      return `<g transform="translate(${x} 0) rotate(${-angle})">
        <path d="M0 0v15" stroke="#7b603a"/>
        ${rep(n+1,j=>`<rect x="-13" y="${j*12+12}" width="26" height="11" rx="3" fill="${dir<0?'#eb8150':'#71bfc9'}" stroke="${dir<0?'#b76236':'#367e88'}"/>`)}
        </g>`;
    };
    const terms=(n,pos,v)=>`${n+1} × ${pos+1} = ${v}`;
    return `<rect width="360" height="211" fill="#ecf7ec" stroke="none"/>
      <path d="M0 172H360V211H0Z" fill="#cee4ad" stroke="none"/>
      <path d="M180 92l-34 80h68Z" fill="#e3a85a" stroke="#a76434"/>
      <g transform="translate(180 91) rotate(${angle})">
        <rect x="-167" y="-9" width="334" height="18" rx="6" fill="#ffe1a1" stroke="#9b643d"/>
        ${[-1,1].map(dir=>rep(4,i=>`<circle cx="${dir*(i+1)*37}" r="3.5" fill="#805537" stroke="none"/>
          ${label(dir*(i+1)*37,-16,i+1)}`)).join('')}
        ${side(-1,a,b)}${side(1,c,d)}<circle r="7" fill="#fef6d7"/></g>
      ${label(84,30,terms(a,b,o.left),18,'#9b4d23')}${label(276,30,terms(c,d,o.right),18,'#1c696d')}
      ${label(180,30,o.tilt===0?'＝':o.tilt>0?'＜':'＞',20)}
      ${label(180,197,'支点')}${label(65,197,'左')}${label(295,197,'右')}`;
  }
  const render={plant,lamp,shadow,magnet,lever};
  root.GardenScienceArt=function(id,args){
    const lab=root.GardenScience.labs[id],o=lab.model(args);
    return `<svg viewBox="0 0 360 211" role="img" aria-label="${lab.name}　${o.result}" fill="none"
      stroke="#385c50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${render[id](args,o)}</svg>`;
  };
})(globalThis);
