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

export function compact(root) {
  const maps = new Set();
  root.traverse((obj) => {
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
