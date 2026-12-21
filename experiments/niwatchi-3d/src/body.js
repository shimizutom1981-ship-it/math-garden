import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  angle,
  bell,
  clamp,
  contour,
  frames,
  grid,
  group,
  mesh,
  morph,
  patch,
  power,
  rgb,
  smooth,
  vec,
} from './shape.js';
import { fleece } from './fleece.js';

function trunk(body, m, d) {
  const outline = [
    [0, 28, 0, -2],
    [68, 35, 59, 0],
    [109, 55, 88, 3],
    [130, 91, 101, 4],
    [138, 123, 108, 2],
    [121, 183, 102, 0],
    [104, 232, 89, 1],
    [87, 267, 74, 0],
    [54, 294, 53, 0],
    [4, 313, 3, 0],
  ];
  const surface = (u, v) => {
    const [w, h, depth, z0] = contour(outline, v);
    const a = angle(u);
    const x = (0.18 + w) * Math.sin(a) * d.body;
    const y = h + (18 * bell(x / 31) - 6 * bell((Math.abs(x) - 65) / 42)) * smooth(0.63, 1, 1 - v);
    const z = z0 + (0.18 + depth) * Math.cos(a) * d.chest;
    const c = rgb(d.coat).lerp(rgb(d.shadow), 0.14 + 0.34 * smooth(0.55, 1, 1 - v));
    c.lerp(rgb('#fff4de'), 0.84 * bell(x / 85, (y - 179) / 107) * smooth(0, 66, z));
    return [vec(x, y, z), c, u * 5 + 0.16 * Math.sin(2 * a) * Math.sin(v * 5.2), v * 2.3];
  };
  mesh(body, 'Waist', patch(...grid(d, 78, 48, 46, 26), surface, { wrap: true }), m.fur);
  fleece(
    body,
    'Ruff',
    m.lock,
    surface,
    (p, u, v) => {
      if (v < 0.09 || v > 0.88 || (p.z > 62 && p.y > 176)) return;
      return [0.28 * Math.sin(angle(u)), -1, 18 * d.tuft, 2.1, d.lite ? 4.85 : 3.7];
    },
    d.fuzz * 0.8,
    46
  );
  return surface;
}

function plume(body, m, d) {
  const tail = group(body, 'Plume', 6, 94, -64);
  const profile = [
    [0, 0, 0, 30],
    [43, 0, -38, 46],
    [112, -2, -69, 59],
    [185, 27, -84, 67],
    [236, 78, -80, 77],
    [240, 139, -66, 77],
    [203, 180, -54, 68],
    [151, 177, -48, 61],
    [126, 142, -49, 46],
    [134, 107, -57, 33],
    [150, 93, -70, 18],
    [168, 92, -77, 1],
  ];
  // Guide the inside of the curl through the tight bend without folding
  // one ring of the sweep over the previous one.
  const inside = [
    [0, 30, -10],
    [40, 45, -60],
    [107, 52, -82],
    [149, 78, -86],
    [164, 99, -81],
    [173, 119, -72],
    [171, 128, -66],
    [164, 133, -62],
    [156, 128, -60],
    [153, 111, -64],
    [157, 99, -70],
    [168, 92, -77],
  ];
  const sections = 72;
  const path = frames(
    Array.from({ length: sections + 1 }, (_, i) => {
      const [x, y, z] = contour(profile, i / sections);
      return vec(x * d.tailSpan, y * d.tailHigh, z * d.tailDeep);
    })
  );
  // Interpolate the transported basis so the short fur and the mesh agree.
  function surface(u, t) {
    const i = Math.min(Math.floor(t * sections), sections - 1),
      j = t * sections - i;
    const a = angle(u),
      radius = contour(profile, t)[3] * d.tail;
    const interp = (k) => path[i][k].clone().lerp(path[i + 1][k], j);
    const p = interp('p');
    const f = Math.cos(a),
      q = Math.sin(a);
    const ridges = 1 + 0.022 * Math.cos(9 * a + 10 * t) + 0.016 * Math.sin(17 * a - 14 * t);
    const r = radius * ridges * (1 - 0.225 * smooth(0.44, 0.86, t) * Math.max(0, -q));
    p.addScaledVector(interp('front'), f * r * (0.9 + 0.21 * Math.sin(t * 3))).addScaledVector(
      interp('width'),
      q * r
    );
    if (q < 0) {
      const [x, y, z] = contour(inside, t);
      const weight = (-q) ** 4 * smooth(0.18, 0.38, t) * (1 - smooth(0.78, 0.99, t));
      p.lerp(vec(x * d.tailSpan, y * d.tailHigh, z * d.tailDeep), weight);
    }
    const band = 0.07 * Math.sin(9 * a + t * 10) + 0.06 * Math.sin(17 * a - 14 * t);
    const c = rgb(d.shadow).lerp(rgb(d.coat), clamp(0.08 + t * 0.81 + q * 0.19 + band));
    c.lerp(rgb('#fff6dd'), 0.74 * smooth(0.38, 0.87, t));
    return [p, c, 3 * u + 0.12 * Math.sin(t * 11 + a * 3), t * 5.5];
  }
  mesh(tail, 'Curl', patch(...grid(d, 48, sections, 40, 46), surface, { wrap: true }), m.fur);
  fleece(
    tail,
    'Tassel',
    m.lock,
    surface,
    (p, u, t) => {
      if (t > 0.96 || t < 0.07) return;
      return [0.18 * Math.sin(angle(u) * 4 + 9 * t), 1, 24 * d.tuft, 2.25, d.lite ? 4.5 : 3.1];
    },
    d.fuzz * 1.45,
    162
  );
  return tail;
}

