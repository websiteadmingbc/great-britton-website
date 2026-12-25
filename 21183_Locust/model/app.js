/* app.js: camera, views, timeline, panel */
{
const $ = id => document.getElementById(id), stage = $('stage'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const st = { a: 'over', mode: 'orbit', p: 0, play: false, cmp: false, split: .5, tour: -1 };
let dirty = 3; const touch = (n = 2) => { dirty = Math.max(dirty, n); };

/* ---------- panel ---------- */
const ul = (c, h, a) => a && a.length ? `<h3>${h}</h3><ul class="${c}">${a.map(t => `<li>${Array.isArray(t) ? `<b>${t[0]}.</b> ${t[1]}` : t}</li>`).join('')}</ul>` : '';
const swatches = () => `<h3>Try finishes</h3><div class="sw">${Object.entries(FIN).map(([k, f]) => `<div><b style="font-weight:500">${f.label}</b><span>${f.opts.map((o, i) => `<button data-fin="${k}" data-i="${i}" aria-pressed="${pick[k] === i}" aria-label="${f.label}: ${o.n}" title="${o.n}"><i style="background:${o.c}"></i></button>`).join('')}</span><small>${f.opts[pick[k]].n}</small></div>`).join('')}</div><p class="size" style="margin-top:12px">${FINISH_NOTE}</p>`;
function panel(keep) {
  const s = SCOPE[st.a], el = $('panel'), y = el.scrollTop;
  el.innerHTML = `<h2>${s.h}</h2><p class="lead">${s.lead}</p><p class="size">${s.size}</p>` +
    (st.a === 'over' ? `<button class="big" id="tour">Play the whole project</button><div class="go">${ORDER.slice(1).map(k => `<button data-go="${k}"><b>${SCOPE[k].h}</b><span>${SCOPE[k].pin}</span></button>`).join('')}</div>` : '') +
    ul('out', 'Comes out', s.out) + ul('in', 'Goes in', s.in) + ul('stay', 'Stays put', s.stay) +
    (s.expect ? `<h3>What to expect</h3><p style="font-size:15.5px">${s.expect}</p>` : '') +
    (st.a === 'patio' ? `<h3>Cover height</h3><div class="opt"><button data-opt="tall" aria-pressed="${patioOpt === 'tall'}"><b>Full height</b>Fits the machines you have. Covers most of the kitchen window.</button><button data-opt="low" aria-pressed="${patioOpt === 'low'}"><b>Low, under the window</b>Keeps the window clear. Needs front-loading machines.</button></div>` : '') +
    ul('ask', 'Still to confirm', s.ask) +
    (s.pics ? `<h3>Today, in photos</h3><div class="pics">${s.pics.map((p, i) => `<button data-pic="${i}" aria-label="${p[1]}"><img src="photos/${p[0]}.jpg" alt="${p[1]}" loading="lazy"></button>`).join('')}</div>` : '') +
    (st.a !== 'patio' ? swatches() : '') +
    `<p class="note">Great Britton Construction. Modeled from the December 20, 2026 floor plan and site photos. Finishes, trim and fixture shapes are illustrations, not selections.</p>`;
  el.scrollTop = keep ? y : 0;
}
$('tabs').innerHTML = ORDER.map(k => `<button data-go="${k}">${SCOPE[k].tab}</button>`).join('');
$('ticks').innerHTML = STAGES.map((s, i) => `<button data-s="${i}" style="--w:${Math.max(.1, (STAGES[i + 1] ? STAGES[i + 1][1] : 1.1) - s[1])}">${s[0]}</button>`).join('');
const stageAt = p => { let i = 0; STAGES.forEach((s, k) => { if (p >= s[1] - 1e-6) i = k; }); return i; };
const PLAY = '<svg viewBox="0 0 20 20"><path d="M5 2l13 8-13 8z"/></svg>', PAUSE = '<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>';
let lastCap = '';
function chrome() {
  const i = stageAt(st.p), names = SCOPE[st.a].stages || STAGES.map(x => x[0]), k = st.a + i + st.cmp + st.play + st.mode;
  if (document.activeElement !== $('t') || st.play) $('t').value = st.p * 1000;
  if (k === lastCap) return; lastCap = k;
  $('cap').innerHTML = st.cmp ? `<b>Before / after</b><span>Drag the divider</span>` : `<b>${names[i]}</b><span>${SCOPE[st.a].cap[i]}</span>`;
  $('play').innerHTML = st.play ? PAUSE : PLAY; $('play').setAttribute('aria-label', st.play ? 'Pause' : 'Play the build');
  $('ticks').querySelectorAll('button').forEach((b, j) => { b.textContent = names[j]; b.setAttribute('aria-current', j === i); });
  $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.go === st.a));
  document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === st.mode));
  $('cmp').setAttribute('aria-pressed', st.cmp); $('row').hidden = st.cmp;
  ['split', 'bl', 'br'].forEach(e => $(e).hidden = !st.cmp); $('pad').hidden = st.mode !== 'walk';
}

