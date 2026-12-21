import { clamp } from '../life/behavior.js';

// Only after a gesture. A single atlas keeps counts, questions and responses
// available without OS voices, microphones or any third-party requests.
export function voice(asset, onError) {
  let ctx,
    track,
    loading,
    current,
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
    return { times, buf, pixels: buf.getChannelData(0) };
  }
  function fade(node) {
    if (node && ctx) node.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
  }
  function silence() {
    ++version;
    fade(current?.gain);
    fade(tones);
    current = null;
    tones = null;
  }
  function speak(text, delay = 0) {
    if (!enabled) return;
    const id = ++version;
    fade(current?.gain);
    current = null;
    (async () => {
      try {
        const ready = track ?? (loading ??= load());
        track = await ready;
        if (id !== version || !enabled) return;
        const range = track.times[text];
        if (!range) throw Error('No voice cue: ' + text);
        const [start, duration] = range;
        const at = ctx.currentTime + delay + 0.016;
        const node = ctx.createBufferSource(),
          gain = ctx.createGain();
        gain.gain.value = 0.89;
        node.buffer = track.buf;
        node.connect(gain).connect(ctx.destination);
        node.start(at, start, duration);
        current = { gain, text, at, start, duration };
      } catch (e) {
        if (id === version) {
          loading = undefined;
          enabled = false;
          onError(e);
        }
      }
    })();
  }
  function envelope() {
    if (!enabled || !current) return null;
    const seconds = ctx.currentTime - current.at;
    if (seconds < 0 || seconds >= current.duration) return null;
    const hz = track.buf.sampleRate;
    return loudness(track.pixels, hz, current.start + seconds);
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
        amp.gain.linearRampToValueAtTime(harmonic === 1 ? 0.042 : 0.006, t + 0.012);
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
    get enabled() {
      return enabled;
    },
  };
}

export function loudness(pixels, hz, seconds) {
  // A slight anticipatory opening, with a 45 ms RMS window over the
  // decoded speech only. Bells never cause mouth movement.
  const offset = Math.max(0, Math.round((seconds + 0.006) * hz));
  const n = Math.min(Math.round(0.045 * hz), pixels.length - offset);
  let energy = 0;
  for (let i = 0; i < n; i++) energy += pixels[offset + i] ** 2;
  return clamp(Math.sqrt(energy / Math.max(1, n)) * 6);
}
