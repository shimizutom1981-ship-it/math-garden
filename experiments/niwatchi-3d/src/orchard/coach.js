import * as T from 'three';
import { stage } from '../life/stage.js';
import { smooth, clamp } from '../life/behavior.js';
import { appleGeometry, skin, makeTrays } from './apple.js';

// Actor and tabletop share a single WebGL context. Only the actor needs
// a perspective projection; apple positions are in the UI's local CSS pixels.
export async function coach(canvas, options) {
  const model = await stage(canvas, options);
  const { root, renderer, camera, scene } = model;
  const find = (name) => root.getObjectByName(name);
  const chest = find('Chest');
  const fruit = new T.Mesh(appleGeometry(), skin());
  fruit.name = 'OrchardApple';
  chest.add(fruit);
  const paws = [find('PawR'), find('PawL')];
  const jaw = ['Cheeks', 'Tongue', 'Cinnamon'].map(find);
  const hands = paws.map((paw, i) => ({ paw, s: i * 2 - 1 }));
  const temp = new T.Quaternion(),
    angles = new T.Euler();
  const trays = makeTrays();
  const center = new T.Vector3();
  let portrait;
  function pose(mind, dt, layout, action, snap = false) {
    const { box } = layout;
    model.pose(mind, dt, snap, box.w / box.h);
    const amount = clamp(action.hold);
    const lift = action.lift || 0;
    // Constrain both forepaws in the chest's local frame. The apple travels
    // with the breathing chest, even as Niwatchi turns toward the learner.
    for (const { paw, s } of hands) {
      angles.set(0.62 - 0.132 * lift, -s * (0.386 - 0.036 * lift), -s * 0.36, 'YXZ');
      paw.scale.z *= 1 + 0.09 * amount;
      paw.quaternion.slerp(temp.setFromEuler(angles), amount);
      for (const mesh of paw.children)
        if (mesh.morphTargetInfluences)
          mesh.morphTargetInfluences[0] = mesh.morphTargetInfluences[0] * (1 - amount) + 0.08 * amount;
    }
    fruit.visible = action.apple > 0;
    fruit.scale.setScalar(action.apple * 49);
    fruit.rotation.set(0.04, -0.11 + 0.23 * lift, -0.05);
    fruit.position.set(0, 204 + 9 * lift, 152 + 4 * lift);
    // Use the actual decoded voice envelope. Silent gaps close the mouth.
    if (action.speaking && !mind.still) {
      const amp = clamp(action.volume);
      for (const part of jaw) {
        const weights = part.morphTargetInfluences;
        weights[0] = 0.94 - 0.9 * amp;
        weights[1] = 0.25 * (1 - amp);
        weights[2] = 0.65 * amp;
      }
      find('Head').rotation.x += 0.026 * (1 - amp);
    }
    root.updateMatrixWorld(true);
    center.set(0, 0, 0).applyMatrix4(fruit.matrixWorld).project(camera);
    portrait = {
      x: box.x + (0.5 + 0.5 * center.x) * box.w,
      y: box.y + (0.5 - 0.5 * center.y) * box.h,
      size: (box.h * 0.196) / (2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - 0.3)),
    };
    return portrait;
  }
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  function draw(layout, apples) {
    const { box, w, h } = layout;
    const sx = canvas.width / w,
      sy = canvas.height / h;
    renderer.info.reset();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, canvas.width, canvas.height);
    renderer.clear();
    const view = [box.x * sx, (h - box.y - box.h) * sy, box.w * sx, box.h * sy].map(Math.round);
    renderer.setViewport(...view);
    renderer.setScissor(...view);
    renderer.setScissorTest(true);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, canvas.width, canvas.height);
    renderer.clearDepth();
    trays.draw(renderer, w, h, apples);
  }
  function resize(w, h, low = false) {
    const ratio = Math.min(
      low ? 1.25 : 2,
      devicePixelRatio,
      Math.sqrt((low ? 405000 : 1160000) / Math.max(w * h, 1))
    );
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    model.compact(low);
  }
  function dispose() {
    const shared = new Set();
    for (const group of [scene, ...trays.types])
      group.traverse((node) => {
        if (node.isMesh) {
          shared.add(node.geometry);
          shared.add(node.material);
          if (node.material.map) shared.add(node.material.map);
          if (node.isInstancedMesh) node.dispose();
        }
      });
    for (const item of shared) item.dispose();
    renderer.dispose();
  }
  return {
    pose,
    draw,
    resize,
    model,
    fruit,
    dispose,
    get portrait() {
      return portrait;
    },
  };
}
