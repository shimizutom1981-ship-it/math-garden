import * as T from 'three';
import { readCharacter } from './loader.js';
import { newStage } from './studio.js';
import { inspect } from './metrics.js';
import { renderIcons, symbol, clipButtons } from './icons.js';
import { counting } from './counting.js';

renderIcons();
const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const stage = $('.stage'),
  canvas = $('#model'),
  poster = $('.poster');
const details = $('#details'),
  status = $('.load');
const clamp = T.MathUtils.clamp;
const asset = (path) => globalThis.niwatchiFiles?.[path] ?? path;
const playOnly = document.documentElement.hasAttribute('data-play-only');
const isGame = () => playOnly || location.hash === '#play';
function loadPhotos() {
  for (const photo of all('[data-photo]'))
    if (!photo.hasAttribute('src')) photo.src = asset(photo.dataset.photo);
}
const choose = (selector, button) =>
  all(selector).forEach((el) => el.setAttribute('aria-pressed', el === button));
const number = (x) => x.toLocaleString('ja-JP');
const defaults = { yaw: 12, pitch: 5, zoom: 1 };
const view = { ...defaults };
const names = { A: '原画忠実版', B: 'かわいさ重視版', C: '立体感重視版' };
// Choose once at first load. Rotation, resize and changing designs keep
// the selected detail level and never start a second download implicitly.
let quality =
  matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)').matches ||
  navigator.connection?.saveData
    ? 'lite'
    : 'full';
const extras = $('#extras');
if (!playOnly && new URLSearchParams(location.search).get('life') === '1') quality = 'life';
if (!playOnly && new URLSearchParams(location.search).get('orchard') === '1') quality = 'orchard';
const variantFor = (id) => (id === 'C' && quality !== 'full' ? 'C-' + quality : id);
const labelFor = (id) =>
  id === 'C'
    ? { full: 'C 高精細版', lite: 'C 軽量版', life: 'C しぐさ版', orchard: 'C おみせ版' }[quality]
    : id;
const stillVariant = (id) => (variantFor(id) === 'C-life' ? 'C-lite' : variantFor(id));
const topology = new T.MeshBasicMaterial({
  color: 0x104c59,
  wireframe: true,
  transparent: true,
  opacity: 0.47,
  depthWrite: false,
});
const pointers = new Map();
let studio, model, request, download;
let visible = true;
let previousTime = 0,
  dirty = true,
  spinning = false,
  wire = false,
  clip = 'Idle';
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const modelLabel = canvas.getAttribute('aria-label');
const viewerTitle = document.title;
let paused = motionPreference.matches;
let savedView;
const poses = { Wave: 0.84, Tilt: 1, Look: 1.28, Jump: 0.6 };

function setPause(value) {
  paused = value;
  const label = value ? '再生' : '一時停止';
  const el = $('#pause');
  el.setAttribute('aria-pressed', paused);
  el.title = label;
  el.setAttribute('aria-label', label);
  el.querySelector('i').innerHTML = symbol(value ? 'play' : 'pause');
  el.querySelector('span').textContent = label;
}

function play(name, at = 0) {
  clip = name;
  stage.dataset.motion = name;
  if (!model) return;
  const { mixer, clips } = model;
  const animation = clips.find((c) => c.name === name);
  // Returning from #play can request the previous pose while C-lite
  // is still being replaced by the 25-clip model.
  if (!animation) return;
  if (!savedView) {
    const button = $('[data-clip="' + name + '"]');
    choose('[data-clip]', button);
    extras.value = button ? '' : name;
  }
  const next = mixer.clipAction(animation);
  const old = model.action;
  // No more than two simultaneous actions, even when tapping quickly.
  if (model.fading) model.fading.stop();
  model.fading = null;
  const once = savedView && name !== 'Idle';
  next.clampWhenFinished = Boolean(once);
  next
    .reset()
    .setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
    .setEffectiveWeight(1)
    .play();
  if (old && old !== next) {
    // A paused mixer never advances a fade. Stop the previous pose right
    // away to prevent stale poses from accumulating between questions.
    if (paused) old.stop();
    else {
      old.crossFadeTo(next, 0.16, false);
      model.fading = old;
    }
  }
  next.time = at;
  model.action = next;
  mixer.update(0);
  dirty = true;
}

