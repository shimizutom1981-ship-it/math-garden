import { sizes } from './life-layouts.mjs';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const tests = [
  ...sizes,
  [320, 640],
  [360, 740],
  [362, 568],
  [375, 812],
  [390, 680],
  [393, 852],
  [414, 896],
  [720, 690],
  [667, 340],
  [1366, 1024],
  [1180, 820],
  [1280, 800],
  [2048, 1536],
  [1080, 2400],
  [1280, 560],
];
const folders = ['count', 'add', 'take', 'ten'];
const readSizes = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const result = { issues: [], target: 1000, button: 1000, slotW: 1000, font: 1000 };
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const visible = (s) =>
          [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().height);
        for (const el of visible(
          '#shop button, #shop h1, #course, #medals, #round, .label, .label span, #speech span, h2, #counter, #status, #board, #receipt h3, #answers'
        )) {
          const r = el.getBoundingClientRect();
          const name = el.id || el.className || el.tagName;
          if (r.top < -0.6 || r.left < -0.6 || r.right > innerWidth + 0.6 || r.bottom > innerHeight + 0.6)
            result.issues.push([name, 'viewport']);
          if (el.scrollWidth - el.clientWidth > 2)
            result.issues.push([name, 'overflow-x', el.scrollWidth, el.clientWidth]);
          if (
            el.closest('#ticket') &&
            !el.classList.contains('slot') &&
            (r.right > rect('#counter').right || r.left < rect('#counter').left)
          )
            result.issues.push([name, 'paper']);
          if (el.classList.contains('slot')) {
            result.target = Math.min(result.target, r.width, r.height);
            result.slotW = Math.min(result.slotW, r.width);
            if (!el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)))
              result.issues.push([name, 'covered']);
          } else if (el.tagName === 'BUTTON') {
            result.button = Math.min(result.button, r.width, r.height);
          }
          if (el.textContent && el.id !== 'status' && el.id !== 'board')
            result.font = Math.min(result.font, parseFloat(getComputedStyle(el).fontSize));
        }
        const title = rect('h1'),
          nav = rect('nav'),
          face = rect('#keeper'),
          panel = rect('#counter'),
          bubble = rect('#speech');
        if (title.right > nav.left - 0.5) result.issues.push(['brand', 'overlap']);
        if (
          Math.min(title.bottom, nav.bottom) > bubble.top &&
          Math.max(title.left, bubble.left) < Math.min(title.right, bubble.right)
        )
          result.issues.push(['speech', 'overlap']);
        if (rect('#course').right > rect('#round').left || rect('#round').right > rect('#medals').left)
          result.issues.push(['status', 'overlap']);
        if (face.bottom > panel.top + 0.5 && face.right > panel.left + 0.5)
          result.issues.push(['actor', 'overlap', face.right - panel.left, face.bottom - panel.top]);
        if (result.target < 23.99 || result.button < 23.99) result.issues.push(['target', 'below 24']);
        if (
          document.documentElement.scrollWidth > innerWidth + 1 ||
          document.documentElement.scrollHeight > innerHeight + 1
        )
          result.issues.push(['page', 'scroll']);
        return resolve(result);
      })
    )
  );
