// node test/check.js : every file the site asks for exists, and the writing rules hold
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), bad = [];
const need = new Set(['hunt.js', 'share.jpg', 'Shyan_Paul_Resume.pdf', 'moon/still.jpg', 'gpt/gpt.js', 'gpt/worker.js', 'gpt/gpt.bin', 'sql/worker.js', 'sql/sqlite3.wasm', 'galaxy/guess.webp']);
for (const w of [2048, 4096]) for (const n of ['moon', 'relief']) need.add(`moon/${n}-${w}.webp`);
for (const [, f] of html.matchAll(/fonts\/([\w-]+\.woff2)/g)) need.add(`fonts/${f}`);
for (const f of ['index.html', 'room.css', 'room.js', 'data/totals.json', 'data/batches.csv', 'data/stars_searched.csv', 'data/signals_rejected.csv']) need.add(`qvit-exo/room/${f}`);
const keys = [...html.matchAll(/\{k:'([\w-]+)'/g)].map(m => m[1]);
for (const k of keys) for (const f of ['.jpg', '-start.jpg', '.mp4', '-tall.mp4', '-loop.mp4', '-mid.mp4']) need.add(`trailers/${k}${f}`);
for (const k of keys) need.add(`share/${k}.jpg`);
for (const [f, t] of require('../tools/make_pages.js').files()) { need.add(f); const at = path.join(root, f); if (fs.existsSync(at) && fs.readFileSync(at, 'utf8') !== t) bad.push(`${f} is out of date, run node tools/make_pages.js`) }
for (const f of need) if (!fs.existsSync(path.join(root, f))) bad.push(`missing ${f}`);
if (keys.length !== 9) bad.push(`expected 9 projects, found ${keys.length}`);
for (const f of ['index.html', '404.html', 'README.md']) if (/[\u2014\u{1F300}-\u{1FAFF}]/u.test(fs.readFileSync(path.join(root, f), 'utf8'))) bad.push(`em dash or emoji in ${f}`);
console.log(bad.length ? bad.join('\n') : `ok: ${keys.length} projects, ${need.size} files`);
process.exit(bad.length ? 1 : 0);