function foot(base, sign, m, d) {
  const name = 'Foot' + (sign > 0 ? 'L' : 'R');
  const pivot = group(base, name, sign * 65, 0, 20);
  pivot.rotation.y = sign * 0.18;
  // Three rounded toes are divisions of one web of skin, never bead meshes.
  const footPatch = patch(
    ...grid(d, 68, 26, 42, 13),
    (u, v) => {
      const a = angle(u),
        b = (v - 0.5) * (Math.PI - 0.002),
        cy = Math.sin(b);
      const r = Math.cos(b) ** 0.79;
      const x = 44 * r * power(Math.sin(a), 0.88);
      const groove = bell((Math.abs(x) - 12.8) / 3.4) * smooth(0.21, 0.94, Math.cos(a));
      const plane = 20.2 + 26.8 * power(cy, 0.89) * (1 - 0.115 * groove);
      const y = Math.max(0, plane);
      const z = 8 + 47 * r * power(Math.cos(a), 0.91) - 6 * groove + 4 * bell((y - 15) / 14);
      const tint = rgb(d.coat).lerp(rgb(d.shadow), 0.2 * (1 - v) + 0.39 * groove);
      const toe = bell((Math.abs(x) - 21) / 7, (z - 24) / 8) + bell(x / 7, (z - 29) / 8);
      if (plane < 0) tint.lerp(rgb('#eaad96'), clamp(toe + bell(x / 16, (z - 6) / 12)));
      return [vec(x, y, z), tint, u * 2, v * 0.63];
    },
    { wrap: true }
  );
  mesh(pivot, name + 'Toes', footPatch, m.fur);
  pivot.scale.setScalar(d.paw);
  return pivot;
}

