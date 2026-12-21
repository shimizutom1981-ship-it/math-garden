// Seconds in foreground time. No wall clock, account, camera or storage.
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export function smooth(x) {
  const a = clamp(x);
  return a * a * (3 - 2 * a);
}
export const follow = (a, b, rate, dt) => a + (b - a) * -Math.expm1(-rate * dt);

// Freeze at an expressive instant for reduced motion and stills.
export const cues = {
  idle: [Infinity, 0],
  hello: [2.55, 1],
  pet: [2.35, 0.93],
  ear: [1.6, 0.24],
  tail: [2.25, 0.66],
  paw: [1.9, 0.77],
  tickle: [2.2, 0.85],
  sprout: [1.9, 0.68],
  look: [2.7, 1.05],
  wash: [3.6, 1.36],
  sit: [6.4, 2.2],
  yawn: [4.98, 1.75],
  sleep: [Infinity, 2.4],
  wake: [2.45, 1.1],
  come: [3.5, 2.1],
  back: [2, 0.4],
  chase: [Infinity, 1],
  catch: [2.3, 0.82],
  count: [1.4, 0.62],
  try: [2.5, 1.13],
  jump: [1.6, 0.6],
  bravo: [2.9, 1.94],
};
const routine = [
  [7, 'look'],
  [15, 'wash'],
  [25, 'come'],
  [33, 'back'],
  [40, 'sit'],
  [46, 'yawn'],
  [51, 'sleep'],
];
const lessonCues = new Set(['hello', 'count', 'try', 'jump', 'bravo', 'idle']);

