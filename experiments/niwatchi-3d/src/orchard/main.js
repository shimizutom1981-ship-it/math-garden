import { Order, courses, NAMES, task, spots } from './orders.js';
import { say, numberVoice, voiceKey } from './phrases.js';
import { decorate, icon } from './art.js';
import { Player } from './player.js';
import { voice } from './voice.js';

const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)];
const files = (key) => globalThis.niwatchiFiles?.[key] ?? key;
const shop = $('#shop'),
  trays = $$('.tray'),
  pockets = $$('.cells'),
  medals = $('#medals');
const memory = courses.map(() => ({ set: 0, round: 0, best: 0, answers: [], order: null, receipt: false }));
let current = 0,
  run,
  order,
  receipt,
  marks = new Map(),
  pointer,
  paused = false,
  last = 0,
  focusText = '';
let countGuide = null,
  demoOver = null;
decorate();
const noAudio = 'いまは もじで あそぼう';
const audio = voice(files, () => {
  $('#sound').setAttribute('aria-pressed', 'false');
  $('#sound i').innerHTML = icon('mute');
  words(noAudio);
  // Retrying via the bubble must never request the error message as a cue.
  focusText = readOrder();
});
const player = new Player(files, audio, () => ({ order, receipt, marks, finishDemo, preview }));
const b = player.mind;
const whenever = () => performance.now();
function words(text, read = null, delay = 0) {
  $('#words').textContent = text;
  focusText = read || text;
  $('#speech').setAttribute('aria-label', text + '。こえで きく');
  if (read) audio.speak(voiceKey(read, run.round), delay);
  player.wake();
}
function readOrder() {
  return receipt
    ? say.done
    : order.solved
      ? order.result
      : order.phase === 'answer'
        ? order.rule.question
        : order.rule.title;
}
async function sound(repeat = false, line = readOrder()) {
  const on = (audio.enabled && repeat) || (await audio.toggle(!audio.enabled));
  $('#sound').setAttribute('aria-pressed', String(on));
  $('#sound i').innerHTML = icon(on ? 'sound' : 'mute');
  if (on && !paused) {
    if ($('#words').textContent === noAudio) words(order.phase === 'move' ? order.rule.hint : line);
    audio.speak(voiceKey(line, run.round));
  }
  player.wake();
}
$('#sound').onclick = () => sound();
$('#keeper').onclick = () => sound(true);
$('#speech').onclick = () => sound(true, focusText);

