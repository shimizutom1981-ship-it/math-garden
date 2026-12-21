import {
  angle,
  bell,
  clamp,
  contour,
  filament,
  grid,
  group,
  mesh,
  mix,
  patch,
  rgb,
  smooth,
  vec,
} from './shape.js';

// A closed lenticular section swept along a curling midrib. The raised veins use
// exactly the same surface function as the blade, including its backside.
function blade(parent, m, d, sign, sprout) {
  const bladeParts = [],
    details = [];
  const name = (sprout ? 'Sprout' : 'Ear') + (sign > 0 ? 'L' : 'R');
  const node = group(parent, name, sprout ? 0 : sign * 76, 49, sprout ? 0 : -14);
  const outline = sprout
    ? [
        [0, -4, 0, 1],
        [6, 7, 2, 10],
        [21, 17, 4, 18],
        [35, 21, 3, 17],
        [48, 21, -1, 11],
        [53, 21, -4, 0.15],
      ]
    : [
        [0, 0, 0, 27],
        [18, 19, -2, 52],
        [33, 46, -8, 66],
        [44, 76, -16, 67],
        [55, 109, -27, 58],
        [62, 141, -41, 44],
        [64, 164, -52, 31],
        [61, 184, -61, 16],
        [61, 198, -64, 6],
        [66, 211, -66, 0.17],
      ];
  function leaf(a, t, f) {
    const [x, y, z, w] = contour(outline, t);
    if (sprout) {
      return vec(sign * (x - a * w * 0.52), y + a * w * 0.88, z + f * w * 0.42 - 3.1 * Math.abs(a));
    }
    const curve = 38 * t * t + sign * 5 * Math.sin(t * Math.PI);
    const size = d.ears,
      width = w * d.blade;
    const curl = d.earBend;
    const dx = (sign * x + curve) * size + sign * a * width * 0.94;
    const dy = size * (y - w * a * (0.39 - 0.15 * t) - sign * t ** 3 * 3.2);
    const dz =
      z * curl -
      w * a * (0.22 + 0.19 * t) +
      w * (f * (0.31 + 0.09 * curl) + a * a * 0.29 + 0.058 * Math.cos(6 * a) * Math.sin(Math.PI * t)) +
      2.1 * Math.sin(15 * t + 4 * a) * a * a * Math.sin(Math.PI * t);
    return vec(dx, dy, dz);
  }
  const point = (a, v, side = 1) => leaf(a, v, side * Math.sqrt(Math.max(0, 1 - a * a)));
  const color = (a, t, f) => {
    if (sprout) return rgb('#687609').lerp(rgb('#abc51e'), 0.1 + 0.67 * t + 0.18 * f);
    const dark = rgb(d.green),
      gold = rgb('#e5d961');
    const mottling = 0.04 * (Math.sin(19 * a + 27 * t) + Math.sin(65 * t - 12 * a));
    const fade = clamp(
      0.78 * (1 - smooth(0, 0.68, t)) + 0.23 * a + 0.19 * bell((t - 0.95) / 0.14) + mottling
    );
    return dark
      .lerp(gold, fade)
      .lerp(rgb('#fff2a4'), 0.66 * smooth(0.86, 1, Math.abs(a)))
      .multiplyScalar(0.98 + 0.05 * f + 0.07 * Math.cos(5 * a));
  };
  bladeParts.push(
    patch(
      ...(sprout ? grid(d, 20, 19, 12, 10) : grid(d, 44, 48, 24, 26)),
      (u, v) => {
        const a = Math.sin(angle(u)),
          f = Math.cos(angle(u));
        return [leaf(a, v, f), color(a, v, f), u * 2, 2 * v];
      },
      { wrap: true, reverse: sprout ? sign > 0 : sign < 0 }
    )
  );
  const vein = (path, radius, shade, count = 16, size = 5) =>
    details.push(
      filament(
        path,
        d.lite ? (t) => radius(t) * 1.12 : radius,
        shade,
        ...grid(d, count, size, Math.ceil(count * 0.5), size > 5 ? 5 : 3)
      )
    );
  for (const side of [1, -1]) {
    const rib = (t) => point(0, t, side);
    vein(
      rib,
      (t) => (sprout ? 1.5 : 2.45) * (0.98 - 0.92 * t),
      sprout ? '#e4eb73' : '#ffdf71',
      sprout ? 14 : 44,
      7
    );
    if (sprout) continue;
    vein(
      (t) => point(side, t),
      (t) => 1.92 - 0.98 * t,
      '#ffdf79',
      45
    );
    for (const way of [1, -1]) {
      for (let i = 0; i < 4; i++) {
        const start = 0.089 + i * 0.197 + (way === 1 ? 0 : 0.075);
        const end = Math.min(0.988, start + 0.199 + 0.108 * (1 - start));
        // Branches sweep outwards, then turn up before they meet the lip.
        const path = (t) => {
          const a = way * (0.985 * t ** 0.92 + 0.076 * Math.sin(Math.PI * t));
          const h = mix(start, end, t * (0.64 + 0.36 * t)) + 0.025 * Math.sin(6 * t);
          return point(a, h, side);
        };
        vein(path, (t) => 0.2 + (1.92 - i * 0.16) * (1 - t) ** 0.82, '#ffed9b');
        if (side > 0 && i < 3)
          vein(
            (t) => {
              const j = 0.52 + 0.36 * t,
                a = way * (0.985 * j ** 0.92 + 0.076 * Math.sin(Math.PI * j) - 0.2 * t);
              const h = mix(start, end, j * (0.64 + 0.36 * j)) + 0.025 * Math.sin(6 * j) + 0.11 * t;
              return point(a, h, side);
            },
            (t) => 0.19 + 1.1 * (1 - t),
            '#f9e58b',
            11,
            5
          );
        if (side > 0 && i < 3)
          vein(
            (t) => {
              const j = 0.38 + 0.44 * t,
                a = way * (0.985 * j ** 0.92 + 0.076 * Math.sin(Math.PI * j) + 0.09 * t);
              const h = mix(start, end, j * (0.64 + 0.36 * j)) + 0.025 * Math.sin(6 * j) - 0.066 * t;
              return point(a, h, side);
            },
            (t) => 0.15 + 0.67 * (1 - t),
            '#f5e587',
            10,
            4
          );
      }
    }
  }
  mesh(node, name + 'Blade', bladeParts, m.leaf);
  mesh(node, name + 'Ribs', details, m.vein);
  return node;
}

export function foliage(head, m, d) {
  const ears = [-1, 1].map((sign) => blade(head, m, d, sign, false));
  const stem = group(head, 'Seedling', 0, d.headHeight - 6, 0);
  mesh(
    stem,
    'Shoot',
    filament(
      (t) => vec(5 * t * t, 51 * t, 1.5 * Math.sin(t * 5)),
      (t) => 5.2 - 2.8 * t,
      (t) => rgb('#797426').lerp(rgb('#aaba23'), t),
      ...grid(d, 20, 10, 8, 6)
    ),
    m.leaf
  );
  for (const sign of [-1, 1]) {
    const small = blade(stem, m, d, sign, true);
    small.position.x = 5;
    small.rotation.set(0.09, sign * 0.16, sign * 0.09);
  }
  stem.rotation.z = -0.09;
  stem.scale.setScalar(d.sprout);
  return { ears, stem };
}
