import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

// One global isotropic scale and translation per silhouette. No axis stretch,
// per-part alignment, rotation, or optimization of the camera for the score.
const edge = 512,
  height = 464;
async function normalized(path) {
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x0 = info.width,
    y0 = info.height,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (data[y * info.width + x] < 128) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  const scale = (y1 - y0 + 1) / height;
  assert(scale > 0 && x1 - x0 < edge * scale);
  const bits = new Uint8Array(edge * edge);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < edge; x++) {
      const tx = Math.floor((x0 + x1 + 1) / 2 + (x + 0.5 - edge / 2) * scale);
      const ty = Math.floor(y0 + (y + 0.5) * scale);
      if (tx < 0 || tx >= info.width) continue;
      bits[(y + (edge - height) / 2) * edge + x] = Number(data[ty * info.width + tx] >= 128);
    }
  return { bits, bounds: [x0, y0, x1, y1] };
}

export async function silhouettes(Board) {
  const original = await normalized('images/reference.webp');
  const summary = { alphaThreshold: 128, edge, height, referenceBounds: original.bounds };
  const both = [51, 108, 90],
    onlyRef = [61, 145, 199],
    onlyModel = [231, 134, 71];
  const sheet = new Board(1590, 1225, '原画に重ねた輪郭', '同じ高さで中央揃え　・　影なし');
  for (const [i, [label, fill]] of [
    ['一致', '#336c5a'],
    ['原画だけ', '#3d91c7'],
    ['3Dだけ', '#e78647'],
  ].entries()) {
    sheet.rect(521 + i * 215, 135, 22, 22, 7, fill);
    sheet.text(label, 555 + i * 215, 155, 22, '#214f42', 'start');
  }
  const historical = existsSync('.work/baseline/A-mask.png');
  for (const [col, id] of [...'ABC'].entries()) {
    const x = 173 + col * 462;
    sheet.text(id + '　' + ['原画忠実版', 'かわいさ重視版', '立体感重視版'][col], x + 222, 222, 26);
    summary[id] = {};
    for (const [row, variant] of ['initial', 'final'].entries()) {
      if (!row && !historical) continue;
      const rendered = await normalized('.work/' + (row ? '' : 'baseline/') + id + '-mask.png');
      const rgba = Buffer.alloc(edge * edge * 4);
      let union = 0,
        shared = 0;
      for (let k = 0; k < original.bits.length; k++) {
        const a = original.bits[k],
          b = rendered.bits[k];
        if (!a && !b) continue;
        union++;
        shared += a * b;
        rgba.set(a ? (b ? both : onlyRef) : onlyModel, k * 4);
        rgba[k * 4 + 3] = 255;
      }
      const y = 240 + row * 482;
      const iou = shared / union;
      summary[id][variant] = { sourceBounds: rendered.bounds, shared, union, iou: +iou.toFixed(5) };
      sheet.rect(x, y, 444, 464, 25, '#fffefa');
      if (!col) sheet.text(row ? '修正5' : '初回', 91, y + 240, 24);
      const png = await sharp(rgba, { raw: { width: edge, height: edge, channels: 4 } })
        .png()
        .toBuffer();
      await sheet.stamp(png, x + 12, y, 420);
      sheet.text('IoU　' + (100 * iou).toFixed(1) + '%', x + 222, y + 440, 24);
    }
  }
  console.log('Silhouette IoU', summary);
  if (historical) {
    await sheet.save('silhouettes');
    await writeFile('qa/silhouettes.json', JSON.stringify(summary, null, 2) + '\n');
  } else {
    await writeFile('.work/silhouettes.json', JSON.stringify(summary, null, 2) + '\n');
  }
}
