import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { inspect } from '../src/metrics.js';
import { newStage } from '../src/studio.js';

function expect(ok, msg) {
  if (!ok) throw new Error('GLB round-trip: ' + msg);
}
function equalBuffers(a, b, label) {
  expect(a.length === b.length, label + ' length');
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) throw new Error(label + ' differs at ' + i);
}
function pixels(map) {
  const canvas = document.createElement('canvas');
  canvas.width = map.image.width;
  canvas.height = map.image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(map.image, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

function readFrame(stage, root, mixer, clips, name, time) {
  mixer.stopAllAction();
  if (name) {
    const action = mixer.clipAction(clips.find((c) => c.name === name));
    action.play();
    mixer.setTime(time);
  }
  const { renderer, scene } = stage;
  stage.frame(12, 5, 815, 42, 335);
  scene.add(root);
  stage.draw();
  const gl = renderer.getContext(),
    size = renderer.domElement.width;
  const rgba = new Uint8Array(size * size * 4);
  gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  scene.remove(root);
  return rgba;
}

// Compare a fresh network load from disk against the procedural source. Test
// both the values and the rendered result; neither alone exercises everything.
export async function compare(source, id) {
  const gltf = await new GLTFLoader().loadAsync('/models/niwatchi-' + id + '.glb');
  const actual = inspect(gltf.scene, gltf.animations);
  expect(JSON.stringify(actual) === JSON.stringify(inspect(source.root, source.clips)), 'metrics');
  const textures = new Set();
  source.root.traverse((a) => {
    const b = gltf.scene.getObjectByName(a.name);
    expect(b, a.name + ' node');
    if (!a.isMesh) return;
    const g = a.geometry,
      h = b.geometry;
    equalBuffers(g.index.array, h.index.array, a.name + ' indices');
    for (const [k, attr] of Object.entries(g.attributes)) {
      equalBuffers(attr.array, h.attributes[k].array, a.name + ' ' + k);
      expect(attr.normalized === h.attributes[k].normalized, k + ' normalized');
    }
    for (const [k, targets] of Object.entries(g.morphAttributes)) {
      targets.forEach((attr, i) =>
        equalBuffers(attr.array, h.morphAttributes[k][i].array, a.name + ' ' + k + ' morph ' + i)
      );
    }
    const x = a.material,
      y = b.material;
    expect(
      x.roughness === y.roughness &&
        x.metalness === y.metalness &&
        x.side === y.side &&
        x.color.equals(y.color) &&
        x.vertexColors === y.vertexColors,
      a.name + ' PBR'
    );
    if (x.map && !textures.has(x.map)) {
      textures.add(x.map);
      expect(
        x.map.colorSpace === y.map.colorSpace &&
          x.map.wrapS === y.map.wrapS &&
          x.map.wrapT === y.map.wrapT &&
          x.map.flipY === y.map.flipY,
        a.name + ' sampler'
      );
      equalBuffers(pixels(x.map), pixels(y.map), a.name + ' texels');
    }
  });
  let trackCount = 0;
  for (const a of source.clips) {
    const b = gltf.animations.find((c) => c.name === a.name);
    expect(a.tracks.length === b.tracks.length, 'track count');
    for (const x of a.tracks) {
      const y = b.tracks.find((t) => t.name === x.name);
      expect(y, x.name + ' target');
      equalBuffers(x.times, y.times, a.name + ' time');
      equalBuffers(x.values, y.values, a.name + ' values');
      trackCount++;
    }
  }
  const canvas = document.createElement('canvas');
  const stage = newStage(canvas, true);
  stage.renderer.setSize(360, 360);
  stage.scene.background = new T.Color('#eaf3e6');
  const m1 = new T.AnimationMixer(source.root),
    m2 = new T.AnimationMixer(gltf.scene);
  let maxChannelError = 0,
    total = 0,
    n = 0;
  const samples = {
    Idle: 0.72,
    Blink: 0.47,
    Wave: 0.91,
    Jump: 0.6,
    Tilt: 1.07,
    Walk: 0.3,
    Look: 1.07,
    Think: 1.82,
    Sad: 1.41,
  };
  for (const name of [null, ...source.clips.map((c) => c.name)]) {
    const a = readFrame(stage, source.root, m1, source.clips, name, samples[name]);
    const b = readFrame(stage, gltf.scene, m2, gltf.animations, name, samples[name]);
    for (let i = 0; i < a.length; i++) {
      const error = Math.abs(a[i] - b[i]);
      maxChannelError = Math.max(maxChannelError, error);
      total += error;
    }
    n += a.length;
  }
  const meanChannelError = total / n;
  expect(meanChannelError < 0.5, 'pixel MAE ' + meanChannelError);
  stage.renderer.dispose();
  stage.renderer.forceContextLoss();
  return {
    texturesCompared: textures.size,
    tracksCompared: trackCount,
    framesCompared: 1 + source.clips.length,
    maxChannelError,
    meanChannelError: +meanChannelError.toFixed(6),
  };
}
