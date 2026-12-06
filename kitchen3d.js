// Real-time 3D kitchen for the visualizer (three.js). Falls back to the flat sketch if WebGL is unavailable.
import * as THREE from 'three';
import { OrbitControls } from './assets/OrbitControls.js';
import { RoomEnvironment } from './assets/RoomEnvironment.js';

const host = document.getElementById('k3d'), T = window.TUFG;
if (host && T) { try { init(); } catch (e) { console.warn('3D kitchen unavailable, using sketch', e); host.hidden = true; } }

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene(); scene.background = new THREE.Color('#d9d4ca');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(36, 1.6, 0.1, 60); camera.position.set(2.9, 1.95, 4.75);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.2, 0.95, 1.15); controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.minDistance = 2.4; controls.maxDistance = 6.5; controls.minPolarAngle = 0.85; controls.maxPolarAngle = 1.5;
  controls.minAzimuthAngle = -0.75; controls.maxAzimuthAngle = 1.05; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.6;
  controls.update(); renderer.domElement.style.touchAction = 'pan-y'; // let phones scroll the page past the canvas

  /* ── lights ── */
  scene.add(new THREE.HemisphereLight('#fff7ea', '#8a7f72', 0.35));
  const sun = new THREE.DirectionalLight('#fff1dc', 1.7); sun.position.set(-3.5, 5.5, 4.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -3, near: 0.5, far: 16 }); scene.add(sun);

  /* ── materials ── */
  const M = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const cabMat = M('#3d3d3a', 0.52), wallMat = M('#eceae5', 0.95), steel = M('#c4c7cb', 0.36, 1), dark = M('#141414', 0.35, 0.2);
  const brass = M('#b79a5b', 0.3, 1), wood = M('#a9824f', 0.55), white = M('#f4f2ee', 0.8);
  const stoneMat = new THREE.MeshPhysicalMaterial({ roughness: 0.14, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 1.1 });
  const TILE = { granite: 0.55, quartz: 0.45, marble: 1.7, travertine: 1.1, slate: 1.5 }; // metres of stone covered by one texture tile

  const add = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; (o.parent || scene).add(m); return m; };
  function box(x0, x1, y0, y1, z0, z1, mat, o = {}) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    if (o.worldUV) { // continuous stone pattern across separate pieces
      const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const X = p.getX(i) + cx, Y = p.getY(i) + cy, Z = p.getZ(i) + cz;
        if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, X, Z); else if (Math.abs(n.getZ(i)) > 0.5) uv.setXY(i, X, Y + 0.37); else uv.setXY(i, Z, Y + 0.37);
      }
    }
    return add(g, mat, cx, cy, cz, o);
  }

  /* ── room ── */
  const floorTex = new THREE.CanvasTexture(woodCanvas()); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(12, 10.5); floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const floor = add(new THREE.PlaneGeometry(16, 14), M('#ffffff', 0.5, 0, { map: floorTex }), 0, 0, 3, { cast: false }); floor.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(16, 3.4), wallMat, 0, 1.7, 0, { cast: false });
  const lw = add(new THREE.PlaneGeometry(14, 3.4), wallMat, -3.4, 1.7, 3, { cast: false }); lw.rotation.y = Math.PI / 2;
  const rw = add(new THREE.PlaneGeometry(14, 3.4), wallMat, 3.6, 1.7, 3, { cast: false }); rw.rotation.y = -Math.PI / 2;
  box(-8, 8, 0, 0.09, 0, 0.015, white, { cast: false }); // baseboard

  /* window above the sink */
  const sky = document.createElement('canvas'); sky.width = 8; sky.height = 128; { const c = sky.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#bcd9ee'); g.addColorStop(0.6, '#eef4f3'); g.addColorStop(0.62, '#9db592'); g.addColorStop(1, '#6f8c68'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }
  const skyTex = new THREE.CanvasTexture(sky); skyTex.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(0.9, 0.78), new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false }), -0.5, 1.86, 0.012, { cast: false, receive: false });
  [[-0.5, 2.27, 0.98, 0.05], [-0.5, 1.45, 0.98, 0.05], [-0.5, 1.86, 0.98, 0.03]].forEach(([x, y, w, h]) => box(x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, 0.05, white));
  [-0.97, -0.5, -0.03].forEach((x, i) => box(x - (i === 1 ? 0.015 : 0.025), x + (i === 1 ? 0.015 : 0.025), 1.45, 2.27, 0, 0.05, white));
  box(-1.02, 0.02, 1.4, 1.43, 0, 0.11, white); // sill
  const winLight = new THREE.PointLight('#dcecff', 2.2, 5, 1.6); winLight.position.set(-0.5, 1.8, 0.5); scene.add(winLight);

  /* ── cabinets ── */
  function door(x0, x1, y0, y1, z, handle = 'v') {
    const g = 0.004, t = 0.02, r = 0.055;
    box(x0 + g, x1 - g, y0 + g, y1 - g, z, z + t, cabMat);
    if (y1 - y0 > 0.25) { // shaker frame
      box(x0 + g, x1 - g, y1 - g - r, y1 - g, z + t, z + t + 0.007, cabMat); box(x0 + g, x1 - g, y0 + g, y0 + g + r, z + t, z + t + 0.007, cabMat);
      box(x0 + g, x0 + g + r, y0 + g + r, y1 - g - r, z + t, z + t + 0.007, cabMat); box(x1 - g - r, x1 - g, y0 + g + r, y1 - g - r, z + t, z + t + 0.007, cabMat);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (handle === 'h') box(cx - 0.07, cx + 0.07, cy - 0.006, cy + 0.006, z + t + 0.02, z + t + 0.032, brass);
    else if (handle === 'l') box(x1 - 0.05, x1 - 0.038, y1 - 0.2, y1 - 0.07, z + t + 0.02, z + t + 0.032, brass);
    else if (handle === 'r') box(x0 + 0.038, x0 + 0.05, y1 - 0.2, y1 - 0.07, z + t + 0.02, z + t + 0.032, brass);
    else if (handle === 'ul') box(x1 - 0.05, x1 - 0.038, y0 + 0.07, y0 + 0.2, z + t + 0.02, z + t + 0.032, brass);
    else if (handle === 'ur') box(x0 + 0.038, x0 + 0.05, y0 + 0.07, y0 + 0.2, z + t + 0.02, z + t + 0.032, brass);
  }
  // back run: carcass, toe kick, drawer row + doors
  box(-2, 2, 0.1, 0.87, 0, 0.58, cabMat); box(-1.98, 1.98, 0, 0.1, 0, 0.52, dark);
  for (let i = 0; i < 8; i++) {
    const x0 = -2 + i * 0.5, x1 = x0 + 0.5, cook = i === 5 || i === 6;
    if (cook) { [0.1, 0.36, 0.62].forEach(y => door(x0, x1, y, y + 0.25 + (y > 0.6 ? 0 : 0.01), 0.58, 'h')); }
    else { door(x0, x1, 0.71, 0.87, 0.58, i === 2 || i === 3 ? '' : 'h'); door(x0, x1, 0.1, 0.71, 0.58, i % 2 ? 'r' : 'l'); }
  }
  // uppers (left of window, right of window, right of hood)
  [[-2, -1, 2], [0, 0.5, 1], [1.5, 2, 1]].forEach(([a, b, n]) => {
    box(a, b, 1.45, 2.3, 0, 0.33, cabMat);
    for (let i = 0; i < n; i++) { const w = (b - a) / n; door(a + i * w, a + (i + 1) * w, 1.45, 2.3, 0.33, i % 2 ? 'ur' : 'ul'); }
    const ul = new THREE.PointLight('#ffe2b8', 0.5, 1.6, 2); ul.position.set((a + b) / 2, 1.4, 0.2); scene.add(ul);
  });
  // hood
  box(0.55, 1.45, 1.52, 1.62, 0, 0.48, steel); box(0.85, 1.15, 1.62, 3.4, 0, 0.3, steel);
  // fridge
  box(2.05, 2.95, 0.02, 1.85, 0, 0.68, steel); box(2.49, 2.51, 0.05, 1.83, 0.68, 0.685, dark);
  box(2.42, 2.44, 0.7, 1.5, 0.69, 0.72, steel); box(2.56, 2.58, 0.7, 1.5, 0.69, 0.72, steel); box(2.05, 2.95, 1.87, 2.3, 0, 0.6, cabMat);

  /* ── countertop (stone) ── */
  const S = { worldUV: true };
  box(-2.02, -0.86, 0.87, 0.9, 0, 0.615, stoneMat, S); box(-0.14, 2.02, 0.87, 0.9, 0, 0.615, stoneMat, S);
  box(-0.86, -0.14, 0.87, 0.9, 0, 0.11, stoneMat, S); box(-0.86, -0.14, 0.87, 0.9, 0.5, 0.615, stoneMat, S);
  const splashShort = box(-2.02, 2.02, 0.9, 1.0, 0, 0.02, stoneMat, S);
  const splashFull = new THREE.Group(); scene.add(splashFull);
  [[-2.02, -1.0, 1.45], [-1.0, 0, 1.4], [0, 2.02, 1.45]].forEach(([a, b, top]) => box(a, b, 0.9, top, 0, 0.02, stoneMat, { ...S, parent: splashFull }));
  // sink + faucet
  const basin = add(new THREE.BoxGeometry(0.72, 0.2, 0.39), M('#b9bcc0', 0.32, 1, { side: THREE.BackSide }), -0.5, 0.795, 0.305, { cast: false });
  basin.geometry.deleteAttribute('uv');
  const curve = new THREE.CatmullRomCurve3([[-0.5, 0.9, 0.06], [-0.5, 1.2, 0.06], [-0.5, 1.3, 0.1], [-0.5, 1.31, 0.2], [-0.5, 1.25, 0.27], [-0.5, 1.19, 0.28]].map(p => new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(curve, 40, 0.014, 12), steel, 0, 0, 0); add(new THREE.CylinderGeometry(0.024, 0.028, 0.05, 20), steel, -0.5, 0.925, 0.06);
  const lever = add(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 10), steel, -0.44, 0.96, 0.06); lever.rotation.z = -1.1;
  // cooktop
  box(0.64, 1.36, 0.9, 0.907, 0.1, 0.53, M('#0c0c0d', 0.08, 0.3));
  [[0.82, 0.21], [1.18, 0.21], [0.82, 0.42], [1.18, 0.42]].forEach(([x, z], i) => { const r = add(new THREE.RingGeometry(i % 3 ? 0.07 : 0.09, i % 3 ? 0.076 : 0.096, 40), M('#5b5b5e', 0.4), x, 0.9075, z, { cast: false }); r.rotation.x = -Math.PI / 2; });

  /* ── island ── */
  box(-0.95, 1.25, 0.1, 0.87, 1.45, 2.2, cabMat); box(-0.93, 1.23, 0, 0.1, 1.5, 2.15, dark);
  for (let i = 0; i < 4; i++) { const x0 = -0.95 + i * 0.55; door(x0, x0 + 0.55, 0.1, 0.87, 2.2, ''); }
  box(-1.0, 1.3, 0.87, 0.92, 1.38, 2.52, stoneMat, S);
  // stools
  [-0.35, 0.65].forEach(x => {
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 32), wood, x, 0.68, 2.72);
    [[0.11, 0.11], [-0.11, 0.11], [0.11, -0.11], [-0.11, -0.11]].forEach(([dx, dz]) => { const l = add(new THREE.CylinderGeometry(0.011, 0.011, 0.68, 8), dark, x + dx * 1.25, 0.33, 2.72 + dz * 1.25); l.rotation.z = -dx * 0.5; l.rotation.x = dz * 0.5; });
    const ring = add(new THREE.TorusGeometry(0.17, 0.008, 8, 32), dark, x, 0.24, 2.72); ring.rotation.x = Math.PI / 2;
  });
  // pendants
  [-0.4, 0.7].forEach(x => {
    add(new THREE.CylinderGeometry(0.003, 0.003, 1.3, 6), dark, x, 2.75, 1.95, { cast: false });
    add(new THREE.CylinderGeometry(0.03, 0.15, 0.16, 32, 1, true), M('#1d1d1d', 0.4, 0.6, { side: THREE.DoubleSide }), x, 2.02, 1.95, { cast: false });
    add(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3d6' }), x, 1.99, 1.95, { cast: false, receive: false });
    const pl = new THREE.PointLight('#ffdfae', 1.7, 4, 1.8); pl.position.set(x, 1.9, 1.95); scene.add(pl);
  });
  // props
  box(0.55, 0.95, 0.92, 0.94, 1.6, 1.86, wood).rotation.y = 0.2;
  const bowl = add(new THREE.LatheGeometry([[0.02, 0], [0.09, 0.005], [0.15, 0.05], [0.17, 0.09]].map(p => new THREE.Vector2(...p)), 40), M('#f1efe9', 0.3, 0, { side: THREE.DoubleSide }), -0.25, 0.92, 1.95);
  [[0, 0.06, 0, '#e9c13c'], [0.07, 0.07, 0.03, '#e3b52e'], [-0.06, 0.07, 0.04, '#edc947'], [0.01, 0.11, -0.05, '#7fa23d'], [0.02, 0.13, 0.03, '#e6bb35']].forEach(([dx, dy, dz, c]) => add(new THREE.SphereGeometry(0.045, 20, 14), M(c, 0.55), bowl.position.x + dx, 0.92 + dy, bowl.position.z + dz));
  add(new THREE.CylinderGeometry(0.045, 0.06, 0.2, 24), M('#f3f1ec', 0.25), -1.55, 1.0, 0.3);
  [[0, 0.32, 0], [0.05, 0.27, 0.02], [-0.05, 0.26, -0.02], [0.02, 0.24, -0.05]].forEach(([dx, dy, dz]) => add(new THREE.SphereGeometry(0.07, 12, 10), M('#4f7a48', 0.8), -1.55 + dx, 0.9 + dy, 0.3 + dz));

  /* ── state ── */
  const texCache = new Map();
  function texFor(stone) {
    T.ensure(stone);
    if (!texCache.has(stone.id)) { const t = new THREE.CanvasTexture(stone.canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.repeat.setScalar(1 / TILE[stone.type]); texCache.set(stone.id, t); }
    return texCache.get(stone.id);
  }
  let pending = null, dip = 0;
  function applyStone(stone) {
    const honed = stone.type === 'slate' || stone.type === 'travertine';
    stoneMat.map = texFor(stone); stoneMat.roughness = honed ? 0.5 : stone.id === 'black' ? 0.08 : 0.14; stoneMat.clearcoat = honed ? 0.05 : 0.6; stoneMat.needsUpdate = true;
  }
  function apply(v, instant) {
    cabMat.color.set(v.cab); wallMat.color.set(v.wall); scene.background.set(v.wall).multiplyScalar(0.9);
    splashShort.visible = v.splash === 'short'; splashFull.visible = v.splash === 'full';
    if (instant) applyStone(v.stone); else if (stoneMat.map !== texFor(v.stone)) { pending = v.stone; dip = 1; }
  }
  apply(T.viz(), true);
  document.addEventListener('tufg:viz', () => apply(T.viz(), false));

  /* ── sizing + render loop (only while on screen) ── */
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1.2 ? 48 : 36; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host);
  let visible = false, raf = 0, last = performance.now(), intro = 1;
  const base = controls.getDistance();
  function frame(now) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (dip > 0) { // quick exposure dip while the slab is swapped
      dip -= dt * 3.2; if (pending && dip < 0.5) { applyStone(pending); pending = null; }
      renderer.toneMappingExposure = 0.92 * (1 - 0.45 * Math.sin(Math.max(0, dip) * Math.PI));
    }
    if (intro > 0) { intro = Math.max(0, intro - dt * 0.6); const e = intro * intro; controls.minDistance = 0.1; controls.maxDistance = 20;
      const dir = camera.position.clone().sub(controls.target).normalize(); camera.position.copy(controls.target).addScaledVector(dir, base * (1 + 0.28 * e));
      if (!intro) { controls.minDistance = 2.4; controls.maxDistance = 6.5; } }
    controls.update(); renderer.render(scene, camera);
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: 0.05 }).observe(host);

  host.hidden = false; document.getElementById('kitchen').style.display = 'none'; document.querySelector('.viz-stage').classList.add('is3d');
  resize(); renderer.render(scene, camera);
  renderer.domElement.addEventListener('pointerdown', () => host.classList.add('used'), { once: true });
  window.TUFG.three = { renderer, scene, camera };
}

function woodCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rows = 8, h = 512 / rows;
  for (let j = 0; j < rows; j++) {
    let px = -r() * 200;
    while (px < 512) {
      const w = 170 + r() * 160, l = 36 + r() * 12, hue = 27 + r() * 7;
      x.fillStyle = `hsl(${hue} 24% ${l}%)`; x.fillRect(px, j * h, w, h);
      for (let k = 0; k < 26; k++) { x.strokeStyle = `hsla(${hue} 30% ${l - 8 - r() * 10}% / ${0.12 + r() * 0.18})`; x.lineWidth = 0.6 + r(); const y = j * h + r() * h; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + w * 0.3, y + (r() - 0.5) * 5, px + w * 0.7, y + (r() - 0.5) * 5, px + w, y + (r() - 0.5) * 3); x.stroke(); }
      x.fillStyle = 'rgba(40,26,14,.55)'; x.fillRect(px + w - 1.5, j * h, 1.5, h); px += w;
    }
    x.fillStyle = 'rgba(40,26,14,.5)'; x.fillRect(0, j * h, 512, 1.5);
  }
  return c;
}
