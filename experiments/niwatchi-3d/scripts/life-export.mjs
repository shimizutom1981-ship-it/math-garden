// Bake the same procedural C poses for engines with only core glTF 2.0.
// Leave UV tracking, momentary blush, sound and the butterfly in the web app.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import validator from 'gltf-validator';
import { Texture, Quaternion, LoopOnce, AnimationMixer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Behavior, smooth } from '../src/life/behavior.js';
import { puppet } from '../src/life/puppet.js';
import { inspect } from '../src/metrics.js';
import { pack } from './pack.mjs';

const rate = 30,
  lead = 7,
  trail = 9;
const orchard = process.argv.includes('--orchard');
const originalClips = [
  ['Pet', 'pet', 2.4],
  ['FlickR', 'ear', 1.55, -1],
  ['FlickL', 'ear', 1.55, 1],
  ['WagTail', 'tail', 2.25],
  ['HighFiveR', 'paw', 1.9, -1],
  ['HighFiveL', 'paw', 1.9, 1],
  ['Tickle', 'tickle', 2.2],
  ['Sprout', 'sprout', 1.9],
  ['WashFace', 'wash', 3.6, -1],
  ['Sit', 'sit', 3.3],
  ['Yawn', 'yawn', 4.5],
  ['Nap', 'sit', 7.9],
  ['Approach', 'come', 5.45],
  ['Butterfly', 'chase', 5.1],
  ['Retry', 'try', 2.5],
  ['Bravo', 'bravo', 2.9],
];
function direct(b, clip, tick) {
  const t = tick / rate;
  if (clip === 'Pet' && t < 1.42) b.strokeHead(Math.sin(t * 8.1));
  if ((clip === 'Sit' && tick === 70) || (clip === 'Yawn' && tick === 106)) b.enter('idle');
  if (clip === 'Nap') {
    if (tick === 33) b.enter('sleep');
    if (tick === 162) b.enter('wake');
  }
  if (clip === 'Approach' && tick === 111) b.touch('come');
  if (clip === 'Butterfly') {
    if (tick < 84) b.watch(Math.sin(t * 2.06), -0.5 + 0.45 * Math.sin(t * 4.12));
    if (tick === 84) b.touch('catch', -1);
  }
}

const source = await readFile('models/niwatchi-C-lite.glb');
const hash = (b) => createHash('sha256').update(b).digest('hex');
const io = new NodeIO();
const doc = await io.readBinary(source);
const root = doc.getRoot(),
  buffer = root.listBuffers()[0];
const data = (type, array) =>
  doc.createAccessor().setType(type).setArray(new Float32Array(array)).setBuffer(buffer);
async function rig(bytes) {
  // Keep per-eye Texture transforms available for the simulation. The file
  // writer uses untouched binary image payloads from NodeIO.
  const loader = new GLTFLoader().register(() => ({
    name: 'bake_without_pixels',
    loadTexture: () => Promise.resolve(new Texture()),
  }));
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
}
const gltf = await rig(source);
const actor = puppet(gltf);
const performance = orchard
  ? await (await import('./orchard-clips.mjs')).orchardPerformance(doc, actor, rate, lead)
  : null;
const clips = performance?.clips ?? originalClips;
const nodes = new Map(root.listNodes().map((node) => [node.getName(), node]));
const parts = new Map();
actor.root.traverse((obj) => {
  if (nodes.has(obj.name)) parts.set(obj.name, obj);
});
assert.equal(parts.size, nodes.size);

// Add the two mouth shapes created by the live rig. The original Sad
// animation shares its single-weight curve across all three mouth pieces.
const face = ['Cheeks', 'Tongue', 'Cinnamon'];
for (const name of face) {
  const mesh = nodes.get(name).getMesh();
  const primitive = mesh.listPrimitives()[0];
  const morph = parts.get(name).geometry.morphAttributes;
  assert.equal(primitive.listTargets().length, 1);
  for (let i = 1; i <= 2; i++) {
    const target = doc
      .createPrimitiveTarget(i === 1 ? 'SoftSmile' : 'Yawn')
      .setAttribute('POSITION', data('VEC3', morph.position[i].array));
    primitive.addTarget(target);
  }
  mesh.setWeights([0, 0, 0]);
}
const expanded = new Set();
for (const a of root.listAnimations())
  for (const channel of a.listChannels()) {
    if (channel.getTargetPath() !== 'weights' || !face.includes(channel.getTargetNode().getName())) continue;
    const curve = channel.getSampler().getOutput();
    if (expanded.has(curve)) continue;
    expanded.add(curve);
    const values = curve.getArray();
    const packed = new Float32Array(values.length * 3);
    values.forEach((x, i) => {
      packed[3 * i] = x;
    });
    curve.setArray(packed);
  }

// All clips begin and end in the GLB bind pose. Use spherical interpolation
// across the short entry/exit ramps. The planted step is not time-warped.
const q0 = new Quaternion(),
  q1 = new Quaternion();
