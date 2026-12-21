// Bake short-range contact shade into vertex colour. This is part of the asset,
// so a GLB importer does not need a screen-space filter or a shadow map.
import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { clamp, vec } from './shape.js';

function joined(meshes) {
  let positions = [],
    index = [];
  const tmp = vec();
  for (const obj of meshes) {
    const g = obj.geometry,
      p = g.attributes.position;
    const start = positions.length / 3;
    for (let i = 0; i < p.count; i++) {
      tmp.fromBufferAttribute(p, i).applyMatrix4(obj.matrixWorld).toArray(positions, positions.length);
    }
    for (const i of g.index.array) index.push(i + start);
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geom.setIndex(index);
  return new MeshBVH(geom);
}

function blur(g, values) {
  const a = g.index.array;
  const sum = new Float32Array(values.length),
    n = new Float32Array(values.length);
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i],
      y = a[i + 1],
      z = a[i + 2];
    sum[x] += values[y] + values[z];
    sum[y] += values[x] + values[z];
    sum[z] += values[x] + values[y];
    n[x] += 2;
    n[y] += 2;
    n[z] += 2;
  }
  for (let i = 0; i < values.length; i++) values[i] = 0.28 * values[i] + (0.72 * sum[i]) / Math.max(n[i], 1);
}

export function bake(root, samples = 30) {
  const solid = [],
    recipients = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (
      !o.name.startsWith('Paw') &&
      !['Cowlick', 'Tongue', 'Cinnamon'].includes(o.name) &&
      !['Silk tips', 'Cocoa', 'Leaf piping'].includes(o.material.name) &&
      !o.name.startsWith('Iris') &&
      !o.name.endsWith('Seams')
    )
      solid.push(o);
    if (
      o.name !== 'Cowlick' &&
      !o.name.endsWith('Pads') &&
      !o.name.startsWith('Iris') &&
      !o.name.startsWith('Lid') &&
      !o.name.endsWith('Ribs') &&
      !o.name.endsWith('Seams') &&
      !o.name.endsWith('Stitch')
    )
      recipients.push(o);
  });
  const tree = joined(solid);
  const ray = new T.Ray(),
    n = vec(),
    tangent = vec(),
    bitangent = vec();
  const normals = new T.Matrix3();
  const dirs = Array.from({ length: samples }, (_, i) => {
    const y = (i + 0.5) / samples,
      a = i * 2.399963;
    return [Math.cos(a) * Math.sqrt(y), Math.sin(a) * Math.sqrt(y), Math.sqrt(1 - y)];
  });
  const radius = 0.105;
  for (const obj of recipients) {
    const g = obj.geometry,
      { position, normal, color } = g.attributes;
    const occlusion = new Float32Array(position.count);
    normals.getNormalMatrix(obj.matrixWorld);
    const tuft = obj.material.name === 'Silk tips';
    for (let i = 0; i < position.count; i += tuft ? 5 : 1) {
      const id = tuft ? i + 2 : i;
      n.fromBufferAttribute(normal, id).applyNormalMatrix(normals);
      ray.origin.fromBufferAttribute(position, id).applyMatrix4(obj.matrixWorld).addScaledVector(n, 0.0012);
      if (Math.abs(n.y) < 0.87) tangent.set(0, 1, 0);
      else tangent.set(1, 0, 0);
      tangent.cross(n).normalize();
      bitangent.crossVectors(n, tangent);
      let sum = 0;
      for (const [x, y, z] of dirs) {
        ray.direction.copy(n).multiplyScalar(z).addScaledVector(tangent, x).addScaledVector(bitangent, y);
        const hit = tree.raycastFirst(ray, T.DoubleSide, 0.0004, radius);
        if (hit) sum += (1 - hit.distance / radius) ** 1.5;
      }
      occlusion.fill(sum / samples, i, i + (tuft ? 5 : 1));
    }
    if (!tuft) {
      blur(g, occlusion);
      blur(g, occlusion);
    }
    for (let i = 0; i < color.count; i++) {
      const strength = obj.name.startsWith('Paw') ? 0.37 : 1.22;
      const ao = clamp(strength * occlusion[i], 0, 0.69);
      color.setXYZ(
        i,
        color.getX(i) * (1 - ao * 0.84),
        color.getY(i) * (1 - ao),
        color.getZ(i) * (1 - ao * 1.06)
      );
    }
  }
}
