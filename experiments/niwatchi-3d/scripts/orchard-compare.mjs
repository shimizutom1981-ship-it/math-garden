// Compare the same four moments in two recordings. The camera and touch
// timeline are identical. Isolate the speech stems to leave bells out.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { Board } from './board.mjs';

const original = 'a0063738fba576e775ea79b15ccea64e3e853c6d';
const dir = '.work/orchard/compare';
await mkdir(dir, { recursive: true });
const run = (command, args) => execFileSync(command, args, { maxBuffer: 32 * 1024 * 1024 });
const ff = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args.map(String)]);
const baseline = async (path) =>
  process.argv[2]
    ? readFile(resolve(process.argv[2], path))
    : run('git', ['show', original + ':experiments/niwatchi-3d/' + path]);

await writeFile(dir + '/before.mp4', await baseline('images/orchard.mp4'));
await writeFile(dir + '/before.mp3', await baseline('art/orchard-voice.mp3'));
const index = [
  JSON.parse(await baseline('art/orchard-voice.json')),
  JSON.parse(await readFile('art/orchard-voice.json')),
];
const voices = [dir + '/before.mp3', 'art/orchard-voice.mp3'].map((path) => {
  const raw = ff('-i', path, '-ar', 24000, '-ac', 1, '-f', 'f32le', '-');
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
});
const scenes = [
  // Caption pairs follow the spoken line, not necessarily the shorter UI.
  [
    15,
    83,
    21,
    'おねがい',
    'かごに 3こ いれてね',
    ['かごに３個、入れてね。'],
    ['りんごを３個、', 'かごに入れてね。'],
  ],
  [129, 198, 135, 'ヒント', 'あと 2こ いれよう', ['あと、２個、入れよう。'], ['あと２個、入れてみよう。']],
  [
    605,
    669,
    611,
    'といかけ',
    'かごと はこで なんこ？',
    ['かごと箱で、何個？'],
    ['かごと箱、', '合わせて何個かな？'],
  ],
  [735, 800, 736, 'せいかい', '10と 5で 15こ！', ['10と５で15個！'], ['10と５で、15個だね！']],
];
// Measure interior pauses only. Leading/trailing padding and the 105 ms
// separator between clips are not part of the spoken sentence.
function pauses(pcm) {
  const silent = [];
  for (let a = 0; a + 240 <= pcm.length; a += 240) {
    const energy = pcm.subarray(a, a + 240).reduce((sum, x) => sum + x * x, 0);
    silent.push(Math.sqrt(energy / 240) < 0.005);
  }
  const gaps = [];
  let n = 0;
  for (const low of silent.slice(silent.indexOf(false))) {
    if (low) n++;
    else {
      if (n >= 15) gaps.push(n * 10);
      n = 0;
    }
  }
  return gaps;
}
const clipNames = [],
  audio = [];
for (const [i, [from, to, trigger, title, key, oldLine, newLine]] of scenes.entries()) {
  for (const version of [0, 1]) {
    const n = 2 * i + version;
    const b = new Board(780, 1180, 'にわっちの声くらべ', title + '　' + (i + 1) + ' / 4');
    const stroke = version ? '#217658' : '#97642b';
    for (const [j, name] of ['これまでの声', '新しい声'].entries()) {
      const left = 42 + j * 357,
        active = version === j;
      b.rect(left, 124, 339, 68, 34, active ? stroke : '#f0ecdd');
      b.text(name, left + 169, 170, 31, active ? '#fffdf4' : '#787768');
    }
    b.rect(29, 213, 722, 535, 36, '#e7e4cc');
    const caption = version ? newLine : oldLine;
    const voice = version ? 'VOICEVOX Nemo' : 'HTS Voice Mei';
    b.text(voice, 390, 810, 25, stroke);
    for (const [j, line] of caption.entries())
      b.text(line, 390, caption.length === 1 ? 910 : 870 + 66 * j, 49);
    for (let j = 0; j < 8; j++) b.rect(81 + j * 78, 988, 69, 9, 4, j === n ? stroke : '#dedfcc');
    b.text(
      '旧音声　HTS Voice Mei © 2009–2013 Nagoya Institute of Technology',
      390,
      1048,
      19,
      '#56685d',
      'middle',
      500
    );
    b.text('MMDAgent Project Team  ·  CC BY 3.0  ·  抜粋・音量調整', 390, 1082, 19, '#56685d', 'middle', 500);
    b.text('新音声　VOICEVOX Nemo', 390, 1128, 22, '#375d50');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1180">' + b.markup + '</svg>';
    const mask = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1180"><rect x="34" y="218" width="712" height="526" rx="32" /></svg>'
    );
    const panel = dir + '/panel' + n + '.png';
    await sharp(Buffer.from(svg))
      .ensureAlpha()
      .composite([{ input: mask, blend: 'dest-out' }])
      .png()
      .toFile(panel);
    const [start, duration] = index[version][key];
    const segment = voices[version].slice(Math.round(start * 24000), Math.round((start + duration) * 24000));
    console.log(key, voice, duration, 's, interior pauses (≥150 ms):', pauses(segment));
    const rms = Math.sqrt(segment.reduce((acc, x) => acc + x * x, 0) / segment.length);
    const block = new Float32Array((to - from) * 1000);
    const at = (trigger - from) * 1000 + Math.round(24000 * (0.016 + (i === 3 ? 0.41 : 0)));
    assert(at + segment.length < block.length);
    block.set(
      segment.map((v) => v * (0.102 / rms)),
      at
    );
    audio.push(Buffer.from(block.buffer));
    const name = 'take' + n + '.mp4';
    ff(
      '-ss',
      from / 24,
      '-i',
      version ? 'images/orchard.mp4' : dir + '/before.mp4',
      '-i',
      panel,
      '-filter_complex',
      '[0:v]crop=780:576:0:278,scale=716:528:flags=lanczos,pad=780:1180:32:216[shot];[shot][1:v]overlay',
      '-an',
      '-frames:v',
      to - from,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      17,
      '-preset',
      'fast',
      '-threads',
      3,
      dir + '/' + name
    );
    clipNames.push("file '" + name + "'");
  }
}
await writeFile(dir + '/list.txt', clipNames.join('\n') + '\n');
await writeFile(dir + '/matched.f32', Buffer.concat(audio));
ff(
  '-f',
  'concat',
  '-i',
  dir + '/list.txt',
  '-f',
  'f32le',
  '-ar',
  24000,
  '-ac',
  1,
  '-i',
  dir + '/matched.f32',
  '-c:v',
  'copy',
  '-c:a',
  'aac',
  '-b:a',
  '96k',
  '-metadata',
  'title=にわっちの声くらべ',
  '-metadata',
  'comment=VOICEVOX Nemo https://voicevox.hiroshiba.jp/nemo/term/ | HTS Voice Mei, MMDAgent Project Team, © 2009–2013 Nagoya Institute of Technology, Dept. of Computer Science. Edited excerpts, CC BY 3.0 https://creativecommons.org/licenses/by/3.0/',
  '-movflags',
  '+faststart',
  'images/orchard-voices.mp4'
);
