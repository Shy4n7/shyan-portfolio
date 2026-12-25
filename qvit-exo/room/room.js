// The QViT-Exo control room. It reads the public files that every search writes to the hunt-log
// branch, and falls back to the saved copy in data/ where it can't reach them. The last search is
// replayed star by star: the globe of the sky turns to the star, and the plot draws its
// strongest dip. Nothing here is made up: a curve is a model of the measured depth and length.
{
const $ = id => document.getElementById(id), all = (q, root = document) => [...root.querySelectorAll(q)];
const LIVE = 'https://raw.githubusercontent.com/Shy4n7/QViT-Exo/hunt-log/';
const RUNS = 'https://api.github.com/repos/Shy4n7/QViT-Exo/actions/workflows/nightly-search.yml/runs?per_page=30';
const MIN = 6e4, HOUR = 60 * MIN, DAY = 24 * HOUR, RAD = Math.PI / 180, NIGHTS = 28;
const START = 18 * HOUR + 23 * MIN;                // first start of the night, UTC
const LOST = 32, FEW = 50, SLOW = 20, PICKY = 10;  // hours, stars, minutes per 50 stars, signals per 100 stars
const EARLIER = 7194;                              // stars searched before the nightly search (README of QViT-Exo)
const REPORTED = 2, CONFIRMED = 0;                 // written by hand, from the README
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
const num = n => n.toLocaleString('en-GB'), plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
const fmt = options => { const f = new Intl.DateTimeFormat('en-GB', options); return t => f.format(new Date(t)); };
const clock = t => new Intl.DateTimeFormat(undefined, {hour: 'numeric', minute: '2-digit'}).format(new Date(t)), short = fmt({day: 'numeric', month: 'short'});
const night = t => Math.floor((t - DAY / 2) / DAY); // a night runs from noon to noon, UTC

/* Reading */
function table(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/).map(l => l.split(','));
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
async function get(url) { const r = await fetch(url, {cache: 'no-store'}); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); }
async function read() {
  const files = base => Promise.all(['stars_searched.csv', 'signals_rejected.csv', 'batches.csv'].map(n => get(base + n)));
  let texts, live = true, runs = null;
  try { texts = await files(LIVE); } catch { live = false; texts = await files('data/'); }
  if (live) try { runs = JSON.parse(await get(RUNS)).workflow_runs; } catch { /* the checks that need it say so */ }
  const [stars, rejected, batches] = texts.map(table);
  for (const b of batches) { b.at = +new Date(b.at); for (const k of ['stars', 'dips', 'passed', 'minutes']) b[k] = +b[k]; }
  return {live, runs, stars, batches, rejected: new Map(rejected.map(r => [r.tic, r]))};
}

let room, dots = [], newest = [], reel = [], picked = null;

/* Why a dip was turned away. A dip can fail for several reasons: the first that fits, from the most telling, counts. */
const REASONS = [
  ['It is really two stars', ['odd_even_equal', 'secondary<3sig', 'depth<5%', 'rp<2RJ', 'ruled out'], 'came from two stars passing in front of each other', 'two stars'],
  ['A star next door did it', ['centroid<8sig', 'dip_on_target', 'no_known_neighbour_match'], 'came from a star next door', 'next door'],
  ['The star itself flickers', ['not_sinusoid', 'orbit_outside_star'], 'was the star itself flickering', 'just a flicker'],
  ['Too short, or a single glitch', ['not_too_short', 'n_transits>=2', 'no_dominant_event', 'not_at_gap_edges', 'duty_cycle<0.15', 'duration_ok'], 'was too short, or a single glitch', 'too short'],
  ['Lost in the noise', ['snr>=7.1', 'sde>=8'], 'was too faint to tell from noise', 'only noise'],
];
const reason = tic => { const f = room.rejected.get(tic)?.failed.split(';'); return f && REASONS.find(r => f.some(x => r[1].includes(x))); };

