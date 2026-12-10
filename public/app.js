const $ = (s) => document.querySelector(s);
const api = async (url, opts = {}) => {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.statusText);
  return r.json();
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let view = 'today', cat = null, tasks = [], stats = {}, editingId = null;
const TITLES = { today: 'Today', upcoming: 'Upcoming', overdue: 'Overdue', all: 'All open tasks', history: 'History' };

// ---------- date helpers ----------
const pad = (n) => String(n).padStart(2, '0');
const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);
const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const dayKey = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
function dayLabel(iso) {
  const d = startOfDay(new Date(iso)), t = startOfDay();
  const diff = Math.round((d - t) / 864e5);
  if (diff === 0) return 'Today'; if (diff === 1) return 'Tomorrow'; if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: d.getFullYear() !== t.getFullYear() ? 'numeric' : undefined });
}
const fmtTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtFull = (iso) => `${dayLabel(iso)} · ${fmtTime(iso)}`;

// ---------- data ----------
async function load() {
  const p = new URLSearchParams();
  if (view === 'history') {
    p.set('status', 'done');
    const f = $('#h-from').value, t = $('#h-to').value;
    if (f) p.set('from', startOfDay(new Date(f + 'T00:00')).toISOString());
    if (t) { const e = new Date(t + 'T23:59:59.999'); p.set('to', e.toISOString()); }
  } else p.set('status', 'open');
  if (cat) p.set('category', cat);
  const s = $('#search').value.trim(); if (s) p.set('q', s);
  [tasks, stats] = await Promise.all([api('/api/tasks?' + p), api('/api/stats')]);
  render();
}

function filtered() {
  const now = new Date(), eod = new Date(startOfDay().getTime() + 864e5);
  if (view === 'today') return tasks.filter((t) => !t.due_at || new Date(t.due_at) < eod);
  if (view === 'upcoming') return tasks.filter((t) => t.due_at && new Date(t.due_at) >= eod);
  if (view === 'overdue') return tasks.filter((t) => t.due_at && new Date(t.due_at) < now);
  return tasks;
}

// ---------- render ----------
function render() {
  $('#title').textContent = cat ? `${TITLES[view]} · ${cat}` : TITLES[view];
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  $('#history-tools').classList.toggle('hidden', view !== 'history');
  $('#quick').classList.toggle('hidden', view === 'history');

  // counts (computed from stats + current open tasks fetched w/o filters are not available, so use stats where possible)
  $('#c-all').textContent = stats.open || '';
  $('#c-overdue').textContent = stats.overdue || '';
  $('#c-history').textContent = stats.done_total || '';
  $('#s-week').textContent = stats.done_week; $('#s-today').textContent = stats.done_today; $('#s-total').textContent = stats.done_total;
  if (view !== 'history') {
    const now = new Date(), eod = new Date(startOfDay().getTime() + 864e5);
    $('#c-today').textContent = tasks.filter((t) => !t.due_at || new Date(t.due_at) < eod).length || '';
    $('#c-upcoming').textContent = tasks.filter((t) => t.due_at && new Date(t.due_at) >= eod).length || '';
  }

  // categories
  const cats = [...new Set([...(stats.categories || []), 'General'])].sort();
  $('#cats').innerHTML = cats.map((c) => `<button data-cat="${esc(c)}" class="${c === cat ? 'active' : ''}"><span>📁 ${esc(c)}</span></button>`).join('');
  const qc = $('#q-cat'), keep = qc.value || 'General';
  qc.innerHTML = cats.map((c) => `<option ${c === keep ? 'selected' : ''}>${esc(c)}</option>`).join('');
  $('#cat-list').innerHTML = cats.map((c) => `<option value="${esc(c)}">`).join('');

  const items = filtered();
  const n = items.length;
  $('#subtitle').textContent = view === 'history'
    ? `${n} completed task${n === 1 ? '' : 's'} saved in your history`
    : `${n} task${n === 1 ? '' : 's'}` + (new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) && view === 'today' ? ' · ' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : '');

  // grouping
  let html = '', last = null;
  for (const t of items) {
    const stamp = view === 'history' ? t.completed_at : t.due_at;
    const g = stamp ? (view === 'overdue' || (view === 'today' && new Date(stamp) < startOfDay()) ? 'Overdue' : dayLabel(stamp)) : 'No due date';
    if (g !== last) { html += `<div class="group">${esc(g)}</div>`; last = g; }
    html += card(t);
  }
  $('#list').innerHTML = html;
  const empty = $('#empty');
  empty.classList.toggle('hidden', n > 0);
  empty.innerHTML = view === 'history'
    ? '<div class="big">🗂️</div><p>No completed tasks yet. Finished work will show up here.</p>'
    : '<div class="big">🎉</div><p>Nothing here. Add a task above to get started.</p>';
}

function card(t) {
  const done = t.status === 'done';
  const late = !done && t.due_at && new Date(t.due_at) < new Date();
  const soon = !done && t.due_at && !late && new Date(t.due_at) - new Date() < 36e5 * 3;
  return `<div class="task p${t.priority} ${done ? 'done' : ''}" data-id="${t.id}">
    <button class="check" data-act="toggle" title="${done ? 'Reopen' : 'Mark done'}">✓</button>
    <div class="body" data-act="edit">
      <div class="t-title">${esc(t.title)}</div>
      ${t.notes ? `<div class="t-notes">${esc(t.notes)}</div>` : ''}
      <div class="meta">
        <span class="tag cat">${esc(t.category)}</span>
        ${t.due_at ? `<span class="tag ${late ? 'late' : soon ? 'soon' : ''}">${late ? 'Overdue · ' : '⏰ '}${esc(fmtFull(t.due_at))}</span>` : ''}
        ${t.remind_at && !done ? `<span class="tag rem">🔔 ${esc(fmtFull(t.remind_at))}${t.reminded_at ? ' ✓' : ''}</span>` : ''}
        ${done && t.completed_at ? `<span class="tag">✅ ${esc(fmtFull(t.completed_at))}</span>` : ''}
      </div>
    </div>
    <button class="del" data-act="del" title="Delete">🗑</button>
  </div>`;
}

