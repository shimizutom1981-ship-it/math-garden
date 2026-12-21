import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { sculpt } from './model.js';
import { bake } from './occlusion.js';
import { compact } from './mobile.js';

export function prepare(id, samples = 30) {
  const rig = sculpt(id);
  const { root } = rig;
  bake(root, samples);
  if (id === 'C-lite') compact(root);
  // glTF accepts normalized RGBA8. Drop texture coordinates only on parts
  // without a sampler, and quantize tint after (not during) ambient shading.
  root.traverse((node) => {
    if (!node.isMesh) return;
    const g = node.geometry;
    if (!node.material.map) g.deleteAttribute('uv');
    const c = g.attributes.color;
    const packed = new T.Uint8BufferAttribute(new Uint8Array(c.count * 4), 4, true);
    for (let i = 0; i < c.count; i++)
      packed.setXYZW(i, Math.min(1, c.getX(i)), Math.min(1, c.getY(i)), Math.min(1, c.getZ(i)), 1);
    g.setAttribute('color', packed);
  });
  root.userData = { character: 'にわっち', form: 'わかばの しっぽ', level: 5, design: id };
  return rig;
}

export async function exportGLB(rig, animations) {
  const exporter = new GLTFExporter();
  return exporter.parseAsync(rig.root, { binary: true, trs: true, animations });
}
