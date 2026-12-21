import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Order, allTasks, courses, spots } from '../src/orchard/orders.js';
import { lines } from '../src/orchard/phrases.js';

function invariant(q) {
  const { rule } = q;
  const cells = spots(q.slots);
  const fruit = cells.filter((c) => c.id !== null);
  assert.deepEqual(
    fruit.map((p) => p.id).sort((a, b) => a - b),
    Array.from({ length: rule.start + rule.stock }, (_, i) => i)
  );
  assert.equal(q.delta, rule.target - q.count());
  assert.equal(q.count(1) + q.count(), rule.start + rule.stock);
  if (!rule.take) for (let i = 0; i < rule.start; i++) assert.equal(q.slots[0][i], i);
  for (const c of cells) if (q.fixed(c.id)) assert.equal(q.plan(c.r, c.i), null);
}
function travel(q, r, count) {
  while (count-- > 0) assert(q.move(r, q.first(r)) !== null);
}
const phrases = lines(),
  index = JSON.parse(await readFile('art/orchard-voice.json'));
assert.deepEqual(phrases.sort(), Object.keys(index).sort());
let last = 0;
for (const [a, d] of Object.values(index)) {
  assert(a >= last && d > 0.16);
  last = a + d;
}
assert.equal(courses.length, 4);
assert.equal(allTasks.length, 24);
let moves = 0,
  checks = 0,
  alternatives = 0;
for (const rule of allTasks) {
  const { start, n, target, take, fill, pack, ten, stock, size, answer, choices } = rule;
  assert(start <= size[0] && stock <= size[1]);
  assert.equal(target, take ? start - n : ten ? 10 : pack || fill ? n : start + n);
  assert.equal(answer, ten ? start + n : fill ? n - start : target);
  assert.equal(new Set(choices).size, 3);
  assert(choices.includes(answer));
  const max = take ? start : Math.min(size[0], stock + start);
  const min = take ? Math.max(0, start - size[1]) : start;
  for (let total = min; total <= max; total++) {
    const q = new Order(rule);
    travel(q, take ? 0 : 1, Math.abs(total - start));
    invariant(q);
    assert.equal(q.count(), total);
    const saved = structuredClone(q.slots);
    for (const { r, i } of spots(q.slots)) {
      // Empty destinations, arbitrary target pockets, and reversals.
      for (const j of [undefined, ...q.slots[1 - r].keys()]) {
        const changed = q.move(r, i, j);
        invariant(q);
        if (changed) {
          moves++;
          assert(!q.apply(changed), 'stale drag');
          assert(q.undo());
          assert.deepEqual(q.slots, saved);
        }
      }
    }
    assert.deepEqual(q.slots, saved);
    assert(phrases.includes(q.help()));
    assert.equal(q.check(), total === target);
    checks++;
    if (total !== target) {
      assert.equal(q.phase, 'move');
      assert.deepEqual(q.slots, saved);
      for (let i = 0; i < 10 && q.delta; i++) {
        const before = Math.abs(q.delta),
          h = q.hint();
        assert(h);
        assert(q.move(...h.from));
        invariant(q);
        assert.equal(Math.abs(q.delta), before - 1);
      }
      assert(q.check());
    }
    assert(!q.check());
    assert(!q.move(1, 0));
    assert(!q.undo());
    if (!pack) {
      assert.equal(q.phase, 'answer');
      assert.equal(q.counted().length, answer);
      assert(phrases.includes(q.help()));
      for (const x of choices.filter((x) => x !== answer)) {
        assert(!q.choose(x));
        assert.equal(q.phase, 'answer');
        alternatives++;
      }
      assert(!q.choose(-1));
      assert(q.choose(answer));
      assert(!q.choose(answer));
    }
    assert(q.solved);
    invariant(q);
  }
}
console.log({
  orders: allTasks.length,
  movesAndUndos: moves,
  totals: checks,
  wrongChoices: alternatives,
  voiceLines: phrases.length,
});
