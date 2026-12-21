// Read the standalone binary with no procedural rig, voice files or game code.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { session } from './browser.mjs';
import { poses } from './board.mjs';
import { gestures } from '../src/orchard/gestures.js';
const dir = '.work/orchard/poses/';
await mkdir(dir, { recursive: true });
await session(async (page) => {
  await page.evaluate(async () => {
    window.hero = await (await import('/qa/capture.js')).capture('C-orchard');
  });
  const frame = (name) => dir + name + '.png';
  for (const [clip, [, , time, camera]] of Object.entries(gestures)) {
    const data = await page.evaluate((p) => hero.draw(p), { size: 900, clip, time, ...camera });
    await writeFile(frame('motion-' + clip), Buffer.from(data, 'base64'));
  }
  await sharp(frame('motion-Idle')).resize(768).webp({ quality: 95 }).toFile('images/C-orchard.webp');
  await poses(
    'orchard-actions',
    'C おみせ版',
    frame,
    Object.fromEntries(Object.entries(gestures).map(([k, [label]]) => [k, label]))
  );
  await page.evaluate(() => hero.dispose());
});