function arm(body, sign, m, d) {
  const name = 'Paw' + (sign > 0 ? 'L' : 'R');
  const pivot = group(body, name, sign * 85 * d.body, 244, 55 * d.chest);
  // Longitudinal samples: half-width, half-height, reach, rise and wrist angle.
  // The palm pads use these same parametric coordinates in both morph shapes.
  const curled = [
    [0.5, 0.5, -22, -1, 0],
    [25, 25, -7, -12, 0],
    [37, 37, 15, -18, 0.04],
    [39, 38, 33, -10, 0.35],
    [35, 33, 52, 3, 0.21],
    [32, 28, 69, 9, -0.15],
    [29, 22, 82, 8, -0.59],
    [23, 16, 90, 2, -0.86],
    [0.45, 0.38, 96, -6, -0.95],
  ];
  const open = [
    [0.5, 0.5, -22, -1, 0],
    [25, 25, -7, -12, 0],
    [34, 32, 16, -12, 0.15],
    [33, 30, 34, -9, 0.2],
    [31, 27, 53, -5, 0.17],
    [32, 25, 73, -2, 0.08],
    [31, 22, 90, 0, 0],
    [24, 17, 102, 0, 0],
    [0.46, 0.36, 111, 0, 0],
  ];
  const section = (u, v, spread = false) => {
    const [w, h, z, y, pitch] = contour(spread ? open : curled, v);
    const a = angle(u),
      x = w * Math.sin(a);
    const cleft =
      bell((Math.abs(x) - 9.2) / 3.2) *
      smooth(0.52, 0.78, v) *
      (1 - smooth(0.91, 0.998, v)) *
      smooth(-0.61, 0.1, -Math.cos(a));
    const under = h * Math.cos(a) * (1 - 0.11 * cleft);
    const knuckles = spread ? 0 : bell((v - 0.76) / 0.18);
    return vec(
      x,
      y - under * Math.cos(pitch) - 1.85 * cleft,
      z + under * Math.sin(pitch) - 4.25 * cleft + knuckles * 2.25
    );
  };
  const armSurface = (u, v, spread) => {
    const p = section(u, v, spread);
    const cleft = bell((Math.abs(p.x) - 9.2) / 3.1) * smooth(0.56, 0.81, v) * (1 - smooth(0.9, 0.99, v));
    const tint = rgb(d.shadow)
      .lerp(rgb(d.coat), 0.42 + 0.58 * v)
      .multiplyScalar(1 - 0.3 * cleft);
    return [p, tint, 2 * u, 1 - v];
  };
  function fingers(spread) {
    return patch(...grid(d, 60, 36, 32, 20), (u, v) => armSurface(u, v, spread), { wrap: true });
  }
  function pads(spread) {
    const pad = (cu, cv, ru, rv, depth) =>
      patch(
        ...grid(d, 19, 6, 12, 4),
        (s, t) => {
          const r = 1 - t * 0.997,
            a = angle(s);
          const u = cu + r * ru * Math.cos(a),
            v = cv - r * rv * Math.sin(a);
          const p = section(u, v, spread);
          const n = section(u + 0.001, v, spread)
            .sub(section(u - 0.001, v, spread))
            .cross(section(u, v + 0.001, spread).sub(section(u, v - 0.001, spread)))
            .normalize();
          // A tucked fist hides the beans behind the curled fingers.
          const lift = spread ? depth * Math.sqrt(1 - r * r) - 0.78 : -2.45;
          return [p.addScaledVector(n, lift), rgb('#eb8b73').lerp(rgb('#ffad94'), t)];
        },
        { wrap: true, reverse: true }
      );
    const beans = [pad(0.5, 0.59, 0.071, 0.081, 4.8)];
    for (let i = -1; i <= 1; i++)
      beans.push(pad(0.5 + i * 0.103, 0.794 - 0.022 * Math.abs(i), 0.037, 0.047, 3.2));
    return mergeGeometries(beans);
  }
  mesh(pivot, name + 'Fingers', morph(fingers(false), fingers(true), 'Spread'), m.fur);
  mesh(pivot, name + 'Pads', morph(pads(false), pads(true), 'Spread'), m.matte);
  fleece(
    pivot,
    name + 'Fur',
    m.lock,
    armSurface,
    (p, u, v) => {
      if (v > 0.31 || v < 0.13) return;
      return [-0.25 * sign, -1, 12 * d.tuft, 1.75, 2.3];
    },
    d.fuzz * 0.26,
    277
  );
  pivot.rotation.set(-0.155, -sign * 0.436, -sign * 0.52, 'YXZ');
  pivot.scale.setScalar(d.paw);
  return pivot;
}

export function torso(base, body, m, d) {
  const surface = trunk(body, m, d);
  const feet = [-1, 1].map((s) => foot(base, s, m, d));
  const hands = [-1, 1].map((s) => arm(body, s, m, d));
  const tail = plume(body, m, d);
  return { surface, feet, hands, tail };
}