function setWire(value) {
  wire = value;
  $('#wire').setAttribute('aria-checked', value);
  model?.root.traverse((node) => {
    if (node.isMesh) {
      node.material.polygonOffset = wire;
      node.material.polygonOffsetFactor = 1;
      node.material.polygonOffsetUnits = 1;
    }
  });
  dirty = true;
}

function dispose(root) {
  const parts = new Set();
  root.traverse((node) => {
    if (node.isMesh) {
      parts.add(node.geometry);
      parts.add(node.material);
      if (node.material.map) parts.add(node.material.map);
    }
  });
  for (const part of parts) {
    part.image?.close?.();
    part.dispose();
  }
  root.removeFromParent();
}

function modelInfo(id, stats, bytes) {
  $('.identity img').src = poster.src;
  $('.identity h3').textContent = id === 'C' ? labelFor(id) : id + '　' + names[id];
  $('.identity p').textContent = $('[data-design="' + id + '"] small').textContent;
  const list = $('#details dl');
  $('#wire-count').textContent = stats.meshes;
  list.replaceChildren();
  const rows = [
    ['ファイル', 'GLB　' + (bytes / 1e6).toFixed(2) + ' MB'],
    ['高さ（静止時）', (stats.sizeMetres[1] * 100).toFixed(1) + ' cm'],
    ['頂点', number(stats.vertices)],
    ['三角形', number(stats.triangles)],
    ['描画回数', stats.meshes + ' 回'],
    ['マテリアル', stats.materials + ' 種類'],
    ['テクスチャ', stats.textures + ' 枚'],
    ['しぐさ', stats.clips.length + ' 種類'],
  ];
  for (const [label, value] of rows) {
    const term = document.createElement('dt'),
      data = document.createElement('dd');
    term.textContent = label;
    data.textContent = value;
    list.append(term, data);
  }
}

function enable3D(value) {
  for (const el of all('#info,#wire,#clips button,#pause,#spin,#reset,.zoom button')) el.disabled = !value;
  canvas.tabIndex = value && !savedView ? 0 : -1;
}
function stills(id) {
  if (isGame()) return;
  const shop = variantFor(id) === 'C-orchard';
  $('#still-turn').src = asset(
    shop ? 'images/orchard-views.webp' : 'images/turntable-' + stillVariant(id) + '.webp'
  );
  const life = variantFor(id) === 'C-life';
  $('#still-poses').src = asset(
    shop
      ? 'images/orchard-actions.webp'
      : life
        ? 'images/life-poses.webp'
        : variantFor(id) === 'C-lite'
          ? 'images/actions-C-lite.webp'
          : 'images/actions.webp'
  );
  const label = life
    ? 'C しぐさ版の代表的な12場面'
    : (id === 'C' ? labelFor(id) : 'C 高精細版') + 'のしぐさを9種類';
  $('#still-poses').alt = label;
  $('.archive summary').textContent = label + '見る';
}

function fallback(message) {
  enable3D(false);
  $('.archive').hidden = false;
  $('.actions').hidden = true;
  $('.controls').hidden = true;
  $('#info').hidden = true;
  $('#wire').hidden = true;
  $('.explain').textContent = message;
  stills($('.choice[aria-pressed=true]').dataset.design);
  status.hidden = true;
  poster.hidden = false;
  canvas.hidden = true;
  $('.tag3d').textContent = '静止画';
  $('.hint').hidden = true;
}

function releaseModel() {
  if (!model) return;
  model.mixer.stopAllAction();
  model.mixer.uncacheRoot(model.root);
  dispose(model.root);
  model = null;
}

