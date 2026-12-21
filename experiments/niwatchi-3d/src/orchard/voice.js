import { clamp } from '../life/behavior.js';

// Only after a gesture. A single atlas keeps counts, questions and responses
// available without OS voices, microphones or any third-party requests.
export function voice(asset, onError) {
  let ctx,
    track,
    loading,
    queue = [],
    version = 0,
    enabled = false,
    tones;
  const index = asset('art/orchard-voice.json');
  async function load() {
    const read = async (file) => {
      const data = await fetch(file);
      if (!data.ok) throw Error('sound ' + data.status);
      return data;
    };
    const [times, buf] = await Promise.all([
      read(index).then((r) => r.json()),
      read(asset('art/orchard-voice.mp3'))
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b)),
    ]);
    // Starting a source can detach previous getChannelData() views in Firefox.
    // Keep only a 45 ms scratch buffer. Full PCM is owned by the AudioBuffer.
    return { times, buf, segment: new Float32Array(Math.round(buf.sampleRate * 0.045)) };
  }
  function fade(node) {
    if (node && ctx) node.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
  }
  function stop(line) {
    const now = ctx.currentTime;
    if (line.end <= now) return;
    if (line.at > now) {
      // Cancel a superseded count before the browser can play its first syllable.
      line.node.stop(now);
    } else {
      fade(line.gain);
      line.node.stop(now + 0.065);
    }
  }
  function silence() {
    ++version;
    queue.forEach(stop);
    queue = [];
    fade(tones);
    tones = null;
  }
  function playing() {
    const now = ctx.currentTime;
    return queue.find((line) => line.at <= now && now < line.end);
  }
  function schedule(text, delay) {
    const range = track.times[text];
    if (!range) throw Error('No voice cue: ' + text);
    const [start, duration] = range;
    const now = ctx.currentTime;
    const count = /^\d+こ$/.test(text);
    const current = playing();
    // Keep one audible line and at most one future line. Three taps while
    // “one” is playing should give “one ... four”, never three half-words.
    for (const line of queue) if (line !== current) stop(line);
    queue = current ? [current] : [];
    if (current?.text === text) return;
    let at = now + 0.016 + Math.max(delay, count ? 0.09 : 0);
    if (current) {
      if (count || current.count || current.end - now <= 0.38) {
        at = Math.max(at, current.end + 0.064);
      } else {
        // A new question or a result can replace a long, obsolete instruction.
        stop(current);
        queue = [];
        at = Math.max(at, now + 0.08);
      }
    }
    const node = ctx.createBufferSource(),
      gain = ctx.createGain();
    gain.gain.value = 0.89;
    node.buffer = track.buf;
    node.connect(gain).connect(ctx.destination);
    node.start(at, start, duration);
    queue.push({ node, gain, text, count, at, end: at + duration, start });
  }
  async function speak(text, delay = 0) {
    if (!enabled) return;
    const id = ++version;
    try {
      if (!track) {
        // A failed fetch must be retryable even if it settles after mute.
        loading ??= load().finally(() => {
          loading = undefined;
        });
        track = await loading;
      }
      if (id === version && enabled) schedule(text, delay);
    } catch (e) {
      if (id === version) {
        enabled = false;
        silence();
        onError(e);
      }
    }
  }
  function envelope() {
    if (!enabled) return null;
    const line = playing();
    if (!line) return null;
    const { buf, segment } = track;
    buf.copyFromChannel(segment, 0, mouthOffset(buf.sampleRate, line.start + (ctx.currentTime - line.at)));
    return opening(segment, 0, segment.length);
  }
  function ding(n, kind = 'move') {
    if (!enabled || !ctx) return;
    fade(tones);
    const notes =
      kind === 'win'
        ? [72, 76, 79, 84]
        : kind === 'undo'
          ? [69, 65]
          : [60 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][clamp(n, 0, 10)]];
    tones = ctx.createGain();
    tones.connect(ctx.destination);
    for (const [i, note] of notes.entries()) {
      const t = ctx.currentTime + 0.012 + 0.087 * i;
      for (const harmonic of [1, 2.01]) {
        const wave = ctx.createOscillator(),
          amp = ctx.createGain();
        wave.frequency.value = 440 * harmonic * 2 ** ((note - 69) / 12);
        amp.gain.setValueAtTime(0, t);
        amp.gain.linearRampToValueAtTime(harmonic === 1 ? 0.032 : 0.0045, t + 0.012);
        amp.gain.exponentialRampToValueAtTime(0.00001, t + 0.43);
        wave.connect(amp).connect(tones);
        wave.start(t);
        wave.stop(t + 0.44);
      }
    }
  }
  async function toggle(on) {
    silence();
    enabled = on;
    if (!on) {
      try {
        await ctx?.suspend();
      } catch {}
      return false;
    }
    try {
      ctx ??= new AudioContext();
      // Browsers can leave resume() pending when an output device is absent.
      let timer;
      try {
        await Promise.race([
          ctx.resume(),
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(Error('Audio output unavailable')), 7000);
          }),
        ]);
      } finally {
        clearTimeout(timer);
      }
      return enabled;
    } catch (e) {
      enabled = false;
      onError(e);
      return false;
    }
  }
  return {
    toggle,
    silence,
    ding,
    speak,
    envelope,
    duration: (text) => (enabled ? (track?.times[text]?.[1] ?? 1.15) : 0),
    get busy() {
      return enabled && queue.some((line) => line.end > ctx.currentTime);
    },
    get enabled() {
      return enabled;
    },
  };
}

export function loudness(pixels, hz, seconds) {
  // A slight anticipatory opening, with a 45 ms RMS window over the
  // decoded speech only. Bells never cause mouth movement.
  const offset = mouthOffset(hz, seconds);
  const n = Math.min(Math.round(0.045 * hz), pixels.length - offset);
  return opening(pixels, offset, n);
}
function mouthOffset(hz, seconds) {
  return Math.max(0, Math.round((seconds + 0.006) * hz));
}
function opening(pixels, offset, n) {
  let energy = 0;
  for (let i = 0; i < n; i++) energy += pixels[offset + i] ** 2;
  return clamp(Math.sqrt(energy / Math.max(1, n)) * 6);
}
