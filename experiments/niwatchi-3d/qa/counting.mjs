// Drive the same lesson on the hosted page, the offline file and the
// fallback, without assuming which numbers the game picked.
import assert from 'node:assert/strict';
import { questions } from '../src/counting.js';

export function checkQuestions() {
  // Enumerate both end counts and all 4 × 3 draws per choice set.
  const coverage = new Set();
  for (const low of [0, 0.99])
    for (const high of [0, 0.99])
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          const stream = [
            low,
            high,
            ...Array(3)
              .fill([i / 4, j / 3])
              .flat(),
          ];
          const rounds = questions(() => stream.shift());
          assert.deepEqual(
            rounds.map((r) => r.count),
            [low ? 2 : 1, 3, high ? 5 : 4]
          );
          for (const { choices, count } of rounds) {
            assert.equal(choices.length, 3);
            assert(choices.includes(count));
            assert.deepEqual(choices, [...new Set(choices)].sort());
            assert(choices.every((n) => n >= 1 && n <= 5));
            coverage.add(count + '-' + choices.join(''));
          }
        }
  assert.equal(coverage.size, 30);
}

export async function testPlay(page, { touch = false, shot, fallback = false, playOnly = false } = {}) {
  const press = (item) => (touch ? item.tap() : item.click());
  const get = (selector) => page.locator(selector);
  const motion = async (name) => {
    assert.equal(await get('.stage').getAttribute('data-motion'), name);
    if (fallback) {
      assert(await get('.cue-image').isVisible());
      const part = await get('.cue-image').evaluate((el) =>
        getComputedStyle(el).backgroundPosition.replace(/\b0px/g, '0%')
      );
      assert.equal(part, { Wave: '0% 0%', Look: '100% 0%', Tilt: '0% 100%', Jump: '100% 100%' }[name]);
    }
  };
  if (!playOnly) await press(get('#try'));
  await get('.puzzle').waitFor();
  if (!fallback) await get('[data-variant=C-lite]').waitFor();
  await motion('Wave');
  for (let i = 0; i < 3; i++) {
    const items = get('#tray button');
    const n = await items.count();
    const choices = get('#numbers button');
    const numbers = (await choices.allInnerTexts()).map(Number);
    assert.equal(numbers.length, 3);
    assert(numbers.includes(n));
    assert.equal(await get('#round').innerText(), 'もんだい ' + (i + 1) + ' / 3');
    assert.equal(await get('#steps .earned').count(), i);
    assert.equal(await get('#tray b').count(), 0);
    if (i === 0) {
      await shot?.(page, 'play-start');
      await press(choices.nth(numbers.findIndex((x) => x !== n)));
      assert.equal(await get('.puzzle').getAttribute('data-result'), 'retry');
      assert.equal(await get('#steps .earned').count(), 0);
      await motion('Tilt');
    }
    // Try both counting directions, including an accidental double tap.
    const item = (j) => items.nth(touch ? j : n - 1 - j);
    await press(item(0));
    await press(item(0));
    assert.equal(await get('#tray b').count(), 1);
    for (let j = 1; j < n; j++) {
      await press(item(j));
      if (i === 1 && j === 1) await shot?.(page, 'play-count');
    }
    await motion('Look');
    assert.deepEqual(
      (await get('#tray b').allInnerTexts()).map(Number).sort(),
      Array.from({ length: n }, (_, i) => i + 1)
    );
    await press(choices.nth(numbers.indexOf(n)));
    assert.equal(await get('.puzzle').getAttribute('data-result'), 'win');
    assert.equal(await get('#steps .earned').count(), i + 1);
    assert.equal(await get('#numbers').isVisible(), false);
    await motion('Jump');
    if (i === 2) {
      assert.equal(await get('#feedback').innerText(), 'ぜんぶ できたね！');
      await shot?.(page, 'play-win');
    }
    await press(get('#next'));
  }
  await motion('Wave');
  assert.equal(await get('#steps .earned').count(), 0);
  assert.equal(await get('#round').innerText(), 'もんだい 1 / 3');
  if (playOnly) {
    assert(!(await get('#back').isVisible()));
    await page.keyboard.press('Escape');
    assert(await get('.puzzle').isVisible());
    return;
  }
  await press(get('#back'));
  await get('.puzzle').waitFor({ state: 'hidden' });
  assert(await get('#try').isVisible());
}
