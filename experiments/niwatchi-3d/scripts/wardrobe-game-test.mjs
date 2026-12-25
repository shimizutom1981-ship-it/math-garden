import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../.work/game/', import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const path = resolve(root, url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
    return url.origin === 'http://game.test' && path.startsWith(root) && existsSync(path)
      ? route.fulfill({ path })
      : route.abort();
  });
  await page.goto('http://game.test/');
  page.setDefaultTimeout(12000);
  await page.evaluate(() => setNoListening(true));
  await page.locator('.profile-button').first().tap();
  await page.evaluate(() => FlowerShop.open('shop', 0, 'crown'));
  const before = await page.evaluate(() => localStorage.getItem('kazunoniwa-v1'));
  const button = page.locator('[data-fl="fit-3d"]');
  const frame = page.frameLocator('dialog iframe');
  const card = (id) => frame.locator('#shelf [data-item="' + id + '"]');
  const current = () => frame.locator('#worn button').evaluateAll((btns) => btns.map((b) => b.dataset.item));
  await button.tap();
  await frame.locator('#notice').waitFor({ state: 'hidden' });
  assert.deepEqual(await current(), ['crown']);
  await frame.locator('#slot').selectOption('dress');
  await card('ballGown').tap();
  assert.deepEqual(await current(), ['crown', 'ballGown']);
  await frame.locator('#slot').selectOption('suit');
  await card('rabbit').tap();
  assert.deepEqual(await current(), ['rabbit']);
  await frame.locator('#slot').selectOption('eyes');
  await card('roundLens').tap();
  await frame.locator('[data-pose=Wave]').tap();
  assert.deepEqual(await current(), ['roundLens', 'rabbit']);
  await frame.locator('#worn [data-item="rabbit"]').tap();
  await frame.locator('#toggle').tap();
  assert.deepEqual(await current(), ['roundLens']);
  await frame.locator('#clear').tap();
  assert.deepEqual(await current(), []);
  await frame.locator('#slot').selectOption('');
  await frame.locator('#search').fill('まるメガネ');
  assert.equal(await card('roundLens').count(), 1);
  await card('roundLens').tap();
  await frame.locator('#lift').press('End');
  assert.equal(await frame.locator('#offset').innerText(), '20');
  for (const width of [320, 390, 768, 1180]) {
    await page.setViewportSize({ width, height: 844 });
    await frame
      .locator('#photo')
      .evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    assert.ok(
      await frame.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
      'overflow at ' + width
    );
  }
  await page.locator('dialog>button').tap();
  await page.locator('dialog').waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => localStorage.getItem('kazunoniwa-v1')), before);
  await page.evaluate(() => FlowerShop.open('wear'));
  await button.tap();
  await frame.locator('#notice').waitFor({ state: 'hidden' });
  assert.deepEqual(await current(), []);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });

  await page.evaluate(() => {
    game().growth = 12;
    FlowerShop.open('shop', 0, 'moonWitch');
  });
  const inline = page.locator('iframe[data-fitting]');
  await inline.waitFor({ state: 'visible' });
  assert.ok((await inline.getAttribute('src')).endsWith('#stage=moonWitch'));
  await page.locator('[data-fl="fit-mode"]').tap();
  assert.equal(await inline.count(), 0);
  await page.locator('[data-fl="fit-mode"]').tap();
  await inline.waitFor({ state: 'visible' });
  await page.evaluate(() => FlowerShop.open('shop', 0, 'bed'));
  assert.equal(await button.count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS: game detail, combinations, search, fit control, resize, inventory, wear, room');
} finally {
  await browser.close();
}
