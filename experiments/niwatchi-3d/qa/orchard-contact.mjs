// Run against the reloaded GLB, with no access to the procedural hand rig.
// Compare actual triangles, including the morphed mouth, pads and fingers.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { AnimationMixer, BufferGeometry, Matrix4, LoopOnce, Vector3, Box3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshBVH } from 'three-mesh-bvh';

const bytes = await readFile('models/niwatchi-C-orchard.glb');
const glb = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
const cues = JSON.parse(await readFile('art/orchard-voice.json'));
const expected = JSON.parse(await readFile('qa/orchard-glb.json'))['C-orchard'];
const loader = new GLTFLoader().register(() => ({
  name: 'geometry_only',
  loadTexture: () => Promise.resolve(null),
}));
const { scene, animations } = await loader.parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  ''
);
const apple = scene.getObjectByName('OrchardApple');
const skin = new MeshBVH(apple.geometry);
const mixer = new AnimationMixer(scene);
const local = new Matrix4(),
  inverse = new Matrix4(),
  point = new Vector3(),
  bounds = new Box3();
const pieces = [];
scene.traverse((mesh) => {
  if (!mesh.isMesh || mesh === apple) return;
  const g = new BufferGeometry();
  g.setAttribute('position', mesh.geometry.attributes.position.clone());
  g.setIndex(mesh.geometry.index.clone());
  g.boundsTree = new MeshBVH(g);
  g.computeBoundingBox();
  pieces.push({ mesh, g, weights: [] });
});
assert.equal(pieces.length, expected.meshes - 1);

function contact(piece) {
  const { mesh, g, weights } = piece;
  const influences = mesh.morphTargetInfluences;
  if (influences?.some((v, i) => v !== weights[i])) {
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      mesh.getVertexPosition(i, point);
      pos.setXYZ(i, point.x, point.y, point.z);
    }
    piece.weights = [...influences];
    g.boundsTree.refit();
    g.computeBoundingBox();
  }
  local.multiplyMatrices(inverse, mesh.matrixWorld);
  bounds.copy(g.boundingBox).applyMatrix4(local);
  if (!bounds.intersectsBox(apple.geometry.boundingBox)) return false;
  return skin.intersectsGeometry(g, local);
}
const report = { frames: 0, meshesTested: pieces.length, clips: {} };
apple.geometry.computeBoundingBox();
for (const clip of animations) {
  const action = mixer.clipAction(clip);
  action.clampWhenFinished = true;
  action.setLoop(LoopOnce, 1).play();
  const voice = glb.animations.find((a) => a.name === clip.name).extras?.voice;
  assert.deepEqual(voice, expected.speech[clip.name]);
  if (voice) {
    assert.deepEqual(cues[voice.text], [voice.start, voice.duration]);
    assert(clip.duration >= voice.delay + voice.duration);
  }
  const ticks = Math.round(clip.duration * 30);
  const frames = { frames: ticks + 1, left: 0, right: 0, otherHits: 0 };
  for (let i = 0; i <= ticks; i++) {
    mixer.setTime(i === ticks ? clip.duration : i / 30);
    scene.updateMatrixWorld(true);
    inverse.copy(apple.matrixWorld).invert();
    for (const part of pieces) {
      if (!contact(part)) continue;
      const name = part.mesh.name;
      if (name === 'PawLFingers') frames.left++;
      else if (name === 'PawRFingers') frames.right++;
      else {
        if (!frames.otherHits) console.log('Unexpected contact', clip.name, i, name);
        frames.otherHits++;
      }
    }
  }
  report.clips[clip.name] = frames;
  report.frames += frames.frames;
  console.log(clip.name, frames);
  mixer.stopAllAction();
}
assert.equal(report.frames, expected.frames);
for (const [name, counts] of Object.entries(report.clips)) {
  assert(counts.left === counts.frames && counts.right === counts.frames, name + ' lost its grip');
  assert.equal(counts.otherHits, 0, name + ' penetrated a different part');
}
await writeFile('qa/orchard-contact.json', JSON.stringify(report, null, 2) + '\n');
