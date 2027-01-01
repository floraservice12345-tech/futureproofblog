/* =====================================================================
   TORAN ART: every picture is drawn here in code, so there are no image
   files and nothing borrowed. Helpers first, then one cover per design.
   ===================================================================== */
const f1 = n => +(+n).toFixed(1);
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
const C = (x, y, r, fill, e = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" ${e}/>`;
const B = (x, y, w, h, fill, e = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}" ${e}/>`;
const G = (t, inner, e = '') => `<g transform="${t}" ${e}>${inner}</g>`;
const U = (id, x, y, s = 1, r = 0) => `<use href="#${id}" transform="translate(${f1(x)} ${f1(y)})${r ? ` rotate(${f1(r)})` : ''}${s !== 1 ? ` scale(${s})` : ''}"/>`;
const svg = (vb, inner, cls = '', e = '') => `<svg class="${cls}" viewBox="${vb}" ${e} aria-hidden="true">${inner}</svg>`;
const seeded = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
const swing = (x, y, inner, i = 0, a = 1.6) => `<g class="sway" style="transform-origin:${f1(x)}px ${f1(y)}px;--a:${a}deg;animation-delay:${-(i * 0.7) % 5}s">${inner}</g>`;

/* n petals round a centre, as one path */
function petals(n, w, h, rot = 0, r0 = 0, tip = 0) {
  let d = ''; for (let k = 0; k < n; k++) {
    const a = (360 / n * k + rot) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), p = (x, y) => f1(x * c - y * s) + ' ' + f1(x * s + y * c);
    d += `M${p(0, -r0)}C${p(-w, -r0 - (h - r0) * .4)} ${p(-w * (1 - tip), -h)} ${p(0, -h)}C${p(w * (1 - tip), -h)} ${p(w, -r0 - (h - r0) * .4)} ${p(0, -r0)}Z`;
  } return d;
}
const marigold = (id, a, b, c, dk) => `<g id="${id}">${P(petals(13, 3.3, 10.4), a, `stroke="${dk}" stroke-width=".5"`)}${P(petals(11, 2.8, 7.9, 14), b, `stroke="${dk}" stroke-width=".4"`)}${P(petals(9, 2.2, 5.4, 5), c, `stroke="${dk}" stroke-width=".35"`)}${P(petals(6, 1.4, 3, 20), b)}</g>`;
const mango = (id, a, b) => `<g id="${id}"><path d="M0 0C9 8 8 28 0 42C-8 28 -9 8 0 0Z" fill="${a}"/><path d="M0 0C9 8 8 28 0 42Z" fill="${b}"/><path d="M0 2V38" stroke="${mix(a, '#ffffff', .35)}" stroke-width=".7"/></g>`;
const flowersDef = u => marigold(u + 'o', '#f26a0a', '#ff8a14', '#ffa62b', '#c74a00') + marigold(u + 'y', '#f7a400', '#ffbf1f', '#ffd75a', '#d17f00') + mango(u + 'l', '#1c6b42', '#2f8a55');

