// Film the live viewer at fixed simulation times, independent of CPU speed.
// No pre-rendered character or reconstructed screen. The only annotation
// is the brief ring at the centre of each activated button.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { session } from './browser.mjs';

const fps = 24;
await session(async (_, url, browser) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'no-preference',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    // Use a seeded random stream only in this recording.
    let seed = 20261221;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    let queue = [];
    window.requestAnimationFrame = (callback) => queue.push(callback);
    const started = new WeakMap();
    let at = 0,
      ring;
    window.captureStep = ({ time, action }) => {
      const items = document.querySelectorAll('#tray button');
      if (action !== undefined) {
        const choices = [...document.querySelectorAll('#numbers button')];
        const element =
          action === 'next'
            ? document.querySelector('#next')
            : typeof action === 'number'
              ? items[action]
              : choices.find((el) => (Number(el.textContent) === items.length) === (action === 'answer'));
        if (!element?.offsetWidth) throw Error('Unavailable choice ' + action);
        const box = element.getBoundingClientRect();
        ring?.remove();
        ring = document.createElement('div');
        ring.style.cssText =
          'pointer-events:none;position:fixed;z-index:10;border:3px solid #e68a22;box-shadow:0 0 0 2px #ffffffb8;background:#fff1a93b;border-radius:50%;width:54px;height:54px;';
        ring.style.left = box.left + box.width / 2 - 27 + 'px';
        ring.style.top = box.top + box.height / 2 - 27 + 'px';
        document.body.append(ring);
        at = time;
        element.click();
      }
      if (ring) {
        const p = Math.min(1, (time - at) / 430);
        ring.style.opacity = 1 - p;
        ring.style.scale = 0.52 + p;
      }
      const pending = queue;
      queue = [];
      for (const callback of pending) callback(1000 + time);
      for (const anim of document.getAnimations()) {
        if (!started.has(anim)) {
          started.set(anim, time);
          anim.pause();
        }
        anim.currentTime = time - started.get(anim);
      }
      return {
        n: document.querySelectorAll('#tray button').length,
        win: document.querySelectorAll('#steps .earned').length,
      };
    };
  });
  await page.goto(url + '/#play');
  await page.waitForSelector('[data-variant=C-lite]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  const capture = await page.context().newCDPSession(page);
  const out = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-an',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-crf',
      '17',
      '-preset',
      'fast',
      '-threads',
      '3',
      '-movflags',
      '+faststart',
      'images/play.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );
  const finish = once(out, 'close');
  let frame = 0,
    state;
  async function show(seconds, click) {
    for (let i = 0; i < Math.round(seconds * fps); i++) {
      const params = { time: (1000 * frame) / fps, action: i === 0 ? click : undefined };
      state = await page.evaluate((args) => window.captureStep(args), params);
      const { data } = await capture.send('Page.captureScreenshot', {
        format: 'png',
        clip: { x: 0, y: 0, width: 390, height: 844, scale: 2 },
        optimizeForSpeed: true,
      });
      if (!out.stdin.write(Buffer.from(data, 'base64'))) await once(out.stdin, 'drain');
      frame++;
    }
  }
  try {
    await show(1.9);
    for (let i = 0; i < 3; i++) {
      if (i > 0) await show(1.25, 'next');
      if (i === 1) await show(1.75, 'retry');
      console.log('Question', i + 1, state.n, 'objects, starting frame', frame);
      for (let j = 0; j < state.n; j++) await show(j === state.n - 1 ? 1.25 : 0.58, j);
      await show(i === 2 ? 2.6 : 2.0, 'answer');
      assert.equal(state.win, i + 1);
    }
    assert.deepEqual(errors, []);
  } finally {
    out.stdin.end();
    const [code] = await finish;
    assert.equal(code, 0);
  }
  console.log('images/play.mp4', frame, 'frames,', frame / fps, 'seconds');
});
