// The original game owns the silhouettes, patterns and gradients. Sample their
// alpha as geometry, retaining a higher-resolution colour map for the seams.
import * as T from 'three';

export async function pattern(id, part) {
  const art = FlowerArt.icon(id);
  const [, , width, height] = art
    .match(/viewBox="([^"]+)"/)[1]
    .split(' ')
    .map(Number);
  const defs = document.querySelector('#fl-gold').parentNode.outerHTML;
  const canvas = document.createElement('canvas');
  const scale = 3;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let body = FlowerArt.piece(id);
  if (part) {
    const parsed = new DOMParser().parseFromString(
      '<svg xmlns="http://www.w3.org/2000/svg">' + body + '</svg>',
      'image/svg+xml'
    );
    parsed.querySelector(part === 'hood' ? '[data-jumper]' : '[data-hood]').remove();
    body = parsed.documentElement.innerHTML;
  }
  // Replace the old, drawn temples with real side pieces.
  body = body.replaceAll(/<path d="M24 35L8 27"[^>]*\/>/g, '');
  const image = new Image();
  image.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        canvas.width +
        '" height="' +
        canvas.height +
        '" viewBox="-10 -10 ' +
        width +
        ' ' +
        height +
        '">' +
        defs +
        body +
        '</svg>'
    );
  await image.decode();
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const index = (x, y) => 4 * (Math.floor((y + 10) * scale) * canvas.width + Math.floor((x + 10) * scale));
  const alpha = (x, y) => data[index(x, y) + 3] || 0;
  const colour = (x, y) => {
    const i = index(x, y);
    return new T.Color().setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, T.SRGBColorSpace);
  };
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return { width, height, map, alpha, colour, uv: (x, y) => [(x + 10) / width, 1 - (y + 10) / height] };
}

export function surface(parent, geo, style) {
  const material = new T.MeshStandardMaterial({
    roughness: 0.61,
    metalness: 0.04,
    side: T.DoubleSide,
    ...style,
  });
  const m = new T.Mesh(geo, material);
  parent.add(m);
  return m;
}

export function fabric(parent, positions, uv, indices, print, style = {}) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return surface(parent, g, { map: print.map, alphaTest: 0.22, ...style });
}

// Distance to the nearest cut in the pattern, including internal cutouts.
// Two sweeps with orthogonal and diagonal neighbours give rounded edges.
function distance(mask, stride) {
  for (const dir of [1, -1]) {
    for (let i = dir > 0 ? 0 : mask.length - 1; i >= 0 && i < mask.length; i += dir) {
      if (!mask[i]) continue;
      const prev = i - dir * stride;
      mask[i] = Math.min(
        mask[i],
        1 + Math.min(mask[i - dir], mask[prev]),
        Math.SQRT2 + Math.min(mask[prev - 1], mask[prev + 1])
      );
    }
  }
}

// Two contoured surfaces with stitched edges. Neighbouring cells share
// vertices, including on the inner edge of an open frame or hood.
export function relief(parent, print, shape, { step = 1.35, cut = 78, style = {} } = {}) {
  const w = Math.ceil(print.width / step) + 2,
    h = Math.ceil(print.height / step) + 2;
  const mask = new Float32Array(w * h);
  const xy = (i, j) => [(i - 1) * step - 10, (j - 1) * step - 10];
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++) {
      const [x, y] = xy(i + 0.5, j + 0.5);
      if (print.alpha(x, y) > cut) mask[i + j * w] = w + h;
    }
  distance(mask, w);
  const pos = [],
    uv = [],
    idx = [],
    cache = new Int32Array(w * h).fill(-1);
  function corner(k) {
    if (cache[k] >= 0) return cache[k];
    const i = k % w,
      j = Math.floor(k / w);
    const [x, y] = xy(i, j);
    const near = [mask[k], mask[k - w], mask[k - 1], mask[k - w - 1]];
    const d = (step * near.reduce((s, n) => s + n, 0)) / 4;
    // Pull boundary texture samples slightly inwards to colour the edge.
    let u = 0,
      v = 0;
    if (near.includes(0)) {
      const n = near.indexOf(Math.max(...near));
      u = (n < 2 ? 1 : -1) * step * 0.47;
      v = (n % 2 ? -1 : 1) * step * 0.47;
    }
    cache[k] = pos.length / 3;
    for (const side of [1, -1]) {
      pos.push(...shape(x, y, d, side));
      uv.push(...print.uv(x + u, y + v));
    }
    return cache[k];
  }
  const edge = (a, b) => idx.push(a, b, b + 1, a, b + 1, a + 1);
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++) {
      const k = i + w * j;
      if (!mask[k]) continue;
      const a = corner(k),
        b = corner(k + 1),
        c = corner(k + w + 1),
        d = corner(k + w);
      idx.push(a, d, b, b, d, c, a + 1, b + 1, d + 1, b + 1, c + 1, d + 1);
      if (!mask[k - w]) edge(a, b);
      if (!mask[k + 1]) edge(b, c);
      if (!mask[k + w]) edge(c, d);
      if (!mask[k - 1]) edge(d, a);
    }
  if (!idx.length) throw Error('Empty pattern for ' + parent.name);
  // Round the stair steps of the sampled cut, keeping printed UVs fixed.
  for (let pass = 0; pass < 3; pass++) {
    const sum = new Float32Array(pos.length),
      counts = new Uint8Array(pos.length / 3);
    for (let i = 0; i < idx.length; i++) {
      const a = idx[i],
        b = idx[i % 3 === 2 ? i - 2 : i + 1];
      counts[a]++;
      for (let j = 0; j < 3; j++) sum[3 * a + j] += pos[3 * b + j];
    }
    for (let i = 0; i < pos.length; i++) pos[i] = 0.52 * pos[i] + (0.48 * sum[i]) / counts[Math.floor(i / 3)];
  }
  return fabric(parent, pos, uv, idx, print, style);
}