/* one hanging string of flowers */
function strand(u, x, y, len, i, s = .72) {
  let g = `<path d="M${x} ${y}V${y + len}" stroke="#8a4b12" stroke-width=".8"/>`, k = 0; for (let v = y + 7; v < y + len; v += 14.2 * s + 1.4, k++) g += U(u + (k % 4 === 3 ? 'y' : 'o'), x, v, s, k * 23 % 60);
  return swing(x, y, g + U(u + 'l', x, y + len - 2, .42) + C(x, y + len + 17, 2.6, '#e9b44c'), i, 1.3);
}
/* the toran itself: rope, mango leaves, marigolds */
function toranTop(u, lens = [196, 138, 92, 60], w = 400) {
  let g = '', n = 13, st = w / (n - 1);
  for (let i = 0; i < n; i++) g += swing(i * st, 6, U(u + 'l', i * st, 8, .86 + (i % 2) * .1), i, 2.2);
  lens.forEach((L, i) => { const x = 9 + i * 21; g += strand(u, x, 8, L, i) + strand(u, w - x, 8, L, i + 3); });
  g += `<path d="M-4 7H${w + 4}" stroke="#7a3d0c" stroke-width="2"/>`;
  for (let i = 0; i < n * 2 - 1; i++) g += U(u + (i % 2 ? 'o' : 'y'), i * st / 2, 7, i % 2 ? .82 : .95, i * 17);
  return g;
}
/* points along a pointed arch, evenly spaced */
function archPts(cx, w, ys, ya, n) {
  const x0 = cx - w / 2, h = ys - ya, B3 = t => { const a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3; return [a * x0 + b * x0 + c * (cx - w * .2) + d * cx, a * ys + b * (ys - h * .6) + c * (ya + h * .14) + d * ya]; };
  const S = []; for (let i = 0; i <= 80; i++) S.push(B3(i / 80));
  const D = [0]; for (let i = 1; i < S.length; i++) D.push(D[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const out = []; for (let k = 0, j = 0; k <= n; k++) { const T = D[80] * k / n; while (j < 80 && D[j] < T - 1e-6) j++; out.push(S[j]); }
  return out;
}
function archPath(cx, w, yb, ys, ya, n = 5, cusp = true) {
  const L = archPts(cx, w, ys, ya, n), Rr = L.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y]); let d = `M${f1(cx - w / 2)} ${yb}V${ys}`, p = L[0];
  for (const q of [...L.slice(1), ...Rr]) { const r = f1(Math.hypot(q[0] - p[0], q[1] - p[1]) * .54); d += cusp ? `A${r} ${r} 0 0 1 ${f1(q[0])} ${f1(q[1])}` : `L${f1(q[0])} ${f1(q[1])}`; p = q; }
  return d + `V${yb}Z`;
}
const flame = (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="flick" style="animation-delay:${-i * .37}s">${P('M0 0C-7 -5 -6 -14 0 -24C6 -14 7 -5 0 0Z', '#ff9d1f')}${P('M0 -1C-3.6 -4 -3 -9 0 -15C3 -9 3.6 -4 0 -1Z', '#fff1b8')}</g></g>`;
const diya = (x, y, s = 1, i = 0, a = '#c2571a', b = '#8f3a0e') => G(`translate(${x} ${y}) scale(${s})`, P('M-24 0C-22 15 -10 20 0 20C10 20 22 15 24 0C14 4 -14 4 -24 0Z', a) + P('M-24 0C-14 4 14 4 24 0C14 -5 -14 -5 -24 0Z', b) + P('M4 19C14 18 22 12 24 0C20 9 12 15 4 19Z', mix(a, '#000000', .25)) + [-14, -7, 0, 7, 14].map(v => C(v, 9 - Math.abs(v) * .12, 1.5, '#ffd36b')).join('')) + flame(x, y - 1 * s, s, i);

/* a flat round rangoli or mandala made of petal rings */
const rings = (list, st = '') => list.map(([n, w, h, r0, fill, rot = 0, tip = 0]) => P(petals(n, w, h, rot, r0, tip), fill, st)).join('');

/* =====================================================================
   COVERS. Each returns layers of HTML. .scene is 400 x 680, stuck to the
   bottom; .top is stuck to the top. "u" is a prefix that keeps ids apart.
   ===================================================================== */
const COVERS = {
  /* ---------- 1. Dwaar: carved haveli doors ---------- */
  dwaar(u) {
    const door = flip => {
      const T = '#0f6e6a', D = '#0a514f', L = '#2c918a', g = '#f0be4d'; let s = B(0, 0, 96, 400, T);
      s += B(0, 0, 96, 400, 'none', `stroke="${D}" stroke-width="5"`) + B(6, 6, 84, 388, 'none', `stroke="${g}" stroke-width="1"`);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 2; c++) {
        const x = 12 + c * 37, y = 14 + r * 54; if (r === 4) continue;
        s += B(x, y, 34, 46, D) + B(x + 2, y + 2, 32, 44, mix(T, '#000000', .1)) + G(`translate(${x + 17} ${y + 23})`, P(petals(8, 3.6, 14.5, 0, 2, .3), L) + P(petals(8, 2, 9, 22.5, 2), g) + C(0, 0, 2.6, D));
      }
      s += B(4, 228, 88, 48, mix(T, '#000000', .16)) + [14, 30, 46, 62, 80].map(x => C(x, 236, 3, g) + C(x - .8, 235, 1, '#fff3c4') + C(x, 268, 3, g) + C(x - .8, 267, 1, '#fff3c4')).join('');
      s += G('translate(80 250)', C(0, 0, 7, mix(g, '#7a4a00', .35)) + C(0, -1, 5, g) + `<circle cx="0" cy="13" r="9.5" fill="none" stroke="${mix(g, '#7a4a00', .3)}" stroke-width="3.4"/><circle cx="0" cy="12.4" r="9.5" fill="none" stroke="${g}" stroke-width="2"/>`);
      return `<div class="leaf ${flip ? 'r' : 'l'}">${svg('0 0 96 400', flip ? G('translate(96 0) scale(-1 1)', s) : s, '', 'preserveAspectRatio="none"')}</div>`;
    };
    const hole = archPath(200, 184, 640, 330, 226, 5), band = archPath(200, 226, 640, 326, 196, 6, false), gold = archPath(200, 236, 640, 325, 189, 6, false);
    let ar = ''; archPts(200, 205, 328, 211, 9).concat(archPts(200, 205, 328, 211, 9).slice(0, -1).map(([x, y]) => [400 - x, y])).forEach(([x, y], i) => ar += G(`translate(${f1(x)} ${f1(y)})`, P(petals(5, 2.2, 5.6, i * 20), '#d23a4c') + C(0, 0, 1.6, '#f0be4d')));
    for (const x of [97.5, 302.5]) for (let y = 352; y < 630; y += 23) ar += G(`translate(${x} ${y})`, P(petals(5, 2.2, 5.6, y), '#d23a4c') + C(0, 0, 1.6, '#f0be4d') + P('M-1 9C3 11 3 15 0 17C-3 15 -3 11 -1 9Z', '#2f8a55'));
    let gar = ''; const O = archPts(200, 252, 330, 178, 11); O.concat(O.slice(0, -1).map(([x, y]) => [400 - x, y])).forEach(([x, y], i) => gar += U(u + (i % 3 ? 'o' : 'y'), x, y, .86, i * 31));
    const board = 'M58 88H342C342 99 350 106 360 107V160C350 161 342 168 342 179H58C58 168 50 161 40 160V107C50 106 58 99 58 88Z';
    const buti = `<pattern id="${u}b" width="56" height="56" patternUnits="userSpaceOnUse">${[[14, 14], [42, 42]].map(([x, y]) => G(`translate(${x} ${y})`, P(petals(5, 2.6, 7), '#c9485a') + C(0, 0, 1.7, '#e9a13b') + P('M0 8V16M0 13C-5 12 -6 9 -6 7M0 13C5 12 6 9 6 7', 'none', 'stroke="#c9485a" stroke-width="1.3" stroke-linecap="round"'))).join('')}</pattern>`;
    let fl = ''; for (let i = -3; i <= 13; i++) fl += P(`M${i * 40} 640L${200 + (i * 40 - 200) * 1.7} 720H${200 + ((i + .5) * 40 - 200) * 1.7}L${(i + .5) * 40} 640Z`, i % 2 ? '#f6d9b4' : '#f9e4c8');
    return {
      top: svg('0 0 400 250', `<defs>${flowersDef(u)}</defs>` + toranTop(u, [226, 172, 60, 40]), 'ltop'),
      scene: `<div class="hall">${svg('0 0 210 410', `<defs><radialGradient id="${u}g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#ffedc7"/><stop offset="1" stop-color="#ffc766"/></radialGradient></defs>` + B(0, 0, 210, 410, `url(#${u}g)`) + `<path d="${archPath(105, 150, 420, 130, 40, 5)}" fill="none" stroke="#ffd88f" stroke-width="2"/>` + P('M0 372H210V410H0Z', '#ffcf7d') + P('M0 372H210V376H0Z', '#f7b954'), '', 'preserveAspectRatio="none"')}</div><div class="leaves">${door(0)}${door(1)}</div>` +
        svg('0 0 400 680', `<defs>${buti}</defs>` + P(`M-300 -900H700V640H-300Z ${hole}`, '#a01a33', 'fill-rule="evenodd"') + P(`M-300 -900H700V640H-300Z ${gold}`, `url(#${u}b)`, 'fill-rule="evenodd" opacity=".55"') + P(`${gold} ${hole}`, '#f0be4d', 'fill-rule="evenodd"') + P(`${band} ${hole}`, '#fff2dc', 'fill-rule="evenodd"') + `<path d="${hole}" fill="none" stroke="#7a1024" stroke-width="1.6"/>` + ar + B(74, 598, 32, 42, '#fff2dc') + B(294, 598, 32, 42, '#fff2dc') + B(70, 594, 40, 7, '#f0be4d') + B(290, 594, 40, 7, '#f0be4d') + B(70, 633, 40, 8, '#f0be4d') + B(290, 633, 40, 8, '#f0be4d') + gar +
          P(board, '#7a1024', 'transform="translate(0 4)"') + P(board, '#fff2dc') + `<path d="${board}" fill="none" stroke="#d23a4c" stroke-width="1.4" transform="translate(200 133.5) scale(.955 .87) translate(-200 -133.5)"/>` + C(52, 133.5, 3, '#d23a4c') + C(348, 133.5, 3, '#d23a4c') +
          B(-300, 640, 1000, 90, '#f9e4c8') + fl + B(-300, 636, 1000, 6, '#c98b3b') + G('translate(200 672) scale(1 .32)', `<g class="spin">${rings([[16, 9, 92, 40, '#d23a4c', 0, .2], [16, 7, 76, 36, '#ffb71f', 11, .2], [12, 8, 56, 20, '#2f8a55', 0, .2], [12, 6, 44, 12, '#ffffff', 15], [8, 6, 26, 0, '#e23f7f']])}</g>`) + diya(48, 640, .92, 1) + diya(352, 640, .92, 4), 'over')
    };
  },

  /* ---------- 2. Jharokha: palace window at dusk ---------- */
  jharokha(u) {
    const chh = (x, y, s, c, w = '#ffd08a') => G(`translate(${x} ${y}) scale(${s})`, P('M-15 0C-17 -12 -9 -17 0 -25C9 -17 17 -12 15 0Z', c) + P('M-1 -24L0 -34L1 -24Z', c) + C(0, -28, 1.7, c) + B(-18, 0, 36, 3.4, c) + [-13, -4.6, 3, 11].map(v => B(v, 3, 2.4, 17, c)).join('') + B(-18, 20, 36, 5, c) + (w ? B(-8.6, 6, 0, 0, w) : ''));
    const wall = (x, y, w, h, c, lit, seed) => { const r = seeded(seed); let s = B(x, y, w, h, c), k = 0; for (let i = x; i < x + w - 3; i += 8) s += P(`M${i} ${y}V${y - 4}Q${i + 2.6} ${y - 7.4} ${i + 5.2} ${y - 4}V${y}Z`, c); for (let yy = y + 13; yy < y + h - 14; yy += 24) for (let xx = x + 8; xx < x + w - 9; xx += 17, k++) s += P(`M${xx} ${yy + 12}V${yy + 4}Q${xx + 3.6} ${yy - 3} ${xx + 7.2} ${yy + 4}V${yy + 12}Z`, r() < lit ? '#ffd58f' : mix(c, '#1c0718', .28)); return s; };
    const far = '#b85a7f', mid = '#7f2f5e', near = '#4a1a45';
    const city = wall(-60, 436, 190, 90, far, .15, 4) + chh(-20, 414, 1, far) + chh(28, 404, 1.25, far) + chh(84, 414, 1, far) + wall(280, 428, 190, 98, far, .15, 8) + chh(312, 405, 1.1, far) + chh(362, 395, 1.3, far) + chh(410, 405, 1, far) +
      wall(40, 448, 320, 84, mid, .5, 3) + wall(140, 414, 120, 40, mid, .6, 9) + chh(200, 382, 2, mid) + chh(152, 392, 1.1, mid) + chh(248, 392, 1.1, mid) + chh(62, 424, 1.2, mid) + chh(338, 424, 1.2, mid) + chh(104, 427, 1, mid) + chh(296, 427, 1, mid) +
      wall(-60, 482, 130, 60, near, .4, 5) + wall(330, 482, 130, 60, near, .4, 6) + chh(8, 458, 1.3, near) + chh(52, 461, 1.05, near) + chh(392, 458, 1.3, near) + chh(348, 461, 1.05, near);
    let bank = ''; const rb = seeded(5); for (let x = -300; x < 700; x += 15) if (x < -52 || x > 452) bank += C(x, 526 - rb() * 8, 11 + rb() * 10, x % 2 ? far : '#a94d76'); bank += B(-300, 520, 1000, 14, far);
    let wat = P('M-300 532H700V760H-300Z', '#8d3a66') + P('M-300 532H700V545H-300Z', '#6b2856'); const r = seeded(11); for (let i = 0; i < 46; i++) { const y = 548 + i * 3.1, w = 14 + r() * 58, x = 200 + (r() - .5) * (70 + i * 7); wat += B(x - w / 2, y, w, 1.8, i % 3 ? '#f7a27c' : '#ffd9a3', 'rx="1" opacity=".8"'); }
    const boat = G('translate(118 566)', P('M-30 0C-20 9 20 9 32 -3C26 12 -22 13 -30 0Z', '#2d0d2c') + P('M-10 -1V-15C-6 -21 8 -21 12 -15V-2Z', '#c9364f') + B(-11, -15, 24, 2, '#ffc861'));
    const birds = [[84, 322, 1], [106, 310, .8], [122, 328, .7], [298, 340, .8], [316, 330, .65]].map(([x, y, s]) => `<path d="M${x - 8 * s} ${y - 3 * s}Q${x - 3 * s} ${y - 6 * s} ${x} ${y}Q${x + 3 * s} ${y - 6 * s} ${x + 8 * s} ${y - 3 * s}" fill="none" stroke="#4a1a45" stroke-width="1.5" stroke-linecap="round"/>`).join('');
    const hole = archPath(200, 312, 590, 262, 84, 7), rim = archPath(200, 334, 600, 260, 64, 7, false), F = '#3a1238', E = '#5a1f4f', g = '#f2b661';
    let jal = `<pattern id="${u}j" width="22" height="22" patternUnits="userSpaceOnUse">${P('M11 1C15 5 17 7 21 11C17 15 15 17 11 21C7 17 5 15 1 11C5 7 7 5 11 1Z', 'none', `stroke="${E}" stroke-width="2.2"`)}${P(petals(4, 2, 5.6, 45), E, 'transform="translate(11 11)"')}${C(0, 0, 2.4, E)}${C(22, 0, 2.4, E)}${C(0, 22, 2.4, E)}${C(22, 22, 2.4, E)}</pattern>`;
    let bd = ''; const Q = archPts(200, 323, 262, 73, 12); Q.concat(Q.slice(0, -1).map(([x, y]) => [400 - x, y])).forEach(([x, y]) => bd += C(x, y, 2.6, g)); for (let y = 280; y < 590; y += 18) bd += C(38.5, y, 2.6, g) + C(361.5, y, 2.6, g);
    const feather = (x, y, rot, s = 1) => G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<path d="M0 0V-46" stroke="#1d6e63" stroke-width="1.6"/>` + P('M0 -30C-17 -42 -14 -66 0 -76C14 -66 17 -42 0 -30Z', '#1f8a78') + P('M0 -36C-10 -46 -9 -60 0 -67C9 -60 10 -46 0 -36Z', '#f2b661') + P('M0 -40C-7 -47 -6 -57 0 -62C6 -57 7 -47 0 -40Z', '#0d4f74') + P('M0 -43C-3 -48 -3 -53 0 -56C3 -53 3 -48 0 -43Z', '#0b2440'));
    const sill = B(-300, 590, 1000, 200, F) + B(-300, 590, 1000, 10, g) + B(-300, 600, 1000, 5, '#c77f35') + Array.from({ length: 11 }, (_, i) => P(`M${i * 40 - 2} 606h44v10a22 20 0 0 1 -44 0Z`, i % 2 ? E : mix(E, F, .4))).join('') + feather(30, 600, -16, 1.02) + feather(46, 602, 3, .9) + feather(18, 604, -36, .8) + feather(370, 600, 16, 1.02) + feather(354, 602, -3, .9) + feather(382, 604, 36, .8) + diya(108, 588, .72, 2, '#e08a3c', '#a75618') + diya(292, 588, .72, 5, '#e08a3c', '#a75618');
    return {
      scene: svg('0 0 400 680', `<g class="deep">${C(200, 340, 112, '#ffc9a0', 'opacity=".22"')}${C(200, 340, 82, '#ffdcb4', 'opacity=".35"')}${C(200, 340, 56, '#fff0d6')}${birds}${bank}${city}${wat}${boat}</g>`, 'back') +
        svg('0 0 400 680', `<defs>${jal}</defs><g class="frame">${P(`M-300 -900H700V600H-300Z ${hole}`, F, 'fill-rule="evenodd"')}${P(`M-300 -900H700V600H-300Z ${rim}`, `url(#${u}j)`, 'fill-rule="evenodd"')}${P(`${rim} ${hole}`, E, 'fill-rule="evenodd"')}${`<path d="${rim}" fill="none" stroke="${g}" stroke-width="1.6"/><path d="${hole}" fill="none" stroke="${g}" stroke-width="2.4"/>`}${bd}${sill}</g>`, 'over')
    };
  },

  /* ---------- 3. Kamal: lotus pond with two koi ---------- */
  kamal(u) {
    const pad = (x, y, s, rot, c) => { let v = ''; for (let a = 20; a < 345; a += 27) v += `M0 0L${f1(Math.cos(a * Math.PI / 180) * 37)} ${f1(Math.sin(a * Math.PI / 180) * 37)}`; return `<g class="bob" style="animation-delay:${-(x * 7 % 60) / 10}s">` + G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, P('M0 0L43 -7A44 44 0 1 0 43 9Z', mix(c, '#04211f', .45), 'transform="translate(3 6)"') + P('M0 0L43 -7A44 44 0 1 0 43 9Z', c) + `<path d="${v}" stroke="${mix(c, '#ffffff', .28)}" stroke-width="1.1" fill="none"/>` + C(0, 0, 3, mix(c, '#ffffff', .4))) + '</g>'; };
    const lotus = (x, y, s, i = 0) => {
      const pt = (rot, w, h, f) => `<g class="pt" style="--r:${rot}deg">${P(`M0 0C${-w} ${-h * .3} ${-w * .82} ${-h * .8} 0 ${-h}C${w * .82} ${-h * .8} ${w} ${-h * .3} 0 0Z`, f, 'stroke="#c43a66" stroke-width=".6"')}</g>`;
      return `<g transform="translate(${x} ${y}) scale(${s})" style="--w:${i * .12}s" class="lot">` + [-64, 64, -40, 40, -14, 14].map(r => pt(r, 15, 60, `url(#${u}p2)`)).join('') + [-78, 78, -52, 52, -26, 26, 0].map(r => pt(r, 15, 52, `url(#${u}p1)`)).join('') + P('M-9 -4C-9 -16 9 -16 9 -4C6 2 -6 2 -9 -4Z', '#ffd25e') + [-58, 58, -32, 32, 0].map(r => pt(r, 14, 38, `url(#${u}p0)`)).join('') + '</g>';
    };
    const koi = (c1, c2) => P('M0 -34C9 -26 11 -8 7 8C5 16 2 22 0 27C-2 22 -5 16 -7 8C-11 -8 -9 -26 0 -34Z', '#fff6ee') + P('M0 -34C6 -29 9 -20 8.6 -12C4 -9 -4 -13 -8 -9C-9.4 -20 -6 -29 0 -34Z', c1) + P('M7.6 3C2 0 -3 5 -7.4 1C-6.8 9 -4 15 -2.4 19C1 17 5 14 7.6 3Z', c2) + `<g class="tail" style="transform-origin:0px 24px">${P('M0 24C6 30 13 38 11 47C6 43 2 39 0 35C-2 39 -6 43 -11 47C-13 38 -6 30 0 24Z', c1, 'opacity=".9"')}</g>` + P('M8 -14C17 -12 20 -4 18 2C13 0 9 -3 8 -8Z', c1, 'opacity=".75"') + P('M-8 -14C-17 -12 -20 -4 -18 2C-13 0 -9 -3 -8 -8Z', c1, 'opacity=".75"') + C(-3.6, -27, 1.2, '#3a1420') + C(3.6, -27, 1.2, '#3a1420');
    const lg = (id, a, b) => `<linearGradient id="${u}${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    let rip = ''; for (const r of [96, 126, 156, 190, 232, 280, 340]) rip += `<circle cx="200" cy="318" r="${r}" fill="none" stroke="#7fd0b8" stroke-width="1" opacity="${f1(.34 - r / 1400)}"/>`;
    return {
      top: svg('0 0 400 210', pad(20, 22, 1.25, 150, '#2f8f63') + pad(118, 2, .95, 60, '#1f7a58') + pad(318, 10, 1.15, 100, '#2a8560') + pad(394, 66, .95, 200, '#4aa06a') + pad(-4, 104, .7, 20, '#4aa06a') + `<defs>${lg('p0', '#fff0f4', '#ff9dbb')}${lg('p1', '#ffd9e4', '#f2628f')}${lg('p2', '#f9a8c1', '#d93b71')}</defs>` + lotus(62, 66, .72, 4) + lotus(352, 58, .6, 5), 'ltop'),
      scene: svg('0 0 400 680', rip + `<g class="orbit" style="transform-origin:200px 318px">${G('translate(352 318) rotate(180)', koi('#f0522d', '#f0522d'))}${G('translate(48 318)', koi('#e8412f', '#2c2430'))}</g>` + pad(24, 566, 1.1, 10, '#2a8560') + pad(376, 556, 1.2, 190, '#2f8f63') + pad(120, 640, 1.35, 250, '#4aa06a') + pad(292, 632, 1.25, 300, '#1f7a58') + pad(206, 690, 1.2, 40, '#2f8f63') + lotus(92, 640, 1.18, 0) + lotus(300, 648, 1.36, 2) + lotus(196, 676, .92, 3), 'over')
    };
  },

  /* ---------- 4. Noor: star lattice, lanterns, crescent ---------- */
  noor(u) {
    const E = '#0b5a4c', D = '#073f37', L = '#f3efe2', g = '#d9a441', star = (x, y, r, f, e = '') => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? r * .765 : r; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * q) + ' ' + f1(y + Math.sin(a) * q); } return P(d + 'Z', f, e); };
    const tile = `<pattern id="${u}t" width="50" height="50" patternUnits="userSpaceOnUse">${B(0, 0, 50, 50, E)}${[[0, 0], [50, 0], [0, 50], [50, 50]].map(([x, y]) => star(x, y, 18.6, L) + star(x, y, 14.6, E) + star(x, y, 7, '#d4506d')).join('')}${star(25, 25, 18.6, L)}${star(25, 25, 14.6, E)}${star(25, 25, 7, g)}<path d="M25 6.4V-6.4M25 43.6V56.4M6.4 25H-6.4M43.6 25H56.4M12 12L13 13M37 12L38 13" stroke="${L}" stroke-width="4"/></pattern>`;
    const lan = (x, len, s, i) => swing(x, -10, `<path d="M${x} -10V${len}" stroke="${g}" stroke-width="1.2"/>` + G(`translate(${x} ${len}) scale(${s})`, C(0, 34, 40, '#ffe9ae', 'opacity=".13"') + C(0, 34, 26, '#ffe9ae', 'opacity=".2"') + P('M-3 0H3L4 6H-4Z', g) + P('M-14 14C-12 7 -5 6 0 5C5 6 12 7 14 14Z', g) + P('M-14 14H14L17 36L11 52H-11L-17 36Z', '#ffdf8c') + P('M-14 14H14L17 36H-17Z', '#fff3c9') + `<path d="M-14 14L-17 36L-11 52M14 14L17 36L11 52M-5 14L-6 36L-4 52M5 14L6 36L4 52M-17 36H17" fill="none" stroke="${g}" stroke-width="1.8"/>` + P('M-12 52H12L6 59H-6Z', g) + `<path d="M0 59V72" stroke="${g}" stroke-width="1.2"/>` + C(0, 73, 2.6, '#d4506d')), i, 2);
    let st = ''; const r = seeded(21); for (let i = 0; i < 34; i++) st += C(r() * 400, r() * 470, .7 + r() * 1.1, '#fff6da', `class="tw" style="animation-delay:${-f1(r() * 4)}s"`);
    const dome = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P('M-30 0C-44 -26 -18 -44 0 -62C18 -44 44 -26 30 0Z', c) + P('M-1.4 -60L0 -80L1.4 -60Z', c) + B(-34, 0, 68, 6, c)) , min = (x, y, h, c) => B(x - 5, y - h, 10, h, c) + B(x - 8, y - h * .66, 16, 4, c) + B(x - 8, y - h, 16, 4, c) + P(`M${x - 6} ${y - h}C${x - 8} ${y - h - 9} ${x - 3} ${y - h - 13} ${x} ${y - h - 20}C${x + 3} ${y - h - 13} ${x + 8} ${y - h - 9} ${x + 6} ${y - h}Z`, c);
    const c2 = '#0a3a33', skyl = B(-300, 640, 1000, 140, c2) + B(110, 596, 180, 60, c2) + dome(200, 598, 1.05, c2) + dome(136, 604, .5, c2) + dome(264, 604, .5, c2) + min(84, 660, 128, c2) + min(316, 660, 128, c2) + [134, 164, 200, 236, 266].map(x => P(archPath(x, 17, 650, 628, 612, 3), '#ffdc8a')).join('');
    const scr = side => `<div class="scr ${side}">${svg('0 0 200 900', B(0, 0, 200, 900, `url(#${u}t)`) + B(side === 'l' ? 190 : 0, 0, 10, 900, D) + B(side === 'l' ? 192.5 : 5, 0, 2, 900, g), '', 'preserveAspectRatio="xMidYMid slice"')}</div>`;
    return {
      sky: svg('0 0 400 680', st, 'night'),
      top: svg('0 0 400 260', lan(52, 96, 1, 0) + lan(112, 34, .74, 2) + lan(348, 118, 1.06, 1) + lan(290, 46, .78, 4), 'ltop'),
      scene: svg('0 0 400 680', C(200, 176, 52, '#ffeebf', 'opacity=".14"') + P('M200 140A36 36 0 1 0 231 194A29 29 0 1 1 200 140Z', '#ffeebf') + skyl, 'back') + `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${tile}</defs></svg><div class="screens">${scr('l')}${scr('r')}</div>` + `<div class="medal">${svg('0 0 320 320', star(160, 160, 158, g) + star(160, 160, 153, D) + star(160, 160, 147, L) + `<circle cx="160" cy="160" r="112" fill="none" stroke="${E}" stroke-width="1.6"/>` + Array.from({ length: 24 }, (_, i) => G(`rotate(${i * 15} 160 160)`, P('M160 40C164 45 164 49 160 53C156 49 156 45 160 40Z', i % 2 ? '#d4506d' : E))).join(''))}</div>`
    };
  },

  /* ---------- 5. Mela: the birthday fair ---------- */
  mela(u) {
    const col = ['#f2433c', '#ffc62e', '#ffffff', '#1c8f6d', '#ff8a2a', '#e0459b'];
    const cloud = (x, y, s, i) => `<g class="drift" style="animation-delay:${-i * 4}s">` + G(`translate(${x} ${y}) scale(${s})`, P('M-40 12C-54 12 -54 -8 -38 -8C-36 -24 -12 -28 -4 -16C6 -28 30 -22 30 -6C46 -8 50 12 36 12Z', '#ffffff')) + '</g>';
    const wheel = (() => { let w = '', k = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, x = Math.cos(a) * 104, y = Math.sin(a) * 104; w += `<path d="M0 0L${f1(x)} ${f1(y)}" stroke="#ffffff" stroke-width="2.4"/>`; k += `<g transform="translate(${f1(x)} ${f1(y)})"><g class="unspin">${P('M-1 0H1V6H-1Z', '#8a2b1f') + P('M-13 6H13L10 24C6 29 -6 29 -10 24Z', col[i % 6 === 2 ? 5 : i % 6]) + P('M-15 6C-13 -4 13 -4 15 6Z', i % 2 ? '#ffffff' : '#ffc62e') + B(-10, 11, 20, 4, '#ffffff', 'opacity=".55"')}</g></g>`; } return `<g class="spin">${`<circle r="104" fill="none" stroke="#f2433c" stroke-width="5"/><circle r="92" fill="none" stroke="#ffffff" stroke-width="2"/><circle r="50" fill="none" stroke="#ffffff" stroke-width="2"/>`}${w}${k}${C(0, 0, 15, '#f2433c')}${P(petals(8, 4, 12), '#ffc62e')}</g>`; })();
    const tent = (x, y, w, h, c) => { let s = '', n = 6; for (let i = 0; i < n; i++) s += P(`M${x} ${y - h}L${f1(x - w / 2 + w / n * i)} ${y - h * .42}H${f1(x - w / 2 + w / n * (i + 1))}Z`, i % 2 ? '#ffffff' : c) + P(`M${f1(x - w / 2 + w / n * i)} ${y - h * .42}h${f1(w / n)}v${f1(h * .06)}a${f1(w / n / 2)} ${f1(w / n / 2.4)} 0 0 1 ${f1(-w / n)} 0Z`, i % 2 ? c : '#ffffff') + P(`M${f1(x - w * .42 + w * .84 / n * i)} ${y - h * .32}H${f1(x - w * .42 + w * .84 / n * (i + 1))}V${y}H${f1(x - w * .42 + w * .84 / n * i)}Z`, i % 2 ? mix(c, '#ffffff', .82) : c); return s + P(`M${x} ${y}V${y - h * .3}C${x - 10} ${y - h * .2} ${x - 14} ${y - 10} ${x - 16} ${y}ZM${x} ${y}V${y - h * .3}C${x + 10} ${y - h * .2} ${x + 14} ${y - 10} ${x + 16} ${y}Z`, '#5b1a2e') + `<path d="M${x} ${y - h}V${y - h - 20}" stroke="#5b1a2e" stroke-width="2"/>` + P(`M${x} ${y - h - 20}L${x + 18} ${y - h - 14}L${x} ${y - h - 8}Z`, '#ffc62e'); };
    const bal = (x, y, s, c, i) => `<g class="ball" style="--i:${i}">` + G(`translate(${x} ${y}) scale(${s})`, `<path d="M0 25C5 40 -6 52 1 70" fill="none" stroke="#5b1a2e" stroke-width="1"/>` + P('M0 24C-16 14 -21 0 -18 -10C-14 -27 14 -27 18 -10C21 0 16 14 0 24Z', c) + P('M-3 23H3L4 28H-4Z', mix(c, '#000000', .2)) + P('M-11 -14C-9 -19 -5 -20 -3 -20C-7 -16 -9 -11 -10 -6C-12 -8 -12 -11 -11 -14Z', '#ffffff', 'opacity=".7"')) + '</g>';
    let bunt = ''; for (const [y, sag, o] of [[6, 34, 0], [2, 74, 3]]) { bunt += `<path d="M-10 ${y}Q200 ${y + sag * 2} 410 ${y}" fill="none" stroke="#5b1a2e" stroke-width="1.6"/>`; for (let i = 0; i < 13; i++) { const t = (i + .5) / 13, x = -10 + 420 * t, yy = y + sag * 4 * t * (1 - t); bunt += G(`translate(${f1(x)} ${f1(yy)}) rotate(${f1((.5 - t) * sag * .5)})`, P('M-11 0H11L0 25Z', col[(i + o) % 6])); } }
    return {
      sky: svg('0 0 400 680', C(348, 96, 52, '#fff3b0', 'opacity=".5"') + C(348, 96, 35, '#ffdf57') + cloud(58, 112, .85, 1) + cloud(366, 322, .8, 3) + cloud(34, 344, .8, 6), 'night'),
      top: svg('0 0 400 190', bunt, 'ltop'),
      scene: svg('0 0 400 680', P('M-300 600C-60 560 90 590 200 580C320 570 440 590 700 560V800H-300Z', '#6fbf4b') + P('M200 470L150 640H164L200 512L236 640H250Z', '#5b1a2e') + G('translate(200 474)', wheel) + tent(58, 640, 128, 132, '#f2433c') + tent(352, 646, 118, 116, '#e0459b') + P('M-300 634C-40 612 120 640 220 632C330 624 460 640 700 616V800H-300Z', '#3f9b48') + Array.from({ length: 16 }, (_, i) => G(`translate(${12 + i * 26} ${652 + (i * 37 % 18)})`, P(petals(5, 2.4, 6), col[i % 6]) + C(0, 0, 1.8, '#ffc62e'))).join('') + bal(38, 500, 1.15, '#ffc62e', 0) + bal(68, 470, 1.25, '#e0459b', 1) + bal(20, 454, 1, '#1c8f6d', 2) + bal(362, 494, 1.2, '#f2433c', 3) + bal(384, 458, 1.05, '#ff8a2a', 4), 'over')
    };
  },

  /* ---------- 6. Palna: the moon cradle ---------- */
  palna(u) {
    const st = (x, y, s, f, i) => `<g class="tw" style="animation-delay:${-i * .6}s">` + G(`translate(${x} ${y}) scale(${s})`, P('M0 -10C1.4 -3 3 -1.4 10 0C3 1.4 1.4 3 0 10C-1.4 3 -3 1.4 -10 0C-3 -1.4 -1.4 -3 0 -10Z', f)) + '</g>';
    const cl = (x, y, s, f, i, c = 'drift') => `<g class="${c}" style="animation-delay:${-i * 3}s">` + G(`translate(${x} ${y}) scale(${s})`, P('M-60 22C-82 22 -84 -8 -60 -10C-60 -34 -26 -42 -12 -24C0 -44 40 -38 42 -12C66 -16 76 22 50 22Z', f) + P('M-60 22C-70 22 -76 16 -76 8C-60 18 40 18 64 6C64 16 58 22 50 22Z', mix(f, '#e58a86', .22))) + '</g>';
    const hang = (x, len, inner, i) => swing(x, -6, `<path d="M${x} -6V${len}" stroke="#b9606b" stroke-width="1.1" stroke-dasharray="1 4" stroke-linecap="round"/>` + G(`translate(${x} ${len})`, inner), i, 3);
    const five = (r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .52 : r; d += (i ? 'L' : 'M') + f1(Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); } return P(d + 'Z', f, `stroke="${f}" stroke-width="4" stroke-linejoin="round"`); };
    const ele = P('M-15 3C-17 -11 -5 -17 4 -14C13 -13 16 -4 15 4L14 13H8L7 7H-4L-5 13H-11L-12 7Z', '#8fb7c9') + P('M-15 1C-20 3 -21 10 -18 14C-16 14 -15 12 -16 10C-16 7 -13 6 -11 7Z', '#8fb7c9') + P('M-4 -10C4 -10 5 1 -1 4C-7 4 -9 -8 -4 -10Z', '#f7a7a6') + C(-11, -3, 1.3, '#4a2b3f');
    const moon = 'M118 -46C122 40 60 112 -18 112C-88 112 -138 60 -136 -8C-106 44 -58 66 -8 62C54 58 100 14 118 -46Z';
    return {
      top: svg('0 0 400 220', hang(40, 74, five(13, '#ffffff'), 0) + hang(86, 34, five(8, '#f5788a'), 2) + hang(132, 96, C(0, 0, 9, '#ffd36a') + `<ellipse rx="17" ry="4.6" fill="none" stroke="#f5788a" stroke-width="2.4" transform="rotate(-18)"/>`, 4) + hang(268, 88, five(9, '#ffd36a'), 1) + hang(318, 40, G('scale(1.15)', ele), 3) + hang(362, 92, five(14, '#ffffff'), 5), 'ltop'),
      scene: svg('0 0 400 680', st(60, 250, 1, '#ffffff', 1) + st(346, 236, 1.3, '#ffffff', 2) + st(300, 300, .8, '#fff3c4', 3) + st(92, 330, .7, '#fff3c4', 4) + st(372, 350, .8, '#ffffff', 5) + st(24, 390, 1.1, '#ffffff', 6) +
        `<g class="rock" style="transform-origin:200px -120px">` + `<path d="M64 486L-14 -120M318 448L414 -120" stroke="#b9606b" stroke-width="1.6"/>` + G('translate(200 492)', C(0, 20, 128, '#ffffff', 'opacity=".16"') + P(moon, '#fff4d9') + P('M118 -46C122 40 60 112 -18 112C-60 112 -94 95 -114 68C-70 96 -20 98 26 80C76 58 106 14 118 -46Z', '#f7dca8') + G('translate(-40 14) scale(1.9)', ele) + P('M-92 40C-60 30 -30 22 4 34C30 44 60 20 88 6C70 44 32 62 -8 62C-40 64 -70 56 -92 40Z', '#f5788a') + P('M-92 40C-60 30 -30 22 4 34C30 44 60 20 88 6C84 14 80 21 74 27C50 40 32 54 4 44C-26 34 -56 42 -84 46Z', '#ffa1aa') + [[-52, 47], [-20, 42], [12, 51], [44, 40]].map(([x, y]) => C(x, y, 3, '#fff4d9')).join('') + C(118, -46, 5, '#ffd36a') + C(-136, -8, 5, '#ffd36a')) + '</g>' +
        cl(70, 640, 1.6, '#ffffff', 1) + cl(330, 648, 1.7, '#fff1ea', 2) + cl(200, 680, 1.8, '#ffffff', 5) + B(-300, 694, 1000, 60, '#ffffff'), 'over')
    };
  },

  /* ---------- 7. Patang: kites over the rooftops ---------- */
  patang(u) {
    const kite = (x, y, s, rot, a, b, c, i, k = 0, sx = 0, sy = 460) => {
      const deco = [C(0, -4, 9, c), P('M0 -40L14 -5L0 30L-14 -5Z', c), P('M-34 0L0 -12L34 0L0 14Z', c), P(petals(6, 5, 14), c, 'transform="translate(0 -3)"')][k % 4];
      return `<g class="fly" style="--i:${i}">` + G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<path d="M0 44C${f1(sx * .1)} ${f1(sy * .35)} ${f1(sx * .55)} ${f1(sy * .5)} ${sx} ${sy}" fill="none" stroke="#7a2f1c" stroke-width="${f1(.8 / s)}" opacity=".55"/>` + P('M0 -44L36 0L0 44L-36 0Z', a) + P('M0 -44L36 0L0 44Z', b) + deco + `<path d="M0 -44V44M-36 0Q0 -22 36 0" fill="none" stroke="#7a2f1c" stroke-width="1.3"/>` + P('M0 40L11 58H-11Z', c) + P('M0 40L11 58H0Z', a)) + '</g>';
    };
    const house = (x, w, h, c, d, i) => { const y = 690 - h; let s = B(x, y, w, h + 60, c) + B(x - 3, y - 6, w + 6, 8, d); for (let v = x + 3; v < x + w - 5; v += 11) s += B(v, y - 16, 5, 11, d); s += B(x - 3, y - 18, w + 6, 4, d); for (let q = 0; q < Math.floor(w / 34); q++) { const wx = x + 10 + q * 34; s += P(archPath(wx + 9, 18, y + 48, y + 28, y + 14, 3), d) + B(wx - 2, y + 48, 22, 4, d) + P(archPath(wx + 9, 12, y + 46, y + 30, y + 19, 3), '#ffe6a8'); } return s; };
    const tank = (x, y) => B(x - 14, y - 24, 28, 24, '#2b5d73') + B(x - 16, y - 27, 32, 5, '#1d4658') + B(x - 12, y, 4, 12, '#1d4658') + B(x + 8, y, 4, 12, '#1d4658');
    return {
      sky: svg('0 0 400 680', C(200, 600, 210, '#fff0b8', 'opacity=".35"') + C(200, 600, 140, '#ffe58f', 'opacity=".55"') + C(200, 596, 78, '#ffd23f') + [[60, 300, .8], [330, 380, .9], [250, 210, .6]].map(([x, y, s], i) => `<g class="drift" style="animation-delay:${-i * 5}s">` + G(`translate(${x} ${y}) scale(${s})`, P('M-60 14C-76 14 -76 -6 -56 -6C-52 -24 -24 -26 -14 -12C-2 -28 34 -22 34 -4C54 -8 60 14 44 14Z', '#ffffff', 'opacity=".85"')) + '</g>').join(''), 'night'),
      scene: svg('0 0 400 680', kite(74, 96, 1.12, -16, '#e8344e', '#c81f3b', '#ffd23f', 0, 0, -120, 170) + kite(318, 74, .98, 18, '#ffb01f', '#f08a00', '#d92b58', 1, 1, 170, 210) + kite(204, 26, .74, 4, '#19936f', '#0f7557', '#ffffff', 2, 3, 330, 60) + kite(364, 424, .78, 24, '#e0459b', '#bd2f7e', '#ffd23f', 3, 2, 40, 330) + kite(38, 414, .82, -24, '#5a3fa8', '#47308a', '#ffb01f', 4, 3, -10, 330) + kite(120, 452, .5, 10, '#ff7a2f', '#e25f12', '#ffffff', 5, 1, 40, 420) + kite(286, 470, .46, -12, '#19936f', '#0f7557', '#ffd23f', 6, 0, -30, 420) + house(-12, 96, 100, '#f28a6a', '#d4643f', 1) + house(306, 120, 118, '#5db6b0', '#3b8d88', 2) + tank(336, 548) + house(196, 124, 82, '#f7b7a3', '#db8a72', 3) + house(74, 134, 66, '#ffcf6b', '#e2a22e', 4) + B(-300, 684, 1000, 90, '#b8492e'), 'over')
    };
  },

  /* ---------- 8. Rani: a mandala that draws itself ---------- */
  rani(u) {
    const ln = (d, w = 1.6, o = 1, i = 0) => `<path class="dr" pathLength="1" style="--i:${i}" d="${d}" fill="none" stroke="#ffe9f1" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`;
    const dots = (n, R, r, f, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i * 360 / n + rot) * Math.PI / 180; return C(Math.cos(a) * R, Math.sin(a) * R, r, f); }).join('');
    const pais = (n, R, s, rot = 0) => Array.from({ length: n }, (_, i) => G(`rotate(${f1(i * 360 / n + rot)}) translate(0 ${-R}) scale(${s})`, P('M0 12C-13 10 -15 -8 -4 -16C2 -21 10 -20 12 -14C7 -16 4 -12 7 -7C12 1 10 11 0 12Z', '#e11d6c', 'stroke="#ffe9f1" stroke-width="1.5"') + P(petals(5, 1.6, 4.6, 0, 0), '#ffd23f', 'transform="translate(-1 1)"'))).join('');
    const mand = P(petals(24, 15, 236, 7.5, 176, .3), '#a50f49') + ln(petals(24, 15, 236, 7.5, 176, .3), 1.8, 1, 5) + ln(petals(24, 9, 224, 7.5, 186, .3), 1.1, .8, 6) + dots(24, 246, 3, '#ffd23f', -90) + `<circle r="178" fill="#c2185b" stroke="#ffe9f1" stroke-width="1.6"/>` + pais(16, 154, 1.05, 0) + `<circle r="134" fill="#a50f49" stroke="#ffe9f1" stroke-width="1.4"/>` + dots(48, 129, 1.6, '#ffd23f') + P(petals(16, 15, 136, 11.25, 92, .25), '#e11d6c', 'stroke="#ffe9f1" stroke-width="1.6"') + P(petals(16, 8, 124, 11.25, 98, .25), '#ffb3cf') + `<circle r="104" fill="#8d0c3e" stroke="#ffd23f" stroke-width="2.2"/><circle r="98" fill="none" stroke="#ffe9f1" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    const corner = P(petals(20, 12, 150, 0, 104, .3), '#a50f49') + ln(petals(20, 12, 150, 0, 104, .3), 1.4, .9, 7) + `<circle r="104" fill="#d81b66" stroke="#ffe9f1" stroke-width="1.4"/>` + P(petals(14, 11, 98, 0, 60, .3), '#8d0c3e', 'stroke="#ffe9f1" stroke-width="1.2"') + `<circle r="60" fill="#ffd23f"/>` + P(petals(12, 8, 54, 0, 14, .2), '#c2185b') + `<circle r="14" fill="#ffe9f1"/>`;
    return {
      top: svg('0 0 400 200', G('translate(0 0)', corner, 'class="slow"') + G('translate(400 0)', corner), 'ltop'),
      scene: svg('0 0 400 680', G('translate(0 680)', corner) + G('translate(400 680)', corner) + G('translate(200 336)', `<g class="mand">${mand}</g>`), 'over')
    };
  }
};

/* ---------- small pictures for each function ---------- */
const ICON = {
  haldi: () => P('M-26 4C-24 24 -12 30 0 30C12 30 24 24 26 4Z', '#b5541c') + P('M-26 4C-14 10 14 10 26 4C14 -4 -14 -4 -26 4Z', '#ffc21f') + P('M-14 3C-8 -6 8 -6 14 3C6 6 -6 6 -14 3Z', '#ffd95c') + G('translate(-14 -10)', P(petals(9, 3.4, 10), '#ff8a14') + P(petals(7, 2, 6), '#ffb52e')) + G('translate(6 -15)', P(petals(9, 3.4, 11), '#ffb52e') + P(petals(7, 2, 6), '#ff8a14')) + P('M16 -4C20 -14 30 -14 32 -8C26 -8 24 -2 18 0Z', '#2f8a55') + B(-9, 30, 18, 3, '#8f3a0e'),
  mehndi: () => P('M0 30C-22 26 -26 -4 -8 -20C2 -29 18 -27 21 -16C13 -20 7 -13 12 -5C21 9 18 28 0 30Z', '#1f7a4d') + P('M-1 22C-14 19 -16 0 -5 -10C-6 0 0 2 4 8C8 15 6 22 -1 22Z', '#ffe9b0') + G('translate(-3 9)', P(petals(6, 2.4, 7), '#1f7a4d')) + [[-16, 22], [-22, 10], [-21, -4], [-14, -17]].map(([x, y]) => C(x - 6, y, 1.8, '#1f7a4d')).join(''),
  sangeet: () => P('M-26 -12C-26 -20 -18 -22 -14 -22H14C18 -22 26 -20 26 -12V12C26 20 18 22 14 22H-14C-18 22 -26 20 -26 12Z', '#c2572a') + `<path d="M-20 -18L-8 20L4 -20L16 20L22 -14" fill="none" stroke="#fff0d0" stroke-width="2"/>` + `<ellipse cx="-25" cy="0" rx="7" ry="17" fill="#fff0d0" stroke="#7a2c10" stroke-width="2.4"/><ellipse cx="25" cy="0" rx="7" ry="17" fill="#fff0d0" stroke="#7a2c10" stroke-width="2.4"/><ellipse cx="-25" cy="0" rx="3" ry="7" fill="#7a2c10"/><path d="M-24 -17C-12 -34 12 -34 24 -17" fill="none" stroke="#e23f7f" stroke-width="3"/>`,
  wedding: () => P('M-16 2C-24 14 -18 30 0 30C18 30 24 14 16 2Z', '#d98a22') + P('M4 30C18 29 24 14 16 2H8C14 14 12 26 4 30Z', '#b36a10') + B(-12, -3, 24, 6, '#f0be4d', 'rx="2"') + [-60, -30, 0, 30, 60].map(r => G(`translate(0 -3) rotate(${r})`, P('M0 0C6 -6 6 -16 0 -23C-6 -16 -6 -6 0 0Z', r % 60 ? '#2f8a55' : '#1c6b42'))).join('') + P('M-9 -10C-10 -22 -4 -28 0 -30C4 -28 10 -22 9 -10C6 -5 -6 -5 -9 -10Z', '#8a4b22') + P('M-3 -27C0 -34 1 -34 3 -27Z', '#c98b4a') + P('M-5 12H5M0 7V17', 'none', 'stroke="#a01a33" stroke-width="3.4" stroke-linecap="round"') + C(0, 23, 1.8, '#a01a33'),
  baraat: () => P('M-26 10C-28 -10 -14 -22 4 -20C22 -18 30 -6 26 10C10 18 -12 18 -26 10Z', '#e23f5e') + P('M-26 10C-18 -4 0 -14 24 -8C27 -2 27 4 26 10C18 2 -4 2 -26 10Z', '#ff7d92') + P('M-22 0C-10 -10 8 -16 20 -14', 'none', 'stroke="#ffd36b" stroke-width="2.6"') + P('M-26 10C-12 18 10 18 26 10V16C10 24 -12 24 -26 16Z', '#b3213f') + P('M22 14C32 20 30 32 24 36C26 28 22 24 18 18Z', '#e23f5e') + G('translate(-2 -10)', P('M0 0C-6 -8 -4 -20 6 -26C8 -16 8 -6 0 0Z', '#ffffff') + C(0, 0, 4.4, '#ffd36b') + C(0, 0, 2, '#1c8f6d')),
  reception: () => `<path d="M0 -34V-20" stroke="#b8862e" stroke-width="2.4"/>` + P('M-6 -20H6L9 -12H-9Z', '#d9a441') + `<path d="M0 -12C-10 2 -26 2 -28 -8M0 -12C10 2 26 2 28 -8M0 -12V4M0 0C-6 10 -14 10 -15 2M0 0C6 10 14 10 15 2" fill="none" stroke="#d9a441" stroke-width="2.6"/>` + [[-28, -8], [28, -8], [-15, 2], [15, 2], [0, 4]].map(([x, y]) => B(x - 3, y - 2, 6, 7, '#fff3d0') + P(`M${x} ${y - 3}C${x - 4} ${y - 7} ${x - 2} ${y - 11} ${x} ${y - 15}C${x + 2} ${y - 11} ${x + 4} ${y - 7} ${x} ${y - 3}Z`, '#ff9d1f')).join('') + [[-22, 12], [-8, 18], [8, 18], [22, 12], [0, 26]].map(([x, y]) => P(`M${x} ${y}L${x + 3.6} ${y + 6}L${x} ${y + 13}L${x - 3.6} ${y + 6}Z`, '#8fd0dc')).join(''),
  ring: () => `<circle cx="-9" cy="8" r="17" fill="none" stroke="#e0a63a" stroke-width="5.4"/><circle cx="11" cy="8" r="17" fill="none" stroke="#f2c45e" stroke-width="5.4"/><path d="M-9 -9A17 17 0 0 1 7.5 12" fill="none" stroke="#e0a63a" stroke-width="5.4"/>` + P('M11 -11L2 -20L6 -27H16L20 -20Z', '#9fdcea') + P('M11 -11L6 -20H16Z', '#d8f5fb') + P('M2 -20H20L16 -27H6Z', '#bfeaf4'),
  nikah: () => P('M6 -26A26 26 0 1 0 24 16A21 21 0 1 1 6 -26Z', '#d9a441') + (() => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 4.4 : 10.5; d += (i ? 'L' : 'M') + f1(18 + Math.cos(a) * q) + ' ' + f1(-10 + Math.sin(a) * q); } return P(d + 'Z', '#d4506d'); })(),
  puja: () => diya(0, 2, 1.12, 2),
  home: () => P('M-26 -2L0 -28L26 -2V30H-26Z', '#f6b26b') + P('M-31 0L0 -31L31 0L26 4L0 -21L-26 4Z', '#a01a33') + P(archPath(0, 20, 30, 12, 0, 3), '#0f6e6a') + `<path d="M-20 4Q-10 11 0 4Q10 11 20 4" fill="none" stroke="#2f8a55" stroke-width="2"/>` + [-20, -10, 0, 10, 20].map((x, i) => C(x, i % 2 ? 7.4 : 4, 3, i % 2 ? '#ffb52e' : '#ff8a14')).join(''),
  cake: () => B(-24, 6, 48, 22, '#ff8fb1', 'rx="3"') + P('M-24 10C-18 18 -12 8 -6 14C0 20 6 8 12 14C18 18 24 10 24 10V6H-24Z', '#ffffff') + B(-16, -8, 32, 15, '#ffd36b', 'rx="3"') + P('M-16 -4C-10 2 -6 -4 0 0C6 4 10 -4 16 -2V-8H-16Z', '#ffffff') + [-8, 0, 8].map((x, i) => B(x - 1.6, -20, 3.2, 12, ['#f2433c', '#1c8f6d', '#5a3fa8'][i]) + P(`M${x} -20C${x - 4} -24 ${x - 2} -28 ${x} -32C${x + 2} -28 ${x + 4} -24 ${x} -20Z`, '#ff9d1f')).join('') + B(-30, 28, 60, 4, '#8d4a5f', 'rx="2"'),
  balloon: () => [[-12, 0, '#f2433c'], [12, -2, '#ffc62e'], [0, -10, '#1c8f6d']].map(([x, y, c]) => `<path d="M${x} ${y + 15}Q${x / 2} ${y + 26} 0 32" fill="none" stroke="#7a3a4a" stroke-width="1.2"/>` + P(`M${x} ${y + 16}C${x - 12} ${y + 8} ${x - 13} ${y - 14} ${x} ${y - 15}C${x + 13} ${y - 14} ${x + 12} ${y + 8} ${x} ${y + 16}Z`, c)).join(''),
  cradle: () => P('M-26 0C-24 20 -12 24 0 24C12 24 24 20 26 0Z', '#f5788a') + P('M-26 0H26V5H-26Z', '#ffffff') + P('M26 0C26 -22 8 -26 0 -24C8 -18 10 -8 8 0Z', '#ffb3bd') + `<path d="M-22 30Q0 38 22 30M-14 23L-17 32M14 23L17 32" fill="none" stroke="#8d4a5f" stroke-width="3"/>` + C(-8, -3, 6, '#f3c9a5') + [[-12, 13], [0, 15], [12, 13]].map(([x, y]) => C(x, y, 2.2, '#ffffff')).join(''),
  food: () => C(0, 2, 28, '#d9a441') + C(0, 2, 24, '#f2cf7a') + [[-10, -8, 7, '#c2572a'], [9, -9, 7, '#2f8a55'], [13, 8, 6, '#ffc21f'], [-13, 9, 6, '#ffffff']].map(([x, y, r, c]) => C(x, y, r + 1.6, '#a8741c') + C(x, y, r, c)).join('') + P('M-3 14C-2 8 6 8 8 14C6 20 -2 20 -3 14Z', '#f8e5bd'),
  kite: () => P('M0 -30L25 0L0 28L-25 0Z', '#e8344e') + P('M0 -30L25 0L0 28Z', '#c81f3b') + C(0, -2, 7, '#ffd23f') + P('M0 26L8 37H-8Z', '#ffd23f'),
  star: () => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? 11 : 28; d += (i ? 'L' : 'M') + f1(Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); } return P(d + 'Z', '#ffb52e') + C(0, 0, 7, '#e23f7f'); },
  heart: () => P('M0 26C-30 6 -28 -20 -12 -20C-4 -20 0 -13 0 -9C0 -13 4 -20 12 -20C28 -20 30 6 0 26Z', '#e11d5a') + P('M-19 -9C-18 -14 -13 -16 -10 -15', 'none', 'stroke="#ffb3cf" stroke-width="3" stroke-linecap="round"')
};
const icon = (k, cls = 'ic') => svg('-36 -40 72 80', (ICON[k] || ICON.star)(), cls);

/* =====================================================================
   TORAN VIEWER: turns the saved details into the invitation page.
   ===================================================================== */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isHi = s => /[\u0900-\u097F]/.test(s || '');
const FONTS = 'https://fonts.googleapis.com/css2?family=Rozha+One&family=Yatra+One&family=Gotu&family=Tiro+Devanagari+Hindi&family=El+Messiri:wght@500;700&family=Baloo+2:wght@500;700;800&family=Kurale&family=Eczar:wght@500;800&family=Mukta:wght@400;600;700&family=Hind:wght@400;600&display=swap';

/* ---------- the designs ---------- */
const THEMES = {
  dwaar: { n: 'Dwaar', d: 'Carved doors that swing open', pro: 0, fall: ['#ff8a14', '#ffbf1f', '#f26a0a'] },
  jharokha: { n: 'Jharokha', d: 'Palace window over a lake', pro: 1, fall: ['#ffc48f', '#f0846e', '#fff0d6'] },
  kamal: { n: 'Kamal', d: 'Lotuses that bloom, two koi', pro: 1, fall: ['#ff9dbb', '#ffd9e4', '#f2628f'] },
  noor: { n: 'Noor', d: 'Star screens, lanterns, crescent', pro: 1, fall: ['#ffeebf', '#d9a441', '#ffffff'] },
  rani: { n: 'Rani', d: 'A mandala that draws itself', pro: 1, fall: ['#ffd23f', '#ffe9f1', '#ff7eb0'] },
  mela: { n: 'Mela', d: 'Ferris wheel and balloons', pro: 0, fall: ['#f2433c', '#ffc62e', '#1c8f6d', '#e0459b', '#ffffff'] },
  palna: { n: 'Palna', d: 'Baby asleep in a moon cradle', pro: 1, fall: ['#ffffff', '#ffd36a', '#f5788a'] },
  patang: { n: 'Patang', d: 'Kites over the rooftops', pro: 0, fall: ['#e8344e', '#ffb01f', '#19936f', '#e0459b'] }
};

/* ---------- functions: name in English and Hindi, picture, colours ---------- */
const EVK = {
  haldi: ['Haldi', 'हल्दी', 'haldi', '#ffca3a', '#5a2500', '10:00'], mehndi: ['Mehndi', 'मेहंदी', 'mehndi', '#1f7a4d', '#fff6dc', '16:00'], sangeet: ['Sangeet', 'संगीत', 'sangeet', '#d3246b', '#fff0f5', '19:00'],
  baraat: ['Baraat', 'बारात', 'baraat', '#ef6417', '#fff6ea', '18:00'], wedding: ['Wedding', 'शुभ विवाह', 'wedding', '#a01a33', '#fff2dc', '20:00'], reception: ['Reception', 'प्रीतिभोज', 'reception', '#0f5e66', '#eefaf7', '19:30'],
  ring: ['Ring ceremony', 'सगाई', 'ring', '#7a2a63', '#fff0f8', '12:00'], nikah: ['Nikah', 'निकाह', 'nikah', '#0b5a4c', '#f7f1de', '17:00'], walima: ['Walima', 'वलीमा', 'food', '#b8463c', '#fff4ea', '20:00'],
  church: ['Church ceremony', 'चर्च समारोह', 'heart', '#c23a55', '#fff3f4', '11:00'], party: ['Party', 'जश्न', 'cake', '#e2362f', '#fff6ef', '18:00'], games: ['Games and magic', 'खेल और जादू', 'balloon', '#1c7f8f', '#effcff', '17:00'],
  puja: ['Puja', 'पूजा', 'puja', '#e8680f', '#fff7ea', '09:00'], home: ['Griha Pravesh', 'गृह प्रवेश', 'home', '#a01a33', '#fff2dc', '10:00'], naam: ['Naming ceremony', 'नामकरण', 'cradle', '#e0566d', '#fff5f6', '11:00'],
  godh: ['Baby shower', 'गोद भराई', 'cradle', '#d9486a', '#fff3f6', '12:00'], food: ['Lunch', 'भोज', 'food', '#2f7d4f', '#f6fbe9', '13:00'], dinner: ['Dinner', 'रात्रि भोज', 'food', '#7a2a63', '#fff0f8', '20:00'],
  anniv: ['Anniversary party', 'सालगिरह समारोह', 'heart', '#c2185b', '#fff1f6', '19:00'], other: ['Function', 'कार्यक्रम', 'star', '#b5541c', '#fff6ea', '11:00']
};

/* ---------- occasions, with ready wording ---------- */
const OCC = {
  wedding: { n: 'Wedding', two: 1, th: 'dwaar', ev: ['haldi', 'mehndi', 'sangeet', 'wedding', 'reception'], main: 'wedding', bless: '॥ श्री गणेशाय नमः ॥', kick: ['The wedding of', 'शुभ विवाह'], ln: ['With the blessings of our elders, we invite you and your family to celebrate the wedding of', 'बड़ों के आशीर्वाद से हमारे घर शहनाई बजने जा रही है। आप सपरिवार पधारकर वर-वधू को अपना आशीर्वाद दें।'], end: ['Your presence is our blessing', 'आपके आगमन की प्रतीक्षा में'] },
  nikah: { n: 'Nikah', two: 1, th: 'noor', ev: ['mehndi', 'nikah', 'walima'], main: 'nikah', bless: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', kick: ['The nikah of', 'निकाह'], ln: ['With gratitude to Allah, we request the honour of your presence at the nikah of', 'अल्लाह के फ़ज़ल-ओ-करम से, निकाह की इस मुबारक महफ़िल में आपकी शिरकत की गुज़ारिश है।'], end: ['We look forward to your duas', 'आपकी दुआओं के तलबगार'] },
  ring: { n: 'Engagement', two: 1, th: 'rani', ev: ['ring', 'dinner'], main: 'ring', bless: '॥ श्री गणेशाय नमः ॥', kick: ['The engagement of', 'सगाई'], ln: ['Two families are becoming one. Please join us as we celebrate the engagement of', 'दो परिवार एक होने जा रहे हैं। इस खुशी में शामिल होने के लिए आप सपरिवार आमंत्रित हैं।'], end: ['We can’t wait to celebrate with you', 'आपके आगमन की प्रतीक्षा में'] },
  birthday: { n: 'Birthday', age: 1, th: 'mela', ev: ['party', 'games'], main: 'party', bless: '', kick: ['Come to the party', 'जन्मदिन की दावत'], ln: ['Cake, games and lots of noise. Come and celebrate the birthday of', 'केक, खेल और ढेर सारी मस्ती। जन्मदिन मनाने ज़रूर आइए!'], end: ['See you at the party', 'मिलते हैं पार्टी में'] },
  griha: { n: 'Housewarming', fam: 1, th: 'dwaar', ev: ['puja', 'home', 'food'], main: 'home', bless: '॥ श्री गणेशाय नमः ॥', kick: ['Griha Pravesh', 'गृह प्रवेश'], ln: ['We are moving into our new home. Please come with your family and bless it with your first visit.', 'नए घर की नई शुरुआत में आपका आशीर्वाद चाहिए। आप सपरिवार पधारें।'], end: ['Our door is open for you', 'आपके स्वागत में'] },
  naam: { n: 'Baby naming', th: 'palna', ev: ['naam', 'food'], main: 'naam', bless: '', kick: ['Our little one gets a name', 'नामकरण संस्कार'], ln: ['Our family has grown by two tiny feet. Please come and bless our baby at the naming ceremony.', 'हमारे घर नन्हा मेहमान आया है। नामकरण पर पधारकर उसे अपना आशीर्वाद दें।'], end: ['With love from our little one', 'आपके आशीर्वाद की प्रतीक्षा में'], nameHint: 'Baby’s name, or Baby Sharma' },
  godh: { n: 'Baby shower', th: 'palna', ev: ['godh', 'food'], main: 'godh', bless: '', kick: ['Baby shower for', 'गोद भराई'], ln: ['A little one is on the way. Please join us to shower the mother-to-be with love and blessings.', 'नन्हे मेहमान के आने की खुशी में गोद भराई पर आप सादर आमंत्रित हैं।'], end: ['Waiting to celebrate with you', 'आपके आगमन की प्रतीक्षा में'] },
  anniv: { n: 'Anniversary', two: 1, th: 'jharokha', ev: ['anniv', 'dinner'], main: 'anniv', bless: '', kick: ['Celebrating', 'शादी की सालगिरह'], ln: ['Years of love, laughter and togetherness. Please join us for the wedding anniversary of', 'प्रेम और साथ के इतने बरस! सालगिरह के इस जश्न में आप सपरिवार आमंत्रित हैं।'], end: ['Your company will make our day', 'आपके आगमन की प्रतीक्षा में'] },
  puja: { n: 'Puja or mundan', fam: 1, th: 'dwaar', ev: ['puja', 'food'], main: 'puja', bless: '॥ ॐ नमः शिवाय ॥', kick: ['You are invited to', 'सादर आमंत्रण'], ln: ['Please join us with your family for the puja and take prasad with us.', 'पूजा में सपरिवार पधारकर प्रसाद ग्रहण करें।'], end: ['With folded hands', 'आपके आगमन की प्रतीक्षा में'], nameHint: 'Satyanarayan Katha' },
  wish: { n: 'Festival wish', wish: 1, th: 'patang', ev: [], main: '', bless: '', kick: ['Wishing you a', 'आपको और आपके परिवार को'], ln: ['May your year be full of good health, happy news and full plates.', 'नया साल आपके लिए सेहत, खुशियाँ और तरक्की लाए।'], end: ['With love from', 'शुभकामनाओं सहित'], nameHint: 'Happy New Year' },
  other: { n: 'Any other event', fam: 1, th: 'patang', ev: ['other', 'dinner'], main: 'other', bless: '', kick: ['You are invited to', 'सादर आमंत्रण'], ln: ['Please join us with your family. It will not be the same without you.', 'आप सपरिवार सादर आमंत्रित हैं।'], end: ['We look forward to seeing you', 'आपके आगमन की प्रतीक्षा में'], nameHint: 'Farewell party, shop opening …' }
};
const TX = {
  en: { and: '&', open: 'Tap to open', dear: 'Dear', map: 'Open map', cal: 'Add to calendar', left: 'Counting the days', u: ['days', 'hours', 'min', 'sec'], today: 'Today is the day!', past: 'Thank you for celebrating with us', ph: 'Our photos', rsvp: 'Will you come?', q: 'Please tell us, so we can plan for you.', nm: 'Your name', yes: 'Yes, we will', no: 'Sorry, can’t', cnt: 'How many people?', msg: 'A message (optional)', send: 'Send reply', wa: 'Reply on WhatsApp', ok: 'Thank you! Your reply has reached the family.', err: 'That did not go through. Please check your internet and try again.', call: 'Call', live: 'Watch live', lq: 'Cannot travel? Join us from home.', turn: a => `turns ${a}`, on: 'onwards', un: 'Together for', yrs: a => `${a} years together` },
  hi: { and: 'संग', open: 'खोलने के लिए छुएँ', dear: 'आदरणीय', map: 'नक्शा देखें', cal: 'कैलेंडर में जोड़ें', left: 'शुभ घड़ी में शेष', u: ['दिन', 'घंटे', 'मिनट', 'सेकंड'], today: 'आज वह शुभ दिन है!', past: 'पधारने के लिए धन्यवाद', ph: 'हमारी तस्वीरें', rsvp: 'क्या आप आ रहे हैं?', q: 'कृपया बताएँ, ताकि हम तैयारी कर सकें।', nm: 'आपका नाम', yes: 'जी हाँ, आएँगे', no: 'नहीं आ पाएँगे', cnt: 'कितने लोग?', msg: 'संदेश (ज़रूरी नहीं)', send: 'उत्तर भेजें', wa: 'व्हाट्सऐप पर उत्तर दें', ok: 'धन्यवाद! आपका उत्तर परिवार तक पहुँच गया है।', err: 'उत्तर नहीं भेजा जा सका। इंटरनेट देखकर दोबारा कोशिश करें।', call: 'फ़ोन करें', live: 'लाइव देखें', lq: 'आ नहीं पा रहे? घर बैठे शामिल हों।', turn: a => `${a} साल`, on: 'से', yrs: a => `साथ के ${a} साल` }
};

/* ---------- dates: always Indian time, never shifted by the phone ---------- */
const MON = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'] };
const DAY = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] };
const dparts = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3], w: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() } : null; };
const fdate = (d, l, wk = 1) => { const p = dparts(d); return p ? (wk ? DAY[l][p.w] + ', ' : '') + p.d + ' ' + MON[l][p.m] + ' ' + p.y : ''; };
const ftime = (t, l) => { const m = /^(\d\d):(\d\d)$/.exec(t || ''); if (!m) return ''; const h = +m[1], mm = m[2] === '00' ? '' : ':' + m[2], h12 = h % 12 || 12; if (l === 'hi') return (h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 19 ? 'शाम' : 'रात') + ' ' + h12 + mm + ' बजे'; return h12 + mm + (h < 12 ? ' am' : ' pm'); };
const stamp = e => { const p = dparts(e?.d); if (!p) return 0; const [h, m] = (e.t || '10:00').split(':').map(Number); return Date.UTC(p.y, p.m, p.d, h, m) - 19800000; };
const mainEv = inv => { const o = OCC[inv.occ] || OCC.other; return inv.ev.find(e => e.k === o.main && e.d) || inv.ev.find(e => e.d) || null; };
const evName = (e, l) => e.n || (EVK[e.k] || EVK.other)[l === 'hi' ? 1 : 0];
const mapURL = (e, inv) => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps)\S*$/i.test(e.m || '') ? e.m : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([e.v, inv.city].filter(Boolean).join(', '));
const calURL = (e, inv, l) => { const s = stamp(e), z = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(evName(e, l) + ': ' + plainNames(inv)) + '&dates=' + z(s) + '/' + z(s + 10800000) + '&location=' + encodeURIComponent([e.v, inv.city].filter(Boolean).join(', ')); };
const LIVE = /^https:\/\/((www\.|m\.)?youtube\.com\/|youtu\.be\/|([a-z0-9-]+\.)?zoom\.us\/|meet\.google\.com\/|(www\.|m\.)?facebook\.com\/|fb\.watch\/|(www\.)?instagram\.com\/)[\w\-./?=&%+@~:]*$/i;
const plainNames = inv => { const o = OCC[inv.occ] || OCC.other, hi = inv.lang === 'hi' || isHi(inv.a); return o.two && inv.b ? `${inv.a} ${hi ? 'संग' : 'and'} ${inv.b}` : inv.a || o.n; };
const shareTitle = inv => { const o = OCC[inv.occ] || OCC.other, hi = inv.lang === 'hi', n = plainNames(inv); return o.wish ? `${inv.a}${inv.host ? (hi ? ' · ' : ' from ') + inv.host.split('\n')[0] : ''}` : hi ? `${n} · ${o.kick[1]}` : inv.occ === 'wedding' ? `${n}: wedding invitation` : inv.occ === 'birthday' ? `${n}’s birthday party` : `${n}: ${o.n.toLowerCase()} invitation`; };

/* ---------- ornaments between parts, one per design ---------- */
let _u = 0;
function orn(th) {
  const u = 'o' + (++_u), row = (n, st, f) => Array.from({ length: n }, (_, i) => f(i, (i - (n - 1) / 2) * st)).join('');
  const o = {
    dwaar: () => `<defs>${flowersDef(u)}</defs>` + row(9, 21, (i, x) => U(u + 'l', x, -2, .5) + U(u + (i % 2 ? 'y' : 'o'), x, 0, 1, i * 20)),
    jharokha: () => row(7, 26, (i, x) => P(`M${x - 11} 14V2A11 13 0 0 1 ${x + 11} 2V14Z`, 'none', 'stroke="#f2b661" stroke-width="1.8"') + C(x, 4, 3, i === 3 ? '#f0846e' : '#f2b661')),
    kamal: () => [-60, 60, -30, 30, 0].map((r, i) => G(`translate(0 14) rotate(${r})`, P('M0 0C-9 -9 -8 -25 0 -31C8 -25 9 -9 0 0Z', i > 3 ? '#ffd9e4' : i > 1 ? '#ff9dbb' : '#f2628f'))).join('') + P('M-90 12Q-55 4 -26 12M90 12Q55 4 26 12', 'none', 'stroke="#7fd0b8" stroke-width="2"'),
    noor: () => row(5, 34, (i, x) => { let d = ''; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, q = k % 2 ? 10 : 13.4; d += (k ? 'L' : 'M') + f1(x + Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); } return P(d + 'Z', i % 2 ? '#d9a441' : '#0b5a4c') + C(x, 0, 4, i % 2 ? '#0b5a4c' : '#d4506d'); }),
    mela: () => row(9, 21, (i, x) => P(`M${x - 10} -10H${x + 10}L${x} 13Z`, ['#f2433c', '#ffc62e', '#1c8f6d', '#e0459b', '#ff8a2a'][i % 5])) + P('M-100 -10H100', 'none', 'stroke="#5b1a2e" stroke-width="1.6"'),
    palna: () => row(5, 34, (i, x) => i === 2 ? P('M4 -14A14 14 0 1 0 14 8A11 11 0 1 1 4 -14Z', '#ffc94d') : P(`M${x} ${-9 + i % 2 * 5}l2.4 6.6l6.6 2.4l-6.6 2.4l-2.4 6.6l-2.4 -6.6l-6.6 -2.4l6.6 -2.4Z`, '#f5788a')),
    patang: () => row(5, 36, (i, x) => P(`M${x} -15l12 15l-12 15l-12 -15Z`, ['#e8344e', '#ffb01f', '#19936f', '#e0459b', '#5a3fa8'][i]) + P(`M${x} -15l12 15l-12 15Z`, '#000000', 'opacity=".14"')),
    rani: () => G('scale(1)', P(petals(16, 5, 24, 0, 10, .2), '#ffe9f1') + C(0, 0, 9, '#ffd23f')) + row(8, 20, (i, x) => Math.abs(x) > 28 ? C(x * 1.12, 0, Math.abs(x) > 60 ? 2.4 : 4, '#ffd23f') : '')
  }[th];
  return svg('-104 -32 208 64', o ? o() : '', 'orn');
}

/* ---------- names that always fit their space ---------- */
const nameBlock = (inv, T) => {
  const o = OCC[inv.occ] || OCC.other;
  if (o.two && inv.b) return `<span class="n">${esc(inv.a)}</span><i>${T.and}</i><span class="n">${esc(inv.b)}</span>`;
  const ws = String(inv.a || '').trim().split(/\s+/), L = [];
  ws.forEach(w => { const p = L[L.length - 1]; if (p && (p + ' ' + w).length <= (o.wish || o.fam ? 13 : 11)) L[L.length - 1] = p + ' ' + w; else L.push(w); });
  return L.map(x => `<span class="n">${esc(x)}</span>`).join('') + (o.age && inv.age ? `<span class="n ag" style="font-size:.6em">${esc(T.turn(inv.age))}</span>` : '');
};
function fitNames(root) {
  root.querySelectorAll('.nms').forEach(el => {
    const box = el.parentElement, W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const others = [...box.children].filter(c => c !== el).reduce((a, c) => a + c.offsetHeight, 0), mx = +el.dataset.mx * W / 100, sc = (box.getBoundingClientRect().width / W) || 1;
    const amp = el.querySelector('i'), ns = [...el.querySelectorAll('.n:not(.ag)')], wide = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width / sc; };
    const size = one => {                                 // names on one line, or one under the other
      el.classList.toggle('st', !one); el.style.fontSize = '100px'; ns.forEach((n, i) => { n.style.display = one ? 'inline' : 'block'; n.style.marginInlineEnd = one && !amp && i < ns.length - 1 ? '.26em' : ''; });
      const w = one ? wide(el) : Math.max(...[...el.querySelectorAll('.n')].map(wide)); return Math.min(100 * W / Math.max(1, w) * .97, 100 * (H - others) / el.offsetHeight, mx);
    };
    const b = size(false), a = ns.length > 1 ? size(true) : 0, one = a >= b * .92; if (a && !one) size(false);
    el.style.fontSize = Math.max(8, one ? a : b) + 'px';
  });
}

/* ---------- petals, balloons, stars falling after the tap ---------- */
function fall(cv, cols, kind) {
  const c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
  const up = kind === 'mela', ps = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * W, y: up ? H + Math.random() * H * .8 : -Math.random() * H * .9 - 10, r: (3 + Math.random() * 4) * W / 390, v: (50 + Math.random() * 70) * (up ? -1.3 : 1), a: Math.random() * 6, s: .6 + Math.random() * 2, c: cols[i % cols.length] }));
  let t0 = 0, on = true; const t = now => {
    if (!on || !cv.isConnected) return; const dt = Math.min(.05, (now - (t0 || now)) / 1000); t0 = now; c.clearRect(0, 0, W, H); let live = 0;
    for (const p of ps) { p.y += p.v * dt; p.a += p.s * dt; p.x += Math.sin(p.a) * 26 * dt; if (up ? p.y < -20 : p.y > H + 20) continue; live++; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .55 + .45 * Math.sin(p.a * 1.7)); c.fillStyle = p.c; c.beginPath(); if (kind === 'palna' || kind === 'noor') { for (let i = 0; i < 8; i++) { const q = i % 2 ? p.r * .4 : p.r * 1.25, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } } else if (kind === 'patang') { c.moveTo(0, -p.r * 1.4); c.lineTo(p.r, 0); c.lineTo(0, p.r * 1.4); c.lineTo(-p.r, 0); } else c.ellipse(0, 0, p.r * .72, p.r * 1.35, 0, 0, 7); c.fill(); c.restore(); }
    if (live) requestAnimationFrame(t); else c.clearRect(0, 0, W, H);
  }; requestAnimationFrame(t); return () => { on = false; };
}

/* ---------- music, made by the phone itself: santoor over a tanpura ---------- */
const Music = {
  ctx: null, on: false,
  pluck(f, dur, bright) { const sr = this.ctx.sampleRate, n = Math.floor(sr * dur), N = Math.max(2, Math.round(sr / f)), b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), ring = new Float32Array(N); for (let i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * (1 - Math.abs(2 * i / N - 1) * (1 - bright)); let p = 0, last = 0; const k = Math.pow(.001, 1 / (f * dur)); for (let i = 0; i < n; i++) { const v = ring[p], nx = ring[(p + 1) % N]; ring[p] = k * (v * (.5 + bright * .2) + nx * (.5 - bright * .2)); last += .55 * (v - last); d[i] = last; p = (p + 1) % N; } const e = Math.floor(sr * .03); for (let i = 0; i < e; i++) d[n - 1 - i] *= i / e; return b; },
  start() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; if (!this.ctx) {
      const x = this.ctx = new A(), sa = 277.18, sc = [.5, .5625, .625, .75, .8333, 1, 1.125, 1.25, 1.5, 1.6667, 2, 2.25, 2.5]; this.n = sc.map(r => this.pluck(sa * r, 2.4, .85)); this.t = [.375, .5, .5, .25].map(r => this.pluck(sa * r, 5, .35));
      this.out = x.createGain(); this.out.gain.value = 0; const cp = x.createDynamicsCompressor(); this.out.connect(cp); cp.connect(x.destination);
      const L = Math.floor(x.sampleRate * 1.9), ir = x.createBuffer(2, L, x.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } this.rv = x.createConvolver(); this.rv.buffer = ir; const g = x.createGain(); g.gain.value = .22; this.rv.connect(g); g.connect(this.out);
    }
    const x = this.ctx; x.resume(); this.on = true; this.out.gain.cancelScheduledValues(x.currentTime); this.out.gain.setTargetAtTime(.5, x.currentTime, .6); if (this.tm) return true;
    let at = x.currentTime + .1, step = 0, i = 5; const hit = (b, t, g) => { const s = x.createBufferSource(), a = x.createGain(); s.buffer = b; a.gain.value = g; s.connect(a); a.connect(this.out); a.connect(this.rv); s.start(t); };
    const PH = [[5, 6, 7, 6, 5, 4, 3, 4], [5, 5, 6, 7, 8, 7, 6, 5], [8, 9, 10, 9, 8, 7, 6, 7], [7, 6, 5, 4, 5, 6, 5, -1], [10, 9, 8, 9, 8, 7, 6, 5], [3, 4, 5, 6, 7, 8, 7, 6]]; let ph = PH[0];
    this.tm = setInterval(() => { while (at < x.currentTime + .6) { const b = step % 8; if (!b) ph = PH[step < 8 ? 0 : Math.floor(Math.random() * PH.length)]; const n = ph[b]; if (n >= 0 && !(b % 2 && Math.random() < .22)) { hit(this.n[n], at, b % 4 ? .3 : .42); if (b % 4 === 0) hit(this.n[Math.max(0, n - 5)], at + .012, .16); if (Math.random() < .16) hit(this.n[n], at + .13, .2); } if (step % 4 === 0) hit(this.t[step / 4 % 4], at, .34); at += .27; step++; } }, 200); return true;
  },
  stop() { this.on = false; if (this.ctx) this.out.gain.setTargetAtTime(0, this.ctx.currentTime, .15); setTimeout(() => { if (!this.on && this.tm) { clearInterval(this.tm); this.tm = 0; this.ctx.suspend(); } }, 900); }
};
const SPK = on => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9.5l5 5M22 9.5l-5 5"/>'}</svg>`;

