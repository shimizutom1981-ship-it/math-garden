import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, smooth } from '../life/behavior.js';

const { sin, cos, PI, exp } = Math;
const v = (x, y, z) => new T.Vector3(x, y, z);
const c = (hex) => new T.Color(hex);
function dye(mesh, color) {
  const pos = mesh.attributes.position;
  const data = new T.Float32BufferAttribute(new Float32Array(3 * pos.count), 3);
  for (let i = 0; i < pos.count; i++) data.setXYZ(i, color.r, color.g, color.b);
  mesh.setAttribute('color', data);
  return mesh;
}
function surface(n, m, point, closed = false) {
  const p = [],
    colors = [],
    faces = [];
  // One tip per end of the leaf, shared by the whole triangle fan.
  // Repeating the tip across a row would make zero-area faces and normals.
  const width = closed ? n : n + 1;
  let previous;
  for (let j = 0; j <= m; j++) {
    const row = [];
    for (let i = 0; i < width; i++) {
      if (!closed && (j === 0 || j === m) && i > 0) {
        row.push(row[0]);
        continue;
      }
      const [pos, shade] = point(!closed && (j === 0 || j === m) ? 0.5 : i / n, j / m);
      row.push(p.length / 3);
      p.push(...pos.toArray());
      colors.push(...shade.toArray());
    }
    if (previous)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % width;
        if (previous[i] !== previous[k]) faces.push(previous[i], previous[k], row[i]);
        if (row[i] !== row[k]) faces.push(previous[k], row[k], row[i]);
      }
    previous = row;
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return mesh;
}
function sprig(points, radius, color, small) {
  const tube = new T.TubeGeometry(new T.CatmullRomCurve3(points), small ? 6 : 10, radius, small ? 5 : 7);
  tube.deleteAttribute('uv');
  return dye(tube, color);
}
// The radius flares above the equator. Five lobes fold down into a sunken
// stem and a shallow calyx. Both the hand-held apple and the tray use this.
export function appleGeometry(gold = false, detail = 'hand') {
  const hero = detail === 'hand',
    small = detail === 'compact';
  const blush = c(gold ? '#ffad14' : '#d81830'),
    light = c(gold ? '#ffda36' : '#ff3540');
  const base = c(gold ? '#bd5113' : '#900e2a'),
    pit = c(gold ? '#8c4c0d' : '#752024');
  const skin = surface(
    hero ? 56 : small ? 20 : 32,
    hero ? 38 : small ? 14 : 20,
    (u, w) => {
      const a = u * PI * 2,
        b = PI * (w - 0.5) * 0.999;
      const h = sin(b),
        lobe = cos(a * 5 + 0.4);
      const r = cos(b) * (0.947 + 0.112 * h + 0.104 * h * h) * (1 + 0.033 * lobe * (0.4 + h * h));
      const y = 0.95 * h - 0.287 * exp(-12 * r * r) * h + 0.039 * lobe * h * h * h * r * 2.2;
      const col = base
        .clone()
        .lerp(blush, smooth((h + 1.12) / 1.12))
        .lerp(light, smooth(0.39 + 0.61 * h));
      col.lerp(pit, 0.8 * smooth(1 - r * 2.36));
      col.multiplyScalar(1 + 0.033 * sin(44 * a + 1 * h) + 0.022 * lobe);
      return [v(sin(a) * r, y, cos(a) * r), col];
    },
    true
  );
  const stem = sprig(
    [v(0, 0.63, 0), v(0.01, 0.81, 0), v(0.06, 1, 0.01), v(0.13, 1.095, 0)],
    0.057,
    c('#6f421d'),
    small
  );
  const cut = new T.SphereGeometry(0.056, small ? 6 : 8, small ? 4 : 6);
  cut.deleteAttribute('uv');
  cut.translate(0.13, 1.095, 0);
  const leafBase = c('#24783c'),
    leafEnd = c('#b1ce34');
  const line = (t) => v(0.056 - 0.83 * t, 0.965 + 0.2 * t + 0.105 * sin(PI * t), 0.054 + 0.103 * t);
  const leaf = surface(small ? 4 : 6, small ? 9 : 14, (u, t) => {
    const outer = 2 * u - 1,
      p = line(t),
      fold = sin(t * PI) * (0.82 + 0.2 * t);
    p.y += fold * (0.204 * outer + 0.069 * outer * outer);
    p.z += fold * (-0.151 * outer - 0.067 * outer * outer);
    const green = leafBase.clone().lerp(leafEnd, clamp(0.18 + 0.38 * t + 0.5 * u));
    return [p, green];
  });
  const vein = sprig([line(0), line(0.35), line(0.67), line(0.9)], 0.014, c('#c3dd51'), small);
  // Elliptical glints follow the curvature rather than facing the camera.
  const gleam = (a, b, w, h, color) => {
    const dot = new T.SphereGeometry(1, small ? 8 : 12, small ? 5 : 8);
    dot.deleteAttribute('uv');
    const l = cos(5 * a + 0.4),
      r = cos(b) * (0.947 + 0.112 * sin(b) + 0.104 * sin(b) ** 2) * (1 + 0.033 * l * (0.4 + sin(b) ** 2));
    dot.scale(w, h, 0.021);
    dot.rotateZ(-0.52);
    dot.rotateX(-b);
    dot.rotateY(a);
    dot.translate(sin(a) * (r + 0.004), 0.95 * sin(b), cos(a) * (r + 0.004));
    return dye(dot, c(color));
  };
  const mesh = mergeGeometries([
    skin,
    stem,
    dye(cut, c('#df9955')),
    leaf,
    vein,
    gleam(-0.51, 0.49, 0.082, 0.16, '#ffddd0'),
    gleam(-0.68, 0.267, 0.04, 0.044, '#ffeac8'),
  ]);
  // Remove unused sphere seam vertices too. Blender only imports referenced
  // corners and should retain exactly the same vertex count as the browser.
  const compact = mergeVertices(mesh, 1e-6);
  compact.computeBoundingSphere();
  return compact;
}
export function skin() {
  return new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 42,
    specular: 0x443434,
    side: T.DoubleSide,
  });
}
export function makeTrays() {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, 1, 1, 0, 1, 3000);
  camera.position.set(0, 0, 1500);
  const light = (color, amount, x, y, z) => {
    const key = new T.DirectionalLight(color, amount);
    key.position.set(x, y, z);
    scene.add(key);
  };
  scene.add(new T.HemisphereLight(0xfffaff, 0xffd7b4, 1.95));
  light(0xfff5d3, 2.18, -3, 5, 6);
  light(0xfff0c8, 2.55, 4, 4, -4);
  const material = skin();
  const types = [false, true].map((gold) => {
    const fruit = new T.InstancedMesh(appleGeometry(gold, 'tray'), material, 22);
    fruit.frustumCulled = false;
    fruit.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(fruit);
    return fruit;
  });
  // Only change the small fruit on the board. Share the existing instance
  // transforms, generate the lower-detail meshes on demand and reuse them.
  const normal = types.map((t) => t.geometry);
  let simple;
  function compact(low) {
    if (low) simple ??= [false, true].map((gold) => appleGeometry(gold, 'compact'));
    types.forEach((layer, i) => {
      layer.geometry = (low ? simple : normal)[i];
    });
  }
  const node = new T.Object3D();
  function draw(renderer, w, h, fruit) {
    camera.right = w;
    camera.bottom = -h;
    camera.top = 0;
    camera.updateProjectionMatrix();
    for (const layer of types) layer.count = 0;
    for (const f of fruit) {
      if (f.size <= 0) continue;
      const layer = types[Number(Boolean(f.gold))];
      node.position.set(f.x, -f.y, f.z ?? 0);
      node.rotation.set(0.04, f.yaw || 0, f.roll || 0, 'ZXY');
      node.scale.setScalar(f.size * 0.5);
      node.updateMatrix();
      layer.setMatrixAt(layer.count++, node.matrix);
    }
    for (const layer of types) {
      layer.visible = layer.count > 0;
      layer.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  return {
    draw,
    types,
    compact,
    get geometries() {
      return normal.concat(simple ?? []);
    },
  };
}
