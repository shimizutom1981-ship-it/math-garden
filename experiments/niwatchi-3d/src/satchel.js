import {
  angle,
  clamp,
  contour,
  filament as sweep,
  grid,
  group,
  mesh,
  mix,
  oval,
  patch,
  power,
  rgb,
  vec,
} from './shape.js';

const hide = '#bd673a',
  border = '#86401f',
  trim = '#e79957',
  thread = '#ffcf8a';
const brass = '#ffba32';
function threadwork(d) {
  const filament = (path, radius, tint, steps = 18, sides = 6) =>
    sweep(path, radius, tint, ...grid(d, steps, sides, Math.ceil(steps / 2), sides > 6 ? 4 : 3));
  const stitch = (path, n, radius = 0.65) =>
    Array.from({ length: n }, (_, i) =>
      filament((t) => path((i + 0.16 + t * 0.58) / n), radius, thread, 2, 4)
    );
  return { filament, stitch };
}

// The flap, front gusset, piping, lock and stitches move together on the hip.
function pocket(bag, m, d, { filament, stitch }) {
  const leather = [],
    edges = [],
    gold = [];
  const perimeter = (u, width, height, cy, z) => {
    const a = angle(u),
      x = power(Math.sin(a), 0.44),
      y = power(-Math.cos(a), 0.46);
    return vec(x * width * (1 - 0.047 * y), cy + height * y, z + 2 * (1 - x * x));
  };
  function pillow(w, h, cy, cz, depth, shade) {
    leather.push(
      patch(
        ...grid(d, 56, 16, 28, 8),
        (u, t) => {
          const phi = (t - 0.5) * (Math.PI - 0.0001);
          const k = Math.cos(phi) ** 0.34,
            z = cz + depth * power(Math.sin(phi), 0.47);
          const p = perimeter(u, k * w, k * h, cy, z);
          p.z += Math.sin(phi) * (1 - k) * 1.3;
          return [p, rgb(shade).lerp(rgb(border), 0.31 * Math.cos(phi) ** 2), p.x / 60, p.y / 60];
        },
        { wrap: true }
      )
    );
  }
  pillow(60, 47, 0, -3, 19, hide);
  pillow(56, 42, -2, 13, 7, '#c77d48');
  pillow(55, 21, 25, 14, 7.5, '#a14b23');
  pillow(51.7, 9.7, 35, 3.6, 16, '#ae542d');
  for (const z of [-16, 11]) {
    edges.push(filament((t) => perimeter(t, 58, 45, 0, z), 1.6, border, 76));
    edges.push(filament((t) => perimeter(t, 58, 45, 0, z + 1.1), 0.89, trim, 76));
  }
  const flap = (u, v) => {
    // Rounded corners on the lower lip and a bent fold rolling over the top.
    const a = (u - 0.5) * 2,
      fold = clamp((v - 0.75) / 0.25) * Math.PI * 0.86;
    const y =
      -4 + 10 * Math.abs(a) ** 4 + (44 - 10 * Math.abs(a) ** 4) * Math.min(1, v / 0.75) + 9 * Math.sin(fold);
    return vec(54 * a, y, 23.1 + 2.8 * (1 - a * a) - (34 * (1 - Math.cos(fold))) / 2);
  };
  leather.push(patch(...grid(d, 34, 28, 16, 16), (u, v) => [flap(u, v), '#c87a45', u * 2, v * 1.45]));
  for (const sign of [0, 1]) edges.push(filament((t) => flap(sign, t), 2, border, 30));
  const lip = (t) => flap(t, 0);
  edges.push(
    filament(lip, 2.4, border, 40, 8),
    filament((t) => lip(t).add(vec(0, 1, 1)), 1.45, trim, 40)
  );
  edges.push(...stitch((t) => flap(0.035 + 0.93 * t, 0.07), 23));
  for (const sign of [0.035, 0.965]) edges.push(...stitch((t) => flap(sign, 0.07 + t * 0.67), 8));
  const seam = (t) => {
    const k = t * 2 - 1;
    return vec(50 * k, -39 + 6 * k ** 8, 23 - 3 * k * k);
  };
  edges.push(...stitch(seam, 20));
  for (const sign of [-1, 1]) {
    edges.push(...stitch((t) => vec(sign * 51, -31 + t * 43, 20.5), 9));
    leather.push(oval(vec(57 * sign, 25, 0), [7, 14, 13], border, ...grid(d, 20, 12, 10, 6)));
    gold.push(oval(vec(63 * sign, 25, 0), [4, 8, 8], brass, ...grid(d, 16, 10, 10, 6)));
  }
  gold.push(oval(vec(0, 9, 26), [3.4, 4, 2.3], '#f7a920', ...grid(d, 16, 9, 8, 5)));
  gold.push(
    patch(
      ...grid(d, 22, 22, 12, 10),
      (u, t) => {
        const a = angle(u),
          w = 0.13 + Math.sin(Math.PI * t) ** 0.83;
        const x = w * 12.4 * Math.sin(a);
        return [
          vec(x - 4 * t, 9 - 37 * t - 0.28 * x, 26 + w * (4.4 * Math.cos(a) + 2.3)),
          rgb('#d07a0a').lerp(rgb('#ffdb4f'), 0.45 + 0.4 * Math.cos(a + 1.6)),
        ];
      },
      { wrap: true, reverse: true }
    )
  );
  gold.push(
    filament(
      (t) => vec(-4 * t + 2 * Math.sin(t * Math.PI), 9 - 37 * t, 27 + 7.1 * Math.sin(t * Math.PI) ** 0.83),
      (t) => 1.4 - 0.78 * t,
      '#ffed88',
      22,
      7
    )
  );
  for (const sign of [-1, 1])
    gold.push(
      filament(
        (t) => {
          const x = sign * 12.5 * Math.sin(t * Math.PI) ** 0.83;
          return vec(x - 4 * t, 9 - 37 * t - 0.28 * x, 27 + 2.4 * Math.sin(t * Math.PI));
        },
        0.94,
        '#ffd448',
        22,
        6
      )
    );
  mesh(bag, 'Gusset', leather, m.hide);
  mesh(bag, 'SaddleStitch', edges, m.matte);
  mesh(bag, 'LeafLock', gold, m.brass);
}

