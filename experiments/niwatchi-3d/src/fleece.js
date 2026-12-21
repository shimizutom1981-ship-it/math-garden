import * as T from 'three';
import { clamp, finishGeometry, mesh, sequence, vec } from './shape.js';

// Short, curved tufts. Root, spine and both lip normals follow the host surface.
// The face mask and flow field belong to the particular body part.
export function fleece(parent, name, material, surface, flow, count, seed) {
  const rand = sequence(seed);
  const positions = [], colors = [], normals = [], index = [];
  const at = (u, v) => surface(u, clamp(v, .002, .998))[0];
  for (let i=0; i<count; i++) {
    const u=rand(), v=.03+rand()*.94;
    const [p,c] = surface(u,v);
    const style = flow(p, u, v);
    if (!style) continue;
    const [du, dv, length, breadth, lift] = style;
    const across = at(u+.001,v).sub(at(u-.001,v)).normalize();
    const up = at(u,v+.001).sub(at(u,v-.001)).normalize();
    const normal = across.clone().cross(up).normalize();
    const dir = up.multiplyScalar(dv).addScaledVector(across,du+.4*(rand()-.5)).normalize();
    const side = dir.clone().cross(normal).normalize();
    const len = length*(.55+rand()*.7), w=breadth*(.4+rand()*.6);
    const bend = (rand()-.5)*w*2.1;
    const light=.79+rand()*.25;
    const base=positions.length/3;
    const write = (t, edge, height, bright) => {
      const q=p.clone().addScaledVector(dir,t*len)
        .addScaledVector(side,edge*w+bend*t*t).addScaledVector(normal, height);
      q.toArray(positions, positions.length);
      const n=normal.clone().addScaledVector(side,edge*.16).addScaledVector(dir,t*.14).normalize();
      n.toArray(normals,normals.length);
      c.clone().multiplyScalar(light*bright).toArray(colors,colors.length);
    };
    write(0,-.65,-1.2,.88);
    write(0, .65,-1.2,.89);
    write(.46,-.66,lift*.48,.96);
    write(.46, .66,lift*.48,1.04);
    write(1,0,lift*(.7+.45*rand()),1.14);
    index.push(base,base+1,base+2, base+1,base+3,base+2, base+2,base+3,base+4);
  }
  const g=finishGeometry(positions,colors,null,index);
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  mesh(parent,name,g,material);
}