/* ---------- renderer and light ---------- */
let ren; try { ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('wait').innerHTML = '<p>This browser can’t show 3D. The scope and photos are still here.</p>'; panel(); throw e; }
ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.outputEncoding = THREE.sRGBEncoding; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = .92; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
const cv = ren.domElement; cv.tabIndex = 0; cv.setAttribute('aria-label', '3D view. Drag to look around.'); stage.prepend(cv);
const pm = new THREE.PMREMGenerator(ren); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
Object.values(M).forEach(m => { if (m.isMeshStandardMaterial && m.envMapIntensity === 1) m.envMapIntensity = m.metalness > .4 ? 1 : .26; });
const hemi = new THREE.HemisphereLight('#ffffff', '#b9a88f', .36), sun = new THREE.DirectionalLight('#fff1dc', 1.15), lamp = new THREE.PointLight('#fff4e4', .55, 0, 1);
sun.castShadow = lamp.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.004; lamp.shadow.normalBias = .03; lamp.shadow.radius = 5; lamp.shadow.camera.near = .2;
scene.add(hemi, sun, sun.target, lamp);
const cam = new THREE.PerspectiveCamera(38, 1, .08, 400), orb = new THREE.OrbitControls(cam, cv); orb.enableDamping = !still; orb.dampingFactor = .09; orb.maxPolarAngle = 1.45; orb.addEventListener('change', () => touch());
const clip = new THREE.Plane(V3(0, -1, 0), 4.41);

/* ---------- solids for walking ---------- */
solids.forEach(s => { s.o.updateWorldMatrix(true, true); s.box = new THREE.Box3().setFromObject(s.o); });
function hit(x, z) {
  const q = .42, t = (a, b, c, d) => x > a - q && x < c + q && z > b - q && z < d + q;
  return walls.some(w => w.lo < 4 && w.hi > 1 && (!w.when || (w.when === 'before') === (st.p < .24)) && t(...w.box)) || solids.some(s => s.live !== false && t(s.box.min.x + .15, s.box.min.z + .15, s.box.max.x - .15, s.box.max.z - .15));
}

