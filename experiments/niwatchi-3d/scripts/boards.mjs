// Contact sheets use the same registered frame as the viewer. No paint-over.
import sharp from 'sharp';
import { existsSync } from 'node:fs';

const names = { A: '原画忠実版', B: 'かわいさ重視版', C: '立体感重視版' };
const ink = '#214f42',
  sub = '#5a7269',
  light = '#fffaf0';
const frame = (name) => '.work/' + name + '.png';
const backgrounds = { A: '#fff6de', B: '#ffede5', C: '#e2f1e7' };
const accents = { A: '#926022', B: '#b25544', C: '#177057' };
const labels = ['正面', '右前 45°', '右側面', '右後 45°', '背面', '左後 45°', '左側面', '左前 45°'];

class Board {
  constructor(width, height, title, note) {
    this.width = width;
    this.height = height;
    this.images = [];
    this.markup = '<rect width="100%" height="100%" fill="' + light + '"/>';
    this.markup +=
      '<g transform="translate(44 31)"><circle cx="25" cy="25" r="25" fill="#29775b"/><path d="M25 39Q26 27 35 18 M25 31L17 21" fill="none" stroke="#fcf3cb" stroke-width="3" stroke-linecap="round"/><path d="M26 25Q23 11 42 12Q42 25 26 25" fill="#d7ed8f"/><path d="M23 28Q9 28 10 15Q25 14 23 28" fill="#fff5c6"/></g>';
    this.text(title, 112, 70, 36, ink, 'start');
    this.text(note, width - 42, 66, 22, sub, 'end', 500);
    this.markup += '<path d="M42 102H' + (width - 42) + '" stroke="#d9dfca" stroke-width="2"/>';
  }
  rect(x, y, w, h, r, fill) {
    this.markup +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      fill +
      '"/>';
  }
  text(value, x, y, size, color = ink, anchor = 'middle', weight = 700) {
    this.markup +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="' +
      anchor +
      '" font-family="Noto Sans CJK JP, sans-serif" font-size="' +
      size +
      '" font-weight="' +
      weight +
      '" fill="' +
      color +
      '">' +
      value +
      '</text>';
  }
  async stamp(file, x, y, size) {
    const png = await sharp(file)
      .resize(size, size, { fit: 'contain', background: '#00000000' })
      .png()
      .toBuffer();
    this.images.push({ input: png, left: Math.round(x), top: Math.round(y) });
  }
  async save(name) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      this.width +
      '" height="' +
      this.height +
      '">' +
      this.markup +
      '</svg>';
    await sharp(Buffer.from(svg))
      .composite(this.images)
      .webp({ quality: 93, effort: 5 })
      .toFile('images/' + name + '.webp');
  }
}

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
  const turn = new Board(1920, 1140, id + '　' + names[id] + '　|　8方向', '正面から見て右側へ 45° ずつ');
  for (let n = 0; n < 8; n++) {
    const x = 36 + (n % 4) * 466,
      y = 126 + Math.floor(n / 4) * 497;
    turn.rect(x, y, 450, 478, 24, '#fffdf8');
    await turn.stamp(frame(id + n * 45), x + 7, y, 436);
    turn.text(labels[n], x + 224, y + 452, 25, ink);
  }
  await turn.save('turntable-' + id);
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

const actions = new Board(1530, 1584, 'にわっちのしぐさ', 'C　立体感重視版　・　GLBから再生');
const clips = {
  Idle: 'ひとやすみ',
  Blink: 'まばたき',
  Wave: '手をふる',
  Jump: 'やったね！',
  Tilt: '首をかしげる',
  Think: '考える',
  Walk: '歩く',
  Look: '見つめる',
  Sad: 'しょんぼり',
};
for (const [i, name] of Object.keys(clips).entries()) {
  const x = 38 + (i % 3) * 490,
    y = 126 + Math.floor(i / 3) * 479;
  actions.rect(x, y, 470, 461, 21, name === 'Jump' ? '#fff0d5' : '#fffdf8');
  await actions.stamp(frame('motion-' + name), x + 27, y, 416);
  actions.text(clips[name], x + 235, y + 430, 24);
}
await actions.save('actions');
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
