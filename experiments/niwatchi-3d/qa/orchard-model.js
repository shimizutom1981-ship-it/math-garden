import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { coach } from '../src/orchard/coach.js';
import { Behavior } from '../src/life/behavior.js';

export async function openStudio() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 720;
  const actor = await coach(canvas, { capture: true, model: '/models/niwatchi-C-lite.glb' });
  const { root, camera, scene } = actor.model;
  const box = { x: 0, y: 0, w: 720, h: 720 };
  const layout = { box, w: 720, h: 720 };
  const b = new Behavior({ random: () => 0.5 });
  b.lesson(true);
  function pose(lift = 0, tx = 0, ty = 0, action = 'idle', time = 0, speaking = false) {
    b.enter(action);
    b.update(time);
    b.watch(tx, ty);
    actor.pose(b, 0, layout, { hold: 1, lift, apple: 1, speaking, volume: lift }, true);
  }
  function photo(angle = 0, lift = 0, action = 'idle', time = 0, x = 0, y = 0) {
    pose(lift, x, y, action, time);
    if (angle) {
      const a = (angle * Math.PI) / 180;
      camera.position.set(3.45 * Math.sin(a) + 0.12, 1, 3.45 * Math.cos(a));
      camera.lookAt(0.12, 0.61, 0);
      camera.updateMatrixWorld();
    }
    actor.draw(layout, []);
    return canvas.toDataURL().split(',')[1];
  }
  function item(gold) {
    const hidden = scene.children.filter((n) => n.visible && !n.isLight);
    for (const n of hidden) n.visible = false;
    actor.draw(layout, [{ x: 360, y: 398, size: 608, gold }]);
    for (const n of hidden) n.visible = true;
    return canvas.toDataURL().split(',')[1];
  }
  // Confirm that low-detail meshes can be swapped back without stale
  // instance transforms, missing colour or changes to the original tray.
  function detailCheck() {
    const sceneImage = (low) => {
      actor.resize(720, 720, low);
      actor.draw(layout, [
        { x: 205, y: 390, size: 258 },
        { x: 515, y: 390, size: 258, gold: true },
      ]);
      const { calls, triangles } = actor.model.renderer.info.render;
      return { calls, triangles, frame: canvas.toDataURL() };
    };
    const before = sceneImage(false),
      low = sceneImage(true),
      after = sceneImage(false);
    return {
      restored: before.frame === after.frame,
      normal: before.triangles,
      compact: low.triangles,
      stableCalls: before.calls === low.calls && before.calls === after.calls,
    };
  }
  function quality() {
    const apple = actor.fruit,
      bvh = new MeshBVH(apple.geometry);
    const position = apple.geometry.attributes.position,
      index = apple.geometry.index;
    const p = new T.Vector3(),
      normal = p.clone(),
      tri = new T.Triangle(),
      nearest = {},
      matrix = new T.Matrix4();
    const fingers = ['PawRFingers', 'PawLFingers'].map((n) => root.getObjectByName(n));
    const avoid = ['Cheeks', 'Tongue', 'Cinnamon', 'Strap', 'StrapSeams', 'Waist'].map((n) =>
      root.getObjectByName(n)
    );
    function gap(m, inside) {
      matrix.copy(apple.matrixWorld).invert().multiply(m.matrixWorld);
      let min = Infinity;
      for (let i = 0; i < m.geometry.attributes.position.count; i++) {
        m.getVertexPosition(i, p).applyMatrix4(matrix);
        if (p.lengthSq() > 5) continue;
        bvh.closestPointToPoint(p, nearest);
        let d = nearest.distance;
        if (inside) {
          const offset = nearest.faceIndex * 3;
          tri.setFromAttributeAndIndices(
            position,
            index.getX(offset),
            index.getX(offset + 1),
            index.getX(offset + 2)
          );
          if (tri.getNormal(normal).dot(p.sub(nearest.point)) < 0) d = -d;
        }
        min = Math.min(min, d);
      }
      // In the resting rig the apple has a unit radius of 98 mm. Work in
      // chest space to factor out the common breathing / squash transform.
      return min * 98;
    }
    let max = -Infinity,
      min = Infinity,
      clearance = Infinity;
    const tests = [];
    for (const x of [-1, 0, 1])
      for (const y of [-0.45, 0.95])
        for (let j = 0; j <= 10; j++) {
          const lift = j / 10;
          pose(lift, x, y, j % 3 ? 'count' : 'try', 0.05 * j + 0.3, true);
          const contact = fingers.map((m) => gap(m, true));
          max = Math.max(max, ...contact);
          min = Math.min(min, ...contact);
          clearance = Math.min(clearance, ...avoid.map((m) => gap(m, false)));
          tests.push(contact);
        }
    return {
      samples: tests.length,
      minFingerMm: +min.toFixed(3),
      maxFingerMm: +max.toFixed(3),
      closestOtherVertexMm: +clearance.toFixed(3),
      appleTriangles: index.count / 3,
    };
  }
  return { photo, item, quality, detailCheck };
}
