/* Take Us For Granite — site script */
(() => {
'use strict';

/* ─── Business contact details ───────────────────────────────────────────
   Fill these in and they appear in the quote section; the "Send by email"
   button will address the request to CONTACT.email. */
const CONTACT = { email: '', phone: '', area: 'Serving homeowners, designers & builders across California' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Stone data ─── */
const STONES = [
  { id:'sierra', name:'Sierra White', type:'granite', kind:'Granite · Igneous', seed:11,
    base:'#e4e1da', pal:['#f4f2ec','#bfbcb4','#8b8983','#3a3936','#d6d2c8','#55534f'],
    desc:'A bright salt-and-pepper granite with deep California roots — stone of this type has been quarried in the Sierra Nevada foothills for well over a century.',
    best:'Busy family kitchens, outdoor counters', m:[5,5,4,4] },
  { id:'black', name:'Absolute Black', type:'granite', kind:'Granite · Igneous', seed:23,
    base:'#17171a', pal:['#1f1f23','#101012','#2a2a2f','#0b0b0d','#33333a'],
    desc:'Dense, fine-grained and nearly uniform. Polished, it is a mirror; honed or leathered, it turns soft and matte. One of the toughest surfaces you can put in a kitchen.',
    best:'Modern kitchens, islands, bar tops', m:[5,5,5,4] },
  { id:'giallo', name:'Giallo Ornamental', type:'granite', kind:'Granite · Igneous', seed:37,
    base:'#dccdaa', pal:['#efe4c8','#c6a976','#8d7350','#5b4a3a','#e6d7b4','#3c332c','#b8946a'],
    desc:'Warm cream and gold with scattered garnet-brown flecks. Forgiving of crumbs, kind to oak and cherry cabinets, and easy to live with.',
    best:'Warm traditional kitchens, vanities', m:[5,5,4,4] },
  { id:'calacatta', name:'Calacatta Gold', type:'marble', kind:'Marble · Metamorphic', seed:41,
    base:'#f2efe8', pal:['#8a8478','#b9975a','#6b675f','#c9a96a'], veins:7, bold:1,
    desc:'The showstopper. Bright white ground with broad, dramatic veins of grey and gold. Softer than granite and it will patina — which is half the romance.',
    best:'Statement islands, baths, backsplashes', m:[3,3,2,2] },
  { id:'carrara', name:'Carrara', type:'marble', kind:'Marble · Metamorphic', seed:53,
    base:'#e6e7e8', pal:['#9aa0a6','#b4b9be','#7f858b'], veins:14, bold:0,
    desc:'Soft grey-white with fine, feathery veining. The classic pastry-counter and bathroom marble: quiet, cool to the touch and endlessly versatile.',
    best:'Baking stations, bathrooms, fireplaces', m:[3,3,2,2] },
  { id:'taj', name:'Taj Mahal', type:'quartzite', kind:'Quartzite · Metamorphic', seed:67,
    base:'#e9dfcb', pal:['#c9b48d','#d8c8a6','#a98f66','#f3ecdc'], veins:5,
    desc:'Looks like warm marble, behaves more like granite. Creamy ground with soft caramel drifts. The answer for people who want the marble look without the worry.',
    best:'Kitchens that want marble looks with granite manners', m:[5,5,4,4] },
  { id:'soap', name:'Barroca Soapstone', type:'soapstone', kind:'Soapstone · Metamorphic', seed:79,
    base:'#3c4441', pal:['#aab4ad','#7d8a84','#c9d1cb'], veins:5,
    desc:'Silky, matte and charcoal-green with pale veins. Completely non-porous — nothing stains it — and it darkens beautifully with age or a coat of mineral oil.',
    best:'Farmhouse kitchens, sinks, wood-stove surrounds', m:[3,5,5,4] },
  { id:'fog', name:'Coastal Fog', type:'quartz', kind:'Quartz · Engineered', seed:83,
    base:'#d9d9d6', pal:['#e9e9e6','#c4c4c0','#b0b0ac','#f2f2f0'],
    desc:'A quiet, even, pale-grey engineered quartz. Consistent from slab to slab, never needs sealing, and wipes clean with soap and water.',
    best:'Low-maintenance kitchens, rentals, laundry rooms', m:[4,2,5,5] },
];
const METER_LABELS = ['Durability', 'Heat', 'Stain resist.', 'Easy care'];

/* ─── Procedural stone textures ─── */
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function vein(ctx, r, S, color, width, alpha, len){
  let x = r() * S, y = r() < .5 ? -20 : r() * S * .4;
  let ang = Math.PI * (.15 + r() * .5);
  ctx.beginPath(); ctx.moveTo(x, y);
  const pts = [];
  for (let i = 0; i < len; i++){
    ang += (r() - .5) * .55;
    x += Math.cos(ang) * 16; y += Math.sin(ang) * 16;
    ctx.lineTo(x, y); pts.push([x, y, ang]);
  }
  ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width;
  ctx.shadowColor = color; ctx.shadowBlur = width * 3;
  ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  return pts;
}
function clouds(ctx, r, S, colors, n, alpha){
  for (let i = 0; i < n; i++){
    const x = r() * S, y = r() * S, rad = S * (.12 + r() * .3);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, colors[Math.floor(r() * colors.length)]); g.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  }
  ctx.globalAlpha = 1;
}
function speckle(ctx, r, S, pal, n, min, max){
  for (let i = 0; i < n; i++){
    ctx.fillStyle = pal[Math.floor(r() * pal.length)];
    ctx.globalAlpha = .45 + r() * .55;
    const rad = min + r() * r() * (max - min);
    ctx.beginPath();
    ctx.ellipse(r() * S, r() * S, rad, rad * (.45 + r() * .55), r() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function makeTexture(s, S = 640){
  const c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'), r = rng(s.seed);
  ctx.fillStyle = s.base; ctx.fillRect(0, 0, S, S);
  if (s.type === 'granite'){
    const fine = s.id === 'black';
    clouds(ctx, r, S, s.pal, 10, .18);
    speckle(ctx, r, S, s.pal, fine ? 9000 : 6500, fine ? .5 : 1.2, fine ? 2 : 7);
    speckle(ctx, r, S, s.pal, 5000, .4, 2);
    if (fine) speckle(ctx, r, S, ['#8f8f98', '#c9c9d2'], 260, .3, 1);
  } else if (s.type === 'quartz'){
    speckle(ctx, r, S, s.pal, 12000, .4, 1.8);
    clouds(ctx, r, S, ['#ffffff', '#bdbdb8'], 6, .12);
  } else if (s.type === 'marble'){
    clouds(ctx, r, S, [s.pal[0], '#ffffff'], 8, .1);
    for (let i = 0; i < s.veins; i++){
      const col = s.pal[Math.floor(r() * s.pal.length)];
      const w = s.bold ? 1.5 + r() * 9 : .6 + r() * 2.2;
      const pts = vein(ctx, r, S, col, w, s.bold ? .5 : .45, 70);
      for (let b = 0; b < 3; b++){
        const p = pts[Math.floor(r() * pts.length)];
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        let a = p[2] + (r() < .5 ? .7 : -.7), x = p[0], y = p[1];
        for (let k = 0; k < 14; k++){ a += (r() - .5) * .5; x += Math.cos(a) * 12; y += Math.sin(a) * 12; ctx.lineTo(x, y); }
        ctx.strokeStyle = col; ctx.globalAlpha = .3; ctx.lineWidth = Math.max(.5, w * .3); ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    speckle(ctx, r, S, [s.pal[0]], 900, .3, 1);
  } else if (s.type === 'quartzite'){
    clouds(ctx, r, S, s.pal, 14, .22);
    for (let i = 0; i < 60; i++){
      const y0 = r() * S * 1.4 - S * .2, amp = 10 + r() * 40, f = .004 + r() * .01, ph = r() * 9;
      ctx.beginPath();
      for (let x = -10; x <= S + 10; x += 12) ctx.lineTo(x, y0 + x * .35 + Math.sin(x * f + ph) * amp);
      ctx.strokeStyle = s.pal[Math.floor(r() * s.pal.length)]; ctx.globalAlpha = .1 + r() * .22; ctx.lineWidth = 1 + r() * 10; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < s.veins; i++) vein(ctx, r, S, s.pal[2], .8 + r() * 1.6, .4, 60);
  } else { /* soapstone */
    clouds(ctx, r, S, ['#2c3331', '#4b5552', '#59645f'], 12, .3);
    for (let i = 0; i < s.veins; i++) vein(ctx, r, S, s.pal[Math.floor(r() * s.pal.length)], .5 + r() * 1.8, .35, 70);
    speckle(ctx, r, S, ['#55605b', '#2b312f'], 2500, .4, 1.6);
  }
  return c.toDataURL('image/jpeg', .86);
}
STONES.forEach(s => { s.tex = makeTexture(s); s.css = `url(${s.tex})`; });
const byId = id => STONES.find(s => s.id === id);
const no = s => 'SPEC. ' + String(STONES.indexOf(s) + 1).padStart(2, '0');

/* ─── Hero ─── */
$$('.split').forEach((el, li) => {
  const text = el.textContent; el.textContent = '';
  [...text].forEach((ch, i) => {
    const sp = document.createElement('span'); sp.className = 'ch'; sp.setAttribute('aria-hidden', 'true');
    sp.textContent = ch === ' ' ? ' ' : ch; sp.style.animationDelay = (.1 + li * .16 + i * .04) + 's';
    el.appendChild(sp);
  });
});
(function contours(){
  const svg = $('#contours'), r = rng(7), cx = 860, cy = 380; let out = '';
  for (let i = 1; i <= 15; i++){
    const R = i * 46, a1 = 10 + r() * 22, a2 = 6 + r() * 14, p1 = r() * 6, p2 = r() * 6; let d = '';
    for (let t = 0; t <= 72; t++){
      const th = t / 72 * Math.PI * 2, rr = R + Math.sin(th * 3 + p1) * a1 * (i / 6) + Math.sin(th * 5 + p2) * a2 * (i / 8);
      d += (t ? 'L' : 'M') + (cx + Math.cos(th) * rr * 1.25).toFixed(1) + ' ' + (cy + Math.sin(th) * rr * .85).toFixed(1);
    }
    out += `<path pathLength="1" class="${i % 5 === 0 ? 'hi' : ''}" style="animation-delay:${i * .09}s" d="${d}Z"/>`;
  }
  svg.innerHTML = out;
})();

const heroSlab = $('#heroSlab'), faceA = $('.slab-face.a'), faceB = $('.slab-face.b'), word = $('#graniteWord');
let heroIdx = 0, heroTop = false;
function setHero(i){
  const s = STONES[i]; heroIdx = i;
  (heroTop ? faceA : faceB).style.backgroundImage = s.css;
  faceB.style.opacity = heroTop ? 0 : 1; heroTop = !heroTop;
  $('#heroNo').textContent = no(s); $('#heroName').textContent = s.name; $('#heroKind').textContent = s.kind;
}
faceA.style.backgroundImage = STONES[0].css; word.style.backgroundImage = STONES[0].css;
if (!reduced) setInterval(() => { if (!document.hidden) setHero((heroIdx + 1) % STONES.length); }, 3800);
const spec = $('#heroSpecimen');
spec.addEventListener('pointermove', e => {
  const b = spec.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
  heroSlab.style.setProperty('--ry', (x * 30) + 'deg'); heroSlab.style.setProperty('--rx', (-y * 22) + 'deg');
  heroSlab.style.setProperty('--sx', (120 - (x + .5) * 140) + '%');
});
spec.addEventListener('pointerleave', () => ['--rx', '--ry', '--sx'].forEach(p => heroSlab.style.removeProperty(p)));

/* ─── Nav ─── */
const nav = $('#nav'), burger = $('#burger'), links = $('#navLinks');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 30);
  nav.classList.toggle('hide', y > 500 && y > lastY && !links.classList.contains('open'));
  lastY = y; strata();
}, { passive: true });
function menu(open){
  links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => menu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ─── Stone grid ─── */
const grid = $('#stoneGrid');
grid.innerHTML = STONES.map((s, i) => `
  <button class="stone" data-id="${s.id}" data-type="${s.type}" data-reveal style="--d:${(i % 4) * .08}s" aria-label="${s.name}, ${s.kind}. Open field notes.">
    <span class="no">${no(s)}</span>
    <div class="stone-img" style="background-image:${s.css}"><span class="open" aria-hidden="true">+</span></div>
    <div class="stone-meta"><strong>${s.name}</strong><span>${s.type}</span></div>
  </button>`).join('');
function countLabel(n){ $('#stoneCount').textContent = `${n} specimen${n === 1 ? '' : 's'}`; }
countLabel(STONES.length);
$$('.chip').forEach(ch => ch.addEventListener('click', () => {
  $$('.chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
  const f = ch.dataset.filter; let n = 0;
  $$('.stone').forEach(el => { const show = f === 'all' || el.dataset.type === f; el.classList.toggle('gone', !show); if (show){ n++; el.classList.add('in'); } });
  countLabel(n);
}));
grid.addEventListener('pointermove', e => {
  const el = e.target.closest('.stone'); if (!el || reduced) return;
  const b = el.getBoundingClientRect(), img = $('.stone-img', el);
  img.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg');
  img.style.setProperty('--rx', -((e.clientY - b.top) / b.height - .5) * 12 + 'deg');
});
grid.addEventListener('pointerout', e => {
  const el = e.target.closest('.stone'); if (!el || el.contains(e.relatedTarget)) return;
  const img = $('.stone-img', el); img.style.removeProperty('--rx'); img.style.removeProperty('--ry');
});

/* ─── Detail sheet ─── */
const sheet = $('#sheet'); let sheetStone = STONES[0];
function openSheet(s){
  sheetStone = s;
  $('#sImg').style.backgroundImage = s.css; $('#sNo').textContent = no(s);
  $('#sName').textContent = s.name; $('#sKind').textContent = s.kind; $('#sDesc').textContent = s.desc; $('#sBest').textContent = s.best;
  $('#sMeters').innerHTML = s.m.map((v, i) => `<div class="meter"><span>${METER_LABELS[i]}</span><b style="--v:${v / 5};--d:${.15 + i * .1}s" role="img" aria-label="${v} out of 5"></b></div>`).join('');
  sheet.showModal();
}
grid.addEventListener('click', e => { const el = e.target.closest('.stone'); if (el) openSheet(byId(el.dataset.id)); });
$('#sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
const go = id => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
$('#sViz').addEventListener('click', () => { sheet.close(); setVizStone(sheetStone); go('#visualizer'); });
$('#sEst').addEventListener('click', () => { sheet.close(); setMaterial(sheetStone.type); go('#estimate'); });

/* ─── Visualizer ─── */
const kitchen = $('#kitchen'), imgA = $('#imgA'), imgB = $('#imgB'), gB = $('#stoneB'), glint = $('#glint');
const CABS = [['Moss', '#2f5d50', '#e9e2d4'], ['Ink', '#23262b', '#e4dfd4'], ['Bone', '#efe9dc', '#cfd6d2'], ['Oak', '#b68a56', '#ece6da'], ['Clay', '#a5533a', '#efe7d8'], ['Navy', '#24364f', '#e8e3d8']];
let vizStone = STONES[0], vizTimer;
$('#vizStones').innerHTML = STONES.map(s => `<button role="radio" aria-checked="${s === vizStone}" aria-label="${s.name}" title="${s.name}" data-id="${s.id}" style="background-image:${s.css}"></button>`).join('');
$('#vizCabs').innerHTML = CABS.map((c, i) => `<button role="radio" aria-checked="${i === 0}" aria-label="${c[0]} cabinets" title="${c[0]}" data-i="${i}" style="background:${c[1]}"></button>`).join('');
imgA.setAttribute('href', vizStone.tex); kitchen.dataset.splash = 'short';
function setVizStone(s){
  if (s === vizStone) return; vizStone = s;
  $$('#vizStones button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === s.id));
  $('#vizNo').textContent = no(s); $('#vizName').textContent = s.name;
  clearTimeout(vizTimer);
  gB.classList.remove('show'); imgB.setAttribute('href', s.tex);
  void gB.getBoundingClientRect(); gB.classList.add('show');
  glint.classList.remove('go'); void glint.getBoundingClientRect(); glint.classList.add('go');
  vizTimer = setTimeout(() => { imgA.setAttribute('href', s.tex); gB.classList.remove('show'); }, 850);
}
$('#vizStones').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setVizStone(byId(b.dataset.id)); });
$('#vizCabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const c = CABS[b.dataset.i];
  $$('#vizCabs button').forEach(x => x.setAttribute('aria-checked', x === b));
  kitchen.style.setProperty('--cab', c[1]); kitchen.style.setProperty('--wall', c[2]);
});
function segPick(root, btn){ $$('button', root).forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-checked', b === btn); }); }
$('#vizSplash').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; segPick($('#vizSplash'), b); kitchen.dataset.splash = b.dataset.splash; });
$('#vizToEstimate').addEventListener('click', () => {
  setMaterial(vizStone.type);
  const sp = kitchen.dataset.splash; segPick($('#estSplash'), $(`#estSplash [data-v=${sp}]`)); est.splash = sp; calc();
});

/* ─── Process line ─── */
const strataEl = $('#strata'), strataFill = $('#strataFill');
function strata(){
  const b = strataEl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .75 - b.top) / b.height));
  strataFill.style.height = (p * 100) + '%';
}

/* ─── Estimator ─── */
const MATS = { granite:['Granite', 55, 95], quartz:['Quartz', 65, 110], marble:['Marble', 80, 150], quartzite:['Quartzite', 95, 170], soapstone:['Soapstone', 85, 130] };
const EDGES = [
  ['eased', 'Eased', 0, 'M0 6h86q4 0 4 4v18q0 4-4 4H0z'],
  ['bevel', 'Bevel', 6, 'M0 6h80l10 10v12q0 4-4 4H0z'],
  ['bullnose', 'Bullnose', 10, 'M0 6h77a13 13 0 0 1 0 26H0z'],
  ['ogee', 'Ogee', 20, 'M0 6h66q8 0 8 7t8 7q8 0 8 6t-6 6H0z'],
];
const est = { mat:'granite', edge:'eased', splash:'short', cut:2 };
$('#estMaterial').innerHTML = Object.entries(MATS).map(([k, v]) => `<button type="button" role="radio" aria-checked="${k === est.mat}" class="${k === est.mat ? 'on' : ''}" data-v="${k}">${v[0]}</button>`).join('');
$('#estEdge').innerHTML = EDGES.map(e => `<button type="button" role="radio" aria-checked="${e[0] === est.edge}" class="${e[0] === est.edge ? 'on' : ''}" data-v="${e[0]}"><svg viewBox="0 0 94 38" aria-hidden="true"><path d="${e[3]}"/></svg>${e[1]}</button>`).join('');
function setMaterial(k){ if (!MATS[k]) return; est.mat = k; segPick($('#estMaterial'), $(`#estMaterial [data-v=${k}]`)); calc(); }
[['#estMaterial', 'mat'], ['#estEdge', 'edge'], ['#estSplash', 'splash']].forEach(([sel, key]) =>
  $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; segPick($(sel), b); est[key] = b.dataset.v; calc(); }));
