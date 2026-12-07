/* Take Us For Granite — site script */
(() => {
'use strict';

/* ─── Business contact details (from tufggranite.com) ─── */
const CONTACT = { email: 'Paul@TakeUsForGranite.biz', phone: '1-800-260-3779', text: '949-375-2058', license: 'CA Lic. Contractor #880781' };
const AREAS = ['San Clemente', 'San Juan Capistrano', 'Mission Viejo', 'Laguna Beach', 'Irvine', 'Laguna Niguel', 'Santa Ana', 'Fullerton', 'Orange', 'Anaheim', 'Costa Mesa', 'Newport Beach', 'Huntington Beach', 'Long Beach', 'Pasadena', 'Greater Los Angeles', 'Beverly Hills', 'Palos Verdes', 'Torrance', 'Hermosa Beach', 'Manhattan Beach', 'Venice', 'Santa Monica', 'Malibu', 'Woodland Hills', 'Calabasas', 'Westlake Village', 'Thousand Oaks', 'Camarillo', 'Simi Valley'];

/* ─── Real project photos (the business's own) ─── */
const PHOTOS = [
  ['typhoon-bordeaux.jpg', 'Typhoon Bordeaux granite island', 'Kitchen', 'wide'],
  ['marble-backsplash.jpg', 'Marble slab counters & backsplash', 'Kitchen', ''],
  ['quartz-waterfall.jpg', 'White quartz waterfall island', 'Kitchen', ''],
  ['granite-backsplash.jpg', 'Granite counters with full-height backsplash', 'Kitchen', ''],
  ['black-counters.jpg', 'Black stone counters on white cabinetry', 'Kitchen', ''],
  ['concrete-quartz.jpg', 'Concrete-grey quartz with undermount sink', 'Kitchen', 'wide'],
  ['vanity.jpg', 'Double vanity top', 'Bath', 'wide'],
  ['sink-cutouts.jpg', 'Polished undermount sink cutouts', 'Detail', 'wide'],
];
const COMMERCIAL = [
  ['c-getty.jpg', 'The Getty Museum'], ['c-golds.jpg', 'Gold\u2019s Gym Hollywood'], ['c-rpa.jpg', 'RPA Construction \u2014 Reseda Office'],
  ['c-luma.jpg', 'Luma Condominiums'], ['c-evo.jpg', 'Evo Lofts'], ['c-otis.jpg', 'Otis Apartment Homes'],
  ['c-gma.jpg', 'Good Morning America Sound Stage'], ['c-woodsprings.png', 'WoodSprings Bakersfield'], ['c-blackgalaxy.jpg', 'Black Galaxy Conference Room Table'],
  ['c-sbarro.jpg', 'Sbarro Restaurant Food Counter'], ['c-conf.jpg', 'Conference Room Table'], ['c-hotel.jpg', 'Hotel Lounge Bar Top'], ['c-winebar.jpg', 'Espresso Wine Bar'],
];

/* ─── Customer reviews: verbatim excerpts, with source ─── */
const HOUZZ = 'https://www.houzz.com/professionals/tile-and-stone/take-us-for-granite-inc-pfvwus-pf~60936974';
const REVIEWS = [
  ['Bob Del Sesto', 'July 2017', 'Houzz', HOUZZ, 'This is the guy you want to do your kitchen. Fast, courteous, friendly! He demo-ed my kitchen on a Tuesday and installed my granite the following Tuesday.'],
  ['Fred Gallo', 'July 2017', 'Houzz', HOUZZ, 'We have had Paul at Take Us For Granite do 3 jobs for us over the last seven years. His work is flawless.'],
  ['Sara Levy', 'February 2017', 'Houzz', HOUZZ, 'They are very professional and have a fast turn around time. The price is right as well. I work in the design industry and it is hard to find reliable people like them\u2026'],
  ['Tony Meyer', 'February 2017', 'Houzz', HOUZZ, 'I had 4 other estimates. The boss (wife) thinks it\u2019s beautiful\u2026 Paul the owner knows and does what he says.'],
  ['Ron Furnari', 'July 2017', 'Houzz', HOUZZ, 'I will always thank Paul and his Co. always on time and for his great work.'],
  ['John Day, Calabasas', '', 'tufggranite.com', 'https://tufggranite.com/', 'He was prompt, responsive and his craftsmanship was top notch. His attention to detail was outstanding and his prices were incredibly reasonable.'],
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Stone data ─── */
const STONES = [
  { id:'sierra', name:'Sierra White', type:'granite', kind:'Granite · Igneous', seed:11, avg:'#cfcdc8',
    g:{ n:84, big:34, pal:[['#f1efea',.40],['#d3d1cb',.24],['#a09e98',.15],['#55534f',.11],['#232221',.10]], tint:.07 },
    desc:'A bright salt-and-pepper granite with deep California roots — stone of this type has been quarried in the Sierra Nevada foothills for well over a century.',
    best:'Busy family kitchens, outdoor counters', m:[5,5,4,4] },
  { id:'black', name:'Absolute Black', type:'granite', kind:'Granite · Igneous', seed:23, avg:'#1a1a1c',
    g:{ n:150, big:0, pal:[['#1b1b1e',.45],['#131315',.30],['#25252a',.20],['#34343b',.05]], tint:.05, fleck:['#9d9da8',.012] },
    desc:'Dense, fine-grained and nearly uniform. Polished, it is a mirror; honed or leathered, it turns soft and matte. One of the toughest surfaces you can put in a kitchen.',
    best:'Modern kitchens, islands, bar tops', m:[5,5,5,4] },
  { id:'giallo', name:'Giallo Ornamental', type:'granite', kind:'Granite · Igneous', seed:37, avg:'#d3c19c',
    g:{ n:76, big:30, pal:[['#f0e6cc',.34],['#e2d2ac',.26],['#c9ab78',.17],['#94785a',.11],['#5d4a3c',.08],['#33291f',.04]], tint:.1, flow:.34 },
    desc:'Warm cream and gold with scattered garnet-brown flecks. Forgiving of crumbs, kind to oak and cherry cabinets, and easy to live with.',
    best:'Warm traditional kitchens, vanities', m:[5,5,4,4] },
  { id:'calacatta', name:'Calacatta Gold', type:'marble', kind:'Marble · Metamorphic', seed:41, avg:'#eeebe4',
    mb:{ base:'#f4f2ec', cloud:['#d9d6cf',.5], layers:[[1,1,.55,2.2,'#a09d98',.42,.0],[1,1,.55,9,'#6b6a68',.7,.3],[1,2,.8,5,'#b9a37a',.4,.42],[2,-1,.9,26,'#b08a48',.7,.48],[3,1,1.1,40,'#8d8b87',.4,.45]] },
    desc:'The showstopper. Bright white ground with broad, dramatic veins of grey and gold. Softer than granite and it will patina — which is half the romance.',
    best:'Statement islands, baths, backsplashes', m:[3,3,2,2] },
  { id:'carrara', name:'Carrara', type:'marble', kind:'Marble · Metamorphic', seed:53, avg:'#dcdfe1',
    mb:{ base:'#e9ebec', cloud:['#b9bfc3',.5], layers:[[1,1,.6,2,'#a3aab0',.4,.0],[2,1,.7,5,'#8c959b',.34,.25],[3,2,.9,11,'#7d868c',.34,.38],[1,2,1.0,18,'#8a9298',.3,.42],[4,3,1.1,30,'#6f787e',.26,.48]] },
    desc:'Soft grey-white with fine, feathery veining. The classic pastry-counter and bathroom marble: quiet, cool to the touch and endlessly versatile.',
    best:'Baking stations, bathrooms, fireplaces', m:[3,3,2,2] },
  { id:'trav', name:'Classic Travertine', type:'travertine', kind:'Travertine · Sedimentary', seed:67, avg:'#dccdb0',
    desc:'Warm, creamy limestone laid down in layers by mineral springs, with soft caramel banding. Old-world and relaxed. It is softer and more porous than granite, so it likes a good sealer.',
    best:'Vanity tops, fireplace surrounds, tub decks', m:[3,4,2,2] },
  { id:'slate', name:'Charcoal Slate', type:'slate', kind:'Slate · Metamorphic', seed:79, avg:'#3b4241',
    desc:'Fine-grained, matte and charcoal-green with the occasional pale vein. Dense, quiet and naturally resistant to heat and stains.',
    best:'Bar tops, hearths, modern and rustic kitchens', m:[4,5,4,4] },
  { id:'fog', name:'Coastal Fog', type:'quartz', kind:'Quartz · Engineered', seed:83, avg:'#d6d6d2',
    g:{ n:190, big:0, pal:[['#e3e3df',.5],['#d4d4d0',.3],['#c3c3bf',.17],['#f4f4f1',.03]], tint:.03, fleck:['#9c9c98',.02], soft:1 },
    desc:'A quiet, even, pale-grey engineered quartz — the family that includes Caesarstone, Silestone, Cambria, Pental and Vadara. Consistent from slab to slab, never needs sealing, and wipes clean with soap and water.',
    best:'Low-maintenance kitchens, rentals, laundry rooms', m:[4,2,5,5] },
];
const METER_LABELS = ['Durability', 'Heat', 'Stain resist.', 'Easy care'];

/* ─── Procedural stone: seamless, per-pixel noise (crystal cells, warped veins, bedding) ─── */
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function noiseKit(seed){
  const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const noise = (x, y, px, py) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
    const a = P[y0 * 256 + x0], b = P[y0 * 256 + x1], c = P[y1 * 256 + x0], d = P[y1 * 256 + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const fbm = (u, v, bx, by, oct) => { let s = 0, amp = .5, tot = 0; for (let i = 0; i < oct; i++){ s += amp * noise(u * bx, v * by, bx, by); tot += amp; amp *= .5; bx *= 2; by *= 2; } return s / tot; };
  /* periodic cellular noise: nearest crystal + distance to its border */
  const cells = n => { const pts = new Float32Array(n * n * 3); for (let i = 0; i < n * n; i++){ pts[i * 3] = r(); pts[i * 3 + 1] = r(); pts[i * 3 + 2] = r(); }
    const out = { id: 0, f1: 0, f2: 0 };
    return (u, v) => { const x = u * n, y = v * n, cx = Math.floor(x), cy = Math.floor(y); let f1 = 9, f2 = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++){
        const gx = cx + i, gy = cy + j, k = ((((gy % n) + n) % n) * n + (((gx % n) + n) % n)) * 3;
        const dx = gx + pts[k] - x, dy = gy + pts[k + 1] - y, d = dx * dx + dy * dy;
        if (d < f1){ f2 = f1; f1 = d; id = pts[k + 2]; } else if (d < f2) f2 = d;
      }
      out.id = id; out.f1 = Math.sqrt(f1); out.f2 = Math.sqrt(f2); return out; };
  };
  return { noise, fbm, cells, r };
}
function pick(pal, h){ let acc = 0; for (const p of pal){ acc += p[1]; if (h < acc) return p[0]; } return pal[pal.length - 1][0]; }
function makeTexture(s, S = 512){
  const c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'), img = ctx.createImageData(S, S), D = img.data, K = noiseKit(s.seed), TAU = Math.PI * 2;
  let shade;
  if (s.g){
    const g = s.g, pal = g.pal.map(p => [hex(p[0]), p[1]]), c1 = K.cells(g.n), c2 = g.big ? K.cells(g.big) : null, fl = g.fleck && hex(g.fleck[0]);
    shade = (u, v, o) => {
      const tint = K.fbm(u, v, 3, 3, 4), flow = g.flow ? Math.pow(1 - Math.abs(2 * K.fbm(u + .3, v + .7, 2, 2, 4) - 1), 3) * g.flow : 0;
      const ju = u + (K.noise(u * 128, v * 128, 128, 128) - .5) * .012 + (K.noise(u * 32 + 7, v * 32, 32, 32) - .5) * .02, jv = v + (K.noise(u * 128 + 9, v * 128 + 4, 128, 128) - .5) * .012 + (K.noise(u * 32, v * 32 + 5, 32, 32) - .5) * .02;
      let w = c1(ju, jv), h = w.id, edge = w.f2 - w.f1;
      if (c2){ const b = c2(ju, jv); if (b.id < .3){ h = (b.id / .3) * .62; edge = Math.min(1, (b.f2 - b.f1) * 2.2); } }
      h = Math.min(.999, h * (1 - flow) + flow * .98 + (tint - .5) * .18);
      let col = fl && w.id > 1 - g.fleck[1] ? fl : pick(pal, Math.max(0, h));
      const k = (g.soft ? .97 : .86) + (g.soft ? .03 : .14) * sstep(0, .12, edge), m = (1 - g.tint + tint * 2 * g.tint) * k * (.97 + .06 * K.noise(u * 256, v * 256, 256, 256));
      o[0] = col[0] * m; o[1] = col[1] * m; o[2] = col[2] * m;
    };
  } else if (s.mb){
    const mb = s.mb, base = hex(mb.base), cloud = hex(mb.cloud[0]), L = mb.layers.map(l => ({ a: l[0], b: l[1], amp: l[2], sharp: l[3], col: hex(l[4]), str: l[5], cut: l[6], ph: K.r() * TAU }));
    shade = (u, v, o) => {
      const w1 = K.fbm(u, v, 2, 2, 6), w2 = K.fbm(u + .41, v + .17, 3, 3, 5), cl = sstep(.35, .8, K.fbm(u + .7, v + .2, 2, 2, 5)) * mb.cloud[1];
      let r = base[0] + (cloud[0] - base[0]) * cl, g = base[1] + (cloud[1] - base[1]) * cl, b = base[2] + (cloud[2] - base[2]) * cl;
      for (let i = 0; i < L.length; i++){ const l = L[i];
        const t = Math.sin(TAU * (l.a * u + l.b * v) + l.ph + l.amp * TAU * (w1 - .5) * 2 + (w2 - .5) * 3);
        let a = Math.pow(1 - Math.abs(t), l.sharp) * l.str;
        if (l.cut) a *= sstep(l.cut, l.cut + .22, K.fbm(u + i * .31, v + i * .13, 3, 3, 4));
        r += (l.col[0] - r) * a; g += (l.col[1] - g) * a; b += (l.col[2] - b) * a;
      }
      const m = .985 + .03 * K.noise(u * 256, v * 256, 256, 256); o[0] = r * m; o[1] = g * m; o[2] = b * m;
    };
  } else if (s.type === 'travertine'){
    const ramp = [hex('#efe6d2'), hex('#e1d2b4'), hex('#cdb78f'), hex('#b3936a')], pits = K.cells(70), pit = hex('#8e7655');
    shade = (u, v, o) => {
      const warp = K.fbm(u, v, 2, 2, 4), band = K.fbm(u, v + warp * .06, 2, 16, 5), fine = .5 + .5 * Math.sin(TAU * (v * 46 + warp * 5) + K.noise(u * 8, v * 64, 8, 64) * 6);
      let t = Math.min(2.999, Math.max(0, (sstep(.25, .78, band) * .85 + fine * .13) * 3)), i = Math.floor(t), f = t - i;
      const A = ramp[i], B = ramp[i + 1]; let r = A[0] + (B[0] - A[0]) * f, g = A[1] + (B[1] - A[1]) * f, b = A[2] + (B[2] - A[2]) * f;
      const p = pits(u, v * 2.5 % 1); if (p.id < .1){ const a = (1 - sstep(.08, .3, p.f1)) * .75; r += (pit[0] - r) * a; g += (pit[1] - g) * a; b += (pit[2] - b) * a; }
      const m = .97 + .06 * K.noise(u * 256, v * 256, 256, 256); o[0] = r * m; o[1] = g * m; o[2] = b * m;
    };
  } else { /* slate */
    const base = hex('#3a4140'), hi = hex('#566260'), lo = hex('#262b2b'), vn = hex('#aab5b0'), ph = K.r() * TAU;
    shade = (u, v, o) => {
      const big = K.fbm(u, v, 2, 2, 5), cleft = K.fbm(u, v, 2, 16, 5), w = K.fbm(u + .3, v + .6, 2, 2, 5);
      const t = (big - .5) * 1.3 + (cleft - .5) * .9, A = t > 0 ? hi : lo, a = Math.min(1, Math.abs(t) * 1.6);
      let r = base[0] + (A[0] - base[0]) * a, g = base[1] + (A[1] - base[1]) * a, b = base[2] + (A[2] - base[2]) * a;
      const vv = Math.pow(1 - Math.abs(Math.sin(TAU * (u - 2 * v) + ph + (w - .5) * 11)), 70) * .5 * sstep(.5, .7, K.fbm(u + .1, v + .9, 3, 3, 3));
      r += (vn[0] - r) * vv; g += (vn[1] - g) * vv; b += (vn[2] - b) * vv;
      const m = .93 + .14 * K.noise(u * 256, v * 256, 256, 256); o[0] = r * m; o[1] = g * m; o[2] = b * m;
    };
  }
  const o = [0, 0, 0];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4){ shade(x / S, y / S, o); D[i] = o[0]; D[i + 1] = o[1]; D[i + 2] = o[2]; D[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return c;
}
/* Textures are generated on demand; the first is made straight away, the rest during idle time. */
function ensure(s){ if (!s.tex){ s.canvas = makeTexture(s); s.tex = s.canvas.toDataURL('image/jpeg', .9); s.css = `url(${s.tex})`; } return s; }
function paint(s){ ensure(s); $$(`[data-tex="${s.id}"]`).forEach(el => { el.style.backgroundImage = s.css; }); document.dispatchEvent(new CustomEvent('tufg:texture', { detail: s.id })); }
ensure(STONES[0]);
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
  ensure(s); (heroTop ? faceA : faceB).style.backgroundImage = s.css;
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
    <div class="stone-img" data-tex="${s.id}" style="background-color:${s.avg}"><span class="open" aria-hidden="true">+</span></div>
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
  $('#sImg').style.backgroundImage = ensure(s).css; $('#sNo').textContent = no(s);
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
const CABS = [['White', '#efece6', '#d9dcd8'], ['Charcoal', '#2b2c2e', '#e6e3dc'], ['Sage', '#6f8272', '#ebe7de'], ['Oak', '#b68a56', '#ece6da'], ['Navy', '#24364f', '#e8e3d8'], ['Espresso', '#3b2a20', '#e9e2d4']];
let vizStone = STONES[0], vizTimer, vizCab = CABS[0];
const vizChanged = () => document.dispatchEvent(new CustomEvent('tufg:viz'));
window.TUFG = { ensure, viz: () => ({ stone: vizStone, cab: vizCab[1], wall: vizCab[2], splash: kitchen.dataset.splash }) };
$('#vizStones').innerHTML = STONES.map(s => `<button role="radio" aria-checked="${s === vizStone}" aria-label="${s.name}" title="${s.name}" data-id="${s.id}" data-tex="${s.id}" style="background-color:${s.avg}"></button>`).join('');
$('#vizCabs').innerHTML = CABS.map((c, i) => `<button role="radio" aria-checked="${i === 0}" aria-label="${c[0]} cabinets" title="${c[0]}" data-i="${i}" style="background:${c[1]}"></button>`).join('');
imgA.setAttribute('href', vizStone.tex); kitchen.dataset.splash = 'short';
function setVizStone(s){
  if (s === vizStone) return; vizStone = s;
  $$('#vizStones button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === s.id));
  $('#vizNo').textContent = no(s); $('#vizName').textContent = s.name;
  clearTimeout(vizTimer);
  gB.classList.remove('show'); imgB.setAttribute('href', ensure(s).tex);
  void gB.getBoundingClientRect(); gB.classList.add('show');
  glint.classList.remove('go'); void glint.getBoundingClientRect(); glint.classList.add('go');
  vizTimer = setTimeout(() => { imgA.setAttribute('href', s.tex); gB.classList.remove('show'); }, 850);
  vizChanged();
}
$('#vizStones').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setVizStone(byId(b.dataset.id)); });
$('#vizCabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const c = CABS[b.dataset.i];
  $$('#vizCabs button').forEach(x => x.setAttribute('aria-checked', x === b));
  kitchen.style.setProperty('--cab', c[1]); kitchen.style.setProperty('--wall', c[2]); vizCab = c; vizChanged();
});
function segPick(root, btn){ $$('button', root).forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-checked', b === btn); }); }
$('#vizSplash').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; segPick($('#vizSplash'), b); kitchen.dataset.splash = b.dataset.splash; vizChanged(); });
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
const MATS = { granite:['Granite', 55, 95], quartz:['Quartz', 65, 110], marble:['Marble', 80, 150], travertine:['Travertine', 55, 100], slate:['Slate', 70, 120] };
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
  const sc = 300 / 45, w = run * sc, d = depth / 12 * sc * 2.2, tex = ensure(STONES.find(s => s.type === est.mat) || STONES[0]).tex;
  $('#planSvg').innerHTML = `<defs><pattern id="pp" patternUnits="userSpaceOnUse" width="320" height="320"><image href="${tex}" width="320" height="320"/></pattern></defs>
    <rect x="10" y="14" width="${w.toFixed(1)}" height="${d.toFixed(1)}" fill="url(#pp)" stroke="#1c1a16" stroke-width="1.5"/>
    ${isl ? `<rect x="${(10 + Math.max(0, (w - il * sc) / 2)).toFixed(1)}" y="${(d + 44).toFixed(1)}" width="${(il * sc).toFixed(1)}" height="${(iw * sc * 2.2).toFixed(1)}" fill="url(#pp)" stroke="#1c1a16" stroke-width="1.5"/>` : ''}
    <text x="10" y="${(d + 30).toFixed(1)}" font-family="Gill Sans,Cabin,sans-serif" font-size="10" fill="#57544e">${run} FT</text>`;
}
calc();

