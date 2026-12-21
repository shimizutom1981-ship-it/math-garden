// Compare two independently loaded GLBs on the same camera path. For each
// pixel in the union of the masks, compare RGB over an opaque cream backdrop.
// The floor is excluded from all silhouette measurements.
import { strict as assert } from 'node:assert';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { session } from './browser.mjs';
import { Board, poses, turntable, sub } from './board.mjs';

const info = JSON.parse(await readFile('qa/models.json'));
const ids = ['C', 'C-lite'];
const path = (id, name) => '.work/mobile/' + id + '/' + name + '.png';
const times = {
  Idle: 0.78,
  Blink: 0.47,
  Wave: 0.84,
  Jump: 0.6,
  Tilt: 1,
  Think: 2,
  Walk: 0.3,
  Look: 1.28,
  Sad: 1.47,
};
const samples = {
  portrait: {},
  ...Object.fromEntries(
    Array.from({ length: 8 }, (_, i) => ['yaw-' + i * 45, { yaw: i * 45, pitch: 3.5, span: 746 }])
  ),
  above: { pitch: 34, span: 747 },
  icon96: { size: 96 },
  icon51: { size: 51 },
  closing: { clip: 'Blink', time: 0.4 },
};
for (const [clip, time] of Object.entries(times))
  samples['motion-' + clip] = {
    clip,
    time,
    span: clip === 'Jump' ? 798 : 740,
    cy: clip === 'Jump' ? 350 : 296,
    cx: ['Wave', 'Jump'].includes(clip) ? 30 : 60,
  };
const profiles = [0, 67, 90, -91];
const eyelids = [0.366, 0.4, 0.417, 0.46, 0.55];
await session(async (page) => {
  for (const id of ids) {
    await mkdir('.work/mobile/' + id, { recursive: true });
    await page.evaluate(async (id) => {
      window.shot = await (await import('/qa/capture.js')).capture(id);
    }, id);
    const save = async (name, settings) => {
      const value = await page.evaluate((p) => shot.draw(p), settings);
      await writeFile(path(id, name), Buffer.from(value, 'base64'));
    };
    for (const [name, p] of Object.entries(samples)) {
      await save('mask-' + name, { size: 390, ...p, shadow: false });
      if (!p.size && name !== 'closing') await save(name, { size: 800, ...p });
    }
    for (const t of eyelids)
      await save('blink-' + t, {
        clip: 'Blink',
        time: t,
        size: 480,
        cy: 369,
        cx: -16,
        yaw: 0,
        pitch: 4,
        span: 191,
        shadow: false,
      });
    for (const yaw of profiles) {
      const a = (yaw * Math.PI) / 180;
      await save('profile-' + yaw, {
        yaw,
        size: 524,
        cx: -18 * Math.cos(a) - 119 * Math.sin(a),
        cy: 360,
        pitch: 0,
        span: 142,
        shadow: false,
      });
    }
    await page.evaluate(() => shot.dispose());
    console.log('Captured', id);
  }
});

