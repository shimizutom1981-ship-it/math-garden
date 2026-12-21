import { session } from './browser.mjs';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.work/orchard', { recursive: true });
await session(async (page) => {
  await page.evaluate(
    async () => (window.workbench = await (await import('/qa/orchard-model.js')).openStudio())
  );
  const proof = await page.evaluate(() => window.workbench.quality());
  console.log(proof);
  assert(proof.maxFingerMm <= 0.3 && proof.minFingerMm >= -2, 'hand contact');
  assert(proof.closestOtherVertexMm > 1, 'clearance');
  const parts = [],
    gallery = [];
  const bytes = async (row) =>
    Buffer.from(await page.evaluate((row) => window.workbench.photo(...row), row), 'base64');
  for (let i = 0; i < 8; i++) {
    const png = await bytes([i * 45, 0]);
    gallery.push({
      input: await sharp(png).resize(384).png().toBuffer(),
      left: (i % 4) * 384,
      top: Math.floor(i / 4) * 384,
    });
  }
  const poses = [
    [0, 0],
    [0, 1, 'count', 0.55, 0.97, 0.6],
    [0, 0.45, 'count', 0.56, -0.85, 0.75],
    [0, 0.4, 'try', 0.88, 0.2, 0.55],
  ];
  for (const [i, row] of poses.entries()) {
    parts.push({
      input: await sharp(await bytes(row))
        .resize(384)
        .png()
        .toBuffer(),
      left: (i % 2) * 384,
      top: Math.floor(i / 2) * 384,
    });
  }
  for (const [j, gold] of [false, true].entries()) {
    const buf = Buffer.from(await page.evaluate((g) => window.workbench.item(g), gold), 'base64');
    parts.push({ input: await sharp(buf).resize(384).png().toBuffer(), left: j * 384, top: 768 });
  }
  await sharp({ create: { width: 768, height: 1152, channels: 4, background: '#0000' } })
    .composite(parts)
    .webp({ quality: 94, effort: 5 })
    .toFile('images/orchard-stills.webp');
  await sharp({ create: { width: 1536, height: 768, channels: 3, background: '#fff6dd' } })
    .composite(gallery)
    .webp({ quality: 94, effort: 5 })
    .toFile('images/orchard-views.webp');
  const detail = await page.evaluate(() => workbench.detailCheck());
  console.log('Tray quality switch', detail);
  assert(detail.restored && detail.stableCalls && detail.compact < detail.normal, 'quality switch');
  await writeFile('qa/orchard-model.json', JSON.stringify(proof, null, 2) + '\n');
});
