// A deterministic, silent motion reel. Each frame comes from the GLB mixer.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { session } from './browser.mjs';
import { mkdir } from 'node:fs/promises';

const fps = 30;
const sequence = [
  ['Idle', 'ひとやすみ', 2.4],
  ['Blink', 'まばたき', 1.1],
  ['Wave', '手をふる', 2.6],
  ['Jump', 'やったね！', 1.6],
  ['Tilt', '首をかしげる', 2.6],
  ['Think', '考える', 3.6],
  ['Walk', '歩く', 2.4],
  ['Turn', 'ぐるっと一周', 6.5],
  ['Sad', 'しょんぼり', 3.2],
  ['Look', '見つめる', 2.9],
  ['Jump', 'やったね！', 1.6],
];
await mkdir('images', { recursive: true });
await session(async (page) => {
  await page.evaluate(async () => {
    window.shot = await (await import('/qa/capture.js')).capture('C');
    const garden = new Image();
    garden.src = '/art/meadow.svg';
    await garden.decode();
    const font = new FontFace(
      'Maru',
      'url(/node_modules/@fontsource/zen-maru-gothic/files/zen-maru-gothic-japanese-900-normal.woff2)'
    );
    document.fonts.add(await font.load());
    const w = 1280,
      h = 864;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d', { alpha: false });
    const label = (txt, x, y, bg, fg, width = 214) => {
      c.fillStyle = bg;
      c.beginPath();
      c.roundRect(x - width / 2, y - 30, width, 60, 30);
      c.fill();
      c.font = '29px Maru,sans-serif';
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(txt, x, y - 2);
    };
    window.movieFrame = (name, text, time, portion, number) => {
      const turn = name === 'Turn';
      const yaw = 12 + (turn ? 360 * (0.5 - 0.5 * Math.cos(Math.PI * portion)) : 0);
      const flying = name === 'Jump' ? Math.sin(Math.PI * portion) ** 2 : 0;
      const wave = name === 'Wave' ? Math.min(1, Math.sin(Math.PI * portion) ** 2 * 2.2) : 0;
      const pic = shot.draw({
        size: 920,
        yaw,
        pitch: 6 + (turn ? 13 * Math.sin(Math.PI * portion) ** 2 : 0),
        cx: (58 - 34 * wave - 20 * flying) * Math.cos((yaw * Math.PI) / 180),
        cy: 282 + 58 * flying,
        span: 769 + 103 * flying,
        clip: turn ? undefined : name,
        time,
        asCanvas: true,
      });
      c.drawImage(garden, 0, 0, w, h);
      c.drawImage(pic, 208, 0, 864, 864);
      label('にわっち　Lv.5', 157, 66, '#fffdf2f2', '#225b44', 234);
      label(text, w - 155, h - 64, '#205b48f7', '#ffffff', 239);
      c.fillStyle = '#ffffffb0';
      for (let i = 0; i < 11; i++) {
        c.beginPath();
        c.arc(64 + i * 19, h - 44, i === number ? 6 : 3.5, 0, Math.PI * 2);
        c.fillStyle = i === number ? '#215745' : '#fffff3cf';
        c.fill();
      }
      return canvas.toDataURL('image/jpeg', 0.964).split(',')[1];
    };
  });
  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      '-vcodec',
      'libx264',
      '-threads',
      '2',
      '-preset',
      'fast',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      'images/niwatchi.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );
  const ended = once(ff, 'exit');
  try {
    for (const [index, [name, text, length]] of sequence.entries()) {
      const n = Math.round(length * fps);
      for (let i = 0; i < n; i++) {
        const jpeg = await page.evaluate((args) => movieFrame(...args), [name, text, i / fps, i / n, index]);
        if (!ff.stdin.write(Buffer.from(jpeg, 'base64'))) await once(ff.stdin, 'drain');
      }
      console.log(name, n, 'frames');
    }
  } finally {
    ff.stdin.end();
  }
  const [exit] = await ended;
  if (exit !== 0) throw Error('ffmpeg exited ' + exit);
});
