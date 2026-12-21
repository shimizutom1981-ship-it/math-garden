// Compare shared coverage and average channel differences at equal resolution.
// Blend over the same cream backdrop, only inside the union of the masks.
import { strict as assert } from 'node:assert';
import sharp from 'sharp';

export async function compareMasks(name, files) {
  const [a, b] = await Promise.all(files.map((file) => sharp(file).ensureAlpha().raw().toBuffer()));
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
