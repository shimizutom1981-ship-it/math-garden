import { mkdir, writeFile } from 'node:fs/promises';
import { session } from './browser.mjs';
import sharp from 'sharp';
import { strict as assert } from 'node:assert';

const save = async (page, params, name) => {
  const data = await page.evaluate((p) => shot.draw(p), params);
  const png = Buffer.from(data, 'base64');
  const { data: p, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let left = info.width,
    right = 0,
    top = info.height,
    bottom = 0;
  for (let i = 3; i < p.length; i += 4) {
    if (p[i] < 128) continue;
    const index = i >> 2,
      x = index % info.width,
      y = Math.floor(index / info.width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  assert.ok(
    left > 0 &&
      top > 0 &&
      right < info.width - 1 &&
      bottom < info.height - 1 &&
      right - left > info.width * 0.22,
    name + ' frame ' + [left, top, right, bottom]
  );
  await writeFile('.work/' + name + '.png', png);
};

await mkdir('.work', { recursive: true });
await session(async (page) => {
  for (const id of 'ABC') {
    await page.evaluate(async (id) => {
      window.shot = await (await import('/qa/capture.js')).capture(id);
    }, id);
    await save(page, { size: 1350 }, id + '12');
    await save(page, { size: 1350, shadow: false }, id + '-mask');
    for (const yaw of [0, 45, 90, 135, 180, 225, 270, 315]) {
      await save(page, { size: 880, yaw, pitch: 3.5, span: 746 }, id + yaw);
    }
    await save(page, { size: 924, pitch: 34, span: 747 }, id + '370');
    for (const size of [96, 51]) await save(page, { size }, id + '-' + size);
    if (id === 'C') {
      for (const [clip, time] of Object.entries({
        Idle: 0.78,
        Blink: 0.47,
        Wave: 0.84,
        Jump: 0.6,
        Tilt: 1,
        Think: 2,
        Walk: 0.3,
        Look: 1.28,
        Sad: 1.47,
      })) {
        await save(
          page,
          {
            size: 806,
            clip,
            time,
            span: clip === 'Jump' ? 798 : 740,
            cx: ['Wave', 'Jump'].includes(clip) ? 30 : 60,
            cy: clip === 'Jump' ? 350 : 296,
          },
          'motion-' + clip
        );
      }
      for (const [i, time] of [0.19, 0.36, 0.6, 0.84, 0.98, 1.3].entries()) {
        await save(page, { size: 520, clip: 'Jump', time, span: 830, cy: 346, cx: 42 }, 'jump-' + i);
      }
    }
    console.log(id, 'rendered');
    await page.evaluate(() => shot.dispose());
  }
});
await import('./boards.mjs');