async function load(id, restoredTime) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  const variant = variantFor(id);
  const file = 'models/niwatchi-' + variant + '.glb';
  stage.dataset.model = '';
  stage.dataset.variant = '';
  choose('[data-quality]', id === 'C' ? $('[data-quality=' + quality + ']') : null);
  choose('.choice', $('[data-design="' + id + '"]'));
  extras.disabled = true;
  const shop = variant === 'C-orchard';
  clipButtons(shop);
  const meet = $('#meet');
  if (meet) {
    meet.href = shop ? './orchard.html' : './life.html';
    meet.textContent = shop ? 'おみせへ' : 'ふれあい';
    meet.title = shop ? 'にわっちの りんごやさん' : 'にわっちと いっしょ';
  }
  poster.src = asset('images/' + stillVariant(id) + '.webp');
  const save = $('#save');
  save.setAttribute('aria-label', labelFor(id) + ' のGLBを保存');
  save.download = file.split('/').at(-1);
  if (download) URL.revokeObjectURL(download);
  save.href = asset(file);
  if (!studio || studio.renderer.getContext().isContextLost()) {
    stills(id);
    return;
  }
  $('#info').disabled = true;
  status.hidden = false;
  status.textContent = 'にわっちを呼んでいます…';
  // Keep the previous model on screen until its replacement has parsed.
  // Its GL resources are released before rendering the replacement.
  try {
    const response = await fetch(asset(file), { signal });
    if (!response.ok) throw Error('GLB ' + response.status);
    const data = await response.arrayBuffer();
    if (signal.aborted) return;
    download = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }));
    save.href = download;
    const { scene: root, animations: clips } = await readCharacter(data, Boolean(globalThis.niwatchiFiles));
    if (signal.aborted) {
      dispose(root);
      return;
    }
    const stats = inspect(root, clips);
    modelInfo(id, stats, data.byteLength);
    const life = variant === 'C-life';
    extras.hidden = !life;
    extras.disabled = !life;
    $('.action-head h2').hidden = life;
    if (!clips.some((c) => c.name === clip)) {
      clip = 'Idle';
      restoredTime = 0;
    }
    const resume = savedView
      ? paused
        ? (poses[clip] ?? 0)
        : 0
      : (restoredTime ?? (model?.id === id ? model.action.time : 0));
    releaseModel();
    model = {
      id,
      variant,
      root,
      clips,
      mixer: new T.AnimationMixer(root),
      bounce: root.getObjectByName('Bounce'),
      feet: ['FootR', 'FootL'].map((name) => root.getObjectByName(name)),
    };
    studio.scene.add(root);
    setWire(wire);
    play(clip, resume);
    $('.archive').hidden = true;
    $('.actions').hidden = false;
    $('.controls').hidden = false;
    $('#info').hidden = false;
    $('#wire').hidden = false;
    canvas.hidden = false;
    $('.tag3d').textContent = '3D';
    $('.hint').hidden = false;
    enable3D(true);
    resize();
    draw(0);
    poster.hidden = status.hidden = true;
    stage.dataset.variant = variant;
    stage.dataset.model = id;
  } catch (e) {
    if (signal.aborted) return;
    console.warn(e);
    releaseModel();
    fallback('読み込めませんでした。モデルを選び直してください。');
  }
}

function resize() {
  if (!studio || canvas.hidden) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const lite = ['C-lite', 'C-life', 'C-orchard'].includes(model?.variant);
  const ratio = Math.min(devicePixelRatio, lite ? 1.5 : 2, (lite ? 960 : 1600) / Math.max(w, h));
  studio.renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
  dirty = true;
}

function draw(dt) {
  if (!model) return;
  if (spinning) view.yaw += dt * 22;
  if (!paused) {
    if (savedView && clip !== 'Idle' && model.action.time + dt >= model.action.getClip().duration - 0.16)
      play('Idle');
    model.mixer.update(dt);
  }
  if (model.fading && !model.fading.enabled) {
    model.fading.stop();
    model.fading = null;
  }
  const phase = Math.sin((Math.PI * model.action.time) / model.action.getClip().duration) ** 2;
  const lift = clamp(model.bounce.position.y / 106, 0, 1);
  const life = model.variant === 'C-life';
  const flying = model.variant === 'C-orchard' ? lift : clip === 'Jump' ? phase : life ? lift : 0;
  const wave = clip === 'Wave' ? Math.min(1, phase * 2.2) : 0;
  const travel = life ? model.root.children[0].position.z : 0;
  studio.ground.position.z = travel;
  studio.ground.children.forEach((p, i) => {
    p.material.opacity = [0.38, 0.48, 0.48, 0.16][i] * (1 - 0.68 * lift);
    if (i === 1 || i === 2) {
      const foot = model.feet[i - 1];
      p.position.z = life ? foot.position.z * 0.002 + 0.017 : 0.057;
      p.position.x = life ? foot.position.x * 0.002 : i === 1 ? -0.13 : 0.13;
      if (life) p.material.opacity *= 1 - 0.75 * clamp(foot.position.y / 21, 0, 1);
    }
  });
  const { yaw, pitch, zoom } = view;
  const aspect = canvas.width / canvas.height;
  const comparing = !$('#original').hidden;
  const narrow = canvas.clientWidth < 430 && !comparing;
  const focus = clamp((zoom - 1) * 0.88, 0, 1);
  const shop = model.variant === 'C-orchard' && !comparing;
  const span = Math.max(
    (savedView ? 725 : comparing ? 775 : shop ? (narrow ? 845 : 790) : narrow ? 718 : 764) + 108 * flying,
    (comparing ? 644 : 630) / aspect
  );
  // Centre on the face as the user zooms in. At high elevations the model
  // projects lower, so keep the leaf tips and feet inside the turntable.
  const cx =
    (64 - 37 * wave - 26 * flying - 70 * focus) * Math.cos((yaw * Math.PI) / 180) -
    500 * travel * Math.sin((yaw * Math.PI) / 180);
  const cy =
    (savedView
      ? 298
      : comparing
        ? 300
        : shop
          ? 295
          : narrow
            ? clamp(canvas.clientHeight * 0.75 + 5, 258, 283)
            : 267) +
    60 * flying +
    103 * focus;
  studio.frame(yaw, pitch, span / zoom, cx, cy);
  studio.draw();
  if (wire) {
    // Use a depth-tested second pass so the hidden half of the mesh stays
    // behind its surface. Override only while drawing; never alter GLB data.
    const { renderer, scene, ground } = studio;
    topology.opacity = clamp((0.23 * canvas.height * zoom) / 500, 0.17, 0.46);
    renderer.autoClear = false;
    ground.visible = false;
    scene.overrideMaterial = topology;
    try {
      studio.draw();
    } finally {
      ground.visible = true;
      scene.overrideMaterial = null;
      renderer.autoClear = true;
    }
  }
  dirty = false;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = previousTime ? Math.min(0.15, (now - previousTime) / 1000) : 0;
  previousTime = now;
  if (visible && !document.hidden && !details.open && (dirty || spinning || !paused)) draw(dt);
}

