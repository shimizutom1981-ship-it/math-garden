import { chromium, firefox, webkit } from 'playwright';
import { existsSync } from 'node:fs';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { checkSpeech } from '../qa/orchard-speech.mjs';
import { ordersCheck, layouts } from '../qa/orchard-ui.mjs';

const family = process.argv[2] || 'chromium',
  engine = { chromium, firefox, webkit }[family];
assert(engine);
const output = '.work/orchard/' + family;
await mkdir(output, { recursive: true });
const html = await readFile('.work/niwatchi-orchard.html', 'utf8');
const server = await serve();
const url = 'http://127.0.0.1:' + server.address().port + '/';
const issues = [];
let browser;
const attr = (p, k) => p.getAttribute('#shop', 'data-' + k);
const settle = (p) =>
  p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
async function load({
  local = false,
  still = false,
  fail = false,
  wide = false,
  moving = false,
  course = 'count',
} = {}) {
  const p = await browser.newPage({
    viewport: wide ? { width: 1240, height: 784 } : { width: 390, height: 844 },
    hasTouch: !wide,
    isMobile: !wide && family !== 'firefox',
    reducedMotion: moving ? 'no-preference' : 'reduce',
    offline: local,
  });
  p.setDefaultTimeout(16000);
  p.on('pageerror', (e) => issues.push(e.message));
  p.on('request', (r) => {
    if (!/^(blob|data):/.test(r.url()) && (local || !r.url().startsWith(url)))
      issues.push(r.url().slice(0, 100));
  });
  p.on('console', (m) => {
    if (m.type() === 'error' && !fail && !still) issues.push(m.text().slice(0, 120));
  });
  const init = (still) => {
    if (still) {
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return type === 'webgl2' ? null : context.call(this, type, ...rest);
      };
    }
    window.played = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (at, offset, duration) {
      const hz = this.buffer.sampleRate;
      const frame = this.buffer
        .getChannelData(0)
        .subarray(Math.round(offset * hz), Math.round((offset + duration) * hz));
      let peak = 0;
      for (const x of frame) peak = Math.max(peak, Math.abs(x));
      window.played.push({ at, offset, duration, peak });
      return start.apply(this, arguments);
    };
  };
  if (local) {
    await p.evaluate(init, still);
    await p.setContent(html);
  } else {
    await p.addInitScript(init, still);
    if (fail) await p.route('**/*.glb', (r) => r.fulfill({ status: 503 }));
    await p.goto(url + 'orchard.html?course=' + course);
  }
  await p.waitForSelector('#shop[data-ready=yes]');
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  assert.equal(await p.locator('#meet').count(), local ? 0 : 1);
  const actual = await attr(p, 'view');
  if (still || fail) {
    assert.equal(actual, 'still');
    const count = await p.locator('.replica').count();
    assert(count > 0, 'empty stills');
    await p.evaluate(async () => {
      const img = new Image();
      img.src = getComputedStyle(document.querySelector('.replica')).backgroundImage.split('"')[1];
      await img.decode();
      if (img.width !== 768) throw Error('still atlas');
    });
  } else if (family === 'chromium' || process.env.REQUIRE_GL) assert.equal(actual, '3d');
  assert.deepEqual(issues, []);
  return p;
}
const totals = (p) => p.locator('.tray').evaluateAll((nodes) => nodes.map((n) => Number(n.dataset.total)));
async function shop(p, index) {
  await p.tap('#courses');
  await p.locator('#routes button').nth(index).tap();
  await p.waitForSelector('#map', { state: 'hidden' });
  assert.equal(await attr(p, 'course'), String(index));
}
async function pickup(p, r, n = 1) {
  for (let j = 0; j < n; j++)
    await p
      .locator(r + ' .filled:not(.fixed)')
      .first()
      .tap();
}
async function smoke(options) {
  const p = await load(options);
  assert.deepEqual(await totals(p), [0, 5]);
  const local = options.local ? 'portable' : 'http';
  const mode = await attr(p, 'view');
  const name = family + ' ' + local + ' ' + mode;
  await p.screenshot({ path: output + '/' + local + '-' + mode + '.png' });
  await p.tap('#sound');
  await p.waitForFunction(
    () => window.played.length > 0 || document.querySelector('#words').textContent.includes('もじで')
  );
  const voice = await p.evaluate(() => window.played);
  if (!voice.length) {
    console.log(name, 'voice unavailable', await p.innerText('#words'));
    if (family === 'chromium' || process.env.REQUIRE_AUDIO) throw Error('No voice');
  } else {
    assert(voice[0].peak > 0.2);
    assert(voice[0].duration > 1);
    if (options.moving) await p.waitForSelector('#shop[data-talking=true]');
    await p.tap('#sound');
    await p.waitForSelector('#sound[aria-pressed=false]');
  }
  await pickup(p, '#crate');
  assert.deepEqual(await totals(p), [1, 4]);
  await p.tap('#undo');
  assert.deepEqual(await totals(p), [0, 5]);
  await p.locator('#basket .slot').nth(2).tap();
  assert.equal(await p.locator('#basket .filled').count(), 1);
  await p.tap('#check');
  assert.match(await p.innerText('#words'), /あと 2こ/);
  await pickup(p, '#crate', 2);
  await p.tap('#check');
  assert.equal(await attr(p, 'phase'), 'won');
  await p.tap('#courses');
  await p.locator('#routes button').nth(3).tap();
  assert.deepEqual(await totals(p), [8, 7]);
  const gold = await p.locator('#basket .fixed').first().boundingBox();
  await p.touchscreen.tap(gold.x + gold.width / 2, gold.y + gold.height / 2);
  assert.deepEqual(await totals(p), [8, 7]);
  await pickup(p, '#crate', 2);
  assert.deepEqual(await totals(p), [10, 5]);
  await p.tap('#check');
  assert.equal(await attr(p, 'phase'), 'answer');
  assert.equal(await p.textContent('#prompt'), 'かごと はこで なんこ？');
  assert.equal(await p.textContent('#crate strong'), '5こ');
  assert.equal(await p.textContent('#basket strong'), '10こ');
  await p.waitForTimeout(360);
  await p.locator('#choices button').filter({ hasText: /^5$/ }).tap();
  await p.waitForSelector('#choices .tried');
  await p.locator('#crate .filled').first().tap();
  await p.locator('#crate .filled').first().tap();
  assert.equal(await p.locator('.slot[aria-pressed=true]').count(), 1);
  await p.locator('#choices button').filter({ hasText: /^15$/ }).tap();
  assert.equal(await attr(p, 'phase'), 'won');
  assert.match(await p.textContent('#prompt'), /8 ＋ 7 ＝ 15/);
  await shop(p, 0);
  assert.equal(await attr(p, 'phase'), 'won');
  await p.tap('#next');
  assert.equal(await attr(p, 'round'), '1');
  assert.deepEqual(await totals(p), [0, 5]);
  await p.tap('#help');
  await p.tap('#reduce');
  await p.tap('#guide .green');
  await p.waitForSelector('#guide', { state: 'hidden' });
  if (!options.local)
    assert.deepEqual(await p.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [
      0,
      0,
      '',
    ]);
  assert.deepEqual(issues, []);
  await p.close();
  console.log(
    name,
    'move, undo, retry, 8+7, return and controls passed;',
    voice.length ? 'audio verified' : 'no audio'
  );
}
async function countAloud() {
  const p = await load({ moving: true, local: true, still: true });
  // Single-file mode has no URL query. Choose the course just as a child does.
  await shop(p, 3);
  assert.deepEqual(await totals(p), [8, 7]);
  await pickup(p, '#crate', 2);
  await p.tap('#check');
  assert.equal(await attr(p, 'phase'), 'answer');
  await p.tap('#keeper');
  await p.waitForFunction(() => window.played.length > 0);
  await p.tap('#show');
  await p.waitForFunction(() => window.played.length >= 18, undefined, { timeout: 60000 });
  const clips = await p.evaluate(() => window.played.slice(1));
  const times = JSON.parse(await readFile('art/orchard-voice.json'));
  const labels = [
    'いっしょに かぞえよう',
    ...Array.from({ length: 15 }, (_, i) => i + 1 + 'こ'),
    'かごと はこで なんこ？',
  ];
  assert.deepEqual(
    clips.map((c) => c.offset),
    labels.map((k) => times[k][0])
  );
  const rests = clips.slice(1).map((c, i) => c.at - clips[i].at - clips[i].duration);
  assert(Math.min(...rests) >= 0, 'Overlapping numbers');
  assert.equal(await p.locator('.slot[aria-pressed=true]').count(), 15);
  assert.deepEqual(await totals(p), [10, 5]);
  await p.close();
  console.log(
    'Offline 8+7: 15 whole numbers, then question. Minimum gap in ms:',
    Math.round(1000 * Math.min(...rests))
  );
}
async function voiceRetry() {
  const p = await load({ still: true });
  let failures = 0;
  await p.route('**/orchard-voice.mp3', (r) =>
    failures++ === 0 ? r.fulfill({ status: 503 }) : r.continue()
  );
  await p.tap('#keeper');
  await p.getByText('いまは もじで あそぼう').waitFor();
  assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'false');
  await p.tap('#speech');
  await p.waitForFunction(() => window.played.length === 1);
  assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
  assert.equal(await p.textContent('#words'), 'はこの りんごを タッチ！');
  await pickup(p, '#crate', 3);
  await p.tap('#check');
  assert.equal(await attr(p, 'phase'), 'won');
  await p.close();
  console.log('Voice unavailable → text → tap to retry → correct answer passed.');
}
async function demonstrations() {
  const p = await load({ course: 'ten', moving: true });
  await p.tap('#show');
  await p.waitForSelector('#basket[data-total="9"]', { state: 'attached' });
  assert.deepEqual(await totals(p), [9, 6]);
  await p.waitForSelector('#shop[data-show=false]');
  assert.deepEqual(await totals(p), [8, 7]);
  assert(await p.isDisabled('#undo'));
  await pickup(p, '#crate');
  await p.tap('#show');
  await p.waitForSelector('#basket[data-total="10"]');
  await p.tap('#show');
  assert.deepEqual(await totals(p), [9, 6]);
  await pickup(p, '#crate');
  await p.tap('#check');
  await p.tap('#show');
  await p.waitForSelector('.slot[aria-pressed=true]');
  await p.tap('#show');
  assert.equal(await p.locator('.slot[aria-pressed=true]').count(), 0);
  const ext = await p.evaluate(() => {
    const gl = world.getContext('webgl2');
    const ext = gl.getExtension('WEBGL_lose_context');
    if (!ext) return false;
    window.restore = () => ext.restoreContext();
    ext.loseContext();
    return true;
  });
  assert(ext);
  await p.waitForSelector('#shop[data-view=still]');
  await p.locator('#choices button').filter({ hasText: /^15$/ }).tap();
  assert.equal(await attr(p, 'phase'), 'won');
  await p.evaluate(() => window.restore());
  await p.waitForSelector('#shop[data-view="3d"]');
  await settle(p);
  assert.equal(await attr(p, 'phase'), 'won');
  assert.deepEqual(await totals(p), [10, 5]);
  await p.waitForSelector('#medals .earned');
  assert.equal(await p.locator('#medals .earned').count(), 1);
  await p.close();
  console.log('Demo preview 8/7 → 9/6 → 8/7, interruption, count hint and WebGL recovery passed.');
}
try {
  const executablePath =
    process.env[family.toUpperCase() + '_EXECUTABLE'] ||
    (family === 'chromium'
      ? process.env.CHROMIUM || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync)
      : undefined);
  browser = await engine.launch({
    executablePath,
    headless: process.env.HEADED !== '1',
    args: family === 'chromium' ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : [],
  });
  console.log(family, browser.version());
  const pick = process.env.ORCHARD_CASE;
  if (!pick || pick === 'smoke') {
    await smoke({ moving: true });
    await smoke({ local: true });
    await smoke({ local: true, still: true });
  }
  if (!pick || pick === 'speech') {
    const p = await load({ still: true });
    await checkSpeech(p);
    await p.close();
    if (family === 'chromium' || process.env.REQUIRE_AUDIO) await voiceRetry();
  }
  if (family === 'chromium') {
    if (!pick || pick === 'count') await countAloud();
    if (!pick || pick === 'demo') await demonstrations();
    if (!pick || pick === 'courses') {
      const p = await load({ fail: true });
      await p.tap('#keeper');
      await p.waitForFunction(() => window.played.length === 1);
      await ordersCheck(p, output);
      const times = JSON.parse(await readFile('art/orchard-voice.json'));
      const scheduled = new Set(await p.evaluate(() => window.played.map((clip) => clip.offset)));
      // Even if a fast response cancels a clip, the right question and
      // answer must have been selected and the sound must remain enabled.
      assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
      for (const label of [
        'ぴったり！ ありがとう！',
        'わあ、ぴったりだね！',
        'のこりは 0こだね！',
        'かごと はこで なんこ？',
        'ぜんぶで なんこ？',
        'かごと はこを あわせたら？',
        '10と 4で 14こ！',
        'ありがとう！ ぜんぶ できたね！',
      ])
        assert(scheduled.has(times[label][0]), label);
      console.log('Distinct cues scheduled across all orders:', scheduled.size);
      await p.close();
    }
    if (!pick || pick === 'layouts') {
      const p = await load({ still: true, course: 'ten' });
      await layouts(p, output);
      await p.close();
    }
  }
  assert.deepEqual(issues, []);
} finally {
  await browser?.close();
  server.close();
}
