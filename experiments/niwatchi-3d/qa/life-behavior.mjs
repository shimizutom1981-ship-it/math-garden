import assert from 'node:assert/strict';
import { Behavior, cues } from '../src/life/behavior.js';
import { gait, settleFoot } from '../src/life/puppet.js';
import { Detail } from '../src/life/detail.js';

export function checkBehavior() {
  const detail = new Detail();
  const pace = (hz, n) => {
    for (let i = 0; i < n; i++) detail.sample(1 / hz);
  };
  pace(6, 1);
  pace(24, 17);
  assert(!detail.compact);
  pace(15, 18);
  assert(detail.compact);
  pace(30, 180);
  assert(detail.compact);
  pace(55, 108);
  assert(!detail.compact);
  const events = [];
  const b = new Behavior({
    notify: (name) => {
      if (name !== 'idle') events.push(name);
    },
    random: () => 0.67,
  });
  const advance = (seconds) => {
    for (let i = 0; i < seconds * 50; i++) b.update(0.02);
  };
  advance(62);
  assert.deepEqual(events, ['look', 'wash', 'come', 'back', 'sit', 'yawn', 'sleep']);
  b.touch('wake');
  assert(!b.sleeping);
  advance(3);
  b.touch('pet', -1);
  for (let i = 0; i < 120; i++) {
    b.strokeHead(Math.sin(i / 5));
    advance(0.06);
  }
  assert.equal(b.name, 'pet');
  advance(2.7);
  assert.equal(b.name, 'idle');
  b.touch('chase');
  advance(62);
  assert(b.butterfly);
  b.touch('catch');
  advance(3);
  assert.equal(b.name, 'chase');
  b.touch('chase');
  assert(!b.butterfly);
  b.lesson(true);
  advance(90);
  for (const signal of ['sleep', 'pet', 'tail', 'come', 'chase']) b.touch(signal);
  assert.equal(b.name, 'idle');
  b.respond('Jump');
  advance(0.59);
  b.respond('Look');
  assert(b.jumpTime > 0.58 && b.jumpTime < 0.64);
  advance(0.7);
  assert(b.jumpTime > 1.25);
  b.respond('Tilt');
  assert.equal(b.streak, 0);
  b.respond('Tilt');
  assert.equal(b.attempts, 2);
  b.respond('Jump');
  assert.equal(b.streak, 1);
  b.respond('Jump');
  b.respond('Jump');
  assert.equal(b.name, 'bravo');
  b.respond('Wave');
  assert.equal(b.streak, 0);
  b.lesson(false);
  b.setReduced(true);
  advance(90);
  assert.equal(b.name, 'idle');
  for (const name of Object.keys(cues)) {
    b.enter(name);
    const sample = b.poseTime;
    advance(0.1);
    assert.equal(b.poseTime, sample);
    assert.equal(b.blink, 0);
  }
  // In both directions one foot remains planted, with no slide along z.
  for (const dir of [-1, 1]) {
    const prior = [{}, {}];
    for (let i = 0; i <= 400; i++) {
      const d = dir === 1 ? i / 400 : 1 - i / 400;
      let standing = 0,
        planted = 0;
      for (let j = 0; j < 2; j++) {
        const seat = settleFoot(d, 2 * j - 1);
        if (seat.lift < 1e-8) {
          assert(seat.advance === 0 || seat.advance === 1);
          planted++;
        }
        const leg = gait(d, 2 * j - 1);
        const z = leg.z + 128 * d;
        const down = leg.lift < 1e-8;
        if (down) standing++;
        if (prior[j].down && down) assert(Math.abs(prior[j].z - z) < 1e-8);
        prior[j] = { down, z };
      }
      assert(standing >= 1);
      assert(planted >= 1);
    }
  }
  console.log(
    'Autonomous sequence, input priority, streaks, landing, reduced motion and planted steps passed.'
  );
}
