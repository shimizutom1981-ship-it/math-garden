// Compare the decoded voice with mouth motion actually stored in the GLB.
// This checks timing of the energy envelope, not pronunciation or visemes.
import { NodeIO } from '@gltf-transform/core';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { readVoice } from '../scripts/orchard-clips.mjs';
const { samples, sampleRate, atlas } = await readVoice();
const dialogue = JSON.parse(await readFile('scripts/orchard-lines.json', 'utf8'));
const doc = await new NodeIO().read('models/niwatchi-C-orchard.glb');
const round = (x) => +x.toFixed(5);
function rms(start, duration) {
  const first = Math.round(start * sampleRate),
    last = Math.round((start + duration) * sampleRate);
  assert(first >= 0 && last <= samples.length);
  let sum = 0;
  for (let i = first; i < last; i++) sum += samples[i] ** 2;
  return Math.sqrt(sum / (last - first));
}
function pearson(x, y) {
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const center = (v) => v.map((p) => p - mean(v));
  const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  const a = center(x),
    b = center(y);
  return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));
}
const levels = Object.values(atlas).map(([start, duration]) => rms(start, duration));
const report = {
  sampleRate,
  seconds: round(samples.length / sampleRate),
  cues: levels.length,
  minRms: round(Math.min(...levels)),
  maxRms: round(Math.max(...levels)),
  peak: round(samples.reduce((v, x) => Math.max(v, Math.abs(x)), 0)),
  clips: {},
};
assert(report.minRms > 0.04 && report.peak < 1);
for (const animation of doc.getRoot().listAnimations()) {
  const cue = animation.getExtras().voice;
  if (!cue) continue;
  assert.deepEqual(atlas[cue.text], [cue.start, cue.duration]);
  assert.equal(cue.spoken, dialogue[cue.text][1]);
  assert.equal(cue.credit, 'VOICEVOX Nemo');
  const face = animation
    .listChannels()
    .filter((c) => ['Cheeks', 'Tongue', 'Cinnamon'].includes(c.getTargetNode().getName()));
  assert.equal(face.length, 3);
  const input = face[0].getSampler().getInput().getArray(),
    output = face[0].getSampler().getOutput().getArray();
  for (const c of face.slice(1)) {
    assert.deepEqual(c.getSampler().getInput().getArray(), input);
    assert.deepEqual(c.getSampler().getOutput().getArray(), output);
  }
  const energy = [],
    jaw = [];
  input.forEach((time, i) => {
    const t = time - cue.delay;
    if (t < -1e-5 || t >= cue.duration) return;
    // Compare with the sound in that single video frame. Do not reuse the
    // smoothing or look-ahead of the exporter.
    energy.push(rms(cue.start + t, 1 / 30));
    jaw.push(output[i * 3 + 2]);
  });
  const correlation = round(pearson(energy, jaw));
  const name = animation.getName();
  console.log(name, energy.length, 'speech frames, correlation', correlation);
  assert(correlation > 0.65 && Math.max(...jaw) - Math.min(...jaw) > 0.25, name);
  report.clips[name] = { frames: energy.length, correlation };
}
assert.equal(Object.keys(report.clips).length, 3);
console.log(report);
await writeFile('qa/orchard-audio.json', JSON.stringify(report, null, 2) + '\n');
