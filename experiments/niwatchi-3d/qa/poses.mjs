// Reference data for Godot: sample a real Three.js AnimationMixer at each
// authored instant. No WebGL required here. The render test checks textures.
import { readFile, writeFile } from 'node:fs/promises';
import { AnimationMixer, LoopOnce } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import assert from 'node:assert/strict';

export async function referencePoses(dir, metrics = 'qa/models.json') {
  const ids = Object.keys(JSON.parse(await readFile(metrics)));
  const loader = new GLTFLoader().register(() => ({
    name: 'pose_check_without_images',
    loadTexture: () => Promise.resolve(null),
  }));
  const manifest = {};
  for (const id of ids) {
    const bytes = await readFile('models/niwatchi-' + id + '.glb');
    const { scene, animations } = await loader.parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
      ''
    );
    const mixer = new AnimationMixer(scene);
    const nodes = [];
    scene.getObjectByName('Bounce').traverse((node) => nodes.push(node));
    const names = nodes.map((n) => n.name);
    assert(new Set(names).size === names.length && !names.includes(''));
    const poses = {
      nodes: names,
      shapes: nodes.map((n) =>
        Object.entries(n.morphTargetDictionary ?? {})
          .sort((a, b) => a[1] - b[1])
          .map(([key]) => key)
      ),
      samples: {},
    };
    manifest[id] = poses;
    const buffer = [];
    for (const clip of animations) {
      const ticks = Math.round(30 * clip.duration);
      poses.samples[clip.name] = ticks;
      const action = mixer.clipAction(clip);
      action.clampWhenFinished = true;
      action.setLoop(LoopOnce, 1).play();
      for (let i = 0; i <= ticks; i++) {
        mixer.setTime(i === ticks ? clip.duration : i / 30);
        scene.updateMatrixWorld(true);
        for (const node of nodes) {
          const m = node.matrixWorld.elements;
          for (const column of [12, 0, 4, 8]) buffer.push(m[column], m[column + 1], m[column + 2]);
          if (node.morphTargetInfluences) buffer.push(...node.morphTargetInfluences);
        }
      }
      mixer.stopAllAction();
    }
    await writeFile(dir + '/' + id + '.poses', new Uint8Array(new Float32Array(buffer).buffer));
  }
  await writeFile(dir + '/reference.json', JSON.stringify(manifest));
}
