import { counting } from '../counting.js';
import { stage } from './stage.js';
import { Behavior, clamp, follow, photos } from './behavior.js';
import { art, decorate } from './art.js';
import { landscape } from './glade.js';
import { chimes, effects, words } from './reactions.js';
const $ = (s) => document.querySelector(s);
const doc = document.body;
const garden = $('#garden'),
  cv = $('#friend'),
  room = $('#meadow'),
  screen = $('#screen'),
  still = $('#still');
const fly = $('#fly'),
  bubble = $('#words'),
  dock = $('#dock'),
  dialog = $('dialog'),
  quiz = $('.puzzle');
const sleep = $('[data-act="sleep"]'),
  bell = $('[data-act="come"]'),
  chase = $('[data-act="chase"]');
const media = matchMedia('(prefers-reduced-motion: reduce)');
const chime = chimes(),
  fx = effects($('#effects'));
const mind = new Behavior({ notify, reduced: media.matches });
const asset = (name) => globalThis.niwatchiFiles?.[name] ?? name;
let model,
  last,
  ready = false,
  dirty = true,
  serial = 0,
  sound = false,
  previousId,
  manualMotion = false;
let box, meadow;
decorate();

for (let i = 0; i < 19; i++) {
  const mote = document.createElement('i');
  mote.style.cssText = `width:${3 + (i % 4)}px;aspect-ratio:1;top:${12 + ((i * 19) % 71)}%;left:${2 + ((i * 53) % 97)}%;animation-delay:-${i * 0.73}s`;
  $('#dust').append(mote);
}

function resize() {
  box = screen.getBoundingClientRect();
  meadow = room.getBoundingClientRect();
  const size = Math.max(1, Math.round(Math.min(1024, box.width * Math.min(devicePixelRatio, 1.6))));
  if (cv.width !== size) {
    cv.width = cv.height = size;
    model?.renderer.setSize(size, size, false);
  }
  const bounds = garden.getBoundingClientRect();
  landscape(
    $('#valley'),
    bounds.width,
    bounds.height,
    box.x + 0.5 * box.width - bounds.x,
    box.y + box.height * 0.916 - bounds.y
  );
  dirty = true;
}
function checked(el, on) {
  el.setAttribute('aria-pressed', String(on));
}
function label(el, text, key) {
  if (el.querySelector('span').textContent !== text) el.querySelector('span').textContent = text;
  if (key && el.querySelector('i').dataset.art !== key) {
    el.querySelector('i').dataset.art = key;
    el.querySelector('i').innerHTML = art(key);
  }
}
function talk() {
  const [text, icon] =
    mind.quiz && mind.name === 'idle' && quiz.dataset.result === 'win'
      ? [$('#feedback').textContent, 'star']
      : words(mind, serial);
  bubble.querySelector('span').textContent = text;
  bubble.querySelector('i').innerHTML = icon ? art(icon) : '';
}
function notify(name, auto) {
  dirty = true;
  doc.dataset.cue = name;
  doc.classList.toggle('asleep', mind.sleeping);
  checked(sleep, mind.sleeping);
  label(sleep, mind.sleeping ? 'おはよう' : 'おひるね', mind.sleeping ? 'sun' : 'moon');
  checked(bell, mind.near);
  label(bell, mind.near ? 'もどる' : 'おいで');
  checked(chase, mind.butterfly);
  fly.hidden = !mind.butterfly || name === 'catch';
  label(chase, mind.butterfly ? 'おしまい' : 'ちょうちょ');
  if (name === 'idle' && previousId && previousId !== 'hello') serial++;
  previousId = name;
  talk();
  if (!mind.still) fx.burst(name, mind.side);
  else fx.clear();
  if (sound && !auto) chime.play(name);
}
const lesson = counting(quiz, (clip) => mind.respond(clip));
function lessonMode(on) {
  drag = null;
  mind.lesson(on);
  doc.classList.toggle('quiz', on);
  quiz.hidden = !on;
  dock.hidden = on;
  $('#parts').hidden = on;
  $('#how').hidden = !on;
  if (on) {
    lesson.start();
    $('#question').focus({ preventScroll: true });
  } else {
    mind.enter('hello');
    $('[data-act=lesson]').focus({ preventScroll: true });
  }
  resize();
}
function motion(reduced) {
  mind.setReduced(reduced);
  $('#motion').setAttribute('aria-checked', String(reduced));
  doc.classList.toggle('reduced', reduced);
  if (reduced) fx.clear();
  dirty = true;
}
media.addEventListener('change', () => {
  if (!manualMotion) motion(media.matches);
});
motion(media.matches);
$('#motion').onclick = () => {
  manualMotion = true;
  motion(!mind.reduced);
};
$('#sound').onclick = async () => {
  const button = $('#sound');
  if (button.getAttribute('aria-busy') === 'true') return;
  button.setAttribute('aria-busy', 'true');
  try {
    sound = await chime.toggle(!sound);
    checked(button, sound);
    $('#sound i').innerHTML = art(sound ? 'sound' : 'mute');
    button.title = sound ? 'おとを とめる' : 'おとを だす';
    if (sound) chime.play('sound');
  } finally {
    button.removeAttribute('aria-busy');
  }
};
$('#help').onclick = () => {
  drag = null;
  chime.stop();
  dialog.showModal();
};
for (const button of document.querySelectorAll('.close')) button.onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  last = undefined;
  dirty = true;
});
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
function trigger(name, side = 1) {
  if (name === 'lesson') lessonMode(true);
  else mind.touch(name, side);
}
for (const button of document.querySelectorAll('[data-part]')) {
  button.onclick = () => {
    dialog.close();
    trigger(button.dataset.part, Number(button.dataset.side || 1));
  };
}
for (const button of document.querySelectorAll('[data-act]')) {
  button.onclick = () => trigger(button.dataset.act);
}
$('#exit').onclick = () => lessonMode(false);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || dialog.open) return;
  if (mind.quiz) lessonMode(false);
  else if (mind.sleeping) mind.touch('wake');
  else if (mind.butterfly) mind.touch('idle');
});

