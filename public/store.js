// Gives app.js its saved data: a small live store on top of /api/docs.
{
const docs = new Map(), subs = new Set(); let ready = false, writes = 0, busy = 0, wait = 1000;
const where = p => { const s = p.split('/').slice(3); return s[0] === 'lists' ? s.slice(1) : ['workout', ...s]; };
const fire = () => { if (ready) for (const f of [...subs]) f(); };
async function call(method, url, body) {
  let r; try { r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); } catch { throw { code: 'unavailable' }; }
  if (r.ok) return r.json();
  throw { code: r.status === 401 ? 'signed_out' : r.status === 507 ? 'quota_exceeded' : r.status >= 500 || r.status === 429 ? 'unavailable' : 'invalid_argument' };
}
async function load() {
  const w = writes;
  try {
    const { docs: rows } = await call('GET', '/api/docs'); wait = 1000;
    if (w !== writes || busy) return ready || load();
    docs.clear(); for (const d of rows) docs.set(d.kind + '/' + d.id, d.data); ready = true; fire();
  } catch (e) {
    if (e.code === 'signed_out') { if (!ready) location.replace('/login'); return; }
    if (!ready) { setTimeout(load, wait); wait = Math.min(wait * 2, 15000); }
  }
}
const metadata = { fromCache: false };
const listen = (get, next) => { const f = () => next(get()); subs.add(f); if (ready) queueMicrotask(f); return () => subs.delete(f); };
async function write(key, method, data) {
  busy++; writes++;
  try { await call(method, '/api/docs/' + key, data || {}); data ? docs.set(key, data) : docs.delete(key); } finally { busy--; writes++; }
  fire();
}
const doc = p => { const key = where(p).join('/'); return {
  set: d => write(key, 'PUT', d), delete: () => write(key, 'DELETE'),
  onSnapshot: next => listen(() => ({ exists: docs.has(key), data: () => docs.get(key), metadata }), next) }; };
const collection = p => { const k = where(p)[0] + '/'; return { doc: id => doc(p + '/' + id),
  onSnapshot: next => listen(() => ({ docs: [...docs].filter(([x]) => x.startsWith(k)).map(([x, d]) => ({ id: x.slice(k.length), data: () => d })), metadata }), next) }; };
window.claude = { use: async n => n === 'db' ? { doc, collection } : n === 'user' ? { id: async () => 'me' } : null };
load();
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) load(); });
}
