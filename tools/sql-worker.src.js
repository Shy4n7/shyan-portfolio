// Built into sql/worker.js with: npx esbuild tools/sql-worker.src.js --bundle --minify --format=esm --outfile=sql/worker.js
/* SQL-RAG's safety net, running on a real SQLite in its own thread.
   Same three layers as the project: a read-only database, one view per role, and an authorizer that decides what each query may touch. */
import init from '@sqlite.org/sqlite-wasm';
const TRAINERS = [[1, 'Asha', 'Full Stack', 95], [2, 'Ravi', 'Commerce', 98], [3, 'Meera', 'Java', 88], [4, 'Dev', 'Python', 92], [5, 'Nila', 'Data Science', 90]];
const FEEDBACK = [[1, 1, 'Student A', 'Explains things clearly', 5], [2, 1, 'Student B', 'Could go a bit slower', 3], [3, 2, 'Student C', 'Never a dull class', 5], [4, 3, 'Student D', 'Needs better examples', 2], [5, 4, 'Student E', 'Very helpful', 5], [6, 4, 'Student F', 'A bit fast', 4], [7, 5, 'Student G', 'Best mentor I had', 5], [8, 2, 'Student H', 'Great real cases', 5], [9, 1, 'Student I', 'Always finds time', 5], [10, 1, 'Student J', 'Class started late', 1], [11, 4, 'Student K', 'Skipped my question', 2], [12, 5, 'Student L', 'Confusing slides', 2]];
let S, C, db, role = 'trainer', key = '';
const ready = init({ print() {}, printErr() {} }).then(s => { S = s; C = s.capi; open(); postMessage({ ready: 1, version: s.version.libVersion }); }, () => postMessage({ fail: 1 }));
function open() {
  if (db) db.close();
  const make = new S.oo1.DB(':memory:');
  make.exec('CREATE TABLE trainers(id INTEGER PRIMARY KEY, name TEXT, department TEXT, attendance INTEGER); CREATE TABLE feedback(id INTEGER PRIMARY KEY, trainer_id INTEGER, student_name TEXT, feedback_text TEXT, rating INTEGER)');
  for (const r of TRAINERS) make.exec({ sql: 'INSERT INTO trainers VALUES(?,?,?,?)', bind: r });
  for (const r of FEEDBACK) make.exec({ sql: 'INSERT INTO feedback VALUES(?,?,?,?,?)', bind: r });
  const bytes = C.sqlite3_js_db_export(make); make.close();
  db = new S.oo1.DB(':memory:'); const p = S.wasm.allocFromTypedArray(bytes);
  C.sqlite3_deserialize(db.pointer, 'main', p, bytes.length, bytes.length, C.SQLITE_DESERIALIZE_FREEONCLOSE | C.SQLITE_DESERIALIZE_READONLY); // layer 1: nothing can be written
  key = 'v' + [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); // the real views get a new secret name for every query, so a WITH clause can't borrow it
  const only = role === 'admin' ? ['', ''] : [' WHERE id = 1 AND name IS name', ' WHERE trainer_id = 1']; // layer 2: each role gets its own view
  db.exec(`CREATE TEMP VIEW ${key}t AS SELECT id, name, department, attendance FROM trainers${only[0]}; CREATE TEMP VIEW ${key}f AS SELECT id, trainer_id, ${role === 'admin' ? 'student_name, ' : ''}feedback_text, rating FROM feedback${only[1]}; CREATE TEMP VIEW v_trainers AS SELECT * FROM ${key}t; CREATE TEMP VIEW v_feedback AS SELECT * FROM ${key}f`);
  // layer 3: a trainer's tables can only be read through the role's views, and nobody can make a new view, attach a file or change a setting
  C.sqlite3_set_authorizer(db.pointer, (_, act, a, b, c, src) => {
    const s = v => typeof v === 'string' ? v : v ? S.wasm.cstrToJs(v) : '';
    if (role === 'admin' && (act === C.SQLITE_READ || act === C.SQLITE_CREATE_TEMP_VIEW)) return C.SQLITE_OK; // an admin may see everything, so reading any table is fine. Writing still isn't: see layer 1
    if (act === C.SQLITE_READ) { const t = s(a).toLowerCase(), from = s(src); return t === 'trainers' || t === 'feedback' ? (from === key + 't' || from === key + 'f' ? C.SQLITE_OK : C.SQLITE_DENY) : /^(sqlite_|pragma_|dbstat)/.test(t) ? C.SQLITE_DENY : C.SQLITE_OK; }
    return [C.SQLITE_CREATE_TEMP_VIEW, C.SQLITE_CREATE_TEMP_TABLE, C.SQLITE_CREATE_TEMP_TRIGGER, C.SQLITE_CREATE_TEMP_INDEX, C.SQLITE_DROP_TEMP_VIEW, C.SQLITE_ATTACH, C.SQLITE_DETACH, C.SQLITE_PRAGMA, C.SQLITE_TRANSACTION, C.SQLITE_SAVEPOINT].includes(act) ? C.SQLITE_DENY : C.SQLITE_OK;
  }, 0);
}
onmessage = async ({ data: { id, sql, as } }) => {
  await ready; role = as; open();
  const cols = [], rows = []; let error = '', more = false;
  try { db.exec({ sql, columnNames: cols, rowMode: 'array', callback: r => { if (rows.length < 12) rows.push(r.map(v => v === null ? 'NULL' : String(v).slice(0, 80))); else { more = true; return false; } } }); }
  catch (e) { error = String(e.message || e).replace(/^.*?SQLITE_\w+: (sqlite3 result code \d+: )?/, ''); }
  postMessage({ id, cols, rows, more, error });
};
