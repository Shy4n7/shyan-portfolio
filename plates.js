/* Hand-drawn notebook plates, one per project. Each returns an SVG string. */
const NB = (() => {
const INK = '#4a2f1d', TERRA = '#a4472f', W = 1200, H = 760;
let ox = 110, oy = 430;
const P = (x, y, z) => [ox + x * 0.84 - z * 0.55, oy + x * 0.15 + z * 0.42 - y];
const f = v => v.toFixed(1);
const pt = a => a.map(f).join(',');
const poly = (pts, fill, sw = 1.5) => `<polygon points="${pts.map(p => pt(P(...p))).join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const line = (pts, sw = 1.4, extra = '') => `<polyline points="${pts.map(p => pt(P(...p))).join(' ')}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const box = (x, y, z, w, h, d, top = '#f3e6c8') =>
  poly([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]], top) +
  poly([[x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d]], 'url(#hA)') +
  poly([[x + w, y, z], [x + w, y + h, z], [x + w, y + h, z + d], [x + w, y, z + d]], 'url(#hB)');
const card = (x, y, z, w, h, face = '#f6ebd2') =>
  poly([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + 5], [x, y + h, z + 5]], '#f3e6c8') +
  poly([[x + w, y, z], [x + w, y + h, z], [x + w, y + h, z + 5], [x + w, y, z + 5]], 'url(#hB)') +
  poly([[x, y, z + 5], [x + w, y, z + 5], [x + w, y + h, z + 5], [x, y + h, z + 5]], face);
