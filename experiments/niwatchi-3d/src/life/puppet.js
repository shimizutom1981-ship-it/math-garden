import * as T from 'three';
import { clamp, follow, smooth } from './behavior.js';

const rad = Math.PI / 180;
const { sin, cos, PI } = Math;
const turn = (x, y, z, order = 'ZYX') =>
  new T.Quaternion().setFromEuler(new T.Euler(x * rad, y * rad, z * rad, order));
const arc = (p) => sin(PI * clamp(p)) ** 2;
const swell = (t, up, hold, end) => smooth(t / up) * (1 - smooth((t - hold) / (end - hold)));

// Read the existing GLB jump without leaving bindings on the live rig.
// Each sampled pose is an absolute overlay on the procedural resting pose.
function jumper(root, clip) {
  const sample = clip.tracks.map((track) => {
    const { nodeName, propertyName } = T.PropertyBinding.parseTrackName(track.name);
    const node = root.getObjectByName(nodeName);
    const curve = track.createInterpolant();
    const value = node[propertyName];
    const copy = Array.isArray(value) ? null : value.clone();
    return (time, k) => {
      const data = curve.evaluate(time);
      if (!copy) for (let i = 0; i < value.length; i++) value[i] += (data[i] - value[i]) * k;
      else if (copy.isQuaternion) value.slerp(copy.fromArray(data), k);
      else value.lerp(copy.fromArray(data), k);
    };
  });
  return (time) => {
    const k = swell(time, 0.2, 1.17, clip.duration);
    if (k > 0) for (const apply of sample) apply(time, k);
    return arc((time - 0.08) / 1.19);
  };
}

function cheekTint(cheeks) {
  const { position, color } = cheeks.geometry.attributes;
  const warm = new T.Color('#ff5856');
  const fades = [];
  for (let i = 0; i < color.count; i++) {
    if (position.getZ(i) < 42) continue;
    const x = (Math.abs(position.getX(i)) - 75) / 32,
      y = (position.getY(i) + 22) / 16;
    const weight = 0.52 * Math.exp(-x * x - y * y);
    if (weight < 0.008) continue;
    fades.push([i, weight, new T.Color().fromBufferAttribute(color, i)]);
  }
  let current = 0;
  const temp = new T.Color();
  return (amount) => {
    const next = Math.round(50 * amount) / 50;
    if (next === current) return;
    current = next;
    for (const [i, k, c] of fades) {
      temp.copy(c).lerp(warm, k * next);
      color.setXYZ(i, temp.r, temp.g, temp.b);
    }
    color.needsUpdate = true;
  };
}

// Warp the muzzle, inner mouth and lip edge in the same local frame.
// These additional *relative* shapes are live only while this scene exists.
function softenMouth(node) {
  const g = node.geometry,
    src = g.attributes.position;
  const { position, normal } = g.morphAttributes;
  if (!g.morphTargetsRelative) throw Error('Relative face shapes expected');
  const delta = () => new T.BufferAttribute(new Float32Array(src.count * 3), 3);
  const smile = delta(),
    round = delta();
  for (let i = 0; i < src.count; i++) {
    const x = src.getX(i),
      y = src.getY(i),
      a = Math.abs(x);
    if (src.getZ(i) < 65 || a > 52) continue;
    const falloff = 1 - smooth((a - 22) / 30);
    const shutY = y + position[0].getY(i);
    const rise = (1 - smooth((Math.abs(shutY + 15) - 5) / 12)) * falloff;
    smile.setY(i, rise * (9 * smooth(a / 22) - 1.3));
    const weight = smooth((-y - 5) / 9) * (1 - smooth((-y - 49) / 24)) * falloff;
    round.setX(i, -0.36 * x * weight);
  }
  position.push(smile, round);
  normal.push(delta(), delta());
  node.updateMorphTargets();
}

// World-space footholds. A planted foot cancels out the movement of the
// pelvis. The return trip traverses the same contact points in reverse.
export function gait(distance, sign) {
  const cycle = distance * 4;
  const first = cycle - (sign === -1 ? 0 : 1);
  const at = sign === -1 ? 1.5 : 2.5;
  const z = at * smooth(first) + (4 - at) * smooth(first - 2);
  return { z: 32 * (z - cycle), lift: 21 * (arc(first) + arc(first - 2)) };
}
// Tuck or extend each foot on its own arc. At least one foot stays planted.
export function settleFoot(seat, sign) {
  const phase = clamp(seat * 2 - (sign < 0 ? 0 : 1));
  return { advance: smooth(phase), lift: 14 * arc(phase) };
}

