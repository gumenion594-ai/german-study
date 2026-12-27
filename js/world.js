// The town of Kleinbach: map, collisions and all the pixel art, drawn in code.
const T = 16, MW = 42, MH = 30;
const solid = Array.from({ length: MH }, () => new Array(MW).fill(false));
const block = (x, y, w = 1, h = 1) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (solid[j]) solid[j][i] = true; };
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Fixed pseudo-random numbers, so the town looks the same every time.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Adds a dark outline around a drawn sprite.
function outline(c, col = [44, 30, 46]) {
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), s = im.data.slice();
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 200;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) im.data.set([...col, 255], (y * w + x) * 4);
  g.putImageData(im, 0, 0);
  return c;
}
function sprite(w, h, draw, line = true) {
  const c = newCanvas(w, h), g = c.getContext('2d');
  draw((col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g);
  return line ? outline(c) : c;
}

// ---- People -------------------------------------------------------------
const LOOKS = {
  player: { hair: '#6b3a1e', skin: '#f2c39b', top: '#f2b200', top2: '#cf8f00', legs: '#2f4a7a', bag: '#c23b2e' },
  krause: { hair: '#8d8d92', skin: '#efc3a0', top: '#24437c', top2: '#1a3260', legs: '#1b2a49', hat: '#c4302b', beard: '#a9a9ad' },
  oma: { hair: '#e6e3ea', skin: '#f3cbab', top: '#9c4a86', top2: '#7b3569', legs: '#7b3569', bun: true, skirt: true, glasses: true },
  vogel: { hair: '#d98b3a', skin: '#f5cda8', top: '#ffffff', top2: '#d9dbe4', legs: '#4a6fa5', bun: true, skirt: true, cap: '#ffffff' },
  yilmaz: { hair: '#26201f', skin: '#d19a6c', top: '#3c8a4c', top2: '#2b6a3a', legs: '#4a3a30', beard: '#26201f' },
  lena: { hair: '#c5402f', skin: '#f6d2b4', top: '#3aa0a8', top2: '#287b83', legs: '#3b3550', long: true },
  karl: { hair: '#7a4b2a', skin: '#eeb98f', top: '#7a5a3a', top2: '#5d4229', legs: '#39424e', hat: '#4c6b3c', beard: '#7a4b2a' },
};
const cache = {};
function person(who, dir = 'down', f = 0) {
  const key = who + dir + f;
  if (cache[key]) return cache[key];
  const o = LOOKS[who];
  return cache[key] = sprite(18, 26, r => {
    const side = dir === 'left' || dir === 'right', back = dir === 'up';
    const L = f === 1 ? -1 : 0, R = f === 2 ? -1 : 0;
    // legs
    if (o.skirt) { r(o.legs, 4, 17, 10, 5); r('#3a2a2a', 5, 22, 3, 2 + L); r('#3a2a2a', 10, 22, 3, 2 + R); }
    else { r(o.legs, 5, 18, 3, 5 + L); r(o.legs, 10, 18, 3, 5 + R); r('#3a2a2a', 5, 22 + L, 3, 2); r('#3a2a2a', 10, 22 + R, 3, 2); }
    // body, shaded on the right
    r(o.top, 4, 12, 10, 7); r(o.top2, 11, 12, 3, 7);
    r(o.top, 2, 12, 2, 5 - R); r(o.top2, 14, 12, 2, 5 - L);
    r(o.skin, 2, 17 - R, 2, 2); r(o.skin, 14, 17 - L, 2, 2);
    if (o.bag) back ? (r(o.bag, 5, 12, 8, 6), r('#8e2a20', 5, 16, 8, 2)) : (r(o.bag, 5, 12, 1, 5), r(o.bag, 12, 12, 1, 5));
    if (who === 'krause' && !back) { r('#ffd23f', 8, 13, 1, 1); r('#ffd23f', 8, 15, 1, 1); }
    if (who === 'yilmaz' && !back) r('#f0e6d0', 5, 14, 8, 5);
    // head
    r(o.skin, 4, 3, 10, 9);
    if (o.long) r(o.hair, 3, 4, 12, 11);
    if (o.long && !back) r(o.skin, 5, 5, 8, 7);
    r(o.hair, 4, 2, 10, 3); r(o.hair, 3, 3, 1, 5); r(o.hair, 14, 3, 1, 5);
    if (back) r(o.hair, 4, 3, 10, 7);
    else if (side) {
      const l = dir === 'left';
      r(o.hair, l ? 9 : 4, 3, 5, 6); r('#2c1e2e', l ? 6 : 11, 7, 1, 2);
      if (o.beard) r(o.beard, l ? 4 : 7, 10, 7, 2);
    } else {
      r('#2c1e2e', 6, 7, 1, 2); r('#2c1e2e', 11, 7, 1, 2);
      r('#e79a80', 5, 9, 1, 1); r('#e79a80', 12, 9, 1, 1);
      if (o.glasses) { r('#5b6f9a', 5, 6, 3, 1); r('#5b6f9a', 10, 6, 3, 1); r('#5b6f9a', 8, 7, 2, 1); }
      if (o.beard) { r(o.beard, 4, 10, 10, 2); r(o.skin, 8, 10, 2, 1); } else r('#b5574a', 8, 10, 2, 1);
    }
    if (o.bun) r(o.hair, 7, 0, 4, 3);
    if (o.cap) r(o.cap, 5, 1, 8, 2);
    if (o.hat) { r(o.hat, 4, 1, 10, 3); r('#1d1a22', 3, 4, 12, 1); }
  });
}

// ---- Things -------------------------------------------------------------
const tree = (hue = 0) => sprite(34, 44, (r, g) => {
  const [d, m, l] = [['#2f6b3a', '#43904a', '#6cb65a'], ['#3c6e2f', '#5b9a3c', '#8cc152']][hue];
  r('#6d4526', 14, 32, 6, 11); r('#8c5c34', 14, 32, 2, 11);
  const blob = (c, x, y, s) => { g.fillStyle = c; for (let j = -s; j <= s; j++) { const w = Math.round(Math.sqrt(s * s - j * j)); g.fillRect(x - w, y + j, w * 2, 1); } };
  blob(d, 17, 24, 11); blob(d, 10, 22, 8); blob(d, 24, 22, 8); blob(d, 17, 13, 11);
  blob(m, 15, 21, 9); blob(m, 9, 20, 6); blob(m, 16, 11, 9); blob(l, 12, 9, 4); blob(l, 8, 18, 3); blob(l, 18, 18, 3);
});
const fir = () => sprite(26, 44, r => {
  r('#5d3b22', 11, 36, 4, 7);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 14; j++) {
    const w = Math.round((j + 2 + i * 3) * 0.62), y = 2 + i * 10 + j;
    r('#24573f', 13 - w, y, w * 2, 1); r('#37795a', 13 - w, y, Math.max(1, w - 1), 1);
  }
});
const THINGS = {
  tree: tree(0), tree2: tree(1), fir: fir(),
  bench: sprite(30, 18, r => { r('#a5652f', 2, 3, 26, 3); r('#a5652f', 2, 7, 26, 3); r('#c98445', 2, 3, 26, 1); r('#7d4a20', 2, 11, 26, 2); r('#3b3b44', 4, 12, 2, 5); r('#3b3b44', 24, 12, 2, 5); }),
  bike: sprite(26, 20, (r, g) => {
    g.strokeStyle = '#33333c'; g.lineWidth = 1.6;
    for (const x of [6, 20]) { g.beginPath(); g.arc(x, 13, 4.6, 0, 7); g.stroke(); }
    r('#2a78c8', 6, 12, 7, 2); r('#2a78c8', 9, 6, 2, 7); r('#2a78c8', 10, 6, 8, 2); r('#2a78c8', 17, 5, 2, 8); r('#2a78c8', 13, 8, 2, 5); r('#33333c', 7, 4, 5, 2); r('#33333c', 16, 3, 5, 2);
  }),
  cat: sprite(20, 14, r => { r('#e58a35', 5, 6, 11, 6); r('#c46d20', 8, 6, 2, 3); r('#c46d20', 12, 6, 2, 3); r('#e58a35', 2, 4, 6, 6); r('#e58a35', 2, 2, 2, 2); r('#e58a35', 6, 2, 2, 2); r('#2c1e2e', 3, 7, 1, 1); r('#2c1e2e', 6, 7, 1, 1); r('#fff', 4, 9, 2, 1); r('#e58a35', 15, 10, 4, 2); }),
  dog: sprite(22, 18, r => { r('#b98a58', 6, 8, 11, 5); r('#b98a58', 13, 3, 7, 7); r('#7d5631', 13, 3, 2, 6); r('#2c1e2e', 17, 5, 1, 1); r('#2c1e2e', 19, 7, 1, 1); r('#fff', 14, 10, 3, 3); r('#b98a58', 6, 13, 2, 4); r('#b98a58', 14, 13, 2, 4); r('#b98a58', 4, 4, 2, 6); r('#c4302b', 13, 10, 5, 1); }),
  duck: sprite(16, 14, r => { r('#f7f4ee', 4, 7, 9, 4); r('#d8d3c8', 6, 9, 6, 2); r('#2f8a55', 2, 2, 5, 5); r('#f0a020', 0, 4, 2, 2); r('#111', 4, 3, 1, 1); r('#f7f4ee', 12, 5, 2, 3); }),
  boat: sprite(28, 18, r => { r('#c4302b', 2, 8, 24, 4); r('#96221e', 4, 12, 20, 4); r('#f3efe6', 2, 7, 24, 1); r('#8a5a30', 9, 8, 2, 3); r('#8a5a30', 17, 8, 2, 3); }),
  mailbox: sprite(14, 24, r => { r('#6b6f78', 6, 13, 2, 10); r('#ffcc00', 2, 2, 10, 11); r('#d9a400', 9, 2, 3, 11); r('#1c1c20', 4, 4, 6, 1); r('#1c1c20', 4, 7, 5, 3); }),
  sign: sprite(38, 26, (r, g) => { r('#7b8088', 7, 14, 2, 11); r('#7b8088', 29, 14, 2, 11); r('#1c1c20', 1, 2, 36, 14); r('#ffcc00', 2, 3, 34, 12); for (const [x, w] of [[6, 3], [10, 5], [16, 2], [19, 6], [26, 5]]) r('#1c1c20', x, 6, w, 3); r('#1c1c20', 11, 11, 16, 1); }),
  lamp: sprite(10, 32, r => { r('#2f3440', 4, 8, 2, 22); r('#2f3440', 3, 28, 4, 3); r('#ffe9a0', 3, 3, 4, 5); r('#2f3440', 2, 1, 6, 2); }),
  suitcase: sprite(14, 13, r => { r('#8a4f2c', 1, 4, 12, 8); r('#5f341b', 3, 4, 1, 8); r('#5f341b', 10, 4, 1, 8); r('#d8b070', 6, 7, 2, 2); r('#5f341b', 5, 2, 4, 2); }),
  fountain: sprite(38, 40, r => { r('#8d929c', 2, 24, 34, 13); r('#b5bac4', 2, 23, 34, 4); r('#4aa7d8', 5, 25, 28, 4); r('#8fd3f0', 8, 26, 10, 1); r('#8d929c', 16, 9, 6, 17); r('#b5bac4', 16, 9, 2, 17); r('#b5bac4', 11, 11, 16, 3); r('#7a7f89', 11, 14, 16, 1); r('#b5bac4', 17, 4, 4, 5); r('#777c86', 6, 30, 1, 6); r('#777c86', 18, 30, 1, 6); r('#777c86', 30, 30, 1, 6); }),
  stall: sprite(52, 44, r => {
    r('#7a4a26', 3, 10, 3, 32); r('#7a4a26', 46, 10, 3, 32);
    for (let i = 0; i < 8; i++) { const c = i % 2 ? '#fff' : '#d23a32'; r(c, 2 + i * 6, 2, 6, 9); r(i % 2 ? '#dcdce4' : '#a82a25', 2 + i * 6, 9, 6, 3); }
    r('#9a6234', 2, 28, 48, 14); r('#c0854c', 2, 28, 48, 2); r('#7d4d27', 2, 35, 48, 1);
    for (const [c, l, x] of [['#d3342c', '#f28a7a', 5], ['#7fb23a', '#c5e07a', 20], ['#e0365a', '#ff94a8', 35]]) { r('#e3bd84', x - 1, 26, 13, 6); for (let i = 0; i < 6; i++) { const a = x + (i % 3) * 4, b = 23 + (i > 2) * 3; r(c, a, b, 3, 3); r(l, a, b, 1, 1); } }
  }),
  table: sprite(50, 30, r => { r('#fff', 2, 9, 46, 9); r('#dfe3ee', 2, 15, 46, 4); r('#7a4a26', 5, 19, 3, 9); r('#7a4a26', 42, 19, 3, 9); r('#5c3420', 18, 3, 13, 8); r('#f4e3d0', 18, 3, 13, 2); r('#ffd23f', 21, 0, 1, 3); r('#ffd23f', 24, 0, 1, 3); r('#ffd23f', 27, 0, 1, 3); r('#c98a44', 5, 7, 9, 4); r('#d3342c', 35, 8, 3, 3); r('#d3342c', 39, 8, 3, 3); r('#d3342c', 37, 5, 3, 3); }),
};

