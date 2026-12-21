// Small, locally drawn controls. Each pictogram also has a text label.
import { gestures } from './orchard/gestures.js';
const paths = {
  Ask: '<path fill="#fde7a1" d="M4 3h16q2 0 2 2v10q0 2-2 2h-6l-6 5 1-5H4q-2 0-2-2V5q0-2 2-2Z" stroke="#89532c"/><path stroke="#89532c" stroke-width="2.8" d="M7 10h.01M12 10h.01M17 10h.01"/>',
  Ten: '<rect x="1" y="6" width="22" height="12" rx="2" fill="#daf09e" stroke="#2f804d"/><path stroke="#2f804d" stroke-width="1.2" d="M1 12h22M5 6v12M10 6v12M14 6v12M19 6v12"/>',
  back: '<path d="M20 12H4L11 5M4 12L11 19"/>',
  split: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M12 4v16M3 16l4-4 5 5M16 9h1M16 13h1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5m-1.5 0h3"/><circle cx="12" cy="7.6" r=".55" fill="currentColor"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  rotate:
    '<path d="M14 6c5 .48 8 2.54 8 5s-4.6 5-10 5S2 13.54 2 11c0-1.7 1.68-3.18 4.5-4.12M9 12l4 4-4 4"/><path d="M11 4h.01"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1.3 7M4 4v6h6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  pan: '<path d="M2 11h20M6 7l-4 4 4 4m12-8 4 4-4 4"/>',
  layers: '<path fill="#9fd49a" d="M2 7.5l10-5 10 5-10 5z"/><path d="M2 12.5l10 5 10-5M2 17l10 5 10-5"/>',
  check: '<path d="M5 12.5l4.4 4.4L19 7" stroke-width="3"/>',
  palette:
    '<path fill="#ffdb96" d="M12 3A9 9 0 0 0 12 21c2 0 3-1 3-2.4 0-1.2-2-2.4-.6-3.8 1.7-1.7 6.6 1 6.6-4C21 6.7 16.8 3 12 3Z"/><path d="M7 11h.1M10 7.5h.1m4.2 0h.1M17.3 10h.1" stroke-width="2.8"/>',
  wire: '<path d="M12 2.2 21 7v10l-9 5-9-5V7Z M3 7l9 5 9-5m-9 5v10M3 17l9-15 9 15M3 17l18 0" stroke-width="1.55"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  pause:
    '<rect x="5" y="3" width="5" height="18" rx="2" fill="currentColor" stroke="none"/><rect x="14" y="3" width="5" height="18" rx="2" fill="currentColor" stroke="none"/>',
  play: '<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  paw: '<g fill="#ffcca6" stroke="#9b603d" stroke-width="1.65"><ellipse cx="4.2" cy="10" rx="2" ry="2.7" transform="rotate(-20 4 10)"/><ellipse cx="9" cy="5.8" rx="2" ry="2.8"/><ellipse cx="15" cy="5.8" rx="2" ry="2.8"/><ellipse cx="19.8" cy="10" rx="2" ry="2.7" transform="rotate(20 20 10)"/><path d="M6 16q6-10 12 0q3 6-3 5l-3-.8-3 .8q-6 1-3-5Z"/></g>',
};
const actions = {
  Idle: [
    'ひとやすみ',
    '#377551',
    '<path fill="#8dcf73" d="M17 20Q3 23 4 10Q17 7 17 20"/><path fill="#d1e981" d="M17 17Q16 5 31 5Q31 19 17 17"/><path d="M17 28q-2-11 7-17M17 21l-6-6M9 31q9-6 18 0"/>',
  ],
  Blink: [
    'まばたき',
    '#6461a0',
    '<path d="M5 12Q17 27 30 12M10 17l-4 5M18 19v6m8-8 4 5" stroke-width="3"/><path fill="#cfb4f7" d="M26 2q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5Z"/>',
  ],
  Wave: [
    '手をふる',
    '#a46425',
    '<path fill="#ffd274" d="M17 32Q8 31 7 24L4 12Q5 8 8 11l3 7L9 6q.5-4 4-2l3 12-1-12q2-4 4-1l2 13 1-8q2-3 4 0l-1 13 4-5q4-2 4 2l-6 10q-3 5-10 4Z"/><path d="M30 4q3 2 3 6M3 26q1 5 5 7"/>',
  ],
  Jump: [
    'やったね！',
    '#ae6c18',
    '<path fill="#ffcf4f" d="m18 3 4.8 9 10 1.5-7.4 7 1.8 10-9.2-4.7L9 31l1.7-10.5-7.6-7L13 12Z"/><path d="M14 17v1m8-1v1m-6.5 3q2.5 3 5 0M6 4v4M4 6h4m22 20v5m-2.5-2.5h5"/>',
  ],
  Tilt: [
    '首かしげ',
    '#a9515a',
    '<g transform="rotate(13 18 18)"><path fill="#ffacaf" d="M9 10c0-11 19-11 19 0 0 7-7 7-7 12h-7c-.5-9 7-8 7-12 0-4-6-4-6 .4Z"/><circle cx="17.5" cy="29" r="3.25" fill="#ffacaf"/></g>',
  ],
  Think: [
    '考える',
    '#936020',
    '<path fill="#ffe188" d="M13 26c0-6-5-5-5-13a10 10 0 1 1 20 0c0 8-5 7-5 13Z"/><path d="M14 29h8m-6 3h4m-2-7v-9l-3-3m3 3 3-3M2 14h2m28 0h2M3 5l2 2m26 0 2-2"/>',
  ],
  Walk: [
    '歩く',
    '#437e80',
    '<g fill="#8dceca" transform="rotate(18 18 18)"><path d="M6 15Q1 6 9 5q6 0 6 9l-2 6-6-.5Z"/><rect x="7" y="23" width="6" height="5" rx="2"/><path d="M20 19q-2-9 5-10 9 1 4 14l-7 1Z"/><rect x="23" y="27" width="6" height="5" rx="2"/></g>',
  ],
  Look: [
    '見つめる',
    '#9b5666',
    '<path fill="#ffa7b4" d="M18 31Q2 20 3 12Q5 0 18 9Q31 0 33 12Q34 20 18 31Z"/><path d="M9 13q1-3 4-2" stroke="white" stroke-width="3"/>',
  ],
  Sad: [
    'しょんぼり',
    '#517896',
    '<path fill="#acd6f4" d="M18 3Q14 9 9 16a11 11 0 1 0 18 0Z"/><path d="m13 19 2-1m8 1-2-1m-6 8q3-4 6 0"/>',
  ],
};
export function symbol(key) {
  const action = actions[key];
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    (action ? '36 36' : '24 24') +
    '" fill="none" stroke="' +
    (action ? action[1] : 'currentColor') +
    '" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">' +
    (action ? action[2] : paths[key]) +
    '</svg>'
  );
}
export function renderIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = symbol(el.dataset.icon);
  });
  clipButtons(false);
}
// Reuse the controls when switching models, preserving focus and listeners.
export function clipButtons(shop) {
  const container = document.querySelector('#clips');
  if (container.dataset.shop === String(shop)) return;
  container.dataset.shop = String(shop);
  const choices = shop ? gestures : actions;
  for (const [i, [name, [label, key]]] of Object.entries(choices).entries()) {
    const button = container.children[i] ?? document.createElement('button');
    button.type = 'button';
    button.dataset.clip = name;
    button.innerHTML = symbol(shop ? key : name) + '<span>' + label + '</span>';
    button.setAttribute('aria-pressed', String(name === 'Idle'));
    if (!button.isConnected) container.append(button);
  }
}