/* ---------- camera moves ---------- */
const VIEW = { hall: [[3.3, 2.2, 3.4], [2.2, 15, 12.5]], master: [[3.5, 2.2, 3.7], [1.5, 15.5, 12]], laundry: [[3.05, 2.2, 3.7], [-1, 15.5, 12.5]], patio: [[2.6, 2.7, 1.2], [-6.5, 7, 13.5]] };
const WALK = { hall: [[1.55, 5.35, 7.1], [3.0, 3.3, 0]], master: [[3.3, 5.35, 8.3], [3.6, 2.9, 0]], laundry: [[2.55, 5.35, 8.3], [3.05, 3.5, 0]], patio: [[4.6, 5.35, 9.6], [2.4, 3.1, 0]] };
const world = (id, a) => R[id].g.localToWorld(V3(...a)); let fly = null, yaw = 0, pitch = 0;
const lookQ = (pos, at) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, at, V3(0, 1, 0)));
function go(pos, at, fov, jump) {
  const q = lookQ(pos, at), e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); yaw = e.y; pitch = e.x; orb.enabled = false;
  fly = { p0: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov, p1: pos, q1: q, f1: fov, at, t: 0, d: still || jump ? .001 : 1.3 }; touch();
}
function frame(jump) {
  const asp = cv.clientWidth / Math.max(1, cv.clientHeight), k = Math.max(1, 1.15 / asp);
  if (st.mode === 'walk') { const [p, a] = WALK[st.a]; return go(world(st.a, p), world(st.a, a), asp < 1 ? 82 : 68, jump); }
  if (st.a === 'over') { const c = V3(-.6, 0, 3.6); return go(c.clone().add(V3(10, 84, 48).multiplyScalar(Math.max(.96, 1.2 / asp))), c, 38, jump); }
  const [c, o] = VIEW[st.a], C = world(st.a, c), P = world(st.a, c.map((v, i) => v + o[i] * k * 1.1)); go(P, C, 38, jump);
}
function open(id, opt = {}) {
  const same = id === st.a; st.a = id; if (id === 'over') { st.mode = 'orbit'; } if (opt.mode) st.mode = opt.mode;
  if (!opt.tour) stop(); if (!same) { panel(); const t = $('tabs').querySelector(`[data-go="${id}"]`), n = $('tabs'); n.scrollLeft = t.offsetLeft - n.offsetLeft - 40; } setLights(); frame(opt.jump); chrome();
  if (!opt.boot) { try { history.replaceState(null, '', id === 'over' ? '#home' : '#' + id); } catch (e) {} } touch(4);
}
function setLights() {
  const id = st.a === 'over' ? 'hall' : st.a, r = R[id], c = st.a === 'over' ? V3(-1, 0, 2) : world(id, [r.W / 2, 0, r.D / 2]), s = st.a === 'over' ? 36 : 11, walk = st.mode === 'walk';
  sun.target.position.copy(c); sun.position.copy(c).add(V3(16, 34, 20).multiplyScalar(st.a === 'over' ? 1.6 : 1)); const k = sun.shadow.camera; k.left = k.bottom = -s; k.right = k.top = s; k.near = 1; k.far = 140; k.updateProjectionMatrix();
  lamp.position.copy(world(id, [Math.min(r.W / 2, 2.6), 7.3, r.D * .45])); lamp.intensity = st.a === 'patio' || st.a === 'over' ? 0 : walk ? .62 : .18; lamp.castShadow = lamp.intensity > 0; hemi.intensity = walk && st.a !== 'patio' ? .34 : .36;
}

/* ---------- play and tour ---------- */
function stop() { st.play = false; st.tour = -1; hold = 0; }
let hold = 0; const TOUR = ['hall', 'master', 'laundry', 'patio'];
function play() { if (st.play) return stop(), chrome(); st.cmp = false; if (st.p > .985) st.p = 0; st.play = true; chrome(); touch(); }
function tour() { stop(); st.cmp = false; st.mode = 'orbit'; st.tour = 0; st.p = 0; st.play = true; open(TOUR[0], { tour: 1 }); hold = 2.2; chrome(); }
function step(dt) {
  if (!st.play) return; touch(); if (hold > 0) { hold -= dt; if (hold <= 0 && st.p >= 1) next(); return; }
  st.p = Math.min(1, st.p + dt / (st.tour >= 0 ? 12 : 17)); if (st.p >= 1) { if (st.tour >= 0) hold = 2.2; else st.play = false; }
}
function next() { st.tour++; if (st.tour < TOUR.length) { st.p = 0; open(TOUR[st.tour], { tour: 1 }); hold = 2; } else { stop(); open('over'); st.p = 1; } }

