// Included only in the QA/export build. No filesystem or network in the viewer.
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { MeshBVH } from 'three-mesh-bvh';
import * as T from 'three';
export function attach(ctx) {
  const { shop, model, gltf, mixer, stage, canvas, items } = ctx;
  const exporter = new GLTFExporter();
  // Sample in native C-life model units in the unanimated rest pose.
  // A small separation is expected over the fur. This is a gap test, not
  // a collision solver: it cannot exclude every intersection.
  const trees = new Map();
  function gap(part) {
    const name = { Coat: 'Waist', Head: 'Cheeks', PawR: 'PawRFingers', EarL: 'EarLBlade' }[part.parent.name];
    if (!name) return null; // light effects are intentionally suspended
    const mesh = model.getObjectByName(name);
    if (!trees.has(name)) trees.set(name, new MeshBVH(mesh.geometry.clone(), { indirect: true }));
    const tree = trees.get(name),
      point = new T.Vector3();
    let nearest = Infinity;
    part.traverse((m) => {
      if (!m.isMesh) return;
      const attr = m.geometry.attributes.position;
      const transform = mesh.matrixWorld.clone().invert().multiply(m.matrixWorld);
      for (let i = 0; i < attr.count && nearest > 0.05; i += Math.max(1, Math.floor(attr.count / 4500))) {
        point.fromBufferAttribute(attr, i).applyMatrix4(transform);
        const hit = tree.closestPointToPoint(point, {}, 0.04, nearest);
        if (hit) nearest = Math.min(nearest, hit.distance);
      }
    });
    if (!Number.isFinite(nearest)) throw Error('Invalid gap ' + part.name);
    return +nearest.toFixed(2);
  }
  async function inspect(id, save) {
    const item = items.find((i) => i.id === id);
    await shop.wear({ [item.slot]: id });
    const parts = shop.parts();
    const geometry = [];
    for (const part of parts) {
      if (part.parent.name !== part.userData.anchor || part.userData.id !== id) throw Error('anchor ' + id);
      part.traverse((m) => {
        if (!m.isMesh) return;
        const g = m.geometry;
        g.computeBoundingBox();
        const size = g.boundingBox.getSize(new T.Vector3());
        if (!size.toArray().every((x) => x > 0 && Number.isFinite(x))) throw Error('geometry ' + id);
        if (m.material.map) geometry.push(g.attributes.position.count);
      });
    }
    if (geometry.length !== parts.length) throw Error('missing print ' + id);
    const sockets = parts.map((part) => ({
      anchor: model.getObjectByName(part.userData.anchor),
      offset: part.position.clone(),
    }));
    for (const clip of gltf.animations) {
      mixer.stopAllAction();
      const a = mixer.clipAction(clip);
      a.play();
      a.time = clip.duration * 0.43;
      mixer.update(0);
      shop.grip();
      model.updateMatrixWorld(true);
      parts.forEach((part, i) => {
        const { anchor, offset } = sockets[i];
        const centre = offset.clone().applyMatrix4(anchor.matrixWorld);
        const actual = new T.Vector3().setFromMatrixPosition(part.matrixWorld);
        if (!(actual.distanceTo(centre) < 1e-6) || !part.matrixWorld.elements.every(Number.isFinite))
          throw Error('pose ' + clip.name + ' ' + id);
      });
    }
    mixer.stopAllAction();
    shop.grip();
    model.updateMatrixWorld(true);
    if (save) {
      // Keep the local garment transforms. Each root encodes the joint's
      // rest-world transform so a standalone GLB opens at the right scale.
      const scene = new T.Scene();
      for (const part of parts) {
        const anchor = new T.Group();
        anchor.name = part.parent.name;
        anchor.applyMatrix4(part.parent.matrixWorld);
        anchor.add(part.clone());
        scene.add(anchor);
      }
      const buffer = await exporter.parseAsync(scene, { binary: true });
      window.encoded = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(new Blob([buffer]));
      });
    }
    return {
      id,
      slot: item.slot,
      name: item.name,
      anchors: parts.map((g) => g.parent.name),
      restGaps: parts.map(gap),
      vertices: geometry,
      clips: gltf.animations.length,
    };
  }
  async function show(id, angle = 0) {
    const item = items.find((i) => i.id === id);
    await shop.wear({ [item.slot]: id });
    mixer.stopAllAction();
    const a = mixer.clipAction(gltf.animations.find((a) => a.name === 'Idle'));
    a.play();
    a.time = a.getClip().duration * 0.08;
    mixer.update(0);
    stage.renderer.setSize(320, 320, false);
    const span =
      { back: 733, glow: 825, hat: 540, bow: 510, eyes: 438, badge: 440, hand: 534 }[item.slot] || 685;
    const center = { hat: 411, bow: 408, eyes: 390, badge: 263, hand: 284 }[item.slot] || 300;
    stage.frame(angle, 7, span, 0, center);
    stage.draw();
    return canvas.toDataURL().split(',')[1];
  }
  window.probe = { ...ctx, inspect, show };
}
