import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { newStage } from '../studio.js';
import { puppet } from './puppet.js';
import { clamp } from './behavior.js';

export async function stage(canvas, { capture = false, model = 'models/niwatchi-C-lite.glb' } = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: capture,
    powerPreference: 'low-power',
  });
  if (!gl) throw Error('WebGL 2');
  const { scene, renderer, ground } = newStage(canvas, capture);
  const gltf = await new GLTFLoader().loadAsync(model);
  const actor = puppet(gltf);
  scene.add(actor.root);
  const camera = new T.PerspectiveCamera(28, 1, 0.05, 12);
  const foot = ['FootR', 'FootL'].map((n) => actor.root.getObjectByName(n));
  const shadows = ground.children;
  const vector = new T.Vector3();
  let last;
  function pose(mind, dt, snap = false) {
    last = actor.pose(mind, dt, snap);
    const { hop, lift, sit } = last;
    camera.aspect = canvas.width / canvas.height;
    const z = 3.45;
    const span = Math.max(1.476 + 0.161 * hop + 0.048 * mind.travel, 1.16 / camera.aspect);
    const cy = 0.606 + 0.094 * hop - 0.018 * sit;
    const cx = 0.126 - 0.066 * last.nap;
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
  function project(name, x = 0, y = 0, z = 0) {
    const obj = actor.root.getObjectByName(name);
    vector.set(x, y, z).applyMatrix4(obj.matrixWorld).project(camera);
    return [(vector.x + 1) / 2, (1 - vector.y) / 2];
  }
  return {
    render,
    pose,
    project,
    pick: (u, v) => actor.pick(u * 2 - 1, 1 - v * 2, camera),
    renderer,
    root: actor.root,
    camera,
    get last() {
      return last;
    },
  };
}
