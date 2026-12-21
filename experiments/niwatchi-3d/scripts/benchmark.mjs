import { session } from './browser.mjs';
import { writeFile, readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const models = JSON.parse(await readFile('qa/models.json'));
const mobile = process.argv.includes('--mobile');
// Reverse the order on the second pass to expose runtime drift.
const order = mobile ? ['C', 'C-lite', 'C-lite', 'C'] : ['A', 'B', 'C'];
const info = { warmup: 6, frames: 40, results: {} };
if (mobile) info.order = order;
await session(async (page, url, browser) => {
  info.chromium = browser.version();
  for (const id of order) {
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
      assert.equal(run.modelDraws, models[id].meshes);
      assert.equal(run.modelTriangles, models[id].triangles);
      assert.equal(run.drawsWithShadows, models[id].meshes + 4);
    }
    info.renderer = sample.gpu;
    (info.results[id] ??= []).push(...sample.runs);
  }
});
if (mobile) {
  info.pooledFps = {};
  for (const [id, runs] of Object.entries(info.results)) {
    info.pooledFps[id] = {};
    for (const width of new Set(runs.map((x) => x.width))) {
      const rows = runs.filter((x) => x.width === width);
      const mean = rows.reduce((s, r) => s + r.meanMs, 0) / rows.length;
      info.pooledFps[id][width + 'x' + rows[0].height] = +(1000 / mean).toFixed(2);
    }
  }
  console.log(info.pooledFps);
}
await writeFile(
  mobile ? 'qa/benchmark-mobile.json' : 'qa/benchmark.json',
  JSON.stringify(info, null, 2) + '\n'
);