// The fallback atlas is rendered from this same GLB, in a 4 by 4 grid.
const alt = { sprout: 'look', come: 'hello', back: 'idle', chase: 'look', count: 'try', bravo: 'catch' };
function showPhoto() {
  const id = photos.indexOf(alt[mind.name] || mind.name);
  still.style.backgroundPosition = ((id % 4) * 100) / 3 + '% ' + (Math.floor(id / 4) * 100) / 3 + '%';
}
function fallback() {
  cv.hidden = true;
  still.style.backgroundImage = 'url("' + asset('images/life-stills.webp') + '")';
  still.hidden = false;
  $('#mode').hidden = false;
  doc.dataset.view = 'still';
  showPhoto();
}
function live() {
  cv.hidden = false;
  still.hidden = true;
  $('#mode').hidden = true;
  doc.dataset.view = '3d';
  dirty = true;
}
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fallback();
});
cv.addEventListener('webglcontextrestored', () => {
  if (model) {
    live();
    resize();
  }
});
function hit(x, y) {
  const u = (x - box.left) / box.width,
    v = (y - box.top) / box.height;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  if (!cv.hidden && model) return model.pick(u, v);
  const side = u < 0.414 ? -1 : 1;
  if (v > 0.85 && v < 0.96 && u > 0.22 && u < 0.6) return ['tickle', side];
  if (v < 0.09 || v > 0.85 || u < 0.155 || u > 0.83) return null;
  if (v < 0.28 && u < 0.7) return [Math.abs(u - 0.425) < 0.065 ? 'sprout' : 'ear', side];
  if (u > 0.62 && v > 0.39) return ['tail', 1];
  if (v < 0.55 && u < 0.62) return ['pet', side];
  if (v < 0.67 && u < 0.61) return ['paw', side];
  return ['tickle', side];
}
let drag = null;
const butterfly = { u: 0.74, v: 0.3, goalX: 0.76, goalY: 0.25, hold: 0 };
function gaze(x, y, linger = 1.17) {
  mind.watch(
    (x - box.left - 0.41 * box.width) / (0.42 * box.width),
    (y - box.top - 0.405 * box.height) / (0.41 * box.height),
    linger
  );
  dirty = true;
}
function guide(e) {
  const pad = fly.offsetWidth / 2 + 2;
  butterfly.goalX = clamp(
    (e.clientX - meadow.left) / meadow.width,
    pad / meadow.width,
    1 - pad / meadow.width
  );
  butterfly.goalY = clamp(
    (e.clientY - meadow.top) / meadow.height,
    pad / meadow.height,
    1 - pad / meadow.height
  );
  butterfly.hold = 1.65;
  dirty = true;
}
function flight(dt) {
  const f = butterfly;
  if (!drag) f.hold -= dt;
  if (f.hold <= 0) {
    const t = mind.still ? 0.5 : mind.now;
    f.goalX = 0.5 + 0.33 * Math.sin(1.12 * t + 0.59);
    f.goalY = 0.38 + 0.19 * Math.sin(t * 2.25) + 0.04 * Math.sin(4.8 * t);
  }
  f.u = mind.still ? f.goalX : follow(f.u, f.goalX, 11, dt);
  f.v = mind.still ? f.goalY : follow(f.v, f.goalY, 11, dt);
  fly.style.left = 100 * f.u + '%';
  fly.style.top = 100 * f.v + '%';
  gaze(meadow.left + meadow.width * f.u, meadow.top + meadow.height * f.v, 0.18);
}
room.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || drag || !ready || mind.quiz) return;
  const { clientX: x, clientY: y } = e;
  const target = hit(x, y);
  const onFly = fly.contains(e.target);
  drag = { id: e.pointerId, x, y, firstX: x, firstY: y, held: target?.[0], onFly, moved: false };
  if (onFly) {
    fly.setPointerCapture(e.pointerId);
    butterfly.goalX = butterfly.u;
    butterfly.goalY = butterfly.v;
    butterfly.hold = 1.65;
  } else room.setPointerCapture(e.pointerId);
  if (mind.sleeping) {
    mind.touch('wake');
    drag.held = null;
  } else if (mind.butterfly) {
    if (!onFly) guide(e);
  } else if (target) mind.touch(...target);
  else {
    mind.active();
    gaze(x, y, 2.1);
  }
});
garden.addEventListener('pointermove', (e) => {
  if (!ready || dialog.open || mind.sleeping || mind.quiz) return;
  if (drag) {
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (Math.hypot(drag.firstX - e.clientX, drag.firstY - e.clientY) > 8) drag.moved = true;
    if (mind.butterfly) guide(e);
    else if (
      drag.held === 'pet' &&
      Math.abs(e.clientX - box.left - box.width * 0.41) < box.width * 0.34 &&
      Math.abs(e.clientY - box.top - box.height * 0.41) < box.height * 0.22
    ) {
      mind.strokeHead(dx / 8);
    } else if (!drag.held) gaze(e.clientX, e.clientY);
    drag.x = e.clientX;
    drag.y = e.clientY;
  } else if (e.pointerType === 'mouse' && !mind.butterfly && !mind.still && room.contains(e.target)) {
    if (mind.name === 'idle' || mind.auto || mind.name === 'hello') {
      if (mind.name !== 'idle') mind.enter('idle');
      mind.active();
      gaze(e.clientX, e.clientY);
    }
  }
});
for (const name of ['lostpointercapture', 'pointercancel', 'pointerup']) {
  room.addEventListener(name, (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.onFly && name === 'pointerup' && !drag.moved) mind.touch('catch');
    drag = null;
  });
}
fly.onclick = (e) => {
  if (e.detail === 0) mind.touch('catch');
};
quiz.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#numbers,#tray')) gaze(e.clientX, e.clientY, 1.22);
});
quiz.addEventListener('click', (e) => {
  const item = e.target.closest('#tray button');
  if (!item) return;
  const r = item.getBoundingClientRect();
  gaze(r.left + r.width / 2, r.top + r.height / 2, 1.22);
  if (sound && mind.name !== 'count') chime.play('count');
});
window.addEventListener('blur', () => {
  drag = null;
  chime.stop();
});
document.addEventListener('visibilitychange', () => {
  last = undefined;
  drag = null;
  if (document.hidden) chime.stop();
});
const observer = new ResizeObserver(resize);
observer.observe(garden);
observer.observe(screen);
resize();
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden || dialog.open || !ready) {
    last = undefined;
    return;
  }
  // Limit high refresh displays, and ease off once the breathing loop
  // settles. A new input (dirty) is always drawn on the next frame.
  const rate = mind.sleeping && mind.t > 2 ? 15 : mind.name === 'idle' && mind.gaze.ttl <= 0 ? 30 : 60;
  if (!dirty && last !== undefined && ms - last < 1000 / rate - 1) return;
  const dt = last === undefined ? 0 : clamp((ms - last) / 1000, 0, 0.15);
  last = ms;
  mind.update(dt);
  if (!dirty && mind.still) return;
  if (!fly.hidden) flight(dt);
  if (cv.hidden) showPhoto();
  else model.render(mind, dt);
  if (!mind.still) fx.update(mind, dt);
  dirty = false;
}
async function start() {
  try {
    model = await stage(cv, { model: asset('models/niwatchi-C-lite.glb') });
    model.renderer.setSize(cv.width, cv.height, false);
    live();
  } catch (e) {
    console.warn('Switching to stills', e.message);
    fallback();
  }
  ready = true;
  if (previousId === undefined) mind.enter('hello', -1);
  if (model && !cv.hidden) model.render(mind, 0, true);
  doc.dataset.ready = 'yes';
  requestAnimationFrame(frame);
}
start();
