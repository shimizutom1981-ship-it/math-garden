// Capture the actual deformed GLB. The small atlas is the WebGL fallback.
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { session } from './browser.mjs';
await mkdir('.work/life', { recursive: true });
await session(async (page) => {
  const photos = await page.evaluate(async () => {
    window.studio = await (await import('/qa/life-poses.js')).studio();
    return window.studio.photos;
  });
  const report = await page.evaluate(() => window.studio.inspect());
  let frames = 0;
  for (const [name, r] of Object.entries(report.cases)) {
    assert(r.lowestVertexMm >= -0.1, name + ' below ground');
    assert(Math.min(...r.minMarginsLTRB) > 0.005, name + ' out of frame');
    if (['jump', 'bravo', 'earlyNext'].includes(name)) assert(r.highestLowerFootMm > 200);
    else assert(r.highestLowerFootMm < 0.1, name + ' lost ground contact');
    frames += r.frames;
  }
  console.log(frames, 'sampled poses. Framing and ground contact passed.');
  await writeFile('qa/life-motion.json', JSON.stringify(report, null, 2) + '\n');
  const raw = async (entry) =>
    Buffer.from(await page.evaluate((p) => window.studio.shot(p), entry), 'base64');
  const panels = [];
  const size = 384;
  for (const [i, name] of photos.entries()) {
    const png = await raw([name, name === 'paw' || name === 'ear' ? -1 : 1]);
    const input = await sharp(png).resize(size).png().toBuffer();
    panels.push({ input, left: (i % 4) * size, top: Math.floor(i / 4) * size });
  }
  await sharp({ create: { width: size * 4, height: size * 4, channels: 4, background: '#0000' } })
    .composite(panels)
    .webp({ quality: 90, alphaQuality: 94, effort: 5 })
    .toFile('images/life-stills.webp');
  const cues = [
    ['目で追う・左', 'chase', 1, -1, 0.3],
    ['目で追う・右', 'chase', 1, 1, -0.45],
    ['耳をぴくっ', 'ear', -1],
    ['ハイタッチ', 'paw', 1],
    ['なでなで', 'pet', -1],
    ['しっぽを振る', 'tail'],
    ['ほっぺをふく', 'wash', -1],
    ['おすわり', 'sit'],
    ['あくび', 'yawn'],
    ['すやすや', 'sleep'],
    ['もう一度', 'try'],
    ['正解！', 'jump'],
  ];
  const width = 1456,
    height = 1328;
  const board = [];
  const label = (text, x, y, size, ink, alignment = 'middle') =>
    `<text x="${x}" y="${y}" fill="${ink}" font-family="Noto Sans CJK JP" font-weight="900" text-anchor="${alignment}" font-size="${size}">${text}</text>`;
  let background =
    label('にわっちと いっしょ', 44, 66, 40, '#1b5542', 'start') +
    label('ふれあいと しぐさ    /    C 軽量版', 1409, 59, 23, '#538065', 'end');
  for (const [i, [title, ...row]] of cues.entries()) {
    const x = 32 + (i % 4) * 352,
      y = 96 + Math.floor(i / 4) * 403;
    const color = [
      '#e0f3e0',
      '#e1f4ee',
      '#f9eccb',
      '#f9e3de',
      '#fde3df',
      '#ffefd5',
      '#e6f4da',
      '#e3efeb',
      '#f1e6fc',
      '#495a80',
      '#f7e6d7',
      '#fff1bb',
    ][i];
    background +=
      `<rect x="${x}" y="${y}" width="336" height="388" fill="${color}" rx="31"/>` +
      label(title, x + 168, y + 355, 26, i === 9 ? '#fff8dc' : '#284f41');
    board.push({
      input: await sharp(await raw(row))
        .resize(332)
        .png()
        .toBuffer(),
      left: x + 2,
      top: y,
    });
  }
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fffdf3"/>${background}</svg>`
  );
  await sharp(svg).composite(board).webp({ quality: 94, effort: 5 }).toFile('images/life-poses.webp');
});
