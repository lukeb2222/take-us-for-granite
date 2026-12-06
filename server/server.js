// Take Us For Granite — backend. Zero dependencies; needs Node 22.5+ (built-in SQLite).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const { RESEND_API_KEY, NOTIFY_EMAIL, FROM_EMAIL } = process.env;
const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

/* ── database ── */
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'tufg.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT UNIQUE NOT NULL, created_at TEXT NOT NULL,
    name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, city TEXT NOT NULL, project TEXT NOT NULL,
    timeline TEXT, message TEXT, estimate TEXT, status TEXT NOT NULL DEFAULT 'new', notes TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, date_label TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', text TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5, visible INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0
  );
`);
if (db.prepare('SELECT COUNT(*) n FROM reviews').get().n === 0) {
  const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'server', 'seed-reviews.json'), 'utf8'));
  const ins = db.prepare('INSERT INTO reviews (name, date_label, source, url, text, rating, sort) VALUES (?,?,?,?,?,?,?)');
  seed.forEach((r, i) => ins.run(r.name, r.date, r.source, r.url, r.text, r.rating ?? 5, i));
}

/* ── helpers ── */
const json = (res, code, body, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(body)); };
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const ipOf = req => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now(), list = (hits.get(key) || []).filter(t => now - t < windowMs);
  list.push(now); hits.set(key, list); return list.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 36e5)) hits.delete(k); }, 6e5).unref();

function readBody(req, max = 20000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > max) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('bad json'), { code: 400 })); } });
    req.on('error', reject);
  });
}

/* ── sessions ── */
const sign = v => crypto.createHmac('sha256', SESSION_SECRET).update(v).digest('hex');
const safeEq = (a, b) => { const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest(); return crypto.timingSafeEqual(x, y); };
function isAdmin(req) {
  const m = /(?:^|;\s*)tufg_s=([^;]+)/.exec(req.headers.cookie || ''); if (!m) return false;
  const [exp, sig] = m[1].split('.'); if (!exp || !sig) return false;
  return +exp > Date.now() && safeEq(sig, sign(exp));
}
const cookie = (req, value, maxAge) => `tufg_s=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;

/* ── email notification (optional) ── */
async function notify(q) {
  if (!RESEND_API_KEY || !NOTIFY_EMAIL || !FROM_EMAIL) return;
  const text = [`New quote request ${q.ref}`, '', `Name: ${q.name}`, `Email: ${q.email}`, q.phone && `Phone: ${q.phone}`, `Location: ${q.city}`, `Project: ${q.project}`, `Timeline: ${q.timeline}`, q.estimate && `\nEstimate: ${q.estimate}`, q.message && `\nNotes:\n${q.message}`].filter(Boolean).join('\n');
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: [NOTIFY_EMAIL], reply_to: q.email, subject: `Quote request ${q.ref} — ${q.name} (${q.project})`, text }) });
    if (!r.ok) console.error('notify failed', r.status, await r.text());
  } catch (e) { console.error('notify error', e.message); }
}