export class Behavior {
  constructor({ reduced = false, notify = () => {}, random = Math.random } = {}) {
    this.notify = notify;
    this.random = random;
    this.reduced = reduced;
    this.now = this.t = this.rest = 0;
    this.name = 'idle';
    this.side = 1;
    this.near = false;
    this.quiz = false;
    this.butterfly = false;
    this.auto = false;
    this.sequence = 0;
    this.gaze = { x: 0, y: 0, ttl: 0 };
    this.blinkAt = 2.9;
    this.blink = 0;
    this.travel = 0;
    this.seat = 0;
    this.jumpAt = -Infinity;
    this.attempts = 0;
    this.streak = 0;
    this.stroke = 0;
    this.joy = 0;
  }
  get still() {
    return this.reduced;
  }
  get sleeping() {
    return this.name === 'sleep';
  }
  get caught() {
    return this.name === 'catch' && this.poseTime >= 0.45;
  }
  get poseTime() {
    return this.still ? cues[this.name][1] : this.t;
  }
  get walking() {
    return this.travel > 0 && this.travel < 1;
  }
  get seated() {
    return this.name === 'sit' || this.name === 'yawn' || this.sleeping;
  }
  // The next question may already be on screen while the feet are in the air.
  // Keep the ballistic part running to the landing, even if the text changes.
  get jumpTime() {
    if (this.still) return ['jump', 'bravo'].includes(this.name) ? this.poseTime : Infinity;
    return this.now - this.jumpAt;
  }
  active() {
    this.rest = 0;
    this.sequence = 0;
  }
  watch(x, y, ttl = 1.15) {
    if (this.sleeping) return;
    this.gaze.x = clamp(x, -1, 1);
    this.gaze.y = clamp(y, -1, 1);
    this.gaze.ttl = ttl;
  }
  // Avoid restarting a reaction once per pointer event.
  strokeHead(direction) {
    if (this.name !== 'pet') return;
    this.stroke = clamp(direction, -1, 1);
    if (!this.still) this.t = Math.min(this.t, 1.36);
    this.active();
  }
  enter(name, side = 1, auto = false) {
    if (!Object.hasOwn(cues, name)) throw Error('Unknown reaction ' + name);
    if (this.quiz && !lessonCues.has(name)) return;
    if (!auto) this.active();
    if ((name === 'jump' || name === 'bravo') && this.jumpTime >= 1.24) this.jumpAt = this.now;
    if (name === 'come') this.near = true;
    if (name === 'back' || this.quiz) this.near = false;
    if (name === 'chase') this.butterfly = true;
    else if (name !== 'catch') this.butterfly = false;
    if (this.still) this.travel = Number(this.near);
    this.side = side < 0 ? -1 : 1;
    this.t = 0;
    this.name = name;
    if (this.still) this.seat = Number(this.seated);
    this.auto = auto;
    this.stroke = 0;
    this.gaze.ttl = 0;
    this.notify(name, auto);
  }
  touch(name, side) {
    if (this.quiz) return;
    if (this.sleeping && name === 'sleep') name = 'wake';
    if (name === 'come' && this.near) name = 'back';
    if (name === 'chase' && this.butterfly) name = 'idle';
    if (this.name === name && this.t < 0.18 && this.side === (side < 0 ? -1 : 1)) return;
    if (name === 'pet' || name === 'paw') this.joy = clamp(this.joy + 0.38);
    this.enter(name, side);
  }
  lesson(on) {
    this.quiz = on;
    this.attempts = this.streak = 0;
    this.enter('idle');
  }
  respond(clip) {
    if (!this.quiz) return;
    switch (clip) {
      case 'Wave':
        this.attempts = this.streak = 0;
        this.enter('hello');
        break;
      case 'Tilt':
        this.attempts++;
        this.streak = 0;
        this.enter('try', this.attempts % 2 ? 1 : -1);
        break;
      case 'Look':
        this.enter('count');
        break;
      case 'Jump':
        this.streak++;
        this.attempts = 0;
        this.enter(this.streak === 3 ? 'bravo' : 'jump');
        break;
    }
  }
  setReduced(value) {
    if (this.reduced === value) return;
    this.reduced = value;
    this.jumpAt = -Infinity;
    this.active();
    this.blink = 0;
    this.blinkAt = this.now + 2.5;
    if (value) {
      this.travel = Number(this.near);
      if (this.auto && !this.sleeping && !this.butterfly) this.enter('idle');
      this.seat = Number(this.seated);
    }
  }
  update(dt) {
    this.t += dt;
    this.now += dt;
    this.gaze.ttl = Math.max(0, this.gaze.ttl - dt);
    this.joy = Math.max(0, this.joy - dt * 0.045);
    this.stroke = follow(this.stroke, 0, 3, dt);
    if (this.name === 'chase' || this.quiz || this.still) this.active();
    else this.rest += dt;
    const direction = this.near ? 1 : -1;
    // First plant the current step. A greeting while seated reverses the
    // sit before any travel, including after a mid-step interruption.
    if (!this.still) {
      if (this.seat === 0) this.travel = clamp(this.travel + (direction * dt) / 1.24);
      if (!this.walking) this.seat = clamp(this.seat + ((this.seated ? 1 : -1) * dt) / 0.9);
    }
    if (this.t >= cues[this.name][0]) {
      this.enter(this.name === 'catch' ? 'chase' : 'idle', 1, true);
    }
    if (
      !this.still &&
      !this.quiz &&
      !this.sleeping &&
      this.sequence < routine.length &&
      this.rest >= routine[this.sequence][0]
    ) {
      const action = routine[this.sequence++][1];
      if (this.name === 'idle' || this.auto) {
        if (action === 'come' && this.near) this.enter('look', -1, true);
        else this.enter(action, this.random() < 0.5 ? -1 : 1, true);
      }
    }
    if (this.still || this.sleeping) {
      this.blink = 0;
      return;
    }
    const z = this.now - this.blinkAt;
    this.blink = smooth(z / 0.087) * (1 - smooth((z - 0.123) / 0.125));
    if (z > 0.25) this.blinkAt = this.now + 2.35 + this.random() * 2.45;
  }
  target() {
    if (this.sleeping) return [0, 0.4];
    if (this.gaze.ttl > 0) return [this.gaze.x, this.gaze.y];
    const t = this.poseTime;
    if (this.name === 'look')
      return [this.side * (0.86 - 1.6 * smooth((t - 1.14) / 0.24)), -0.45 + 0.6 * smooth((t - 1.2) / 0.3)];
    if (this.name === 'ear') return [this.side * 0.83, -0.65];
    if (this.name === 'sprout') return [0, -0.95];
    if (this.name === 'tail') return [0.9, 0.33];
    if (this.name === 'count' || this.name === 'try') return [0.16, 0.8];
    return [0, 0];
  }
}

export const photos = [
  'idle',
  'hello',
  'pet',
  'ear',
  'tail',
  'paw',
  'tickle',
  'look',
  'wash',
  'sit',
  'yawn',
  'sleep',
  'wake',
  'try',
  'jump',
  'catch',
];
