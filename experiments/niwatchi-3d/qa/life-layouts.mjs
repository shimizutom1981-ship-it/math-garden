// Layout stress case. Use five items and an extra-wide prompt, including an icon.
import assert from 'node:assert/strict';
export const sizes = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
  [480, 736],
  [560, 720],
  [600, 900],
  [610, 810],
  [700, 780],
  [768, 1024],
  [800, 600],
  [810, 600],
  [820, 610],
  [900, 600],
  [920, 1080],
  [1000, 760],
  [1024, 768],
  [1200, 720],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1600, 900],
  [1920, 1080],
  [2560, 1080],
  [568, 320],
  [627, 340],
  [640, 360],
  [667, 375],
  [700, 400],
  [740, 360],
  [780, 360],
  [844, 390],
  [851, 393],
  [912, 412],
  [960, 450],
  [1000, 500],
  [720, 480],
  [640, 480],
  [1024, 540],
  [1024, 560],
  [430, 540],
  [530, 540],
  [480, 320],
];
export async function layouts(page) {
  for (const quiz of [false, true]) {
    if (quiz) await page.click('[data-act=lesson]');
    // Let the greeting finish before replacing it with the widest test label.
    await page.waitForSelector('body[data-cue=idle]');
    await page.evaluate((quiz) => {
      const tray = document.querySelector('#tray');
      if (quiz) while (tray.children.length < 5) tray.append(tray.firstChild.cloneNode(true));
      document.querySelector('#words span').textContent = quiz
        ? 'さわると すうじが つくよ'
        : 'あはは！ くすぐったい';
      document.querySelector('#words i').innerHTML = document.querySelector('[data-art=heart]').innerHTML;
    }, quiz);
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      const result = await page.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const out = [];
        const quiz = document.body.classList.contains('quiz'),
          t = rect('#words'),
          r = rect('#screen'),
          header = rect('header');
        for (const el of document.querySelectorAll('a,button,h1,#words,#question,.puzzle,#dock')) {
          const box = el.getBoundingClientRect();
          if (!box.width) continue;
          if (
            box.left < -1 ||
            box.right > innerWidth + 1 ||
            box.top < 0 ||
            box.bottom > innerHeight + 1 ||
            el.scrollWidth > el.clientWidth + 2
          )
            out.push(
              'clip ' +
                (el.id || el.dataset.act || el.className || el.innerText) +
                ' ' +
                Math.round(box.right) +
                ' ' +
                el.scrollWidth +
                '/' +
                el.clientWidth
            );
          if (el.tagName === 'BUTTON' && (box.height < 39 || box.width < 39))
            out.push('small ' + (el.id || el.innerText));
        }
        if (rect('.brand').right > rect('nav').left + 1) out.push('mast');
        const pic = quiz ? rect('.puzzle') : rect('#dock');
        if (t.y < header.bottom && t.x < header.x + rect('.brand').width + 5)
          out.push('touch header ' + Math.round(t.y - header.bottom));
        if (t.right > pic.x && t.bottom > pic.top && t.left < pic.right)
          out.push('dock bubble ' + Math.round(t.right - pic.x));
        if (t.left < r.left + r.width * 0.71 && t.bottom > r.top + 0.04 * r.height)
          out.push('ear bubble ' + Math.round(t.bottom - r.top));
        if (r.x + r.width * 0.079 < 0) out.push('tip');
        if (
          r.x + r.width * 0.86 > pic.x &&
          r.y + r.height * 0.96 > pic.y &&
          r.left + r.width * 0.08 < pic.right
        )
          out.push('model dock ' + Math.round(r.bottom - pic.y));
        if (pic.top < header.bottom - 1) out.push('touch header panel');
        return out;
      });
      assert.deepEqual(result, [], (quiz ? 'Lesson' : 'Pet') + ' ' + w + '×' + h + ' ' + result.join(', '));
    }
  }
  console.log('Pet and counting layouts passed at ' + sizes.length + ' viewport sizes.');
}
