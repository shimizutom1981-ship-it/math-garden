import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { validateBytes } from 'gltf-validator';
import sharp from 'sharp';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const save = process.argv.includes('--export'),
  images = process.argv.includes('--gallery');
const output = '.work/accessories';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1150, height: 810 }, offline: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200));
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('unexpected network');
  });
  await page.setContent(await readFile('.work/wardrobe-qa.html', 'utf8'));
  await page.waitForFunction(() => !!window.probe);
  const list = await page.evaluate(() => probe.items);
  assert.equal(list.length, 229);
  assert.equal(new Set(list.map((i) => i.id)).size, 229);
  const out = [],
    groups = new Map();
  for (const { id, slot, name } of list) {
    const report = await page.evaluate(([id, save]) => probe.inspect(id, save), [id, save]);
    assert.equal(report.clips, 25);
    if (slot === 'glow') assert.deepEqual(report.restGaps, [null]);
    else
      assert.ok(
        report.restGaps.every((n) => Number.isFinite(n) && n <= 1),
        id + ' gap ' + report.restGaps
      );
    out.push(report);
    if (save) {
      const buffer = Buffer.from(await page.evaluate(() => window.encoded), 'base64');
      const validation = await validateBytes(new Uint8Array(buffer), { maxIssues: 20 });
      assert.equal(
        validation.issues.numErrors,
        0,
        id + JSON.stringify(validation.issues.messages).slice(0, 400)
      );
      report.warnings = validation.issues.numWarnings;
      assert.equal(report.warnings, 0, id);
      await mkdir(output + '/' + slot, { recursive: true });
      await writeFile(output + '/' + slot + '/' + id + '.glb', buffer);
    }
    if (images) {
      const image = Buffer.from(await page.evaluate((id) => probe.show(id), id), 'base64');
      if (!groups.has(slot)) groups.set(slot, []);
      groups.get(slot).push({ image, id, name });
    }
    if (out.length % 10 === 0) console.log(out.length, id);
  }
  assert.deepEqual(errors, []);
  await writeFile('.work/wardrobe-report.json', JSON.stringify(out, null, 2));
  if (save) await writeFile(output + '/manifest.json', JSON.stringify(out, null, 2));
  for (const [slot, group] of groups) {
    const tiles = [];
    for (const [i, { image, id, name }] of group.entries()) {
      const left = (i % 6) * 194,
        top = Math.floor(i / 6) * 218;
      tiles.push({ input: await sharp(image).resize(190).png().toBuffer(), left, top });
      tiles.push({
        input: Buffer.from(
          '<svg width="192" height="28"><text x="96" y="18" font-family="Noto Sans CJK JP,sans-serif" font-size="13" text-anchor="middle" fill="#295044">' +
            name +
            '</text></svg>'
        ),
        left,
        top: top + 186,
      });
    }
    await sharp({
      create: { width: 1164, height: Math.ceil(group.length / 6) * 218, channels: 3, background: '#f8f4e9' },
    })
      .composite(tiles)
      .png()
      .toFile('.work/' + slot + '.png');
  }
  console.log(
    'PASS',
    out.length,
    'items',
    out.reduce((n, r) => n + r.clips, 0),
    'pose checks',
    out.reduce((n, r) => n + (r.warnings || 0), 0),
    'GLB warnings'
  );
} finally {
  await browser.close();
}
