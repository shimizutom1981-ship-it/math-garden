import { art } from './art.js';

const lines = {
  hello: ['いっしょに あそぼ！', 'heart'],
  pet: ['なでなで うれしいな', 'heart'],
  ear: ['ぴくっ！ きこえたよ', 'note'],
  tail: ['しっぽ ふわふわ！', 'heart'],
  paw: ['タッチ！', 'star'],
  tickle: ['あはは！ くすぐったい', 'heart'],
  sprout: ['ふたば ゆらゆら', 'note'],
  look: ['なにか いるかな？'],
  wash: ['ほっぺ きれいに しよ'],
  sit: ['ちょっと ひとやすみ'],
  yawn: ['ふわあ〜…'],
  sleep: ['すう… すう…', 'moon'],
  wake: ['おはよう！', 'sun'],
  come: ['はーい！', 'note'],
  back: ['ここで まってるね'],
  chase: ['ちょうちょに タッチ！'],
  catch: ['つかまえた！', 'star'],
  count: ['いっしょに かぞえよう'],
  try: ['ゆっくりで いいよ'],
  jump: ['やったね！', 'star'],
  bravo: ['３もん れんぞく！', 'star'],
};
const hints = [
  ['あたまを なでてみて', 'heart'],
  ['みみに さわってみて'],
  ['しっぽは ふわふわだよ'],
  ['おててに タッチ！'],
  ['おなかは くすぐったいよ'],
  ['ふたばに さわってみて'],
];
export function words(b, serial) {
  if (b.name === 'catch' && !b.caught) return ['おててに とまって！'];
  if (b.quiz) {
    if (b.name === 'hello') return ['いっしょに かぞえよう'];
    if (b.name === 'idle') return b.attempts ? ['ひとつずつ やってみよう'] : ['いくつ あるかな？'];
    if (b.name === 'try' && b.attempts > 1) return ['さわると すうじが つくよ'];
    if (b.name === 'jump' && b.streak === 2) return ['２もん れんぞく！', 'star'];
  }
  if (b.name === 'idle') return b.near ? ['そばに きたよ！', 'heart'] : hints[serial % hints.length];
  if (b.name === 'pet' && b.joy > 0.7) return ['だいすき！', 'heart'];
  if (b.name === 'come' && b.auto) return ['あそびに きたよ', 'heart'];
  return lines[b.name];
}

// Every sound is synthesized locally. The audio context is created by the
// sound button only. A new gesture cuts off old resonances with a short fade.
const scores = {
  sound: [72, 76, 79],
  pet: [76, 79, 83],
  paw: [84, 88],
  ear: [91, 88],
  tail: [79, 76, 81],
  tickle: [76, 84, 79, 88],
  sprout: [88, 91, 96],
  come: [79, 84, 88],
  back: [83, 79],
  chase: [84, 86, 88, 91],
  catch: [86, 91, 95, 98],
  sleep: [79, 76, 72],
  wake: [72, 79, 84],
  hello: [76, 79],
  count: [81, 84],
  try: [72, 74],
  jump: [79, 84, 88],
  bravo: [72, 76, 79, 84, 88, 91],
};
export function chimes() {
  let ctx, channel;
  const stop = () => {
    if (!channel) return;
    channel.gain.setTargetAtTime(0, ctx.currentTime, 0.021);
    channel = undefined;
  };
  return {
    async toggle(on) {
      if (!on) {
        stop();
        await ctx?.suspend();
        return false;
      }
      try {
        ctx ??= new AudioContext();
        await ctx.resume();
        return ctx.state === 'running';
      } catch {
        return false;
      }
    },
    stop,
    play(name) {
      const notes = scores[name];
      if (!notes || ctx?.state !== 'running') return;
      stop();
      channel = ctx.createGain();
      channel.connect(ctx.destination);
      const now = ctx.currentTime + 0.012;
      notes.forEach((note, i) => {
        const t = now + i * (name === 'sleep' ? 0.29 : name === 'ear' ? 0.076 : 0.118);
        const hz = 440 * 2 ** ((note - 69) / 12);
        for (let k = 0; k < 2; k++) {
          const voice = ctx.createOscillator(),
            volume = ctx.createGain();
          voice.frequency.setValueAtTime(hz * (k ? 2.01 : 1), t);
          const strength = k ? 0.009 : 0.057;
          const length = (k ? 0.21 : 0.49) * (name === 'sleep' ? 1.9 : 1);
          volume.gain.setValueAtTime(0, t);
          volume.gain.linearRampToValueAtTime(strength, t + 0.014);
          volume.gain.exponentialRampToValueAtTime(0.00001, t + length);
          voice.connect(volume).connect(channel);
          voice.start(t);
          voice.stop(t + length + 0.01);
        }
      });
    },
  };
}

export function effects(el) {
  const motes = [];
  let last = 0;
  const clear = () => {
    el.replaceChildren();
    motes.length = 0;
  };
  function spark(type, x, y, dx, dy, delay = 0) {
    if (motes.length >= 14) return;
    const icon = document.createElement('i');
    if (type === 'z') {
      icon.textContent = 'Z';
      icon.className = 'snore';
    } else icon.innerHTML = art(type);
    icon.style.left = 100 * x + '%';
    icon.style.top = 100 * y + '%';
    const size = type === 'star' ? 8 : 7;
    icon.style.width = size + '%';
    el.append(icon);
    motes.push({ icon, dx, dy, t: -delay, long: type === 'z' ? 2.6 : 1.25 });
  }
  return {
    clear,
    burst(action, side) {
      clear();
      last = 0;
      const shape = {
        pet: 'heart',
        tickle: 'heart',
        paw: 'star',
        tail: 'note',
        ear: 'note',
        sprout: 'star',
        catch: 'star',
        come: 'heart',
        hello: 'note',
        wake: 'star',
        jump: 'star',
        bravo: 'star',
      }[action];
      if (!shape) return;
      const n = action === 'bravo' ? 9 : action === 'ear' ? 2 : action === 'paw' ? 3 : 4;
      for (let i = 0; i < n; i++) {
        const right = action === 'ear' || action === 'paw' ? side === 1 : i % 2;
        const x = right ? 0.71 : 0.163;
        spark(
          shape,
          x,
          0.4 + (i % 3) * 0.075,
          (right ? 1 : -1) * (0.048 + 0.038 * (i % 3)),
          -0.195 - (i % 2) * 0.08,
          0.13 * i + 0.12
        );
      }
    },
    update(b, dt) {
      if (b.sleeping && b.t - last > 1.13) {
        last = b.t;
        spark('z', 0.55, 0.46, 0.115, -0.23);
      }
      if (!motes.length) return;
      const width = el.clientWidth;
      for (let i = motes.length - 1; i >= 0; i--) {
        const p = motes[i];
        p.t += dt;
        const k = Math.max(0, p.t / p.long);
        if (k >= 1) {
          p.icon.remove();
          motes.splice(i, 1);
          continue;
        }
        p.icon.style.opacity = Math.min(1, 10 * k, 4 * (1 - k));
        const dx = width * (p.dx * k + 0.021 * Math.sin(k * 7));
        const dy = width * (p.dy * k);
        p.icon.style.transform =
          'translate(-50%,-50%) translate(' +
          dx +
          'px,' +
          dy +
          'px) rotate(' +
          15 * Math.sin(k * 7) +
          'deg) scale(' +
          (0.44 + 0.72 * Math.sin(k * 2.45)) +
          ')';
      }
    },
  };
}
