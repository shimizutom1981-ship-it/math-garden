// Additional checks for the character host: actual time, framing, resource
// use and restoring a different, paused model when leaving a counting game.
import { session } from './browser.mjs';
import assert from 'node:assert/strict';

await session(async (page, url, browser) => {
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
  await page.close();

  // The puzzle should survive a renderer reset while an answer is in progress.
  const phone = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  phone.on('pageerror', (err) => errors.push(err.message));
  const ready = () => phone.waitForSelector('[data-variant=C-lite]');
  const still = () => phone.waitForSelector('.cue-image');
  const itemsOnPhone = phone.locator('#tray button');
  await phone.goto(url + '/#play');
  await ready();
  await itemsOnPhone.first().tap();
  const label = await itemsOnPhone.first().getAttribute('aria-label');
  const reset = await phone.evaluateHandle(() =>
    document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
  );
  if (await reset.evaluate((ext) => Boolean(ext))) {
    await reset.evaluate((ext) => ext.loseContext());
    await still();
    const count = await itemsOnPhone.count();
    await phone.getByRole('button', { name: String(count), exact: true }).tap();
    await phone.locator('#next').waitFor();
    await reset.evaluate((ext) => ext.restoreContext());
    await ready();
    assert.equal(await itemsOnPhone.first().getAttribute('aria-label'), label);
    assert.equal(await phone.locator('#steps .earned').count(), 1);
    await phone.locator('#next').tap();
    assert.equal(await itemsOnPhone.count(), 3);
    console.log('GL context lost after counting, answer accepted and progress kept on restore.');
  } else console.log('Skipped context loss test. WEBGL_lose_context is unavailable.');
  await reset.dispose();

  // Fail only the first model request. A return to the viewer retries it.
  await phone.route('**/models/*.glb', (route) => route.fulfill({ status: 503 }), { times: 1 });
  await phone.reload();
  await still();
  await itemsOnPhone.first().tap();
  assert.equal(await phone.locator('#tray [aria-pressed=true]').count(), 1);
  await phone.tap('#back');
  await ready();
  assert.deepEqual(errors, []);
  console.log('Counting works without the GLB and the viewer retries successfully.');
});
