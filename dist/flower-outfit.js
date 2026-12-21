/* Attach each piece to a landmark on the existing 627 px character cells. */
(()=>{
  'use strict';
  const {g,at,e,l}=FlowerArt.kit;
  const {piece}=FlowerArt;
  const paws={
    baby:[201,426],main:[146,360],bloom:[131,366],forest:[160,411],sky:[150,419],
    sun:[166,408],legend:[159,411],spring:[154,386],summer:[152,386],
    fall:[155,398],winter:[141,407],momo:[210,443],sora:[159,362],hoshi:[163,414]
  };
  const capes=['velvet','wizard','nightCape','waveCape','heroCape','petalCape'];
  const mitt={sora:'#d0e6f6',momo:'#ffdfdf',hoshi:'#fff1e9'};
  const round=n=>Number(n.toFixed(3));
  const move=(x,y,sx,sy,angle,px,py)=>'translate('+round(x)+' '+round(y)+') rotate('+round(angle)+
    ') scale('+round(sx)+' '+round(sy)+') translate('+(-px)+' '+(-py)+')';
  function layers(key,landmarks,outfit,pose){
    if(pose==='nap')return {behind:'',front:''};
    const baby=key==='baby';
    let [,,x1,y1,x2,y2,hx,hy,cx,cy,size]=landmarks;
    if(pose==='reach'){
      [x1,y1,x2,y2,hx,hy,cx,cy]=baby?[233,252,324,286,264,200,261,363]:
        [193,210,286,242,238,154,225,315];
    }
    const eq=FlowerCatalog.clean(outfit);
    const ex=(x1+x2)/2,ey=(y1+y2)/2,tilt=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
    const eyeScale=Math.hypot(y2-y1,x2-x1)/70;
    const width=Math.min(size-45,baby?290:334),height=(baby?550:565)-cy;
    let behind='',front='';
    if(eq.glow)behind+=g('translate(29 29) scale(2.845)',piece(eq.glow),'class="fl-aura"');
    if(eq.back){
      const cape=capes.includes(eq.back);
      const back=piece(eq.back);
      const transform=move(310,cy+(cape?height*.46:23),2.59,cape?height/121:2.27,0,115,78);
      behind+=g(transform,back);
      // The old sprites have a raised tail (or innate wings). A separate
      // right section sits above it, still behind the shoulder and the head.
      const x=Math.round(cx+width*.35),y=cy;
      const contour='M627 0H'+(x+58)+'V'+(y-152)+' Q'+(x+67)+' '+(y-67)+' '+x+' '+y+
        ' Q'+(x+59)+' '+(y+99)+' '+(x+21)+' 602V627H627Z';
      front+='<g style="clip-path:path(\''+contour+'\') view-box">'+g(transform,back)+'</g>';
    }
    if(eq.dress)front+=g(move(cx+25,cy+7,width/160,height/110,2,80,0),piece(eq.dress));
    if(eq.suit){
      const head=move(ex,ey,Math.max(2.06,eyeScale*1.53),2.27,tilt,90,94);
      const body=move(cx+24,cy,width/155,height/88,2,90,126);
      front+=piece(eq.suit).replace('data-jumper=""','transform="'+body+'"').replace('data-hood=""','transform="'+head+'"');
    }
    if(eq.badge)front+=g(move(cx+15,cy+25,1.35,1.35,5,60,4),piece(eq.badge));
    if(eq.hat)front+=g(move(hx+5,hy+6,1.83,1.69,tilt*.69,60,78),piece(eq.hat));
    if(eq.bow)front+=g(move(x2+(eq.suit?91:67),y2-76,1.16,1.16,20,50,42),piece(eq.bow));
    if(eq.eyes)front+=g(move(ex,ey,eyeScale,eyeScale,tilt,84,40),piece(eq.eyes));
    if(eq.hand&&!pose){
      const [x,y]=eq.dress||eq.suit?[cx-68,cy+height*.47]:paws[key];
      const long=['trident','cosmicBot','dango','chime','victoryFlag'].includes(eq.hand);
      const grip=move(x,y+3,1.60,1.60,long?-35:-25,60,88);
      const glove=e(4,1,22,17,mitt[key]||'url(#fl-cream)','#b48364',2.4)+
        l('M-13-3Q-10-11-1-11','#fff5de',3)+l('M-8 11L-5 6M1 15L3 9','#d4a27a',2.5);
      front+=g(grip,piece(eq.hand))+at(x+8,y+3,glove,1.35,-20);
    }
    const extra=eq.suit?Math.max(0,242-ey):eq.hat?Math.max(0,154-hy):0;
    return {behind,front,extra};
  }
  FlowerArt.layers=layers;
  FlowerArt.paw=key=>paws[key];
})();
