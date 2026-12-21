import { angle, bell, clamp, contour, frames, group, mesh, oval, patch, power, rgb, smooth, vec } from './shape.js';
import { fleece } from './fleece.js';

function trunk(body,m,d) {
  const outline=[
    [0,28,0,-2],[68,35,59,0],[109,55,88,3],[130,91,101,4],
    [138,123,108,2],[121,183,102,0],[104,232,89,1],[87,267,74,0],
    [54,294,53,0],[4,313,3,0]
  ];
  const surface = (u,v) => {
    const [w,h,depth,z0]=contour(outline,v);
    const a=angle(u);
    const x=(.18+w)*Math.sin(a)*d.body;
    const y=h+(18*bell(x/31)-6*bell((Math.abs(x)-65)/42))*smooth(.63,1,1-v);
    const z=z0+(.18+depth)*Math.cos(a)*d.chest;
    const c=rgb(d.coat).lerp(rgb(d.shadow),.14+.34*smooth(.55,1,1-v));
    c.lerp(rgb('#fff4de'),.84*bell(x/85,(y-179)/107)*smooth(0,66,z));
    return [vec(x,y,z), c,u*5+.16*Math.sin(2*a)*Math.sin(v*5.2),v*2.3];
  };
  mesh(body,'Waist',patch(78,48,surface,{wrap:true}),m.fur);
  fleece(body,'Ruff',m.lock,surface,(p,u,v)=>{
    if (v<.09 || v>.88 || (p.z>62 && p.y>176)) return;
    return [.28*Math.sin(angle(u)), -1, 18*d.tuft, 2.1, 3.7];
  },d.fuzz*.8,46);
  return surface;
}

function plume(body,m,d) {
  const tail=group(body,'Plume',6,94,-64);
  const profile=[[0,0,0,30],[43,0,-38,46],[112,-2,-69,59],
    [185,27,-84,67],[236,78,-80,77],[240,139,-66,77],[203,180,-54,68],
    [151,177,-48,61],[126,142,-49,46],[134,107,-57,33],[150,93,-70,18],[168,92,-77,1]];
  const sections=72;
  const path=frames(Array.from({length:sections+1},(_,i)=>{
    const [x,y,z]=contour(profile,i/sections);
    return vec(x*d.tailSpan,y*d.tailHigh,z*d.tailDeep);
  }));
  // Interpolate the transported basis so the short fur and the mesh agree.
  function surface(u,t) {
    const i=Math.min(Math.floor(t*sections),sections-1), j=t*sections-i;
    const a=angle(u), radius=contour(profile,t)[3]*d.tail;
    const interp=k=>path[i][k].clone().lerp(path[i+1][k],j);
    const p=interp('p');
    const f=Math.cos(a), q=Math.sin(a);
    const ridges=1+.022*Math.cos(9*a+10*t)+.016*Math.sin(17*a-14*t);
    const r=radius*ridges*(1-.19*smooth(.43,.85,t)*Math.max(0,-q));
    p.addScaledVector(interp('front'), f*r*(.9+.21*Math.sin(t*3))).addScaledVector(interp('width'), q*r);
    const band=.07*Math.sin(9*a+t*10)+.06*Math.sin(17*a-14*t);
    const c=rgb(d.shadow).lerp(rgb(d.coat), clamp(.08+t*.81+q*.19+band));
    c.lerp(rgb('#fff6dd'),.74*smooth(.38,.87,t));
    return [p,c,3*u+.12*Math.sin(t*11+a*3),t*5.5];
  }
  mesh(tail,'Curl',patch(48,sections,surface,{wrap:true}),m.fur);
  fleece(tail,'Tassel',m.lock,surface, (p,u,t)=>{
    if (t>.96 || t<.07) return;
    return [.18*Math.sin(angle(u)*4+9*t),1,24*d.tuft,2.25,3.1];
  },d.fuzz*1.45,162);
  return tail;
}