// ---- Buildings ----------------------------------------------------------
// Half-timbered house, gable to the front. x, y, w, h are the footprint in tiles.
function house(r, x, y, w, h, o) {
  const X = x * T, W = w * T, base = (y + h) * T, wall = o.wall || 34, top = base - wall, mid = X + W / 2, rise = o.rise || Math.round(W * 0.52);
  const beam = o.beam || '#5b3423';
  r('rgba(35,40,60,.22)', X + 4, base - 3, W + 5, 6);                 // cast shadow
  if (o.chimney !== 0) { r('#8d4a3a', mid + W * 0.2, top - rise * 0.9, 7, rise * .7); r('#b86450', mid + W * 0.2, top - rise * 0.9, 3, rise * .7); }
  r(o.plaster, X, top, W, wall); r(o.shade, X + W - 7, top, 7, wall); // walls
  for (let j = 0; j < rise; j++) {                                    // gable and roof edge
    const half = (j / rise) * (W / 2), yy = top - rise + j;
    r(o.plaster, mid - half, yy, half * 2, 1); r(o.shade, mid + half * .72, yy, half * .28, 1);
    r(o.roof, mid - half - 7, yy, 8, 1); r(o.roofDark, mid + half - 1, yy, 8, 1);
    if (j % 4 === 3) { r(o.roofDark, mid - half - 6, yy, 6, 1); }
  }
  r('#8a8078', X - 1, base - 5, W + 2, 5);                            // stone foot
  if (beam !== 'none') {
    for (const bx of [X, X + W - 3, X + Math.round(W * .32), X + Math.round(W * .66)]) r(beam, bx, top, 3, wall - 5);
    r(beam, X, top - 1, W, 3); r(beam, X, top + 16, W, 2);
    const q = Math.round(rise * .48); r(beam, mid - W * .26, top - q, W * .52, 2); r(beam, mid - 1, top - rise + 4, 3, rise - 4);
    for (let i = 0; i < 14; i++) { r(beam, X + 3 + i, top + 18 + i * .7, 2, 2); r(beam, X + W - 5 - i, top + 18 + i * .7, 2, 2); }
    for (let i = 0; i < q - 2; i++) { r(beam, mid - W * .2 + i * .5, top - i, 2, 1); r(beam, mid + W * .2 - i * .5, top - i, 2, 1); }
  }
  const win = (wx, wy) => { r('#fff', wx - 1, wy - 1, 11, 11); r('#4a7fae', wx, wy, 9, 9); r('#a7d8ef', wx, wy, 4, 4); r('#fff', wx + 4, wy, 1, 9); r('#fff', wx, wy + 4, 9, 1);
    r(o.shutter, wx - 5, wy - 1, 4, 11); r(o.shutter, wx + 10, wy - 1, 4, 11); r('#7a4a26', wx - 2, wy + 10, 13, 3); for (let i = 0; i < 4; i++) r(i % 2 ? '#ffd1dc' : '#e2364f', wx - 1 + i * 3, wy + 8, 3, 3); };
  win(X + W * .5 - 4, top - Math.round(rise * .36));
  win(X + W * .16 - 3, top + 5); win(X + W * .84 - 6, top + 5);
  const dx = Math.round(mid - 7);                                      // door
  r('#3b2418', dx - 1, base - 24, 16, 24); r(o.door, dx, base - 23, 14, 23); r('rgba(0,0,0,.22)', dx + 7, base - 23, 1, 23); r('#a7d8ef', dx + 3, base - 20, 3, 6); r('#a7d8ef', dx + 9, base - 20, 3, 6); r('#ffd23f', dx + 11, base - 10, 1, 2);
  r('#b9b0a5', dx - 2, base - 1, 18, 3);
  if (o.shop) { for (let i = 0; i < W / 8; i++) r(i % 2 ? '#fff' : o.shop, X + i * 8, top + 1, 8, 8); r('rgba(0,0,0,.2)', X, top + 9, W, 2); }
  block(x, y, w, h);
}
function church(r, x, y) {
  const X = x * T, base = (y + 4) * T;
  r('rgba(35,40,60,.22)', X + 4, base - 3, 5 * T + 6, 6);
  r('#efe9dc', X, base - 44, 80, 44); r('#cfc6b6', X + 68, base - 44, 12, 44);
  for (let j = 0; j < 26; j++) { r(j % 4 === 3 ? '#4b5a72' : '#5f718d', X - 4 + j * .7, base - 44 - j, 88 - j * 1.4, 1); }
  const tx = X + 26; r('#f8f3e8', tx, base - 92, 28, 92); r('#d6cdbd', tx + 20, base - 92, 8, 92);
  for (let j = 0; j < 40; j++) { const w = 16 * Math.pow(1 - j / 40, .8); r(j % 4 === 3 ? '#4b5a72' : '#5f718d', tx + 14 - w, base - 92 - j, w, 1); r('#4b5a72', tx + 14, base - 92 - j, w, 1); }
  r('#ffd23f', tx + 13, base - 142, 2, 11); r('#ffd23f', tx + 10, base - 139, 8, 2);
  r('#3b3140', tx + 7, base - 86, 14, 14); r('#fff', tx + 8, base - 85, 12, 12); r('#1c1c20', tx + 13, base - 83, 1, 6); r('#1c1c20', tx + 13, base - 79, 5, 1);
  r('#4a7fae', tx + 9, base - 62, 10, 16); r('#e2b13c', tx + 9, base - 62, 5, 5); r('#c4553d', tx + 14, base - 56, 5, 5);
  r('#4a2d1c', tx + 6, base - 26, 16, 26); r('#7a4a26', tx + 7, base - 25, 14, 25); r('#4a2d1c', tx + 13, base - 25, 2, 25);
  for (const wx of [X + 8, X + 62]) { r('#fff', wx - 1, base - 34, 10, 20); r('#4a7fae', wx, base - 33, 8, 18); r('#e2b13c', wx, base - 27, 4, 4); }
  r('#8a8078', X - 1, base - 4, 27, 4); r('#8a8078', X + 54, base - 4, 27, 4);
  block(x, y, 5, 4);
}
function station(r, g) {
  const X = 5 * T, base = 24 * T, W = 7 * T;
  r('rgba(35,40,60,.22)', X + 4, base - 3, W + 5, 6);
  r('#b8573f', X, base - 44, W, 44); r('#96432f', X + W - 8, base - 44, 8, 44);
  for (let j = 0; j < 44; j += 4) for (let i = (j % 8) ? 4 : 0; i < W - 4; i += 9) r('#a44a35', X + i, base - 44 + j, 5, 1);
  for (let j = 0; j < 22; j++) r(j % 4 === 3 ? '#3f4a5c' : '#55637a', X - 5 + j * .6, base - 44 - j, W + 10 - j * 1.2, 1);
  r('#fff', X + 27, base - 60, 58, 14); r('#0a4ea2', X + 28, base - 59, 56, 12);
  g.fillStyle = '#fff'; g.font = '700 10px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('Kleinbach', X + 56, base - 50);
  for (const wx of [8, 26, 76, 94]) { r('#fff', X + wx - 1, base - 33, 12, 18); r('#4a7fae', X + wx, base - 32, 10, 16); r('#a7d8ef', X + wx, base - 32, 4, 8); r('#fff', X + wx, base - 25, 10, 1); }
  r('#3b2418', X + 45, base - 32, 22, 32); r('#2f6b4a', X + 46, base - 31, 20, 31); r('#24533a', X + 56, base - 31, 1, 31); r('#a7d8ef', X + 49, base - 27, 5, 9); r('#a7d8ef', X + 59, base - 27, 5, 9);
  r('#8a8078', X - 1, base - 4, 46, 4); r('#8a8078', X + 67, base - 4, 46, 4);
  block(5, 21, 7, 3);
}
const TRAIN = sprite(236, 40, r => {
  for (let c = 0; c < 2; c++) { const x = 2 + c * 118;
    r('#e9ebef', x, 4, 114, 24); r('#d5222b', x, 18, 114, 9); r('#a8161f', x, 27, 114, 4); r('#c3c7cf', x, 4, 114, 3); r('#33333c', x + 6, 31, 102, 3);
    for (let i = 0; i < 6; i++) if (i !== 1 && i !== 4) { r('#2b3546', x + 6 + i * 18, 9, 13, 8); r('#7fa9c4', x + 6 + i * 18, 9, 5, 4); } else { r('#f5f6f8', x + 7 + i * 18, 8, 11, 22); r('#2b3546', x + 9 + i * 18, 10, 7, 8); }
    for (const w of [12, 24, 82, 94]) { r('#55555f', x + w, 32, 8, 6); r('#9a9aa6', x + w + 2, 34, 3, 2); }
  }
  r('#33333c', 116, 24, 4, 4);
});

