/* Original vector workshop. Shapes live in local coordinates. The catalog
   has no knowledge of this renderer or the sprite sheets. */
(function(root){
  'use strict';
  const C=root.FlowerCatalog;
  const shades={
    gold:['#fffbd4','#ffdb76','#e69c38','#ffec9b'],silver:['#f6faff','#d3e7fb','#96a8ca','#fff6fd'],
    cream:['#fffef4','#fff3cd','#f3c894'],rose:['#ffe4d9','#f992ae','#c84d71'],
    ruby:['#ffac94','#ed5164','#a52952'],berry:['#e898b0','#ad4974','#6d305f'],
    violet:['#e6ccff','#b695e7','#714caa'],ink:['#927fce','#5f569e','#303467'],
    navy:['#70acce','#3f71a8','#274169'],blue:['#daffff','#75c8f0','#3e83c0'],
    mint:['#e4fff6','#7fdac2','#3e9d94'],green:['#e1ef88','#87c75f','#418054'],
    wood:['#ffe3ad','#c98a57','#92513a'],cocoa:['#bb8060','#83452c','#603125'],
    honey:['#fff7a7','#ffbc57','#e66e3d'],coral:['#ffdfbc','#ff8f70','#da4d52'],
    rainbow:['#f47099','#ffab61','#ffe37b','#7adbac','#64bada','#a78be3','#fdadd5'],
    opal:['#fffbdf','#ffc3dc','#c6c2ff','#7ae8e4','#fff6b9']
  };
  const palette=Object.fromEntries(Object.keys(shades).map(k=>[k,'url(#fl-'+k+')']));
  const gradients=Object.entries(shades).map(([k,colors])=>
    '<linearGradient id="fl-'+k+'" x1="0" y1="0" x2="'+(k==='rainbow'?1:.44)+'" y2="'+(k==='rainbow'?.22:1)+'">'+
    colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('');
  // One document-wide definition for each material, including in small thumbnails.
  document.body.insertAdjacentHTML?.('beforeend','<svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none"><defs>'+gradients+'</defs></svg>');
  const {gold,cream,green,rose,ruby,mint}=palette,edge='#74453a',brass='#ad6d29',white='#fffdf3';
  const g=(transform,body,attrs='')=>'<g transform="'+transform+'" '+attrs+'>'+body+'</g>';
  const at=(x,y,art,scale=1,angle=0)=>g('translate('+x+' '+y+') rotate('+angle+') scale('+scale+')',art);
  const style=(fill,stroke,w)=>' fill="'+fill+'" stroke="'+(w?stroke:'none')+'" stroke-width="'+w+'"';
  const p=(d,f,s=edge,w=2)=>'<path d="'+d+'"'+style(f,s,w)+'/>';
  const l=(d,s=edge,w=2,dash='')=>'<path d="'+d+'"'+style('none',s,w)+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const e=(x,y,rx,ry,f,s=edge,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+style(f,s,w)+'/>';
  const dot=(x,y,r,f,s=edge,w=0)=>e(x,y,r,r,f,s,w);
  const box=(x,y,width,height,r,f,s=edge,w=2)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"'+style(f,s,w)+'/>';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const mirror=(x,body)=>body+g('translate('+(x*2)+' 0) scale(-1 1)',body);
  const radial=(x,y,n,body)=>at(x,y,repeat(n,i=>g('rotate('+(i*360/n)+')',body)));
  const arc=(x,y,r,n,body,a=-65,b=65)=>at(x,y,repeat(n,i=>g('rotate('+(a+(b-a)*i/Math.max(1,n-1))+') translate(0 '+(-r)+')',body)));
  const pearl=(x,y,r=3.4,f=cream,s=brass)=>dot(x,y,r,f,s,1)+dot(x-r*.28,y-r*.31,r*.32,white);
  const gem=(x,y,r,f=ruby)=>at(x,y,p('M0-12L9-2 0 12-9-2Z',f,brass,1.6)+p('M-7-2L0-10-2-2Z',white,'none')+l('M-6-1H6M-2 0L0 9','#ffdb8c',1),r/12);
  const heart=(x,y,r,f=rose,s=edge)=>at(x,y,p('M0 10C-26-5-6-16 0-6C6-16 26-5 0 10Z',f,s,1.5)+l('M-8-3Q-7-6-5-6',white,1.7),r/10);
  const star=(x,y,r,f=gold,n=5,s=brass)=>{
    const pts=Array.from({length:n*2},(_,i)=>{
      const a=Math.PI*i/n,m=r*(i%2?.48:1);
      return [+(x+Math.sin(a)*m).toFixed(2),+(y-Math.cos(a)*m).toFixed(2)];
    });
    return p('M'+pts.join('L')+'Z',f,s,Math.min(1.8,r/6))+l('M'+pts.at(-1)+'L'+x+' '+y+' '+pts[0],white,Math.min(1.5,r/6));
  };
  const spark=(x,y,r,f=white)=>at(x,y,p('M0-9Q1 0 7 0Q0 1 0 9Q-1 0-7 0Q0-1 0-9Z',f,'none'),r/9);
  const moon=(x,y,r,f=gold)=>at(x,y,p('M3-13C-8-8-7 8 12 7C6 16-8 15-12 4C-16-6-6-16 3-13Z',f,brass,1.3)+l('M-9-4Q-11 5-4 9',white,1.7),r/13);
  const flower=(x,y,r,f=rose,n=5,center=gold)=>at(x,y,
    radial(0,0,n,e(0,-6,Math.min(5,25/n),6,f,'#9a5246',.75)+l('M0-6V-3',white,.85))+
    pearl(0,0,3.7,center),r/12);
  const leaf=(x,y,r,angle=0,f=green)=>at(x,y,p('M0 0Q-15-9-3-23Q14-13 0 0Z',f,'#41764e',1.4)+l('M0 0L-2-17M-1-6L4-12M-1-11L-5-14','#f1f5ba',1.1),r/23,angle);
  const shell=(x,y,r,f=cream)=>at(x,y,p('M-4 11L-13-1Q-16-8-10-8Q-10-14-4-11Q0-16 5-11Q11-14 11-7Q16-6 13-1L4 11Z',f,'#a46559',1.4)+
    l('M0 9V-10M-3 8L-9-5M3 8L9-5M-1 7L-5-9M1 7L5-9',white,1.6)+e(0,10,5,2,gold,brass,1),r/13);
  const bow=(x,y,w,f=rose,angle=0)=>at(x,y,
    mirror(0,p('M-3 4L-10 24-17 16-28 19-9 0Z',f)+p('M-2 0Q-28-24-32-8Q-37 19-3 6Z',f)+
    l('M-5 2Q-21 3-26 9M-8-2L-16-6','#81364b',1.5)+l('M-29-6Q-27-12-22-9',white,2))+
    box(-6,-5,12,13,4,f)+l('M-2-3H2',white,1.5),w/68,angle);
  const ring=(x,y,r,color=gold,width=4)=>dot(x,y,r,'none',edge,width+1.8)+dot(x,y,r,'none',color,width);
  const rays=(x,y,r,n,color=brass)=>radial(x,y,n,l('M0 '+(-r)+'v4',color,2));
  const paw=(x,y,r,f=cream)=>at(x,y,p('M-8 2Q0-8 8 2Q15 13 0 10Q-15 13-8 2Z',f,edge,1.6)+
    mirror(0,e(-10,-4,3,4,f,edge,1.3)+e(-4,-10,3.4,4.4,f,edge,1.3)),r/14);
  const butterfly=(x,y,r,f=rose,a=mint)=>at(x,y,mirror(0,p('M-1-2C-8-19-21-14-13-1Q-20 14-4 8L-1 3Z',f,edge,1.5)+
    p('M-3 0Q-15-10-13-6Q-14-2-3 0M-3 2Q-13 2-10 6Q-5 8-3 2',a,'none')+dot(-13,-9,1.4,white)+l('M0-4Q-3-10-5-9',edge,1.2))+
    e(0,0,2,7,gold,brass,1.3),r/15);
  const rainbow=(x,y,r,width=4,colors=['#ef7f88','#ffb257','#ffdf6e','#78cd99','#65bbd6','#9981cf'])=>
    colors.map((color,i)=>{const d=r-i*width;return l('M'+(x-d)+' '+y+'a'+d+' '+d+' 0 0 1 '+(d*2)+' 0',color,width+.4)}).join('');
  const cloud=(x,y,w,color=cream)=>at(x,y,p('M-20 10Q-33 8-24-3Q-20-7-14-4C-11-20 9-22 11-7Q24-10 21-1Q32 0 23 10Z',color,'#947090',1.5)+l('M-9-6Q-5-13 0-13',white,2),w/54);
  const parts=new Map(),cache=new Map();
  function register(slot,w,h,pieces){
    for(const [id,make] of Object.entries(pieces)){
      if(parts.has(id)||C.get(id)?.slot!==slot)throw Error('Unknown or repeated drawing: '+id);
      parts.set(id,{w,h,make});
    }
  }
  function piece(id){
    if(!cache.has(id)){
      const entry=parts.get(id);
      if(!entry)return '';
      let body=entry.make();
      if(['wall','floor'].includes(C.get(id).slot)){
        // Trim tile bleed at the seam both in the shop and in photos.
        body='<svg width="360" height="200" overflow="hidden">'+body+'</svg>';
      }
      cache.set(id,'<g data-piece="'+id+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</g>');
    }
    return cache.get(id);
  }
  function icon(id){
    const entry=parts.get(id);
    if(!entry)return '';
    const {w,h}=entry;
    const margin=['wall','floor'].includes(C.get(id).slot)?0:10;
    const view=[-margin,-margin,w+margin*2,h+margin*2].join(' ');
    return '<svg class="fl-art" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="'+view+'">'+piece(id)+'</svg>';
  }
  const kit={...palette,edge,brass,white,g,at,p,l,e,dot,box,repeat,mirror,radial,arc,pearl,
    gem,heart,star,spark,moon,flower,leaf,shell,bow,ring,rays,paw,butterfly,rainbow,cloud,register};
  root.FlowerArt={kit,icon,piece,has:id=>parts.has(id)};
})(globalThis);
