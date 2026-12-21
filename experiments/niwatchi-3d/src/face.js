import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  angle,
  bell,
  clamp,
  contour,
  filament,
  frames,
  grid,
  mesh,
  mix,
  morph,
  patch,
  rgb,
  smooth,
  vec,
} from './shape.js';
import { fleece } from './fleece.js';

export function face(head, m, d) {
  const { faceWidth: w, headHeight: h, headDepth: depth, spacing, eye, smile } = d;
  const axes = (y) => {
    const t = clamp(y / h, -1, 1),
      c = Math.sqrt(1 - t * t);
    return [
      w * c ** 0.88 * (1 - 0.127 * t + 0.074 * bell((t + 0.28) / 0.28)),
      depth * c ** 0.89 * (1 - 0.08 * t),
    ];
  };
  // The eyes sit in shallow sockets. Two upper lips and the bridge are
  // deformations of the skull itself, including when seen edge-on.
  const topLip = (t) => -9.7 - 5.9 * Math.sin(clamp(Math.abs(t)) * 2.5) ** 0.86;
  function muzzle(x, y) {
    const a = Math.abs(x),
      bottom = topLip(a / (22 * smile));
    return (
      bell(((a - 10) / 16) ** 2, (y + 5) / 11) * smooth(bottom - 3, bottom + 5, y) * (1 - smooth(23, 32, a))
    );
  }
  const bottomLip = (t) => -14 - 37 * smile * Math.max(0.0001, 1 - t * t) ** 0.67;
  function relief(x, y, rest = false) {
    const a = Math.abs(x),
      t = x / (22 * smile);
    const inside = Math.min(topLip(t) - y, y - bottomLip(t), 22 * smile - a);
    const lip = 4.2 * bell(x / 28, (y + 48) / 11) - 3.1 * smooth(-4, 7, inside);
    // Recess the centre of the muzzle as a broad arc across x. Keep this
    // offset nearly constant along the mouth's vertical path so the tongue
    // and head stay registered throughout the Close morph.
    const recess = d.lite ? 6.45 * (1 - smooth(0, 32, a)) * smooth(-74, -52, y) * (1 - smooth(-10, 9, y)) : 0;
    return (
      (rest ? 0 : lip - recess) +
      14 * bell(x / 48, (y + 6) / 30) +
      7.5 * muzzle(x, y) +
      3.1 * bell(x / 13, (y - 4) / 10) +
      10 * bell((a - 78) / 41, (y + 24) / 28) -
      8.7 * bell((a - spacing) / 30, (y - 14) / 24) +
      3 * bell(x / 40, (y + 38) / 27)
    );
  }
  function skin(x, y, rest = false) {
    const [rx, rz] = axes(y);
    const f = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    return f * rz + f * relief(x, y, rest);
  }
  const skull = (u, v, rest = false) => {
    // Concentrate rings around the lips to keep the recessed border smooth.
    const s = angle(u),
      q = s - 0.48 * Math.sin(s);
    const b = (v - 0.5) * (Math.PI - 0.002);
    const y = h * Math.sin(b - 0.19 * Math.sin(2 * b + 0.28) * Math.cos(b));
    const [rx, rz] = axes(y),
      x = rx * Math.sin(q);
    const a = Math.abs(x),
      f = Math.cos(q);
    const nape = 0.5 - 0.5 * Math.cos(q);
    const z = rz * f + (f > 0 ? relief(x, y, rest) * f : 0);
    const tint = rgb(d.coat).lerp(rgb(d.shadow), 0.2 * nape + 0.4 * smooth(48, 100, -y));
    tint.lerp(rgb('#fff7e7'), 0.65 * bell(x / 64, (y + 10) / 47) * Math.max(0, f));
    if (f > 0) {
      tint.lerp(rgb('#c57645'), 0.54 * bell((a - spacing) / 35, (y - 18) / 25));
      tint.lerp(rgb('#fff6e6'), 0.96 * muzzle(x, y));
      tint.lerp(rgb('#ff665c'), d.blush * bell((a - 74) / 31, (y + 21) / 17));
      tint.lerp(rgb('#fa8f64'), 0.26 * bell((a - 17) / 24, (y + 30) / 17));
    }
    const fringe = bell((y + h * 0.82) / 15) * (1.6 * Math.sin(18 * q) + 1.3 * Math.cos(13 * q));
    return [
      vec(x, y + fringe * (d.lite && f > 0 ? smooth(28, 56, a) : 1), z),
      tint,
      (q * 6) / (Math.PI * 2) + 0.14 * Math.sin(q * 2) * Math.sin(v * 4.5),
      (1 - v) * 2.55 + 0.21 * Math.cos(q * 2) * Math.cos(b),
    ];
  };
  // Concentrate the reduced grid at the eyes and lips. The deformed jaw
  // shares this parametrisation, including the polar seam.
  const cheeks = (rest) =>
    patch(
      ...grid(d, 166, 94, 84, 54),
      (u, v) => {
        if (!d.lite) return skull(u, v, rest);
        const x = 2 * u - 1;
        const y = v - 0.45;
        return skull(
          0.5 + 0.5 * x * (0.58 + 0.42 * x * x),
          0.45 + y * (0.62 + 0.38 * (y / (y < 0 ? 0.45 : 0.55)) ** 2),
          rest
        );
      },
      { wrap: true }
    );
  const jaw = mesh(head, 'Cheeks', morph(cheeks(false), cheeks(true), 'Close'), m.fur);
  fleece(
    head,
    'Whiskers',
    m.lock,
    skull,
    (p, u, v) => {
      if (v < 0.14 || (p.z > 0 && Math.abs(p.x) < 96 && p.y < 53 && p.y > -65)) return;
      const k = bell((p.y + 18) / 44);
      const fringe = Math.sin(angle(u) * 2) * k;
      if (p.y > 59 && p.z > 0) return [Math.sin(angle(u)) * 1.15, 1, 11 * d.tuft, 1.35, 2.9];
      if (p.z > 0 && p.y > -10) return [Math.sign(p.x) * 1.3, -0.57, 14 * d.tuft, 1.52, 2.8];
      return [fringe * 0.94, -0.85, (11 + 8 * k) * d.tuft, 1.55, 2 + 3 * k];
    },
    d.fuzz,
    84
  );

  // Larger swept locks define the cheeks and the little crown below the shoot.
  const locks = [];
  function lock(path, breadth, depth) {
    const sections = frames(Array.from({ length: 13 }, (_, i) => vec(...contour(path, i / 12))));
    const shape = patch(
      ...grid(d, 10, 12, 6, 6),
      (u, v) => {
        const { p, width, front } = sections[Math.round(v * 12)];
        const a = angle(u),
          taper = 0.008 + (1 - v ** 1.28) ** 1.42;
        const pt = p
          .clone()
          .addScaledVector(width, breadth * taper * Math.sin(a))
          .addScaledVector(front, depth * taper * Math.cos(a));
        return [pt, rgb(d.coat).lerp(rgb('#fff6ea'), v), u * 0.55, v * 0.61];
      },
      { wrap: true }
    );
    // Match the lighting at the root to the cheek, keeping just the curled tip distinct.
    const normals = shape.attributes.normal,
      pos = shape.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const n = vec().fromBufferAttribute(normals, i);
      const guide = vec().fromBufferAttribute(pos, i);
      guide.x *= 0.62;
      n.lerp(guide.normalize(), 0.84 - (0.16 * i) / pos.count).normalize();
      // The simplified lock has fewer sections. Keep its shading normal
      // in the same hemisphere as the local geometric normal.
      if (d.lite) {
        const base = vec().fromBufferAttribute(normals, i);
        n.addScaledVector(base, Math.max(0, 0.16 - n.dot(base))).normalize();
      }
      normals.setXYZ(i, n.x, n.y, n.z);
    }
    locks.push(shape);
  }
  for (const side of [-1, 1]) {
    const x = side * w;
    lock(
      [
        [0.7 * x, 25, 26],
        [0.89 * x, 30, 19],
        [0.95 * x, 30, 11],
        [1.006 * x, 32, 5],
      ],
      7,
      9
    );
    lock(
      [
        [0.76 * x, 18, 43],
        [0.88 * x, 16, 41],
        [0.97 * x, 13, 24],
        [1.04 * x, 15, 10],
      ],
      9,
      8
    );
    lock(
      [
        [0.79 * x, 12, 43],
        [0.95 * x, 4, 34],
        [1.036 * x, 0, 22],
        [1.055 * x, -1, 12],
      ],
      9,
      8
    );
    lock(
      [
        [0.72 * x, -12, 42],
        [0.98 * x, -20, 35],
        [1.04 * x, -32, 28],
        [1.052 * x, -45, 17],
      ],
      11,
      11
    );
    lock(
      [
        [0.56 * x, -31, 42],
        [0.78 * x, -51, 33],
        [0.88 * x, -65, 28],
        [0.88 * x, -69, 19],
      ],
      9,
      11
    );
  }
  lock(
    [
      [13, h - 15, 16],
      [23, h - 5, 19],
      [33, h + 1, 16],
      [38, h + 6, 18],
    ],
    7,
    7
  );
  mesh(head, 'Cowlick', locks, m.fur);
  const eyes = [],
    lines = [];
  for (const sign of [-1, 1]) {
    const side = sign === 1 ? 'L' : 'R';
    const point = (u, v, closed) => {
      const t = sign * -Math.cos(Math.PI * u),
        r = (t + 1) * 0.5;
      const arch = Math.sqrt(Math.max(0.00005, 1 - t * t));
      const x = sign * (spacing + 27.6 * eye * t);
      const line = 5 + d.eyeY - 3.37 * t,
        top = line + 36.9 * eye * arch ** 0.92;
      const bot = line - 10.1 * eye * arch ** 0.94;
      const shut = line + (closed === 2 ? 4 + 12 * arch ** 1.45 : -6 * arch ** 1.7) + (v - 0.5) * 0.21;
      const y = closed ? shut : mix(bot, top, v);
      const z = skin(x, y) + 0.28 + (closed ? 0.03 : 5.7) * arch * Math.sin(v * Math.PI);
      return [vec(x, y, z), '#fffdfa', r, 1 - clamp((y - line + 10.1 * eye) / (47 * eye))];
    };
    const shape = (closed) => patch(...grid(d, 38, 18, 24, 12), (u, v) => point(u, v, closed));
    const iris = morph(morph(shape(false), shape(true), 'Blink'), shape(2), 'Joy');
    if (d.lite) {
      // Remap rows towards the lids during closure. The highlight disappears
      // under the upper lid while the visible part of the iris keeps its scale.
      // A small slope avoids degenerate triangles along the folded edge.
      const half = patch(24, 12, (u, v) => {
        const p = point(u, v, false);
        const slot = mix(clamp((v - 0.062) / 0.5), v, 0.025);
        p[0] = point(u, slot, false)[0].lerp(point(u, slot, true)[0], 0.5);
        return p;
      });
      morph(iris, half, 'HalfBlink');
    }
    const eyeMesh = mesh(head, 'Iris' + side, iris, m.eye[sign === 1 ? 1 : 0]);
    eyes.push(eyeMesh);
    const lid = (closed) => {
      // Form an inset band normal to the curve, with both edges sunk into the
      // skin. It is one-sided, so there is no stray line behind the far cheek.
      const band = (upper) =>
        patch(...grid(d, 44, 6, 28, 4), (u, v) => {
          const pt = (t) => point(clamp(t), upper ? 1 : 0, closed)[0];
          const center = pt(u);
          const { x: dx, y: dy } = pt(u + 0.002)
            .sub(pt(u - 0.002))
            .normalize();
          const f = Math.sin(Math.PI * u) ** 0.72;
          const outer = sign > 0 ? u : 1 - u;
          const width = upper ? 0.49 + 3.38 * f + 0.48 * outer : 0.19 + 0.6 * f;
          const off = width * (2 * v - 1);
          const x = center.x - off * dy,
            y = center.y + off * dx;
          const raise = upper ? 0.14 + 1.25 * Math.sin(v * Math.PI) : 0.13 + 0.25 * Math.sin(v * Math.PI);
          const z = skin(x, y) + raise * (0.36 + 0.64 * f) - 0.39 * (2 * v - 1) ** 6;
          const shade = upper ? rgb('#46211c').lerp(rgb('#ae5f34'), 0.51 * v * v) : rgb('#d99467');
          return [vec(x, y, z), shade];
        });
      return mergeGeometries([band(true), band(false)]);
    };
    lines.push(mesh(head, 'Lid' + side, morph(morph(lid(false), lid(true), 'Blink'), lid(2), 'Joy'), m.lash));
  }
  const smilePt = (u, v, rest = false) => {
    const t = 2 * u - 1,
      x = 22 * smile * t;
    const top = topLip(t);
    const bottom = bottomLip(t);
    const y = rest ? -13.6 - 5 * t * t + 0.2 * v : mix(bottom, top, v);
    return [vec(x, y, skin(x, y, rest) + (rest ? 0.35 : 1.18)), '#ffffff', u, (-y - 10) / (42 * smile)];
  };
  const smileSurface = (rest) => patch(...grid(d, 46, 26, 24, 14), (u, v) => smilePt(u, v, rest));
  const mouth = mesh(head, 'Tongue', morph(smileSurface(false), smileSurface(true), 'Close'), m.lip);
  const trim = (rest) => {
    const features = [];
    for (const upper of [0, 1])
      features.push(
        filament(
          (t) => smilePt(t, upper, rest)[0],
          (t) => (upper ? 0.99 : 0.57) * (0.42 + Math.sin(Math.PI * t) ** 0.48),
          upper ? '#6f281c' : '#8e4026',
          ...grid(d, 36, 7, 24, 5)
        )
      );
    features.push(
      patch(...grid(d, 4, 20, 2, 10), (u, v) => {
        const x = (u - 0.5) * 1.12,
          y = rest ? -13.5 + 18.6 * v : -9.9 + 15 * v;
        return [vec(x, y, skin(x, y, rest) + 0.29), '#93543b'];
      })
    );
    // The soft triangular nose is built directly onto the curved bridge.
    features.push(
      patch(...grid(d, 28, 16, 16, 9), (u, v) => {
        const t = 2 * u - 1,
          arch = Math.sqrt(Math.max(0.0001, 1 - t * t));
        const x = 7.84 * t,
          y = mix(1.6 + 5.1 * Math.abs(t) ** 1.13, 6.9 + 3.52 * arch, v);
        const k = arch * Math.sin(v * Math.PI);
        const tint = rgb('#57281d').lerp(rgb('#a54d32'), k * 0.58 + 0.36 * v);
        tint.lerp(rgb('#ffc28e'), 0.72 * bell((x + 1.7) / 2.9, (y - 8) / 0.77));
        return [vec(x, y, skin(x, y) + 3.44 * k - 0.12), tint];
      })
    );
    return mergeGeometries(features);
  };
  const lips = mesh(head, 'Cinnamon', morph(trim(false), trim(true), 'Close'), m.matte);
  return { eyes, lines, smileParts: [jaw, mouth, lips] };
}