// ---- Ground (drawn once) ------------------------------------------------
const isRiver = x => x >= 30 && x <= 32;
function paintGround() {
  const c = newCanvas(MW * T, MH * T), g = c.getContext('2d'), r = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  r('#7fbf5a', 0, 0, c.width, c.height);
  for (let i = 0; i < 2600; i++) { const x = rnd() * c.width, y = rnd() * c.height; r(rnd() < .5 ? '#71b04f' : '#92cd6a', x, y, 2, 1); if (rnd() < .3) r('#5f9d43', x, y - 1, 1, 2); }
  for (let i = 0; i < 190; i++) { const x = rnd() * c.width, y = rnd() * c.height; r(['#fff', '#ffd23f', '#f08aa8'][i % 3], x, y, 2, 2); r('#5f9d43', x, y + 2, 1, 2); }
  const cobble = (x, y, w, h) => { r('#a99f98', x * T, y * T, w * T, h * T); for (let j = 0; j < h * 2; j++) for (let i = -1; i < w * 2; i++) { const px = Math.max(x * T, x * T + i * 8 + (j % 2 ? 4 : 0)), pw = Math.min(7, (x + w) * T - px); if (pw > 0) { r(rnd() < .3 ? '#c9bfb4' : rnd() < .5 ? '#d6cdc1' : '#cfc5b9', px, y * T + j * 8, pw, 7); r('#e2dacf', px, y * T + j * 8, pw - 1, 1); } } };
  const dirt = (x, y, w, h) => { r('#c9a56b', x * T, y * T, w * T, h * T); r('#dcbd86', x * T, y * T + 2, w * T, h * T - 5); for (let i = 0; i < w * h * 4; i++) r(rnd() < .5 ? '#c9a56b' : '#ead0a0', x * T + rnd() * (w * T - 3), y * T + 2 + rnd() * (h * T - 6), 3, 1); };
  dirt(0, 13, 9, 2); dirt(33, 13, 9, 2); dirt(36, 8, 2, 9); dirt(2, 9, 5, 1); dirt(3, 10, 1, 3);
  cobble(24, 13, 6, 2); cobble(9, 9, 15, 9); cobble(24, 9, 3, 1); cobble(13, 18, 3, 6); cobble(7, 9, 2, 1);
  // river with banks
  r('#b99a62', 29 * T + 12, 0, 3 * T + 8, c.height); r('#3f97cc', 30 * T, 0, 3 * T, c.height); r('#58b0dd', 30 * T + 6, 0, 3 * T - 12, c.height);
  for (let y = 0; y < c.height; y += 3) { r('#8a7450', 29 * T + 12 + rnd() * 3, y, 2, 2); r('#8a7450', 33 * T + rnd() * 3, y, 2, 2); }
  for (let x = 30; x < 33; x++) for (let y = 0; y < MH; y++) if (y !== 13 && y !== 14) block(x, y);
  // bridge
  r('rgba(20,50,80,.35)', 30 * T, 15 * T, 3 * T, 6); r('#9a6234', 29 * T + 8, 13 * T - 2, 4 * T, 2 * T + 4);
  for (let x = 29 * T + 8; x < 33 * T + 8; x += 6) { r('#b97c45', x, 13 * T, 5, 2 * T); r('#cf9458', x, 13 * T, 1, 2 * T); }
  // platform and rails
  r('#b7b3b0', 0, 24 * T, 29 * T, 3 * T); for (let x = 0; x < 29 * T; x += 12) { r('#c8c5c2', x, 24 * T, 11, 11); r('#c0bcb9', x, 24 * T + 12, 11, 11); r('#c8c5c2', x, 24 * T + 24, 11, 9); }
  r('#fff', 0, 26 * T + 2, 29 * T, 2); r('#7d7a7a', 0, 26 * T + 10, 29 * T, 6);
  r('#8b7f76', 0, 27 * T, c.width, 2 * T); for (let i = 0; i < 700; i++) r(rnd() < .5 ? '#a2968c' : '#74695f', rnd() * c.width, 27 * T + rnd() * 31, 2, 2);
  for (let x = 0; x < c.width; x += 10) r('#5f4433', x, 27 * T + 8, 5, 19); r('#d4d7dd', 0, 27 * T + 11, c.width, 2); r('#d4d7dd', 0, 27 * T + 22, c.width, 2);
  block(0, 26, MW, 4); block(29, 24, 1, 2);
  return c;
}
let ground;
// Buildings are separate sprites, so you can walk behind roofs.
const buildings = [];
const addBuilding = (y, draw) => { const c = newCanvas(MW * T, MH * T), g = c.getContext('2d'); draw((col, x, yy, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(yy), Math.round(w), Math.round(h)); }, g); buildings.push({ c, y: y * T }); };
function buildWorld() {
  ground = paintGround();
  const red = { roof: '#cf5a3c', roofDark: '#a8432c' }, brown = { roof: '#a85a3a', roofDark: '#85432a' };
  addBuilding(9, (r, g) => {
    house(r, 1, 6, 5, 3, { plaster: '#dfeaf2', shade: '#b9cbd9', shutter: '#3a6ea5', door: '#3a6ea5', ...brown });
    house(r, 7, 6, 5, 3, { plaster: '#fbf3e6', shade: '#dccdb6', shutter: '#8a5a30', door: '#8a5a30', shop: '#e08a2c', ...red });
    g.fillStyle = '#5b3423'; g.fillRect(7 * T + 17, 9 * T - 49, 46, 11); g.fillStyle = '#ffe9b8'; g.font = '700 9px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('Bäckerei', 7 * T + 40, 9 * T - 41);
    church(r, 14, 5);
    house(r, 21, 6, 6, 3, { plaster: '#ffd95e', shade: '#e3b136', shutter: '#2f7d4f', door: '#2f7d4f', ...red });
  });
  addBuilding(20, r => house(r, 1, 17, 5, 3, { plaster: '#f6d9cf', shade: '#dab3a6', shutter: '#7d3a4a', door: '#7d3a4a', ...red }));
  addBuilding(23, r => { house(r, 17, 20, 5, 3, { plaster: '#fff', shade: '#d6d6de', shutter: '#4a7a3a', door: '#6a3a22', ...brown }); house(r, 23, 20, 5, 3, { plaster: '#cfe3cb', shade: '#a9c6a6', shutter: '#9a4a2a', door: '#9a4a2a', ...red }); });
  addBuilding(24, station);
}

