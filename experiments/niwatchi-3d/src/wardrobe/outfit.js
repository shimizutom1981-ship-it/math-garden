import * as T from 'three';
import { pattern } from './fabric.js';
import * as cuts from './cuts.js';

const joint = {
  hat: 'Head',
  bow: 'EarL',
  eyes: 'Head',
  badge: 'Coat',
  back: 'Coat',
  dress: 'Coat',
  hand: 'PawR',
  glow: 'Bounce',
  suit: 'Coat',
};

export function dispose(parts) {
  const maps = new Set();
  for (const g of parts) {
    g.removeFromParent();
    g.traverse((m) => {
      if (!m.isMesh) return;
      if (m.material.map) maps.add(m.material.map);
      m.material.dispose();
      m.geometry.dispose();
    });
  }
  maps.forEach((m) => m.dispose());
}

export async function tailor(model, item, look) {
  const { id, slot } = item;
  const parts = [];
  function part(anchor) {
    const node = new T.Group();
    node.name = id + '_' + anchor;
    node.userData = { id, slot, anchor };
    parts.push(node);
    return node;
  }
  const suit = !!look.suit;
  try {
    const main = part(slot === 'bow' && suit ? 'Head' : joint[slot]);
    if (slot === 'suit') {
      const [body, head] = await Promise.all(['jumper', 'hood'].map((k) => pattern(id, k)));
      cuts.dress(main, body, id, true);
      cuts.hood(part('Head'), head);
    } else {
      const print = await pattern(id);
      if (slot === 'badge') cuts.badge(main, print, id, !!(look.suit || look.dress));
      else if (slot === 'dress') cuts.dress(main, print, id);
      else cuts[slot](main, print, id, suit, model);
    }
    return parts;
  } catch (e) {
    dispose(parts);
    throw e;
  }
}

export function wardrobe(model) {
  const anchors = Object.fromEntries(
    [...new Set(Object.values(joint))].map((k) => [k, model.getObjectByName(k)])
  );
  if (Object.values(anchors).some((a) => !a)) throw Error('C-life anchor missing');
  const worn = new Map();
  let revision = 0;
  function show(name, visible) {
    model.getObjectByName(name).visible = visible;
  }
  async function wear(input) {
    const look = FlowerCatalog.clean(input);
    const stamp = ++revision;
    const keep = new Set(),
      next = [];
    try {
      for (const [slot, id] of Object.entries(look)) {
        const variant =
          slot === 'badge' ? !!(look.suit || look.dress) : ['bow', 'eyes'].includes(slot) && !!look.suit;
        const key = id + '-' + variant;
        keep.add(key);
        if (!worn.has(key)) next.push([key, await tailor(model, FlowerCatalog.get(id), look)]);
        if (stamp !== revision) {
          for (const [, parts] of next) dispose(parts);
          return false;
        }
      }
    } catch (e) {
      for (const [, parts] of next) dispose(parts);
      throw e;
    }
    for (const [key, parts] of worn)
      if (!keep.has(key)) {
        dispose(parts);
        worn.delete(key);
      }
    for (const [key, parts] of next) {
      worn.set(key, parts);
      parts.forEach((g) => anchors[g.userData.anchor].add(g));
    }
    for (const name of ['Strap', 'StrapSeams', 'Satchel'])
      show(name, !(look.dress || look.suit || look.badge));
    show('Plume', !cuts.capes.has(look.back));
    show('Seedling', !(look.hat || look.suit));
    for (const ear of ['EarR', 'EarL']) show(ear, !look.suit);
    return true;
  }
  function grip() {
    // The palm turns out during a wave. Keep the prop facing out, with
    // its origin still fixed in the fingers, even when the wrist turns.
    for (const parts of worn.values())
      for (const prop of parts) {
        if (prop.userData.slot !== 'hand') continue;
        const q = prop.parent.quaternion;
        const rest = new T.Quaternion().setFromEuler(
          new T.Euler(0.06, -0.47, prop.position.z > 80 ? -0.4 : 0.13, 'YXZ')
        );
        const target = new T.Quaternion().setFromEuler(
          new T.Euler(0, -0.12, prop.position.z > 80 ? 0.1 : 0.59)
        );
        prop.quaternion
          .copy(rest)
          .slerp(q.clone().invert().multiply(target), T.MathUtils.clamp((-q.x - 0.12) * 2.8, 0, 1));
      }
  }
  return { wear, grip, parts: () => Array.from(worn.values()).flat() };
}
