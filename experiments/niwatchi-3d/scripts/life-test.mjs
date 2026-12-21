import { chromium, firefox, webkit } from 'playwright';
import { existsSync } from 'node:fs';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { checkBehavior } from '../qa/life-behavior.mjs';
import { layouts } from '../qa/life-layouts.mjs';

const family = process.argv[2] || 'chromium';
const engine = { chromium, firefox, webkit }[family];
assert(engine, 'Use chromium, firefox or webkit');
checkBehavior();
const dir = '.work/';
await mkdir(dir + 'life', { recursive: true });
const offline = await readFile(dir + 'niwatchi-life.html', 'utf8');
const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port;
const errors = [];
let browser;

async function open({
  local = false,
  disable = false,
  fail = false,
  animated = false,
  desktop = false,
} = {}) {
  const p = await browser.newPage({
    offline: local,
    viewport: desktop ? { width: 1250, height: 760 } : { width: 390, height: 844 },
    isMobile: family !== 'firefox' && !desktop,
    hasTouch: !desktop,
    reducedMotion: animated ? 'no-preference' : 'reduce',
  });
  p.setDefaultTimeout(12000);
  p.on('console', (msg) => {
    if (msg.type() === 'error' && !fail && !disable) errors.push(msg.text().slice(0, 200));
    if (msg.type() === 'warning' && !disable && !fail) console.warn(msg.text().slice(0, 150));
  });
  p.on('pageerror', (e) => errors.push(e.message));
  const requests = [];
  p.on('request', (r) => {
    if (/^(data|blob):/.test(r.url())) return;
    if (local || !r.url().startsWith(base + '/')) errors.push(r.url());
    if (r.url().endsWith('.glb')) requests.push(r.url().split('/').pop());
  });
  const block = () => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args);
    };
  };
  if (disable) {
    if (local) await p.evaluate(block);
    else await p.addInitScript(block);
  }
  if (fail) await p.route('**/*.glb', (r) => r.fulfill({ status: 503 }));
  if (local) await p.setContent(offline);
  else await p.goto(base + '/life.html');
  await p.locator('body[data-ready=yes]').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  assert.equal(await p.locator('#book').count(), local ? 0 : 1);
  const mode = await p.getAttribute('body', 'data-view');
  if (!desktop && !fail)
    await p.screenshot({ path: dir + 'life/' + family + (local ? '-offline-' : '-http-') + mode + '.png' });
  if (disable || fail) assert.equal(mode, 'still');
  else if (family === 'chromium' || process.env.REQUIRE_GL) assert.equal(mode, '3d');
  if (mode === 'still') {
    assert(await p.isVisible('#still'));
    await p.evaluate(async () => {
      const image = new Image();
      image.src = getComputedStyle(document.querySelector('#still')).backgroundImage.split('"')[1];
      await image.decode();
      if (image.width !== 1536) throw Error('Missing stills');
    });
  }
  if (!local)
    assert.deepEqual(requests, mode === '3d' || (fail && requests.length) ? ['niwatchi-C-lite.glb'] : []);
  assert.deepEqual(errors, []);
  return p;
}
async function settle(p) {
  await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
}
const cue = (p) => p.getAttribute('body', 'data-cue');
async function checkCue(p, want) {
  assert.equal(await cue(p), want);
}
async function touch(p, u, v) {
  const r = await p.locator('#screen').boundingBox();
  await p.touchscreen.tap(r.x + u * r.width, r.y + v * r.height);
  await settle(p);
}
async function game(p, mistake) {
  await p.tap('[data-act=lesson]');
  await checkCue(p, 'hello');
  for (let i = 0; i < 3; i++) {
    const fruits = p.locator('#tray button');
    const n = await fruits.count();
    const choices = p.locator('#numbers button');
    const options = (await choices.allInnerTexts()).map(Number);
    assert.equal(options.length, 3);
    assert(options.includes(n));
    const right = options.indexOf(n);
    if (i === 0 && mistake) {
      for (let j = 0; j < 2; j++) await choices.nth((right + 1) % 3).tap();
      await checkCue(p, 'try');
      assert((await p.innerText('#words')).includes('すうじ'));
      assert.equal(await p.locator('#steps .earned').count(), 0);
    }
    await fruits.first().tap();
    await fruits.first().tap();
    assert.equal(await p.locator('#tray b').count(), 1);
    for (let j = n - 1; j > 0; j--) await fruits.nth(j).tap();
    await checkCue(p, 'count');
    await choices.nth(right).tap();
    await checkCue(p, i === 2 ? 'bravo' : 'jump');
    assert.equal(await p.locator('#steps .earned').count(), i + 1);
    if (right === 1) await p.waitForTimeout(380);
    await p.tap('#next');
  }
  await checkCue(p, 'hello');
  assert.equal(await p.locator('#steps .earned').count(), 0);
  await p.tap('#exit');
  assert(await p.isVisible('#dock'));
}
async function interactions(p) {
  await touch(p, 0.42, 0.36);
  await checkCue(p, 'pet');
  await touch(p, 0.7, 0.58);
  await checkCue(p, 'tail');
  await p.tap('[data-act=come]');
  await checkCue(p, 'come');
  await p.tap('[data-act=come]');
  await checkCue(p, 'back');
  await p.tap('[data-act=chase]');
  await p.locator('#fly').tap();
  await checkCue(p, 'catch');
  await settle(p);
  assert((await p.innerText('#words')).includes('つかまえた'));
  assert(await p.isVisible('#fly'));
  await p.tap('[data-act=chase]');
  assert(await p.isHidden('#fly'));
  await p.tap('[data-act=sleep]');
  await checkCue(p, 'sleep');
  await touch(p, 0.45, 0.52);
  await checkCue(p, 'wake');
  await p.tap('#help');
  await p.tap('[data-part=ear]');
  await checkCue(p, 'ear');
  await p.tap('#help');
  assert.equal(await p.getAttribute('#motion', 'aria-checked'), 'true');
  await p.tap('#motion');
  assert.equal(await p.getAttribute('#motion', 'aria-checked'), 'false');
  await p.tap('#motion');
  await p.tap('dialog .ok');
  await checkCue(p, 'ear');
}
async function rapidTaps(p) {
  await p.tap('[data-act=lesson]');
  const n = await p.locator('#tray button').count();
  await p.getByRole('button', { name: String(n), exact: true }).tap();
  const next = await p.locator('#next').boundingBox();
  const x = next.x + next.width / 2,
    y = next.y + next.height / 2;
  await p.waitForTimeout(380);
  await p.touchscreen.tap(x, y);
  assert(await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('#numbers button'), [x, y]));
  await p.touchscreen.tap(x, y);
  assert.equal(await p.getAttribute('.puzzle', 'data-result'), 'ready');
  assert.equal(await p.locator('#steps .earned').count(), 1);
  await p.waitForTimeout(380);
  await p.touchscreen.tap(x, y);
  assert.notEqual(await p.getAttribute('.puzzle', 'data-result'), 'ready');
  await p.tap('#exit');
  console.log('Rapid second tap across the next/answer transition suppressed. Later tap accepted.');
}
async function smoke(options) {
  const p = await open(options);
  await interactions(p);
  await game(p, true);
  if (!options.local)
    assert.deepEqual(await p.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [
      0,
      0,
      '',
    ]);
  assert.deepEqual(errors, []);
  console.log(
    family,
    options.local ? 'offline' : 'HTTP',
    await p.getAttribute('body', 'data-view'),
    'touch, actions, retry, all three questions and restart passed.'
  );
  await p.close();
}
try {
  const binary =
    process.env[family.toUpperCase() + '_EXECUTABLE'] ||
    (family === 'chromium'
      ? process.env.CHROMIUM || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync)
      : undefined);
  browser = await engine.launch({
    headless: process.env.HEADED !== '1',
    executablePath: binary,
    args: family === 'chromium' ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : [],
  });
  console.log(family, browser.version());
  await smoke({});
  await smoke({ local: true });
  await smoke({ local: true, disable: true });
  if (family === 'chromium') {
    const bare = await open({ disable: true });
    await rapidTaps(bare);
    await layouts(bare);
    await bare.close();
    const failed = await open({ fail: true });
    await game(failed, false);
    await failed.close();
    console.log('Counting after a 503 from the GLB endpoint passed.');
    const p = await open({ animated: true, desktop: true });
    await p.click('#sound');
    await p.waitForSelector('#sound[aria-pressed=true]');
    await p.click('[data-act=pet]');
    await checkCue(p, 'pet');
    await p.click('#sound');
    await p.waitForSelector('#sound[aria-pressed=false]');
    await p.click('#help');
    await p.keyboard.press('Escape');
    assert(await p.isHidden('dialog'));
    await p.click('[data-act=sleep]');
    await p.keyboard.press('Escape');
    await checkCue(p, 'wake');
    await p.click('#book');
    await p.waitForSelector('[data-variant=C-life]');
    assert(await p.isVisible('#extras'));
    await p.click('#meet');
    await p.waitForSelector('body[data-view="3d"]');
    await p.close();
    const phone = await open();
    await phone.tap('[data-act=lesson]');
    const reset = await phone.evaluateHandle(() =>
      document.querySelector('#friend').getContext('webgl2').getExtension('WEBGL_lose_context')
    );
    if (await reset.evaluate((ext) => !!ext)) {
      await phone.tap('#tray button');
      await reset.evaluate((ext) => ext.loseContext());
      await phone.waitForSelector('#still');
      const n = await phone.locator('#tray button').count();
      await phone.getByRole('button', { name: String(n), exact: true }).tap();
      await checkCue(phone, 'jump');
      await reset.evaluate((ext) => ext.restoreContext());
      await phone.waitForSelector('[data-view="3d"]');
      assert.equal(await phone.locator('#steps .earned').count(), 1);
      console.log('WebGL reset mid-question retained stars.');
    }
    await phone.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
