// Animation curves are authored in seconds, sampled into ordinary glTF TRS
// and morph tracks. Playback never requires a callback or a custom shader.
import * as T from 'three';
import { TAU, clamp, rad, smooth } from './shape.js';

export const motions = {
  Idle: 6,
  Blink: 1.1,
  Wave: 2.6,
  Jump: 1.6,
  Tilt: 2.6,
  Think: 3.6,
  Walk: 1.2,
  Look: 2.9,
  Sad: 3.2,
};
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const rotation = (x, y, z, order = 'ZYX') =>
  new T.Quaternion().setFromEuler(new T.Euler(rad(x), rad(y), rad(z), order));
const bow = (t) => Math.sin(Math.PI * t) ** 2;
const closeAt = (t, c) => pulse(t, c - 0.087, c, c + 0.056, c + 0.168);

// Outward sweep first, then lift. This leaves room for both cheeks and keeps
// the underside of the paw facing the observer at the top of the greeting.
function reach(hand, sign, k, wag, wide) {
  const out = rotation(-12, sign * 61, -sign * 18, 'YXZ');
  const raised = rotation(-66 + wide * 5, 7, -sign * (51 + wag + wide * 2));
  return hand.quaternion
    .clone()
    .slerp(out, smooth(0, 0.49, k))
    .slerp(raised, smooth(0.37, 1, k));
}

function pose(rig, clip, t, duration) {
  const { body, base, head, stem, hands, feet, tail, bag, ears, eyes, lines } = rig;
  const cycle = t / duration;
  const phase = TAU * cycle;
  const idle = clip === 'Idle',
    blink = clip === 'Blink',
    jump = clip === 'Jump';
  const walk = clip === 'Walk',
    wave = clip === 'Wave',
    tilt = clip === 'Tilt';
  const think = clip === 'Think',
    look = clip === 'Look';
  const sad = clip === 'Sad' ? pulse(t, 0.12, 0.9, 2.12, 3.11) : 0;
  const quiet = clip === 'Sad' ? pulse(t, 0.13, 0.65, 2.49, 3.04) : 0;
  const step = walk ? Math.sin(phase) : 0;
  const shift = walk ? Math.cos(phase) : 0;
  const gesture = wave ? pulse(t, 0.15, 0.61, 1.9, 2.44) : 0;
  const wag = Math.sin((t - 0.61) * TAU * 1.94) * gesture;
  const curiosity = tilt ? pulse(t, 0.23, 0.82, 1.59, 2.34) : 0;
  const ponder = think ? pulse(t, 0.13, 0.86, 2.69, 3.47) : 0;
  const inspect = look ? pulse(t, 0.19, 0.84, 2.18, 2.74) : 0;
  const breathe = idle ? Math.sin(phase * 2) : 0.35 * bow(cycle);
  const sway = idle ? Math.sin(phase) : 0;
  const joy = jump ? pulse(t, 0.39, 0.5, 0.728, 0.88) : 0;
  const blinkAmount =
    (idle ? closeAt(t, 1.66) + closeAt(t, 4.94) + closeAt(t, 5.26) : 0) +
    (blink ? closeAt(t, 0.45) : 0) +
    (wave ? closeAt(t, 0.37) : 0) +
    (tilt ? closeAt(t, 1.63) : 0) +
    (think ? closeAt(t, 1.12) : 0) +
    (look ? closeAt(t, 0.33) : 0) +
    (clip === 'Sad' ? pulse(t, 0.69, 1, 2.18, 2.48) : 0);

  // Anticipation, ballistic flight, compression, then a short damped settle.
  const air = jump ? clamp((t - 0.3) / 0.6) : 0;
  const arc = 4 * air * (1 - air);
  const prep = jump ? pulse(t, 0.02, 0.19, 0.19, 0.3) : 0;
  const landing = jump ? pulse(t, 0.88, 0.98, 0.98, 1.15) : 0;
  const rebound = jump ? pulse(t, 1.01, 1.145, 1.15, 1.36) : 0;
  const stretch = jump ? pulse(t, 0.19, 0.32, 0.32, 0.52) : 0;
  const squash = 0.051 * sad + 0.118 * prep + 0.147 * landing - 0.038 * rebound - 0.055 * stretch;
  const celebrate = jump ? pulse(t, 0.14, 0.437, 0.787, 1.15) : 0;
  const inertia = jump ? pulse(t, 0.23, 0.36, 0.4, 0.64) - pulse(t, 0.74, 0.975, 1.02, 1.25) : 0;
  const hop = arc * 106;
  const headBase = head.rotation;
  const nod = idle ? Math.sin(phase * 2 - 0.36) * 1.9 : 0;
  const sideTilt = idle ? 1.35 * Math.sin(phase - 0.7) : 0;
  const result = new Map();
  function set(node, properties) {
    result.set(node, properties);
  }
  const position = (node, x, y, z) => node.position.clone().add(new T.Vector3(x, y, z));
  set(base, { position: position(base, 0, hop, 0) });
  set(body, {
    scale: new T.Vector3(
      1 + 0.004 * breathe + 0.38 * squash,
      1 + 0.011 * breathe - squash,
      1 + 0.015 * breathe + 0.44 * squash
    ),
    quaternion: rotation(
      1.3 * ponder - 2 * celebrate,
      2 * sway + 4 * step + 3 * gesture,
      1.3 * shift - 0.64 * sway - 2.4 * gesture + 1.8 * curiosity
    ),
    position: position(body, walk ? -9 * shift : 0, walk ? 5 * step ** 2 : 0, 0),
  });
  const headX =
    27 * sad +
    nod +
    2.6 * blinkAmount +
    7 * prep -
    3 * arc +
    7 * landing +
    6 * gesture -
    6 * ponder +
    18 * inspect +
    1.5 * step;
  const headY = 2.2 * sway + 13 * gesture + 15 * inspect - 9 * ponder + 4 * curiosity;
  const headZ =
    8 * sad + sideTilt + 22 * curiosity + 4 * gesture + 2 * wag - 6 * ponder + 7 * inspect - 2 * step;
  set(head, {
    quaternion: rotation(
      (headBase.x * 180) / Math.PI + headX,
      (headBase.y * 180) / Math.PI + headY,
      (headBase.z * 180) / Math.PI + headZ
    ),
    position: position(head, 0, 3 * inspect + 3 * curiosity - 2 * blinkAmount, 4 * inspect),
  });
  for (const node of [...eyes, ...lines]) {
    if (node.morphTargetDictionary.HalfBlink !== undefined) {
      const half = 2 * Math.min(blinkAmount, 1 - blinkAmount);
      set(node, { morphTargetInfluences: [blinkAmount - 0.5 * half, joy, half] });
    } else set(node, { morphTargetInfluences: [blinkAmount, joy] });
  }
  for (const node of rig.smileParts) set(node, { morphTargetInfluences: [quiet] });
  const swish = idle ? Math.sin(phase - 0.43) : 0;
  set(tail, {
    quaternion: rotation(
      2 * swish + 3 * step,
      3.3 * swish + 3 * wag,
      -3 * sad + 2.4 * breathe + 5 * gesture - 3 * inertia + 3 * arc + 1.9 * shift
    ),
  });
  set(stem, {
    quaternion: rotation(
      -1.5 * breathe + 9 * inertia - 4 * step,
      4 * sway,
      -5.16 + 3 * swish - 4 * wag + step * 5 - 12 * inertia
    ),
  });
  set(bag, {
    quaternion: bag.quaternion
      .clone()
      .multiply(rotation(-2 * step - 3 * inertia, 0, -2 * step - 2.8 * inertia)),
    position: position(bag, 0, -1.2 * step - 2.5 * inertia, Math.abs(step) * 1.5 + arc * 3),
  });
  for (let i = 0; i < 2; i++) {
    const sign = i * 2 - 1,
      hand = hands[i],
      foot = feet[i];
    const lift = (i === 0 ? gesture : 0) + celebrate;
    const opening = smooth(0.21, 0.8, lift);
    const earPitch = idle ? 2 * Math.sin(2 * phase + 0.55 * sign) : 0;
    set(ears[i], {
      quaternion: rotation(
        earPitch + 2.4 * step - 7 * inertia,
        2 * swish + 2 * wag,
        sign * (-17 * sad - 2 * breathe - 6 * gesture - 9 * inertia - 7 * ponder + 2 * blinkAmount) +
          2 * step +
          4 * wag
      ),
    });
    const handPose = reach(hand, sign, lift, i === 0 ? wag * 12 : 0, celebrate);
    if (think && i === 0) handPose.slerp(rotation(-14, 40, 26, 'YXZ'), ponder);
    handPose.multiply(
      rotation(
        12 * sad + 1.8 * breathe + 10 * step * sign + 3 * prep,
        1.6 * sway,
        2.5 * gesture * (i === 1 ? 1 : 0)
      )
    );
    set(hand, { quaternion: handPose });
    for (const part of hand.children) {
      if (part.morphTargetInfluences) set(part, { morphTargetInfluences: [opening] });
    }
    const swing = Math.max(0, sign * step);
    set(foot, {
      position: position(
        foot,
        sign * 4 * arc,
        16 * swing + 8.1 * arc,
        walk ? -sign * shift * 23 : arc * sign * 9
      ),
      quaternion: foot.quaternion.clone().multiply(rotation(6 * swing * shift + arc * (sign * 8 + 3), 0, 0)),
    });
  }
  return result;
}

