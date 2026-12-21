import { landscape } from '../life/glade.js';
// A scalloped canvas awning above the same valley as the free-play scene.
// Painted at layout time. No per-frame texture uploads.
export function paintShop(canvas, { w, h, box, roof, side }) {
  const floor = box.y + box.h * 0.92;
  // Keep the grass under the paws even on tall, narrow phones.
  const height = side ? h : Math.min(h, floor * 1.25);
  landscape(
    canvas,
    w,
    height,
    box.x + box.w * 0.5,
    floor,
    side ? Math.min(w * 0.16, box.x + box.w * 0.16) : Infinity
  );
  canvas.style.height = height + 'px';
  const g = canvas.getContext('2d');
  g.setTransform(canvas.width / w, 0, 0, canvas.height / height, 0, 0);
  const oval = (x, y, rx, ry, col, a = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  };
  const stroke = (line, col, width) => {
    g.strokeStyle = col;
    g.lineWidth = width;
    g.stroke(new Path2D(line));
  };
  const fill = (line, col) => {
    g.fillStyle = col;
    g.fill(new Path2D(line));
  };
  const blend = (grad, ...colors) => {
    colors.forEach((col, i) => grad.addColorStop(i / (colors.length - 1), col));
    return grad;
  };
  const scale = Math.min(height, w);
  function apple(x, y, r, tilt) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(r / 24, r / 24);
    stroke('M1 -18 Q3 -27 -1 -48', '#6e5129', 4);
    oval(14, -28, 17, 7, '#216638', -0.37);
    oval(15, -30, 14, 5, '#88b82d', -0.32);
    const skin = blend(
      g.createRadialGradient(-12, -9, 2, -2, -2, 28),
      '#fff5ad',
      '#ff9c60',
      '#ed4837',
      '#bb3430'
    );
    fill('M0 -15C-33 -30 -28 22 -9 22Q0 19 9 22C28 22 34 -30 0 -15Z', skin);
    oval(-12, -8, 4, 6, '#fff4c0bb', 0.59);
    g.restore();
  }
  // Branches at the edges stay out of the playing area.
  const unit = Math.min(0.22 * w, 0.31 * height);
  for (const sign of [-1, 1]) {
    if (sign === 1 && side) continue;
    g.save();
    g.translate(sign < 0 ? 0 : w, roof - 0.03 * height);
    g.scale((-sign * unit) / 150, unit / 150);
    stroke('M-5 104 Q86 109 166 -18M45 93L49 112', '#835328', 9);
    for (let i = 0; i < 13; i++) {
      const x = -18 + i * 14,
        y = 112 - 0.0049 * x * x;
      oval(x, y - 25, 32, 19, ['#256c46', '#37884a', '#66a93f'][i % 3], i % 2 ? 0.51 : -0.58);
      oval(x - 5, y - 31, 22, 11, i % 2 ? '#edf95745' : '#c3ef6544', i % 2 ? 0.51 : -0.58);
    }
    apple(42, 140, 23, 0.15);
    apple(106, 75, 19, -0.29);
    apple(142, 33, 15, 0.28);
    g.restore();
  }
  function flower(x, y, r, turn) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(r / 12, r / 12);
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      oval(0, -8, 4.7, 7, '#fffbe0');
    }
    oval(0, 0, 5.6, 5.6, '#ffb827');
    g.restore();
  }
  if (side)
    for (let i = 0; i < 12; i++) {
      const x = (i < 6 ? 0.015 * (i + 0.1) : 0.805 + (i - 6) * 0.037) * w,
        y = h * (0.961 - 0.056 * Math.sin(i * 4));
      flower(x, y, scale * (0.009 + (i % 3) * 0.0075), i);
    }
  // A narrow beam under the valance, with trim stitched through the fabric.
  const step = w / Math.max(6, Math.round(w / Math.max(54, Math.min(101, roof * 1.18))));
  const dip = Math.min(roof * 0.34, step * 0.36);
  const y = roof - dip;
  g.fillStyle = blend(g.createLinearGradient(0, 0, 0, roof), '#824f2b', '#9e5f30', '#e88d42');
  g.fillRect(0, 0, w, y);
  for (let i = 0; i * step < w - 0.5; i++) {
    const left = i * step;
    const band = i % 2;
    const outline = new Path2D();
    outline.moveTo(left, -1);
    outline.lineTo(left + step + 0.6, -1);
    outline.lineTo(left + step + 0.6, y);
    outline.bezierCurveTo(left + step * 0.97, y + dip * 1.33, left + step * 0.03, y + dip * 1.33, left, y);
    outline.closePath();
    g.save();
    g.shadowColor = '#69370844';
    g.shadowBlur = 6;
    g.shadowOffsetY = 5;
    g.fillStyle = band ? '#a93732' : '#d9934f';
    g.translate(0, 4);
    g.fill(outline);
    g.restore();
    g.fillStyle = blend(
      g.createLinearGradient(0, 0, 0, roof),
      ...(band ? ['#d44736', '#ef5744', '#fd7057', '#ed5144'] : ['#ffdbab', '#fff0c8', '#fff6db', '#fbe5b4'])
    );
    g.fill(outline);
    g.save();
    g.clip(outline);
    g.fillStyle = blend(
      g.createLinearGradient(left, 0, left + step, 0),
      '#7e471419',
      '#ffffff0d',
      '#ffffff23',
      '#7e471415'
    );
    g.fillRect(left, 0, step, roof);
    g.translate(0, -6);
    g.setLineDash([3, 4]);
    g.strokeStyle = band ? '#ffe8b797' : '#d9a56896';
    g.lineWidth = 1.6;
    g.stroke(outline);
    g.restore();
  }
}
