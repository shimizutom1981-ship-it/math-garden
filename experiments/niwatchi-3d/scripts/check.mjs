// Test the checked-in assets as served, independently of regeneration.
import { strict as assert } from 'node:assert';
import { readFile, mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import validator from 'gltf-validator';
import { session } from './browser.mjs';
import { checkQuestions, testPlay } from '../qa/counting.mjs';

checkQuestions();

const evidence = '.work/ui';
await mkdir(evidence, { recursive: true });
const info = {
  ...JSON.parse(await readFile('qa/models.json')),
  ...JSON.parse(await readFile('qa/life-model.json')),
  ...JSON.parse(await readFile('qa/orchard-glb.json')),
};
const models = {};
for (const id of Object.keys(info)) {
  const file = 'models/niwatchi-' + id + '.glb';
  const bytes = await readFile(file);
  assert.equal(bytes.length, info[id].bytes);
  const { issues } = await validator.validateBytes(new Uint8Array(bytes), { uri: file });
  assert.equal(issues.numErrors + issues.numWarnings, 0, JSON.stringify(issues.messages.slice(0, 3)));
  const meta = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
  assert.equal(meta.animations.length, id === 'C-life' ? 25 : 9);
  assert.equal(meta.meshes.length, info[id].meshes);
  assert.deepEqual(meta.extensionsRequired ?? [], []);
  assert.deepEqual(
    meta.animations.map((a) => a.name),
    info[id].clips.map((c) => c.name)
  );
  assert.equal(meta.buffers.length, 1);
  assert(
    !meta.buffers[0].uri &&
      meta.images.length === 6 &&
      meta.images.every((i) => !i.uri && i.bufferView !== undefined)
  );
  models[id] = bytes;
}
assert(info['C-lite'].bytes < 2e6);
assert(info['C-lite'].triangles < info.C.triangles * 0.3);
assert(info['C-lite'].meshes < info.C.meshes);
console.log('All six self-contained GLBs passed validation');

const settle = (page) =>
  page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
async function shot(page, name) {
  await settle(page);
  const bytes = await page.screenshot({
    path: evidence + '/' + name + '.png',
    fullPage: true,
    animations: 'disabled',
  });
  const { channels } = await sharp(bytes).stats();
  assert.equal(channels[3]?.min ?? 255, 255, 'Missing compositor tiles at ' + name);
}
async function select(page, id) {
  await page.locator('[data-design=' + id + ']').click();
  await page.waitForSelector('[data-model=' + id + ']');
  assert.equal(await page.locator('.choice[aria-pressed=true]').getAttribute('data-design'), id);
}
async function save(page, id) {
  const pending = page.waitForEvent('download');
  await page.click('#save');
  const file = await pending;
  assert.equal(file.suggestedFilename(), 'niwatchi-' + id + '.glb');
  assert(models[id].equals(await readFile(await file.path())), 'Downloaded bytes differ for ' + id);
}
async function extraClips(page, all = false) {
  await page.click('[data-quality=life]');
  await page.waitForSelector('[data-variant=C-life]');
  await save(page, 'C-life');
  const extra = info['C-life'].clips.slice(9).map((c) => c.name);
  const options = await page.locator('#extras optgroup option').evaluateAll((els) => els.map((e) => e.value));
  assert.deepEqual(options, extra);
  if (all) {
    for (const [w, h] of [
      [320, 568],
      [390, 844],
      [701, 866],
      [1024, 768],
      [1440, 900],
    ]) {
      await size(page, w, h);
      if ([320, 1440].includes(w)) await shot(page, 'life-viewer-' + w);
    }
  }
  for (const name of all ? extra : ['Pet', 'Nap']) {
    await page.selectOption('#extras', name);
    await settle(page);
    assert.equal(await page.getAttribute('.stage', 'data-motion'), name);
  }
  await page.click('#pause');
  if (all) {
    await page.click('#try');
    await page.waitForSelector('[data-variant=C-lite]');
    await page.click('#back');
    await page.waitForSelector('[data-variant=C-life]');
    assert.equal(await page.inputValue('#extras'), 'Bravo');
  }
  await page.click('[data-quality=orchard]');
  await page.waitForSelector('[data-variant=C-orchard]');
  await save(page, 'C-orchard');
  assert(await page.isHidden('#extras'));
  if (all) {
    for (const [w, h] of [
      [320, 568],
      [375, 667],
      [701, 888],
      [972, 768],
      [1440, 900],
    ]) {
      await size(page, w, h);
      if ([320, 1440].includes(w)) await shot(page, 'orchard-viewer-' + w);
    }
  }
  for (const { name } of info['C-orchard'].clips) {
    await page.click('[data-clip=' + name + ']');
    assert.equal(await page.getAttribute('.stage', 'data-motion'), name);
  }
  await page.click('[data-quality=lite]');
  await page.waitForSelector('[data-variant=C-lite]');
  assert(await page.isHidden('#extras'));
  assert.equal(await page.locator('[data-clip=Wave]').count(), 1);
  assert.equal(await page.locator('[data-clip=Offer]').count(), 0);
  assert.equal(await page.getAttribute('[data-clip=Idle]', 'aria-pressed'), 'true');
  console.log('C-life and C-orchard choices, GLB download and return to C-lite passed');
}
const errors = [];
function watch(page) {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 180));
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:'))
      errors.push('Unwanted remote request ' + r.url());
  });
}
async function size(page, width, height) {
  await page.setViewportSize({ width, height });
  await settle(page);
  const failures = await page.evaluate(() => {
    const list = [];
    const right = document.querySelector('main').getBoundingClientRect().right;
    if (document.body.scrollWidth > innerWidth) list.push('page');
    if (document.querySelector('nav').getBoundingClientRect().right > right + 1) list.push('navigation');
    for (const item of document.querySelectorAll(
      '.tool, .choice, #clips button,.controls .spinners,.zoom, .quality, .quality button'
    )) {
      if (item.getBoundingClientRect().right > right + 1 || item.scrollWidth > item.clientWidth + 1)
        list.push(item.textContent.trim());
    }
    const left = document.querySelector('.spinners').getBoundingClientRect();
    const zoom = document.querySelector('.zoom').getBoundingClientRect();
    if (left.right >= zoom.left) list.push('viewer controls');
    if (
      document.querySelector('.crest').getBoundingClientRect().right >=
      document.querySelector('.corner').getBoundingClientRect().left
    )
      list.push('viewer heading');
    return list;
  });
  assert.deepEqual(failures, [], 'Layout at ' + width + 'px ' + JSON.stringify(failures));
}
async function touch(page) {
  const protocol = await page.context().newCDPSession(page);
  const send = (type, points) =>
    protocol.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ id, x, y })),
    });
  const before = await page.locator('canvas').screenshot();
  await send('touchStart', [[95, 310]]);
  await send('touchMove', [[215, 310]]);
  await send('touchEnd', []);
  await settle(page);
  assert(!before.equals(await page.locator('canvas').screenshot()), 'Swipe did not rotate');
  await send('touchStart', [
    [150, 290],
    [240, 290],
  ]);
  await send('touchMove', [
    [110, 290],
    [280, 290],
  ]);
  await send('touchEnd', []);
  assert(parseInt(await page.locator('#percent').innerText()) > 145, 'Pinch did not zoom');
  await page.tap('#reset');
  assert.equal(await page.innerText('#percent'), '100%');
}
function disableWebGL() {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
    return kind === 'webgl2' ? null : get.call(this, kind, ...options);
  };
}
await session(async (page, url, browser) => {
  if (process.argv[2]) {
    const local = await browser.newPage({ reducedMotion: 'reduce', offline: true });
    watch(local);
    const files = [];
    local.on('request', (r) => {
      if (!/^(data|blob):/.test(r.url())) files.push(r.url());
    });
    const html = await readFile(process.argv[2], 'utf8');
    await local.setContent(html);
    await local.waitForSelector('[data-model=C]');
    for (const id of 'ABC') {
      await select(local, id);
      await save(local, id);
    }
    await local.click('[data-quality=lite]');
    await local.waitForSelector('[data-variant=C-lite]');
    await save(local, 'C-lite');
    await extraClips(local);
    await local.click('#compare');
    await shot(local, 'offline');
    await testPlay(local);
    assert(await local.locator('#original').isVisible());
    assert.deepEqual(files, []);
    assert.deepEqual(errors, []);
    await local.close();
    const still = await browser.newPage({ offline: true });
    watch(still);
    still.on('request', (r) => {
      if (!/^(data|blob):/.test(r.url())) files.push(r.url());
    });
    await still.evaluate(disableWebGL);
    await still.setContent(html);
    await still.waitForSelector('.archive');
    await still.click('[data-design=B]');
    await still.click('.archive summary');
    const sizes = await still.evaluate(async () => {
      const images = [...document.querySelectorAll('.archive img')];
      await Promise.all(images.map((i) => i.decode()));
      return images.map((i) => [i.naturalWidth, i.naturalHeight]);
    });
    assert.deepEqual(sizes, [
      [1920, 1140],
      [1530, 1584],
    ]);
    await save(still, 'B');
    await testPlay(still, { fallback: true });
    await save(still, 'B');
    assert.deepEqual(files, []);
    assert.deepEqual(errors, []);
    await still.close();
    if (process.argv[3]) {
      const game = await readFile(process.argv[3], 'utf8');
      assert(Buffer.byteLength(game) < 4e6);
      for (const fallback of [false, true]) {
        const trial = await browser.newPage({
          offline: true,
          isMobile: true,
          hasTouch: true,
          reducedMotion: 'reduce',
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 2,
        });
        watch(trial);
        trial.on('request', (r) => {
          if (!/^(data|blob):/.test(r.url())) files.push(r.url());
        });
        if (fallback) await trial.evaluate(disableWebGL);
        await trial.setContent(game);
        await trial.waitForSelector('.puzzle');
        await trial.evaluate(() => document.fonts.ready);
        assert.deepEqual(await trial.evaluate(() => Object.keys(globalThis.niwatchiFiles).sort()), [
          'images/C-lite.webp',
          'models/niwatchi-C-lite.glb',
        ]);
        await testPlay(trial, {
          touch: true,
          fallback,
          playOnly: true,
          shot: (p, name) => shot(p, 'offline-' + (fallback ? 'still-' : '') + name),
        });
        await trial.close();
      }
      assert.deepEqual(files, []);
      assert.deepEqual(errors, []);
      console.log('Play-only file finished all three rounds both with and without WebGL. No external files.');
    }
    console.log(
      'Offline document and fallback passed with no additional files. A/B/C and C-lite downloads matched.'
    );
    return;
  }
  watch(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  await page.waitForSelector('[data-model=C]');
  await page.evaluate(() => document.fonts.ready);
  const click = (selector) => page.locator(selector).click();
  const state = async (selector, value, attr = 'aria-pressed') =>
    assert.equal(await page.locator(selector).getAttribute(attr), String(value), selector);
  await state('#pause', true);
  await state('.stage', 'C', 'data-variant');
  assert.equal(await page.locator('[data-clip]').count(), 9);
  for (const [width, height] of [
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [701, 866],
    [481, 844],
    [390, 844],
    [381, 736],
    [360, 800],
    [320, 568],
  ]) {
    await size(page, width, height);
    if ([1440, 1024, 768, 320].includes(width)) await shot(page, 'size-' + width);
  }
  await size(page, 1440, 900);
  for (const id of 'ABC') {
    await select(page, id);
    await click('#info');
    const panel = await page.locator('#details').innerText();
    for (const key of ['vertices', 'triangles'])
      assert(panel.includes(info[id][key].toLocaleString('ja-JP')));
    if (id === 'C') await shot(page, 'info');
    await page.keyboard.press('Escape');
    await save(page, id);
  }
  console.log('Desktop layouts, model metadata and exact GLB downloads passed');
  await page.evaluate(() => {
    for (const id of 'ABAC') document.querySelector('[data-design=' + id + ']').click();
  });
  await page.waitForSelector('[data-model=C]');
  await click('[data-quality=lite]');
  await page.waitForSelector('[data-variant=C-lite]');
  await click('#info');
  const panel = await page.locator('#details').innerText();
  for (const key of ['vertices', 'triangles', 'meshes'])
    assert(panel.includes(info['C-lite'][key].toLocaleString('ja-JP')));
  await page.keyboard.press('Escape');
  await save(page, 'C-lite');
  await extraClips(page, true);
  await page.evaluate(() => {
    for (const q of ['full', 'lite', 'full']) document.querySelector('[data-quality=' + q + ']').click();
  });
  await page.waitForSelector('[data-variant=C]');
  await save(page, 'C');
  await click('#compare');
  await state('#compare', true);
  assert(await page.locator('figure#original').isVisible());
  await shot(page, 'compare');
  await click('#compare');
  await click('#expand');
  await state('#expand', true);
  assert.equal((await page.locator('.stage').boundingBox()).width, 1440);
  await page.keyboard.press('Escape');
  await state('#expand', false);
  const canvas = page.locator('canvas');
  const hero = await canvas.screenshot();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + 460, box.y + 236, { steps: 3 });
  await page.mouse.up();
  await settle(page);
  assert(!hero.equals(await canvas.screenshot()), 'Drag did not rotate');
  await page.mouse.wheel(0, -100);
  await page.waitForFunction(() => parseInt(document.querySelector('#percent').textContent) > 100);
  await click('#reset');
  await click('#in');
  assert.equal(await page.innerText('#percent'), '115%');
  await click('#out');
  assert.equal(await page.innerText('#percent'), '100%');
  await canvas.press('ArrowRight');
  await canvas.press('+');
  assert.equal(await page.innerText('#percent'), '115%');
  await canvas.press('Home');
  await settle(page);
  assert.equal(await page.innerText('#percent'), '100%');
  await click('#spin');
  await state('#spin', true);
  await settle(page);
  const rotation = await canvas.screenshot();
  await settle(page);
  assert(!rotation.equals(await canvas.screenshot()), 'Auto-rotate did not move');
  await click('#reset');
  await state('#spin', false);
  for (const name of ['aqua', 'cream', 'pink', 'night', 'garden']) {
    await click('[data-color=' + name + ']');
    await state('.stage', name, 'data-bg');
    if (name === 'night') await shot(page, 'night');
  }
  await click('#wire');
  await state('#wire', true, 'aria-checked');
  await shot(page, 'wire');
  await click('#wire');
  await state('#wire', false, 'aria-checked');
  for (const { name } of info.C.clips) {
    const key = '[data-clip=' + name + ']';
    await click(key);
    await state(key, true);
    await state('#pause', false);
    await settle(page);
  }
  await click('#pause');
  await state('#pause', true);
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  console.log(
    'Rotation, reset, zoom, keyboard, wire, backgrounds, comparison, theatre and nine motion switches passed'
  );
  await page.close();
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  watch(mobile);
  const requested = [];
  mobile.on('request', (r) => {
    if (r.url().endsWith('.glb')) requested.push(r.url().split('/').at(-1));
  });
  await mobile.goto(url);
  await mobile.waitForSelector('[data-model=C]');
  await mobile.evaluate(() => document.fonts.ready);
  assert.deepEqual(requested, ['niwatchi-C-lite.glb']);
  assert.equal(await mobile.getAttribute('.stage', 'data-variant'), 'C-lite');
  assert.equal(
    await mobile.evaluate(() => {
      const c = document.querySelector('canvas');
      return c.width === Math.round(c.clientWidth * 1.5);
    }),
    true
  );
  await save(mobile, 'C-lite');
  await shot(mobile, 'mobile');
  await touch(mobile);
  await mobile.tap('#compare');
  await shot(mobile, 'mobile-compare');
  await mobile.tap('#in');
  await mobile.tap('[data-quality=full]');
  await mobile.waitForSelector('[data-variant=C]');
  assert.equal(await mobile.innerText('#percent'), '115%');
  assert(await mobile.locator('#original').isVisible());
  await save(mobile, 'C');
  await mobile.tap('[data-design=B]');
  await mobile.waitForSelector('[data-model=B]');
  await mobile.tap('#info');
  await shot(mobile, 'mobile-info');
  await mobile.tap('dialog button');
  await mobile.tap('[data-clip=Jump]');
  await settle(mobile);
  await mobile.tap('[data-design=C]');
  await mobile.waitForSelector('[data-variant=C]');
  await mobile.tap('#pause');
  await mobile.tap('[data-quality=lite]');
  await mobile.waitForSelector('[data-variant=C-lite]');
  assert.equal(await mobile.getAttribute('[data-clip=Jump]', 'aria-pressed'), 'true');
  assert.equal(await mobile.getAttribute('#pause', 'aria-pressed'), 'true');
  await mobile.tap('#reset');
  // Keep the example screenshots stable, including the five-item layout.
  await mobile.evaluate(() => {
    let seed = 1238;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await testPlay(mobile, { touch: true, shot });
  assert.deepEqual(await mobile.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  await mobile.close();
  console.log('390 × 844 touch emulation at DPR 2 passed swipe, pinch and taps');
  const fallback = await browser.newPage();
  watch(fallback);
  await fallback.addInitScript(disableWebGL);
  await fallback.goto(url);
  await fallback.waitForSelector('canvas[hidden]', { state: 'attached' });
  await fallback.click('[data-quality=lite]');
  assert.equal(await fallback.getAttribute('#still-turn', 'src'), 'images/turntable-C-lite.webp');
  assert.equal(await fallback.getAttribute('#still-poses', 'src'), 'images/actions-C-lite.webp');
  await save(fallback, 'C-lite');
  await fallback.click('[data-design=A]');
  assert(await fallback.locator('.poster').isVisible());
  assert(await fallback.locator('#spin').isDisabled());
  assert(await fallback.locator('.archive').isVisible());
  assert((await fallback.locator('#still-turn').getAttribute('src')).endsWith('turntable-A.webp'));
  await fallback.click('.archive summary');
  await fallback.evaluate(() =>
    Promise.all([...document.querySelectorAll('.archive img')].map((i) => i.decode()))
  );
  await save(fallback, 'A');
  await testPlay(fallback, { fallback: true });
  await fallback.close();
  assert.deepEqual(errors, []);
  console.log('Static fallback and GLB save with WebGL disabled passed. No browser errors.');
});