const inp = { run:$('#run'), depth:$('#depth'), il:$('#il'), iw:$('#iw'), island:$('#island') };
['run', 'depth', 'il', 'iw'].forEach(k => inp[k].addEventListener('input', calc));
inp.island.addEventListener('change', () => { $('#islandFields').hidden = !inp.island.checked; calc(); });
$('#cutMinus').addEventListener('click', () => { est.cut = Math.max(0, est.cut - 1); calc(); });
$('#cutPlus').addEventListener('click', () => { est.cut = Math.min(8, est.cut + 1); calc(); });

const money = n => '$' + Math.round(n).toLocaleString('en-US');
const shown = { lo:0, hi:0 }; let tweenId;
function tween(lo, hi){
  cancelAnimationFrame(tweenId);
  const a = { ...shown }, t0 = performance.now(), dur = reduced ? 0 : 600;
  (function step(t){
    const p = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - p, 3);
    shown.lo = a.lo + (lo - a.lo) * e; shown.hi = a.hi + (hi - a.hi) * e;
    $('#pLo').textContent = money(shown.lo); $('#pHi').textContent = money(shown.hi);
    if (p < 1) tweenId = requestAnimationFrame(step);
  })(t0);
}
let lastEstimate = null;
function calc(){
  const run = +inp.run.value, depth = +inp.depth.value, isl = inp.island.checked, il = +inp.il.value, iw = +inp.iw.value;
  $$('input[type=range]').forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
  $('#oRun').textContent = run + ' ft'; $('#oDepth').textContent = depth + ' in';
  $('#oIl').textContent = il + ' ft'; $('#oIw').textContent = iw + ' ft'; $('#oCut').textContent = est.cut;
  const splashArea = est.splash === 'short' ? run * (4 / 12) : est.splash === 'full' ? run * 1.5 : 0;
  const area = run * depth / 12 + (isl ? il * iw : 0) + splashArea;
  const edgeFt = run + (isl ? 2 * (il + iw) : 0);
  const m = MATS[est.mat], ed = EDGES.find(e => e[0] === est.edge);
  const lo = Math.round((area * m[1] + edgeFt * ed[2] + est.cut * 200) / 50) * 50;
  const hi = Math.round((area * m[2] + edgeFt * ed[2] * 1.25 + est.cut * 350) / 50) * 50;
  tween(lo, hi);
  $('#dArea').textContent = area.toFixed(1) + ' sq ft'; $('#dEdge').textContent = edgeFt.toFixed(1) + ' linear ft'; $('#dMat').textContent = `${m[0]} · ${ed[1]} edge`;
  lastEstimate = { text: `${m[0]}, ${ed[1].toLowerCase()} edge · ${run} ft run × ${depth} in deep${isl ? ` + ${il} × ${iw} ft island` : ''} · backsplash: ${est.splash === 'short' ? '4 in' : est.splash} · ${est.cut} cutout${est.cut === 1 ? '' : 's'} · ≈ ${area.toFixed(1)} sq ft · ballpark ${money(lo)}–${money(hi)}` };
  // plan view
  const sc = 300 / 45, w = run * sc, d = depth / 12 * sc * 2.2, tex = (STONES.find(s => s.type === est.mat) || STONES[0]).tex;
  $('#planSvg').innerHTML = `<defs><pattern id="pp" patternUnits="userSpaceOnUse" width="320" height="320"><image href="${tex}" width="320" height="320"/></pattern></defs>
    <rect x="10" y="14" width="${w.toFixed(1)}" height="${d.toFixed(1)}" fill="url(#pp)" stroke="#1c1a16" stroke-width="1.5"/>
    ${isl ? `<rect x="${(10 + Math.max(0, (w - il * sc) / 2)).toFixed(1)}" y="${(d + 44).toFixed(1)}" width="${(il * sc).toFixed(1)}" height="${(iw * sc * 2.2).toFixed(1)}" fill="url(#pp)" stroke="#1c1a16" stroke-width="1.5"/>` : ''}
    <text x="10" y="${(d + 30).toFixed(1)}" font-family="IBM Plex Mono,monospace" font-size="10" fill="#5b554a">${run} FT</text>`;
}
calc();

