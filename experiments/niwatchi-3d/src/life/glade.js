// Paint once per layout, in CSS pixels. The clear patch follows the actor's
// feet, even when the lesson takes the right side of a wide screen.
export function landscape(canvas, w, h, cx, ground, edgeWidth = Infinity) {
  const ratio = Math.min(devicePixelRatio, 2, 2350 / Math.max(w, h));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const c = canvas.getContext('2d', { alpha: false });
  c.scale(canvas.width / w, canvas.height / h);
  let seed = 14754;
  const roll = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const s = Math.min(h, w * 1.2),
    oak = Math.min(w * 0.27, h * 0.38);
  const horizon = Math.min(h * 0.61, ground - h * 0.197);
  function colors(g, stops) {
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }
  const gradient = (y, b, ...stops) => colors(c.createLinearGradient(0, y, 0, b), stops);
  function glow(x, y, rx, ry, start, end) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, start);
    g.addColorStop(1, end);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function oval(x, y, rx, ry, color, a = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    c.fill();
  }
  function path(d, color, stroke, weight) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(p);
    }
  }
  function local(x, y, scale, angle, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = gradient(0, horizon, '#65c8dc', '#a0e5e8', '#e2f7dc', '#fff3bf');
  c.fillRect(0, 0, w, h);
  glow(cx - s * 0.23, horizon * 0.38, s * 0.82, h * 0.55, '#fffdd489', '#fffed800');
  for (let j = 0; j < 7; j++) {
    const x = w * ((j + 0.5) / 7 + 0.07 * roll()),
      y = horizon * (0.24 + roll() * 0.48);
    const r = s * (0.036 + roll() * 0.058);
    c.save();
    c.globalAlpha = 0.45 + roll() * 0.38;
    const col = gradient(y - r, y, '#fffef9', '#f9ffec', '#fbfff357');
    for (let i = 0; i < 10; i++)
      oval(
        x + (roll() - 0.5) * r * 3.8,
        y - r * 0.16,
        r * (0.34 + roll() * 0.57),
        r * (0.23 + roll() * 0.62),
        col
      );
    oval(x, y, r * 2.86, r * 0.156, col);
    c.restore();
  }
  // Undulating layers of woodland with fine, distant poplars.
  for (let l = 0; l < 3; l++) {
    const y0 = horizon - s * (0.193 - 0.082 * l);
    const hue = ['#85cebf', '#74c4a5', '#72b78b'][l];
    const yOf = (x) =>
      y0 + s * (0.044 * Math.cos((7 * x) / w + 2.8 * l) + 0.024 * Math.sin((14 * x) / w + 4 * l));
    const col = gradient(y0 - s * 0.1, horizon + s * 0.04, hue, '#cbecad');
    c.beginPath();
    c.moveTo(-5, horizon + s * 0.1);
    for (let i = 0; i <= 100; i++) c.lineTo((i * w) / 100, yOf((i * w) / 100));
    c.lineTo(w + 5, horizon + s * 0.1);
    c.fillStyle = col;
    c.fill();
    for (let x = 0; x < w + s * 0.07; x += s * (0.013 + 0.032 * roll())) {
      const y = yOf(x),
        r = s * (0.012 + 0.033 * roll());
      oval(x, y, r * 0.77, r * (l === 1 ? 1 + roll() * 1.8 : 1), col);
      oval(x - 0.36 * r, y + 0.1 * r, r * 0.8, r * 0.8, col);
    }
  }
  c.fillStyle = gradient(horizon, h, '#cbe991', '#b5e080', '#a3d874', '#74c479', '#52a875');
  c.fillRect(0, horizon, w, h);
  glow(cx, ground, s * 0.66, s * 0.32, '#ffffad', '#fffcab00');
  glow(w * 0.64, horizon, w * 0.55, s * 0.21, '#fffad699', '#f9ffca00');
  // Clumps of tiny blades, leaf shadows and sun spots.
  for (let i = 0; i < 460; i++) {
    const x = roll() * w,
      p = roll(),
      y = horizon + (h - horizon) * p;
    const r = s * (0.003 + 0.013 * p) * (0.35 + roll());
    oval(x, y, r * (1.7 + roll() * 4), r * 0.44, roll() < 0.5 ? '#4b9f5815' : '#fffcc744', -0.07);
  }
  const wide = w / h > 1.12;
  const homeX = wide ? w * 0.805 : w * 0.906;
  const homeY = horizon - s * 0.018;
  function fence(x, y, count, dir) {
    local(x, y, s / 920, 0, () => {
      c.scale(dir, 1);
      path('M0 -7L' + count * 32 + ' -13 M0 -19L' + count * 32 + ' -25', null, '#9d925d', 6);
      for (let i = 0; i < count; i++)
        local(i * 32, (-6 * i) / count, 0.88 + 0.12 * roll(), (roll() - 0.5) * 0.13, () => {
          path('M-6 5V-31L0 -38L6 -31V5Z', '#b9945a');
          path('M-4 -2V-31L0 -38L5 -32V-4Z', '#f3d999');
          oval(0, -20, 1.3, 1.3, '#ad8445');
        });
    });
  }
  if (wide) fence(w * 0.092, horizon + 4, Math.max(3, Math.floor((w / s) * 5)), 1);
  // A tiny round door under a leafy roof, tucked behind the clearing.
  if (wide) {
    local(homeX, homeY, s / 885, 0, () => {
      oval(-7, 5, 101, 13, '#6ca65f66');
      path('M-20 4Q-3 18 -69 27T-97 58Q-59 40 -13 33T12 4Z', '#f6e397');
      path('M-46 1Q-64 -73 2 -80Q60 -72 48 1Z', '#be8854');
      path('M-45 1V-44Q0 -99 43 -49V1Z', gradient(-55, 0, '#dcaa68', '#ffe4a7'));
      path('M-26 -64V-94H-13V-65Z', '#9d7155');
      path('M-67 -38Q-22 -111 7 -101Q26 -103 71 -37Q25 -45 0 -67Q-25 -43 -67 -38Z', '#9a6246');
      path(
        'M-69 -43Q-24 -116 7 -106Q28 -109 70 -42Q25 -50 1 -72Q-28 -47 -69 -43Z',
        gradient(-108, -44, '#feac55', '#e67f45', '#cb5c3c')
      );
      path('M-66 -44Q-32 -54 1 -79Q34 -50 69 -43', null, '#ffcc64', 5);
      path('M-11 0V-18C-11 -38 12 -38 12 -18V0Z', '#9a623c', '#f4bd67', 3);
      oval(5, -12, 2, 2, '#ffd358');
      for (const x of [-29, 28]) {
        oval(x, -24, 8, 9, '#a87549');
        oval(x, -24, 6, 7, '#fff8b5');
        path('M' + x + ' -31v14m-6 -7h12', null, '#c28c4f', 1.8);
      }
      oval(0, -52, 9, 9, '#c8894a');
      oval(0, -52, 6, 6, '#fff2a2');
      for (let i = 0; i < 16; i++)
        oval(
          (i % 2 ? 1 : -1) * (38 + roll() * 42),
          4,
          9 + roll() * 7,
          9 + roll() * 11,
          i % 3 ? '#72b75c' : '#9ace52'
        );
    });
    fence(homeX + (56 * s) / 885, horizon + 1, 5, 1);
  }
  for (let i = 0; i < 330; i++) {
    const x = roll() * w,
      f = roll(),
      y = horizon + (h - horizon) * f;
    const r = s * (0.002 + 0.01 * f) * (0.23 + roll());
    if (Math.abs(x - cx) < s * 0.25 && Math.abs(y - ground) < s * 0.12) continue;
    for (let j = -1; j <= 1; j++)
      oval(
        x + j * r * 0.55,
        y - r * 0.47,
        0.225 * r,
        r * (0.46 + roll() * 0.52),
        i % 2 ? '#377e4a3b' : '#ffff9c68',
        j * 0.55
      );
  }
  function foliage(x, y, r, depth) {
    const dark = ['#398967', '#39875c', '#277c5a'][depth],
      lit = ['#b3dc54', '#86cc54', '#69b85c'][depth];
    const fill = gradient(y - r, y + r, lit, dark);
    oval(x, y, r, r * 0.83, fill);
    for (let k = 0; k < 22; k++) {
      const a = k * 2.4,
        rad = r * (0.69 + 0.26 * roll()),
        sz = r * (0.19 + 0.22 * roll());
      oval(x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.76, sz, sz * 0.85, fill, a);
    }
    for (let k = 0; k < 44; k++) {
      const a = k * 2.39,
        rad = r * Math.sqrt(roll());
      const rx = r * (0.035 + roll() * 0.104);
      oval(
        x + Math.cos(a) * rad * 1.02,
        y + Math.sin(a) * rad * 0.72,
        rx,
        rx * 0.54,
        k % 4 ? '#dfff8357' : '#14735835',
        a
      );
    }
  }
  function branch(x, y, angle, size, tint) {
    local(x, y, size, angle, () => {
      path('M0 0Q21 28 28 101', null, '#407c49', 3);
      for (let i = 0; i < 6; i++)
        local(9 + i * 3, 18 + 14 * i, 1.15 - i * 0.065, i % 2 ? -1 : 0.96, () => {
          path('M0 0Q26 20 0 51Q-25 18 0 0Z', tint);
          path('M0 0Q-25 18 0 51L1 12Z', '#fffa8e42');
          path('M0 0Q1 12 0 36', null, '#eeed865f', 1.6);
        });
    });
  }
  // Left and right edges scale independently from the distant hills.
  for (const side of [1, -1]) {
    const base = horizon + s * (side === 1 ? 0.07 : 0.112);
    const edge = side === 1 ? 0 : w;
    c.save();
    c.translate(edge, 0);
    c.scale(side, 1);
    const extent = wide ? oak : oak * 0.72;
    oval(extent * 0.24, base, extent * 1.27, s * 0.047, '#5b9f6377', 0.1);
    c.save();
    c.scale(extent / 300, base / 570);
    path(
      'M-48 -5H132Q30 56 83 193Q174 198 264 66Q242 189 100 237Q16 413 113 517L205 571Q109 544 130 579Q28 534 -32 603Z',
      colors(c.createLinearGradient(-15, 0, 114, 0), ['#635039', '#91613c', '#b57b45', '#e4a652'])
    );
    path('M0 50Q69 122 17 274T70 551Q15 422 48 295T0 50M-11 400Q-20 522 24 579L-12 545Z', '#70433169');
    path('M85 236Q49 375 83 492M58 160Q37 70 64 32M92 215Q162 188 187 164', null, '#fdd2767d', 6);
    if (side === 1) {
      oval(49, 336, 22, 35, '#6f5037', 0.16);
      oval(51, 331, 16, 27, '#513b2e', 0.16);
      oval(45, 321, 6, 9, '#241b1d77', 0.16);
    }
    c.restore();
    for (let i = 0; i < 5; i++)
      foliage(
        i * extent * 0.18,
        base - s * 0.025 + roll() * s * 0.036,
        extent * (0.15 + 0.13 * roll()),
        i % 3
      );
    for (let i = 0; i < 7; i++) {
      const x = extent * (i * 0.21 - 0.03),
        y = (0.13 - (0.12 * i) / 7) * h + roll() * s * 0.035;
      foliage(x, y, extent * (0.34 + 0.15 * roll()), i % 2);
    }
    for (let i = 0; i < 5; i++)
      foliage(i * extent * 0.287, -0.017 * h, extent * (0.43 + 0.22 * roll()), i === 4 ? 1 : 2);
    for (let i = 0; i < 8; i++)
      branch(
        (i * 0.18 + 0.02) * extent,
        Math.min(h * 0.086 + roll() * s * 0.07, h * 0.056 + extent * 0.08),
        -0.27 + roll() * 0.6,
        ((0.38 + 0.65 * roll()) * extent) / 300,
        i % 2 ? '#7cbc44' : '#409657'
      );
    c.restore();
  }
  // Shafts of warm light fade before they reach the ground.
  c.save();
  c.translate(w * 0.33, 0);
  c.transform(1, 0, -0.34, 1, 0, 0);
  const ray = gradient(0, h * 0.8, '#fff7c53a', '#fffbd930', '#fff9bf00');
  for (const x of [-0.14, -0.067, -0.018, 0.06, 0.29, 0.312]) {
    c.fillStyle = ray;
    c.fillRect(x * s, 0, s * (0.018 + roll() * 0.056), h * 0.8);
  }
  c.restore();
  glow(cx, horizon - 0.13 * s, 0.55 * s, 0.5 * s, '#fffbdc7d', '#fffcc700');
  // Individual flowers at two depths, with highlights on the near petals.
  function flower(x, y, r, tint) {
    local(x, y, r / 10, (roll() - 0.5) * 0.82, () => {
      path('M0 0Q-4 11 0 29', null, '#5e9c4e', 2);
      oval(6, 16, 10, 3.7, '#6aae47', -0.64);
      oval(-7, 22, 8, 3.5, '#579946', 0.62);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        oval(6 * Math.cos(a), 6 * Math.sin(a), 6.8, 3.95, tint, a);
      }
      oval(0, 0, 5, 4.5, '#ee9935');
      oval(0, -1, 4.6, 3.8, '#ffd64f');
      oval(-1.3, -2, 1.9, 1.2, '#fff5ab');
    });
  }
  for (let i = 0; i < 119; i++) {
    const x = roll() * w,
      f = roll(),
      y = horizon + (h - horizon) * f * 0.93;
    if (Math.abs(x - cx) < s * (0.27 + f * 0.2)) continue;
    const r = s * (0.003 + 0.014 * f) * (0.48 + roll() * 0.83);
    flower(x, y, r, ['#fffde4', '#fed14b', '#fffef7', '#ff9978', '#ffc3b6'][i % 5]);
  }
  for (const side of [1, -1]) {
    const width = Math.min(w * 0.46, h * 0.67, edgeWidth);
    c.save();
    c.translate(side === 1 ? 0 : w, h);
    c.scale(side, 1);
    for (let i = 0; i < 7; i++)
      foliage(i * width * 0.126, (-0.088 + 0.022 * i + roll() * 0.06) * h, width * (0.11 + 0.08 * roll()), 2);
    for (let i = 0; i < 17; i++) {
      const f = roll(),
        x = width * f,
        y = -0.13 * h * (1 - f) + roll() * s * 0.08;
      branch(
        x,
        y,
        Math.PI + 0.7 * roll(),
        (s / 870) * (0.46 + 0.47 * roll()),
        ['#348655', '#58b95d', '#92cb43'][i % 3]
      );
      if (i < 9)
        flower(x, y - s * 0.062, s * (0.015 + 0.019 * roll()), ['#fff9dd', '#ff886d', '#ffbb52'][i % 3]);
    }
    if (wide) {
      local(width * 0.26, -h * 0.168, s / 1050, -0.21, () => {
        for (let i = 0; i < 2; i++)
          local(i * 57, i * 33, i ? 0.55 : 1, 0.36 * i, () => {
            path('M-16 20Q-32 82 0 81Q32 79 16 18Z', '#ffe9b6');
            oval(0, 17, 47, 14, '#b94f30');
            path(
              'M-48 19C-51 7 -29 -37 1 -37C32 -37 51 5 48 19Q1 30 -48 19Z',
              gradient(-37, 19, '#ff9b5a', '#ed563a')
            );
            oval(-17, -12, 11, 8, '#fff2c9', -0.52);
            oval(17, 3, 8, 8, '#ffeaca');
            oval(-33, 9, 4, 5, '#fff3c8');
          });
      });
    }
    c.restore();
  }
  for (let i = 0; i < 64; i++) {
    const x = roll() * w,
      y = (0.17 + roll() * 0.71) * h;
    glow(x, y, s * 0.012, s * 0.012, '#fffbc29a', '#ffffcb00');
    oval(x, y, s * 0.0021, s * 0.0021, '#fffecebc');
  }
}
