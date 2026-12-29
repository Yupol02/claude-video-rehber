// Pixel art örneği: 192x128 ızgara, 16 renk, 8 kare/saniye. Her piksel tam sayı koordinatta.
const PAL = ['#14090c','#2c0d17','#4a1320','#6e1a26','#97272b','#c93f2d','#ee6a3f','#f3a45a',
             '#ffe0a3','#fff6dd','#cdb694','#8b7360','#16332f','#2c6658','#5aa791','#9fdcc3'];
const PW = 192, PH = 128;
function pixelScene(f) {
  const g = new Uint8Array(PW * PH);
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) g[y * PW + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const disc = (cx, cy, rx, ry, fn) => {
    const inn = (x, y) => ((x + .5) / rx) ** 2 + ((y + .5) / ry) ** 2 <= 1;
    for (let y = -Math.ceil(ry); y < ry; y++) for (let x = -Math.ceil(rx); x < rx; x++) if (inn(x, y)) {
      const edge = !inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1) || !inn(x, y + 1);
      const c = typeof fn === 'function' ? fn(x / rx, y / ry, edge, cx + x, cy + y) : fn; if (c >= 0) set(cx + x, cy + y, c);
    }
  };
  const ball = (cx, cy, r, d, m, l, o, ry = r) => disc(cx, cy, r, ry, (u, v, e) => e ? o : (u + v < -.62 ? l : u + v > .55 ? d : m));
  const bayer = [[0, 2], [3, 1]], dith = (x, y, t) => t * 4 > bayer[y & 1][x & 1] + .5;
  // perde: kıvrımlar 3 ton
  const fold = [2,2,3,3,4,4,3,3,2,2,1,1]; const FL = 92;
  for (let y = 0; y < FL; y++) for (let x = 0; x < PW; x++) {
    let c = fold[x % 12];
    const d = Math.hypot((x - 98) / 92, (y - 50) / 62);
    if (d > .86 && (d > 1.12 || dith(x, y, (d - .86) / .26))) c = Math.max(1, c - 1);
    if (y > FL - 4) c = 1; set(x, y, c);
  }
  // zemin ve ışık havuzu
  for (let y = FL; y < PH; y++) for (let x = 0; x < PW; x++) {
    const d = Math.hypot((x - 98) / 80, (y - 111) / 15); let c = 1;
    if (d < .78) c = 3; else if (d < 1.05) c = dith(x, y, (1.05 - d) / .27) ? 3 : 2; else if (d < 1.25) c = dith(x, y, (1.25 - d) / .2) ? 2 : 1;
    if (y === FL) c = 0; set(x, y, c);
  }
  // kasa ve film kutuları
  rect(158, 88, 26, 16, 0); rect(159, 89, 24, 14, 7); rect(159, 100, 24, 3, 5); rect(159, 89, 24, 1, 8); rect(166, 93, 10, 3, 0);
  [[161, 82, 5], [162, 76, 14], [160, 70, 8]].forEach(([x, y, c]) => { rect(x, y, 21, 6, 0); rect(x + 1, y + 1, 19, 4, 11); rect(x + 1, y + 1, 19, 1, 10); rect(x + 5, y + 2, 8, 2, c); });
  // lamba
  rect(17, 34, 2, 66, 0); for (let i = 0; i < 9; i++) { set(17 - i, 100 + i / 2, 0); set(18 + i, 100 + i / 2, 0); }
  ball(19, 27, 12, 0, 1, 2, 0); disc(22, 29, 8, 8, (u, v, e) => e ? 7 : Math.hypot(u, v) < .55 ? 9 : 8);
  // gölgeler
  disc(72, 113, 25, 4, (u, v, e, x, y) => 1); disc(125, 113, 24, 4, () => 1);
  const T = [0, 0, 1, 1, 0, 0, 1, 1][f & 7], W = [0, 1, 1, 0, 0, 1, 1, 0][f & 7], blink = f === 5, clap = [6, 6, 3, 0, 6, 6, 6, 6][f & 7];
  // --- Bobin ---
  { const x = 72, y = 74 + T;
    [[-9, 0], [9, 0]].forEach(([a]) => { rect(x + a - 2, 98, 4, 11, 0); rect(x + a - 1, 99, 1, 9, 11); set(x + a + 1, 101, 11); set(x + a + 1, 104, 11); });
    ball(x - 11, 110, 8, 4, 5, 6, 0, 5); ball(x + 10, 110, 8, 4, 5, 6, 0, 5);
    const arm = (pts) => pts.forEach(([a, b]) => rect(x + a, y + b, 3, 3, 0));
    if (W) { arm([[-28, 0], [-31, -1], [-33, -3], [-35, -6], [-36, -9]]); ball(x - 35, y - 14, 5, 4, 5, 6, 0); } else { arm([[-28, 0], [-31, 0], [-34, -1], [-36, -3], [-38, -5]]); ball(x - 38, y - 10, 5, 4, 5, 6, 0); }
    arm([[25, 3], [27, 5]]); ball(x + 29, y + 11, 5, 4, 5, 6, 0);
    rect(x + 5, y - 35, 1, 11, 7); ball(x + 6, y - 37, 4, 4, 5, 6, 0);
    disc(x, y, 27, 27, (u, v, e) => e ? 0 : Math.hypot(u, v) > .9 ? (u + v < -.4 ? 9 : 11) : u + v < -.55 ? 9 : u + v > .62 ? 11 : 10 + (u + v < .28 ? -2 + 0 : 0));
    disc(x, y, 21, 21, (u, v, e) => e ? 7 : -1);
    disc(x, y, 16, 16, (u, v, e) => e ? 7 : 0);
    if (blink) { disc(x, y, 16, 16, (u, v, e) => e ? 7 : v < .3 ? (u + v < -.5 ? 9 : 8) : v < .42 ? 11 : 0); }
    else { disc(x, y, 11, 11, (u, v, e) => e ? 5 : 7); disc(x, y, 8, 8, 4); disc(x, y, 6, 6, 0); rect(x + 2, y - 6, 4, 4, 9); set(x - 4, y + 3, 11);
      disc(x, y, 16, 16, (u, v, e) => v < -.62 && !e ? 10 : v < -.55 && !e ? 11 : -1); } }
  // --- Klaket ---
  { const x = 125, y = 72 + (T ? 0 : 1);
    [-11, 11].forEach(a => { rect(x + a - 2, 97, 4, 12, 0); rect(x + a - 1, 98, 1, 10, 11); set(x + a + 1, 100, 11); set(x + a + 1, 103, 11); });
    ball(x - 13, 110, 8, 12, 13, 14, 0, 5); ball(x + 12, 110, 8, 12, 13, 14, 0, 5);
    [[-25, 5], [-27, 7], [-29, 10], [-30, 13]].forEach(([a, b]) => rect(x + a, y + b, 3, 3, 0)); ball(x - 29, y + 18, 5, 12, 13, 14, 0);
    [[22, 5], [25, 7], [27, 10], [28, 13]].forEach(([a, b]) => rect(x + a, y + b, 3, 3, 0)); ball(x + 29, y + 18, 5, 12, 13, 14, 0);
    const X = x - 23, Y = y - 12;
    for (let j = 0; j < 38; j++) for (let i = 0; i < 46; i++) { const k = (i < 1 || i > 44 ? 3 : i < 2 || i > 43 ? 2 : i < 3 || i > 42 ? 1 : 0); if (j < k || j > 37 - k) continue;
      const e = i === 0 || j === 0 || i === 45 || j === 37 || j === k || j === 37 - k; set(X + i, Y + j, e ? 0 : j < 3 || i < 3 ? 15 : j > 33 || i > 42 ? 13 : 14); }
    rect(X + 5, Y + 6, 36, 23, 13); rect(X + 6, Y + 7, 34, 21, 0); rect(X + 7, Y + 8, 7, 1, 1);
    if (f === 2) { rect(X + 13, Y + 16, 5, 2, 9); rect(X + 28, Y + 16, 5, 2, 9); } else { rect(X + 14, Y + 12, 4, 9, 9); rect(X + 28, Y + 12, 4, 9, 9); }
    set(X + 20, Y + 22, 9); set(X + 25, Y + 22, 9); rect(X + 21, Y + 23, 4, 1, 9); set(X + 4, Y + 32, 7); set(X + 41, Y + 32, 7);
    const bar = (bx, by, sl) => { for (let i = 0; i < 48; i++) { const oy = Math.round(-i * sl / 24); for (let j = 0; j < 7; j++) { const e = i === 0 || i === 47 || j === 0 || j === 6; set(bx + i, by + j + oy, e ? 0 : ((i + j) >> 2) % 3 < 1 ? 0 : ((i + j) >> 2) % 3 < 2 ? 9 : 8); } } };
    bar(X - 1, Y - 6, 0); bar(X - 1, Y - 12, clap); rect(X - 2, Y - 8, 4, 4, 0); set(X - 1, Y - 7, 7); set(X, Y - 7, 7); }
  return g;
}
function drawPixels(ctx, f) {
  const g = pixelScene(f), im = ctx.createImageData(PW, PH), P = PAL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  for (let i = 0; i < g.length; i++) { const c = P[g[i]]; im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255; }
  ctx.putImageData(im, 0, 0);
}
if (typeof module !== 'undefined') module.exports = { PAL, PW, PH, pixelScene };