const dip = (x, y, z, w, h, n = 40) => line(Array.from({length: n}, (_, i) => {
  const t = i / (n - 1), d = Math.abs(t - .5), k = d < .12 ? Math.min(1, (.12 - d) / .04) : 0;
  return [x + t * w, y + h * (.7 - .45 * k) + Math.sin(i * 2.3) * 1.2, z];
}), 1.3);
const faceCircle = (cx, cy, z, r, n = 36, sw = 1.3, fill = 'none') => `<polygon points="${Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2; return pt(P(cx + r * Math.cos(a), cy + r * Math.sin(a), z)); }).join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const txtm = (x, y, lines, size = 24, col = INK, rot = 0, fam = 'Caveat') => `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${size}" fill="${col}" ${rot ? `transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}>${lines.map((l, i) => `<tspan x="${f(x)}" dy="${i ? size * 1.05 : 0}">${l}</tspan>`).join('')}</text>`;
const arrow = (x1, y1, x2, y2, bend = -55) => {
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) + bend, a = Math.atan2(y2 - my, x2 - mx), L = 11;
  return `<path d="M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M${f(x2 - L * Math.cos(a - .45))} ${f(y2 - L * Math.sin(a - .45))}L${f(x2)} ${f(y2)}L${f(x2 - L * Math.cos(a + .45))} ${f(y2 - L * Math.sin(a + .45))}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
};

/* objects: each draws at base (x, 0, z) and reports width (x extent) and height */
const O = {
  curve: (x, z) => ({s: box(x - 10, 0, z - 30, 150, 10, 90) + card(x, 10, z, 130, 90) + dip(x + 8, 18, z + 5, 114, 74), w: 140, h: 100}),
  sheets: (x, z) => { let s = ''; [0, 1, 2].forEach(k => { const zz = z + 30 - k * 30; s += card(x + k * 8, 0, zz, 110, 90); for (let r = 0; r < 5; r++) s += line([[x + k * 8 + 12, 72 - r * 13, zz + 5], [x + k * 8 + 96 - (r % 2) * 22, 72 - r * 13, zz + 5]], .9); }); return {s, w: 126, h: 90}; },
  text: (x, z) => { let s = card(x, 0, z, 110, 110); for (let r = 0; r < 7; r++) s += line([[x + 12, 94 - r * 12, z + 5], [x + 98 - (r % 3) * 16, 94 - r * 12, z + 5]], .9); return {s, w: 110, h: 110}; },
  tiles: (x, z) => { let s = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += box(x + i * 30, 0, z - 30 + j * 30, 22, 14 + ((i + j) % 3) * 6, 22, (i + j) % 4 ? '#f3e6c8' : '#e7b9a3'); return {s, w: 112, h: 30}; },
  stack: (x, z, n = 10) => { let s = ''; for (let k = 0; k < n; k++) s += box(x, k * 13, z - 50, 110, 8, 110, k === n - 1 ? '#ead2a3' : '#f3e6c8'); return {s, w: 110, h: n * 13}; },
  trio: (x, z) => { let s = ''; [0, 1, 2].forEach(k => { for (let j = 0; j < 6; j++) s += box(x + k * 6, j * 12, z - 60 + k * 50, 70, 7, 40, j === 5 ? ['#ead2a3', '#d9e0ea', '#e7b9a3'][k] : '#f3e6c8'); }); return {s, w: 82, h: 72}; },
  cube: (x, z) => ({s: box(x, 0, z - 30, 60, 60, 60), w: 60, h: 60}),
  qboard: (x, z) => { let s = box(x, 0, z - 50, 170, 10, 130); for (let q = 0; q < 4; q++) { const zz = z - 30 + q * 30; s += line([[x + 10, 10, zz], [x + 160, 10, zz]], 1.3); [x + 30, x + 75, x + 115].forEach((xx, k) => { s += box(xx, 10, zz - 7, 14, 14, 14, k ? '#d9e0ea' : '#ead2a3'); }); if (q < 3) s += line([[x + 96, 17, zz], [x + 96, 17, zz + 30]], 1.1); const c = P(x + 150, 22, zz); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="7" fill="#e7b9a3" stroke="${INK}" stroke-width="1.3"/>`; } return {s, w: 170, h: 30}; },
  clipboard: (x, z) => { let s = card(x, 0, z, 90, 110); [0, 1, 2].forEach(k => { const y = 80 - k * 28; s += line([[x + 12, y, z + 5], [x + 18, y - 7, z + 5], [x + 30, y + 8, z + 5]], 1.6) + line([[x + 42, y, z + 5], [x + 76, y, z + 5]], 1); }); return {s, w: 90, h: 110}; },
  lock: (x, z) => { let s = card(x, 0, z, 90, 100); const c = P(x + 45, 50, z + 5); s += `<rect x="${f(c[0] - 22)}" y="${f(c[1] - 8)}" width="44" height="34" rx="4" fill="#e7b9a3" stroke="${INK}" stroke-width="1.6"/><path d="M${f(c[0] - 13)} ${f(c[1] - 8)}v-12a13 13 0 0 1 26 0v12" fill="none" stroke="${INK}" stroke-width="1.8"/>`; return {s, w: 90, h: 100}; },
  cylinder: (x, z) => { const t = P(x + 50, 100, z), b = P(x + 50, 0, z), rx = 46, ry = 16; const s = `<path d="M${f(b[0] - rx)} ${f(t[1])}V${f(b[1])}A${rx} ${ry} 0 0 0 ${f(b[0] + rx)} ${f(b[1])}V${f(t[1])}" fill="url(#hA)" stroke="${INK}" stroke-width="1.5"/><path d="M${f(b[0] - rx)} ${f(t[1] + 34)}A${rx} ${ry} 0 0 0 ${f(b[0] + rx)} ${f(t[1] + 34)}M${f(b[0] - rx)} ${f(t[1] + 68)}A${rx} ${ry} 0 0 0 ${f(b[0] + rx)} ${f(t[1] + 68)}" fill="none" stroke="${INK}" stroke-width="1.1"/><ellipse cx="${f(t[0])}" cy="${f(t[1])}" rx="${rx}" ry="${ry}" fill="#f3e6c8" stroke="${INK}" stroke-width="1.5"/>`; return {s, w: 100, h: 116}; },
  bubble: (x, z) => { let s = card(x, 20, z, 120, 80); s += poly([[x + 20, 20, z + 5], [x + 14, 0, z + 5], [x + 40, 20, z + 5]], '#f6ebd2', 1.4); for (let r = 0; r < 3; r++) s += line([[x + 14, 80 - r * 17, z + 5], [x + 104 - r * 18, 80 - r * 17, z + 5]], 1); return {s, w: 120, h: 100}; },
  globe: (x, z) => { let s = card(x, 0, z, 110, 110) + faceCircle(x + 55, 55, z + 5, 40, 40, 1.6, '#d9e0ea'); [14, 28].forEach(rx => { s += line(Array.from({length: 31}, (_, i) => { const a = i / 30 * Math.PI * 2; return [x + 55 + rx * Math.cos(a), 55 + 40 * Math.sin(a), z + 5]; }), .9); }); s += line([[x + 55, 15, z + 5], [x + 55, 95, z + 5]], .9); [-24, 0, 24].forEach(o => { const r = Math.sqrt(1600 - o * o); s += line([[x + 55 - r, 55 + o, z + 5], [x + 55 + r, 55 + o, z + 5]], .9); }); return {s, w: 110, h: 110}; },
  galaxy: (x, z) => { let s = card(x, 0, z, 110, 110, '#e9dcc0'); [0, Math.PI].forEach(ph => { s += line(Array.from({length: 40}, (_, i) => { const a = i / 39 * 3.6 + ph, r = 4 + i * 1.05; return [x + 55 + r * Math.cos(a), 55 + r * Math.sin(a) * .8, z + 5]; }), 1.4); }); const c = P(x + 55, 55, z + 5); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="5" fill="${INK}"/>`; return {s, w: 110, h: 110}; },
  bars: (x, z) => { let s = card(x, 0, z, 120, 100); [30, 46, 38, 60, 52, 70, 64].forEach((v, i) => { const xx = x + 12 + i * 14; s += poly([[xx, 10, z + 5], [xx + 9, 10, z + 5], [xx + 9, 10 + v, z + 5], [xx, 10 + v, z + 5]], i === 5 ? '#e7b9a3' : '#ead2a3', 1.1); }); return {s, w: 120, h: 100}; },
  forecast: (x, z) => { let s = card(x, 0, z, 130, 100); s += line(Array.from({length: 18}, (_, i) => [x + 10 + i * 6, 40 + 18 * Math.sin(i * .7) + i * .8, z + 5]), 1.4); s += line(Array.from({length: 6}, (_, i) => [x + 112 + i * 3, 52 + 18 * Math.sin((17 + i) * .7) + 14, z + 5]), 1.4, 'stroke-dasharray="3 4"'); s += line([[x + 112, 10, z + 5], [x + 112, 92, z + 5]], .8, 'stroke-dasharray="2 4"'); return {s, w: 130, h: 100}; },
  interval: (x, z) => { let s = card(x, 0, z, 130, 90); s += line([[x + 10, 40, z + 5], [x + 120, 40, z + 5]], 1); s += poly([[x + 40, 34, z + 5], [x + 92, 34, z + 5], [x + 92, 46, z + 5], [x + 40, 46, z + 5]], '#e7b9a3', 1.2); s += line([[x + 40, 26, z + 5], [x + 40, 54, z + 5]], 1.6) + line([[x + 92, 26, z + 5], [x + 92, 54, z + 5]], 1.6); const c = P(x + 66, 40, z + 5); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="4" fill="${INK}"/>`; return {s, w: 130, h: 90}; },
  house: (x, z) => { let s = card(x, 0, z, 110, 100); s += poly([[x + 25, 20, z + 5], [x + 85, 20, z + 5], [x + 85, 55, z + 5], [x + 55, 80, z + 5], [x + 25, 55, z + 5]], '#ead2a3', 1.5); s += poly([[x + 48, 20, z + 5], [x + 62, 20, z + 5], [x + 62, 40, z + 5], [x + 48, 40, z + 5]], '#f6ebd2', 1.2); return {s, w: 110, h: 100}; },
  lens: (x, z) => { let s = card(x, 0, z, 110, 100) + faceCircle(x + 48, 58, z + 5, 26, 30, 2, '#d9e0ea'); s += line([[x + 66, 40, z + 5], [x + 92, 14, z + 5]], 4); return {s, w: 110, h: 100}; },
  screen: (x, z) => { let s = card(x, 26, z, 130, 84, '#f6ebd2') + box(x + 55, 0, z - 10, 20, 26, 16); [[18, 46], [36, 70], [54, 58], [72, 82], [90, 64], [108, 90]].reduce((a, [u, v]) => { if (a) s += line([[x + a[0], a[1], z + 5], [x + u, v, z + 5]], 1.3); return [u, v]; }, null); return {s, w: 130, h: 110}; },
  book: (x, z) => { let s = box(x, 0, z - 30, 120, 18, 80, '#ead2a3'); for (let r = 0; r < 4; r++) s += line([[x + 10, 18, z - 20 + r * 16], [x + 110, 18, z - 20 + r * 16]], .9); return {s, w: 120, h: 18}; },
  letters: (x, z) => { let s = ''; 'GPT'.split('').forEach((c, i) => { s += box(x + i * 34, 0, z - 10, 26, 26, 26); const p = P(x + i * 34 + 13, 26, z + 3); s += `<text x="${f(p[0] - 7)}" y="${f(p[1] + 4)}" font-family="Caveat" font-size="22" fill="${INK}">${c}</text>`; }); return {s, w: 94, h: 26}; },
  outputs: (x, z, labels) => { let s = ''; const cols = ['#d9e0ea', '#f3e6c8', '#e7b9a3']; const lx = P(x + 26, 24, z - 70)[0] + 22; labels.forEach((l, k) => { const zz = z - 70 + k * 80; s += box(x, 0, zz, 26, 26, 26, cols[k % 3]); const p = P(x + 26, 16, zz); s += `<path d="M${f(p[0] + 3)} ${f(p[1])}H${f(lx - 4)}" stroke="${INK}" stroke-width=".8" stroke-dasharray="3 3" fill="none"/>` + txtm(lx, p[1] + 6, [l], 21, TERRA); }); return {s, w: 26, h: 26}; }
};

