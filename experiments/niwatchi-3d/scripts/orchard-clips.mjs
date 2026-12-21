// Specialise the C-lite rig for a shop counter. Hands and fruit stay
// together for every frame, including the transitions in and out of a bow.
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { withApple } from '../src/orchard/hold.js';
import { loudness } from '../src/orchard/voice.js';
import { Behavior, follow, smooth } from '../src/life/behavior.js';

function removeOriginalClips(root) {
  const inputs = new Set();
  for (const animation of root.listAnimations()) {
    for (const sampler of animation.listSamplers()) {
      inputs.add(sampler.getInput());
      inputs.add(sampler.getOutput());
      sampler.dispose();
    }
    for (const channel of animation.listChannels()) channel.dispose();
    animation.dispose();
  }
  for (const input of inputs) if (input.listParents().every((p) => p === root)) input.dispose();
}
function shopGeometry(doc, apple, buffer) {
  const geometry = apple.geometry;
  const attribute = (values, type, normalized = false) =>
    doc.createAccessor().setType(type).setArray(values).setNormalized(normalized).setBuffer(buffer);
  const colors = Uint8Array.from(geometry.attributes.color.array, (n) =>
    Math.round(255 * Math.min(1, Math.max(0, n)))
  );
  const peel = doc
    .createMaterial('OrchardAppleSkin')
    .setDoubleSided(true)
    .setMetallicFactor(0)
    .setRoughnessFactor(0.42);
  const primitive = doc
    .createPrimitive()
    .setMaterial(peel)
    .setIndices(attribute(geometry.index.array, 'SCALAR'))
    .setAttribute('POSITION', attribute(geometry.attributes.position.array, 'VEC3'))
    .setAttribute('NORMAL', attribute(geometry.attributes.normal.array, 'VEC3'))
    .setAttribute('COLOR_0', attribute(colors, 'VEC3', true));
  const node = doc.createNode(apple.name).setMesh(doc.createMesh(apple.name).addPrimitive(primitive));
  doc
    .getRoot()
    .listNodes()
    .find((n) => n.getName() === 'Chest')
    .addChild(node);
  return node;
}
export async function readVoice() {
  const atlas = JSON.parse(await readFile('art/orchard-voice.json', 'utf8'));
  const sampleRate = 24000;
  const read = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', 'art/orchard-voice.mp3', '-ac', '1', '-ar', String(sampleRate), '-f', 'f32le', '-'],
    { maxBuffer: 32 * 1024 * 1024 }
  );
  if (read.error || read.status !== 0) throw read.error ?? Error(read.stderr.toString());
  const raw = read.stdout;
  const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  return { atlas, samples, sampleRate };
}

export async function orchardPerformance(doc, actor, hz, lead) {
  const root = doc.getRoot(),
    buffer = root.listBuffers()[0];
  removeOriginalClips(root);
  const prop = withApple(actor.root);
  shopGeometry(doc, prop.fruit, buffer);
  const b = new Behavior();
  actor.pose(b, 0, true);
  prop.perform(b, { hold: 1, apple: 1, lift: 0.19 });
  for (const node of root.listNodes()) {
    const part = actor.root.getObjectByName(node.getName());
    if (node.getName() === 'OrchardApple' || node.getName() === 'PawL' || node.getName() === 'PawR') {
      node
        .setTranslation(part.position.toArray())
        .setRotation(part.quaternion.toArray())
        .setScale(part.scale.toArray());
    }
    if (/^Paw[RL](Fingers|Pads)$/.test(node.getName()))
      node.getMesh().setWeights([...part.morphTargetInfluences]);
  }
  const { atlas, samples, sampleRate } = await readVoice();
  const speech = {};
  const dialogue = JSON.parse(await readFile('scripts/orchard-lines.json', 'utf8'));
  function line(name, text) {
    const [start, duration] = atlas[text];
    // text is the stable cue key. Captions for a standalone player can use spoken.
    speech[name] = {
      text,
      spoken: dialogue[text][1],
      credit: 'VOICEVOX Nemo',
      atlas: 'orchard-voice.mp3',
      start,
      duration,
      delay: lead / hz,
    };
    return [name, 'idle', duration + 0.25];
  }
  const clips = [
    ['Idle', 'idle', 3.6],
    ['Blink', 'idle', 1.5],
    ['Offer', 'idle', 2.55],
    ['Jump', 'jump', 1.95],
    ['Tilt', 'try', 2.65],
    ['Count', 'count', 3.32],
    line('Request', 'かごに 3こ いれてね'),
    line('GroupTen', 'まず かごを 10こに しよう'),
    line('Thanks', 'ありがとう！ ぜんぶ できたね！'),
  ];
  let volume = 0;
  function direct(b, name, tick) {
    const t = tick / hz;
    if (tick === 0) {
      volume = 0;
      if (name === 'Blink') b.blinkAt = 0.38;
      if (name === 'Thanks') b.enter('catch');
    }
    if (name === 'Count') b.watch(-0.84 + Math.floor(Math.min(4, t / 0.55)) * 0.42, 0.85, 0.38);
    if (name === 'Offer') b.watch(0, 0.7 - 0.86 * smooth((t - 0.4) / 0.65));
    if (name === 'GroupTen') b.watch(0.85 * Math.sin(2.3 * t), 0.44);
    if (name === 'Tilt') b.watch(-0.58, 0.48);
  }
  function apply(b, name, tick) {
    const t = tick / hz,
      line = speech[name];
    const speaking = line && t >= 0 && t < line.duration;
    const amp = speaking ? loudness(samples, sampleRate, line.start + t) : 0;
    volume = follow(volume, amp, amp > volume ? 38 : 25, 1 / hz);
    const give = name === 'Offer' ? smooth((t - 0.22) / 0.67) * (1 - smooth((t - 1.54) / 0.78)) : 0;
    const lift = Math.min(1, 0.19 + 0.12 * Math.sin(b.now * 2.1) + 0.55 * volume + 0.82 * give);
    prop.perform(b, { hold: 1, apple: 1, lift, speaking, volume });
  }
  return { clips, direct, apply, speech };
}