// ---------- events ----------
$('#nav').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.view; load(); };
$('#cats').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; cat = cat === b.dataset.cat ? null : b.dataset.cat; load(); };
let st; $('#search').oninput = () => { clearTimeout(st); st = setTimeout(load, 200); };
['#h-from', '#h-to'].forEach((s) => ($(s).onchange = load));
$('#h-clear').onclick = () => { $('#h-from').value = ''; $('#h-to').value = ''; load(); };

$('#quick').onsubmit = async (e) => {
  e.preventDefault();
  const due = fromLocalInput($('#q-due').value);
  await api('/api/tasks', { method: 'POST', body: { title: $('#q-title').value, category: $('#q-cat').value, priority: $('#q-pri').value, due_at: due, remind_at: due } });
  $('#q-title').value = ''; $('#q-due').value = '';
  load();
};

$('#list').onclick = async (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const id = +el.closest('.task').dataset.id, t = tasks.find((x) => x.id === id), act = el.dataset.act;
  if (act === 'toggle') { await api('/api/tasks/' + id, { method: 'PATCH', body: { status: t.status === 'done' ? 'open' : 'done' } }); load(); }
  if (act === 'del') { if (confirm('Delete this task permanently?')) { await api('/api/tasks/' + id, { method: 'DELETE' }); load(); } }
  if (act === 'edit') openEdit(t);
};

// ---------- edit dialog ----------
const dlg = $('#dlg');
function openEdit(t) {
  editingId = t.id;
  $('#e-title').value = t.title; $('#e-notes').value = t.notes; $('#e-cat').value = t.category; $('#e-pri').value = t.priority;
  $('#e-due').value = toLocalInput(t.due_at); $('#e-rem').value = toLocalInput(t.remind_at);
  dlg.showModal();
}
$('#e-cancel').onclick = () => dlg.close();
$('#e-del').onclick = async () => { if (confirm('Delete this task permanently?')) { await api('/api/tasks/' + editingId, { method: 'DELETE' }); dlg.close(); load(); } };
$('#rem-chips').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.clear) { $('#e-rem').value = ''; return; }
  const due = $('#e-due').value;
  if (!due) return toast('Set a due date first', 'Reminders are relative to the due time.');
  $('#e-rem').value = toLocalInput(new Date(new Date(due).getTime() - b.dataset.min * 60000).toISOString());
};
$('#edit').onsubmit = async (e) => {
  e.preventDefault();
  await api('/api/tasks/' + editingId, { method: 'PATCH', body: {
    title: $('#e-title').value, notes: $('#e-notes').value, category: $('#e-cat').value, priority: $('#e-pri').value,
    due_at: fromLocalInput($('#e-due').value), remind_at: fromLocalInput($('#e-rem').value),
  } });
  dlg.close(); load();
};

// ---------- reminders ----------
function toast(title, body, actions = []) {
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<b>${esc(title)}</b><span class="muted">${esc(body || '')}</span>`;
  if (actions.length) {
    const a = document.createElement('div'); a.className = 'acts';
    actions.forEach(([label, fn, cls]) => { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.onclick = () => { fn(); el.remove(); }; a.append(b); });
    el.append(a);
  }
  $('#toasts').append(el);
  setTimeout(() => el.remove(), actions.length ? 60000 : 4500);
}
function beep() {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .6); o.start(); o.stop(c.currentTime + .6);
  } catch {}
}
async function checkReminders() {
  let due; try { due = await api('/api/reminders/due'); } catch { return; }
  if (!due.length) return;
  await api('/api/reminders/ack', { method: 'POST', body: { ids: due.map((t) => t.id) } });
  beep();
  for (const t of due) {
    const when = t.due_at ? 'Due ' + fmtFull(t.due_at) : 'Reminder';
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('⏰ ' + t.title, { body: `${when} · ${t.category}`, tag: 'task-' + t.id });
    }
    toast('⏰ ' + t.title, when, [
      ['Done', async () => { await api('/api/tasks/' + t.id, { method: 'PATCH', body: { status: 'done' } }); load(); }, 'primary'],
      ['Snooze 10m', async () => { await api('/api/tasks/' + t.id, { method: 'PATCH', body: { remind_at: new Date(Date.now() + 600000).toISOString() } }); load(); }],
    ]);
  }
  load();
}
function bellState() {
  const b = $('#bell');
  if (!('Notification' in window)) { b.classList.add('hidden'); return; }
  if (Notification.permission === 'granted') { b.textContent = '🔔 Reminders on'; b.disabled = true; }
  else if (Notification.permission === 'denied') { b.textContent = '🔕 Blocked in browser'; b.disabled = true; }
}
$('#bell').onclick = async () => { await Notification.requestPermission(); bellState(); };
bellState();

load();
setInterval(checkReminders, 15000); checkReminders();
setInterval(load, 60000); // keep overdue badges fresh
document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); load(); } });
