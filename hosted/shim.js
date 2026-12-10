// ---------- client-side data layer (replaces the Node/SQLite server) ----------
const Store = (() => {
  let all = [], coll = null, ready = false;
  const LS = 'worklist.tasks.v1';
  const nowIso = () => new Date().toISOString();
  const isoOrNull = (v) => { if (v == null || v === '') return null; const d = new Date(v); return isNaN(d) ? null : d.toISOString(); };
  const persist = async (t) => {
    if (coll) { try { await coll.doc('t' + t.id).set(t); return; } catch (e) { console.error(e); } }
    try { localStorage.setItem(LS, JSON.stringify(all)); } catch {}
  };
  const remove = async (id) => {
    if (coll) { try { await coll.doc('t' + id).delete(); return; } catch (e) { console.error(e); } }
    try { localStorage.setItem(LS, JSON.stringify(all)); } catch {}
  };
  async function init() {
    let db = null, user = null;
    try { [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); } catch {}
    if (db && user) {
      try {
        const id = await user.id();
        coll = db.collection('data/users/' + id + '/tasks');
        const snap = await Promise.race([coll.get(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000))]);
        all = snap.docs.map((d) => d.data()).map((x) => ({ ...x }));
        ready = true; return 'cloud';
      } catch (e) { console.error(e); coll = null; }
    }
    try { all = JSON.parse(localStorage.getItem(LS) || '[]'); } catch { all = []; }
    ready = true; return 'local';
  }
  const byId = (id) => all.find((t) => t.id === id);
  const clone = (t) => ({ ...t });
  function list(q) {
    let r = all.filter((t) => (!q.status || t.status === q.status) && (!q.category || t.category === q.category));
    if (q.q) { const s = q.q.toLowerCase(); r = r.filter((t) => t.title.toLowerCase().includes(s) || t.notes.toLowerCase().includes(s)); }
    const stamp = (t) => t.completed_at || t.created_at;
    if (q.from) r = r.filter((t) => stamp(t) >= q.from);
    if (q.to) r = r.filter((t) => stamp(t) <= q.to);
    if (q.status === 'done') r.sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || ''));
    else r.sort((a, b) => (a.due_at ? 0 : 1) - (b.due_at ? 0 : 1) || (a.due_at || '').localeCompare(b.due_at || '') || a.priority - b.priority || b.id - a.id);
    return r.map(clone);
  }
  async function create(b) {
    const title = String(b.title || '').trim(); if (!title) throw new Error('Title is required');
    const t = { id: Date.now() * 10 + Math.floor(Math.random() * 10), title: title.slice(0, 300), notes: String(b.notes || '').slice(0, 5000),
      category: String(b.category || 'General').trim().slice(0, 40) || 'General', priority: [1, 2, 3].includes(+b.priority) ? +b.priority : 2,
      due_at: isoOrNull(b.due_at), remind_at: isoOrNull(b.remind_at), reminded_at: null, status: 'open', created_at: nowIso(), completed_at: null };
    all.push(t); await persist(t); return clone(t);
  }
  async function update(id, b) {
    const t = byId(id); if (!t) throw new Error('Not found');
    if ('title' in b) { const x = String(b.title).trim().slice(0, 300); if (!x) throw new Error('Title is required'); t.title = x; }
    if ('notes' in b) t.notes = String(b.notes).slice(0, 5000);
    if ('category' in b) t.category = String(b.category).trim().slice(0, 40) || 'General';
    if ('priority' in b && [1, 2, 3].includes(+b.priority)) t.priority = +b.priority;
    if ('due_at' in b) t.due_at = isoOrNull(b.due_at);
    if ('remind_at' in b) { const r = isoOrNull(b.remind_at); if (r !== t.remind_at) t.reminded_at = null; t.remind_at = r; }
    if ('status' in b) {
      if (b.status === 'done' && t.status !== 'done') { t.status = 'done'; t.completed_at = nowIso(); }
      else if (b.status === 'open' && t.status !== 'open') { t.status = 'open'; t.completed_at = null; }
    }
    await persist(t); return clone(t);
  }
  const due = () => all.filter((t) => t.status === 'open' && t.remind_at && !t.reminded_at && t.remind_at <= nowIso()).sort((a, b) => a.remind_at.localeCompare(b.remind_at)).map(clone);
  function stats() {
    const now = nowIso(), sod = new Date(); sod.setHours(0, 0, 0, 0);
    const wk = new Date(Date.now() - 7 * 864e5).toISOString(), done = all.filter((t) => t.status === 'done');
    return { open: all.filter((t) => t.status === 'open').length,
      overdue: all.filter((t) => t.status === 'open' && t.due_at && t.due_at < now).length,
      done_today: done.filter((t) => t.completed_at >= sod.toISOString()).length,
      done_week: done.filter((t) => t.completed_at >= wk).length, done_total: done.length,
      categories: [...new Set(all.map((t) => t.category))].sort() };
  }
  async function route(url, opts = {}) {
    const u = new URL(url, 'http://x'), q = Object.fromEntries(u.searchParams), m = opts.method || 'GET', b = opts.body || {};
    const idm = u.pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (u.pathname === '/api/tasks' && m === 'GET') return list(q);
    if (u.pathname === '/api/tasks' && m === 'POST') return create(b);
    if (idm && m === 'PATCH') return update(+idm[1], b);
    if (idm && m === 'DELETE') { const id = +idm[1]; all = all.filter((t) => t.id !== id); await remove(id); return { ok: true }; }
    if (u.pathname === '/api/reminders/due') return due();
    if (u.pathname === '/api/reminders/ack') { for (const id of b.ids || []) { const t = byId(+id); if (t) { t.reminded_at = nowIso(); await persist(t); } } return { ok: true }; }
    if (u.pathname === '/api/stats') return stats();
    throw new Error('Not found');
  }
  return { init, route };
})();
