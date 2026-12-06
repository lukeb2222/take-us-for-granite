(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
let filter = '', search = '', openId = null;

async function api(path, opts = {}) {
  const r = await fetch('../api/admin/' + path, { credentials: 'same-origin', ...opts, headers: opts.body ? { 'Content-Type': 'application/json' } : undefined });
  const ct = r.headers.get('content-type') || '';
  if (!ct.includes('application/json')) throw Object.assign(new Error('offline'), { offline: true });
  const data = await r.json();
  if (r.status === 401 && path !== 'login') { show('login'); throw new Error('signed out'); }
  if (!r.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function show(id) { ['offline', 'login', 'dash'].forEach(x => { $('#' + x).hidden = x !== id; }); $('#logout').hidden = id !== 'dash'; }
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }
const when = iso => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

async function loadQuotes() {
  const [stats, rows] = await Promise.all([api('stats'), api('quotes?' + new URLSearchParams({ status: filter, q: search }))]);
  $('#stats').innerHTML = [['', 'All', stats.total], ...STATUSES.map(s => [s, s, stats.by[s]])]
    .map(([k, label, n]) => `<button class="stat ${filter === k ? 'on' : ''}" data-status="${k}"><strong>${n}</strong><span>${label}</span></button>`).join('');
  const note = $('#mailNote'); note.hidden = stats.emailNotifications;
  note.textContent = 'Email alerts are off: new requests appear here only. Set RESEND_API_KEY, FROM_EMAIL and NOTIFY_EMAIL on the server to get an email for each one.';
  $('#quotes').innerHTML = rows.length ? rows.map(q => `
    <details class="q" data-id="${q.id}" ${q.id === openId ? 'open' : ''}>
      <summary>
        <span class="badge ${q.status}">${q.status}</span>
        <span><strong>${esc(q.name)}</strong><small>${esc(q.ref)}</small></span>
        <span>${esc(q.project)}<small>${esc(q.city)}</small></span>
        <span>${esc(q.email)}<small>${esc(q.phone)}</small></span>
        <span class="when">${when(q.created_at)}</span>
      </summary>
      <div class="body">
        <dl>
          <dt>Timeline</dt><dd>${esc(q.timeline) || '—'}</dd>
          <dt>Estimate</dt><dd>${esc(q.estimate) || '—'}</dd>
          <dt>Message</dt><dd>${esc(q.message) || '—'}</dd>
        </dl>
        <div>
          <label>Status<select data-act="status">${STATUSES.map(s => `<option ${s === q.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
          <label>Private notes<textarea rows="3" data-act="notes">${esc(q.notes)}</textarea></label>
          <div class="acts">
            <button class="btn sm" data-act="save">Save</button>
            <a class="btn sm ghost" href="mailto:${encodeURIComponent(q.email)}?subject=${encodeURIComponent('Your countertop quote request ' + q.ref)}">Reply by email</a>
            ${q.phone ? `<a class="btn sm ghost" href="tel:${esc(q.phone.replace(/[^\d+]/g, ''))}">Call</a>` : ''}
            <button class="btn sm ghost danger" data-act="delete">Delete</button>
          </div>
        </div>
      </div>
    </details>`).join('') : `<div class="empty">${search || filter ? 'Nothing matches that filter.' : 'No quote requests yet. They will show up here as soon as someone sends the form.'}</div>`;
}
$('#stats').addEventListener('click', e => { const b = e.target.closest('.stat'); if (!b) return; filter = b.dataset.status; loadQuotes(); });
let st; $('#search').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { search = e.target.value.trim(); loadQuotes(); }, 250); });
$('#quotes').addEventListener('toggle', e => { if (e.target.open) openId = +e.target.dataset.id; else if (openId === +e.target.dataset.id) openId = null; }, true);
$('#quotes').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b || !['save', 'delete'].includes(b.dataset.act)) return;
  const card = b.closest('.q'), id = card.dataset.id;
  try {
    if (b.dataset.act === 'save') {
      await api('quotes/' + id, { method: 'PATCH', body: JSON.stringify({ status: card.querySelector('[data-act=status]').value, notes: card.querySelector('[data-act=notes]').value }) });
      toast('Saved'); loadQuotes();
    } else if (confirm('Delete this quote request for good? This cannot be undone.')) {
      await api('quotes/' + id, { method: 'DELETE' }); toast('Deleted'); loadQuotes();
    }
  } catch (err) { toast(err.message); }
});

async function loadReviews() {
  const rows = await api('reviews');
  $('#reviews').innerHTML = rows.map(r => `
    <div class="rv ${r.visible ? '' : 'off'}" data-id="${r.id}">
      <div><p>“${esc(r.text)}”</p><small>${esc(r.name)}${r.date ? ' · ' + esc(r.date) : ''}${r.source ? ' · via ' + esc(r.source) : ''}${r.visible ? '' : ' · HIDDEN'}</small></div>
      <div class="acts"><button class="btn sm ghost" data-act="toggle" data-v="${r.visible ? 0 : 1}">${r.visible ? 'Hide' : 'Show'}</button><button class="btn sm ghost danger" data-act="del">Delete</button></div>
    </div>`).join('') || '<div class="empty">No reviews yet.</div>';
}
$('#reviews').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const id = b.closest('.rv').dataset.id;
  try {
    if (b.dataset.act === 'toggle') await api('reviews/' + id, { method: 'PATCH', body: JSON.stringify({ visible: b.dataset.v === '1' }) });
    else if (confirm('Delete this review from the site?')) await api('reviews/' + id, { method: 'DELETE' });
    loadReviews();
  } catch (err) { toast(err.message); }
});
$('#reviewForm').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; $('#reviewErr').textContent = '';
  try { await api('reviews', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(f))) }); f.reset(); toast('Review added'); loadReviews(); }
  catch (err) { $('#reviewErr').textContent = err.message; }
});

document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  $('#tab-quotes').hidden = b.dataset.tab !== 'quotes'; $('#tab-reviews').hidden = b.dataset.tab !== 'reviews';
  (b.dataset.tab === 'quotes' ? loadQuotes : loadReviews)().catch(() => {});
}));
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault(); $('#loginErr').textContent = '';
  try { await api('login', { method: 'POST', body: JSON.stringify({ password: e.target.password.value }) }); e.target.reset(); show('dash'); loadQuotes(); }
  catch (err) { $('#loginErr').textContent = err.message; }
});
$('#logout').addEventListener('click', async () => { await api('logout', { method: 'POST', body: '{}' }).catch(() => {}); show('login'); });

(async () => {
  try {
    const me = await api('me');
    if (me.admin) { show('dash'); loadQuotes(); }
    else { show('login'); if (!me.configured) $('#loginErr').textContent = 'Admin is not set up yet: the server needs an ADMIN_PASSWORD.'; }
  } catch { show('offline'); }
})();
})();