function foot(base,sign,m,d) {
  const name='Foot'+(sign>0?'L':'R');
  const pivot=group(base,name,sign*65,0,20);
  pivot.rotation.y=sign*.18;
  // Three rounded toes are divisions of one web of skin, never bead meshes.
  const footPatch=patch(68,26,(u,v)=>{
    const a=angle(u), b=(v-.5)*(Math.PI-.002), cy=Math.sin(b);
    const r=Math.cos(b)**.79;
    const x=44*r*power(Math.sin(a),.88);
    const groove=bell((Math.abs(x)-12.8)/3.4)*smooth(.21,.94,Math.cos(a));
    const y=23.4+23.34*power(cy,.86)*(1-.16*groove);
    const z=7+47*r*power(Math.cos(a),.91)-7*groove+4*bell((y-15)/14);
    const tint=rgb(d.coat).lerp(rgb(d.shadow), .28*(1-v)+.4*groove);
    return [vec(x,y,z),tint,u*2,v*.63];
  },{wrap:true});
  mesh(pivot,name+'Toes',footPatch,m.fur);
  const beans=[];
  beans.push(oval(vec(0,1.65,0),[17,1.64,14],'#edaa83',16,8));
  for(let i=-1;i<=1;i++) beans.push(oval(vec(i*22,1.6,40-10*Math.abs(i)),[6.5,1.58,7.5],'#efb28c',12,7));
  mesh(pivot,name+'Pads',beans,m.matte);
  pivot.scale.setScalar(d.paw);
  return pivot;
}

function arm(body,sign,m,d) {
  const name='Paw'+(sign>0?'L':'R');
  const pivot=group(body,name,sign*84*d.body,241,54*d.chest);
  const profile=[[2,1,-18,0],[27,29,-7,-7],[37,37,17,-11],[36,36,39,-9],
    [34,34,58,-1],[30,28,74,4],[25,22,85,3],[17,15,90,1],[.5,.4,94,0]];
  // In paw space +z leads to the toes, +y is the furry side, -y is the palm.
  const armSurface=(u,v)=>{
    const [w,h,z,bend]=contour(profile,v);
    const a=angle(u);
    const x=w*Math.sin(a);
    const cleft=bell((Math.abs(x)-9.8)/3.4)*smooth(.54,.86,v);
    const p=vec(x,bend-h*Math.cos(a)*(1-.105*cleft),z-5.1*cleft);
    const tint=rgb(d.shadow).lerp(rgb(d.coat),.34+.66*v).multiplyScalar(1-.2*cleft);
    return [p,tint,2*u,1-v];
  };
  const hand=patch(58,34,armSurface,{wrap:true});
  const pieces=[hand], pads=[];
  for (let i=-1;i<=1;i++) {
    const h=Math.abs(i);
    pads.push(oval(vec(i*17.6,-20+3*h,81-4*h),[6.5,3.6,6.6],'#f6927d',15,9,p=>{p.y+=.46*p.z+i*p.x*.42;}));
  }
  pads.push(oval(vec(0,-35.5,56),[13.8,4.4,11.6],'#ed8c75',20,10,
    p=>{p.z-=p.y*.39; p.y+=.45*p.z;}));
  mesh(pivot,name+'Fingers',pieces,m.fur);
  mesh(pivot,name+'Pads',pads,m.matte);
  fleece(pivot,name+'Fur',m.lock,armSurface,(p,u,v)=>{
    if(v>.64 || v<.16) return;
    return [-.25*sign,-1,13*d.tuft,2.4,2.3];
  },d.fuzz*.26,277);
  pivot.rotation.set(-.225,-sign*.47,-sign*.49,'YXZ');
  pivot.scale.setScalar(d.paw);
  return pivot;
}

export function torso(base,body,m,d) {
  const surface=trunk(body,m,d);
  const feet=[-1,1].map(s=>foot(base,s,m,d));
  const hands=[-1,1].map(s=>arm(body,s,m,d));
  const tail=plume(body,m,d);
  return {surface,feet,hands,tail};
}
