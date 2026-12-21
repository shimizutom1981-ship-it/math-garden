// An isolated exercise for the character. No profile, lesson runtime, timers
// or storage. The host receives one gesture per meaningful interaction.
import { symbol } from './icons.js';

const fruit = [
  [
    'りんご',
    '<path fill="#ee634f" stroke="#a83f2a" d="M36 22C3 6 3 54 23 63Q28 66 36 63Q44 66 49 63C68 54 69 6 36 22Z"/><path stroke="#af3927" fill="#d54839" stroke-width="0" d="M15 46Q42 65 60 32Q60 59 45 62Q37 60 28 62Q20 60 15 46"/><path stroke="#7d4827" stroke-width="4" d="M37 24Q34 14 39 7"/><path fill="#87c655" stroke="#417641" d="M35 18Q33 5 17 6Q20 20 35 18Z"/><path d="M18 35Q18 26 25 26" stroke="#ffe2bf" stroke-width="5"/>',
  ],
  [
    'どんぐり',
    '<g transform="rotate(14 36 34)"><path fill="#d9853d" stroke="#894220" d="M16 29Q13 52 31 61L36 66L42 61Q59 53 56 29Z"/><path stroke="#ffe0a1" stroke-width="5" d="M23 40Q23 49 29 53"/><path stroke="#774028" stroke-width="5" d="M36 15L38 6"/><path fill="#9e6136" stroke="#754327" d="M12 31Q12 12 36 12Q60 12 60 31Q36 40 12 31Z"/><path stroke="#edb778" d="M20 24L25 29L30 24M31 18L36 23L41 18M42 24L47 29L52 24"/></g>',
  ],
  [
    'いちご',
    '<path fill="#ef5963" stroke="#a73e38" d="M36 17C-10 17 21 64 36 64S82 17 36 17Z"/><path fill="#74ae4c" stroke="#447434" d="M17 15Q26 12 31 16L36 6L41 16Q49 12 55 15L44 22L49 28L36 24L23 28L28 22Z"/><path stroke="#fff0b1" stroke-width="3.6" d="M22 34v2M36 32v2M50 34v2M29 44v2M43 44v2M36 53v2"/>',
  ],
];

export function questions(random = Math.random) {
  return [1 + Math.floor(2 * random()), 3, 4 + Math.floor(2 * random())].map((count, i) => {
    const choices = [1, 2, 3, 4, 5].filter((n) => n !== count);
    for (let n = choices.length; n > 2; n--) choices.splice(Math.floor(random() * n), 1);
    return { count, choices: [...choices, count].sort((a, b) => a - b), fruit: fruit[i] };
  });
}

export function counting(root, react) {
  const get = (selector) => root.querySelector(selector);
  const next = get('#next'),
    prompt = get('#question'),
    tray = get('#tray'),
    answers = get('#numbers');
  const labels = get('#feedback'),
    steps = get('#steps');
  let rounds, index, solved;
  function progress() {
    const stars = rounds.map((_, i) => {
      const icon = document.createElement('i');
      icon.innerHTML = symbol('Jump');
      icon.classList.toggle('earned', i < index || (i === index && solved));
      return icon;
    });
    steps.replaceChildren(...stars);
    steps.setAttribute('aria-label', 'ほし ' + (index + Number(solved)) + 'こ');
  }
  function round() {
    const {
      count,
      choices,
      fruit: [name, drawing],
    } = rounds[index];
    let marked = 0;
    solved = false;
    next.hidden = true;
    answers.hidden = false;
    root.dataset.result = 'ready';
    progress();
    get('#round').textContent = 'もんだい ' + (index + 1) + ' / ' + rounds.length;
    prompt.textContent = name + 'は いくつ？';
    labels.textContent = 'さわって かぞえてみよう';
    tray.replaceChildren();
    const mark = (item) => {
      if (item.dataset.mark) return;
      const stamp = document.createElement('b');
      stamp.textContent = String(++marked);
      item.append(stamp);
      item.dataset.mark = marked;
      item.setAttribute('aria-label', name + '、' + marked + 'こめ');
      item.setAttribute('aria-pressed', 'true');
    };
    for (let j = 0; j < count; j++) {
      const item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('aria-label', name + 'を かぞえる');
      item.setAttribute('aria-pressed', 'false');
      item.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 72 72" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' +
        drawing +
        '</svg>';
      item.onclick = () => {
        if (solved || item.dataset.mark) return;
        mark(item);
        root.dataset.result = 'ready';
        labels.textContent = marked + 'こ かぞえたよ';
        if (marked === count) react('Look');
      };
      tray.append(item);
    }
    answers.replaceChildren();
    for (const n of choices) {
      const answer = document.createElement('button');
      answer.type = 'button';
      answer.textContent = String(n);
      answer.onclick = () => {
        if (solved) return;
        if (n !== count) {
          root.dataset.result = 'retry';
          labels.textContent = marked === count ? 'ついた すうじを みてみよう' : 'もういちど かぞえてみよう';
          react('Tilt');
          return;
        }
        solved = true;
        const last = index + 1 === rounds.length;
        root.dataset.result = 'win';
        progress();
        for (const item of tray.children) mark(item);
        prompt.textContent = count + 'こ！ せいかい！';
        labels.textContent = last ? 'ぜんぶ できたね！' : 'やったね！';
        next.textContent = last ? 'もういちど あそぶ' : 'つぎへ';
        answers.hidden = true;
        next.hidden = false;
        next.focus({ preventScroll: true });
        react('Jump');
      };
      answers.append(answer);
    }
    if (index) react('Look');
  }
  function start() {
    rounds = questions();
    index = 0;
    round();
    react('Wave');
  }
  next.onclick = () => {
    if (!solved) return;
    if (++index === rounds.length) start();
    else round();
    prompt.focus({ preventScroll: true });
  };
  return { start };
}