/* The sky. Longitude and latitude are counted from the path of the Sun, as TESS's slices are. */
// Every colour comes from the theme in room.css.
const C = new Proxy({}, {get: (seen, k) => seen[k] ??= getComputedStyle(document.documentElement).getPropertyValue(`--${k}`).trim()});
const TILT = 23.4393 * RAD, still = matchMedia('(prefers-reduced-motion:reduce)');
function place(ra, dec) {
  const a = ra * RAD, d = dec * RAD, lat = Math.asin(Math.sin(d) * Math.cos(TILT) - Math.cos(d) * Math.sin(TILT) * Math.sin(a)), lon = Math.atan2(Math.sin(a) * Math.cos(TILT) + Math.tan(d) * Math.sin(TILT), Math.cos(a));
  return {lon, lat, x: Math.cos(lat) * Math.cos(lon), y: Math.cos(lat) * Math.sin(lon), z: Math.sin(lat)};
}
const view = {lon: 0, lat: .5}, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
let axes; // the view as three unit vectors: right, up and towards us
function aim() { const cl = Math.cos(view.lon), sl = Math.sin(view.lon), cb = Math.cos(view.lat), sb = Math.sin(view.lat); axes = [-sl, cl, -sb * cl, -sb * sl, cb, cb * cl, cb * sl, sb]; }
const flat = p => [axes[0] * p.x + axes[1] * p.y, axes[2] * p.x + axes[3] * p.y + axes[4] * p.z, axes[5] * p.x + axes[6] * p.y + axes[7] * p.z];
const at3 = (lon, lat) => ({x: Math.cos(lat) * Math.cos(lon), y: Math.cos(lat) * Math.sin(lon), z: Math.sin(lat)});
// TESS watches each half of the sky in thirteen slices.
const GRID = []; for (let i = 0; i < 13; i++) GRID.push(Array.from({length: 31}, (_, k) => at3(i / 13 * 2 * Math.PI, (-90 + k * 6) * RAD))); for (const b of [-60, -30, 0, 30, 60]) GRID.push(Array.from({length: 73}, (_, k) => at3(k * 5 * RAD, b * RAD)));
const pens = new Map();
function pen(c) { const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); let p = pens.get(c); if (!p || p.w !== w || p.h !== h || p.d !== d) { c.width = Math.round(w * d); c.height = Math.round(h * d); const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); p = {x, w, h, d}; pens.set(c, p); } return p; }
const globe = $('globe'), near = $('close');
const ball = () => { const {w, h} = pen(globe), wide = w > h * 1.25; return {cx: wide ? w * .585 : w / 2, cy: h / 2 + (wide ? 4 : 0), R: Math.min(w * (wide ? .325 : .455), h * .46)}; };
function paintSky() {
  const {x, w, h} = pen(globe); if (!w) return; const {cx, cy, R} = ball(), fresh = new Set(newest), many = dots.length > 1500;
  x.clearRect(0, 0, w, h); const body = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); body.addColorStop(0, C.globe1); body.addColorStop(.62, C.globe2); body.addColorStop(1, C.globe3); x.fillStyle = body; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  x.lineWidth = 1; for (const line of GRID) { x.strokeStyle = C.grid; x.beginPath(); let open = false; for (const p of line) { const [a, b, c] = flat(p); if (c < 0) { open = false; continue; } open ? x.lineTo(cx + a * R, cy - b * R) : x.moveTo(cx + a * R, cy - b * R); open = true; } x.stroke(); }
  x.strokeStyle = C.rim; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
  for (const d of dots) { const [a, b, c] = flat(d.p); if (c < 0) continue; const on = fresh.has(d), r = on ? 2.5 : many ? 1.1 : 2; x.globalAlpha = Math.min(1, .35 + c); x.fillStyle = on ? C.star : C.old; x.beginPath(); x.arc(cx + a * R, cy - b * R, r, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  // The way it came: the last few stars, joined up.
  const i = reel.indexOf(picked); x.strokeStyle = C.now; x.lineWidth = 1.6;
  for (let k = Math.max(1, i - 6); k <= i; k++) { const p = flat(reel[k - 1].p), q = flat(reel[k].p); if (p[2] < 0 || q[2] < 0) continue; x.globalAlpha = 1 - (i - k) * .14; x.beginPath(); x.moveTo(cx + p[0] * R, cy - p[1] * R); x.lineTo(cx + q[0] * R, cy - q[1] * R); x.stroke(); }
  x.globalAlpha = 1;
  if (picked) { const [a, b, c] = flat(picked.p); if (c > 0) { const px = cx + a * R, py = cy - b * R; x.strokeStyle = C.now; x.lineWidth = 2.5; for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.beginPath(); x.moveTo(px + i * 17, py + j * 8); x.lineTo(px + i * 17, py + j * 17); x.lineTo(px + i * 8, py + j * 17); x.stroke(); }
    // Two lines tie the close-up to the part of the sky it shows.
    const g = globe.getBoundingClientRect(), n = near.getBoundingClientRect(), nx = n.left - g.left + n.width / 2, ny = n.top - g.top + n.height / 2, q = n.width / 2, a2 = Math.atan2(ny - py, nx - px); x.strokeStyle = C.lead; x.lineWidth = 1.2; for (const s of [1, -1]) { x.beginPath(); x.moveTo(px + Math.cos(a2 + s * 1.2) * 24, py + Math.sin(a2 + s * 1.2) * 24); x.lineTo(nx - Math.sin(a2) * -s * -q, ny + Math.cos(a2) * -s * -q); x.stroke(); } } }
  const c = pen(near); if (!c.w) return; const k = c.w / 2, Z = R * 8; c.x.fillStyle = C.lens; c.x.fillRect(0, 0, c.w, c.w); c.x.save(); c.x.beginPath(); c.x.arc(k, k, k, 0, 7); c.x.clip();
  c.x.strokeStyle = C.grid; c.x.lineWidth = 1; for (const line of GRID) { c.x.beginPath(); let open = false; for (const p of line) { const [a, b, z] = flat(p); if (z < .4) { open = false; continue; } open ? c.x.lineTo(k + a * Z, k - b * Z) : c.x.moveTo(k + a * Z, k - b * Z); open = true; } c.x.stroke(); }
  for (const d of dots) { const [a, b, z] = flat(d.p); if (z < 0 || Math.abs(a * Z) > k + 6 || Math.abs(b * Z) > k + 6) continue; c.x.fillStyle = d === picked ? C.now : fresh.has(d) ? C.star : C.old; c.x.beginPath(); c.x.arc(k + a * Z, k - b * Z, d === picked ? 5 : 4, 0, 7); c.x.fill(); }
  c.x.restore(); c.x.strokeStyle = C.rim; c.x.lineWidth = 2; c.x.beginPath(); c.x.arc(k, k, k - 1, 0, 7); c.x.stroke();
}
function nearest(sx, sy, within) { const {cx, cy, R} = ball(); let best = null, gap = within; for (const d of dots) { const [a, b, c] = flat(d.p); if (c < .05) continue; const off = Math.hypot(cx + a * R - sx, cy - b * R - sy) + (reel.includes(d) ? 0 : .6); if (off < gap) { gap = off; best = d; } } return best; }
function stopAt(d) { if (!d) return; hold(); goal = null; spin = 0; const i = reel.indexOf(d); if (i >= 0) pos = i + .96; point(d); }
// Spin the globe by hand: the star nearest the middle is the one it reads. Up and down on a phone scrolls the page.
let hand = null;
globe.addEventListener('pointerdown', e => { if (e.isPrimary && !e.button) hand = {id: e.pointerId, x: e.clientX, y: e.clientY, far: false}; });
globe.addEventListener('pointermove', e => {
  if (hand?.id !== e.pointerId) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y;
  if (!hand.far) { if (Math.hypot(dx, dy) < 8 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return; hand.far = true; hold(); goal = null; spin = 0; globe.setPointerCapture(e.pointerId); }
  const {cx, cy, R} = ball(); view.lon -= dx / R / Math.max(.3, Math.cos(view.lat)); view.lat = Math.max(-1.5, Math.min(1.5, view.lat + dy / R)); hand.x = e.clientX; hand.y = e.clientY; aim(); const d = nearest(cx, cy, R * .3); if (d) { const i = reel.indexOf(d); if (i >= 0) pos = i + .96; point(d); }
});
for (const end of ['pointerup', 'pointercancel']) globe.addEventListener(end, e => { if (hand?.id !== e.pointerId) return; if (end === 'pointerup' && !hand.far) { const b = globe.getBoundingClientRect(); stopAt(nearest(e.clientX - b.left, e.clientY - b.top, 30)); } hand = null; });

/* The plot. pos counts stars: 3.5 is halfway through the fourth star of the last search. */
const PACE = 2800; // ms for each star
let WIDE = 250, pos = 0, running = !still.matches, goal = null, spin = 0, spoken = '';
const trace = $('trace'), row = d => room.rejected.get(d.s.tic), deep = r => Math.min(1, Math.max(.12, Math.log10(+r.depth_ppm / 30) / 3.4));
const depth = r => { const p = +r.depth_ppm / 1e4; return `${p >= 1 ? p.toFixed(1) : p >= .1 ? p.toFixed(2) : p.toFixed(3)}%`; }, long = h => +h < 1 ? `${Math.round(h * 60)} min` : `${(+h).toFixed(1)} h`;
// The light at t (0 to 1 is a day around the dip), from 0 for full light to 1 for the bottom of the deepest dip.
function light(i, t) { const r = reel[i] && row(reel[i]); if (!r) return 0; const half = Math.max(.012, +r.dur_h / 48), k = Math.abs(t - .5) / half; return deep(r) * (k < .72 ? 1 : k < 1 ? (1 - k) / .28 : 0); }
function paintTrace() {
  const {x, w, h} = pen(trace); if (!w) return; WIDE = w < 560 ? 196 : 236;
  const tip = w - Math.min(56, w * .13), from = u => tip - (pos - u) * WIDE, top = 10, room_ = h - 78, y = u => { const i = Math.floor(u); return top + light(i, u - i) * room_; }, first = Math.max(0, pos - tip / WIDE), end = Math.min(pos, reel.length);
  x.clearRect(0, 0, w, h); x.strokeStyle = C.line; x.lineWidth = 1; for (let k = 0; k < 4; k++) { const b = Math.round(top + room_ * k / 3) + .5; x.beginPath(); x.moveTo(0, b); x.lineTo(w, b); x.stroke(); }
  for (let i = Math.floor(first); i < end; i++) {
    const a = from(i), r = row(reel[i]), done = pos - i > .84, stop = Math.min(i + 1, pos); x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(a, 0); x.lineTo(a, h); x.stroke();
    if (r) { // The shade is one step of doubt in the measured depth: its depth divided by its strength.
      const doubt = Math.min(room_ * .2, Math.max(1.5, deep(r) * room_ / +r.snr)); x.fillStyle = C.band; x.beginPath(); for (let u = i; u <= stop; u += .004) x.lineTo(from(u), y(u) - doubt); for (let u = stop; u >= i; u -= .004) x.lineTo(from(u), top + light(i, u - i) * room_ + doubt); x.fill(); }
    x.save(); x.beginPath(); x.rect(a, 0, WIDE - 4, h); x.clip(); x.textBaseline = 'alphabetic'; x.fillStyle = C.ink; x.font = '600 15px Hanken, sans-serif'; x.fillText(`TIC ${reel[i].s.tic}`, a + 9, h - 40);
    x.font = '400 14px Hanken, sans-serif'; x.fillStyle = C.soft; if (r && pos - i > .6) x.fillText(`${depth(r)} deep, ${long(r.dur_h)}`, a + 9, h - 22);
    if (done) { x.font = '600 14px Hanken, sans-serif'; x.fillStyle = C.verdict; x.fillText(`No: ${reason(reel[i].s.tic)?.[3] ?? 'no dip found'}`, a + 9, h - 4); } x.restore();
  }
  x.strokeStyle = C.curve; x.lineWidth = 2.4; x.lineJoin = 'round'; x.beginPath(); for (let u = Math.ceil(first * 250) / 250; u < end; u += .004) x.lineTo(from(u), y(u)); if (pos <= reel.length) x.lineTo(tip, y(pos)); x.stroke();
  const n = lastNight()?.passed ?? 0; if (pos > reel.length) { x.fillStyle = C.ink; x.font = '600 16px Hanken, sans-serif'; const a = from(reel.length) + 9; x.fillText(n ? `${plural(n, 'signal')} passed` : 'Nothing passed', a, h * .4); x.font = '400 14px Hanken, sans-serif'; x.fillText(n ? 'Kept private to look at' : 'End of the search', a, h * .4 + 20); }
  else { const b = y(pos); x.strokeStyle = C.ink; x.lineWidth = 1.5; x.beginPath(); x.moveTo(tip, 0); x.lineTo(tip, top + room_); x.stroke(); x.fillStyle = C.now; x.strokeStyle = C.ink; x.beginPath(); x.arc(tip, b, 6, 0, 7); x.fill(); x.stroke(); }
}

/* Which star the room is pointing at */
function point(d, sure = true) {
  const i = reel.indexOf(d), why = d && reason(d.s.tic), r = d && row(d); if (d) picked = d;
  const key = `${d?.s.tic} ${sure}`; if (key === spoken) return; spoken = key;
  const verdict = !d ? 'the search is over' : i < 0 ? 'from an earlier search' : sure ? (why ? `No: ${why[0].toLowerCase()}` : 'No dip found') : 'checking';
  $('star').replaceChildren(d ? `TIC ${d.s.tic}` : `${reel.length} stars done`, el('small', verdict, verdict.startsWith('No') ? 'no' : ''));
  $('facts').replaceChildren(...(!d ? [] : [['Position', `${(+d.s.ra).toFixed(1)}\u00b0, ${(+d.s.dec).toFixed(1)}\u00b0`], ...(r ? [['Dip', depth(r)], ['Lasts', long(r.dur_h)], ['Every', `${(+r.period).toFixed(1)} days`], ['Strength', (+r.snr).toFixed(1)]] : [])]).map(([k, v]) => { const b = el('div'); b.append(el('dt', k), el('dd', v)); return b; }));
  all('.cells i').forEach(b => b.classList.toggle('on', sure && !!d && b.dataset.tic === d.s.tic));
  const s = $('reel'); s.setAttribute('aria-valuemax', reel.length || 1); s.setAttribute('aria-valuenow', Math.max(1, Math.min(reel.length, Math.floor(pos) + 1))); s.setAttribute('aria-valuetext', `${d ? `star ${i + 1} of ${reel.length}, ` : ''}${verdict}`);
}
function follow() { const i = Math.floor(pos); point(reel[i], pos - i > .84); }
function hold(on = false) { running = on; if (on) { goal = null; spin = 0; } $('run').textContent = on ? 'Pause' : 'Replay'; $('run').setAttribute('aria-pressed', on); }
$('run').addEventListener('click', () => { hold(!running); if (running) { if (pos > reel.length) pos = 0; follow(); } });

/* Winding through the search */
const END = () => reel.length + .9;
function wind(by) { hold(); const was = Math.floor(pos); pos = Math.max(0, Math.min(END(), pos + by)); follow(); if (Math.floor(pos) !== was && !still.matches) navigator.vibrate?.(4); }
function steps(by) { hold(); spin = 0; goal = Math.max(.96, Math.min(END(), Math.floor(goal ?? pos) + by + .96)); if (still.matches) { wind(goal - pos); goal = null; } }
$('back').addEventListener('click', () => steps(-1)); $('on').addEventListener('click', () => steps(1));
// Drag the plot sideways. Let go and it coasts, then settles where the star's verdict is printed.
let drag = null;
trace.addEventListener('pointerdown', e => { if (e.isPrimary && !e.button) drag = {id: e.pointerId, x: e.clientX, at: performance.now(), on: false}; });
trace.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; const now = performance.now(), by = (drag.x - e.clientX) / WIDE; if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 5) return; drag.on = true; hold(); goal = null; spin = 0; trace.setPointerCapture(e.pointerId); } spin = spin * .6 + by / Math.max(8, now - drag.at) * .4; drag.at = now; drag.x = e.clientX; wind(by); });
for (const end of ['pointerup', 'pointercancel']) trace.addEventListener(end, e => { if (drag?.id !== e.pointerId) return; const {on, at} = drag; drag = null; if (!on) return; if (still.matches || performance.now() - at > 90) spin = 0; if (Math.abs(spin) < .0012) settle(); });
const settle = () => { spin = 0; goal = Math.min(END(), Math.floor(pos) + .96); };
function coast(gone) { if (spin) { const was = pos; wind(spin * gone); spin *= .94 ** (gone / 16); if (Math.abs(spin) < .0012 || pos === was) settle(); } else if (goal !== null) { const by = goal - pos; if (Math.abs(by) < .004) { wind(by); goal = null; } else wind(by * (still.matches ? 1 : Math.min(1, gone / 110))); } }
// The strip: one mark for each star of the last search.
const strip = $('reel'), tape = strip.firstElementChild; let slide = null;
const scrub = e => { const b = tape.getBoundingClientRect(), i = Math.max(0, Math.min(reel.length - 1, Math.floor((e.clientX - b.left) / b.width * reel.length))); if (reel[i]) stopAt(reel[i]); };
strip.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; slide = e.pointerId; strip.setPointerCapture(slide); scrub(e); }); strip.addEventListener('pointermove', e => { if (slide === e.pointerId) scrub(e); }); for (const end of ['pointerup', 'pointercancel']) strip.addEventListener(end, () => { slide = null; });
strip.addEventListener('keydown', e => { const by = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10}[e.key]; if (!by) return; e.preventDefault(); steps(by); });
function paintStrip() { const {x, w, h} = pen(tape), n = reel.length, step = w / n, i = Math.floor(pos); if (!w) return; x.clearRect(0, 0, w, h); for (let k = 0; k < n; k++) { const on = k === i, tall = on ? Math.min(h * .72, 34) : Math.min(h * .36, 16); x.fillStyle = on ? C.tick : k < i ? C.done : C.track; x.fillRect(k * step + (on ? -1 : 0), (h - tall) / 2, Math.max(1.4, step - Math.max(1, step * .28)) + (on ? 2 : 0), tall); } }

