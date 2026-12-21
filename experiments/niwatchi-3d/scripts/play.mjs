// Additional checks for the character host: actual time, framing, resource
// use and restoring a different, paused model when leaving a counting game.
import { session } from './browser.mjs';
import assert from 'node:assert/strict';

await session(async (page, url) => {
  const errors = [],
    files = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) files.push(request.url().split('/').at(-1));
    if (/^https?:/.test(request.url()) && !request.url().startsWith(url + '/')) errors.push(request.url());
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url + '/#play');
  await page.waitForSelector('[data-variant=C-lite]');
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(files, ['niwatchi-C-lite.glb']);
  assert.deepEqual(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((r) => /images\/(reference|A|B|C)\.webp/.test(r.name))
        .map((r) => r.name)
    ),
    []
  );
  const waitMotion = (name) => page.waitForSelector('[data-motion=' + name + ']', { timeout: 12500 });
  const result = async (name) => {
    await waitMotion(name);
    await waitMotion('Idle');
  };
  await result('Wave');
  const items = page.locator('#tray button');
  const answer = await items.count();
  const options = page.locator('#numbers button');
  const choices = (await options.allInnerTexts()).map(Number);
  await options.nth(choices.findIndex((x) => x !== answer)).click();
  await result('Tilt');
  for (let n = 0; n < answer; n++) await items.nth(n).click();
  await result('Look');
  await options.nth(choices.indexOf(answer)).click();
  await result('Jump');
  assert(await page.locator('#next').isVisible());
  assert.equal(await page.locator('#steps .earned').count(), 1);
  // A longer question and the largest row of objects.
  for (let n = 0; n < 2; n++) {
    await page.click('#next');
    if (!n) await page.locator('#numbers button').getByText('3', { exact: true }).click();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#tray button').last().click();
  const sizes = [
    [320, 568],
    [360, 740],
    [375, 667],
    [390, 844],
    [430, 932],
    [481, 844],
    [610, 360],
    [667, 375],
    [700, 780],
    [701, 865],
    [768, 1024],
    [844, 390],
    [914, 412],
    [971, 710],
    [1024, 768],
    [1366, 768],
    [1440, 900],
  ];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(() => {
      const get = (s) => document.querySelector(s).getBoundingClientRect();
      const failures = [];
      if (document.body.scrollWidth > innerWidth) failures.push('horizontal scrolling');
      if (get('.brand').right >= get('#back').left) failures.push('heading');
      const tray = get('#tray');
      const hero = get('.stage');
      const quiz = get('.puzzle');
      if (hero.right > quiz.left && hero.bottom > quiz.top) failures.push('overlap');
      if (get('#numbers').bottom > innerHeight)
        failures.push('answers below fold ' + Math.round(get('#numbers').bottom));
      for (const item of document.querySelectorAll('#tray button,#numbers button')) {
        const rect = item.getBoundingClientRect();
        if (rect.left < tray.left - 1 || rect.right > tray.right + 1 || rect.width < 42 || rect.height < 42)
          failures.push('button ' + [rect.width, rect.height].join('x'));
      }
      return failures;
    });
    assert.deepEqual(bad, [], width + '×' + height + ' ' + bad.join(', '));
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-variant=C]');
  await page.click('[data-design=B]');
  await page.waitForSelector('[data-variant=B]');
  await page.click('[data-clip=Think]');
  await page.click('#pause');
  await page.click('[data-color=night]');
  await page.click('#in');
  await page.click('#compare');
  await page.click('#wire');
  const snapshot = async () => {
    await page.mouse.move(0, 0);
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    );
    return page.locator('canvas').screenshot({ animations: 'disabled' });
  };
  const before = await snapshot();
  await page.click('#try');
  await page.waitForSelector('[data-variant=C-lite]');
  assert.equal(await page.getAttribute('canvas', 'tabindex'), '-1');
  assert.equal(await page.getAttribute('.stage', 'data-bg'), 'garden');
  await page.goBack();
  await page.waitForSelector('[data-variant=B]');
  assert.equal(await page.getAttribute('#pause', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('#wire', 'aria-checked'), 'true');
  assert.equal(await page.getAttribute('#compare', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('.stage', 'data-bg'), 'night');
  assert.equal(await page.getAttribute('.stage', 'data-motion'), 'Think');
  assert.equal(await page.innerText('#percent'), '115%');
  assert.equal(await page.getAttribute('canvas', 'tabindex'), '0');
  const after = await snapshot();
  assert(before.equals(after), 'Restored pose differs');
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [
    0,
    0,
    '',
  ]);
  assert.deepEqual(errors, []);
  console.log(
    'C-lite deep link, four one-shot animations, ' +
      sizes.length +
      ' layouts and pixel-identical viewer restoration passed.'
  );
});
