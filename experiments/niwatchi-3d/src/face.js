import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { angle, bell, clamp, filament, mesh, mix, morph, oval, patch, rgb, smooth, vec } from './shape.js';
import { fleece } from './fleece.js';

export function face(head, m, d) {
  const { faceWidth: w, headHeight: h, headDepth: depth, spacing, eye, smile } = d;
  const axes = y => {
    const t = clamp(y/h,-1,1), c = Math.sqrt(1-t*t);
    return [w*c**.88*(1-.127*t+.074*bell((t+.28)/.28)), depth*c**.89*(1-.08*t)];
  };
  // The eyes sit in shallow sockets. Two upper lips and the bridge are
  // deformations of the skull itself, including when seen edge-on.
  const topLip=t=>-9.7-5.9*Math.sin(clamp(Math.abs(t))*2.5)**.86;
  function muzzle(x,y) {
    const a=Math.abs(x), bottom=topLip(a/(22*smile));
    return bell(((a-10)/16)**2, (y+5)/11)*smooth(bottom-3,bottom+5,y)*(1-smooth(23,32,a));
  }
  function relief(x, y) {
    const a=Math.abs(x);
    return 14*bell(x/48,(y+6)/30) + 7.5*muzzle(x,y) + 3.1*bell(x/13,(y-4)/10)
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
      tint.lerp(rgb('#c57645'), .54*bell((a-spacing)/35,(y-18)/25));
      tint.lerp(rgb('#fff6e6'),.96*muzzle(x,y));
      tint.lerp(rgb('#ff665c'), d.blush*bell((a-74)/31,(y+21)/17));
      tint.lerp(rgb('#fa8f64'),.26*bell((a-17)/24,(y+30)/17));
    }
    return [vec(x,y,z),tint, u*6 + .18*Math.sin(q*2)*Math.sin(v*4.5), (1-v)*2.55];
  };
  mesh(head,'Cheeks',patch(166,94,skull,{wrap:true}),m.fur);
  fleece(head,'Whiskers',m.lock,skull,(p,u,v)=>{
    if (v<.14 || (p.z>0 && Math.abs(p.x)<96 && p.y<53 && p.y>-65)) return;
    const k = bell((p.y+18)/44);
    const fringe = Math.sin(angle(u)*2)*k;
    if (p.y>59 && p.z>0) return [Math.sin(angle(u))*1.4,1,15*d.tuft,1.9,4.7];
    if (p.z>0 && p.y>-5) return [Math.sign(p.x)*1.2,.53,21*d.tuft,2.3,7.4];
    return [fringe*.88, -.68, (12+13*k)*d.tuft, 2.2, 3+6*k];
  },d.fuzz,84);

  const eyes=[], lines=[];
  for (const sign of [-1,1]) {
    const side = sign===1?'L':'R';
    const point = (u,v,closed) => {
      const t=sign*-Math.cos(Math.PI*u), r=(t+1)*.5;
      const arch=Math.sqrt(Math.max(.00005,1-t*t));
      const x=sign*(spacing + 27.6*eye*t);
      const line = 3+d.eyeY-3.6*t, top=line+39.3*eye*arch**.90;
      const bot=line-7*eye*arch**.85;
      const shut=line-6*arch**1.7+(v-.5)*.24;
      const y=closed ? shut : mix(bot,top,v);
      const z=skin(x,y)+.28+(closed?.03:5.7)*arch*Math.sin(v*Math.PI);
      return [vec(x,y,z),'#fffdfa',r,1-clamp((y-line+7*eye)/(47*eye))];
    };
    const shape = closed => patch(38,18,(u,v)=>point(u,v,closed));
    const eyeMesh=mesh(head,'Iris'+side,morph(shape(false),shape(true),'Blink'),m.eye[sign===1?1:0]);
    eyes.push(eyeMesh);
    const lid = closed => {
      // Form an inset band normal to the curve, with both edges sunk into the
      // skin. It is one-sided, so there is no stray line behind the far cheek.
      const band=upper=>patch(44,6,(u,v)=>{
        const pt=t=>point(clamp(t),upper?1:0,closed)[0];
        const center=pt(u);
        const {x:dx,y:dy}=pt(u+.002).sub(pt(u-.002)).normalize();
        const f=Math.sin(Math.PI*u)**.72;
        const outer=sign>0?u:1-u;
        const width=upper?(.49+3.38*f+.48*outer):(.19+.60*f);
        const off=width*(2*v-1);
        const x=center.x-off*dy, y=center.y+off*dx;
        const raise=upper?(.14+1.26*Math.sin(v*Math.PI)):(.13+.25*Math.sin(v*Math.PI));
        const z=skin(x,y)+raise*(.36+.64*f)-.39*(2*v-1)**6;
        const shade=upper ? rgb('#46211c').lerp(rgb('#ae5f34'),.51*v*v) : rgb('#d99467');
        return [vec(x,y,z),shade];
      });
      return mergeGeometries([band(true),band(false)]);
    };
    lines.push(mesh(head,'Lid'+side,morph(lid(false),lid(true),'Blink'),m.lash));
  }
  const smilePt=(u,v) => {
    const t=2*u-1, x=22*smile*t, k=Math.sqrt(Math.max(.0001,1-t*t));
    const top=topLip(t);
    const bottom=-14-37*smile*k**1.34;
    const y=mix(bottom,top,v);
    return [vec(x,y,skin(x,y)+.72),'#ffffff',u,(-y-10)/(42*smile)];
  };
  mesh(head,'Tongue',patch(32,18,smilePt),m.lip);
  const features=[];
  for (const upper of [0,1]) features.push(filament(t=>smilePt(t,upper)[0],
    t=>(upper?.99:.57)*(.42+Math.sin(Math.PI*t)**.48),upper?'#6f281c':'#8e4026',36,7));
  features.push(filament(t=>vec(0,-10.5+t*13.5,skin(0,-10.5+t*13.5)+.25),
    .52,'#a45c40',12));
  const noseY=7.4;
  features.push(oval(vec(0,noseY,skin(0,noseY)-.75),[7.75,4.75,5.6],(u,v)=>
    rgb('#652e21').lerp(rgb('#a64d32'),v),(24),14,(p)=>{p.x*=1+p.y*.114;p.z+=p.y*.25;}));
  features.push(oval(vec(-1.8,noseY+2.7,skin(0,noseY)+4.39),[2.35,.65,.35],'#ffd8ab',12,6));
  mesh(head,'Cinnamon',features,m.matte);
  return {eyes,lines};
}