/* ─── FAQ ─── */
$('#faqList').addEventListener('click', e => {
  const b = e.target.closest('.q > button'); if (!b) return;
  const open = b.getAttribute('aria-expanded') === 'true';
  $$('#faqList .q > button').forEach(x => x.setAttribute('aria-expanded', 'false'));
  b.setAttribute('aria-expanded', String(!open));
});

/* ─── Quote form ─── */
const form = $('#quoteForm'), receipt = $('#receipt'), attached = $('#attached');
let attachedEstimate = null;
$('#estToQuote').addEventListener('click', () => {
  attachedEstimate = lastEstimate; $('#attachedText').textContent = attachedEstimate.text; attached.hidden = false;
  toast('Estimate attached to your request');
});
$('#detach').addEventListener('click', () => { attachedEstimate = null; attached.hidden = true; });
function fieldError(el, msg){
  const f = el.closest('.field'); f.classList.remove('bad'); $('.err', f)?.remove();
  el.removeAttribute('aria-invalid');
  if (msg){ void f.offsetWidth; f.classList.add('bad'); el.setAttribute('aria-invalid', 'true'); const s = document.createElement('small'); s.className = 'err'; s.textContent = msg; f.appendChild(s); }
  return !msg;
}
function validate(el){
  const v = el.value.trim();
  if (el.required && !v) return fieldError(el, 'This one is needed.');
  if (el.name === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return fieldError(el, 'That email doesn’t look right.');
  if (el.name === 'phone' && v && v.replace(/\D/g, '').length < 10) return fieldError(el, 'Please include the area code.');
  return fieldError(el, '');
}
$$('input,select,textarea', form).forEach(el => { el.addEventListener('blur', () => { if (el.value || el.closest('.bad')) validate(el); }); el.addEventListener('input', () => { if (el.closest('.bad')) validate(el); }); });
let lastBody = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  const els = $$('input,select,textarea', form), bad = els.filter(el => !validate(el));
  if (bad.length){ bad[0].focus(); toast('A couple of fields need attention'); return; }
  const d = Object.fromEntries(new FormData(form)); Object.keys(d).forEach(k => d[k] = d[k].trim());
  const ref = 'TUFG-' + Date.now().toString(36).slice(-6).toUpperCase();
  lastBody = [
    `Quote request ${ref}`, '',
    `Name:      ${d.name}`, `Email:     ${d.email}`, d.phone && `Phone:     ${d.phone}`, `Location:  ${d.city}`,
    `Project:   ${d.project}`, `Timeline:  ${d.timeline}`,
    attachedEstimate && `\nEstimate:  ${attachedEstimate.text}`,
    d.message && `\nNotes:\n${d.message}`,
  ].filter(Boolean).join('\n');
  try { const all = JSON.parse(localStorage.getItem('tufg-requests') || '[]'); all.push({ ref, at: new Date().toISOString(), ...d, estimate: attachedEstimate?.text || null }); localStorage.setItem('tufg-requests', JSON.stringify(all)); } catch {}
  $('#rRef').textContent = ref; $('#rName').textContent = d.name.split(/\s+/)[0]; $('#rBody').textContent = lastBody;
  $('#rEmail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Countertop quote request ' + ref)}&body=${encodeURIComponent(lastBody)}`;
  form.hidden = true; receipt.hidden = false; receipt.focus({ preventScroll: true });
  receipt.closest('.quote-card').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
});
$('#rCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastBody); }
  catch { const t = document.createElement('textarea'); t.value = lastBody; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  toast('Request copied to clipboard');
});
$('#rPrint').addEventListener('click', () => print());
$('#rNew').addEventListener('click', () => { form.reset(); attachedEstimate = null; attached.hidden = true; receipt.hidden = true; form.hidden = false; form.elements.name.focus(); });

const cl = $('#contactLines');
[CONTACT.area, CONTACT.phone && `<a href="tel:${CONTACT.phone.replace(/[^\d+]/g, '')}">${CONTACT.phone}</a>`, CONTACT.email && `<a href="mailto:${CONTACT.email}">${CONTACT.email}</a>`]
  .filter(Boolean).forEach(h => { const p = document.createElement('p'); p.innerHTML = h; cl.appendChild(p); });

/* ─── Toast, reveal, active nav ─── */
let toastT; const toastEl = $('#toast');
function toast(msg){ toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600); }

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('[data-reveal]').forEach(el => io.observe(el));
const navIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => navIo.observe(s));

$('#year').textContent = new Date().getFullYear();
strata();
})();
