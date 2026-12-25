import * as T from 'three';
import { newStage } from '../studio.js';
import { readCharacter } from '../loader.js';
import { wardrobe } from './outfit.js';
const el = (id) => document.getElementById(id),
  C = FlowerCatalog;
const items = C.items.filter((i) => !i.room);
const getLook = (ids) => ids.reduce((look, id) => C.wear(look, C.get(id)), {});
const compact = location.hash.startsWith('#stage=');
if (compact) document.body.classList.add('compact');
const initial =
  compact || location.hash.startsWith('#wear=')
    ? getLook(location.hash.split('=')[1].split(','))
    : getLook(['crown', 'ballGown', 'wand']);
const message = (str) => {
  el('notice').hidden = !str;
  el('notice').textContent = str || '';
};
async function boot() {
  const canvas = el('stage'),
    stage = newStage(canvas, true);
  const bytes = Uint8Array.from(atob(el('glb').textContent.trim()), (u) => u.charCodeAt(0));
  const gltf = await readCharacter(bytes.buffer, true),
    model = gltf.scene;
  stage.scene.add(model);
  const mixer = new T.AnimationMixer(model),
    shop = wardrobe(model),
    heights = new Map();
  let yaw = 0,
    zoom = false,
    look = initial,
    selected = Object.values(initial)[0] || 'cap',
    page = 0;
  function draw() {
    const a = canvas.width / canvas.height;
    const wide = look.glow ? 850 : look.back ? 745 : 670;
    stage.frame(
      yaw,
      7,
      zoom ? Math.max(455, 440 / a) : Math.max(680, wide / a, look.glow ? 820 : 0),
      zoom ? 0 : look.back || look.glow ? 0 : 26,
      zoom ? 360 : 302
    );
    shop.grip();
    stage.draw();
    el('degrees').textContent = Math.round(yaw) + '°';
    el('yaw').value = Math.round(yaw);
  }
  function resize() {
    const r = canvas.getBoundingClientRect(),
      ratio = Math.min(2, window.devicePixelRatio || 1);
    stage.renderer.setSize(Math.round(r.width * ratio), Math.round(r.height * ratio), false);
    draw();
  }
  function pose(key) {
    mixer.stopAllAction();
    const clip = T.AnimationClip.findByName(gltf.animations, key),
      action = mixer.clipAction(clip);
    action.play();
    action.time = clip.duration * ({ Tilt: 0.46, Wave: 0.36, Bravo: 0.48 }[key] ?? 0.08);
    mixer.update(0);
    document
      .querySelectorAll('[data-pose]')
      .forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.pose === key));
    draw();
  }
  const slot = el('slot'),
    search = el('search');
  const normalize = (s) =>
    s.replace(/\s/g, '').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  function filtered() {
    const q = normalize(search.value);
    return items.filter(
      (i) =>
        (slot.value === '' || i.slot === slot.value) && normalize(i.name + C.series[i.series]).includes(q)
    );
  }
  function tile(item, mini) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.item = item.id;
    button.setAttribute('aria-label', item.name);
    button.setAttribute('aria-pressed', mini ? item.id === selected : item.id === look[item.slot]);
    button.innerHTML = FlowerArt.icon(item.id);
    if (!mini) button.append(item.name);
    button.onclick = () => {
      selected = item.id;
      if (mini) {
        slot.value = item.slot;
        search.value = '';
        page = Math.floor(filtered().indexOf(item) / 9);
        render();
        return;
      }
      change(item);
    };
    return button;
  }
  function render() {
    const list = filtered(),
      last = Math.max(0, Math.ceil(list.length / 9) - 1);
    page = Math.min(last, page);
    el('shelf').replaceChildren(...list.slice(page * 9, page * 9 + 9).map((i) => tile(i, false)));
    if (!list.length) el('shelf').innerHTML = '<p>見つかりません。種類や名前を変えてね。</p>';
    el('page').textContent = page + 1 + ' / ' + (last + 1);
    el('total').textContent = list.length + ' 点';
    el('prev').disabled = page === 0;
    el('next').disabled = page === last;
    el('worn').replaceChildren(...Object.values(look).map((id) => tile(C.get(id), true)));
    const on = Object.values(look).includes(selected);
    el('name').textContent = C.get(selected).name;
    el('toggle').textContent = on ? 'はずす' : 'つける';
    el('lift').disabled = !on;
    el('offset').textContent = el('lift').value = heights.get(selected) ?? 0;
    el('clear').disabled = !Object.keys(look).length;
  }
  function fit() {
    for (const part of shop.parts()) {
      part.userData.baseY ??= part.position.y;
      part.position.y = part.userData.baseY + (heights.get(part.userData.id) || 0);
    }
    draw();
  }
  async function apply(next) {
    look = C.clean(next);
    render();
    try {
      if (!(await shop.wear(look))) return;
      fit();
      message('');
    } catch (e) {
      message('装備を表示できませんでした。別のアイテムを選んでください。');
      console.error(e);
      throw e;
    }
  }
  function change(item) {
    const next = { ...look };
    if (next[item.slot] === item.id) delete next[item.slot];
    else C.wear(next, item);
    return apply(next);
  }
  slot.add(new Option('すべての種類', ''));
  for (const s of C.wearSlots) slot.add(new Option(C.categories[s], s));
  slot.value = C.get(selected).slot;
  page = Math.max(0, Math.floor(filtered().findIndex((i) => i.id === selected) / 9));
  slot.onchange = () => {
    page = 0;
    render();
  };
  search.oninput = () => {
    if (search.value) slot.value = '';
    page = 0;
    render();
  };
  el('prev').onclick = () => {
    page--;
    render();
  };
  el('next').onclick = () => {
    page++;
    render();
  };
  el('toggle').onclick = () => change(C.get(selected));
  el('clear').onclick = () => apply({});
  el('random').onclick = () => {
    const series = Object.keys(C.series);
    const set = C.groups[series[Math.floor(Math.random() * series.length)]].filter((i) => !i.room);
    const next = {};
    for (const key of [Math.random() < 0.25 ? 'suit' : 'dress', 'hat', 'bow', 'hand', 'back']) {
      if (key === 'hat' && next.suit) continue;
      const pool = set.filter((i) => i.slot === key);
      if (pool.length) C.wear(next, pool[Math.floor(Math.random() * pool.length)]);
    }
    selected = Object.values(next)[0];
    slot.value = C.get(selected).slot;
    search.value = '';
    page = Math.floor(filtered().findIndex((i) => i.id === selected) / 9);
    apply(next);
  };
  el('lift').oninput = (e) => {
    heights.set(selected, +e.target.value);
    el('offset').textContent = e.target.value;
    fit();
  };
  el('photo').onclick = () => {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'niwatchi.png';
    link.click();
  };
  document.querySelectorAll('[data-pose]').forEach((b) => (b.onclick = () => pose(b.dataset.pose)));
  el('zoom').onclick = () => {
    zoom = !zoom;
    el('zoom').textContent = zoom ? '全身' : '拡大';
    draw();
  };
  el('yaw').oninput = (e) => {
    yaw = +e.target.value;
    draw();
  };
  el('reset').onclick = () => {
    yaw = 0;
    draw();
  };
  let start = null;
  canvas.onpointerdown = (e) => {
    start = [e.clientX, yaw];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!start) return;
    yaw = Math.min(180, Math.max(-180, start[1] - (e.clientX - start[0]) * 0.55));
    draw();
  };
  canvas.onlostpointercapture = () => (start = null);
  new ResizeObserver(resize).observe(canvas);
  resize();
  pose('Idle');
  await apply(initial);
  if (compact && window.parent !== window) window.parent.postMessage('wardrobe-ready', '*');
  if (WARDROBE_QA) {
    const { attach } = await import('./probe.js');
    attach({
      shop,
      model,
      gltf,
      mixer,
      pose,
      stage,
      items,
      canvas,
      apply,
      view: (deg) => {
        yaw = deg;
        draw();
      },
    });
  }
}
boot().catch((e) => {
  console.error(e);
  message('3D表示には WebGL 2 対応のブラウザが必要です。');
});