// ---- Fixed decoration ---------------------------------------------------
const props = [];
const prop = (kind, x, y, w = 1) => { props.push({ kind, x, y, w }); block(x, y, w, 1); };
for (let x = 0; x < 42; x += 2) if (!isRiver(x) && !isRiver(x + 1)) { prop(x % 4 ? 'fir' : 'tree', x, 1 + (x % 6 ? 0 : 1), 1); }
[[0, 10], [0, 15], [0, 21], [2, 22], [7, 19], [11, 19], [28, 8], [28, 16], [28, 11], [40, 6], [34, 5], [38, 5], [41, 10], [40, 17], [34, 20], [38, 22], [41, 21], [36, 24], [33, 24], [40, 25], [12, 4], [20, 4]].forEach(([x, y], i) => prop(['tree', 'tree2', 'fir'][i % 3], x, y));
[[9, 10], [23, 11], [9, 17], [23, 17], [2, 24], [26, 24]].forEach(([x, y]) => prop('lamp', x, y));
for (let x = 0; x < 42; x++) block(x, 0);

// ---- People and things you can visit ------------------------------------
const ENTITIES = [
  { id: 'krause', name: 'Herr Krause', role: 'Stationmaster', x: 13, y: 24 },
  { id: 'oma', name: 'Oma Hilde', role: 'Your grandma', x: 25, y: 9 },
  { id: 'vogel', name: 'Frau Vogel', role: 'Baker', x: 11, y: 9 },
  { id: 'yilmaz', name: 'Herr Yilmaz', role: 'Greengrocer', x: 20, y: 14, reach: 2 },
  { id: 'lena', name: 'Lena', role: 'Hilde’s neighbour', x: 38, y: 11 },
  { id: 'karl', name: 'Onkel Karl', role: 'Your uncle', x: 8, y: 24, hidden: true },
  ...[['brunnen', 'fountain', 15, 13, 2, 1], ['fahrrad', 'bike', 12, 10, 1], ['briefkasten', 'mailbox', 21, 10, 1], ['katze', 'cat', 6, 11, 1], ['schild', 'sign', 16, 24, 2],
    ['bank', 'bench', 38, 9, 2], ['hund', 'dog', 35, 16, 1], ['baum', 'tree2', 34, 11, 1], ['ente', 'duck', 31, 17, 1, 2], ['boot', 'boat', 31, 21, 1, 2],
    ['bruecke', null, 30, 12, 1, 1], ['fluss', null, 31, 9, 1, 2]].map(([word, kind, x, y, w, reach]) => ({ id: word, word, kind, x, y, w, reach })),
];
ENTITIES.forEach(e => { e.w = e.w || 1; e.reach = e.reach || 1; if (!e.hidden && e.id !== 'bruecke' && e.id !== 'fluss') block(e.x, e.y, e.w); });
block(19, 15, 3); block(15, 12, 2);
