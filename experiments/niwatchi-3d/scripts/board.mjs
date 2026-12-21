import sharp from 'sharp';
export const ink = '#214f42',
  sub = '#5a7269',
  light = '#fffaf0';
export const labels = ['正面', '右前 45°', '右側面', '右後 45°', '背面', '左後 45°', '左側面', '左前 45°'];

export class Board {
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

export const clips = {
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

export async function turntable(id, title, frame) {
  const turn = new Board(1920, 1140, title + '　|　8方向', '正面から見て右側へ 45° ずつ');
  for (let n = 0; n < 8; n++) {
    const x = 36 + (n % 4) * 466,
      y = 126 + Math.floor(n / 4) * 497;
    turn.rect(x, y, 450, 478, 24, '#fffdf8');
    await turn.stamp(frame(n * 45), x + 7, y, 436);
    turn.text(labels[n], x + 224, y + 452, 25, ink);
  }
  await turn.save('turntable-' + id);
}
export async function poses(output, title, frame, labels = clips) {
  const actions = new Board(1530, 1584, 'にわっちのしぐさ', title + '　・　GLBから再生');
  for (const [i, name] of Object.keys(labels).entries()) {
    const x = 38 + (i % 3) * 490,
      y = 126 + Math.floor(i / 3) * 479;
    actions.rect(x, y, 470, 461, 21, name === 'Jump' ? '#fff0d5' : '#fffdf8');
    await actions.stamp(frame('motion-' + name), x + 27, y, 416);
    actions.text(labels[name], x + 235, y + 430, 24);
  }
  await actions.save(output);
}