let before = 0; const seen = new Map([[$('sky'), true], [trace, true]]), watch = new IntersectionObserver(list => list.forEach(i => seen.set(i.target, i.isIntersecting))); for (const n of seen.keys()) watch.observe(n);
function frame(now) {
  requestAnimationFrame(frame); if (!reel.length || now - before < 30) return; const gone = Math.min(120, now - before); before = now;
  if (running) { pos += gone / PACE; if (pos > reel.length + 2) pos = 0; follow(); } else if (!drag) coast(gone);
  if (!hand?.far && picked) { const k = still.matches ? 1 : 1 - .9 ** (gone / 16); view.lon += turn(picked.p.lon - view.lon) * k; view.lat += (picked.p.lat - view.lat) * k; } aim();
  if (seen.get($('sky'))) paintSky(); if (seen.get(trace)) paintTrace(); paintStrip();
}

/* Numbers */
const cloud = () => room.batches.filter(b => b.machine === 'github'), unique = () => new Set(room.stars.map(s => s.tic)).size;
function lastNight() {
  const list = cloud(); if (!list.length) return null;
  const those = list.filter(b => night(b.at) === night(list.at(-1).at)), sum = k => those.reduce((t, b) => t + b[k], 0);
  return {at: list.at(-1).at, stars: sum('stars'), passed: sum('passed'), minutes: sum('minutes'), models: list.at(-1).judge === 'models'};
}
// [label, answer: true, false, null for "not yet" or undefined for "can't tell", what is known, the headline if it is false]
function answers() {
  const l = lastNight(), ago = l && (Date.now() - l.at) / HOUR, twice = room.stars.length - unique(), alone = room.runs?.some(r => r.event === 'schedule'), done = room.runs?.find(r => r.status === 'completed'), pace = l && 50 * l.minutes / l.stars;
  return [
    ['Searched today', l && ago < LOST, !l ? 'first night still to come' : ago < 1 ? 'less than an hour ago' : `${plural(Math.round(ago), 'hour')} ago`, l && `Nothing searched for ${plural(Math.round(ago), 'hour')}.`],
    ['Starts by itself', alone ? true : room.runs ? null : undefined, alone ? 'started by GitHub at night' : room.runs ? 'only started by hand so far' : 'GitHub could not be asked'],
    ['Last run finished', done ? done.conclusion === 'success' : undefined, done ? (done.conclusion === 'success' ? 'it went to the end' : 'stopped early, finished stars are safe') : 'GitHub could not be asked', 'The last run stopped early.'],
    ['Enough new stars', l && l.stars >= FEW, l ? `${num(l.stars)} last time` : '', l && `Only ${plural(l.stars, 'new star')} last time.`],
    ['No star searched twice', twice === 0, twice ? `${plural(twice, 'star')} searched twice` : 'no repeats on the list', `${plural(twice, 'star')} searched twice.`],
    ['Hard to please', l && 100 * l.passed / l.stars <= PICKY, l ? `${l.passed} of ${l.stars} stars passed` : '', 'Far too many signals are passing.'],
    ['Quick enough', l && pace <= SLOW, l ? `${Math.max(1, Math.round(pace))} min for 50 stars` : '', 'The search has become very slow.'],
    ['Trained models', l?.models ? true : null, l?.models ? 'they judge every signal' : 'simple rules decide for now'],
    ["The laptop's stars", unique() >= EARLIER ? true : null, unique() >= EARLIER ? 'on the shared list' : `${num(EARLIER)} still to join`],
  ];
}

