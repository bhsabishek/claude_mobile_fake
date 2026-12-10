// Office Todo — zero-dependency server (Node >= 22.5, uses built-in node:sqlite)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'todo.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS tasks (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT NOT NULL,
    notes         TEXT NOT NULL DEFAULT '',
    category      TEXT NOT NULL DEFAULT 'General',
    priority      INTEGER NOT NULL DEFAULT 2,      -- 1 high, 2 medium, 3 low
    due_at        TEXT,                            -- ISO string (UTC)
    remind_at     TEXT,                            -- ISO string (UTC)
    reminded_at   TEXT,                            -- set once reminder fired
    status        TEXT NOT NULL DEFAULT 'open',    -- open | done
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    completed_at  TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_tasks_remind ON tasks(remind_at, reminded_at);
`);

const COLS = 'id,title,notes,category,priority,due_at,remind_at,reminded_at,status,created_at,completed_at';
const nowIso = () => new Date().toISOString();
const isoOrNull = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const d = new Date(v);
  return isNaN(d) ? null : d.toISOString();
};

function listTasks(q) {
  const where = [], args = [];
  if (q.status) { where.push('status = ?'); args.push(q.status); }
  if (q.category) { where.push('category = ?'); args.push(q.category); }
  if (q.q) { where.push('(title LIKE ? OR notes LIKE ?)'); args.push(`%${q.q}%`, `%${q.q}%`); }
  if (q.from) { where.push('COALESCE(completed_at, created_at) >= ?'); args.push(q.from); }
  if (q.to) { where.push('COALESCE(completed_at, created_at) <= ?'); args.push(q.to); }
  const order = q.status === 'done'
    ? 'completed_at DESC'
    : 'due_at IS NULL, due_at ASC, priority ASC, id DESC';
  const sql = `SELECT ${COLS} FROM tasks ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order} LIMIT 1000`;
  return db.prepare(sql).all(...args);
}

const get = (id) => db.prepare(`SELECT ${COLS} FROM tasks WHERE id = ?`).get(id);

function createTask(b) {
  const title = String(b.title || '').trim();
  if (!title) throw httpErr(400, 'Title is required');
  const info = db.prepare(
    `INSERT INTO tasks (title, notes, category, priority, due_at, remind_at) VALUES (?,?,?,?,?,?)`
  ).run(
    title.slice(0, 300),
    String(b.notes || '').slice(0, 5000),
    String(b.category || 'General').trim().slice(0, 40) || 'General',
    [1, 2, 3].includes(+b.priority) ? +b.priority : 2,
    isoOrNull(b.due_at),
    isoOrNull(b.remind_at)
  );
  return get(info.lastInsertRowid);
}

function updateTask(id, b) {
  const t = get(id);
  if (!t) throw httpErr(404, 'Not found');
  const m = { ...t };
  if ('title' in b) { m.title = String(b.title).trim().slice(0, 300); if (!m.title) throw httpErr(400, 'Title is required'); }
  if ('notes' in b) m.notes = String(b.notes).slice(0, 5000);
  if ('category' in b) m.category = String(b.category).trim().slice(0, 40) || 'General';
  if ('priority' in b && [1, 2, 3].includes(+b.priority)) m.priority = +b.priority;
  if ('due_at' in b) m.due_at = isoOrNull(b.due_at);
  if ('remind_at' in b) {
    const r = isoOrNull(b.remind_at);
    if (r !== m.remind_at) m.reminded_at = null; // re-arm reminder when time changes
    m.remind_at = r;
  }
  if ('status' in b) {
    if (b.status === 'done' && t.status !== 'done') { m.status = 'done'; m.completed_at = nowIso(); }
    else if (b.status === 'open' && t.status !== 'open') { m.status = 'open'; m.completed_at = null; }
  }
  db.prepare(`UPDATE tasks SET title=?,notes=?,category=?,priority=?,due_at=?,remind_at=?,reminded_at=?,status=?,completed_at=? WHERE id=?`)
    .run(m.title, m.notes, m.category, m.priority, m.due_at, m.remind_at, m.reminded_at, m.status, m.completed_at, id);
  return get(id);
}

function dueReminders() {
  const rows = db.prepare(
    `SELECT ${COLS} FROM tasks WHERE status='open' AND remind_at IS NOT NULL AND reminded_at IS NULL AND remind_at <= ? ORDER BY remind_at`
  ).all(nowIso());
  return rows;
}

function stats() {
  const one = (sql, ...a) => db.prepare(sql).get(...a).n;
  const now = nowIso();
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  return {
    open: one(`SELECT COUNT(*) n FROM tasks WHERE status='open'`),
    overdue: one(`SELECT COUNT(*) n FROM tasks WHERE status='open' AND due_at IS NOT NULL AND due_at < ?`, now),
    done_today: one(`SELECT COUNT(*) n FROM tasks WHERE status='done' AND completed_at >= ?`, startOfDay.toISOString()),
    done_week: one(`SELECT COUNT(*) n FROM tasks WHERE status='done' AND completed_at >= ?`, weekAgo),
    done_total: one(`SELECT COUNT(*) n FROM tasks WHERE status='done'`),
    categories: db.prepare(`SELECT DISTINCT category FROM tasks ORDER BY category`).all().map(r => r.category),
  };
}

function httpErr(status, message) { const e = new Error(message); e.status = status; return e; }

function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', (c) => { s += c; if (s.length > 1e6) { reject(httpErr(413, 'Too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(s ? JSON.parse(s) : {}); } catch { reject(httpErr(400, 'Invalid JSON')); } });
    req.on('error', reject);
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon' };
const PUBLIC = path.join(__dirname, 'public');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (code, data) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  try {
    if (url.pathname.startsWith('/api/')) {
      const q = Object.fromEntries(url.searchParams);
      const m = req.method;
      const idm = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
      if (url.pathname === '/api/tasks' && m === 'GET') return send(200, listTasks(q));
      if (url.pathname === '/api/tasks' && m === 'POST') return send(201, createTask(await readBody(req)));
      if (idm && m === 'PATCH') return send(200, updateTask(+idm[1], await readBody(req)));
      if (idm && m === 'DELETE') { db.prepare('DELETE FROM tasks WHERE id=?').run(+idm[1]); return send(200, { ok: true }); }
      if (url.pathname === '/api/reminders/due' && m === 'GET') return send(200, dueReminders());
      if (url.pathname === '/api/reminders/ack' && m === 'POST') {
        const { ids = [] } = await readBody(req);
        const st = db.prepare('UPDATE tasks SET reminded_at=? WHERE id=?');
        for (const id of ids) st.run(nowIso(), +id);
        return send(200, { ok: true });
      }
      if (url.pathname === '/api/stats' && m === 'GET') return send(200, stats());
      return send(404, { error: 'Not found' });
    }
    // static
    let p = path.normalize(path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!p.startsWith(PUBLIC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(PUBLIC, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  } catch (e) {
    send(e.status || 500, { error: e.message });
  }
});

server.listen(PORT, () => console.log(`Office Todo running → http://localhost:${PORT}\nDatabase: ${DB_PATH}`));
