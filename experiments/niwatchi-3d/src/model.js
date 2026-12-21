import { face } from './face.js';
import { foliage } from './foliage.js';
import { torso } from './body.js';
import { satchel } from './satchel.js';
import { group, rad } from './shape.js';
import { paints } from './paint.js';

const faithful={
  faceWidth:127, headHeight:99, headDepth:101, spacing:52, eye:1, eyeY:-4, smile:1,
  yaw:-5, chin:-17, roll:-13, height:353, blush:.70,
  coat:'#ffe8d3', shadow:'#eab073', green:'#74963a',
  ears:1, blade:1, earBend:1, sprout:1,
  tail:1, tailSpan:1, tailHigh:1, tailDeep:1,
  body:1, chest:1, paw:1, bag:1, tuft:1, fuzz:1800
};
export const designs = {
  A:faithful,
  B:{ ...faithful, faceWidth:138, headHeight:113, headDepth:108,
    spacing:54, eye:1.16, eyeY:-11, smile:1.09, blush:.88, chin:-12, roll:-8, height:357,
    ears:.85, blade:1.02, earBend:.68, sprout:1.15, tail:1.07, tailSpan:1.08,
    tailHigh:1.05, paw:1.08, body:.98, tuft:.71, coat:'#ffe9d7', shadow:'#efaf7c', green:'#79af52' },
  C:{ ...faithful, faceWidth:130, headHeight:105, headDepth:113, eye:1.04,
    roll:-10, chin:-14, height:355, ears:.99, blade:.95, earBend:1.38,
    body:1.01, chest:1.09, tail:1.065, tailSpan:1.035, tailDeep:1.38, tailHigh:1.08,
    tuft:1.13, fuzz:2600, coat:'#ffe6c5', shadow:'#dd9659', green:'#498651', bag:1.05 }
};

export function sculpt(id) {
  const d=designs[id];
  const materials=paints();
  const root=group(null,'Niwatchi_'+id);
  root.scale.setScalar(.002);
  const base=group(root,'Bounce');
  const body=group(base,'Chest',0,32,0);
  const coat=group(body,'Coat',0,-32,0);
  const head=group(coat,'Head',0,d.height,5);
  head.rotation.set(rad(d.chin),rad(d.yaw),rad(d.roll),'ZYX');
  const limbs=torso(base,coat,materials,d);
  const faceParts=face(head,materials,d);
  const leaves=foliage(head,materials,d);
  const bag=satchel(coat,materials,d);
  root.updateMatrixWorld(true);
  return {root,base,body,head,bag,...limbs,...faceParts,...leaves};
}
