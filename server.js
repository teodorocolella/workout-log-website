import express from 'express';
import pg from 'pg';
import { scrypt as scryptCb, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const { SIGNUP_CODE, PORT = 3000, NODE_ENV } = process.env;
// Accept the database address with stray spaces or quotes, or saved under a different name.
const tidy = v => String(v ?? '').trim().replace(/^DATABASE_URL\s*=\s*/i, '').replace(/^["']|["']$/g, '').trim();
const isDb = v => /^postgres(ql)?:\/\/\S+$/i.test(v) && URL.canParse(v);
const DB_KEY = isDb(tidy(process.env.DATABASE_URL)) ? 'DATABASE_URL' : Object.keys(process.env).find(k => isDb(tidy(process.env[k])));
if (!DB_KEY) {
  // Names only: values can hold passwords.
  const near = Object.keys(process.env).filter(k => /data|postgres|url|^pg|db/i.test(k) && !/^(RENDER|npm_)/i.test(k));
  console.error('No database address found.');
  if ('DATABASE_URL' in process.env) console.error(tidy(process.env.DATABASE_URL) ? 'DATABASE_URL is set, but its value is not a full address starting with postgresql://' : 'DATABASE_URL is set, but its value is empty.');
  else console.error('DATABASE_URL is not set on this web service.' + (near.length ? ' Similar names that are set: ' + near.join(', ') : ''));
  console.error('In Render: open this web service, then Environment, and set DATABASE_URL to the Internal Database URL of your Postgres database.');
  process.exit(1);
}
const DATABASE_URL = tidy(process.env[DB_KEY]);
if (DB_KEY !== 'DATABASE_URL') console.log(`Using the database address saved as ${DB_KEY}.`);
const PROD = NODE_ENV === 'production' || !!process.env.RENDER;
const PUB = fileURLToPath(new URL('./public/', import.meta.url));

// Render's internal database host has no dots and no TLS; external hosts need TLS.
const dbu = new URL(DATABASE_URL);
const external = dbu.hostname.includes('.') && dbu.hostname !== '127.0.0.1' && !dbu.searchParams.has('sslmode');
const pool = new pg.Pool({ connectionString: DATABASE_URL, ssl: external || undefined, max: 5 });
pool.on('error', e => console.error('Database connection dropped:', e.message));
const q = (text, args) => pool.query(text, args);

const migrate = () => q(`
  CREATE TABLE IF NOT EXISTS wl_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE NOT NULL,
    pass text NOT NULL, recovery text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE IF NOT EXISTS wl_sessions (
    token text PRIMARY KEY, user_id uuid NOT NULL REFERENCES wl_users ON DELETE CASCADE, expires timestamptz NOT NULL);
  CREATE TABLE IF NOT EXISTS wl_docs (
    user_id uuid NOT NULL REFERENCES wl_users ON DELETE CASCADE, kind text NOT NULL, id text NOT NULL,
    data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, kind, id));`);

// passwords
const scrypt = promisify(scryptCb), OPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const hash = async s => { const salt = randomBytes(16); return salt.toString('hex') + ':' + (await scrypt(s, salt, 32, OPT)).toString('hex'); };
const verify = async (s, stored) => { const [salt, h] = stored.split(':'); return timingSafeEqual(await scrypt(s, Buffer.from(salt, 'hex'), 32, OPT), Buffer.from(h, 'hex')); };
const DUMMY = await hash('nobody');
const sha = s => createHash('sha256').update(s).digest('hex');
const newCode = () => randomBytes(10).toString('hex').toUpperCase().match(/.{5}/g).join('-');
const normCode = s => String(s ?? '').toUpperCase().replace(/[^0-9A-F]/g, '');

// limits on guessing, kept in memory
const hits = new Map();
const limited = (key, max) => {
  const now = Date.now(), h = hits.get(key);
  if (!h || h.until < now) { hits.set(key, { n: 1, until: now + 15 * 60e3 }); return false; }
  return ++h.n > max;
};
setInterval(() => { const n = Date.now(); for (const [k, h] of hits) if (h.until < n) hits.delete(k); }, 60e3).unref();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
    ...(PROD && { 'Strict-Transport-Security': 'max-age=31536000' }),
  });
  next();
});
app.get('/healthz', (req, res) => res.send('ok'));