const defs = `<defs>
 <pattern id="hA" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0V7" stroke="${INK}" stroke-width=".8" opacity=".55"/></pattern>
 <pattern id="hB" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 0V4" stroke="${INK}" stroke-width=".9" opacity=".75"/></pattern>
 <radialGradient id="st1" cx=".2" cy=".8" r=".5"><stop offset="0" stop-color="#c9a76a" stop-opacity=".45"/><stop offset="1" stop-color="#c9a76a" stop-opacity="0"/></radialGradient>
 <radialGradient id="st2" cx=".85" cy=".2" r=".45"><stop offset="0" stop-color="#c9a76a" stop-opacity=".35"/><stop offset="1" stop-color="#c9a76a" stop-opacity="0"/></radialGradient>
 <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .16 0"/></filter>
</defs>`;
const wrap = (g, title, folio, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${defs}
<rect width="${W}" height="${H}" fill="#ead8b0"/><rect width="${W}" height="${H}" fill="url(#st1)"/><rect width="${W}" height="${H}" fill="url(#st2)"/><rect width="${W}" height="${H}" fill="transparent" filter="url(#grain)"/>
<g filter="url(#ink)">${g}${txtm(40, 62, [title], 46, TERRA, 0, 'Pinyon Script')}${txtm(1050, 62, ['folio ' + folio], 36, TERRA, 0, 'Pinyon Script')}<path d="M40 82H1160" stroke="${TERRA}" stroke-width="1.2"/><path d="M40 88H1160" stroke="${TERRA}" stroke-width=".6"/></g></svg>`;

/* generic plate: stages left to right, labels alternate above and below */
function plate(spec) {
  ox = spec.ox ?? 110; oy = spec.oy ?? 430;
  let g = '', prev = null;
  const gap = spec.gap ?? 220;
  spec.stages.forEach((st, i) => {
    const x = st.x ?? i * gap, z = st.z ?? 0;
    const o = O[st.o](x, z, st.arg);
    g += o.s;
    const topY = P(x + o.w / 2, o.h + 14, z - 40)[1], botY = P(x + o.w / 2, 0, z + 60)[1];
    const cx = P(x + o.w / 2, 0, z)[0];
    const up = st.up ?? (i % 2 === 0);
    if (st.label) {
      const n = st.label.length, lx = cx - 70 + (st.dx || 0);
      g += up ? txtm(lx, topY - 16 - (n - 1) * 26 + (st.dy || 0), st.label, 25) : txtm(lx, botY + 30 + (st.dy || 0), st.label, 25);
    }
    const a = P(x, o.h + 6, z), b = P(x + o.w, o.h + 6, z);
    if (prev && !st.noArrow) g += arrow(prev[0] + 4, prev[1] - 4, a[0] - 4, a[1] - 6, -50);
    if (!st.branch) prev = b;
  });
  (spec.notes || []).forEach(n => { g += txtm(n.x, n.y, n.t, n.s || 24, n.c ? TERRA : INK, n.r || 0); });
  return wrap(g, spec.title, spec.folio, spec.alt);
}

/* QViT-Exo, the hand-placed original */
function qvit() {
  ox = 110; oy = 430;
  let g = '';
  g += box(-10, 0, -20, 170, 10, 110) + card(0, 10, 20, 150, 100) + dip(10, 18, 25, 130, 80);
  [0, 1, 2].forEach(k => { const z = 40 - k * 34; g += card(200 + k * 8, 0, z, 120, 90) + dip(208 + k * 8, 6, z + 5, 104, 76, 34); });
  const img = (x, z, kind) => { let s = card(x, 0, z, 96, 96);
    if (kind === 'rp') for (let k = 0; k < 9; k++) { const o = k * 10; s += line([[x + 6 + o, 6, z + 5], [x + 90, 90 - o, z + 5]], .8) + line([[x + 6, 6 + o, z + 5], [x + 90 - o, 90, z + 5]], .8); }
    else for (let k = 1; k < 6; k++) { const r = k * 8; s += line(Array.from({length: 13}, (_, i) => { const a = i / 12 * Math.PI / 2; return [x + 6 + r * Math.cos(a) * 1.9, 6 + r * Math.sin(a) * 1.9, z + 5]; }), .9); }
    return s; };
  g += img(375, 30, 'rp') + img(405, -50, 'gadf');
  for (let k = 0; k < 12; k++) g += box(560, k * 13, -40, 110, 8, 110, k === 11 ? '#ead2a3' : '#f3e6c8');
  g += box(640, 160, 20, 26, 26, 26, '#e7b9a3');
  g += O.qboard(740, 0).s;
  g += O.clipboard(680, 200).s;
  g += box(960, 0, -20, 60, 60, 60);
  g += O.outputs(1080, 10, ['planet', 'false alarm', 'not sure']).s;
  [-57, 23, 103].forEach(z => { g += line([[1020, 30, 10], [1080, 13, z]], 1.1, 'stroke-dasharray="4 5"'); });
  [[95, 262, ["1. a star's brightness,", "recorded by NASA's Kepler"]], [250, 530, ['2. clean out the noise,', 'stack every orbit']], [372, 650, ['3. redraw the signal', 'as two pictures']], [588, 280, ['4. an image AI reads them']], [752, 432, ['5. a tiny quantum circuit', 'sharpens its guess']], [612, 660, ['6. old-school', 'astronomer checks']], [905, 675, ['7. the answer']]].forEach(([x, y, l]) => { g += txtm(x, y, l, 25); });
  const A = [[P(150, 110, 20), P(205, 95, 40)], [P(330, 95, 0), P(380, 100, 30)], [P(500, 100, 0), P(560, 160, -40)], [P(670, 175, -40), P(745, 20, -50)], [P(910, 20, 0), P(960, 62, 0)]];
  A.forEach(([[x1, y1], [x2, y2]]) => { g += arrow(x1, y1 - 6, x2, y2 - 6, -55); });
  { const [x1, y1] = P(770, 60, 205), [x2, y2] = P(960, 30, 40); g += arrow(x1 + 8, y1, x2 - 6, y2 + 6, 60); }
  g += txtm(40, 600, ['when a planet passes in front,', 'its star dims by about 1%'], 24, INK, 3);
  g += txtm(690, 318, ['already trained on everyday photos'], 22, INK, -4);
  g += txtm(300, 150, ['the AI is better at seeing shapes', 'than reading long lists of numbers'], 24, INK, -2);
  g += txtm(860, 712, ['if it isn’t sure, it says so', 'instead of guessing'], 23, INK, -2);
  g += txtm(880, 222, ['catches about 91', 'of every 100 real planets'], 27, TERRA, -4);
  return wrap(g, 'How QViT-Exo hunts for planets', 1, 'Hand-drawn notebook page: how QViT-Exo looks for planets in seven plain steps');
}

const plates = {
  'qvit-exo': qvit,
  'galaxy': () => plate({folio: 2, title: 'How the galaxy sorter works', alt: 'Hand-drawn notebook page: how the galaxy sorter works', gap: 250, stages: [
    {o: 'galaxy', label: ['1. a telescope photo', 'of one galaxy']},
    {o: 'trio', label: ['2. three different image AIs', 'study it separately']},
    {o: 'cube', label: ['3. they vote'], dx: 60},
    {o: 'outputs', arg: ['spiral', 'smooth', 'merging'], label: ['4. its shape, out of', '10 possible kinds'], up: true, dx: 40, dy: -30},
  ], notes: [{x: 60, y: 160, t: ['three models disagree less', 'than any one of them alone']}, {x: 640, y: 650, t: ['right about 88 times', 'out of 100'], s: 30, c: 1, r: -3}, {x: 120, y: 690, t: ['served as a small web app you can try'], s: 23}]}),
  'tinygpt': () => plate({folio: 3, title: 'TinyGPT, built from scratch', alt: 'Hand-drawn notebook page: how TinyGPT learns to write', gap: 230, stages: [
    {o: 'book', label: ["1. Shakespeare's plays,", 'as plain text']},
    {o: 'tiles', label: ['2. chopped into', 'single letters']},
    {o: 'stack', arg: 8, label: ['3. a small transformer', 'I wrote by hand']},
    {o: 'letters', label: ['4. it guesses the', 'next letter']},
    {o: 'text', label: ['5. and writes', 'new lines']},
  ], notes: [{x: 70, y: 160, t: ['version 1 wrote gibberish.', 'version 3 writes readable dialogue.']}, {x: 700, y: 170, t: ['grew 56 times bigger', 'across three versions'], s: 28, c: 1, r: -3}, {x: 520, y: 700, t: ['every part written myself, to learn how it works'], s: 23}]}),
  'qlimate': () => plate({folio: 4, title: 'Classic computers vs quantum, on 30 years of weather', alt: 'Hand-drawn notebook page: Qlimate compares classical and quantum models on climate data', gap: 240, stages: [
    {o: 'globe', label: ['1. NASA satellite records,', '30 years of temperature']},
    {o: 'tiles', label: ['2. averaged for every', 'Indian state'], dx: -90},
    {o: 'stack', arg: 6, z: -70, label: ['3a. classic models'], up: true, branch: true},
    {o: 'qboard', x: 480, z: 90, label: ['3b. quantum models'], up: false, noArrow: true},
    {o: 'forecast', x: 740, label: ['4. temperature', 'forecasts up to 2035'], up: true},
  ], notes: [{x: 60, y: 660, t: ['classic: off by 0.7 °C on average.', 'quantum: off by 6.6 °C, for now.'], s: 27, c: 1, r: 2}, {x: 700, y: 680, t: ['today’s quantum simulators could', 'only learn from 400 examples'], s: 23}]}),
  'knownunknowns': () => plate({folio: 5, title: 'House prices, with an honest range', alt: 'Hand-drawn notebook page: KnownUnknowns gives house price ranges', gap: 270, stages: [
    {o: 'house', label: ['1. details of a house']},
    {o: 'stack', arg: 6, label: ['2. a price model']},
    {o: 'sheets', label: ['3. checked on houses', 'it has never seen']},
    {o: 'interval', label: ['4. a price range,', 'not one guess']},
  ], notes: [{x: 70, y: 160, t: ['most models give one number', 'and hide how unsure they are']}, {x: 700, y: 690, t: ['the range is calibrated:', 'it says how sure it is'], s: 28, c: 1, r: -3}]}),
  'pdf-rag': () => plate({folio: 6, title: 'Chat with any PDF', alt: 'Hand-drawn notebook page: how PDF-RAG answers questions from a document', gap: 225, stages: [
    {o: 'sheets', label: ['1. your PDF']},
    {o: 'tiles', label: ['2. cut into', 'small passages']},
    {o: 'cylinder', label: ['3. stored by meaning,', 'not by keywords']},
    {o: 'lens', label: ['4. your question finds', 'the closest passages']},
    {o: 'bubble', label: ['5. Gemini answers', 'from those passages']},
  ], notes: [{x: 640, y: 170, t: ['the answer comes from your', 'document, not from guesswork'], s: 27, c: 1, r: -3}]}),
  'sql-rag': () => plate({folio: 7, title: 'Ask a database in plain English', alt: 'Hand-drawn notebook page: how SQL-RAG answers questions about a database safely', gap: 230, stages: [
    {o: 'bubble', label: ['1. you ask a question']},
    {o: 'lock', label: ['2. it checks who you are', 'and what you may see']},
    {o: 'cube', label: ['3. asked before?', 'instant answer'], dx: 70, dy: -40},
    {o: 'cylinder', label: ['4. reads the database,', 'never changes it']},
    {o: 'bubble', label: ['5. a plain-English', 'answer']},
  ], notes: [{x: 60, y: 165, t: ['safety first: read-only,', 'and you only see your own rows'], s: 27, c: 1, r: -2}]}),
  'demandsense': () => plate({folio: 8, title: 'Predicting what shops will sell', alt: 'Hand-drawn notebook page: how DemandSense forecasts retail demand', gap: 270, stages: [
    {o: 'bars', label: ['1. past sales']},
    {o: 'stack', arg: 6, label: ['2. a forecasting model', 'learns the patterns']},
    {o: 'lens', label: ['3. it flags', 'strange days']},
    {o: 'screen', label: ['4. a live dashboard', 'for the shop']},
  ], notes: [{x: 60, y: 165, t: ['built on a practice dataset', 'shaped like Tamil Nadu shops']}, {x: 700, y: 690, t: ['online and usable,', 'not just a notebook'], s: 28, c: 1, r: -3}]})
};
return {plates};
})();