export function puppet(gltf) {
  const root = gltf.scene;
  const find = (name) => root.getObjectByName(name);
  const body = find('Chest'),
    head = find('Head'),
    tail = find('Plume'),
    stem = find('Seedling');
  const tint = cheekTint(find('Cheeks'));
  const jaw = ['Cheeks', 'Tongue', 'Cinnamon'].map(find);
  jaw.forEach(softenMouth);
  const limbs = ['R', 'L'].map((s, i) => {
    const iris = find('Iris' + s),
      map = iris.material.map;
    map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
    map.needsUpdate = true;
    return {
      sign: i * 2 - 1,
      iris,
      map,
      lid: find('Lid' + s),
      ear: find('Ear' + s),
      hand: find('Paw' + s),
      foot: find('Foot' + s),
    };
  });
  const jump = jumper(
    root,
    gltf.animations.find((c) => c.name === 'Jump')
  );
  const rest = [];
  root.traverse((node) => {
    if (!node.isMesh) rest.push([node, node.position.clone(), node.quaternion.clone(), node.scale.clone()]);
  });

  // Use the real visible meshes for picking, including the moving ears,
  // fingers and tail. R/L in the GLB refer to the character's own sides.
  const ray = new T.Raycaster();
  const pick = (x, y, camera) => {
    ray.setFromCamera({ x, y }, camera);
    const hit = ray.intersectObject(root, true)[0];
    if (!hit) return null;
    const name = hit.object.name;
    const side = name.includes('EarR') || name.includes('PawR') ? -1 : 1;
    if (name.startsWith('Ear')) return ['ear', side];
    if (name.startsWith('Paw')) return ['paw', side];
    if (name === 'Shoot') return ['sprout', side];
    if (name === 'Curl') return ['tail', side];
    if (hit.object.parent === head) return ['pet', Math.sign(head.worldToLocal(hit.point).x)];
    return ['tickle', 1];
  };

  const mood = {};
  function pose(b, dt, snap = false) {
    for (const [n, p, q, s] of rest) {
      n.position.copy(p);
      n.quaternion.copy(q);
      n.scale.copy(s);
    }
    const now = b.still ? 0 : b.now,
      t = b.poseTime;
    const fade = (key, value, speed = 18) => {
      if (snap || b.still || mood[key] === undefined) mood[key] = value;
      else mood[key] = follow(mood[key], value, speed, dt);
      if (Math.abs(mood[key] - value) < 0.0001) mood[key] = value;
      return mood[key];
    };
    const is = (name) => b.name === name;
    const act = (name, up, hold, end, delay = 0) => (is(name) ? swell(t - delay, up, hold, end) : 0);
    const pet = act('pet', 0.28, 1.61, 2.25),
      ear = act('ear', 0.115, 0.23, 0.69);
    const tickle = act('tickle', 0.22, 1.6, 2.13);
    const sprout = act('sprout', 0.18, 0.65, 1.65);
    const swish = act('tail', 0.27, 1.51, 2.12);
    const wave = act('hello', 0.48, 1.87, 2.4);
    const paw = act('paw', 0.44, 1.25, 1.81);
    const cheer = act('bravo', 0.35, 2.26, 2.82, 0);
    const happy = act('catch', 0.31, 1.75, 2.23);
    const curious = act('try', 0.37, 1.62, 2.34);
    const groom = act('wash', 0.85, 2.71, 3.46);
    const wink = act('paw', 0.12, 0.61, 1.02, 0.26);
    const nap = is('sleep') ? smooth(t / 1.28) : 0;
    const yawn = act('yawn', 1.25, 2.02, 3.52);
    const stretch = act('wake', 0.66, 1.13, 1.98);
    const sit = smooth(b.seat);
    const sleepy = fade('nap', nap, 7);
    const restful = fade('rest', Math.max(sleepy, yawn * 0.77), 8);
    const come = act('come', 0.5, 1.15, 1.84, 1.21);
    const greet = fade('wave', wave + come, 20);
    const hold = fade('hold', pet, 13);
    const walking = sin(b.travel * PI * 4);
    const weight = sin(b.travel * PI * 8);
    const step = walking * walking;
    const lean = fade('lean', 0.86 * b.stroke * pet + 0.36 * pet * b.side, 10);
    const laugh = sin(19 * t) * tickle;
    const pulse = sin(now * 2.13) * (1 - restful) + sin(now * 1.68) * restful;
    const drift = sin(now * 1.16) * (1 - restful);
    const attention = fade('attend', Number(is('chase')) + 0.73 * happy + 0.5 * sprout, 9);
    const [tx, ty] = b.target();
    const x = fade('faceX', tx, 6.4),
      y = fade('faceY', ty, 6.4);
    const ix = fade('irisX', tx, 19),
      iy = fade('irisY', ty, 19);
    const quiet = fade(
      'quiet',
      Math.max(
        nap,
        act('yawn', 0.47, 0.67, 1.48),
        act('yawn', 0.63, 0.96, 1.46, 2.14),
        0.87 * groom,
        0.52 * curious,
        0.57 * swish,
        0.76 * sprout,
        0.63 * hold,
        0.43 * attention,
        0.45 * act('look', 0.3, 1.92, 2.52)
      ),
      14
    );
    const smiling = fade(
      'smile',
      Math.max(
        pet,
        tickle,
        act('catch', 0.18, 1.16, 1.65, 0.41),
        act('bravo', 0.18, 1, 1.45, 1.24),
        0.95 * stretch,
        0.97 * act('come', 0.22, 0.61, 1.01, 1.55)
      ),
      23
    );
    const closing = fade('shut', Math.max(nap, groom, yawn), 18);
    const warmth = fade('warmth', Math.max(pet, tickle, happy, paw, nap * 0.27), 6);
    tint(clamp(warmth + b.joy * 0.24));
    const openWide = fade('yawn', yawn, 10);
    for (const n of jaw) {
      n.morphTargetInfluences[0] = quiet;
      n.morphTargetInfluences[1] = quiet * quiet;
      n.morphTargetInfluences[2] = openWide;
    }
    root.position.z = 0.256 * b.travel;
    const shiver = sin(t * 16) * sprout;
    // Drop the hips back for sitting, move the feet forward. Inhale in
    // the chest without scaling the eyes or shortening the leaf ears.
    const round = fade(
      'round',
      0.048 * pet + 0.038 * swish + 0.025 * laugh + 0.167 * sit + 0.034 * sprout - 0.038 * stretch,
      12
    );
    body.position.y += -20 * sit + 5 * step + 4 * laugh;
    body.position.z -= 12 * sit;
    body.position.x += -9 * walking + 7 * sin(2 * PI * b.seat);
    body.scale.set(
      1 + 0.55 * round + 0.005 * pulse,
      1 - round + 0.011 * pulse,
      1 + 0.49 * round + 0.013 * pulse
    );
    body.rotation.set(
      rad * (2 * hold + 2 * curious + 2 * attention + 2 * swish - 2 * stretch),
      rad * (1.5 * drift + 3.5 * walking + 3.8 * x),
      rad * (-0.78 * drift - 1.4 * walking - 2.4 * greet + 2 * lean + 1.9 * laugh),
      'ZYX'
    );
    head.scale.set(1 / body.scale.x, 1 / body.scale.y, 1 / body.scale.z);
    const bow = fade(
      'bow',
      -5 +
        (b.quiz ? 23 : 15) * y +
        9 * nap +
        7 * yawn * -1 +
        4 * pet +
        4 * sprout -
        6 * stretch +
        7 * groom +
        5 * curious -
        7 * tickle +
        3.3 * laugh -
        3 * cheer,
      13
    );
    const tilt = fade(
      'tilt',
      -4 +
        8 * lean +
        13 * curious * b.side +
        6 * wave +
        7 * paw * -b.side +
        6 * swish +
        3 * ear * b.side -
        16 * nap -
        groom * b.side * (7 + 4 * cos(9 * t)) +
        11 * come +
        tickle * 4 * sin(10 * t) +
        3 * shiver -
        5 * attention,
      11
    );
    head.rotation.set(
      rad * (bow + 1.51 * pulse + 1.4 * b.blink + step * 1.8),
      rad * (19 * x + 1.8 * drift + 6 * groom * b.side + 3 * greet),
      rad * (tilt + 1.29 * drift - 3.3 * x - 1.8 * walking),
      'ZYX'
    );
    head.position.x += 24 * sleepy;
    head.position.y += -4 * hold - 9 * sleepy - 2 * b.blink + 3 * stretch;
    head.position.z += 4 * sleepy + 4 * hold + 5 * attention;
    const flick = fade(
      'wag',
      swish * (9 + 9 * sin((t - 0.45) * 9)) +
        3 * pet +
        4 * cheer +
        5 * greet +
        3 * laugh +
        6 * attention +
        3 * sprout,
      15
    );
    tail.rotation.set(
      rad * (2 * drift + 2 * walking + flick * 0.28),
      rad * (3 * drift + 6 * sin(t * 7) * swish + 4 * walking),
      rad * (2 * pulse + flick + 3 * sit),
      'ZYX'
    );
    stem.rotation.set(
      rad * (-3 * pulse + 7 * shiver + 3 * walking),
      rad * (4 * drift),
      rad * (-5 + 4 * drift - flick * 0.54 + shiver * 18 + 5 * weight - 6 * lean),
      'ZYX'
    );
    const satchel = find('Satchel');
    satchel.quaternion.multiply(turn(-2.2 * weight - 2 * laugh, 0, 2 * walking + 1.7 * laugh));
    for (const { sign: s, iris, map, lid, ear: leaf, hand, foot } of limbs) {
      const touched = b.side === s;
      const winkAmount = fade('wink' + s, touched ? wink : 0, 25);
      const joy = clamp(Math.max(smiling, winkAmount));
      const shut = clamp(Math.max(closing, b.blink) * (1 - joy));
      const half = Math.min(shut, 1 - joy - shut) * 2;
      iris.morphTargetInfluences.splice(0, 3, shut - 0.5 * half, joy, half);
      lid.morphTargetInfluences.splice(0, 2, shut, joy);
      // U runs from the inner to the outer corner on both meshes. Keep
      // the UV footprint inside each eye, even at extreme phone aspect ratios.
      const sx = 1 + 0.085 * Math.abs(ix) + 0.035 * attention;
      const sy = 1 + 0.095 * Math.abs(iy) + 0.042 * attention;
      map.repeat.set(sx, sy);
      map.offset.set((1 - sx) * 0.406 - s * 0.101 * ix, (1 - sy) * 0.528 - (b.quiz ? 0.17 : 0.09) * iy);
      const twitch = fade(
        'ear' + s,
        ear * (touched ? 1 : 0.1) + act('ear', 0.08, 0.11, 0.28, 0.46) * (touched ? -0.56 : 0.38),
        32
      );
      const droop = fade(
        'droop' + s,
        32 * nap +
          18 * yawn -
          5 * stretch +
          8 * pet +
          4 * sin(8 * t + s) * pet +
          7 * swish +
          9 * curious +
          3 * cheer * cos(12 * t) +
          4 * tickle * cos(14 * t + s * 0.3) +
          4 * groom -
          5 * attention +
          4 * sprout,
        12
      );
      leaf.rotation.set(
        rad * (2.7 * shift(now, s) + 3 * walking - 6 * twitch + 4 * sleepy),
        rad * (3 * drift + 6 * walking + 4 * x),
        rad * (s * (-droop - 18 * twitch - 1.45 * pulse) + 3.8 * weight + 2 * lean),
        'ZYX'
      );
      const reach = fade(
        'paw' + s,
        Math.max(s === -1 ? wave + come : 0, touched ? paw : 0, stretch * 0.75, cheer, happy * 0.94),
        23
      );
      const rub = fade('rub' + s, touched ? groom : 0, 14);
      const toward = fade('toward' + s, sin(t * 9.4) * groom, 16);
      const wag = sin((t - 0.49) * 12) * greet + sin(13 * t) * cheer * 0.68;
      hand.quaternion
        .slerp(turn(-9, s * 61, -s * 18, 'YXZ'), smooth(reach / 0.49))
        .slerp(turn(-66 + 6 * cheer, 7, -s * (49 + wag * 13 + 9 * paw)), smooth((reach - 0.37) / 0.63));
      hand.quaternion.slerp(turn(-39 - 9 * toward, -s * 15, -s * 16, 'YXZ'), rub);
      if (s === 1) hand.quaternion.slerp(turn(-14, -9, 4, 'YXZ'), sleepy);
      hand.quaternion.multiply(
        turn(
          8.2 * walking * s + 1.45 * pulse + 3 * sleepy + 3.5 * laugh + 7 * hold,
          9 * tickle * s - 4 * lean - 9 * s * sleepy,
          2.4 * drift + 3.3 * tickle * s
        )
      );
      for (const child of hand.children)
        if (child.morphTargetInfluences) child.morphTargetInfluences[0] = smooth((reach - 0.25) / 0.55);
      const leg = gait(b.travel, s);
      const restFoot = settleFoot(b.seat, s);
      foot.position.x += s * 9 * restFoot.advance;
      foot.position.z += leg.z + 54 * restFoot.advance;
      foot.position.y += leg.lift + restFoot.lift;
      foot.rotation.y += s * 0.21 * restFoot.advance;
    }
    const hop = b.jumpTime < 1.6 ? jump(b.jumpTime) : 0;
    root.updateMatrixWorld(true);
    return { hop, lift: find('Bounce').position.y / 106, x, y, ix, iy, nap: sleepy, sit, hold };
  }
  return { root, pose, pick };
}

function shift(t, sign) {
  return sin(3 * t + 0.52 * sign);
}