/* cover only: used by the page, the gallery and the picture card */
function coverHTML(inv, o = {}) {
  const th = COVERS[inv.th] ? inv.th : 'dwaar', l = inv.lang === 'hi' ? 'hi' : 'en', T = TX[l], oc = OCC[inv.occ] || OCC.other, k = COVERS[th]('v' + (++_u)), m = mainEv(inv), li = l === 'hi' ? 1 : 0;
  const kick = inv.kick || (inv.occ === 'anniv' && inv.age ? T.yrs(inv.age) : oc.kick[li]);
  return `<section class="cv${o.open ? ' on' : ''}">${k.sky || ''}${k.top || ''}<div class="scene">${k.scene}
    <div class="t1"><p class="kick">${esc(kick)}</p><h1 class="nms${isHi(inv.a) ? ' dv' : ''}" data-mx="${{ rani: 30, dwaar: 17, noor: 26, mela: 24, patang: 23 }[th] || 22}">${nameBlock(inv, T)}</h1></div>
    <div class="t2">${inv.bless ? `<p class="bls">${esc(inv.bless)}</p>` : ''}${o.to ? `<p class="gst">${T.dear}<b>${esc(o.to)}</b></p>` : ''}${m ? `<p class="dte">${esc(fdate(m.d, l, 0))}</p>` : ''}<p class="cty">${esc(oc.wish ? (inv.host || '').split('\n')[0] : inv.city || '')}</p></div>
    <button class="tap" type="button">${T.open}</button>
    <svg class="dwn" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14l11 11 11-11"/></svg></div>
    <canvas class="fall"></canvas></section>`;
}

