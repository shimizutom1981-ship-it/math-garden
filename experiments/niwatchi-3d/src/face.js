import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { angle, bell, clamp, filament, mesh, mix, morph, oval, patch, rgb, smooth, vec } from './shape.js';
import { fleece } from './fleece.js';

export function face(head, m, d) {
  const { faceWidth: w, headHeight: h, headDepth: depth, spacing, eye, smile } = d;
  const axes = y => {
    const t = clamp(y/h,-1,1), c = Math.sqrt(1-t*t);
    return [w*c**.88*(1-.155*t+.056*bell((t+.33)/.29)), depth*c**.89*(1-.08*t)];
  };
  // The eyes sit in shallow sockets. Two upper lips and the bridge are
  // deformations of the skull itself, including when seen edge-on.
  function relief(x, y) {
    const a=Math.abs(x);
    return 12*bell(x/52,(y+7)/37) + 7*bell((a-11)/11,(y+5)/10)
      + 9*bell((a-78)/41,(y+24)/28) - 7*bell((a-spacing)/30,(y-9)/22)
      - 3*bell(x/20,(y+28)/18);
  }
  function skin(x,y) {
    const [rx,rz]=axes(y);
    const f = Math.sqrt(Math.max(0,1-(x/rx)**2));
    return f*rz + f*relief(x,y);
  }
  const skull=(u,v) => {
    const q=angle(u), y=h*Math.sin((v-.5)*(Math.PI-.002));
    const [rx,rz]=axes(y), x=rx*Math.sin(q);
    const a=Math.abs(x), f=Math.cos(q);
    const nape = .5-.5*Math.cos(q);
    const z=rz*f + (f>0 ? relief(x,y)*f : 0);
    const tint=rgb(d.coat).lerp(rgb(d.shadow), .20*nape+.4*smooth(48,100,-y));
    tint.lerp(rgb('#fff7e7'),.65*bell(x/64,(y+10)/47)*Math.max(0,f));
    if (f>0) {
      tint.lerp(rgb('#eb9962'), .37*bell((a-spacing)/35,(y-16)/24));
      tint.lerp(rgb('#ff7264'), d.blush*bell((a-75)/29,(y+24)/16));
      tint.lerp(rgb('#fa8f64'),.26*bell((a-17)/24,(y+30)/17));
    }
    return [vec(x,y,z),tint, u*6 + .18*Math.sin(q*2)*Math.sin(v*4.5), (1-v)*2.55];
  };
  mesh(head,'Cheeks',patch(140,76,skull,{wrap:true}),m.fur);
  fleece(head,'Whiskers',m.lock,skull,(p,u,v)=>{
    if (v<.14 || (p.z>0 && Math.abs(p.x)<97 && p.y<60)) return;
    const k = bell((p.y+18)/44);
    const fringe = Math.sin(angle(u))*k;
    return [fringe*.6, p.y>56 && p.z>0 ? 1 : -.88, (8+10*k)*d.tuft, 2.9, 1.6+4*k];
  },d.fuzz,84);

  const eyes=[], lines=[];
  for (const sign of [-1,1]) {
    const side = sign===1?'L':'R';
    const point = (u,v,closed) => {
      const t=sign*(2*u-1), r=(t+1)*.5;
      const arch=Math.sqrt(Math.max(.00005,1-t*t));
      const x=sign*(spacing + 28*eye*t);
      const line = 1.4+d.eyeY-4*t, top=line+43*eye*arch**1.21;
      const bot=line-4*eye*arch**1.5;
      const shut=line-4.8*arch**1.7+(v-.5)*.24;
      const y=closed ? shut : mix(bot,top,v);
      const z=skin(x,y)+.62+(closed?.07:6.8)*arch*(Math.sin(v*Math.PI)*.88+.12);
      return [vec(x,y,z),'#fffdfa',r,1-clamp((y-line+4*eye)/(47*eye))];
    };
    const shape = closed => patch(38,18,(u,v)=>point(u,v,closed));
    const eyeMesh=mesh(head,'Iris'+side,morph(shape(false),shape(true),'Blink'),m.eye[sign===1?1:0]);
    eyes.push(eyeMesh);
    const lid = closed => {
      // Taper into the outside corner instead of a uniform circular ring.
      const curve = (t,upper) => {
        const p=point(sign===1 ? t:1-t,upper?1:0,closed)[0];
        p.z+=upper ? .85:.14;
        return p;
      };
      const upper=filament(t=>curve(t,true),
        t=>.34+2.6*Math.sin(Math.PI*t)**.55+.73*t,'#542a22',36,8);
      const waterline=filament(t=>curve(t,false), t=>.11+.6*Math.sin(Math.PI*t), '#b5704e',28,6);
      const corner=filament(t=>{
        const p=curve(1,true);
        return p.add(vec(sign*4*t,-1.6*Math.sin(t*2.2),-2.9*t));
      }, t=>1.42*(1-t)+.08, '#643125',6,6);
      return mergeGeometries([upper,waterline,corner]);
    };
    lines.push(mesh(head,'Lid'+side,morph(lid(false),lid(true),'Blink'),m.lash));
  }
  const smilePt=(u,v) => {
    const t=2*u-1, x=22*smile*t, k=Math.sqrt(Math.max(.0001,1-t*t));
    const top=-10.2-5.4*Math.sin(Math.abs(t)*2.5)**.85;
    const bottom=-14-38*smile*k**1.6;
    const y=mix(bottom,top,v);
    return [vec(x,y,skin(x,y)+.66),'#ffffff',u,(-y-10)/(42*smile)];
  };
  mesh(head,'Tongue',patch(32,18,smilePt),m.lip);
  const features=[];
  for (const upper of [0,1]) features.push(filament(t=>smilePt(t,upper)[0],
    t=>(upper?.99:.57)*(.42+Math.sin(Math.PI*t)**.48),upper?'#6f281c':'#8e4026',36,7));
  features.push(filament(t=>vec(0,-10.5+t*13.5,skin(0,-10.5+t*13.5)+.25),
    .52,'#a45c40',12));
  const noseY=6;
  features.push(oval(vec(0,noseY,skin(0,noseY)+1.1),[7.6,4.75,4.5],(u,v)=>
    rgb('#652e21').lerp(rgb('#a64d32'),v),(24),14,(p)=>{p.x*=1+p.y*.114;p.z+=p.y*.25;}));
  features.push(oval(vec(-1.8,noseY+2.7,skin(0,noseY)+5.15),[2.35,.65,.35],'#ffd8ab',12,6));
  mesh(head,'Cinnamon',features,m.matte);
  return {eyes,lines};
}