function badge(count) {
  return Array.from(
    { length: 3 },
    (_, i) => '<i class="' + (i < count ? 'earned' : '') + '">' + icon('apple') + '</i>'
  ).join('');
}
function title(text) {
  const p = $('#prompt');
  p.replaceChildren();
  for (const string of text.split(/([0-9]+)/)) {
    if (/^[0-9]+$/.test(string)) {
      const strong = document.createElement('b');
      strong.textContent = string;
      p.append(strong);
    } else p.append(string);
  }
}
// In a demonstration the displayed occupancy follows the fruit. The child's
// saved arrangement and undo history stay untouched until the next real input.
function preview(moved) {
  if (demoOver === moved || !player.demo) return;
  demoOver = moved;
  const { move } = player.demo;
  for (const [r, i] of [move.from, move.to]) {
    const atSource = r === move.from[0];
    const active = moved !== atSource;
    const cell = pockets[r].children[i];
    cell.classList.toggle('filled', active);
    cell.classList.toggle('point', active);
    const count = order.count(r) + (moved ? (atSource ? -1 : 1) : 0);
    setCount(r, count);
  }
}
function setCount(r, n, hide = false) {
  const tray = trays[r],
    key = hide ? '？' : n;
  tray.dataset.total = n;
  tray.querySelector('strong').innerHTML = key + '<em>こ</em>';
  tray.setAttribute('aria-label', NAMES[r] + ' ' + key + 'こ');
}
function refresh() {
  const { phase, rule } = order;
  const answer = phase === 'answer',
    won = order.solved;
  shop.dataset.phase = receipt ? 'receipt' : phase;
  shop.dataset.long = String(rule.ten && phase === 'move');
  shop.dataset.show = String(!!player.demo || !!countGuide);
  shop.dataset.course = current;
  shop.dataset.round = run.round;
  $('#receipt').hidden = !receipt;
  $('#round').textContent = run.round + 1 + ' / 3';
  $('#course span').textContent = rule.ten && !receipt ? rule.start + ' ＋ ' + rule.n : courses[current].name;
  $('#course i').innerHTML = icon(courses[current].icon);
  const earned = run.answers.length;
  medals.setAttribute('aria-label', 'あつめた りんご ' + earned + 'こ');
  [...medals.children].forEach((el, i) => el.classList.toggle('earned', i < earned));
  if (receipt) {
    $('#answers').replaceChildren(
      ...run.answers.map((text) => {
        const el = document.createElement('div');
        el.innerHTML = '<i>' + icon('apple') + '</i>';
        el.append(text);
        return el;
      })
    );
    $('#onward').textContent = current === courses.length - 1 ? 'コースを えらぶ' : 'つぎの コース';
    return;
  }
  title(won ? rule.equation : player.demo ? 'おてほんを みてね' : answer ? rule.question : rule.title);
  $('#undo').disabled = !!player.demo || !order.history.length;
  $('#undo').hidden = answer || won;
  $('#show').hidden = won;
  $('#show span').textContent = player.demo || countGuide ? 'とめる' : answer ? 'ヒント' : 'おてほん';
  $('#show i').innerHTML = icon(player.demo || countGuide ? 'close' : 'idea');
  $('#check').hidden = answer || won;
  $('#check').disabled = !!player.demo;
  $('#choices').hidden = !answer;
  $('#next').hidden = !won;
  $('#next span').textContent = run.round === 2 ? 'ごほうびを みる' : 'つぎへ';
  const markable = order.counted();
  for (const { r, i, id } of spots(order.slots)) {
    const cell = pockets[r].children[i];
    const name = NAMES[r] + '、' + (i + 1) + 'ばん、';
    const fixed = order.fixed(id),
      empty = id === null,
      active = !!order.plan(r, i);
    const counted = answer && markable.some((p) => p.id === id);
    const note = empty ? 'あき' : (fixed ? 'きいろい' : 'あかい') + ' りんご';
    const action =
      answer && counted
        ? marks.get(id)
          ? '、' + marks.get(id) + 'こめ'
          : '、かぞえる'
        : !won && !answer && active
          ? '、' + NAMES[empty ? r : 1 - r] + 'に うつす'
          : fixed
            ? '、うごかさない'
            : '';
    cell.setAttribute('aria-label', name + note + action);
    cell.classList.toggle('filled', !empty);
    cell.classList.toggle('fixed', fixed);
    cell.classList.toggle('can-count', counted);
    cell.tabIndex = !receipt && (answer ? counted : !won && active) ? 0 : -1;
    cell.setAttribute('aria-disabled', String(cell.tabIndex < 0));
    cell.dataset.fruit = empty ? '' : id;
    if (counted) cell.setAttribute('aria-pressed', String(marks.has(id)));
    else cell.removeAttribute('aria-pressed');
  }
  for (const [r, tray] of trays.entries()) {
    // In a regrouping task the two visible quantities are the addends.
    // A blank on just the box would ask for its remainder, not the sum.
    const hide = answer && !rule.ten && (r === 0 || rule.fill);
    setCount(r, order.count(r), hide);
  }
  for (const btn of $$('#choices button'))
    btn.classList.toggle('tried', Number(btn.textContent) === order.attempt);
  player.wake();
}
function screenPoint(e) {
  const b = shop.getBoundingClientRect();
  return { x: e.clientX - b.x, y: e.clientY - b.y };
}
function highlight(point) {
  clearHighlight();
  if (point) pockets[point[0]].children[point[1]].classList.add('point');
}
function clearHighlight() {
  for (const el of $$('.slot.point,.slot.lifted')) el.classList.remove('point', 'lifted');
  for (const t of trays) t.classList.remove('target');
}
function stopDemo() {
  player.demo = null;
  demoOver = null;
  countGuide = null;
  clearHighlight();
  player.wake();
}
function finishDemo() {
  stopDemo();
  refresh();
  words(say.yours, say.yours);
}
function spotId(id) {
  const p = spots(order.slots).find((p) => p.id === id);
  return p ? [p.r, p.i] : null;
}
function count(id, auto = false) {
  const relevant = order.counted();
  if (!relevant.some((p) => p.id === id)) return;
  const pos = spotId(id);
  if (marks.has(id) && !auto) {
    player.look(player.spot(pos));
    return;
  }
  marks.set(id, marks.size + 1);
  highlight(pos);
  b.enter('count');
  player.look(player.spot(pos));
  const amount = marks.size;
  audio.ding(amount);
  words(numberVoice(amount), numberVoice(amount));
  refresh();
}
function finishCount() {
  countGuide = null;
  refresh();
  words(order.rule.question, order.rule.question);
}
function advanceCount() {
  if (!countGuide || player.clock < countGuide.next || audio.busy) return;
  if (countGuide.index >= countGuide.list.length) {
    finishCount();
    return;
  }
  const id = countGuide.list[countGuide.index++];
  count(id, true);
  // Leave a breath between whole phrases, including longer counts like 13.
  countGuide.next = player.clock + Math.max(0.88, audio.duration(numberVoice(marks.size)) + 0.16);
}
function guide() {
  if (pointer) return;
  if (player.demo || countGuide) {
    stopDemo();
    marks.clear();
    refresh();
    words(
      order.phase === 'answer' ? order.rule.question : order.rule.hint,
      order.phase === 'answer' ? order.rule.question : order.rule.title
    );
    return;
  }
  order.hints++;
  if (order.phase === 'answer') {
    const counted = order.counted();
    if (!counted.length) {
      words(say.empty, say.empty);
      return;
    }
    marks.clear();
    if (b.still) {
      counted.forEach(({ id }) => marks.set(id, marks.size + 1));
      const n = numberVoice(marks.size);
      words(n, n);
      refresh();
      return;
    }
    countGuide = { list: counted.map((p) => p.id), index: 0, next: player.clock + 1.65 };
    words(say.retry, say.retry);
  } else if (order.phase === 'move') {
    const move = order.hint();
    if (!move) {
      words(say.ready, say.ready);
      return;
    }
    highlight(move.from);
    demoOver = null;
    player.show(move);
    words(say.show, say.show);
  }
  refresh();
}
$('#show').onclick = guide;
function handleMove(move, drag, undo = false) {
  clearHighlight();
  if (!move) return;
  player.move(move, drag);
  const n = order.rule.take ? order.count(1) : order.count();
  const prompt = numberVoice(n);
  audio.ding(n, undo ? 'undo' : 'move');
  const direction = order.rule.take ? 1 : 0;
  words((direction ? 'はこに ' : 'かごに ') + prompt + '！', prompt, 0.05);
  $('#hear').textContent = 'かごに ' + order.count() + 'こ、はこに ' + order.count(1) + 'こ';
  refresh();
}
$('#undo').onclick = () => {
  if (!pointer && !player.demo) handleMove(order.undo(), null, true);
};
function activate(r, i, j, drag) {
  player.invite = null;
  if (receipt || order.solved) return;
  if (player.demo || countGuide) {
    stopDemo();
    refresh();
  }
  const id = order.slots[r][i];
  if (order.phase === 'answer') {
    if (id !== null) count(id);
    return;
  }
  const move = order.move(r, i, j);
  if (move) handleMove(move, drag);
  else if (order.fixed(id)) {
    words(say.fixed, say.fixed);
    const h = order.hint();
    if (h) highlight(h.from);
  } else if (id !== null) words(say.full, say.full);
  else {
    const hint = order.help();
    words(hint, hint);
  }
}
function abort() {
  pointer = null;
  player.drag = null;
  clearHighlight();
  player.wake();
}
function hover(e) {
  if (receipt || paused || order.solved) return;
  const { x, y } = screenPoint(e);
  if (pointer && pointer.id === e.pointerId) {
    const { start, r, i } = pointer;
    if (!pointer.moving && Math.hypot(start.x - x, start.y - y) < 9) return;
    if (!order.movable(r, i) || order.phase !== 'move') return;
    pointer.moving = true;
    const here = player.spot([r, i]);
    const size = here.size * 1.12;
    player.drag = {
      id: order.slots[r][i],
      size,
      x,
      y: y - (e.pointerType === 'touch' ? 0.49 : 0) * size,
      z: 400,
      roll: (x - start.x) * 0.0018,
      yaw: Math.max(-0.9, Math.min(0.9, (x - start.x) * 0.012)),
    };
    const hit = where(1 - r, { x, y });
    clearHighlight();
    pockets[r].children[i].classList.add('lifted');
    if (hit !== undefined) {
      trays[1 - r].classList.add('target');
      const plan = order.plan(r, i, hit);
      if (plan) pockets[1 - r].children[plan.to[1]].classList.add('point');
    }
    player.wake();
  } else if (!pointer && !player.demo && !countGuide && e.pointerType === 'mouse')
    player.look({ x, y }, 0.85);
}
function where(r, { x, y }) {
  const { area, cells } = player.layout.rows[r];
  if (x < area.x - 5 || x > area.x + area.w + 5 || y < area.y - 6 || y > area.y + area.h + 6) return;
  let nearest = 0,
    dist = Infinity;
  for (const [i, p] of cells.entries()) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < dist) {
      nearest = i;
      dist = d;
    }
  }
  return nearest;
}
function down(e, r, i) {
  if (pointer || order.solved || e.button !== 0 || !e.isPrimary) return;
  if (player.demo || countGuide) {
    stopDemo();
    refresh();
  }
  player.invite = null;
  pointer = { id: e.pointerId, r, i, start: screenPoint(e), moving: false };
  e.currentTarget.setPointerCapture(e.pointerId);
}
function up(e) {
  if (!pointer || pointer.id !== e.pointerId) return;
  const { r, i, moving } = pointer,
    drag = player.drag,
    point = screenPoint(e);
  const j = moving ? where(1 - r, point) : undefined;
  abort();
  if (
    !moving &&
    Math.hypot(point.x - player.spot([r, i]).x, point.y - player.spot([r, i]).y) >
      Math.max(42, player.spot([r, i]).size)
  )
    return;
  if (!moving || j !== undefined) activate(r, i, j, drag);
}
function mountCells() {
  for (const [r, n] of order.rule.size.entries()) {
    pockets[r].replaceChildren(
      ...Array.from({ length: n }, (_, i) => {
        const btn = document.createElement('button');
        btn.className = 'slot';
        btn.type = 'button';
        btn.onpointerdown = (e) => down(e, r, i);
        btn.onpointermove = hover;
        btn.onpointerup = up;
        btn.onpointercancel = btn.onlostpointercapture = (e) => {
          if (pointer?.id === e.pointerId) abort();
        };
        btn.onclick = (e) => {
          if (!e.detail) activate(r, i);
        };
        btn.onfocus = () => {
          if (!receipt && !order.solved && player.layout?.rows[r]?.cells[i]) player.look(player.spot([r, i]));
        };
        return btn;
      })
    );
  }
}
function win() {
  stopDemo();
  marks.clear();
  run.answers.push(order.rule.equation);
  run.best = Math.max(run.best, run.answers.length);
  audio.ding(0, 'win');
  words(order.result, order.result, 0.41);
  refresh();
  player.win(run.round);
}
let role = '',
  pressedAt = -Infinity,
  pressX,
  pressY;
