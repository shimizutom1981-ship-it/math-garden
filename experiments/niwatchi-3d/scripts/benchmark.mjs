import { session } from './browser.mjs';
import { writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const info = { warmup: 6, frames: 40, results: {} };
await session(async (page, url, browser) => {
  info.chromium = browser.version();
  for (const id of 'ABC') {
    const sample = await page.evaluate(
      async ({ id, warmup, frames }) => {
        const T = await import('three');
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
        const { newStage } = await import('/src/studio.js');
        const canvas = document.createElement('canvas');
        const { renderer, scene, ground, frame, draw } = newStage(canvas);
        const gl = renderer.getContext();
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        const { scene: root, animations } = await new GLTFLoader().loadAsync(
          '/models/niwatchi-' + id + '.glb'
        );
        const mixer = new T.AnimationMixer(root);
        mixer.clipAction(animations.find((a) => a.name === 'Idle')).play();
        scene.add(root);
        const runs = [];
        const pixel = new Uint8Array(4);
        // Synchronise on actual rasterization, not just JS submission of draw commands.
        function render(yaw) {
          mixer.update(1 / 30);
          frame(yaw, 5, 764, 64 * Math.cos((yaw * Math.PI) / 180), 267);
          draw();
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        }
        for (const [width, height] of [
          [390, 390],
          [900, 560],
        ]) {
          renderer.setSize(width, height, false);
          ground.visible = false;
          render(0);
          const { calls, triangles } = renderer.info.render;
          ground.visible = true;
          for (let i = 0; i < warmup; i++) render(i * 12);
          const times = [];
          let start = performance.now();
          for (let i = 0; i < frames; i++) {
            render((360 * i) / frames);
            const now = performance.now();
            times.push(now - start);
            start = now;
          }
          times.sort((a, b) => a - b);
          const mean = times.reduce((a, b) => a + b, 0) / frames;
          const percentile = (p) => +times[Math.ceil(p * frames) - 1].toFixed(2);
          runs.push({
            width,
            height,
            modelDraws: calls,
            modelTriangles: triangles,
            drawsWithShadows: renderer.info.render.calls,
            meanMs: +mean.toFixed(2),
            medianMs: percentile(0.5),
            p95Ms: percentile(0.95),
            fps: +(1000 / mean).toFixed(2),
          });
        }
        renderer.dispose();
        renderer.forceContextLoss();
        return { runs, gpu };
      },
      { id, warmup: info.warmup, frames: info.frames }
    );
    console.log(id, sample);
    for (const run of sample.runs) {
      assert.equal(run.modelDraws, 35);
      assert.equal(run.drawsWithShadows, 39);
    }
    info.renderer = sample.gpu;
    info.results[id] = sample.runs;
  }
});
await writeFile('qa/benchmark.json', JSON.stringify(info, null, 2) + '\n');