/* The screens */
const glide = () => still.matches ? 'auto' : 'smooth';
function bring() { const b = $('sky').getBoundingClientRect(); if (b.bottom < 160 || b.top > innerHeight - 160) $('sky').scrollIntoView({behavior: glide()}); }
// A count steps through the stars it counted.
function nextOf(why) { if (why === 'passed') { hold(); spin = 0; goal = null; pos = END(); follow(); bring(); return; } const mine = reel.filter(d => reason(d.s.tic)?.[0] === why); if (mine.length) { stopAt(mine[(mine.indexOf(picked) + 1) % mine.length]); bring(); } }
$('master').addEventListener('click', () => $('works').scrollIntoView({behavior: glide(), block: 'nearest'}));
function fill() {
  const l = lastNight(), list = answers(), wrong = list.find(a => a[1] === false), on = room.batches.at(-1)?.at;
  const good = list.filter(a => a[1] === true).length, failed = list.filter(a => a[1] === false).length; document.body.className = failed ? 'bad' : good < list.length ? 'part' : ''; $('master').textContent = failed ? `${plural(failed, 'check')} failed` : good < list.length ? `${good} of ${list.length} checks OK` : `All ${list.length} checks OK`;
  $('head').textContent = wrong ? wrong[3] : !l ? 'The first night is still to come.' : `${plural(l.stars, 'new star')} searched. ${l.passed ? `${plural(l.passed, 'signal')} to look at.` : 'Nothing passed the checks.'}`;
  $('copy').hidden = room.live; $('copy').textContent = on ? `Saved copy, ${short(on)} ${clock(on)}` : 'Saved copy';
  $('checks').replaceChildren(...list.map(([q, ok, known]) => { const li = el('li'), left = el('div'); left.append(el('b', q), el('small', known)); li.append(left, el('span', ok === undefined ? "can't tell" : ok === null ? 'not yet' : ok ? 'yes' : 'no', `pill ${ok === undefined ? 'none' : ok === null ? 'wait' : ok ? '' : 'no'}`)); return li; }));
  $('counts').replaceChildren(...[...REASONS.map(r => [r[0], r[0]]), ['Passed every check', 'passed']].map(([name, why]) => {
    const mine = reel.filter(d => reason(d.s.tic)?.[0] === why), li = el('li', undefined, why === 'passed' ? 'yes' : ''), b = el('button'), box = el('div', undefined, 'cells'); b.type = 'button'; b.append(el('span', name), el('b', num(why === 'passed' ? l?.passed ?? 0 : mine.length))); b.addEventListener('click', () => nextOf(why));
    box.append(...mine.map(d => { const i = el('i'); i.dataset.tic = d.s.tic; return i; })); box.addEventListener('click', e => { const off = i => { const r = i.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, i = all('i', box).sort((a, b) => off(a) - off(b))[0]; if (i) { stopAt(reel.find(d => d.s.tic === i.dataset.tic)); bring(); } });
    li.append(b, box); return li;
  }));
  $('odds').replaceChildren(...[['of real planets caught', 227, 293], ['of false alarms passed', 25, 253]].map(([name, part, whole]) => { const d = el('div'), bar = el('i'), p = Math.round(100 * part / whole); bar.style.setProperty('--p', `${p}%`); d.append(el('b', `${p}%`), bar, name, el('small', `${part} of ${whole}`)); return d; }));
  $('oddsay').textContent = l?.models ? 'Tested on stars where the answer is known.' : 'Tested with the trained models, on known stars.';
  $('total').textContent = num(unique());
  $('log').replaceChildren(...[...room.batches.slice(-8).reverse().map(b => [`${short(b.at)} ${clock(b.at)}${b.machine === 'github' ? '' : `, ${b.machine}`}`, `${plural(b.stars, 'star')}, ${b.passed} passed`]), ['Candidates reported before', num(REPORTED)], ['Planets confirmed', num(CONFIRMED)]].map(([k, v]) => { const li = el('li'); li.append(el('span', k), el('span', v)); return li; }));
  $('fresh').textContent = room.live ? 'Read from GitHub a moment ago.' : 'A saved copy, not live.';
  const [a, b] = all('.key li'); a.textContent = newest.length ? `new on ${short(newest[0].s.searched_on + 'T12:00:00Z')}` : 'new'; b.textContent = 'searched earlier';
  const done = new Set(cloud().map(b => night(b.at))), now = night(Date.now()), start = Math.max(Math.min(...done, now), now - NIGHTS + 1), missed = []; for (let n = start; n < now; n++) if (!done.has(n)) missed.push(n); nights(done, start, now, missed);
  const some = [...done].filter(n => n >= start).length; $('nightsay').textContent = `${plural(some, 'night')} searched, ${missed.length ? `${missed.length} missed, last on ${short(missed.at(-1) * DAY + DAY)}` : 'none missed. A miss makes a dip'}.`; $('line').setAttribute('aria-label', $('nightsay').textContent);
}
// The nights drawn like the light of a star: a night it missed makes a dip.
function nights(done, start, now, missed) {
  const svg = $('line'), W = 560, step = W / NIGHTS, X = n => (n - start + .5) * step, TOP = 15, LOW = 36; let path = `M0 ${TOP}`; svg.setAttribute('viewBox', `0 0 ${W} 46`); svg.setAttribute('preserveAspectRatio', 'none');
  for (const n of missed) { const x = X(n), s = step / 2; path += `H${x - s * .95}C${x - s * .5} ${TOP} ${x - s * .6} ${LOW} ${x - s * .2} ${LOW}H${x + s * .2}C${x + s * .6} ${LOW} ${x + s * .5} ${TOP} ${x + s * .95} ${TOP}`; }
  const dot = (n, y, fill, ring = fill) => `<path d="M${X(n)} ${y}h.01" stroke="${ring}" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` + (fill === ring ? '' : `<path d="M${X(n)} ${y}h.01" stroke="${fill}" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
  let marks = ''; for (let n = start; n <= now; n++) marks += missed.includes(n) ? dot(n, LOW, 'var(--no)') : done.has(n) ? dot(n, TOP, 'var(--ok)') : dot(n, TOP, 'var(--panel)', 'var(--soft)');
  svg.innerHTML = `<path d="M${X(now)} ${TOP}H${W}" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="2 6" vector-effect="non-scaling-stroke"/><path d="${path}H${X(now)}" fill="none" stroke="var(--soft)" stroke-width="1.8" vector-effect="non-scaling-stroke"/>${marks}`;
}
function tick() {
  const now = Date.now(), today = Math.floor(now / DAY) * DAY + START, left = Math.floor(((today > now ? today : today + DAY) - now) / 1000), two = n => String(n).padStart(2, '0');
  $('local').textContent = new Intl.DateTimeFormat(undefined, {hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'}).format(now);
  $('next').textContent = `${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
}
async function refresh() {
  const was = room && reel.map(d => d.s.tic).join();
  try { room = await read(); } catch (error) { console.error(error); if (!room) { $('master').textContent = 'No data'; $('head').textContent = 'The list of stars could not be opened. Try again in a few minutes.'; } return; }
  dots = room.stars.filter(s => s.ra !== '' && s.dec !== '').map(s => ({s, p: place(+s.ra, +s.dec)}));
  const last = room.stars.reduce((m, s) => s.searched_on > m ? s.searched_on : m, ''); newest = last ? dots.filter(d => d.s.searched_on === last) : []; reel = newest; spoken = ''; fill();
  if (reel.map(d => d.s.tic).join() !== was) { pos = Math.min(5.3, reel.length); picked = null; } else { picked = dots.find(d => d.s.tic === picked?.s.tic) ?? null; }
  if (running || !picked || reel.includes(picked)) follow(); else point(picked);
}
tick(); setInterval(tick, 1000); hold(running); aim();
Promise.resolve(document.fonts?.load('16px Hanken')).catch(() => {}).then(refresh).then(() => { if (picked) Object.assign(view, {lon: picked.p.lon, lat: picked.p.lat}); requestAnimationFrame(frame); }); setInterval(refresh, 10 * MIN);
}
