// Build step only. Every part stays in the coordinate system of its animated
// parent, so the same glTF clips can drive the detailed and small versions.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function shrink(map) {
  const small = document.createElement('canvas');
  small.width = small.height = map.image.width / 2;
  const ctx = small.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(map.image, 0, 0, small.width, small.height);
  // A neutral texel carries the vertex colours of the hair tips and ribs.
  // UVs point at its centre. The density of the pattern hides it on the host.
  if (map.name === 'Comb' || map.name === 'Cuticle') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 1, 1);
  }
  map.image = small;
  map.needsUpdate = true;
}

// Follow the same procedural flow and baked tint as the long locks. One
// tapered triangle starts just inside the coat and reaches the original tip.
// This allows more individual tufts along a silhouette at phone resolution.
function trimTufts(g) {
  const count = g.attributes.position.count / 5;
  for (const [name, attr] of Object.entries(g.attributes)) {
    const out = new T.BufferAttribute(new Float32Array(9 * count), 3);
    const p = new T.Vector3(),
      q = new T.Vector3();
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 2; j++) {
        p.fromBufferAttribute(attr, i * 5 + j);
        q.fromBufferAttribute(attr, i * 5 + j + 2);
        p.lerp(q, 0.39);
        if (name === 'normal') p.normalize();
        if (name === 'position') {
          // A single taper should still catch light at the same width halfway up.
          q.fromBufferAttribute(attr, i * 5 + 1 - j);
          p.addScaledVector(q.sub(p), -0.12);
        }
        out.setXYZ(i * 3 + j, p.x, p.y, p.z);
      }
      out.copyAt(i * 3 + 2, attr, i * 5 + 4);
    }
    g.setAttribute(name, out);
  }
  g.setIndex(Array.from({ length: count * 3 }, (_, i) => i));
}

export function compact(root) {
  const maps = new Set();
  root.traverse((obj) => {
    if (obj.material?.name === 'Silk tips') trimTufts(obj.geometry);
    const map = obj.material?.map;
    if (map && !map.name.startsWith('Hazel') && map.name !== 'Peach') maps.add(map);
  });
  for (const map of maps) shrink(map);
  root.updateMatrixWorld(true);
  const find = (name) => root.getObjectByName(name);
  function cluster(anchor, ...details) {
    const dst = find(anchor);
    const template = dst.geometry;
    const inverse = dst.matrixWorld.clone().invert();
    const neutral = 0.5 / dst.material.map.image.width;
    const sources = [template];
    for (const name of details) {
      const src = find(name),
        g = src.geometry;
      if (src.morphTargetInfluences || (src.material.map && src.material.map !== dst.material.map))
        throw Error('Incompatible attachment ' + name);
      if (src.parent !== dst.parent) g.applyMatrix4(inverse.clone().multiply(src.matrixWorld));
      const count = g.attributes.position.count;
      if (!src.material.map)
        g.setAttribute('uv', new T.BufferAttribute(new Float32Array(count * 2).fill(neutral), 2));
      // Hair on the wrist moves with the arm but stays still as the palm opens.
      g.morphTargetsRelative = template.morphTargetsRelative;
      for (const [key, attrs] of Object.entries(template.morphAttributes)) {
        g.morphAttributes[key] = attrs.map(
          (a) => new T.BufferAttribute(new Float32Array(count * a.itemSize), a.itemSize)
        );
      }
      sources.push(g);
      src.removeFromParent();
    }
    dst.geometry = mergeGeometries(sources);
    if (!dst.geometry) throw Error('Could not merge ' + anchor);
    dst.geometry.morphTargetsRelative = template.morphTargetsRelative;
    for (const [key, attrs] of Object.entries(template.morphAttributes))
      attrs.forEach((a, i) => {
        dst.geometry.morphAttributes[key][i].name = a.name;
      });
  }
  cluster('Waist', 'Ruff');
  cluster('Cowlick', 'Whiskers');
  cluster('Curl', 'Tassel');
  for (const side of ['R', 'L']) {
    cluster('Paw' + side + 'Fingers', 'Paw' + side + 'Fur');
    cluster('Ear' + side + 'Blade', 'Ear' + side + 'Ribs');
  }
  cluster('Shoot', 'SproutRBlade', 'SproutRRibs', 'SproutLBlade', 'SproutLRibs');
  for (const side of ['R', 'L']) find('Sprout' + side).removeFromParent();
}
