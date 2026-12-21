import sharp from 'sharp';
// Actual tested screens at rest, resized proportionally.
async function sheet(name, shots, height) {
  let x = 0;
  const panels = [];
  for (const id of shots) {
    const { data, info } = await sharp('.work/ui/' + id + '.png')
      .resize({ height })
      .png()
      .toBuffer({ resolveWithObject: true });
    panels.push({ input: data, left: x, top: 0 });
    x += info.width + 10;
  }
  await sharp({ create: { width: x - 10, height, channels: 3, background: '#c6d8be' } })
    .composite(panels)
    .webp({ quality: 94, effort: 5 })
    .toFile('images/' + name + '.webp');
}
await sheet('viewer', ['size-1440', 'mobile-compare'], 900);
await sheet('play', ['play-start', 'play-count', 'play-win'], 1012);