/* ── API ── */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  const origin = req.headers.origin;
  const cors = origin && ALLOWED_ORIGINS.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
  if (m === 'OPTIONS') { res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' }); return res.end(); }

  if (p === '/api/health' && m === 'GET') return json(res, 200, { ok: true }, cors);
  if (p === '/api/reviews' && m === 'GET')
    return json(res, 200, db.prepare('SELECT id, name, date_label AS date, source, url, text, rating FROM reviews WHERE visible = 1 ORDER BY sort, id').all(), cors);

  if (p === '/api/quotes' && m === 'POST') {
    if (limited('q:' + ipOf(req), 5, 6e5)) return json(res, 429, { error: 'Too many requests. Please call or text us instead.' }, cors);
    const b = await readBody(req);
    if (clean(b.website, 200)) return json(res, 200, { ref: 'TUFG-000000' }, cors); // honeypot: pretend success
    const q = { name: clean(b.name, 120), email: clean(b.email, 200), phone: clean(b.phone, 40), city: clean(b.city, 120), project: clean(b.project, 80),
      timeline: clean(b.timeline, 60), message: clean(b.message, 4000), estimate: clean(b.estimate, 600) };
    const errors = {};
    if (!q.name) errors.name = 'This one is needed.';
    if (!EMAIL_RE.test(q.email)) errors.email = 'That email doesn’t look right.';
    if (q.phone && q.phone.replace(/\D/g, '').length < 10) errors.phone = 'Please include the area code.';
    if (!q.city) errors.city = 'This one is needed.';
    if (!q.project) errors.project = 'This one is needed.';
    if (Object.keys(errors).length) return json(res, 422, { error: 'Please check the form.', errors }, cors);
    q.ref = 'TUFG-' + crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
    db.prepare('INSERT INTO quotes (ref, created_at, name, email, phone, city, project, timeline, message, estimate) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(q.ref, new Date().toISOString(), q.name, q.email, q.phone, q.city, q.project, q.timeline, q.message, q.estimate);
    notify(q);
    return json(res, 201, { ref: q.ref }, cors);
  }

  /* admin */
  if (!p.startsWith('/api/admin/')) return json(res, 404, { error: 'Not found' });
  if (m !== 'GET' && origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Cross-site request refused' });

  if (p === '/api/admin/login' && m === 'POST') {
    if (!ADMIN_PASSWORD) return json(res, 503, { error: 'Admin is not set up: the server has no ADMIN_PASSWORD.' });
    if (limited('l:' + ipOf(req), 8, 9e5)) return json(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const b = await readBody(req);
    if (!safeEq(String(b.password ?? ''), ADMIN_PASSWORD)) return json(res, 401, { error: 'Wrong password.' });
    const exp = String(Date.now() + 12 * 36e5);
    return json(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, `${exp}.${sign(exp)}`, 12 * 3600) });
  }
  if (p === '/api/admin/logout' && m === 'POST') return json(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, 'x', 0) });
  if (p === '/api/admin/me' && m === 'GET') return json(res, 200, { admin: isAdmin(req), configured: !!ADMIN_PASSWORD });
  if (!isAdmin(req)) return json(res, 401, { error: 'Sign in first.' });

  if (p === '/api/admin/stats' && m === 'GET') {
    const by = Object.fromEntries(STATUSES.map(s => [s, 0]));
    db.prepare('SELECT status, COUNT(*) n FROM quotes GROUP BY status').all().forEach(r => { by[r.status] = r.n; });
    return json(res, 200, { total: Object.values(by).reduce((a, b) => a + b, 0), by, emailNotifications: !!(RESEND_API_KEY && NOTIFY_EMAIL && FROM_EMAIL) });
  }
  if (p === '/api/admin/quotes' && m === 'GET') {
    const status = url.searchParams.get('status'), q = clean(url.searchParams.get('q'), 100);
    const where = [], args = [];
    if (STATUSES.includes(status)) { where.push('status = ?'); args.push(status); }
    if (q) { where.push('(name LIKE ? OR email LIKE ? OR city LIKE ? OR ref LIKE ? OR project LIKE ? OR message LIKE ?)'); for (let i = 0; i < 6; i++) args.push(`%${q}%`); }
    return json(res, 200, db.prepare(`SELECT * FROM quotes ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC LIMIT 500`).all(...args));
  }
  if (p === '/api/admin/quotes.csv' && m === 'GET') {
    const cols = ['ref', 'created_at', 'status', 'name', 'email', 'phone', 'city', 'project', 'timeline', 'estimate', 'message', 'notes'];
    const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const rows = db.prepare('SELECT * FROM quotes ORDER BY id DESC').all().map(r => cols.map(c => cell(r[c])).join(','));
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="quote-requests.csv"', 'Cache-Control': 'no-store' });
    return res.end('﻿' + cols.join(',') + '\n' + rows.join('\n'));
  }
  let mm = /^\/api\/admin\/quotes\/(\d+)$/.exec(p);
  if (mm && m === 'PATCH') {
    const b = await readBody(req), row = db.prepare('SELECT * FROM quotes WHERE id = ?').get(+mm[1]);
    if (!row) return json(res, 404, { error: 'Not found' });
    const status = STATUSES.includes(b.status) ? b.status : row.status, notes = b.notes === undefined ? row.notes : clean(b.notes, 4000);
    db.prepare('UPDATE quotes SET status = ?, notes = ? WHERE id = ?').run(status, notes, row.id);
    return json(res, 200, { ...row, status, notes });
  }
  if (mm && m === 'DELETE') { db.prepare('DELETE FROM quotes WHERE id = ?').run(+mm[1]); return json(res, 200, { ok: true }); }

  if (p === '/api/admin/reviews' && m === 'GET') return json(res, 200, db.prepare('SELECT id, name, date_label AS date, source, url, text, rating, visible FROM reviews ORDER BY sort, id').all());
  if (p === '/api/admin/reviews' && m === 'POST') {
    const b = await readBody(req), r = { name: clean(b.name, 120), date: clean(b.date, 40), source: clean(b.source, 60), url: clean(b.url, 400), text: clean(b.text, 1200) };
    if (!r.name || !r.text) return json(res, 422, { error: 'A name and the review text are needed.' });
    if (r.url && !/^https?:\/\//i.test(r.url)) return json(res, 422, { error: 'The link must start with http:// or https://' });
    const rating = Math.min(5, Math.max(1, Math.round(+b.rating || 5)));
    const out = db.prepare('INSERT INTO reviews (name, date_label, source, url, text, rating, sort) VALUES (?,?,?,?,?,?, (SELECT COALESCE(MAX(sort),0)+1 FROM reviews))').run(r.name, r.date, r.source, r.url, r.text, rating);
    return json(res, 201, { id: Number(out.lastInsertRowid) });
  }
  mm = /^\/api\/admin\/reviews\/(\d+)$/.exec(p);
  if (mm && m === 'PATCH') { const b = await readBody(req); db.prepare('UPDATE reviews SET visible = ? WHERE id = ?').run(b.visible ? 1 : 0, +mm[1]); return json(res, 200, { ok: true }); }
  if (mm && m === 'DELETE') { db.prepare('DELETE FROM reviews WHERE id = ?').run(+mm[1]); return json(res, 200, { ok: true }); }
  return json(res, 404, { error: 'Not found' });
}

/* ── static files (allowlist) ── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const PUBLIC = [/^\/(index\.html|styles\.css|app\.js|kitchen3d\.js|config\.js)$/, /^\/assets\/[\w.-]+$/, /^\/admin\/(index\.html|admin\.css|admin\.js)$/];
function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/admin') { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  if (!PUBLIC.some(re => re.test(p))) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  const file = path.join(ROOT, p);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': st.size,
      'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=604800' : 'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    serveStatic(req, res, url);
  } catch (e) {
    if (!res.headersSent) json(res, e.code === 413 || e.code === 400 ? e.code : 500, { error: e.code === 413 ? 'Request too large.' : e.code === 400 ? 'Bad request.' : 'Something went wrong.' });
    if (!e.code) console.error(e);
  }
});
server.listen(PORT, () => console.log(`Take Us For Granite running on http://localhost:${PORT}${ADMIN_PASSWORD ? '' : '  (admin disabled: set ADMIN_PASSWORD)'}`));
