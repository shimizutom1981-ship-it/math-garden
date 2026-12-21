import { face } from './face.js';
import { foliage } from './foliage.js';
import { torso } from './body.js';
import { satchel } from './satchel.js';
import { group, rad } from './shape.js';
import { paints } from './paint.js';

const faithful = {
  faceWidth: 131,
  headHeight: 101,
  headDepth: 104,
  spacing: 51,
  eye: 1,
  eyeY: -5,
  smile: 1,
  yaw: -7,
  chin: -18,
  roll: -12,
  height: 348,
  blush: 0.7,
  coat: '#ffecdc',
  shadow: '#e1af85',
  green: '#659044',
  ears: 1,
  blade: 1.044,
  earBend: 0.92,
  sprout: 1.04,
  tail: 1.026,
  tailSpan: 0.94,
  tailHigh: 0.983,
  tailDeep: 1.13,
  body: 1,
  chest: 1,
  paw: 1,
  bag: 1.025,
  tuft: 1,
  fuzz: 2430,
};
export const designs = {
  A: faithful,
  B: {
    ...faithful,
    faceWidth: 138,
    headHeight: 113,
    headDepth: 108,
    spacing: 54,
    eye: 1.125,
    eyeY: -10,
    smile: 1.09,
    blush: 0.88,
    chin: -12,
    roll: -8,
    height: 352,
    ears: 0.86,
    blade: 1.045,
    earBend: 0.8,
    sprout: 1.11,
    tail: 1.06,
    tailSpan: 0.95,
    tailHigh: 1.05,
    paw: 1.08,
    body: 0.98,
    tuft: 0.83,
    coat: '#ffece3',
    shadow: '#e8ab7d',
    green: '#69a94d',
  },
  C: {
    ...faithful,
    faceWidth: 135,
    headHeight: 109,
    headDepth: 113,
    eye: 1.04,
    roll: -10,
    chin: -15,
    height: 352,
    ears: 0.99,
    blade: 0.95,
    earBend: 1.38,
    body: 1.01,
    chest: 1.09,
    tail: 1.055,
    tailSpan: 0.96,
    tailDeep: 1.38,
    tailHigh: 1.08,
    tuft: 1.18,
    fuzz: 3350,
    coat: '#ffe9d2',
    shadow: '#df9c69',
    green: '#478958',
    bag: 1.05,
  },
};

export function sculpt(id) {
  // C remains the source of every proportion, expression and pivot.
  const d = id === 'C-lite' ? { ...designs.C, lite: true, fuzz: 1090 } : designs[id];
  const materials = paints();
  const root = group(null, 'Niwatchi_' + id);
  root.scale.setScalar(0.002);
  const base = group(root, 'Bounce');
  const body = group(base, 'Chest', 0, 32, 0);
  const coat = group(body, 'Coat', 0, -32, 0);
  const head = group(coat, 'Head', 0, d.height, 5);
  head.rotation.set(rad(d.chin), rad(d.yaw), rad(d.roll), 'ZYX');
  const limbs = torso(base, coat, materials, d);
  const faceParts = face(head, materials, d);
  const leaves = foliage(head, materials, d);
  const bag = satchel(coat, materials, d, limbs.surface);
  root.updateMatrixWorld(true);
  return { root, base, body, head, bag, ...limbs, ...faceParts, ...leaves };
}
