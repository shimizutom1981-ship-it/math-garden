// A numeric check alone missed white fur and a displaced head. Compare
// actual frames as well, with each renderer reading the GLB independently.
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { Board, ink, sub } from './board.mjs';
import { session } from './browser.mjs';
import { gestures } from '../src/orchard/gestures.js';
import { compareMasks } from './masks.mjs';

const studio = [
  ['Idle', 0.78],
  ['Blink', 0.4],
  ['Wave', 0.84, { cx: 30 }],
  ['Jump', 0.6, { cx: 30, cy: 350, span: 798 }],
  ['Tilt', 1],
  ['Think', 2],
  ['Walk', 0.3],
  ['Look', 1.28],
  ['Sad', 1.47],
  ['Jump', 29 / 30, { name: 'Land' }],
  ['Idle', 0.78, { name: 'Rear', yaw: 205, cx: -60 }],
  ['Blink', 0.47, { name: 'Closed' }],
];
// Each baked reaction has seven frames of easing before the live action.
const reactions = [
  ['Pet', 1.18],
  ['FlickR', 0.43],
  ['FlickL', 0.43],
  ['WagTail', 0.93],
  ['HighFiveR', 0.98],
  ['HighFiveL', 0.98],
  ['Tickle', 1.05],
  ['Sprout', 0.92],
  ['WashFace', 1.57],
  ['Sit', 2.4],
  ['Yawn', 1.97],
  ['Nap', 4.05],
  ['Approach', 2.23, { cx: 30 }],
  ['Butterfly', 3.95],
  ['Retry', 1.37],
  ['Bravo', 25 / 30, { cx: 30, cy: 350, span: 798 }],
];
const shop = Object.entries(gestures).map(([name, [, , time, camera]]) => [name, time, camera]);
export async function renderViews(run, life = false, orchard = false) {
  const shots = (orchard ? shop : life ? reactions : studio).map(([clip, time, options]) => ({
    name: clip,
    clip,
    time,
    cx: 60,
    cy: 296,
    yaw: 12,
    pitch: 5,
    span: 740,
    ...options,
  }));
  const id = orchard ? 'C-orchard' : life ? 'C-life' : 'C-lite',
    prefix = orchard ? 'orchard-godot' : life ? 'life-godot' : 'godot';
  const dir = '.work/' + prefix + '-views';
  const path = (engine, name) => dir + '/' + engine + '-' + name + '.png';
  await mkdir(dir, { recursive: true });
  await writeFile(dir + '/shots.json', JSON.stringify(shots));
  await session(async (page) => {
    await page.evaluate(async (id) => {
      window.shot = await (await import('/qa/capture.js')).capture(id);
    }, id);
    for (const params of shots) {
      const image = await page.evaluate((p) => shot.draw({ ...p, shadow: false, size: 760 }), params);
      await writeFile(path('three', params.name), Buffer.from(image, 'base64'));
    }
    await page.evaluate(() => shot.dispose());
  });
  const report = { poses: JSON.parse(await readFile('.work/' + prefix + '.json')), views: {} };
  for (const method of ['mobile', 'gl_compatibility']) {
    for (const { name } of shots) await rm(path(method, name), { force: true });
    run(
      'godot-render',
      [
        '--rendering-method',
        method,
        '--audio-driver',
        'Dummy',
        '--resolution',
        '320x320',
        ...(method === 'mobile' ? ['--rendering-driver', 'vulkan'] : []),
      ],
      [method, id, dir]
    );
    const results = [];
    for (const { name } of shots)
      results.push(await compareMasks(name, [path('three', name), path(method, name)]));
    report.views[method] = results;
    console.log(method, Math.min(...results.map((o) => o.iou)), Math.max(...results.map((o) => o.mae)));
  }
  const board = new Board(
    1640,
    1260,
    orchard
      ? 'C おみせ版　エンジン別の見え方'
      : life
        ? 'C しぐさ版　エンジン別の見え方'
        : 'C 軽量版　エンジン別の見え方',
    '同じGLB・同じ姿勢とカメラ　｜　影を除いて比較'
  );
  const columns = orchard
    ? { Offer: 'どうぞ', Jump: 'やったね！', GroupTen: '10をつくる', Thanks: 'ありがとう' }
    : life
      ? { Pet: 'なでなで', HighFiveL: 'ハイタッチ', Nap: 'おひるね', Bravo: '３もん れんぞく' }
      : { Wave: '手をふる', Jump: 'やったね！', Land: '着地', Rear: '背面から' };
  const rows = [
    ['three', 'Three.js', 'WebGL 2'],
    ['mobile', 'Godot', 'Mobile / Vulkan'],
    ['gl_compatibility', 'Godot', '互換 / OpenGL'],
  ];
  for (const [i, [engine, title, note]] of rows.entries()) {
    const y = 174 + 351 * i;
    board.text(title, 134, y + 154, 30, ink);
    board.text(note, 134, y + 195, 21, sub);
    for (const [j, [name, caption]] of Object.entries(columns).entries()) {
      const x = 249 + 341 * j;
      if (!i) board.text(caption, x + 166, 150, 24);
      board.rect(x, y, 332, 332, 23, i === 1 ? '#eef6e8' : '#fffefa');
      await board.stamp(path(engine, name), x, y, 332);
    }
  }
  await board.save(prefix);
  await writeFile('qa/' + prefix + '-views.json', JSON.stringify(report, null, 2) + '\n');
}
