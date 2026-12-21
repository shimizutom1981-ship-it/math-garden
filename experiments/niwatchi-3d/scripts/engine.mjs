// Optional non-Chromium smoke test. Report a static fallback separately.
import { firefox, webkit } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { testPlay } from '../qa/counting.mjs';

const family = process.argv[2] ?? 'firefox';
const browserType = { firefox, webkit }[family];
assert(browserType, 'Choose firefox or webkit');
await mkdir('.work/ui', { recursive: true });
const server = await serve();
let browser;
try {
  browser = await browserType.launch({
    headless: process.env.HEADED !== '1',
    executablePath: process.env[family.toUpperCase() + '_EXECUTABLE'],
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port);
  await page.waitForFunction(
    () => document.querySelector('.stage').dataset.model === 'C' || !document.querySelector('.archive').hidden
  );
  const fallback = await page.locator('.archive').isVisible();
  if (fallback) {
    assert.match(await page.innerText('.explain'), /WebGL 2/);
    await page.click('.archive summary');
  }
  for (const id of 'ABC') {
    await page.click('[data-design=' + id + ']');
    if (fallback) {
      await page.evaluate(() =>
        Promise.all([...document.querySelectorAll('.poster,.archive img')].map((i) => i.decode()))
      );
      assert.equal(
        await page.getAttribute('#still-turn', 'src'),
        'images/turntable-' + (id === 'C' ? 'C-lite' : id) + '.webp'
      );
    } else {
      await page.waitForSelector('[data-model=' + id + ']');
      await page.click('[data-clip=Wave]');
    }
  }
  await page.click('#compare');
  assert(await page.locator('figure#original').isVisible());
  const saved = page.waitForEvent('download');
  await page.click('#save');
  const file = await saved;
  assert((await readFile('models/niwatchi-C-lite.glb')).equals(await readFile(await file.path())));
  await page.screenshot({ path: '.work/ui/' + family + '.png', fullPage: true });
  await testPlay(page, {
    fallback,
    shot: (p, name) => p.screenshot({ path: '.work/ui/' + family + '-' + name + '.png' }),
  });
  assert(await page.locator('#original').isVisible());
  if (process.argv[3]) {
    const local = await browser.newPage({
      offline: true,
      reducedMotion: 'reduce',
      viewport: { width: 390, height: 844 },
    });
    local.on('pageerror', (e) => errors.push(e.message));
    local.on('request', (r) => {
      if (!/^(data|blob):/.test(r.url())) errors.push(r.url());
    });
    await local.setContent(await readFile(process.argv[3], 'utf8'));
    await local.locator('.puzzle').waitFor();
    await local.waitForFunction(
      () =>
        document.querySelector('.stage').dataset.variant === 'C-lite' ||
        document.querySelector('#model').hidden
    );
    const still = await local.locator('canvas').isHidden();
    await testPlay(local, { fallback: still, playOnly: true });
    console.log(family, 'offline play-only file completed', still ? 'with stills' : 'with WebGL 2');
  }
  assert.deepEqual(errors, []);
  console.log(
    family,
    browser.version(),
    fallback ? '2D only' : 'WebGL 2',
    'switches, original comparison, GLB save and three counting rounds passed.'
  );
} finally {
  await browser?.close();
  server.close();
}
