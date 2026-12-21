import assert from 'node:assert/strict';
import { touchMovie } from './touch-movie.mjs';
await touchMovie('life', {
  shots: ['pet', 'nap', 'jump'],
  gain: 5,
  async sequence({ page, record, save }) {
    const area = await page.locator('#screen').boundingBox();
    const at = (x, y) => ({ x: area.x + area.width * x, y: area.y + area.height * y });
    const dock = (id) => '[data-act=' + id + ']';

    await record(1, { cue: 'hello' });
    save('hello');
    await record(1.75, { tap: '#sound' });
    assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true');
    await record(0.95, {
      drag: (p) => at(0.41 + 0.103 * Math.sin(p * 9.42), 0.346 - 0.025 * Math.cos(p * 18.84)),
      cue: 'pet',
    });
    await record(0.42);
    save('pet');
    await record(1.79);
    await record(1.95, { tap: at(0.274, 0.22), cue: 'ear' });
    await record(2.5, { tap: at(0.735, 0.55), cue: 'tail' });
    await record(0.78, { tap: at(0.317, 0.592), cue: 'paw' });
    save('paw');
    await record(1.44);
    await record(3.7, { tap: dock('come'), cue: 'come' });
    await record(1.18, { tap: dock('chase'), cue: 'chase' });
    await record(2.18, {
      drag: (p) => at(0.89 - 0.82 * p, 0.35 + 0.2 * Math.sin(p * Math.PI * 2)),
      cue: 'chase',
    });
    await record(0.54);
    save('chase');
    await record(2.5, { tap: '#fly', cue: 'catch' });
    await record(2.91, { tap: dock('sleep'), cue: 'sleep' });
    save('nap');
    await record(0.82);
    await record(2.22, { tap: at(0.4, 0.44), cue: 'wake' });
    await page.evaluate(() => window.resetSeed());
    await record(1.55, { tap: dock('lesson'), cue: 'hello' });
    for (const [i, n] of [2, 3, 5].entries()) {
      if (i) await record(1.24, { tap: '#next', cue: 'count' });
      const options = (await page.locator('#numbers button').allInnerTexts()).map(Number);
      assert.equal(await page.locator('#tray button').count(), n);
      const right = options.indexOf(n);
      assert(right >= 0);
      const choice = (k) => '#numbers button:nth-child(' + (k + 1) + ')';
      if (!i) await record(1.64, { tap: choice((right + 1) % 3), cue: 'try' });
      for (let j = 1; j <= n; j++)
        await record(j === n ? 1.1 : 0.56, { tap: '#tray button:nth-child(' + j + ')' });
      if (i === 2) save('count');
      await record(0.59, { tap: choice(right), cue: i === 2 ? 'bravo' : 'jump' });
      assert.equal(await page.locator('#steps .earned').count(), i + 1);
      if (i === 2) save('jump');
      await record(i === 2 ? 2.54 : 1.29);
    }
  },
});
