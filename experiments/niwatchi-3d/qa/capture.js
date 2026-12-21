import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { newStage } from '../src/studio.js';

export async function capture(id) {
  const { scene: root, animations } = await new GLTFLoader().loadAsync('/models/niwatchi-' + id + '.glb');
  const canvas = document.createElement('canvas');
  const stage = newStage(canvas, true);
  const mixer = new T.AnimationMixer(root);
  stage.scene.add(root);
  function draw({
    size = 800,
    yaw = 12,
    pitch = 5,
    span = 710,
    cx = 68 * Math.cos((yaw * Math.PI) / 180),
    cy = 296,
    clip,
    time = 0,
    shadow = true,
    background = null,
    asCanvas = false,
  } = {}) {
    if (canvas.width !== size) stage.renderer.setSize(size, size);
    mixer.stopAllAction();
    if (clip) {
      mixer.clipAction(animations.find((c) => c.name === clip)).play();
      mixer.setTime(time);
    }
    stage.scene.background = background ? new T.Color(background) : null;
    stage.frame(yaw, pitch, span, cx, cy);
    stage.ground.visible = shadow;
    const jump = root.getObjectByName('Bounce').position.y / 106;
    stage.ground.children.forEach((p, i) => {
      p.material.opacity = [0.38, 0.48, 0.48, 0.16][i] * (1 - 0.68 * jump);
    });
    stage.draw();
    return asCanvas ? canvas : canvas.toDataURL('image/png').split(',')[1];
  }
  function dispose() {
    stage.renderer.dispose();
    stage.renderer.forceContextLoss();
  }
  return { draw, dispose };
}