/* ---------- labels ---------- */
const lab = $('labels'); let labKey = '';
function labels() {
  const key = [st.a, st.mode, patioOpt, st.a === 'over' ? '' : st.cmp ? 'c' : st.p < .04 ? 'b' : st.p > .965 ? 'a' : ''].join();
  if (key !== labKey) {
    labKey = key; const L = st.a === 'over' ? TOUR.map(k => ({ k, v: world(k, [R[k].W / 2, 4.6, R[k].D / 2]), h: SCOPE[k].tab })) : st.mode === 'walk' ? [] : SCOPE[st.a].labels.filter(l => (key.split(',')[3] === l[0]) && (!l[3] || l[3] === patioOpt)).map(l => ({ v: world(st.a, l[1]), h: l[2] }));
    lab.innerHTML = L.map(l => l.k ? `<button data-go="${l.k}">${l.h}</button>` : `<span>${l.h}</span>`).join(''); lab.L = L;
  }
  const W = cv.clientWidth, H = cv.clientHeight, used = [];
  (lab.L || []).forEach((l, i) => { const e = lab.children[i], q = l.v.clone().project(cam), w = e.offsetWidth, h = e.offsetHeight; let x = clamp((q.x + 1) / 2 * W - w / 2, 6, W - w - 6), y = Math.min((1 - q.y) / 2 * H - h / 2, H - $('dock').offsetHeight - 24 - h); for (let n = 0; n < 6; n++) { const o = used.find(u => x < u[0] + u[2] + 4 && x + w + 4 > u[0] && y < u[1] + u[3] + 4 && y + h + 4 > u[1]); if (!o) break; y = o[1] + o[3] + 5; if (y > H - $('dock').offsetHeight - 24 - h) y = o[1] - h - 5; } used.push([x, y, w, h]); e.style.transform = `translate(${x}px,${y}px)`; e.style.visibility = q.z < 1 && !fly ? 'visible' : 'hidden'; });
}

/* ---------- drawing ---------- */
const NORM = { left: V3(-1, 0, 0), right: V3(1, 0, 0), back: V3(0, 0, -1), front: V3(0, 0, 1) }, view = { mode: 'over', active: null, cut: {} };
function setView() {
  view.mode = st.a === 'over' ? 'over' : st.mode; view.active = st.a; view.cut = {}; if (view.mode !== 'orbit') return;
  const r = R[st.a], d = r.g.worldToLocal((fly ? fly.p1 : cam.position).clone()).sub(V3(r.W / 2, 0, r.D / 2)); d.y = 0; d.normalize(); if (st.a !== 'patio') for (const k in NORM) view.cut[k] = d.dot(NORM[k]) > .38;
}
let lastKey = '';
function shot(p) {
  pose(p, view); const m = poseWalls(p, view, still || window.__test ? 1 : .16); if (m) touch();
  const on = st.a !== 'over' && st.a !== 'patio' && st.mode === 'walk'; lamp.color.set(p < .5 ? '#ffe9c6' : '#fff6ea');
  mirrors.forEach(([a, b]) => { b.visible = on; a.visible = !on; });
  const key = [p, st.a, st.mode, m, patioOpt, JSON.stringify(view.cut), stage.offsetWidth].join(); if (key !== lastKey || m) ren.shadowMap.needsUpdate = true; lastKey = key; ren.render(scene, cam);
}
function draw() {
  setView(); const W = cv.clientWidth, H = cv.clientHeight, walk = st.mode === 'walk'; ceilings.forEach(c => c.visible = walk); marks.forEach(m => m.visible = view.mode === 'over');
  ren.clippingPlanes = view.mode === 'over' && walls[0].H < 5 ? [clip] : [];
  if (st.cmp) { const x = Math.round(W * st.split); ren.setScissorTest(true); ren.setScissor(0, 0, x, H); shot(0); ren.setScissor(x, 0, W - x, H); shot(1); ren.setScissorTest(false); $('split').style.left = x + 'px'; $('bl').style.right = W - x + 14 + 'px'; $('br').style.left = x + 14 + 'px'; pose(st.p, view); }
  else shot(st.p);
  labels(); chrome();
}
function theme() { const d = getComputedStyle(document.documentElement).colorScheme, dark = d === 'dark' || (d !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches); scene.background = new THREE.Color(dark ? '#2a3034' : '#cfdadd'); M.ground.color.set(dark ? '#4b5053' : '#b9b9b0'); scene.fog = new THREE.Fog(scene.background, 70, 170); touch(); }
theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
function size() { const b = stage.getBoundingClientRect(); if (!b.width || !b.height) return; ren.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; const up = $('dock').offsetHeight + 14; cam.setViewOffset(b.width, b.height, 0, up / 2 - 14, b.width, b.height); cam.updateProjectionMatrix(); touch(); }
let shaped = 0; const sizeObs = new ResizeObserver(() => { size(); const a = cam.aspect; if (Math.abs(a - shaped) > .2) { shaped = a; if (st.mode === 'orbit') frame(true); } }); 

