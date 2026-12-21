// Dimensions in the sculpt are in illustration pixels. Only the export root sets metres.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export const vec = (x, y, z) => new T.Vector3(x, y, z);
export const rgb = (hex) => new T.Color(hex);
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const rad = (deg) => (deg * Math.PI) / 180;
export const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
export const bell = (x, y = 0) => Math.exp(-x * x - y * y);
export const power = (x, p) => Math.sign(x) * Math.abs(x) ** p;
export const angle = (u) => (u - 0.5) * TAU;
export function sequence(seed) {
  let n = seed >>> 0;
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}

// Grid counts are chosen locally. A narrow feature like the eyelid needs
// more rings per millimetre than a broad, nearly flat satchel panel.
export function grid(d, x, y, lightX, lightY) {
  return d.lite ? [lightX, lightY] : [x, y];
}

// Cubic interpolation of a contour through an arbitrary list of section sizes.
export function contour(points, t) {
  const z = clamp(t) * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(z));
  const a = points[Math.max(0, i - 1)],
    b = points[i],
    c = points[i + 1];
  const d = points[Math.min(points.length - 1, i + 2)];
  const k = z - i;
  return b.map(
    (x, j) =>
      x +
      k * 0.5 * (c[j] - a[j] + k * (2 * a[j] - 5 * x + 4 * c[j] - d[j] + k * (3 * (x - c[j]) + d[j] - a[j])))
  );
}

export function group(parent, name, x = 0, y = 0, z = 0) {
  const node = new T.Group();
  node.name = name;
  node.position.set(x, y, z);
  parent?.add(node);
  return node;
}

export function mesh(parent, name, geometry, material) {
  const g = Array.isArray(geometry) ? mergeGeometries(geometry) : geometry;
  const obj = new T.Mesh(g, material);
  obj.name = name;
  parent.add(obj);
  return obj;
}

export function finishGeometry(positions, colors, uv, index) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// A regular patch with optional periodic u. Coincident seam normals are joined,
// while UVs remain split. This keeps the fur continuous when seen from behind.
export function patch(nx, ny, sample, { wrap = false, reverse = false } = {}) {
  const positions = [],
    colors = [],
    uv = [],
    index = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx,
        v = j / ny;
      const [p, tint, s = u, t = 1 - v] = sample(u, v);
      positions.push(p.x, p.y, p.z);
      const c = tint?.isColor ? tint : rgb(tint);
      colors.push(c.r, c.g, c.b);
      uv.push(s, t);
      if (!i || !j) continue;
      const d = j * (nx + 1) + i,
        a = d - nx - 2,
        b = a + 1,
        c0 = d - 1;
      if (reverse) index.push(a, c0, b, b, c0, d);
      else index.push(a, b, c0, b, d, c0);
    }
  }
  const g = finishGeometry(positions, colors, uv, index);
  if (wrap) {
    const n = g.attributes.normal;
    for (let j = 0; j <= ny; j++) {
      const a = (nx + 1) * j,
        b = a + nx;
      const m = vec().fromBufferAttribute(n, a).add(vec().fromBufferAttribute(n, b)).normalize();
      n.setXYZ(a, m.x, m.y, m.z);
      n.setXYZ(b, m.x, m.y, m.z);
    }
  }
  return g;
}

// Cross-sections parallel transported along the path, with no Frenet flips at inflections.
export function frames(path, hint = vec(0, 0, 1)) {
  const cross = hint.clone().normalize();
  const result = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    const axis = path[Math.min(path.length - 1, i + 1)]
      .clone()
      .sub(path[Math.max(0, i - 1)])
      .normalize();
    if (Math.abs(axis.dot(cross)) > 0.9999) cross.set(0, 1, 0);
    cross.addScaledVector(axis, -axis.dot(cross)).normalize();
    const width = axis.clone().cross(cross).normalize();
    result.push({ p, axis, width, front: cross.clone() });
  }
  return result;
}

export function filament(fn, radius, color, steps = 18, sides = 6) {
  const line = frames(Array.from({ length: steps + 1 }, (_, i) => fn(i / steps)));
  return patch(
    sides,
    steps,
    (u, t) => {
      const { p, front, width } = line[Math.round(t * steps)];
      const r = typeof radius === 'function' ? radius(t) : radius;
      const pt = p
        .clone()
        .addScaledVector(front, Math.cos(TAU * u) * r)
        .addScaledVector(width, Math.sin(TAU * u) * r);
      return [pt, typeof color === 'function' ? color(t, u) : color, u, t];
    },
    { wrap: true }
  );
}

export function oval(center, size, color, seg = 20, rows = 12, sculpt) {
  return patch(
    seg,
    rows,
    (u, v) => {
      const a = angle(u),
        h = (v - 0.5) * (Math.PI - 0.002);
      const p = vec(
        size[0] * Math.cos(h) * Math.sin(a),
        size[1] * Math.sin(h),
        size[2] * Math.cos(h) * Math.cos(a)
      );
      if (sculpt) sculpt(p, u, v);
      return [p.add(center), typeof color === 'function' ? color(u, v) : color];
    },
    { wrap: true }
  );
}

export function morph(g, target, name) {
  for (const attr of ['position', 'normal']) {
    const delta = target.attributes[attr].clone();
    delta.name = name;
    const src = g.attributes[attr].array;
    for (let i = 0; i < src.length; i++) delta.array[i] -= src[i];
    (g.morphAttributes[attr] ??= []).push(delta);
  }
  g.morphTargetsRelative = true;
  return g;
}