async function compare(name) {
  const [a, b] = await Promise.all(
    ids.map((id) =>
      sharp(path(id, 'mask-' + name))
        .ensureAlpha()
        .raw()
        .toBuffer()
    )
  );
  const size = Math.sqrt(a.length / 4);
  assert.equal(a.length, b.length);
  let intersection = 0,
    union = 0,
    error = 0;
  for (let i = 0; i < a.length; i += 4) {
    const x = a[i + 3],
      y = b[i + 3];
    if (x < 128 && y < 128) continue;
    const px = (i / 4) % size,
      py = Math.floor(i / 4 / size);
    assert(px > 0 && py > 0 && px < size - 1 && py < size - 1, 'Clipped ' + name);
    union++;
    if (x >= 128 && y >= 128) intersection++;
    for (let c = 0; c < 3; c++) {
      const bg = [255, 250, 240][c];
      error += Math.abs((a[i + c] - bg) * x - (b[i + c] - bg) * y) / 255;
    }
  }
  const iou = intersection / union,
    mean = error / (union * 3);
  assert(union > 0.15 * size * size && iou > 0.96 && mean < 9, name + ' ' + iou + ' ' + mean);
  return { name, size, iou: +iou.toFixed(5), mae: +mean.toFixed(3) };
}
const results = [];
for (const name of Object.keys(samples)) results.push(await compare(name));
const ext = (field, fn) => fn(...results.map((x) => x[field]));
const metrics = { minIoU: ext('iou', Math.min), maxRGBErrorMean: ext('mae', Math.max), samples: results };
console.log(metrics);
await writeFile('qa/mobile.json', JSON.stringify(metrics, null, 2) + '\n');
await turntable('C-lite', 'C　軽量版', (k) => path('C-lite', 'yaw-' + k));
await poses('actions-C-lite', 'C　軽量版', (k) => path('C-lite', k));
const card = new Board(1480, 857, 'にわっち　C案の比較', '同じカメラ・同じ照明　｜　各9動作');
for (const [i, id] of ids.entries()) {
  const x = 36 + i * 713;
  const stats = info[id],
    accent = i ? '#197354' : '#78562a';
  card.rect(x, 128, 695, 690, 28, i ? '#eff7e8' : '#fffdf8');
  card.text(i ? '軽量版' : '高精細版', x + 347, 184, 33, accent);
  card.text(
    (stats.bytes / 1e6).toFixed(2) +
      ' MB　・　' +
      stats.triangles.toLocaleString('ja-JP') +
      ' 三角形　・　描画 ' +
      stats.meshes +
      ' 回',
    x + 347,
    230,
    22,
    sub
  );
  await card.stamp(path(id, 'portrait'), x - 4, 246, 552);
  await card.stamp(path(id, 'above'), x + 488, 275, 196);
  for (const [j, size] of [96, 51].entries()) {
    const cx = x + 577;
    await card.stamp(path(id, 'mask-icon' + size), cx - size / 2, 511 + j * 151, size);
    card.text(size + ' px', cx, 639 + j * 109, 19, sub);
  }
}
await card.save('mobile');
const blink = new Board(1620, 880, 'まばたきの変化', '上段　C 高精細版　　下段　C 軽量版');
for (const [i, t] of eyelids.entries()) {
  const x = 37 + i * 311;
  for (const [j, id] of ids.entries()) {
    blink.rect(x, 128 + j * 336, 302, 302, 18, j ? '#eff7e8' : '#fffdf8');
    await blink.stamp(path(id, 'blink-' + t), x, 128 + j * 336, 302);
  }
  blink.text(t.toFixed(3) + ' s', x + 151, 816, 23, sub);
}
await blink.save('blink');

await sharp(path('C-lite', 'portrait')).webp({ quality: 92 }).toFile('images/C-lite.webp');
const mouths = new Board(1440, 920, '横顔と口元', '上段　C 高精細版　　下段　C 軽量版');
for (const [i, angle] of profiles.entries()) {
  const x = 35 + i * 345;
  for (const [j, id] of ids.entries()) {
    mouths.rect(x, 123 + j * 352, 334, 334, 18, '#e5f1ec');
    await mouths.stamp(path(id, 'profile-' + angle), x, 123 + j * 352, 334);
  }
  mouths.text(
    angle === 0 ? '正面' : (angle < 0 ? '左 ' : '右 ') + Math.abs(angle) + '°',
    x + 167,
    862,
    23,
    sub
  );
}
await mouths.save('profile');

// A still per response for browsers without WebGL 2. Use transparent renders
// of the exported meshes at the same instants as the motion sheet.
const tiles = [];
for (const [i, name] of ['Wave', 'Look', 'Tilt', 'Jump'].entries()) {
  const input = await sharp(path('C-lite', 'motion-' + name))
    .resize(448)
    .png()
    .toBuffer();
  tiles.push({ input, left: (i % 2) * 448, top: Math.floor(i / 2) * 448 });
}
await sharp({ create: { width: 896, height: 896, channels: 4, background: '#00000000' } })
  .composite(tiles)
  .webp({ quality: 91, effort: 5 })
  .toFile('images/cues.webp');