const keys = {}; let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; tick(dt);
}
function tick(dt) {
  step(dt);
  if (fly) { fly.t = Math.min(1, fly.t + dt / fly.d); const e = eio(fly.t); cam.position.lerpVectors(fly.p0, fly.p1, e); cam.quaternion.slerpQuaternions(fly.q0, fly.q1, e); cam.fov = fly.f0 + (fly.f1 - fly.f0) * e; cam.updateProjectionMatrix(); touch(); if (fly.t >= 1) { const at = fly.at; fly = null; if (st.mode === 'orbit') { orb.target.copy(at); orb.minDistance = 6; orb.maxDistance = st.a === 'over' ? 130 : 55; orb.enabled = true; orb.update(); } } }
  else if (st.mode === 'walk') {
    const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0), s = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0), r = (keys.l ? 1 : 0) - (keys.r ? 1 : 0);
    if (f || s || r) { yaw += r * dt * 1.7; const v = 4.2 * dt, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v; walkBy(dx, dz); touch(); }
    if (path) { const d = path.clone().sub(cam.position); d.y = 0; const l = d.length(), m = Math.min(l, 5 * dt); if (l < .05 || !walkBy(d.x / l * m, d.z / l * m)) path = null; touch(); }
    cam.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
  } else orb.update();
  if (dirty > 0) { dirty--; draw(); }
}
function walkBy(dx, dz) { const c = cam.position, was = hit(c.x, c.z); let ok = false; if (was || !hit(c.x + dx, c.z)) { c.x += dx; ok = Math.abs(dx) > 1e-5; } if (was || !hit(c.x, c.z + dz)) { c.z += dz; ok = ok || Math.abs(dz) > 1e-5; } return ok; }