function channelSet() {
  const tracks = [];
  for (const [name, node] of nodes) {
    const part = parts.get(name);
    function track(path, type, rest, fetch) {
      tracks.push({ node, path, type, rest: [...rest], fetch, values: [] });
    }
    if (!part.isMesh || name === 'OrchardApple') {
      track('translation', 'VEC3', node.getTranslation(), () => {
        const value = part.position.toArray();
        if (part.parent === actor.root) value[2] += actor.root.position.z;
        return value;
      });
      track('rotation', 'VEC4', node.getRotation(), () => part.quaternion.toArray());
      track('scale', 'VEC3', node.getScale(), () => part.scale.toArray());
    } else if (part.morphTargetInfluences) {
      track('weights', 'SCALAR', node.getMesh().getWeights(), () => part.morphTargetInfluences);
    }
  }
  return tracks;
}
function sample(track, k) {
  const { values, rest, path, fetch } = track;
  const v = fetch();
  assert.equal(rest.length, v.length);
  if (path === 'rotation') {
    q0.fromArray(rest).slerp(q1.fromArray(v), k).normalize();
    if (values.length && q0.dot(q1.fromArray(values, values.length - 4)) < 0)
      q0.set(-q0.x, -q0.y, -q0.z, -q0.w);
    values.push(...q0.toArray());
  } else for (let i = 0; i < v.length; i++) values.push(rest[i] + k * (v[i] - rest[i]));
}
const recorded = [];
for (const [name, cue, seconds, side = 1] of clips) {
  const count = Math.round(seconds * rate);
  const b = new Behavior({ random: () => 0.48 });
  b.quiz = ['Retry', 'Bravo'].includes(name);
  const tracks = channelSet(),
    times = [];
  for (let tick = -lead; tick <= count + trail; tick++) {
    if (tick === 0) b.enter(cue, side);
    if (tick >= 0) (performance?.direct ?? direct)(b, name, tick);
    if (tick > 0) b.update(1 / rate);
    actor.pose(b, tick > 0 ? 1 / rate : 0, tick === -lead);
    performance?.apply(b, name, tick);
    const k = smooth(1 + tick / lead) * smooth(1 + (count - tick) / trail);
    times.push((tick + lead) / rate);
    for (const track of tracks) sample(track, k);
  }
  const animation = doc.createAnimation(name),
    input = data('SCALAR', times);
  if (performance?.speech[name]) animation.setExtras({ voice: performance.speech[name] });
  for (const track of tracks) {
    const { node, path, type, values, rest } = track;
    // Godot discards constant nonzero mesh weights on import. Key the
    // resting grip explicitly so both the finger and pad hold the fruit.
    const hold = orchard && path === 'weights' && rest.some((x) => x !== 0);
    if (!hold && !values.some((x, i) => Math.abs(x - rest[i % rest.length]) > 1e-7)) continue;
    const output = data(type, values);
    const sampler = doc.createAnimationSampler().setInput(input).setOutput(output);
    const channel = doc.createAnimationChannel().setTargetNode(node).setTargetPath(path).setSampler(sampler);
    animation.addSampler(sampler).addChannel(channel);
  }
  recorded.push({ name, times, tracks });
}
const bytes = await pack(await io.writeBinary(doc));
const dir = orchard ? '.work/orchard' : '.work/life';
await mkdir(dir, { recursive: true });
const id = orchard ? 'C-orchard' : 'C-life';
const file = 'models/niwatchi-' + id + '.glb';
const validation = await validator.validateBytes(bytes, { uri: file, maxIssues: 60 });
await writeFile(dir + '/validator.json', JSON.stringify(validation, null, 2) + '\n');
const { numErrors, numWarnings, numInfos, numHints, messages } = validation.issues;
if (messages.length) console.log(messages.slice(0, 3));
assert.equal(numErrors + numWarnings, 0, 'Khronos validator');
const result = await rig(bytes);
for (const name of face)
  assert.deepEqual(result.scene.getObjectByName(name).morphTargetDictionary, {
    Close: 0,
    SoftSmile: 1,
    Yawn: 2,
  });
const stats = inspect(result.scene, result.animations);
assert.equal(stats.meshes, orchard ? 25 : 24);
assert.equal(stats.clips.length, (orchard ? 0 : 9) + clips.length);
const reloaded = await io.readBinary(bytes);
assert.deepEqual(
  reloaded
    .getRoot()
    .listTextures()
    .map((tex) => hash(tex.getImage())),
  root.listTextures().map((tex) => hash(tex.getImage()))
);
// A fresh AnimationMixer, no live pose functions or bindings. Check every
// component, including values dropped as constant during optimization.
const mixer = new AnimationMixer(result.scene);
let frames = 0,
  maxError = 0;
for (const { name, times, tracks } of recorded) {
  const clip = result.animations.find((a) => a.name === name);
  const action = mixer.clipAction(clip);
  action.clampWhenFinished = true;
  action.setLoop(LoopOnce, 1).play();
  for (const track of tracks) track.object = result.scene.getObjectByName(track.node.getName());
  for (const [i, at] of times.entries()) {
    mixer.setTime(i === times.length - 1 ? clip.duration : at);
    for (const { object, path, values } of tracks) {
      const pose =
        path === 'weights'
          ? object.morphTargetInfluences
          : path === 'rotation'
            ? object.quaternion.toArray()
            : path === 'scale'
              ? object.scale.toArray()
              : object.position.toArray();
      for (let j = 0; j < pose.length; j++) {
        const delta = Math.abs(values[i * pose.length + j] - pose[j]);
        assert(Number.isFinite(delta) && delta < 0.0002, [name, object.name, path, i, delta].join(' '));
        maxError = Math.max(maxError, delta);
      }
    }
    frames++;
  }
  mixer.stopAllAction();
}
const report = {
  ...stats,
  speech: performance?.speech,
  bytes: bytes.byteLength,
  sha256: hash(bytes),
  sourceSha256: hash(source),
  sampleHz: rate,
  newClips: clips.length,
  frames,
  maxError,
  validation: { version: validation.validatorVersion, numErrors, numWarnings, numInfos, numHints },
};
await writeFile(file, bytes);
await writeFile(
  orchard ? 'qa/orchard-glb.json' : 'qa/life-model.json',
  JSON.stringify({ [id]: report }, null, 2) + '\n'
);
console.log(
  file,
  bytes.length,
  stats.clips.length,
  'clips',
  frames,
  'new samples',
  maxError,
  'max error',
  report.validation
);
