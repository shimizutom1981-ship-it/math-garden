// Four real portrait screenshots. Run from the root of this experiment.
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { session } from './browser.mjs';
import { Board } from './board.mjs';
const out = '.work/orchard/courses/';
await mkdir(out, { recursive: true });
const courseNames = ['count', 'add', 'take', 'ten'];
const captions = ['① かぞえる', '② たしざん', '③ ひきざん', '④ 10を つくる'];
const board = new Board(1680, 1040, 'にわっちの りんごやさん', '４つのコース　｜　最初の問題');
await session(async (_, url, browser) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await p.goto(url + '/orchard.html');
  await p.waitForSelector('#shop[data-view="3d"][data-ready="yes"]');
  await p.evaluate(() => document.fonts.ready);
  for (const [i, key] of courseNames.entries()) {
    if (i) {
      await p.tap('#courses');
      await p.locator('#routes button').nth(i).tap();
    }
    // Show an actual decision for 8+7. The learner can tap items to count.
    if (key === 'ten') {
      for (let n = 0; n < 2; n++) await p.locator('#crate .filled').first().tap();
      await p.tap('#check');
      assert.equal(await p.textContent('#crate strong'), '5こ');
      assert.equal(await p.textContent('#basket strong'), '10こ');
    }
    assert.equal(await p.getAttribute('#shop', 'data-course'), String(i));
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
    );
    const input = await p.screenshot({ path: out + key + '.png' });
    const x = 36 + 406 * i;
    board.text(captions[i], x + 195, 151, 26);
    board.images.push({ input: await sharp(input).png().toBuffer(), left: x, top: 172 });
  }
});
await board.save('orchard-courses');
