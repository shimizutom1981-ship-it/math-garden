// Record real touch events in the hosted pages. The simulation and the Web Audio
// score share a fixed clock so an overloaded software rasterizer cannot
// change the timing. Only the fingertip ring is added to the page.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { session } from './browser.mjs';

const fps = 24;
const preview = process.argv.includes('--proof');
export async function touchMovie(id, { shots, gain, credit, sequence }) {
  const dir = '.work/' + id + '/' + (preview ? 'proof' : 'frames');
  const path = (frame) => dir + '/' + String(frame).padStart(4, '0') + '.png';
  await mkdir(dir, { recursive: true });

  await session(async (_, url, browser) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: preview ? 1 : 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'no-preference',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      let seed = 20261221;
      window.resetSeed = () => {
        seed = 1238;
      };
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      let pending = [],
        clock = 0,
        ring,
        last = -1;
      const started = new WeakMap();
      window.requestAnimationFrame = (fn) => pending.push(fn);
      const mix = new OfflineAudioContext(1, 48000 * 60, 48000);
      window.AudioContext = class {
        get currentTime() {
          return clock / 1000;
        }
        get destination() {
          return mix.destination;
        }
        createBufferSource() {
          const source = mix.createBufferSource();
          const start = source.start.bind(source);
          source.start = (...args) => {
            window.voiceLoaded = true;
            start(...args);
          };
          return source;
        }
        decodeAudioData(data) {
          return mix.decodeAudioData(data);
        }
        createGain() {
          return mix.createGain();
        }
        createOscillator() {
          return mix.createOscillator();
        }
        async resume() {
          this.state = 'running';
        }
        async suspend() {
          this.state = 'suspended';
        }
      };
      window.audioTrack = async () => {
        const samples = (await mix.startRendering()).getChannelData(0);
        const pcm = Int16Array.from(samples, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767));
        const bytes = new Uint8Array(pcm.buffer);
        let str = '';
        for (let i = 0; i < bytes.length; i += 8192)
          str += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(str);
      };
      performance.now = () => 1000 + clock;
      window.sync = (ms) => {
        clock = ms;
      };
      window.step = (finger) => {
        if (finger) {
          if (!ring) {
            ring = document.createElement('div');
            ring.style.cssText =
              'pointer-events:none;position:fixed;z-index:30;transform:translate(-50%,-50%);border-radius:50%;border:2px solid white;box-shadow:0 0 0 2px #dc831fbb,0 3px 9px #633e1566;background:#ffffd531;';
            document.body.append(ring);
          }
          ring.style.left = finger.x + 'px';
          ring.style.top = finger.y + 'px';
          last = clock;
        }
        if (ring) {
          const p = Math.min(1, (clock - last) / 400);
          ring.style.opacity = 1 - p;
          ring.style.width = ring.style.height = 31 + 32 * p + 'px';
        }
        const batch = pending;
        pending = [];
        for (const callback of batch) callback(1000 + clock);
        for (const a of document.getAnimations()) {
          if (!started.has(a)) {
            started.set(a, clock);
            a.pause();
          }
          a.currentTime = clock - started.get(a);
        }
        return document.body.dataset.cue;
      };
    });
    const stage = id === 'orchard' ? '#shop' : 'body';
    await page.goto(url + '/' + id + '.html');
    await page.waitForFunction(
      (selector) => document.querySelector(selector).dataset.ready === 'yes',
      stage,
      { polling: 40 }
    );
    assert.equal(await page.getAttribute(stage, 'data-view'), '3d');
    await page.evaluate(() => document.fonts.ready);
    const cdp = await page.context().newCDPSession(page);
    let frame = 0;
    const marks = {};
    const save = (key) => {
      marks[key] = frame - 1;
    };
    const dispatch = (type, point) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ ...point, id: 1 }] : [] });
    async function record(seconds, { tap, drag, cue } = {}) {
      const n = Math.round(seconds * fps);
      for (let i = 0; i < n; i++) {
        await page.evaluate((t) => window.sync(t), (frame * 1000) / fps);
        let finger;
        if (drag) {
          finger = drag(i / (n - 1));
          await dispatch(i ? 'touchMove' : 'touchStart', finger);
          if (i === n - 1) await dispatch('touchEnd');
        } else if (!i && tap) {
          finger = typeof tap === 'string' ? await center(tap) : tap;
          await dispatch('touchStart', finger);
          await dispatch('touchEnd');
          if (tap === '#sound' && id === 'orchard')
            await page.waitForFunction(() => window.voiceLoaded, undefined, { polling: 20 });
        }
        const actual = await page.evaluate((f) => window.step(f), finger);
        if (!i && cue) {
          console.log(frame, (frame / fps).toFixed(2), actual);
          assert.equal(actual, cue, 'Frame ' + frame + ' got ' + actual + ' instead of ' + cue);
        }
        if (i === 0 && (tap || drag)) console.log(frame, typeof tap === 'string' ? tap : 'touch');
        if (!preview || frame % 12 === 0 || i === n - 1) {
          const { data } = await cdp.send('Page.captureScreenshot', {
            format: 'png',
            optimizeForSpeed: true,
            clip: { x: 0, y: 0, width: 390, height: 844, scale: preview ? 1 : 2 },
          });
          await writeFile(path(frame), Buffer.from(data, 'base64'));
        }
        frame++;
      }
    }
    async function center(selector) {
      const r = await page.locator(selector).boundingBox();
      assert(r && r.width, selector + ' unavailable');
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    await sequence({ page, record, center, save });
    assert.deepEqual(errors, []);
    console.log(frame, 'frames,', frame / fps, 'seconds', marks);
    await writeFile(dir + '/marks.json', JSON.stringify(marks));
    if (preview) return;
    const audio = Buffer.from(await page.evaluate(() => window.audioTrack()), 'base64');
    assert(audio.some((a) => a !== 0) && frame < fps * 60);
    await writeFile(dir + '/sound.pcm', audio.subarray(0, Math.round((96000 * frame) / fps)));
    const result = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-framerate',
        String(fps),
        '-i',
        dir + '/%04d.png',
        '-f',
        's16le',
        '-ar',
        '48000',
        '-ac',
        '1',
        '-i',
        dir + '/sound.pcm',
        '-frames:v',
        String(frame),
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '17',
        '-preset',
        'fast',
        '-threads',
        '3',
        '-af',
        'volume=' + gain,
        ...(credit ? ['-metadata', 'comment=' + credit] : []),
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        'images/' + id + '.mp4',
      ],
      { stdio: 'inherit' }
    );
    assert.equal(result.status, 0);
    const panels = [];
    for (const [i, key] of shots.entries()) {
      const input = await sharp(path(marks[key])).resize(486).png().toBuffer();
      panels.push({ input, left: i * 500, top: 0 });
    }
    await sharp({ create: { width: 1486, height: 1052, channels: 3, background: '#fffced' } })
      .composite(panels)
      .webp({ quality: 94, effort: 5 })
      .toFile('images/' + id + '.webp');
  });
}