export async function layouts(p, out) {
  const results = [],
    issues = [];
  for (const phase of ['move', 'answer', 'won', 'receipt']) {
    const actual = await p.evaluate((phase) => {
      const pick = (s) => document.querySelector(s).click();
      const place = () => pick('#crate .filled');
      const check = () => pick('#check');
      const choose = (n) =>
        [...document.querySelectorAll('#choices button')].find((el) => Number(el.textContent) === n).click();
      if (phase === 'answer') {
        place();
        place();
        check();
      }
      if (phase === 'won') choose(15);
      if (phase === 'receipt') {
        for (const [moves, answer] of [
          [4, 13],
          [1, 14],
        ]) {
          pick('#next');
          for (let i = 0; i < moves; i++) place();
          check();
          choose(answer);
        }
        pick('#next');
      }
      return document.querySelector('#shop').dataset.phase;
    }, phase);
    assert.equal(actual, phase);
    for (const [width, height] of tests) {
      await p.setViewportSize({ width, height });
      const data = await p.evaluate(readSizes);
      const item = { phase, width, height, ...data };
      if (data.issues.length) {
        issues.push(item);
        if (issues.length < 6)
          await p.screenshot({ path: out + '/layout-' + phase + '-' + width + '-' + height + '.png' });
      }
      results.push(item);
    }
  }
  await writeFile(out + '/layout.json', JSON.stringify(results, null, 2) + '\n');
  console.log(
    tests.length,
    'sizes,',
    results.length,
    'layouts. Smallest tap area side (CSS pixels):',
    Math.min(...results.map((r) => r.target)),
    Math.min(...results.map((r) => r.button)),
    'buttons.'
  );
  if (issues.length) console.error(issues.length + ' failing sizes', JSON.stringify(issues.slice(0, 3)));
  assert.equal(issues.length, 0);
}
export async function ordersCheck(p, out) {
  const rows = [];
  // Operate the public controls only. The expected answers are independently
  // specified here rather than imported from the question generator.
  const expected = [
    [
      [[3], [4], [2, 2]],
      [[2], [5], [3, 3]],
    ],
    [
      [
        [1, 3],
        [2, 5],
        [3, 3],
      ],
      [
        [3, 4],
        [2, 7],
        [4, 4],
      ],
    ],
    [
      [
        [-2, 3],
        [-3, 4],
        [-4, 0],
      ],
      [
        [-1, 3],
        [-5, 3],
        [-3, 0],
      ],
    ],
    [
      [
        [2, 15],
        [4, 13],
        [1, 14],
      ],
      [
        [3, 13],
        [2, 12],
        [4, 11],
      ],
    ],
  ];
  for (const [course, name] of folders.entries()) {
    await p.evaluate((index) => {
      document.querySelector('#courses').click();
      document.querySelectorAll('#routes button')[index].click();
    }, course);
    for (let set = 0; set < 2; set++) {
      if (set === 1) await p.evaluate(() => document.querySelector('#again').click());
      for (const [round, [amount, value]] of expected[course][set].entries()) {
        const actual = await p.evaluate(
          ([n, x]) => {
            const $ = (s) => document.querySelector(s);
            const check = (v, msg) => {
              if (!v) throw Error(msg + ' ' + $('#prompt').textContent);
            };
            const phase = () => $('#shop').dataset.phase;
            const total = () => Number($('#basket').dataset.total) + Number($('#crate').dataset.total);
            const original = total();
            check(phase() === 'move', 'move');
            const title = $('#prompt').textContent;
            $('#check').click();
            check(phase() === 'move', 'premature win');
            for (let i = 0; i < Math.abs(n); i++) {
              const selector = (n > 0 ? '#crate' : '#basket') + ' .filled:not(.fixed)';
              $(selector).click();
              check(original === total(), 'changing stock');
            }
            $('#check').click();
            if (x !== null) {
              check(phase() === 'answer', 'second step');
              if (x > 10) {
                check($('#basket strong').textContent === '10こ', 'full ten');
                check($('#crate strong').textContent === x - 10 + 'こ', 'visible remainder');
                check($('#prompt').textContent === 'かごと はこで なんこ？', 'ask about both');
              }
              const options = [...document.querySelectorAll('#choices button')];
              for (const choice of options)
                if (Number(choice.textContent) !== x) {
                  choice.click();
                  check(phase() === 'answer', 'false positive');
                }
              $('#show').click();
              if (x === 0) check($('#words').textContent.includes('0こ'), 'empty hint');
              else check(document.querySelectorAll('[aria-pressed=true].slot').length === x, 'wrong hint');
              options.find((el) => Number(el.textContent) === x).click();
            }
            check(phase() === 'won', 'no win');
            const result = $('#prompt').textContent;
            const earned = document.querySelectorAll('#medals .earned').length;
            $('#check').click();
            check(phase() === 'won', 'duplicate');
            $('#next').click();
            return { title, result, earned };
          },
          [amount, value ?? null]
        );
        assert.equal(actual.earned, round + 1);
        rows.push({ name, set, round, ...actual });
      }
      assert.equal(await p.getAttribute('#shop', 'data-phase'), 'receipt');
      assert.equal(await p.locator('#answers div').count(), 3);
      if (!set) await p.screenshot({ path: out + '/receipt-' + name + '.png' });
    }
  }
  await p.tap('#courses');
  assert.equal(await p.locator('#routes .earned').count(), 12);
  await p.screenshot({ path: out + '/collected.png' });
  await writeFile(out + '/answers.json', JSON.stringify(rows, null, 2) + '\n');
  console.log(
    rows.length,
    'orders completed including zero, missed moves, mistaken choices, hints and replays. 12 stamps.'
  );
}