/* the whole page.  o = {to, api, id, pro, home, preview, still} */
function renderInvite(root, inv, o = {}) {
  const l = inv.lang === 'hi' ? 'hi' : 'en', T = TX[l], oc = OCC[inv.occ] || OCC.other, li = l === 'hi' ? 1 : 0, th = COVERS[inv.th] ? inv.th : 'dwaar', evs = inv.ev.filter(e => e.d || e.v || e.n), m = mainEv(inv), ph = String(inv.phone || '').replace(/\D/g, ''), wa = ph.length === 10 ? '91' + ph : ph;
  const kids = !oc.wish && [[inv.a, inv.pa], oc.two ? [inv.b, inv.pb] : 0].filter(Boolean), lines = inv.line || oc.ln[li];
  const intro = `<section class="sec intro">${orn(th)}${inv.bless ? `<p class="bls">${esc(inv.bless)}</p>` : ''}${o.to ? `<p class="to">${T.dear}<b>${esc(o.to)}</b></p>` : ''}<p class="ln">${esc(lines)}</p>${kids && !oc.fam ? kids.filter(k => k[0]).map(([n, p], i) => `${i ? `<p class="amp">${T.and}</p>` : ''}<h2 class="nm">${esc(n)}</h2>${p ? `<p class="pr">${esc(p)}</p>` : ''}`).join('') : ''}</section>`;
  const ev = evs.length ? `<section class="evs">${evs.map(e => { const k = EVK[e.k] || EVK.other; return `<article class="ev" style="--eb:${k[3]};--ei:${k[4]}"><div class="ei">${icon(k[2])}</div><div><h3>${esc(evName(e, l))}</h3>${e.d ? `<p class="wn">${esc(fdate(e.d, l))}${e.t ? `<br>${esc(ftime(e.t, l))}${l === 'en' ? ' ' + T.on : ' ' + T.on}` : ''}</p>` : ''}${e.v ? `<p class="vn">${esc(e.v)}</p>` : ''}${e.x ? `<p class="xn">${esc(e.x)}</p>` : ''}<div class="ac">${e.v || e.m ? `<a href="${esc(mapURL(e, inv))}" target="_blank" rel="noopener">${T.map}</a>` : ''}${e.d ? `<a href="${esc(calURL(e, inv, l))}" target="_blank" rel="noopener">${T.cal}</a>` : ''}</div></div></article>`; }).join('')}</section>` : '';
  const cd = m && stamp(m) ? `<section class="sec cdn"><h2>${T.left}</h2><div class="cd">${T.u.map(x => `<div><b>0</b><span>${x}</span></div>`).join('')}</div></section>` : '';
  const pics = (inv.ph || []).filter(p => /^(data:image\/(jpeg|png|webp);base64,|\/|https:\/\/)/.test(p));
  const phs = pics.length ? `<section class="phw"><div class="sec" style="padding-block:6cqw 5cqw"><h2>${T.ph}</h2></div><div class="phs">${pics.map(p => `<img src="${esc(p)}" alt="" loading="lazy">`).join('')}</div></section>` : '';
  const full = o.pro && inv.rsvp !== 0, rs = !oc.wish && (full || wa) ? `<section class="sec rs"><h2>${T.rsvp}</h2><p class="q">${T.q}</p><form novalidate>${`<label>${T.nm}<input name="n" maxlength="60" autocomplete="name" value="${esc(o.to || '')}"></label><div class="yn"><button type="button" data-y="1" aria-pressed="true">${T.yes}</button><button type="button" data-y="0" aria-pressed="false">${T.no}</button></div><label class="hm">${T.cnt}<span class="stp"><button type="button" data-s="-1" aria-label="-">−</button><output>2</output><button type="button" data-s="1" aria-label="+">+</button></span></label>${full ? `<label>${T.msg}<textarea name="m" rows="2" maxlength="300"></textarea></label>` : ''}`}<p class="er" hidden></p><button class="go" type="submit">${full ? T.send : T.wa}</button></form></section>` : '';
  const live = !oc.wish && (o.pro || o.draft) && LIVE.test(inv.live || '') ? `<section class="sec lv"><h2>${T.live}</h2><p class="q">${T.lq}</p><a href="${esc(inv.live)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>${T.live}</a></section>` : '';
  const end = `<section class="sec end">${orn(th)}<p class="ln">${esc(inv.end || oc.end[li])}</p>${inv.host ? `<p class="hst">${esc(inv.host)}</p>` : ''}${ph && !oc.wish ? `<a class="cl" href="tel:+${wa}">${T.call} ${esc(ph.slice(-10).replace(/(\d{5})(\d{5})/, '$1 $2'))}</a>` : ''}</section>`;
  const u = 'm' + (++_u), made = o.pro ? '' : `<a class="mde" href="${esc(o.home || '#')}" ${o.preview ? 'data-made' : 'target="_blank" rel="noopener"'}>${svg('0 0 400 62', `<defs>${flowersDef(u)}</defs>` + Array.from({ length: 13 }, (_, i) => U(u + 'l', i * 33.3, 8, .8)).join('') + Array.from({ length: 25 }, (_, i) => U(u + (i % 2 ? 'o' : 'y'), i * 16.65, 7, .9, i * 17)).join(''))}<b>${oc.wish ? 'Send your own wish' : 'Make your own invitation'}</b>Free to make, opens on any phone.<br><span>Start free on Toran</span></a>`;
  root.innerHTML = `<div class="tv t-${th}${o.still ? ' still' : ''}" lang="${l}">${coverHTML(inv, o)}${inv.music !== 0 && o.sound !== 0 ? `<button class="snd" type="button" aria-label="Music" hidden>${SPK(false)}</button>` : ''}${intro}${ev}${cd}${live}${phs}${rs}${end}${made}</div>`;
  const tv = root.firstElementChild, cv = tv.querySelector('.cv'), snd = tv.querySelector('.snd'), $ = s => tv.querySelector(s); let stopFall;
  const fit = () => { fitNames(tv); }; fit(); let rz; const onrz = () => { if (!cv.isConnected) return removeEventListener('resize', onrz); clearTimeout(rz); rz = setTimeout(fit, 150); }; addEventListener('resize', onrz); if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => cv.classList.toggle('off', !e.isIntersecting))); io.observe(cv); } document.fonts?.ready.then(() => cv.isConnected && fit()); setTimeout(() => cv.isConnected && fit(), 900);
  const setSnd = on => { if (snd) { snd.hidden = false; snd.innerHTML = SPK(on); snd.setAttribute('aria-pressed', on); } };
  const open = () => { if (cv.classList.contains('on')) { if (!o.preview || 1) tv.querySelector('.intro').scrollIntoView({ behavior: 'smooth' }); return; } cv.classList.add('on'); setTimeout(fit, 1050); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(() => { stopFall = fall($('.fall'), THEMES[th].fall, th); }, 500); if (snd && Music.start()) setSnd(true); o.onopen && o.onopen(); };
  cv.addEventListener('click', open); const hid = () => { if (!cv.isConnected) return document.removeEventListener('visibilitychange', hid); if (document.hidden && Music.on) { Music.stop(); setSnd(false); } }; document.addEventListener('visibilitychange', hid);
  snd && snd.addEventListener('click', e => { e.stopPropagation(); if (Music.on) { Music.stop(); setSnd(false); } else { Music.start(); setSnd(true); } });
  if (cd) { const bs = tv.querySelectorAll('.cd b'), h = tv.querySelector('.cdn h2'), t0 = stamp(m); const tick = () => { if (!cv.isConnected) return clearInterval(iv); const s = Math.floor((t0 - Date.now()) / 1000); if (s <= 0) { h.textContent = s > -86400 ? T.today : T.past; tv.querySelector('.cd').hidden = true; tv.querySelector('.cd').style.display = 'none'; return; } [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { if (bs[i].textContent !== String(v)) bs[i].textContent = v; }); }; const iv = setInterval(tick, 1000); tick(); }
  const f = $('.rs form'); if (f) {
    let yes = 1, n = 2; const out = f.querySelector('output'), hm = f.querySelector('.hm'), er = f.querySelector('.er');
    f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.y) { yes = +b.dataset.y; f.querySelectorAll('[data-y]').forEach(x => x.setAttribute('aria-pressed', x === b)); hm.style.display = yes ? '' : 'none'; } if (b.dataset.s) { e.preventDefault(); n = Math.max(1, Math.min(30, n + +b.dataset.s)); out.textContent = n; } });
    f.addEventListener('submit', async e => {
      e.preventDefault(); const nm = f.n.value.trim(); er.hidden = true; if (!nm) { f.n.focus(); er.textContent = T.nm + '?'; er.hidden = false; return; }
      if (!full) { const t = l === 'hi' ? (yes ? `नमस्ते, मैं ${nm}। हम ${n} लोग ${plainNames(inv)} के समारोह में आएँगे।` : `नमस्ते, मैं ${nm}। क्षमा करें, हम नहीं आ पाएँगे। ढेर सारी शुभकामनाएँ!`) : (yes ? `Hello, this is ${nm}. ${n} of us will come (${plainNames(inv)}).` : `Hello, this is ${nm}. Sorry, we can’t come (${plainNames(inv)}). Our best wishes!`); const a = document.createElement('a'); a.href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); return; }
      const go = f.querySelector('.go'); go.disabled = true; try { if (!o.preview) { const r = await fetch(o.api + '/rsvp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: o.id, n: nm, y: yes, c: yes ? n : 0, m: f.m?.value.trim() || '' }) }); if (!r.ok) throw 0; } f.innerHTML = `<p class="ok">${T.ok}</p>`; } catch { go.disabled = false; er.textContent = T.err; er.hidden = false; }
    });
  }
  return { open, fit, destroy() { stopFall && stopFall(); if (Music.on) Music.stop(); } };
}