export function animate(rig) {
  return Object.entries(motions).map(([clip, duration]) => {
    const ticks = Math.round(duration * 30);
    const channels = new Map();
    for (let frame = 0; frame <= ticks; frame++) {
      const time = (frame * duration) / ticks;
      for (const [node, values] of pose(rig, clip, time, duration)) {
        for (const [property, item] of Object.entries(values)) {
          const key = node.name + '.' + property;
          if (!channels.has(key)) channels.set(key, { property, times: [], samples: [] });
          const channel = channels.get(key);
          channel.times.push(time);
          channel.samples.push(Array.isArray(item) ? item : item.toArray());
        }
      }
    }
    const tracks = [];
    for (const [key, { property, times, samples }] of channels) {
      const identical = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-7);
      if (samples.every((s) => identical(s, samples[0]))) continue;
      const keep = samples.map(
        (s, i) => i === 0 || i === ticks || !identical(s, samples[i - 1]) || !identical(s, samples[i + 1])
      );
      const type =
        property === 'quaternion'
          ? T.QuaternionKeyframeTrack
          : property === 'morphTargetInfluences'
            ? T.NumberKeyframeTrack
            : T.VectorKeyframeTrack;
      tracks.push(
        new type(
          key,
          times.filter((_, i) => keep[i]),
          samples.filter((_, i) => keep[i]).flat()
        )
      );
    }
    return new T.AnimationClip(clip, duration, tracks);
  });
}
