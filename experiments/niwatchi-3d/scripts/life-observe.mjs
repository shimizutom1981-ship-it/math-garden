// Run the real page clock with no input. Then measure the live chase in the
// complete UI. One readback per drawn frame waits for the GPU/SwiftShader.
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { session } from './browser.mjs';

await mkdir('.work/life', { recursive: true });
const stats = {};
await session(async (_, url, browser) => {
  stats.chromium = browser.version();
  stats.clock = 'foreground requestAnimationFrame, one gl.readPixels per drawn frame in chase';
  stats.cases = [];
  for (const [width, height, dpr, adaptive] of [
    [390, 844, 2, true],
    [390, 844, 2, false],
    [1366, 804, 1, false],
    [1366, 804, 1, true],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: dpr === 2,
      hasTouch: dpr === 2,
      reducedMotion: 'no-preference',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(url + '/life.html');
    await p.waitForSelector("body[data-view='3d'][data-ready=yes]");
    // The control run suppresses only the decision to reduce detail.
    if (!adaptive)
      await p.evaluate(async () => {
        const { Detail } = await import('/src/life/detail.js');
        Detail.prototype.sample = () => false;
      });
    if (dpr === 2 && adaptive) {
      const timeline = await p.evaluate(async () => {
        const start = performance.now(),
          log = [{ name: document.body.dataset.cue, s: 0 }];
        return new Promise((ok, fail) => {
          const timeout = setTimeout(() => fail(Error(JSON.stringify(log))), 150000);
          const observer = new MutationObserver(() => {
            const name = document.body.dataset.cue;
            if (name === 'idle') return;
            log.push({ name, s: +((performance.now() - start) / 1000).toFixed(2) });
            if (name === 'sleep') {
              observer.disconnect();
              clearTimeout(timeout);
              ok(log);
            }
          });
          observer.observe(document.body, { attributes: true, attributeFilter: ['data-cue'] });
        });
      });
      console.log(timeline);
      stats.autonomous = timeline;
      assert.deepEqual(
        timeline.map((i) => i.name),
        ['hello', 'look', 'wash', 'come', 'back', 'sit', 'yawn', 'sleep']
      );
      // Wait until the breathing loop has settled and two Zs are on screen.
      await p.waitForFunction(() => document.querySelectorAll('.snore').length > 1);
      await p.screenshot({ path: '.work/life/observed-nap.png' });
      await p.touchscreen.tap(width / 2, height / 2);
      assert.equal(await p.getAttribute('body', 'data-cue'), 'wake');
    }
    await p.click('[data-act=chase]');
    const result = await p.evaluate(async () => {
      const canvas = document.querySelector('#friend'),
        gl = canvas.getContext('webgl2');
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
      const pixel = new Uint8Array(4),
        times = [],
        calls = [];
      let n = 0,
        last,
        draws = 0;
      for (const method of ['drawElements', 'drawArrays']) {
        const draw = gl[method].bind(gl);
        gl[method] = (...args) => {
          draws++;
          draw(...args);
        };
      }
      await new Promise((ok) => {
        function read() {
          if (draws) {
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            const now = performance.now();
            if (++n > 20) {
              times.push(now - last);
              calls.push(draws);
            }
            draws = 0;
            last = now;
          }
          if (times.length === 100) ok();
          else requestAnimationFrame(read);
        }
        requestAnimationFrame(read);
      });
      times.sort((a, b) => a - b);
      const mean = times.reduce((a, b) => a + b, 0) / times.length;
      return {
        gpu,
        detail: canvas.dataset.detail,
        canvas: [canvas.width, canvas.height],
        draws: [...new Set(calls)],
        warmup: 20,
        frames: times.length,
        meanMs: +mean.toFixed(2),
        p50Ms: +times[49].toFixed(2),
        p95Ms: +times[94].toFixed(2),
        fps: +(1000 / mean).toFixed(2),
      };
    });
    assert.deepEqual(result.draws, [28]);
    if (!adaptive) assert.equal(result.detail, 'full');
    assert.deepEqual(errors, []);
    console.log(width, height, result);
    stats.cases.push({ width, height, dpr, adaptive, ...result });
    await p.close();
  }
});
await writeFile('qa/life-performance.json', JSON.stringify(stats, null, 2) + '\n');
