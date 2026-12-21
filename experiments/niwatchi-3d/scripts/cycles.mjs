// Independent CPU rendering for visual checks of the exported materials.
import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('.work', { recursive: true });
const panels = [];
for (const [yaw, size, samples] of [
  [12, 1440, 192],
  [45, 1080, 128],
  [205, 1080, 128],
]) {
  const run = spawnSync(
    process.env.BLENDER || 'blender',
    [
      '--background',
      '--factory-startup',
      '--python-exit-code',
      '1',
      '--python',
      'qa/cycles.py',
      '--',
      'C',
      String(yaw),
      String(size),
      String(samples),
    ],
    { stdio: 'inherit' }
  );
  if (run.error) throw run.error;
  if (run.status !== 0) throw Error('Cycles rendering failed');
  const shot = sharp('.work/cycles-C-' + yaw + '.png');
  panels.push({ input: await shot.resize(900, 900).png().toBuffer(), left: 908 * panels.length, top: 0 });
}
await sharp({ create: { width: 2716, height: 900, channels: 3, background: '#fffaf0' } })
  .composite(panels)
  .webp({ quality: 93, effort: 5 })
  .toFile('images/cycles-C.webp');
