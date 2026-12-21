import assert from 'node:assert/strict';
import { touchMovie } from './touch-movie.mjs';
await touchMovie('orchard', {
  shots: ['open', 'split', 'jump'],
  gain: 0.98,
  credit:
    'Japanese speech synthesized and edited using HTS Voice Mei, MMDAgent Project Team, © 2009–2013 Nagoya Institute of Technology, CC BY 3.0 https://creativecommons.org/licenses/by/3.0/',
  async sequence({ page, record, center, save }) {
    const phase = async (value) => assert.equal(await page.getAttribute('#shop', 'data-phase'), value);
    const total = async (n) => assert.equal(await page.getAttribute('#basket', 'data-total'), String(n));
    const slot = (id, i) => '#' + id + ' .slot:nth-child(' + i + ')';
    const tap = (selector, seconds) => record(seconds, { tap: selector });
    async function move(i, j) {
      const a = await center(slot('crate', i)),
        b = await center(slot('basket', j));
      await record(0.85, {
        drag: (u) => {
          const k = u * u * (3 - 2 * u);
          return { x: a.x + (b.x - a.x) * k - 14 * Math.sin(Math.PI * k), y: a.y + (b.y - a.y) * k };
        },
      });
    }
    const choose = async (n, time) => {
      const index = (await page.locator('#choices button').allInnerTexts()).map(Number).indexOf(n);
      assert(index >= 0);
      await tap('#choices button:nth-child(' + (index + 1) + ')', time);
    };
    await record(0.87);
    await tap('#sound', 0.95);
    save('open');
    assert.equal(await page.getAttribute('#shop', 'data-talking'), 'true');
    await record(1.72);
    await move(1, 1);
    await record(1.26);
    await total(1);
    await tap('#check', 2.65);
    await phase('move');
    save('retry');
    await tap(slot('crate', 2), 1.16);
    await tap(slot('basket', 3), 1.37);
    await total(3);
    await tap('#check', 0.62);
    await phase('won');
    save('first');
    await record(1.83);
    await tap('#courses', 1.85);
    save('courses');
    await tap('#routes button:last-child', 2.75);
    await total(8);
    await tap('#show', 1.42);
    await total(9);
    save('demo');
    await record(3.08);
    await total(8);
    await move(1, 9);
    await record(1.06);
    await tap(slot('crate', 2), 1.2);
    await total(10);
    await tap('#check', 2.46);
    await phase('answer');
    save('split');
    await choose(5, 2.74);
    await phase('answer');
    await choose(15, 0.6);
    await phase('won');
    save('jump');
    await record(2.13);
    for (const [n, count] of [
      [13, 4],
      [14, 1],
    ]) {
      await tap('#next', 2.64);
      for (let i = 1; i <= count; i++) await tap(slot('crate', i), 1.22);
      await total(10);
      await tap('#check', 2.46);
      await phase('answer');
      await choose(n, 2.7);
      await phase('won');
    }
    await tap('#next', 3.33);
    await phase('receipt');
    assert.equal(await page.locator('#answers div').count(), 3);
    save('receipt');
  },
});
