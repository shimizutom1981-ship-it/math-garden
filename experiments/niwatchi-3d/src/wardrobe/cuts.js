import * as T from 'three';
import { surface, relief, fabric } from './fabric.js';

const tau = Math.PI * 2;
const clamp = T.MathUtils.clamp;
const puff = (d, r) => Math.sqrt(1 - Math.pow(1 - clamp(d / r, 0, 1), 2));
const gold = '#edb85c';
function bead(parent, x, y, z, w, h, t, color) {
  const m = surface(parent, new T.SphereGeometry(1, 40, 24), { color });
  m.scale.set(w, h, t);
  m.position.set(x, y, z);
  return m;
}
function cord(parent, points, r, color, closed = false) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => new T.Vector3(...p)),
    closed
  );
  return surface(parent, new T.TubeGeometry(path, 64, r, 10, closed), {
    color,
    roughness: 0.42,
    metalness: 0.18,
  });
}
const around = (fn) => Array.from({ length: 40 }, (_, i) => fn((i * tau) / 40));

// A headband seats the cap between the two leaf bases. Tiaras are open,
// soft caps are domed and brimmed designs carry a separate oval brim.
const open = new Set([
  'crown',
  'rainbowcrown',
  'roseTiara',
  'cometHat',
  'coralCrown',
  'flower',
  'poppy',
  'pearlVeil',
]);
const brim = {
  moonWitch: '#544578',
  silkHat: '#334e87',
  sunBonnet: '#eab865',
  straw: '#d7a347',
  archedHat: '#60a267',
  saucer: '#8a9cd2',
};
export function hat(g, p, id) {
  const narrow = open.has(id),
    tall = ['moonWitch', 'silkHat', 'macaronHat', 'potionCap'].includes(id);
  const scale = narrow ? 1.58 : 1.65;
  const base = 80;
  const hue = narrow ? gold : p.alpha(60, 55) > 120 ? p.colour(60, 55) : '#c7895c';
  cord(
    g,
    around((t) => [76 * Math.sin(t), base + 3 * Math.cos(t), 15 + 74 * Math.cos(t)]),
    5,
    hue,
    true
  );
  if (brim[id]) bead(g, 0, base + 9, 15, 96, 8, 97, brim[id]);
  if (id === 'cap' || id === 'rainVisor')
    bead(g, 0, base + 3, 86, 71, 6, 52, id === 'cap' ? '#6baf57' : '#80dacf');
  relief(
    g,
    p,
    (x, y, d, s) => {
      const a = (x - 60) * scale;
      const bend = Math.sqrt(Math.max(0.05, 1 - (a / 101) ** 2));
      const height = (78 - y) * (tall ? 1.68 : 1.46);
      const round = puff(d, 32);
      const centre = narrow ? 12 + 75 * bend : 20 + 15 * bend;
      const depth = narrow ? 2 + 10 * puff(d, 12) : 1 + 64 * round;
      return [a, base + height, centre + s * depth];
    },
    { step: 1.16 }
  );
}
export function bow(g, p, id, suit) {
  const size = suit ? 0.97 : 1.07;
  relief(
    g,
    p,
    (x, y, d, s) => [(x - 50) * size, (42 - y) * size, s * (1.6 + 12 * puff(d, 14)) - 0.004 * (x - 50) ** 2],
    { step: 1 }
  );
  bead(g, 0, 0, -12, 12, 9, 13, gold);
  if (suit) g.position.set(130, 66, 78);
  else g.position.set(36, 67, 8);
  g.rotation.set(-0.1, 0.28, -0.26);
}
export function eyes(g, p, id, suit, model) {
  const iris = (name) =>
    new T.Box3()
      .setFromBufferAttribute(model.getObjectByName(name).geometry.attributes.position)
      .getCenter(new T.Vector3());
  const l = iris('IrisL'),
    r = iris('IrisR');
  const cy = (l.y + r.y) / 2,
    scale = (l.x - r.x) / 70;
  const mark = ['foxFace', 'whiskers'].includes(id);
  const z = (x) => (id === 'foxFace' ? 129 : 135) - (suit ? 0.00105 : mark ? 0.00365 : 0.00245) * x * x;
  if (!mark && id !== 'monocle') {
    for (const sign of [-1, 1]) {
      const width = suit ? 163 : 136;
      const start = id === 'visor' ? 103 : 92;
      cord(
        g,
        [
          [start, 2, z(start)],
          [start + 10, 5, z(start) - 6],
          [width - 22, 9, suit ? 111 : 81],
          [width - 9, 15, 52],
          [width, 21, 8],
          [width - 6, 18, -18],
          [width - 19, 8, -37],
        ].map(([x, y, v]) => [x * sign, cy + y, v]),
        id === 'diver' ? 6 : 3.7,
        id === 'roundLens' ? '#49677f' : '#735448'
      );
      bead(g, start * sign, cy + 2, z(start), 5.5, 5.5, 5.5, gold);
    }
  }
  relief(
    g,
    p,
    (x, y, d, s) => {
      const a = (x - 84) * scale;
      return [a, cy + (40 - y) * scale, z(a) + s * (1 + 3.6 * puff(d, 4))];
    },
    { step: 0.86, cut: 62, style: { roughness: 0.35 } }
  );
}
export function badge(g, p, id, clothed) {
  const depth = clothed ? 135 : id === 'star' ? 116 : 119;
  const bib = ['star', 'butterfly', 'bouquet'].includes(id);
  if (!bib)
    cord(
      g,
      around((t) => [103 * Math.sin(t), 247 - 24 * Math.cos(t), depth * 0.79 * Math.cos(t)]),
      3.2,
      gold,
      true
    );
  relief(
    g,
    p,
    (x, y, d, s) => {
      const a = (x - 60) * (bib ? 0.99 : 1.33);
      return [a, 237 - 1.33 * y, depth - 0.0039 * a * a + 4 * Math.sin(y / 30) + s * (1.5 + 6 * puff(d, 10))];
    },
    { step: 1.03 }
  );
}
export const capes = new Set(['velvet', 'wizard', 'nightCape', 'waveCape', 'heroCape', 'petalCape']);
export function back(g, p, id) {
  const cape = capes.has(id);
  // Bend the two halves behind the shoulders. Leave room at the centre for
  // the tail root, turning the hem out over the hips for long capes.
  relief(
    g,
    p,
    (x, y, d, s) => {
      const a = (x - 115) * (cape ? 2 : 2.79);
      const b = cape ? 319 - y * 1.94 : 266 + (78 - y) * 1.92;
      let z = cape
        ? -127 + Math.pow(a / 21, 2) - 28 * Math.cos((x - 115) * 0.11) - 0.27 * (y - 68)
        : -100 + Math.min(92, 0.39 * Math.abs(a)) + 10 * Math.sin(y / 30);
      return [a, b, z + s * (2.6 + (id === 'jetpack' ? 37 : cape ? 6 : 13) * puff(d, 16))];
    },
    { step: 1.85 }
  );
  cord(
    g,
    [
      [-77, 223, -55],
      [-49, 225, -95],
      [0, 227, -105],
      [49, 225, -95],
      [77, 223, -55],
    ],
    9,
    gold
  );
}
export function hand(g, p, id) {
  const large = ['basket', 'bucket', 'book', 'shield', 'sprinkler', 'acornPipe', 'harp'].includes(id);
  const grip =
    { basket: 43, bucket: 40, sprinkler: 64, book: 51, shield: 58, harp: 58, acornPipe: 57 }[id] ?? 88;
  const width = large ? 1.18 : 1.44;
  const size = large ? 29 : 19;
  relief(g, p, (x, y, d, s) => [(x - 60) * width, (grip - y) * 1.43, s * (1.8 + size * puff(d, 19))], {
    step: 1.06,
  });
  // Offset from the wrist pivot to the curled fingers. The prop follows the
  // paw rather than being pinned to a pixel in a front view.
  const grasp = ['basket', 'bucket', 'sprinkler'].includes(id);
  g.position.set(grasp ? -18 : -21, -2, grasp ? 88 : large ? 96 : 79);
  g.rotation.set(0.06, -0.47, large ? -0.4 : 0.13, 'YXZ');
}
export function glow(g, p) {
  relief(
    g,
    p,
    (x, y, d, s) => [
      (x - 100) * 3.52,
      296 + (100 - y) * 3.32,
      -199 + 88 * Math.cos(0.035 * x) * Math.sin(0.039 * y) + s * (2 + 8 * puff(d, 6)),
    ],
    { step: 1.39, cut: 53, style: { emissive: 0x603616, emissiveIntensity: 0.35 } }
  );
}

