import * as T from 'three';
import { angle, clamp, filament, group, mesh, mix, oval, patch, power, rgb, vec } from './shape.js';

const hide='#bd673a', border='#86401f', trim='#e79957', thread='#ffcf8a';
const brass='#f7aa20';
const stitch = (path, n, radius=.65) => Array.from({length:n},(_,i)=>
  filament(t=>path((i+.16+t*.58)/n),radius,thread,2,4));

// The flap, front gusset, piping, lock and stitches move together on the hip.
function pocket(bag,m) {
  const leather=[],edges=[],gold=[];
  const perimeter=(u,width,height,cy,z)=>{
    const a=angle(u), x=power(Math.sin(a),.44), y=power(-Math.cos(a),.46);
    return vec(x*width*(1-.047*y),cy+height*y, z+2*(1-x*x));
  };
  function pillow(w,h,cy,cz,depth,shade) {
    leather.push(patch(56,16,(u,t)=>{
      const phi=(t-.5)*(Math.PI-.0001);
      const k=Math.cos(phi)**.34, z=cz+depth*power(Math.sin(phi),.47);
      const p=perimeter(u,k*w,k*h,cy,z);
      p.z+=Math.sin(phi)*(1-k)*1.3;
      return [p,rgb(shade).lerp(rgb(border),.31*Math.cos(phi)**2),p.x/60,p.y/60];
    },{wrap:true}));
  }
  pillow(60,47,0,-3,19,hide);
  pillow(56,42,-2,13,7,'#c77d48');
  for (const z of [-16,11]) {
    edges.push(filament(t=>perimeter(t,58,45,0,z),1.6,border,76));
    edges.push(filament(t=>perimeter(t,58,45,0,z+1.1),.89,trim,76));
  }
  const flap=(u,v)=>{
    // Rounded corners on the lower lip and a bent fold rolling over the top.
    const a=(u-.5)*2, fold=clamp((v-.75)/.25)*Math.PI*.86;
    const y=-4 + 10*Math.abs(a)**4 + (49-10*Math.abs(a)**4)*Math.min(1,v/.75) + 8*Math.sin(fold);
    return vec(57*a, y, 24.8+3*(1-a*a)-25*(1-Math.cos(fold))/2);
  };
  leather.push(patch(34,28,(u,v)=>[flap(u,v), '#c87a45',u*2,v*1.45]));
  for(const sign of [0,1]) edges.push(filament(t=>flap(sign,t),2,border,30));
  const lip=t=>flap(t,0);
  edges.push(filament(lip,2.4,border,40,8),filament(t=>lip(t).add(vec(0,1,1)),1.45,trim,40));
  edges.push(...stitch(t=>flap(.035+.93*t,.07),23));
  for(const sign of [.035,.965]) edges.push(...stitch(t=>flap(sign,.07+t*.67),8));
  const seam=t=>{
    const k=t*2-1;
    return vec(50*k, -39+6*k**8, 23-3*k*k);
  };
  edges.push(...stitch(seam,20));
  for(const sign of [-1,1]) {
    edges.push(...stitch(t=>vec(sign*51,-31+t*43,20.5),9));
    leather.push(oval(vec(57*sign,25,0),[7,14,13],border));
    gold.push(oval(vec(63*sign,25,0),[4,8,8],brass,16,10));
  }
  gold.push(oval(vec(0,8,30),[3.4,4,2.3],'#f7a920',16,9));
  const leaf=t=>vec(4*t,-7+17*t,32+4*Math.sin(Math.PI*t));
  gold.push(patch(22,22,(u,t)=>{
    const a=angle(u), w=.13+Math.sin(Math.PI*t)**.83;
    const x=w*12.4*Math.sin(a);
    return [vec(x-4*t,9-37*t-.28*x,30+w*(4.4*Math.cos(a)+2.3)),
      rgb('#d07a0a').lerp(rgb('#ffdb4f'),.45+.4*Math.cos(a+1.6))];
  },{wrap:true,reverse:true}));
  gold.push(filament(t=>vec(-4*t+2*Math.sin(t*Math.PI),9-37*t,31+7.1*Math.sin(t*Math.PI)**.83),
    t=>1.4-.78*t,'#ffed88',22,7));
  for(const sign of [-1,1]) gold.push(filament(t=>{
    const x=sign*12.5*Math.sin(t*Math.PI)**.83;
    return vec(x-4*t,9-37*t-.28*x,31+2.4*Math.sin(t*Math.PI));
  },.94,'#ffd448',22,6));
  mesh(bag,'Gusset',leather,m.hide);
  mesh(bag,'SaddleStitch',edges,m.matte);
  mesh(bag,'LeafLock',gold,m.brass);
}

export function satchel(body,m,d) {
  const bag=group(body,'Satchel',101*d.body,141,84*d.chest);
  bag.rotation.set(-.09,.72,.215,'YXZ');
  bag.scale.setScalar(d.bag);
  bag.updateMatrix();
  pocket(bag,m);
  const lug=sign=>vec(sign*60,25,0).applyMatrix4(bag.matrix);
  const curve=new T.CatmullRomCurve3([
    lug(-1), vec(19,184,109), vec(-22,208,96), vec(-56,236,80), vec(-76,259,51),
    vec(-83,269,20),vec(-84,266,-21),vec(-72,252,-56),vec(-41,232,-82),
    vec(5,204,-97),vec(54,180,-97),vec(94,162,-79),vec(121,154,-49),vec(134,150,-15),lug(1)
  ].map((p,i,arr)=>{
    if(i && i<arr.length-1) { p.x*=d.body; p.z*=d.chest; }
    return p;
  }));
  const offset = (t,u,lift=0) => {
    const p=curve.getPoint(t), dir=curve.getTangent(t);
    const n=vec(p.x*.69,Math.max(0,p.y-165)*.78,p.z);
    const across=dir.clone().cross(n).normalize();
    n.crossVectors(across,dir).normalize();
    return p.addScaledVector(across, u*8.5).addScaledVector(n,lift);
  };
  const edges=[];
  const belt=patch(16,92,(u,t)=>{
    const a=angle(u);
    return [offset(t,power(Math.sin(a),.55),2.15*power(Math.cos(a),.62)),hide,u/2,t*10];
  },{wrap:true});
  for(const s of [-1,1]) {
    edges.push(filament(t=>offset(t,s*.98,.5),.95,border,95));
    edges.push(...stitch(t=>offset(t,s*.72,2.04),100,.42));
  }
  mesh(body,'Strap',belt,m.hide);
  mesh(body,'StrapSeams',edges,m.matte);
  return bag;
}