function changedButton(btn, action) {
  if (pointer || player.demo) return false;
  const time = whenever();
  if (
    btn.detail &&
    action !== role &&
    time - pressedAt < 335 &&
    Math.hypot(btn.clientX - pressX, btn.clientY - pressY) < 40
  )
    return false;
  pressX = btn.clientX;
  pressY = btn.clientY;
  role = action;
  pressedAt = time;
  return true;
}
$('#check').onclick = (e) => {
  if (order.phase !== 'move' || !changedButton(e, 'check')) return;
  player.invite = null;
  stopDemo();
  if (order.check()) {
    if (order.solved) win();
    else {
      words(
        order.rule.ten
          ? '10の まとまりが できたよ！'
          : order.rule.fill
            ? 'あかい りんごは なんこ？'
            : order.rule.question,
        order.rule.question
      );
      audio.ding(5);
      refresh();
      if (!e.detail) $('#choices button')?.focus({ preventScroll: true });
    }
  } else {
    const next = order.hint();
    highlight(next.from);
    player.retry(player.spot(next.from));
    const hint = order.help();
    words(hint, hint);
    refresh();
  }
};
function choose(e, n) {
  if (order.phase !== 'answer' || !changedButton(e, 'answer')) return;
  stopDemo();
  if (order.choose(n)) win();
  else {
    marks.clear();
    const counted = order.counted();
    if (counted.length) {
      const p = counted[0],
        from = [p.r, p.i];
      highlight(from);
      player.retry(player.spot(from));
    } else player.retry();
    const hint = order.help();
    words(hint, hint);
    refresh();
  }
}
function load(index = current, announce = true) {
  abort();
  stopDemo();
  marks = new Map();
  current = index;
  run = memory[index];
  $('#hear').textContent = '';
  receipt = run.receipt;
  order = run.order ??= new Order(task(courses[index].sets[run.set][run.round]));
  player.start();
  medals.innerHTML = badge(run.answers.length);
  mountCells();
  $('#choices').replaceChildren(
    ...order.rule.choices.map((n) => {
      const btn = document.createElement('button');
      btn.textContent = n;
      btn.onclick = (e) => choose(e, n);
      return btn;
    })
  );
  refresh();
  if (receipt || order.solved) player.gift = { time: -Infinity, round: run.round };
  const line = readOrder();
  words(order.phase === 'move' ? order.rule.hint : line, announce ? line : null);
  focusText = order.phase === 'move' ? order.rule.hint : line;
  player.resize();
  if (!order.history.length && !receipt && order.phase === 'move') player.invite = order.hint();
}
$('#next').onclick = (e) => {
  if (!order.solved || receipt || !changedButton(e, 'next')) return;
  if (run.round === 2) {
    run.receipt = true;
  } else {
    run.round++;
    run.order = null;
  }
  load();
  if (receipt) {
    b.enter('bravo');
    audio.ding(3, 'win');
  }
  if (!e.detail) (receipt ? $('#onward') : $('#show')).focus({ preventScroll: true });
};
$('#again').onclick = () => {
  run.order = null;
  run.set = 1 - run.set;
  run.round = 0;
  run.receipt = false;
  run.answers = [];
  load();
};
$('#onward').onclick = () => {
  if (current === courses.length - 1) map();
  else load(current + 1);
};
function pause() {
  paused = document.hidden || !!$('dialog[open]');
  last = 0;
  if (paused) {
    abort();
    audio.silence();
  } else {
    player.resize();
    player.wake();
  }
}
document.addEventListener('visibilitychange', pause);
$$('dialog').forEach((el) => {
  for (const close of el.querySelectorAll('.close')) close.onclick = () => el.close();
  el.onclose = pause;
});
function map() {
  const total = memory.reduce((sum, v) => sum + v.best, 0);
  $('#collection').textContent =
    total === 12 ? 'ぜんぶの りんごが そろったよ！' : 'あつめた りんご　' + total + ' / 12';
  $('#routes').replaceChildren(
    ...courses.map((c, i) => {
      const el = document.createElement('button');
      el.classList.toggle('current', i === current);
      if (i === current) el.setAttribute('aria-current', 'true');
      const collected = memory[i].best;
      el.setAttribute('aria-label', c.name + '、' + c.subtitle + '、りんご ' + collected + 'こ');
      el.innerHTML =
        '<i>' +
        icon(c.icon) +
        '</i><span>' +
        c.name +
        '<small>' +
        c.subtitle +
        '</small></span><span>' +
        badge(collected) +
        '</span>';
      el.onclick = () => {
        $('#map').close();
        pause();
        load(i);
      };
      return el;
    })
  );
  $('#map').showModal();
  pause();
}
$('#courses').onclick = map;
$('#help').onclick = () => {
  $('#guide').showModal();
  pause();
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function motion(v) {
  $('#reduce').setAttribute('aria-checked', String(v));
  player.reduce(v);
  if (player.demo || countGuide) {
    stopDemo();
    marks.clear();
    refresh();
  }
}
$('#reduce').onclick = () => motion(!b.still);
reduced.addEventListener('change', (e) => motion(e.matches));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || paused) return;
  if (pointer) {
    abort();
    return;
  }
  if (player.demo || countGuide) finishDemo();
});
function resize() {
  abort();
  player.resize();
}
function frame(time) {
  requestAnimationFrame(frame);
  if (paused) return;
  const dt = last ? Math.min(0.12, Math.max(0, (time - last) / 1000)) : 0;
  if (!player.dirty && last) {
    if (b.still && !player.demo && !countGuide) return;
    if (
      dt <
      (b.name === 'idle' &&
      !player.demo &&
      !player.drag &&
      !player.flights.size &&
      b.gaze.ttl === 0 &&
      audio.envelope() === null
        ? 0.032
        : 0.014)
    )
      return;
  }
  last = time;
  if (!b.still && player.model && player.quality.sample(dt)) {
    player.model.resize(player.layout.w, player.layout.h, player.quality.compact);
  }
  advanceCount();
  player.update(dt);
}
const query = new URLSearchParams(location.search);
load(Math.max(0, ['count', 'add', 'take', 'ten'].indexOf(query.get('course'))), false);
motion(b.still);
const observer = new ResizeObserver(resize);
observer.observe(shop);
observer.observe($('#keeper'));
observer.observe($('#counter'));
document.fonts.ready.then(resize);
player.load();
requestAnimationFrame(frame);
