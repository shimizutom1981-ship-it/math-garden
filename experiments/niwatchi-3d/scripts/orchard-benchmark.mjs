// Measure the running shop, including the DOM state, the coach, its shadow and
// both instanced trays. A 1px readback blocks until the draw actually finished.
// Use a controlled input cadence for each of the two adaptive quality states.
import { session } from './browser.mjs';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const report = { frames: 36, warmup: 24, samples: [] };
await session(async (_, url, browser) => {
  report.chromium = browser.version();
  for (const [width, height, scale] of [
    [390, 844, 2],
    [1280, 720, 1],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: 'no-preference',
    });
    await p.addInitScript(() => {
      let pending = [],
        timestamp = 1200;
      window.requestAnimationFrame = (f) => pending.push(f);
      window.next = (step) => {
        timestamp += step;
        const batch = pending;
        pending = [];
        for (const fn of batch) fn(timestamp);
      };
    });
    await p.goto(url + '/orchard.html?course=ten');
    await p.waitForFunction(() => document.querySelector('#shop').dataset.ready === 'yes', undefined, {
      polling: 40,
    });
    assert.equal(await p.getAttribute('#shop', 'data-view'), '3d');
    await p.evaluate(() => document.fonts.ready);
    const result = await p.evaluate(
      ({ frames, warmup }) => {
        const canvas = document.getElementById('world'),
          gl = canvas.getContext('webgl2');
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        let calls, fruit, triangles;
        for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
          const original = gl[method].bind(gl);
          gl[method] = (...args) => {
            const count = args[method.includes('Elements') ? 1 : 2];
            const n = method.endsWith('Instanced') ? args.at(-1) : 1;
            if (method.endsWith('Instanced')) fruit += n;
            if (args[0] === gl.TRIANGLES) triangles += (count * n) / 3;
            calls++;
            return original(...args);
          };
        }
        const slots = [...document.querySelectorAll('#crate .filled')];
        const pixel = new Uint8Array(4);
        const draw = (i, step) => {
          calls = fruit = triangles = 0;
          const cell = slots[Math.floor(i / 4) % slots.length],
            r = cell.getBoundingClientRect();
          cell.dispatchEvent(
            new PointerEvent('pointermove', {
              clientX: r.x + r.width * 0.5,
              clientY: r.y + r.height * 0.5,
              pointerType: 'mouse',
            })
          );
          window.next(step);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (gl.getError() !== gl.NO_ERROR || !calls || fruit !== 15)
            throw Error('Unexpected frame ' + [i, calls, fruit]);
        };
        const rows = [];
        for (const [quality, step] of [
          ['normal', 1000 / 30],
          ['compact', 1000 / 12],
        ]) {
          for (let i = 0; i < warmup; i++) draw(i, step);
          const size = [canvas.width, canvas.height],
            times = [];
          for (let i = 0; i < frames; i++) {
            const start = performance.now();
            draw(i, step);
            times.push(performance.now() - start);
            if (canvas.width !== size[0] || canvas.height !== size[1]) throw Error('Unstable quality');
          }
          times.sort((a, b) => a - b);
          const mean = times.reduce((a, b) => a + b) / frames;
          const round = (x) => +x.toFixed(2);
          rows.push({
            quality,
            size,
            draws: calls,
            fruit,
            triangles,
            meanMs: round(mean),
            medianMs: round(times[frames / 2]),
            p95Ms: round(times[Math.ceil(0.95 * frames) - 1]),
            fps: round(1000 / mean),
          });
        }
        return { gpu, rows };
      },
      { frames: report.frames, warmup: report.warmup }
    );
    report.renderer = result.gpu;
    assert(result.rows[1].size[0] < result.rows[0].size[0]);
    assert(result.rows[1].triangles < result.rows[0].triangles);
    assert.equal(result.rows[1].draws, result.rows[0].draws);
    report.samples.push({ width, height, scale, runs: result.rows });
    console.log(width, height, result.rows);
    await p.close();
  }
});
await writeFile('qa/orchard-benchmark.json', JSON.stringify(report, null, 2) + '\n');
