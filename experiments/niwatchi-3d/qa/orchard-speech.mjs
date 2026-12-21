// Exercise the real player with the browser's audio graph and a controllable
// clock. Compare rendered samples, not just calls to AudioBufferSource.start.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { lines, voiceKey } from '../src/orchard/phrases.js';
import { Order, courses, task } from '../src/orchard/orders.js';

const book = JSON.parse(await readFile('scripts/orchard-lines.json'));
const timing = JSON.parse(await readFile('art/orchard-voice.json'));
assert.deepEqual(Object.keys(book).sort(), lines().sort());
for (const course of courses)
  for (const set of course.sets)
    for (const [round, spec] of set.entries()) {
      const rule = task(spec);
      for (const line of [rule.title, rule.question, rule.hint, new Order(rule).result].filter(Boolean)) {
        const key = voiceKey(line, round);
        assert(book[key]?.[1], line);
        if (line === rule.question) assert.equal(book[key][0], 'question');
      }
    }

export async function checkSpeech(page) {
  const stats = await page.evaluate(async () => {
    const { voice } = await import('/src/orchard/voice.js');
    const rate = 24000;
    const render = new OfflineAudioContext(1, rate * 7, rate);
    let time = 0,
      pcm,
      starts = [];
    window.AudioContext = class {
      destination = render.destination;
      get currentTime() {
        return time;
      }
      resume() {}
      suspend() {}
      createGain() {
        return render.createGain();
      }
      createBufferSource() {
        const source = render.createBufferSource();
        const start = source.start.bind(source);
        source.start = (at, offset, duration) => {
          starts.push({ at, offset, duration });
          start(at, offset, duration);
        };
        return source;
      }
      async decodeAudioData(data) {
        const decoded = await render.decodeAudioData(data);
        pcm = decoded.getChannelData(0).slice();
        return decoded;
      }
    };
    const events = [];
    const actor = voice(
      (key) => key,
      (err) => events.push(err.message)
    );
    await actor.toggle(true);
    const play = (at, line) => {
      time = at;
      return actor.speak(line);
    };
    await play(0, '1こ');
    await play(0.2, '2こ');
    await play(0.35, '3こ');
    // Repeating the pending value, or tapping the same apple, cannot add an echo.
    await play(0.38, '3こ');
    const finalCount = starts.at(-1);
    const first = starts[0];
    const lipsMove = (cue) => {
      for (let t = 0; t < cue.duration; t += 0.01) {
        time = cue.at + t;
        if (actor.envelope() > 0.2) return true;
      }
      return false;
    };
    const lipActive = lipsMove(first) && lipsMove(finalCount);
    time = (first.at + first.duration + finalCount.at) / 2;
    const lipRest = actor.envelope() === null;
    await play(2, 'かごに 3こ いれてね');
    await play(2.24, '1こ');
    await play(2.45, '2こ');
    const afterRequest = starts.at(-1);
    await play(5.55, '1こ');
    await play(5.72, '2こ');
    time = 5.91;
    await actor.toggle(false);
    await play(6.1, '3こ');
    const muted = !actor.busy && actor.envelope() === null;
    const out = (await render.startRendering()).getChannelData(0);
    // The full segments must match the original decoded samples times speech
    // gain. Account for fractional offsets in the browser's buffer resampling.
    function measure(cue) {
      const { at, offset, duration } = cue;
      let best = 0;
      for (let delta = -2; delta <= 2; delta++) {
        let dot = 0,
          norm = 0,
          other = 0;
        for (let j = 0; j < Math.floor(duration * rate); j++) {
          const x = pcm[Math.round(offset * rate) + j],
            y = out[Math.round(at * rate) + j + delta];
          dot += x * y;
          norm += x * x;
          other += y * y;
        }
        best = Math.max(best, dot / Math.sqrt(norm * other));
      }
      return +best.toFixed(4);
    }
    const peak = (from, to) =>
      out
        .subarray(Math.ceil(rate * from), Math.floor(rate * to))
        .reduce((p, x) => Math.max(p, Math.abs(x)), 0);
    const request = starts.find((s) => s.at > 2);
    return {
      events,
      first: measure(starts[0]),
      latest: measure(finalCount),
      request: measure(request),
      afterRequest: measure(afterRequest),
      between: peak(starts[0].at + starts[0].duration + 0.005, finalCount.at - 0.005),
      gap: +(finalCount.at - starts[0].at - starts[0].duration).toFixed(3),
      offsets: [first, finalCount, request, afterRequest].map((s) => s.offset),
      lipActive,
      lipRest,
      muted,
      afterMute: peak(6.05, 7),
    };
  });
  assert.deepEqual(stats.events, []);
  assert.deepEqual(
    stats.offsets,
    ['1こ', '3こ', 'かごに 3こ いれてね', '2こ'].map((key) => timing[key][0])
  );
  for (const k of ['first', 'latest', 'request', 'afterRequest'])
    assert(stats[k] > 0.96, JSON.stringify(stats));
  assert(stats.gap >= 0.06 && stats.gap < 0.15);
  assert.equal(stats.between, 0);
  assert(stats.lipActive && stats.lipRest && stats.muted);
  assert.equal(stats.afterMute, 0);
  console.log('Rapid taps, request, mouth and mute', stats);
}
