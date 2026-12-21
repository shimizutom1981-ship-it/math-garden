import sharp from 'sharp';

// Use the tested interface at rest; no hand-edited or simulated UI.
const shots = ['size-1440', 'mobile-compare'];
let x = 0;
const panels = [];
for (const id of shots) {
  const { data, info } = await sharp('.work/ui/' + id + '.png')
    .resize({ height: 900 })
    .png()
    .toBuffer({ resolveWithObject: true });
  panels.push({ input: data, left: x, top: 0 });
  x += info.width + 10;
}
await sharp({ create: { width: x - 10, height: 900, channels: 3, background: '#c6d8be' } })
  .composite(panels)
  .webp({ quality: 94, effort: 5 })
  .toFile('images/viewer.webp');