const gowns = new Set([
  'ballGown',
  'roseGown',
  'ballet',
  'spellRobe',
  'dewSkirt',
  'budGown',
  'nightBall',
  'cakeGown',
  'mermaid',
  'waveDress',
  'coralDance',
  'rainDress',
  'cloudSkirt',
  'kimono',
  'orbitGown',
  'tulipDress',
  'sunflower',
  'wisteria',
  'lotus',
  'saturnSash',
]);
const profile = [
  [28, 68, 60],
  [39, 104, 83],
  [58, 129, 109],
  [90, 144, 120],
  [124, 149, 128],
  [181, 134, 122],
  [232, 115, 105],
  [268, 100, 91],
  [299, 60, 57],
];
function section(y) {
  let i = 1;
  while (i < profile.length - 1 && profile[i][0] < y) i++;
  const [a, w, d] = profile[i - 1],
    [b, w1, d1] = profile[i];
  const t = clamp((y - a) / (b - a), 0, 1);
  return [w + (w1 - w) * t, d + (d1 - d) * t];
}
// Pick the continuous centre of the garment, ignoring the flat sleeve
// extensions in the 2D illustration. Extend its dyes around the back.
function swatch(p, cx, y) {
  let row = y;
  for (let j = 0; j <= 15 && p.alpha(cx, row) < 160; j++) row = y + (j % 2 ? 1 : -1) * Math.ceil(j / 2);
  let w = 0;
  while (w < cx - 1 && p.alpha(cx + w, row) > 155 && p.alpha(cx - w, row) > 155) w++;
  return [Math.max(1, w - 1.35), row];
}
// Unwrap the bodice and skirt around the entire body. Near the side seams
// blend to a woven back panel in the local fabric colour. Avoid mirroring
// faces, pockets, buttons and lettering onto the back of an outfit.
function panel(p, cx, start, end) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  const source = p.map.image,
    scale = source.width / p.width;
  const rows = Array.from({ length: canvas.height }, (_, j) => {
    const [radius, y] = swatch(p, cx, start + ((end - start) * j) / (canvas.height - 1));
    return [Math.max(1, radius - 2.8), y];
  });
  const colors = rows.map(([r, y]) => {
    const dye = new T.Color(0, 0, 0);
    for (const a of [0.47, 0.58, 0.67, 0.73, 0.8])
      for (const s of [-1, 1]) dye.add(p.colour(cx + s * r * a, y));
    return dye.multiplyScalar(0.1);
  });
  for (let j = 0; j < canvas.height; j++) {
    const [r, y] = rows[j];
    const base = new T.Color(0, 0, 0);
    for (let k = -5; k <= 5; k++) base.add(colors[clamp(j + k, 0, colors.length - 1)]);
    const hex = '#' + base.multiplyScalar(1 / 11).getHexString();
    ctx.fillStyle = hex;
    ctx.fillRect(0, j, canvas.width, 1);
    ctx.drawImage(source, (cx + 10 - r) * scale, (y + 10) * scale, 2 * r * scale, 1, 192, j, 384, 1);
    for (const side of [-1, 1]) {
      const gradient = ctx.createLinearGradient(384 + side * 141, 0, 384 + side * 191, 0);
      gradient.addColorStop(0, hex + '00');
      gradient.addColorStop(1, hex);
      ctx.fillStyle = gradient;
      ctx.fillRect(side === 1 ? 525 : 192, j, 51, 1);
    }
  }
  p.map.image = canvas;
  p.map.needsUpdate = true;
}
export function dress(g, p, id, suit = false) {
  const gown = gowns.has(id),
    short = ['ballet', 'dewSkirt', 'cloudSkirt'].includes(id);
  const hem = short ? 92 : gown ? 46 : suit ? 38 : 57;
  const cx = suit ? 90 : 80;
  const start = suit ? 132 : 14,
    end = suit ? 203 : 97;
  const colour = p.colour(cx + 23, suit ? 142 : 28);
  panel(p, cx, start, end);
  const pos = [],
    uv = [],
    idx = [];
  const n = 96,
    m = 54;
  const loops = [];
  for (let j = 0; j <= m; j++) {
    const v = j / m,
      y = 273 + (hem - 273) * v;
    const [w, d] = section(y),
      k = clamp((v - 0.47) / 0.53, 0, 1);
    const loop = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * tau;
      const wave = Math.cos(14 * a);
      const flare = gown ? k * (short ? 43 : 63) + k * k * (7 * wave - 3) : suit ? 0 : k * 5;
      const point = [
        (w + flare) * Math.sin(a),
        y + (gown ? 2 * k * k * wave : 0),
        (d + 0.78 * flare) * Math.cos(a),
      ];
      pos.push(...point);
      loop.push(point);
      const u = Math.cos(a) >= 0 ? 0.5 + 0.25 * Math.sin(a) : i / n;
      uv.push(u, 1 - v);
      const q = i + j * (n + 1);
      if (i < n && j < m) idx.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2);
    }
    loops.push(loop.slice(0, -1));
  }
  fabric(g, pos, uv, idx, p, { alphaTest: 0, roughness: 0.82 });
  for (const row of [0, m]) cord(g, loops[row], gown ? 4 : 3, suit ? colour : '#ffdfac', true);
  if (gown) cord(g, loops[25], 5, gold, true);
}
export function hood(g, p) {
  const colour = p.colour(113, 36);
  // Back of the hood. An open cap faces the muzzle; the decorated front
  // overlaps its lip and leaves the original mask opening clear.
  const shell = surface(g, new T.SphereGeometry(1, 64, 40, 0, tau, 0.92, Math.PI - 0.92), { color: colour });
  shell.scale.set(164, 144, 142);
  shell.rotation.x = Math.PI / 2;
  shell.position.set(0, 2, -8);
  // Soft facing between the printed edge and the curved forehead/cheeks.
  cord(
    g,
    around((t) => [120 * Math.sin(t), 76 * Math.cos(t) - 4, 80 - 7 * Math.cos(t)]),
    13,
    colour,
    true
  );
  relief(
    g,
    p,
    (x, y, d, s) => {
      const a = (x - 90) * 2.07,
        b = (94 - y) * 1.92;
      const r = Math.sqrt((a / 166) ** 2 + (b / 145) ** 2);
      const z = 22 + 105 * Math.sqrt(Math.max(0, 1 - r * r));
      return [a, b, z + s * (5 + 16 * puff(d, 16))];
    },
    { step: 1.53 }
  );
}