const DAY = 864e5, LIFE = 180 * DAY, NAME = PROD ? '__Host-wl' : 'wl';
const cookieOpt = { httpOnly: true, secure: PROD, sameSite: 'lax', path: '/' };
const tokenOf = req => (req.headers.cookie || '').split(/; */).map(c => c.split('=')).find(c => c[0] === NAME)?.[1];
async function session(req) {
  const t = tokenOf(req); if (!t) return null;
  const { rows } = await q('SELECT u.id, u.email, u.pass, s.expires FROM wl_sessions s JOIN wl_users u ON u.id = s.user_id WHERE s.token = $1 AND s.expires > now()', [sha(t)]);
  return rows[0] || null;
}
async function signIn(res, id) {
  const t = randomBytes(32).toString('base64url');
  await q('DELETE FROM wl_sessions WHERE expires < now()');
  await q('INSERT INTO wl_sessions VALUES ($1, $2, $3)', [sha(t), id, new Date(Date.now() + LIFE)]);
  res.cookie(NAME, t, { ...cookieOpt, maxAge: LIFE });
}

// pages
const page = f => (req, res) => res.set('Cache-Control', 'no-store').sendFile(f, { root: PUB });
app.get('/', async (req, res) => (await session(req)) ? page('app.html')(req, res) : res.redirect('/login'));
app.get('/login', async (req, res) => (await session(req)) ? res.redirect('/') : page('login.html')(req, res));
app.get('/account', async (req, res) => (await session(req)) ? page('account.html')(req, res) : res.redirect('/login'));
app.use(express.static(PUB, { index: false, maxAge: 0 }));

// api: JSON only, and never from another site
const api = express.Router();
api.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    let same = false; try { same = new URL(req.headers.origin).host === req.headers.host; } catch {}
    if (!same || !req.is('application/json')) return res.status(403).json({ error: 'Request refused.' });
  }
  next();
});
api.use(express.json({ limit: '4mb' }));
const str = (v, max = 200) => typeof v === 'string' && v.length <= max ? v : '';
const mail = v => { const e = str(v, 254).trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ''; };
const bad = (res, error, code = 400) => res.status(code).json({ error });
const SHORT = 'Use a password of at least 10 characters.';
const slow = res => bad(res, 'Too many tries. Wait 15 minutes and try again.', 429);

api.get('/config', (req, res) => res.json({ code: !!SIGNUP_CODE }));
api.post('/signup', async (req, res) => {
  if (limited('ip' + req.ip, 60)) return slow(res);
  const b = req.body || {}, email = mail(b.email), pass = str(b.password);
  if (SIGNUP_CODE && sha(str(b.code)) !== sha(SIGNUP_CODE)) return bad(res, 'That invite code isn’t right.');
  if (!email) return bad(res, 'Enter a valid email address.');
  if (pass.length < 10) return bad(res, SHORT);
  const code = newCode();
  const { rows } = await q('INSERT INTO wl_users (email, pass, recovery) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id', [email, await hash(pass), sha(normCode(code))]);
  if (!rows.length) return bad(res, 'There’s already an account with that email. Sign in instead.', 409);
  await signIn(res, rows[0].id); res.json({ recovery: code });
});
api.post('/login', async (req, res) => {
  const b = req.body || {}, email = mail(b.email);
  if (limited('ip' + req.ip, 60) || limited('in' + email, 10)) return slow(res);
  const u = (await q('SELECT id, pass FROM wl_users WHERE email = $1', [email])).rows[0];
  if (!await verify(str(b.password), u?.pass || DUMMY) || !u) return bad(res, 'That email and password don’t match.', 401);
  hits.delete('in' + email); await signIn(res, u.id); res.json({});
});
api.post('/reset', async (req, res) => {
  const b = req.body || {}, email = mail(b.email), pass = str(b.password);
  if (limited('ip' + req.ip, 60) || limited('re' + email, 10)) return slow(res);
  if (pass.length < 10) return bad(res, SHORT);
  const code = newCode();
  const { rows } = await q('UPDATE wl_users SET pass = $1, recovery = $2 WHERE email = $3 AND recovery = $4 RETURNING id', [await hash(pass), sha(normCode(code)), email, sha(normCode(b.recovery))]);
  if (!rows.length) return bad(res, 'That email and recovery code don’t match.', 401);
  await q('DELETE FROM wl_sessions WHERE user_id = $1', [rows[0].id]);
  await signIn(res, rows[0].id); res.json({ recovery: code });
});
api.use(async (req, res, next) => { req.user = await session(req); req.user ? next() : bad(res, 'You’re signed out.', 401); });
api.post('/logout', async (req, res) => { await q('DELETE FROM wl_sessions WHERE token = $1', [sha(tokenOf(req))]); res.clearCookie(NAME, cookieOpt).json({}); });
api.get('/me', (req, res) => res.json({ id: req.user.id, email: req.user.email }));
const confirmPass = async (req, res) => {
  if (limited('pw' + req.user.id, 10)) { slow(res); return false; }
  if (await verify(str(req.body?.password), req.user.pass)) return true;
  bad(res, 'That’s not your current password.', 403); return false;
};
api.post('/password', async (req, res) => {
  const pass = str(req.body?.next); if (pass.length < 10) return bad(res, SHORT);
  if (!await confirmPass(req, res)) return;
  const code = newCode();
  await q('UPDATE wl_users SET pass = $1, recovery = $2 WHERE id = $3', [await hash(pass), sha(normCode(code)), req.user.id]);
  await q('DELETE FROM wl_sessions WHERE user_id = $1', [req.user.id]);
  await signIn(res, req.user.id); res.json({ recovery: code });
});
api.post('/delete-account', async (req, res) => {
  if (!await confirmPass(req, res)) return;
  await q('DELETE FROM wl_users WHERE id = $1', [req.user.id]); res.clearCookie(NAME, cookieOpt).json({});
});