function spin(value) {
  spinning = value;
  $('#spin').setAttribute('aria-pressed', value);
  if (value) $('.hint').classList.add('faded');
}
function zoomTo(value) {
  view.zoom = clamp(value, 0.65, 2.75);
  $('#percent').textContent = Math.round(view.zoom * 100) + '%';
  if (view.zoom !== 1) $('.hint').classList.add('faded');
  dirty = true;
}
function turn(dx, dy) {
  spin(false);
  view.yaw += dx;
  view.pitch = clamp(view.pitch + dy, -15, 72);
  $('.hint').classList.add('faded');
  dirty = true;
}
function reset() {
  Object.assign(view, defaults);
  spin(false);
  zoomTo(1);
}
function expand(value) {
  stage.classList.toggle('theatre', value);
  const el = $('#expand');
  el.title = value ? '元の大きさに戻す' : '大きく見る';
  el.setAttribute('aria-label', el.title);
  el.setAttribute('aria-pressed', value);
  el.querySelector('i').innerHTML = symbol(value ? 'shrink' : 'expand');
  for (const node of all('.mast,.settings,.actions,.archive')) node.inert = value;
  resize();
}

function chooseModel(id, restoredTime) {
  if (!stage.dataset.model || stage.dataset.variant !== variantFor(id)) return load(id, restoredTime);
}
// The play route temporarily borrows the same renderer. The viewer's pose,
// framing and quality stay in memory only for the duration of the exercise.
const puzzle = $('.puzzle');
const game = counting(puzzle, (name) => {
  setPause(motionPreference.matches);
  play(name, paused ? poses[name] : 0);
});
function route() {
  const playing = isGame();
  if (playing === Boolean(savedView)) return;
  if (stage.classList.contains('theatre')) expand(false);
  if (details.open) details.close();
  puzzle.hidden = !playing;
  document.body.classList.toggle('playing', playing);
  pointers.clear();
  document.title = playing ? 'にわっちと かずあそび ｜ 数の庭' : viewerTitle;
  canvas.tabIndex = playing || !model ? -1 : 0;
  canvas.setAttribute('aria-label', playing ? 'いっしょに かぞえる にわっち' : modelLabel);
  if (playing) {
    savedView = {
      id: $('.choice[aria-pressed=true]').dataset.design,
      quality,
      clip,
      paused,
      at: model?.action.time ?? 0,
      view: { ...view },
      spinning,
      wire,
      comparing: !$('#original').hidden,
      background: stage.dataset.bg,
    };
    if (savedView.comparing) $('#compare').click();
    reset();
    setWire(false);
    stage.dataset.bg = 'garden';
    quality = 'lite';
    chooseModel('C');
    game.start();
    $('#question').focus({ preventScroll: true });
  } else {
    const previous = savedView;
    savedView = null;
    loadPhotos();
    Object.assign(view, previous.view);
    zoomTo(previous.view.zoom);
    spin(previous.spinning);
    setWire(previous.wire);
    if (previous.comparing) $('#compare').click();
    stage.dataset.bg = previous.background;
    quality = previous.quality;
    setPause(previous.paused);
    play(previous.clip, previous.at);
    chooseModel(previous.id, previous.at);
    $('#try').focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
  resize();
}
for (const el of all('.choice')) el.onclick = () => chooseModel(el.dataset.design);
for (const el of all('[data-quality]'))
  el.onclick = () => {
    quality = el.dataset.quality;
    chooseModel('C');
  };
extras.onchange = () => {
  if (!extras.value || model?.variant !== 'C-life') return;
  setPause(false);
  play(extras.value);
};
for (const el of all('[data-clip]'))
  el.onclick = () => {
    choose('[data-clip]', el);
    setPause(false);
    play(el.dataset.clip);
  };
for (const el of all('.swatch'))
  el.onclick = () => {
    choose('.swatch', el);
    stage.dataset.bg = el.dataset.color;
    $('#bg-label').textContent = el.title;
  };
$('#pause').onclick = () => setPause(!paused);
$('#info').onclick = () => details.showModal();
details.onclick = (e) => {
  if (e.target === details) {
    const r = details.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      details.close();
  }
};
$('#wire').onclick = () => setWire(!wire);
$('#compare').onclick = () => {
  const figure = $('#original');
  figure.hidden = !figure.hidden;
  stage.classList.toggle('comparing', !figure.hidden);
  $('#compare').setAttribute('aria-pressed', !figure.hidden);
  resize();
};
$('#expand').onclick = () => expand(!stage.classList.contains('theatre'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && savedView && !playOnly) location.hash = 'viewer';
  else if (e.key === 'Escape' && !details.open && stage.classList.contains('theatre')) expand(false);
});
$('#spin').onclick = () => spin(!spinning);
$('#reset').onclick = reset;
$('#in').onclick = () => zoomTo(view.zoom + 0.15);
$('#out').onclick = () => zoomTo(view.zoom - 0.15);
$('#percent').onclick = () => zoomTo(1);
canvas.addEventListener('keydown', (e) => {
  if (savedView || e.ctrlKey || e.metaKey || e.altKey) return;
  const keys = {
    ArrowLeft: () => turn(-15, 0),
    ArrowRight: () => turn(15, 0),
    ArrowUp: () => turn(0, 8),
    ArrowDown: () => turn(0, -8),
    Home: reset,
    '+': $('#in').onclick,
    '=': $('#in').onclick,
    '-': $('#out').onclick,
  };
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    keys[e.key]();
  }
});
canvas.addEventListener(
  'wheel',
  (e) => {
    if (savedView || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoomTo(view.zoom * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -150, 150) * 0.0016));
  },
  { passive: false }
);
canvas.addEventListener('pointerdown', (e) => {
  if (savedView || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  spin(false);
});
function distance() {
  const [[x, y], [a, b]] = [...pointers.values()];
  return Math.hypot(a - x, b - y);
}
canvas.addEventListener('pointermove', (e) => {
  const last = pointers.get(e.pointerId);
  if (!last) return;
  const gap = pointers.size === 2 ? distance() : 0;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (gap > 1) zoomTo((view.zoom * distance()) / gap);
  else if (pointers.size === 1) {
    const scale = 310 / Math.max(280, Math.min(canvas.clientWidth, canvas.clientHeight));
    turn((last[0] - e.clientX) * scale, (e.clientY - last[1]) * scale * 0.55);
  }
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  canvas.addEventListener(event, (e) => pointers.delete(e.pointerId));
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  request?.abort();
  releaseModel();
  stage.dataset.model = stage.dataset.variant = '';
  fallback('3D表示を一時停止しています。');
});
canvas.addEventListener('webglcontextrestored', () => load($('.choice[aria-pressed=true]').dataset.design));
enable3D(false);
setPause(paused);
try {
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }))
    throw Error('WebGL 2');
  studio = newStage(canvas);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  }).observe(stage);
  requestAnimationFrame(frame);
} catch {
  fallback('この環境では3D表示に必要な WebGL 2 が使えないため、画像で表示しています。');
}
window.addEventListener('hashchange', route);
if (isGame()) route();
else {
  loadPhotos();
  load('C');
}