export function satchel(body, m, d, surface) {
  const bag = group(body, 'Satchel', 99 * d.body, 144, 82 * d.chest);
  bag.rotation.set(-0.12, 0.7, 0.2, 'YXZ');
  bag.scale.setScalar(d.bag);
  bag.updateMatrix();
  const { filament, stitch } = threadwork(d);
  pocket(bag, m, d, { filament, stitch });
  const lug = (sign) => vec(sign * 60, 25, 0).applyMatrix4(bag.matrix);
  const route = [
    [0.37, 0.54],
    [-0.04, 0.6],
    [-0.4, 0.69],
    [-0.93, 0.76],
    [-1.57, 0.77],
    [-2.12, 0.74],
    [-2.6, 0.67],
    [-3.13, 0.6],
    [-3.66, 0.54],
    [-4.2, 0.5],
    [-4.84, 0.51],
  ];
  const center = (t) => {
    const [a, v] = contour(route, t);
    const p = surface(0.5 + a / (2 * Math.PI), v)[0];
    p.addScaledVector(vec(p.x * 0.78, 0, p.z).normalize(), 5.1);
    if (t < 0.1) p.lerp(lug(-1), (1 - t * 10) ** 2);
    if (t > 0.89) p.lerp(lug(1), ((t - 0.89) / 0.11) ** 2);
    return p;
  };
  const offset = (t, u, lift = 0) => {
    const p = center(t),
      dir = center(clamp(t + 0.001))
        .sub(center(clamp(t - 0.001)))
        .normalize();
    const n = vec(p.x * 0.69, Math.max(0, p.y - 165) * 0.78, p.z);
    const across = dir.clone().cross(n).normalize();
    n.crossVectors(across, dir).normalize();
    return p.addScaledVector(across, u * 8.5).addScaledVector(n, lift);
  };
  const edges = [];
  const belt = patch(
    ...grid(d, 16, 92, 8, 52),
    (u, t) => {
      const a = angle(u);
      return [offset(t, power(Math.sin(a), 0.55), 2.15 * power(Math.cos(a), 0.62)), hide, u / 2, t * 10];
    },
    { wrap: true }
  );
  for (const s of [-1, 1]) {
    edges.push(filament((t) => offset(t, s * 0.98, 0.5), 0.95, border, 95));
    edges.push(...stitch((t) => offset(t, s * 0.72, 2.04), 100, 0.42));
  }
  mesh(body, 'Strap', belt, m.hide);
  mesh(body, 'StrapSeams', edges, m.matte);
  return bag;
}