// the log itself
const KINDS = new Set(['workout', 'tpl', 'goal', 'body', 'settings']), MAXDOCS = 20000;
const okDoc = (k, id, d) => KINDS.has(k) && typeof id === 'string' && /^[\w-]{1,80}$/.test(id) && d && typeof d === 'object' && !Array.isArray(d) && JSON.stringify(d).length <= 65536 && !JSON.stringify(d).includes('\\u0000');
const count = async id => (await q('SELECT count(*)::int n FROM wl_docs WHERE user_id = $1', [id])).rows[0].n;
const put = (db, user, k, id, d) => db.query('INSERT INTO wl_docs (user_id, kind, id, data) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, kind, id) DO UPDATE SET data = $4, updated_at = now()', [user, k, id, JSON.stringify(d)]);
api.get('/docs', async (req, res) => res.json({ docs: (await q('SELECT kind, id, data FROM wl_docs WHERE user_id = $1', [req.user.id])).rows }));
api.put('/docs/:kind/:id', async (req, res) => {
  const { kind, id } = req.params;
  if (!okDoc(kind, id, req.body)) return bad(res, 'That entry can’t be saved.');
  if (await count(req.user.id) >= MAXDOCS) return bad(res, 'Your log is full.', 507);
  await put(pool, req.user.id, kind, id, req.body); res.json({});
});
api.delete('/docs/:kind/:id', async (req, res) => { await q('DELETE FROM wl_docs WHERE user_id = $1 AND kind = $2 AND id = $3', [req.user.id, req.params.kind, req.params.id]); res.json({}); });
api.post('/import', async (req, res) => {
  const docs = req.body?.docs;
  if (!Array.isArray(docs) || !docs.length || !docs.every(d => okDoc(d?.kind, d?.id, d?.data))) return bad(res, 'That isn’t a workout log backup.');
  if (await count(req.user.id) + docs.length > MAXDOCS) return bad(res, 'That’s more than your log can hold.', 507);
  const c = await pool.connect();
  try { await c.query('BEGIN'); for (const d of docs) await put(c, req.user.id, d.kind, d.id, d.data); await c.query('COMMIT'); }
  catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  res.json({ added: docs.length });
});
app.use('/api', api);
app.use((req, res) => res.status(404).send('Not found'));
app.use((err, req, res, next) => {
  const s = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (s === 500) console.error(err);
  if (!res.headersSent) res.status(s).json({ error: s === 500 ? 'Something went wrong. Try again.' : 'Bad request.' });
});

for (let i = 1; ; i++) {
  try { await migrate(); break; }
  catch (e) { console.error(`Database not ready (try ${i}): ${e.message || e.code}`); if (i === 10) process.exit(1); await new Promise(r => setTimeout(r, 3000)); }
}
const server = app.listen(PORT, '0.0.0.0', () => console.log('Workout log is running on port ' + PORT));
process.on('SIGTERM', () => server.close(() => pool.end().then(() => process.exit(0))));
