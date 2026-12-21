import * as T from 'three';
import { clamp } from '../life/behavior.js';
import { appleGeometry, skin } from './apple.js';

// A second layer over a freshly posed C-lite. The interactive performance and
// offline glTF export share all grip constraints and mouth targets.
export function withApple(root) {
  const find = (name) => root.getObjectByName(name);
  const chest = find('Chest');
  const fruit = new T.Mesh(appleGeometry(), skin());
  fruit.name = 'OrchardApple';
  chest.add(fruit);
  const paws = [find('PawR'), find('PawL')];
  const jaw = ['Cheeks', 'Tongue', 'Cinnamon'].map(find);
  const hands = paws.map((paw, i) => ({ paw, s: i * 2 - 1 }));
  const temp = new T.Quaternion(),
    angles = new T.Euler();
  function perform(mind, action) {
    const amount = clamp(action.hold);
    const lift = action.lift || 0;
    // Constrain both forepaws in the chest's local frame. The apple travels
    // with the breathing chest, even as Niwatchi turns toward the learner.
    for (const { paw, s } of hands) {
      // The apple has five lobes and tilts slightly. Close each wrist
      // independently by less than a degree to keep the fingers in contact.
      const grasp = 0.275 + 0.008 * s - 0.017 * lift;
      angles.set(0.54 - 0.132 * lift, -s * grasp, -s * 0.46, 'YXZ');
      paw.scale.z *= 1 + 0.11 * amount;
      paw.quaternion.slerp(temp.setFromEuler(angles), amount);
      for (const mesh of paw.children)
        if (mesh.morphTargetInfluences)
          mesh.morphTargetInfluences[0] = mesh.morphTargetInfluences[0] * (1 - amount) + 0.08 * amount;
    }
    fruit.visible = action.apple > 0;
    fruit.scale.setScalar(action.apple * 49);
    // Cant the stem outward, clear of the mouth when looking down.
    fruit.rotation.set(-0.24, -0.11 + 0.23 * lift, 0.27);
    fruit.position.set(0, 200 + 9 * lift, 155 + 4 * lift);
    // Use the actual decoded voice envelope. Silent gaps close the mouth.
    if (action.speaking && !mind.still) {
      const amp = clamp(action.volume);
      for (const part of jaw) {
        const weights = part.morphTargetInfluences;
        weights[0] = 0.94 - 0.9 * amp;
        weights[1] = 0.25 * (1 - amp);
        weights[2] = 0.65 * amp;
      }
      find('Head').rotation.x += 0.026 * (1 - amp);
    }
    root.updateMatrixWorld(true);
  }
  return { fruit, perform };
}