/* ---------- input ---------- */
let path = null, drag = null; const ray = new THREE.Raycaster();
cv.addEventListener('pointerdown', e => { if (st.tour >= 0) { stop(); chrome(); } if (st.mode !== 'walk') return; drag = { x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag || st.mode !== 'walk' || fly) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); const k = cam.fov / cv.clientHeight * Math.PI / 180 * 1.15; yaw += dx * k; pitch = clamp(pitch + dy * k, -1.3, 1.3); touch(); });
cv.addEventListener('pointerup', e => { if (drag && drag.m < 7 && st.mode === 'walk' && !fly) { const b = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const q = ray.ray.intersectPlane(new THREE.Plane(V3(0, 1, 0), 0), V3(0, 0, 0)); if (q && q.distanceTo(cam.position) < 30) { path = q; touch(); } } drag = null; });
cv.addEventListener('pointercancel', () => drag = null);
cv.addEventListener('wheel', e => { if (st.mode === 'walk') { e.preventDefault(); cam.fov = clamp(cam.fov + e.deltaY * .03, 35, 90); cam.updateProjectionMatrix(); touch(); } }, { passive: false });
const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'sl', KeyD: 'sr', ArrowLeft: 'l', ArrowRight: 'r' };
addEventListener('keydown', e => { if (e.target.closest('input,button,dialog') && e.code.startsWith('Arrow')) return; if (st.mode === 'walk' && KEY[e.code] && !e.metaKey && !e.ctrlKey) { keys[KEY[e.code]] = 1; path = null; e.preventDefault(); } if (e.code === 'Space' && !e.target.closest('button,input,dialog')) { e.preventDefault(); play(); } });
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
$('pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = 1; path = null; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, () => keys[k] = 0)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') keys[k] = 1; }); b.addEventListener('keyup', () => keys[k] = 0); });
$('t').addEventListener('input', e => { stop(); st.p = e.target.value / 1000; touch(); });
$('play').onclick = play;
$('ticks').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; stop(); const i = +b.dataset.s; st.p = [0, .16, .425, .52, .68, .9, 1][i]; touch(); };
$('cmp').onclick = () => { stop(); st.cmp = !st.cmp; if (!st.cmp) st.p = 1; chrome(); touch(4); };
const sp = $('split'); sp.addEventListener('pointerdown', e => { sp.setPointerCapture(e.pointerId); sp.d = 1; }); sp.addEventListener('pointermove', e => { if (sp.d) { const b = stage.getBoundingClientRect(); st.split = clamp((e.clientX - b.left) / b.width, .04, .96); touch(); } }); ['pointerup', 'pointercancel'].forEach(n => sp.addEventListener(n, () => sp.d = 0));
sp.addEventListener('keydown', e => { const d = { ArrowLeft: -.04, ArrowRight: .04 }[e.key]; if (d) { st.split = clamp(st.split + d, .04, .96); e.preventDefault(); touch(); } });
let shown = null;
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (b = q('[data-go]')) open(b.dataset.go);
  else if (b = q('[data-m]')) { stop(); st.mode = b.dataset.m; path = null; if (st.a === 'over' && st.mode === 'walk') { if (st.p < .97 && st.p > .03) st.p = 1; open('hall', { mode: 'walk' }); } else { setLights(); frame(); chrome(); touch(4); } }
  else if (q('#tour')) tour();
  else if (b = q('[data-fin]')) { pick[b.dataset.fin] = +b.dataset.i; finish(b.dataset.fin); try { localStorage.setItem('locust-fin', JSON.stringify(pick)); } catch (x) {} const id = [b.dataset.fin, b.dataset.i]; stop(); if (st.p < .9 && !st.cmp) st.p = 1; panel(true); $('panel').querySelector(`[data-fin="${id[0]}"][data-i="${id[1]}"]`).focus({ preventScroll: true }); touch(3); }
  else if (b = q('[data-opt]')) { patioOpt = b.dataset.opt; stop(); if (!st.cmp) st.p = 1; panel(true); $('panel').querySelector(`[data-opt="${patioOpt}"]`).focus({ preventScroll: true }); touch(3); }
  else if (b = q('[data-pic]')) { shown = SCOPE[st.a].pics[+b.dataset.pic]; $('pic').src = `photos/${shown[0]}.jpg`; $('pic').alt = shown[1]; $('pcap').textContent = shown[1]; $('stand').hidden = !shown[2]; $('box').showModal(); }
  else if (q('#shut') || e.target === $('box')) $('box').close();
  else if (q('#stand')) { $('box').close(); stop(); st.mode = 'walk'; st.cmp = false; st.p = 0; setLights(); go(world(st.a, shown[2]), world(st.a, shown[3]), cam.aspect < 1 ? 84 : 74); chrome(); touch(4); }
});
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (SCOPE[h] && h !== st.a) open(h); else if (!h || h === 'home') st.a !== 'over' && open('over'); });

/* ---------- start ---------- */
try { const s = JSON.parse(localStorage.getItem('locust-fin')); if (s) for (const k in pick) if (FIN[k].opts[s[k]]) { pick[k] = s[k]; finish(k); } } catch (e) {}
function start(d) {
  const h = location.hash.slice(1); if (d && d.a) { st.p = d.p; } size(); panel(); open(d && SCOPE[d.a] ? d.a : SCOPE[h] ? h : 'over', { boot: 1, jump: 1 }); shaped = cam.aspect; sizeObs.observe(stage); $('wait').remove(); poseWalls(st.p, view, 1);
  tick(1); draw(); if (!window.__test) requestAnimationFrame(loop);
}
window.__app = { ren, st, open, go, world, tick, draw, frame, setLights, touch, tour, cam };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ a: st.a, p: st.p }));
hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
}
