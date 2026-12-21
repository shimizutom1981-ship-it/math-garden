// Contact sheets use the same registered frame as the viewer. No paint-over.
import sharp from 'sharp';
import { existsSync } from 'node:fs';

import { Board, poses, turntable, ink, sub } from './board.mjs';

const names = { A: '原画忠実版', B: 'かわいさ重視版', C: '立体感重視版' };
const frame = (name) => '.work/' + name + '.png';
const backgrounds = { A: '#fff6de', B: '#ffede5', C: '#e2f1e7' };
const accents = { A: '#926022', B: '#b25544', C: '#177057' };
const comparison = new Board(1920, 710, 'にわっち　原画と3つの造形', 'Lv.5　わかばの しっぽ');
for (const [i, id] of ['original', 'A', 'B', 'C'].entries()) {
  const x = 36 + 465 * i;
  comparison.rect(x, 130, 451, 538, 27, i === 0 ? '#f3ecd9' : '#fffdf7');
  comparison.rect(x + 78, 586, 295, 56, 28, backgrounds[id] || '#fff9ec');
  comparison.text(i ? id + '　' + names[id] : '原画', x + 225, 624, 27, accents[id] || ink);
  if (!i) await comparison.stamp('images/reference.webp', x + 32, 156, 390);
  else await comparison.stamp(frame(id + '12'), x + 3, 132, 445);
}
await comparison.save('comparison');

const high = new Board(1610, 730, '斜め上と小さい画面', '俯角 34°　・　96 px　・　51 px');
const before = new Board(1480, 1030, '初回と最終の比較', '上段　初回　　　下段　第5回修正後');
for (const [i, id] of [...'ABC'].entries()) {
  await sharp(frame(id + '12'))
    .resize(1180)
    .webp({ quality: 94 })
    .toFile('images/' + id + '.webp');
  await turntable(id, id + '　' + names[id], (yaw) => frame(id + yaw));
  const x = 38 + 517 * i;
  high.rect(x, 125, 500, 568, 25, '#fffdf8');
  high.text(id + '　' + names[id], x + 250, 178, 27, accents[id]);
  await high.stamp(frame(id + '370'), x + 63, 182, 374);
  await high.stamp(frame(id + '-96'), x + 70, 563, 96);
  await high.stamp(frame(id + '-51'), x + 302, 592, 51);
  high.text('96 px', x + 208, 622, 21, sub);
  high.text('51 px', x + 402, 622, 21, sub);
  const bx = 37 + i * 475;
  before.rect(bx, 130, 455, 860, 25, '#fff6df');
  before.text(id + '　' + names[id], bx + 227, 179, 27, accents[id]);
  if (existsSync(frame('baseline/' + id + '12')))
    await before.stamp(frame('baseline/' + id + '12'), bx + 27, 184, 400);
  before.rect(bx + 44, 581, 367, 2, 1, '#e9e0bf');
  await before.stamp(frame(id + '12'), bx + 27, 585, 400);
}
await high.save('angles-small');
if (existsSync(frame('baseline/C12'))) await before.save('before-after');
else console.log('Historical before-after board retained. See README for original checkout.');

await poses('actions', 'C　立体感重視版', frame);
const jump = new Board(1920, 493, 'ジャンプの着地', 'C　・　時間は再生開始からの秒数');
for (const [i, t] of [0.19, 0.36, 0.6, 0.84, 0.98, 1.3].entries()) {
  const x = 30 + i * 310;
  await jump.stamp(frame('jump-' + i), x, 127, 310);
  jump.text(t.toFixed(2) + ' s', x + 155, 457, 20, sub);
}
await jump.save('jump');
console.log('Boards generated');
const { silhouettes } = await import('./silhouette.mjs');
await silhouettes(Board);
