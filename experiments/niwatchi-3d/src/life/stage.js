import * as T from 'three';
import { readCharacter } from '../loader.js';
import { newStage } from '../studio.js';
import { puppet } from './puppet.js';
import { clamp } from './behavior.js';

// The very matte fur and facial details have little specular response.
// Preserve the two animated iris maps, leaf highlights, leather and clasp.
function shading(root) {
  const diffuse = new Map(),
    meshes = new Map();
  root.traverse((node) => {
    if (node.isMesh && node.material.roughness >= 0.85) meshes.set(node, node.material);
  });
  return function compact(on) {
    for (const [mesh, mat] of meshes) {
      if (on && !diffuse.has(mat)) {
        const { color, map, vertexColors, side, alphaTest } = mat;
        diffuse.set(mat, new T.MeshLambertMaterial({ color, map, vertexColors, side, alphaTest }));
      }
      mesh.material = on ? diffuse.get(mat) : mat;
    }
  };
}

export async function stage(canvas, { capture = false, model = 'models/niwatchi-C-lite.glb' } = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: capture,
    powerPreference: 'low-power',
  });
  if (!gl) throw Error('WebGL 2');
  const { scene, renderer, ground } = newStage(canvas, capture);
  const response = await fetch(model);
  if (!response.ok) throw Error('GLB ' + response.status);
  const gltf = await readCharacter(await response.arrayBuffer(), model.startsWith('data:'));
  const actor = puppet(gltf);
  scene.add(actor.root);
  const camera = new T.PerspectiveCamera(28, 1, 0.05, 12);
  const foot = ['FootR', 'FootL'].map((n) => actor.root.getObjectByName(n));
  const shadows = ground.children;
  const pads = ['PawRPads', 'PawLPads'].map((n) => actor.root.getObjectByName(n));
  const center = new T.Vector3(),
    vertex = new T.Vector3();
  // Project the moving, morphing pink paw pads, so the butterfly can
  // land on the hand even after walking towards the camera.
  function palm(side) {
    const mesh = pads[side < 0 ? 0 : 1];
    const n = mesh.geometry.attributes.position.count;
    center.set(0, 0, 0);
    for (let i = 0; i < n; i++) center.add(mesh.getVertexPosition(i, vertex));
    center.divideScalar(n).applyMatrix4(mesh.matrixWorld).project(camera);
    return [(1 + center.x) / 2, (1 - center.y) / 2];
  }
  let last;
  function pose(mind, dt, snap = false, aspect = canvas.width / canvas.height) {
    last = actor.pose(mind, dt, snap);
    const { hop, lift, sit } = last;
    camera.aspect = aspect;
    const z = 3.45;
    const span = Math.max(1.476 + 0.161 * hop - 0.012 * mind.travel, 1.16 / camera.aspect);
    const cy = 0.606 + 0.094 * hop - 0.05 * sit + (mind.quiz ? 0.012 : 0);
    const cx = 0.126;
    camera.fov = (360 / Math.PI) * Math.atan(span / (2 * z));
    camera.position.set(cx, cy + 0.369, z);
    camera.lookAt(cx, cy, 0);
    camera.updateProjectionMatrix();
    ground.position.z = actor.root.position.z;
    for (const [i, shadow] of shadows.entries()) {
      shadow.material.opacity = [0.38, 0.48, 0.48, 0.16][i] * (1 - 0.69 * clamp(lift));
      if (i === 1 || i === 2) {
        const leg = foot[i - 1];
        shadow.position.z = leg.position.z * 0.002 + 0.017;
        shadow.position.x = leg.position.x * 0.002;
        shadow.material.opacity *= 1 - 0.75 * clamp(leg.position.y / 16);
      }
    }

    camera.updateMatrixWorld();
  }
  function render(mind, dt, snap = false) {
    pose(mind, dt, snap);
    renderer.render(scene, camera);
  }
  return {
    scene,
    palm,
    compact: shading(actor.root),
    render,
    pose,
    pick: (u, v) => actor.pick(u * 2 - 1, 1 - v * 2, camera),
    renderer,
    root: actor.root,
    camera,
    get last() {
      return last;
    },
  };
}
