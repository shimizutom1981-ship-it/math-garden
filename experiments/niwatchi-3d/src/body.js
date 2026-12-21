import { angle, bell, clamp, contour, frames, group, mesh, mix, oval, patch, rgb, smooth, vec } from './shape.js';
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
    const c=rgb(d.coat).lerp(rgb(d.shadow),.18+.32*smooth(.55,1,1-v));
    c.lerp(rgb('#fff4de'),.84*bell(x/85,(y-179)/107)*smooth(0,66,z));
    return [vec(x,y,z), c,u*5+.16*Math.sin(2*a)*Math.sin(v*5.2),v*2.3];
  };
  mesh(body,'Waist',patch(78,48,surface,{wrap:true}),m.fur);
  fleece(body,'Ruff',m.lock,surface,(p,u,v)=>{
    if (v<.09 || v>.88 || (p.z>62 && p.y>176)) return;
    return [.28*Math.sin(angle(u)), -1, 13*d.tuft, 2.6, 2.8];
  },d.fuzz*.8,46);
  return surface;
}

function plume(body,m,d) {
  const tail=group(body,'Plume',7,84,-63);
  const profile=[[0,0,0,30],[43,-3,-38,49],[111,-3,-69,63],
    [185,30,-84,70],[234,88,-79,81],[238,159,-62,80],[199,209,-49,72],
    [146,207,-42,64],[122,161,-39,53],[137,123,-38,36],[165,104,-42,18],[178,101,-51,1]];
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
    const r=radius*ridges*(1-.08*smooth(.54,.9,t)*Math.max(0,-q));
    p.addScaledVector(interp('front'), f*r*(.9+.21*Math.sin(t*3))).addScaledVector(interp('width'), q*r);
    const band=.07*Math.sin(9*a+t*10)+.06*Math.sin(17*a-14*t);
    const c=rgb(d.shadow).lerp(rgb(d.coat), clamp(.08+t*.81+q*.19+band));
    c.lerp(rgb('#fff6dd'),.72*smooth(.49,.96,t));
    return [p,c,3*u+.12*Math.sin(t*11+a*3),t*5.5];
  }
  mesh(tail,'Curl',patch(48,sections,surface,{wrap:true}),m.fur);
  fleece(tail,'Tassel',m.lock,surface, (p,u,t)=>{
    if (t>.96 || t<.07) return;
    return [.18*Math.sin(angle(u)*4+9*t),1,24*d.tuft,2.25,3.1];
  },d.fuzz*1.25,162);
  return tail;
}

function foot(base,sign,m,d) {
  const name='Foot'+(sign>0?'L':'R');
  const pivot=group(base,name,sign*65,0,20);
  pivot.rotation.y=sign*.18;
  const parts=[];
  parts.push(oval(vec(0,26,2),[44,25.96,47],(u,v)=>rgb(d.coat).lerp(rgb(d.shadow),.34*(1-v)),38,21,
    p=>{if (p.y<0) p.y*=(1.23+.23*p.y/26);}));
  for (let i=-1;i<=1;i++) {
    const change=Math.abs(i);
    const y=18.6-change*1.2;
    parts.push(oval(vec(i*22,y,36-10*change),[17.7-2*change,y,21],(u,v)=>
      rgb('#fff2de').lerp(rgb(d.shadow),.6*smooth(0,.47,.6-v)),21,13,
      p=>{if (p.y<0) p.y*=(1.28+.28*p.y/y);}));
  }
  mesh(pivot,name+'Toes',parts,m.fur);
  const beans=[];
  beans.push(oval(vec(0,1.65,0),[17,1.64,14],'#edaa83',16,8));
  for(let i=-1;i<=1;i++) beans.push(oval(vec(i*22,1.6,40-10*Math.abs(i)),[6.5,1.58,7.5],'#efb28c',12,7));
  mesh(pivot,name+'Pads',beans,m.matte);
  pivot.scale.setScalar(d.paw);
  return pivot;
}

function arm(body,sign,m,d) {
  const name='Paw'+(sign>0?'L':'R');
  const pivot=group(body,name,sign*85*d.body,242,50*d.chest);
  const profile=[[2,1,-18,0],[25,28,-7,-8],[36,35,18,-13],[34,34,39,-11],
    [33,33,58,-1],[30,25,73,6],[24,16,83,10],[1,1,89,12]];
  // In paw space +z leads to the toes, +y is the furry side, -y is the palm.
  const armSurface=(u,v)=>{
    const [w,h,z,bend]=contour(profile,v);
    const a=angle(u);
    const p=vec(w*Math.sin(a),bend-h*Math.cos(a),z);
    return [p,rgb(d.shadow).lerp(rgb(d.coat),.25+.75*v),2*u,1-v];
  };
  const hand=patch(37,24,armSurface,{wrap:true});
  const pieces=[hand], pads=[];
  for (let i=-1;i<=1;i++) {
    const h=Math.abs(i);
    pieces.push(oval(vec(i*16,3,79-5*h),[12.4,15-h,14-1.4*h],'#ffead2',18,12));
    pads.push(oval(vec(i*16,-10.6+h,82-5*h),[5.9,2.6,6.1],'#f6927d',12,7));
  }
  pads.push(oval(vec(0,-29.9,53),[13.5,4.3,12.5],'#ed8c75',20,10,
    p=>{p.z-=p.y*.39; p.y+=.47*p.z;}));
  mesh(pivot,name+'Fingers',pieces,m.fur);
  mesh(pivot,name+'Pads',pads,m.matte);
  pivot.rotation.set(-.235,-sign*.49,-sign*1.03,'YXZ');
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