/* ─── FAQ ─── */
$('#faqList').addEventListener('click', e => {
  const b = e.target.closest('.q > button'); if (!b) return;
  const open = b.getAttribute('aria-expanded') === 'true';
  $$('#faqList .q > button').forEach(x => x.setAttribute('aria-expanded', 'false'));
  b.setAttribute('aria-expanded', String(!open));
});

/* ─── Backend (optional): stores quote requests and serves reviews ─── */
const API = String(window.TUFG_API || '').replace(/\/$/, '');
let backend = false;
(async () => {
  try {
    if (!API && /\.github\.io$/.test(location.hostname)) return;
    const r = await fetch(API + '/api/health', { signal: AbortSignal.timeout(4000) });
    backend = r.ok && (r.headers.get('content-type') || '').includes('json') && (await r.json()).ok === true;
    if (!backend) return;
    const list = await (await fetch(API + '/api/reviews')).json();
    if (Array.isArray(list) && list.length) renderReviews(list);
  } catch { backend = false; }
})();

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
$$('input:not(.hp),select,textarea', form).forEach(el => { el.addEventListener('blur', () => { if (el.value || el.closest('.bad')) validate(el); }); el.addEventListener('input', () => { if (el.closest('.bad')) validate(el); }); });
let lastBody = '';
function showReceipt(d, ref, sent){
  lastBody = [
    `Quote request ${ref}`, '',
    `Name:      ${d.name}`, `Email:     ${d.email}`, d.phone && `Phone:     ${d.phone}`, `Location:  ${d.city}`,
    `Project:   ${d.project}`, `Timeline:  ${d.timeline}`,
    attachedEstimate && `\nEstimate:  ${attachedEstimate.text}`,
    d.message && `\nNotes:\n${d.message}`,
  ].filter(Boolean).join('\n');
  const first = d.name.split(/\s+/)[0];
  $('#rTitle').textContent = sent ? `Got it, ${first}.` : `Ready to send, ${first}.`;
  $('#rNote').textContent = sent
    ? 'Your request is in. Paul will contact you within 24 hours. Want to add drawings or plans? Email or text them with the buttons below.'
    : 'One more step: send this to Paul by email or text using the buttons below.';
  $('#rRef').textContent = ref; $('#rBody').textContent = lastBody;
  $('#rEmail').textContent = sent ? 'Email your plans' : 'Email it to Paul';
  $('#rText').textContent = sent ? 'Text your plans' : 'Text it';
  $('#rEmail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Countertop quote request ' + ref)}&body=${encodeURIComponent(lastBody)}`;
  $('#rText').href = `sms:+1${CONTACT.text.replace(/\D/g, '')}?&body=${encodeURIComponent(lastBody)}`;
  form.hidden = true; receipt.hidden = false; receipt.focus({ preventScroll: true });
  receipt.closest('.quote-card').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  const els = $$('input:not(.hp),select,textarea', form), bad = els.filter(el => !validate(el));
  if (bad.length){ bad[0].focus(); toast('A couple of fields need attention'); return; }
  const d = Object.fromEntries(new FormData(form)); Object.keys(d).forEach(k => d[k] = d[k].trim());
  const btn = $('#quoteSubmit');
  if (backend){
    btn.disabled = true;
    try {
      const r = await fetch(API + '/api/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, estimate: attachedEstimate?.text || '' }) });
      const out = await r.json();
      if (r.status === 422 && out.errors){
        Object.entries(out.errors).forEach(([k, msg]) => form.elements[k] && fieldError(form.elements[k], msg));
        toast('A couple of fields need attention'); return;
      }
      if (r.status === 429){ toast(out.error); return; }
      if (r.ok){ showReceipt(d, out.ref, true); return; }
    } catch { /* fall through to the send-it-yourself receipt */ }
    finally { btn.disabled = false; }
  }
  showReceipt(d, 'TUFG-' + Date.now().toString(36).slice(-6).toUpperCase(), false);
});
$('#rCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastBody); }
  catch { const t = document.createElement('textarea'); t.value = lastBody; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  toast('Request copied to clipboard');
});
$('#rPrint').addEventListener('click', () => print());
$('#rNew').addEventListener('click', () => { form.reset(); attachedEstimate = null; attached.hidden = true; receipt.hidden = true; form.hidden = false; form.elements.name.focus(); });

if (!API && location.hostname.endsWith('github.io')) $('#formFine').textContent = 'Next step lets you send your request to Paul by email or text.';
const cl = $('#contactLines');
cl.innerHTML = `
  <a href="tel:+1${CONTACT.phone.replace(/\D/g, '').slice(1)}"><span>Call toll free</span>${CONTACT.phone}</a>
  <a href="sms:+1${CONTACT.text.replace(/\D/g, '')}"><span>Text your plans</span>${CONTACT.text}</a>
  <a href="mailto:${CONTACT.email}"><span>Email</span>${CONTACT.email}</a>
  <p><span>License</span>${CONTACT.license}</p>`;
$('#areas').textContent = AREAS.join(' \u00b7 ');

/* ─── Gallery + lightbox ─── */
const ALL = [...PHOTOS.map(p => ({ src: p[0], cap: p[1], tag: p[2] })), ...COMMERCIAL.map(p => ({ src: p[0], cap: p[1], tag: 'Commercial' }))];
$('#gallery').innerHTML = PHOTOS.map((p, i) => `
  <button class="shot ${p[3]}" data-i="${i}" data-reveal style="--d:${(i % 3) * .08}s" aria-label="View photo: ${p[1]}">
    <img src="assets/${p[0]}" alt="${p[1]}" loading="lazy">
    <span class="cap"><i class="mono small">${p[2]}</i>${p[1]}</span>
  </button>`).join('');
$('#comm').innerHTML = COMMERCIAL.map((p, i) => `
  <button class="tile" data-i="${PHOTOS.length + i}" aria-label="View photo: ${p[1]}">
    <img src="assets/${p[0]}" alt="${p[1]}" loading="lazy" width="300" height="300"><span>${p[1]}</span>
  </button>`).join('');
const lb = $('#lightbox'); let lbI = 0;
function showPhoto(i){
  lbI = (i + ALL.length) % ALL.length; const p = ALL[lbI], img = $('#lbImg');
  img.classList.remove('in'); img.src = 'assets/' + p.src; img.alt = p.cap; void img.offsetWidth; img.classList.add('in');
  $('#lbCap').textContent = p.cap; $('#lbPos').textContent = `${p.tag} \u00b7 ${lbI + 1} / ${ALL.length}`;
}
[$('#gallery'), $('#comm')].forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; showPhoto(+b.dataset.i); lb.showModal(); }));
$('#lbClose').addEventListener('click', () => lb.close());
$('#lbPrev').addEventListener('click', () => showPhoto(lbI - 1));
$('#lbNext').addEventListener('click', () => showPhoto(lbI + 1));
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPhoto(lbI - 1); if (e.key === 'ArrowRight') showPhoto(lbI + 1); });

/* ─── Reviews ─── */
const track = $('#revTrack');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let revCards = [];
function renderReviews(list){
  track.innerHTML = list.map((r, i) => `
  <figure class="rev">
    <span class="rev-n mono small">No. ${String(i + 1).padStart(2, '0')}</span>
    <div class="gems" aria-label="${r.rating || 5} out of 5">${'\u25c6'.repeat(r.rating || 5)}</div>
    <blockquote>\u201c${esc(r.text)}\u201d</blockquote>
    <figcaption><strong>${esc(r.name)}</strong><span class="mono small">${r.date ? esc(r.date) + ' \u00b7 ' : ''}${/^https?:\/\//i.test(r.url || '') ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">via ${esc(r.source || 'source')}</a>` : esc(r.source ? 'via ' + r.source : '')}</span></figcaption>
  </figure>`).join('');
  revCards = $$('.rev', track); track.scrollLeft = 0;
  $('#revPos').textContent = `1 / ${revCards.length}`;
}
renderReviews(REVIEWS.map(r => ({ name: r[0], date: r[1], source: r[2], url: r[3], text: r[4], rating: 5 })));
const revIndex = () => { const c = track.scrollLeft + 4; let k = 0; revCards.forEach((el, i) => { if (el.offsetLeft - track.offsetLeft <= c) k = i; }); return k; };
function revGo(i){ const n = revCards.length, k = (i + n) % n; track.scrollTo({ left: revCards[k].offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' }); }
track.addEventListener('scroll', () => { $('#revPos').textContent = `${revIndex() + 1} / ${revCards.length}`; }, { passive: true });
$('#revPrev').addEventListener('click', () => revGo(revIndex() - 1));
$('#revNext').addEventListener('click', () => { const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8; revGo(atEnd ? 0 : revIndex() + 1); });

/* ─── Stat count-up ─── */
const statIo = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; statIo.unobserve(e.target);
  $$('[data-count]', e.target).forEach(el => {
    const end = +el.dataset.count, dec = +(el.dataset.dec || 0), from = el.hasAttribute('data-plain') ? end - 40 : 0, t0 = performance.now();
    if (reduced) return;
    (function step(t){ const p = Math.min(1, (t - t0) / 1400), v = from + (end - from) * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); })(t0);
  });
}), { threshold: .4 });
statIo.observe($('.stats'));

/* ─── Toast, reveal, active nav ─── */
let toastT; const toastEl = $('#toast');
function toast(msg){ toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600); }

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('[data-reveal]').forEach(el => io.observe(el));
const navIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => navIo.observe(s));

/* generate the remaining stone textures without blocking the page */
(function gen(i){ if (i >= STONES.length) return; (window.requestIdleCallback || (f => setTimeout(f, 30)))(() => { paint(STONES[i]); gen(i + 1); }, { timeout: 400 }); })(0);

$('#year').textContent = new Date().getFullYear();
strata();
})();
