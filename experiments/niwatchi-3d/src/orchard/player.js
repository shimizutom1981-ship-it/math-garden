import { Behavior, follow, smooth, clamp } from '../life/behavior.js';
import { Detail } from '../life/detail.js';
import { spots } from './orders.js';
import { paintShop } from './stand.js';
import { icon } from './art.js';

const $ = (q) => document.querySelector(q);
const cloneRect = (el, b) => {
  const r = el.getBoundingClientRect();
  return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
};
const center = (r) => ({ x: r.x + r.w * 0.5, y: r.y + r.h * 0.5, size: Math.min(r.w, r.h) });
const mix = (a, b, t) => a + (b - a) * t;
function arc(a, b, progress, pop = 1) {
  const t = smooth(progress);
  const height = Math.min(Math.hypot(b.y - a.y, b.x - a.x) * 0.19, Math.max(a.size, b.size) * 0.78);
  const peak = 4 * t * (1 - t);
  return {
    x: mix(a.x, b.x, t) - Math.min(24, height * 0.5) * peak,
    y: mix(a.y, b.y, t) - height * peak,
    size: mix(a.size, b.size, t) * (1 + 0.21 * peak * pop),
    z: 200,
    yaw: 0.84 * Math.sin(t * Math.PI * 2),
    roll: 0.26 * Math.sin(t * Math.PI),
  };
}
export class Player {
  constructor(files, voice, read) {
    this.files = files;
    this.voice = voice;
    this.read = read;
    this.mind = new Behavior({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches });
    this.mind.lesson(true);
    this.quality = new Detail();
    this.clock = 0;
    this.volume = 0;
    this.flights = new Map();
    this.proxies = new Map();
    this.labels = new Map();
    this.stage = $('#shop');
    this.canvas = $('#world');
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.fallback(true);
    });
    this.canvas.addEventListener('webglcontextrestored', () => this.load());
    this.paint = $('#shine').getContext('2d');
    this.wake();
  }
  async load() {
    const version = (this.revision = (this.revision || 0) + 1);
    try {
      const { coach } = await import('./coach.js');
      const actor = await coach(this.canvas, { model: this.files('models/niwatchi-C-lite.glb') });
      if (version !== this.revision) {
        actor.dispose();
        return;
      }
      this.model = actor;
      this.quality = new Detail();
      this.resize();
      this.fallback(false);
    } catch (e) {
      console.warn('Still mode:', e.message);
      this.fallback(true);
    }
    this.stage.dataset.ready = 'yes';
    this.wake();
  }
  fallback(on) {
    if (on) {
      this.revision++;
      this.model?.dispose();
      this.model = null;
      $('#still').style.backgroundImage = 'url("' + this.files('images/orchard-stills.webp') + '")';
      $('#still').style.backgroundSize = '200% 300%';
    } else {
      $('#replicas').replaceChildren();
      this.proxies.clear();
    }
    $('#still').hidden = !on;
    this.canvas.hidden = on;
    $('#mode').hidden = !on;
    this.stage.dataset.view = on ? 'still' : '3d';
    this.wake();
  }
  wake() {
    this.dirty = true;
  }
  resize() {
    const bounds = this.stage.getBoundingClientRect(),
      w = bounds.width,
      h = bounds.height;
    const get = (e) => cloneRect(e, bounds);
    const box = get($('#keeper')),
      side = $('#counter').getBoundingClientRect().left > $('#grove').getBoundingClientRect().right - 1;
    const rows = Array.from(document.querySelectorAll('.tray'), (row) => ({
      area: get(row),
      cells: [...row.querySelectorAll('.slot')].map((el) => {
        const spot = center(get(el));
        spot.size *= 0.805;
        spot.y += spot.size * 0.039;
        return spot;
      }),
    }));
    const medals = [...document.querySelectorAll('#medals i')].map((el) => center(get(el)));
    const roof = $('header').getBoundingClientRect().bottom - bounds.top;
    const old = this.layout;
    this.layout = { w, h, box, side, rows, medals, roof };
    if (
      !old ||
      old.w !== w ||
      old.h !== h ||
      old.box.h !== box.h ||
      old.box.x !== box.x ||
      old.box.y !== box.y
    ) {
      const dpr = Math.min(devicePixelRatio, 1.6);
      this.paint.canvas.width = Math.round(w * dpr);
      this.paint.canvas.height = Math.round(h * dpr);
      this.paint.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintShop($('#park'), this.layout);
      if (old) {
        this.flights.clear();
        this.drag = null;
      }
    }
    if (!old || old.w !== w || old.h !== h || this.canvas.width === 300 || this.canvas.hidden)
      this.model?.resize(w, h, this.quality.compact);
    this.wake();
  }
  spot([r, i]) {
    return this.layout.rows[r].cells[i];
  }
  look(pos, ttl = 1.3) {
    const { box, side } = this.layout;
    // Convert screen direction to the actor's view. Preserve separation
    // between the first and last apple at both wide and narrow aspect ratios.
    const base = center(box);
    const tray = this.layout.rows[0].area;
    const x = side
      ? 0.43 + 0.56 * clamp((pos.x - tray.x) / tray.w, 0, 1)
      : clamp((pos.x - base.x + 0.055 * box.w) / (tray.w * 0.46), -1, 1);
    const y = side
      ? clamp((pos.y - base.y + 0.07 * box.h) / (box.h * 0.48), -0.75, 1)
      : clamp(0.55 + (0.39 * (pos.y - tray.y)) / (tray.h * 2.2), 0.48, 1);
    this.mind.watch(x, y, ttl);
    this.wake();
  }
  start() {
    this.demo = null;
    this.gift = null;
    this.invite = null;
    this.began = this.clock;
    // Reset the compositor layer before a course switch, even if a medal
    // burst was paused behind a modal dialog.
    const matrix = this.paint.getTransform();
    this.paint.canvas.hidden = true;
    this.paint.canvas.width = this.paint.canvas.width;
    this.paint.setTransform(matrix);
    this.clean(this.labels, new Set());
    this.mind.jumpAt = -Infinity;
    this.drag = null;
    this.flights.clear();
    this.mind.enter('idle');
    this.mind.joy = 0.1;
    this.wake();
  }
  reduce(on) {
    this.mind.setReduced(on);
    this.flights.clear();
    this.drag = null;
    this.wake();
  }
  move(move, dragged = null) {
    this.invite = null;
    this.mind.enter('count');
    this.mind.joy = 0.3;
    this.look(this.spot(move.to));
    if (!this.mind.still) {
      const last = this.flights.get(move.id);
      const from = dragged || (last && this.flight(last)) || this.spot(move.from);
      this.flights.set(move.id, {
        from,
        to: this.spot(move.to),
        duration: dragged ? 0.22 : 0.42,
        start: this.clock,
      });
    }
    this.wake();
  }
  flight(f) {
    return arc(f.from, f.to, (this.clock - f.start) / f.duration);
  }
  retry(pos) {
    this.invite = null;
    this.mind.enter('try', this.layout.side ? -1 : 1);
    if (pos) this.look(pos, 2);
    this.wake();
  }
  win(round) {
    this.flights.clear();
    this.drag = null;
    this.demo = null;
    this.gift = { time: this.clock, round };
    this.mind.enter(round === 2 ? 'bravo' : 'jump');
    this.mind.joy = 1;
    this.wake();
  }
  show(move) {
    this.invite = null;
    this.demo = { move, time: this.clock };
    this.mind.enter('count');
    this.look(this.spot(move.from), 2);
    this.wake();
  }
  update(dt, snap = false) {
    if (!this.layout) return;
    const { order, marks, finishDemo, receipt, preview } = this.read();
    const b = this.mind,
      layout = this.layout;
    this.clock += dt;
    const now = this.clock,
      reduced = b.still;
    const giftAge = this.gift ? now - this.gift.time : Infinity;
    const celebrate = !!this.gift;
    this.dirty = false;
    b.update(dt);
    let demoFruit;
    if (this.demo) {
      const { move, time } = this.demo;
      const t = now - time;
      if (t >= 2.82) {
        this.demo = null;
        finishDemo();
      } else {
        const phase = reduced
          ? Number(t > 0.72 && t < 2.02)
          : clamp((t - 0.49) / 0.65) - clamp((t - 1.84) / 0.65);
        preview(phase >= 0.5);
        demoFruit = arc(this.spot(move.from), this.spot(move.to), phase);
        this.look(demoFruit, 0.6);
      }
    }
    let cue = null;
    if (this.invite && !this.drag && !celebrate) {
      const elapsed = now - this.began;
      if (elapsed > 4.45 && !reduced) this.invite = null;
      else if (elapsed > 0.52 || reduced) {
        cue = this.spot(reduced || elapsed < 2.15 || elapsed > 3.4 ? this.invite.from : this.invite.to);
        if (reduced) this.mind.watch(0, 0, 0.21);
        else this.look(cue, 0.21);
      }
    }
    if (this.drag) this.look(this.drag);
    else if (this.flights.size) {
      const latest = [...this.flights.values()].at(-1);
      this.look(this.flight(latest), 0.88);
    }
    const amp = this.voice.envelope();
    this.volume = follow(this.volume, amp || 0, amp > this.volume ? 38 : 25, dt);
    this.stage.dataset.talking = String(amp !== null);
    const offer = celebrate && !reduced && giftAge < 0.18;
    const lift = reduced
      ? 0.12
      : clamp(0.19 + 0.12 * Math.sin(b.now * 2.1) + 0.55 * this.volume + (offer ? 0.68 : 0));
    const action = {
      hold: celebrate ? (reduced ? 0 : 1 - smooth((giftAge - 0.18) / 0.2)) : 1,
      apple: !celebrate ? 1 : offer ? 1 : 0,
      lift,
      volume: this.volume,
      speaking: amp !== null,
    };
    const { box } = layout;
    const hand = this.model
      ? this.model.pose(b, dt, layout, action, snap)
      : { x: box.x + box.w * 0.41, y: box.y + box.h * 0.65, size: box.w * 0.14 };
    const fruit = [];
    if (!receipt)
      for (const p of spots(order.slots)) {
        if (p.id === null) continue;
        const spot = this.spot([p.r, p.i]);
        let pos = spot;
        const flight = this.flights.get(p.id);
        if (this.drag?.id === p.id) pos = this.drag;
        else if (this.demo?.move.id === p.id) pos = demoFruit;
        else if (flight) {
          pos = this.flight(flight);
          if (now - flight.start >= flight.duration) this.flights.delete(p.id);
        }
        fruit.push({
          id: p.id,
          gold: order.fixed(p.id),
          roll: 0.095 * Math.sin(p.id * 3.72),
          yaw: 0.13 * Math.cos(p.id * 4.24),
          ...pos,
        });
      }
    if (celebrate && !receipt && !reduced && giftAge >= 0.18 && giftAge < 0.84) {
      this.gift.hand ??= hand;
      const target = layout.medals[this.gift.round];
      const item = arc(
        this.gift.hand,
        { ...target, size: target.size * 0.74 },
        (giftAge - 0.18) / 0.66,
        0.15
      );
      item.z = 500;
      item.id = 'gift';
      fruit.push(item);
    }
    this.medal(celebrate && (reduced || giftAge >= 0.84));
    if (this.model) this.model.draw(layout, fruit);
    else this.drawStills(fruit, celebrate);
    this.mark(fruit, marks);
    this.effects(giftAge, demoFruit, cue);
  }
  medal(arrived) {
    if (!this.gift) return;
    $('#medals').children[this.gift.round]?.classList.toggle('earned', arrived);
  }
  drawStills(fruit, won) {
    const still = $('#still');
    if (won) {
      still.style.backgroundImage = 'url("' + this.files('images/life-stills.webp') + '")';
      still.style.backgroundSize = '400% 400%';
      still.style.backgroundPosition = '66.66667% 100%';
    } else {
      const x = this.mind.target()[0];
      still.style.backgroundImage = 'url("' + this.files('images/orchard-stills.webp') + '")';
      still.style.backgroundSize = '200% 300%';
      still.style.backgroundPosition =
        this.mind.name === 'try' ? '100% 50%' : x > 0.25 ? '100% 0%' : x < -0.25 ? '0% 50%' : '0% 0%';
    }
    const present = new Set();
    for (const f of fruit) {
      const el = this.layer(this.proxies, $('#replicas'), f.id, f.x, f.y, f.size / 0.844);
      el.className = 'replica';
      el.style.backgroundImage = 'url("' + this.files('images/orchard-stills.webp') + '")';
      el.style.backgroundPosition = f.gold ? '100% 100%' : '0% 100%';
      el.style.zIndex = String(f.z || 1);
      present.add(f.id);
    }
    this.clean(this.proxies, present);
  }
  layer(map, parent, id, x, y, size) {
    let el = map.get(id);
    if (!el) {
      el = document.createElement('span');
      parent.append(el);
      map.set(id, el);
    }
    el.style.setProperty('--x', x + 'px');
    el.style.setProperty('--y', y + 'px');
    el.style.setProperty('--size', size + 'px');
    return el;
  }
  clean(map, present) {
    for (const [id, el] of map)
      if (!present.has(id)) {
        el.remove();
        map.delete(id);
      }
  }
  mark(fruit, marks) {
    const used = new Set();
    for (const f of fruit) {
      const marked = marks.get(f.id);
      if (!marked && !f.gold) continue;
      const s = clamp(f.size * (marked ? 0.5 : 0.37), marked ? 17 : 13, marked ? 32 : 22);
      const place = [f.x + 0.33 * f.size, f.y - 0.34 * f.size];
      const el = this.layer(this.labels, $('#labels'), f.id, ...place, s);
      const label = marked ? String(marked) : 'lock';
      if (el.dataset.label !== label) {
        el.innerHTML = marked ? label : icon('lock');
        el.className = marked ? '' : 'lock';
        el.dataset.label = label;
      }
      if (marked) el.classList.toggle('hot', marks.size === marked);
      used.add(f.id);
    }
    this.clean(this.labels, used);
  }
  effects(won, demo, cue) {
    const g = this.paint,
      { w, h, medals, box } = this.layout;
    // Keep the layer out of the compositor when it has no active effect.
    // Some mobile renderers retained the last cue after a transparent clear.
    g.canvas.hidden = !demo && !cue && (won >= 2.3 || this.mind.still);
    if (g.canvas.hidden) return;
    g.clearRect(0, 0, w, h);
    if (cue) {
      const k = this.mind.still ? 0 : 0.5 + 0.5 * Math.cos(this.clock * 8);
      g.save();
      g.strokeStyle = '#fffebb';
      g.lineWidth = Math.max(2.5, cue.size * 0.075);
      g.shadowColor = '#f58013';
      g.shadowBlur = 6;
      g.beginPath();
      g.arc(cue.x, cue.y, cue.size * (0.58 + 0.05 * k), 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (this.mind.still) return;
    if (demo) {
      g.strokeStyle = '#fffcac';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(demo.x, demo.y, demo.size * 0.61, 0, Math.PI * 2);
      g.stroke();
    }
    const drawStar = (x, y, r, a, color) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = color;
      g.strokeStyle = '#fffbea';
      g.lineWidth = 1.3;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const len = i % 2 ? 0.48 * r : r;
        g.lineTo(Math.cos((i * Math.PI) / 5) * len, Math.sin((i * Math.PI) / 5) * len);
      }
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    };
    if (won < 2.3) {
      g.save();
      const rect = this.layout.rows[0].area;
      g.beginPath();
      g.rect(0, Math.max(box.y - 4, 0), this.layout.side ? rect.x - 18 : w, box.h + 5);
      g.rect(
        medals[0].x - medals[0].size,
        medals[0].y - 0.7 * medals[0].size,
        medals[0].size * 4.8,
        medals[0].size * 1.42
      );
      g.clip();
      for (let i = 0; i < 40; i++) {
        const t = (won - (i % 2 ? 0.8 : 0.03) - 0.032 * (i % 7)) / 1.25;
        if (t < 0 || t > 1) continue;
        const p = i % 2 ? medals[this.gift.round] : center(box);
        const angle = 2.4 * i,
          dist = Math.min(box.w * 0.54, 226);
        const d = dist * (i % 2 ? 0.7 : 1) * (t * 0.8 + 0.49) * (1 + 0.25 * Math.sin(i * 13));
        const x = p.x + Math.cos(angle) * d,
          y = p.y + Math.sin(angle) * d + dist * (1.46 * t * t - 0.8 * t);
        drawStar(
          x,
          y,
          Math.min(box.w * 0.046, 18) * Math.sin(Math.PI * t),
          i + 6 * t,
          ['#ffd63f', '#ff8271', '#fcbe31', '#89d84b'][i % 4]
        );
      }
      g.restore();
    }
  }
}
