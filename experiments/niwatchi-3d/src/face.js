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
    return 15*bell(x/46,(y+6)/32) + 7*bell((a-11)/13,(y+5)/11) + 4.7*bell(x/12,(y-3)/10)
      + 10*bell((a-78)/41,(y+24)/28) - 8.7*bell((a-spacing)/30,(y-14)/24)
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
    if (v<.14 || (p.z>0 && Math.abs(p.x)<96 && p.y<53 && p.y>-65)) return;
    const k = bell((p.y+18)/44);
    const fringe = Math.sin(angle(u)*2)*k;
    if (p.y>59 && p.z>0) return [Math.sin(angle(u))*1.4,1,15*d.tuft,1.9,4.7];
    return [fringe*.65, -.88, (10+10*k)*d.tuft, 2.1, 3+6*k];
  },d.fuzz,84);

  const eyes=[], lines=[];
  for (const sign of [-1,1]) {
    const side = sign===1?'L':'R';
    const point = (u,v,closed) => {
      const t=sign*(2*u-1), r=(t+1)*.5;
      const arch=Math.sqrt(Math.max(.00005,1-t*t));
      const x=sign*(spacing + 28*eye*t);
      const line = 3+d.eyeY-3*t, top=line+39.8*eye*arch**1.08;
      const bot=line-7*eye*arch**.71;
      const shut=line-6*arch**1.7+(v-.5)*.24;
      const y=closed ? shut : mix(bot,top,v);
      const z=skin(x,y)+.34+(closed?.03:5.4)*arch*Math.sin(v*Math.PI);
      return [vec(x,y,z),'#fffdfa',r,1-clamp((y-line+7*eye)/(47*eye))];
    };
    const shape = closed => patch(38,18,(u,v)=>point(u,v,closed));
    const eyeMesh=mesh(head,'Iris'+side,morph(shape(false),shape(true),'Blink'),m.eye[sign===1?1:0]);
    eyes.push(eyeMesh);
    const lid = closed => {
      // Taper into the outside corner instead of a uniform circular ring.
      const curve = (t,upper) => {
        const p=point(sign===1 ? t:1-t,upper?1:0,closed)[0];
        p.z+=upper ? .01:-.04;
        return p;
      };
      const upper=filament(t=>curve(t,true),
        t=>.23+2.46*Math.sin(Math.PI*t)**.55+.59*t,'#55291a',36,8);
      const waterline=filament(t=>curve(t,false), t=>.1+.43*Math.sin(Math.PI*t), '#e5ab84',28,6);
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
    const bottom=-14-37*smile*k**1.34;
    const y=mix(bottom,top,v);
    return [vec(x,y,skin(x,y)+.38),'#ffffff',u,(-y-10)/(42*smile)];
  };
  mesh(head,'Tongue',patch(32,18,smilePt),m.lip);
  const features=[];
  for (const upper of [0,1]) features.push(filament(t=>smilePt(t,upper)[0],
    t=>(upper?.99:.57)*(.42+Math.sin(Math.PI*t)**.48),upper?'#6f281c':'#8e4026',36,7));
  features.push(filament(t=>vec(0,-10.5+t*13.5,skin(0,-10.5+t*13.5)+.25),
    .52,'#a45c40',12));
  // Soft muzzle pads sit over the top edge of the mouth.
  for (const sign of [-1,1]) {
    features.push(oval(vec(sign*10.6,-5,skin(11,-5)-4.8),[13.6,10.8,8.7],
      (u,t)=>rgb('#ffebce').lerp(rgb('#fff4e6'),t),26,15,
      p=>{p.z-=sign*.22*p.x;p.y-=sign*.155*p.x;}));
  }
  const noseY=5;
  features.push(oval(vec(0,noseY,skin(0,noseY)-.45),[7.3,4.2,5.5],(u,v)=>
    rgb('#652e21').lerp(rgb('#a64d32'),v),(24),14,(p)=>{p.x*=1+p.y*.114;p.z+=p.y*.25;}));
  features.push(oval(vec(-1.8,noseY+2.7,skin(0,noseY)+4.61),[2.35,.65,.35],'#ffd8ab',12,6));
  mesh(head,'Cinnamon',features,m.matte);
  return {eyes,lines};
}
