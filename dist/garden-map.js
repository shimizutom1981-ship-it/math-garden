(function(root){
  'use strict';
  const {get,inRegion}=root.GardenAtlas;
  const bounds=[
    [675,17,423,355],[576,318,392,379],[590,643,215,192],[389,525,368,343],
    [350,742,218,201],[132,725,293,197],[214,847,230,150],[0,825,311,317]
  ];
  const main=[0,5,1100,1180];
  const ink=['#51ab99','#63a3dc','#c580ae','#8bb95a','#ed9f48','#b591cf','#3db2ba','#dd8165'];
  const stroke='#406d72';
  function paint(collected,area=-1,focus=0,reveal=true){
    const overview=area===-1;
    const [x,y,w,h]=overview?main:bounds[area];
    const current=overview?null:inRegion(area),done=new Set(collected);
    const pin=focus&&get(focus);
    let outline='',top='',markers='',frame='';
    const inset=overview?[175,-1103]:[51,-360],t=overview?4:1;
    const sea='#d6f0f7',empty='#fffdf0';
    root.GardenJapan.forEach(([cx,cy,,d],i)=>{
      const id=i+1,hit=id===focus,target=overview||current.includes(id),found=done.has(id);
      if(id===47&&area!==7&&!overview)return;
      let transform='';
      if(id===47){
        cx+=inset[0];cy+=inset[1];
        transform=`transform="translate(${inset.join(' ')})"`;
        const [left,edge,width,height]=overview?[36,118,294,313]:[8,1039,77,91];
        frame=`<rect x="${left}" y="${edge}" width="${width}" height="${height}" rx="${9*t}" fill="#eeffff" fill-opacity=".6" stroke="#77aabb" stroke-width="${t}" stroke-dasharray="${4*t} ${2*t}"/>`;
        if(overview)frame+=`<text x="183" y="211" font-size="45" font-weight="bold" fill="${stroke}" text-anchor="middle">南の島</text>`;
      }
      const fill=!target?'#b8d8cf':hit?'#ffbd36':found?ink[get(id).area]:empty;
      const path=`<path ${transform} fill="${fill}" stroke="${hit?'#a75421':target?stroke:'#e6f1e8'}" stroke-width="${hit?2:overview?1.8:.94}" d="${d}"/>`;
      if(!hit){outline+=path;return}
      top=path;
      const r=Math.min(w,h)*.047;
      const left=Math.max(x+r*2,Math.min(x+w-r*2,cx)),up=Math.max(y+2*r,cy-2.6*r);
      const below=up>cy-1.6*r,ty=below?cy+2.6*r:up;
      markers=`<path d="M${cx} ${cy}L${left} ${ty}" stroke="#713f24" stroke-width="${r*.3}"/>
        <circle cx="${cx}" cy="${cy}" r="${r*.36}" fill="#8c3e23" stroke="#fff3c8" stroke-width="${r*.13}"/>
        <circle cx="${left}" cy="${ty}" r="${r*1.15}" fill="#904526" stroke="#fff" stroke-width="${r*.19}"/>
        <text x="${left}" y="${ty+r*.49}" text-anchor="middle" font-size="${r*1.55}" font-weight="bold" fill="#fff">${reveal?'✓':'?'}</text>`;
    });
    const place=pin&&reveal?pin.name:pin?'オレンジの 場所':'日本の 地図';
    return `<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${place}　上が 北" class="atlas-map" stroke-linejoin="round">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sea}"/>${frame}${outline}${top}${markers}</svg>`;
  }
  const shape=id=>{
    const [,,[x,y,r,b],d]=root.GardenJapan[id-1];
    return `<svg aria-hidden="true" viewBox="${x-3} ${y-3} ${r-x+6} ${b-y+6}"><path d="${d}" fill="#79bc84" stroke="#316b50" stroke-width="1.2"/></svg>`;
  };
  root.GardenMap={paint,shape};
})(globalThis);
