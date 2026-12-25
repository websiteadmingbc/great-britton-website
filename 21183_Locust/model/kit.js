/* kit.js: materials, textures and parametric fixtures. All units are feet. */
THREE.ColorManagement.legacyMode = false; // hex colors are sRGB
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- textures (drawn, so nothing has to download) ---------- */
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function noise(size, cells, seed) {
  const r = rng(seed), g = Array.from({ length: cells * cells }, r), out = new Float32Array(size * size);
  const s = t => t * t * (3 - 2 * t), at = (x, y) => g[(y % cells) * cells + (x % cells)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, ix = fx | 0, iy = fy | 0, tx = s(fx - ix), ty = s(fy - iy);
    out[y * size + x] = (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
  }
  return out;
}
const N4 = noise(256, 4, 11), N12 = noise(256, 12, 23), N40 = noise(256, 40, 37), N100 = noise(256, 100, 53);
function tex(fn, repeat = 1) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const p = fn(i % n, (i / n) | 0, i); d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(repeat, repeat); t.anisotropy = 8; return t;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const stone = (a, b) => tex((x, y, i) => mix(a, b, Math.min(1, N4[i] * .5 + N12[i] * .3 + N40[i] * .15 + N100[i] * .1)));
const wood = (a, b) => tex((x, y, i) => {
  const wob = N4[i] * 26 + N12[i] * 6, g = .5 + .5 * Math.sin((x + wob) * .32), f = N100[(y >> 3) * 256 + x];
  return mix(a, b, Math.min(1, g * .4 + f * .45 + N12[i] * .2));
});
const laminate = tex((x, y, i) => { const v = Math.abs(N4[i] * .6 + N12[i] * .4 - .5) * 14, w = Math.abs(N12[(i * 3 + 777) % 65536] - .5) * 9; return mix([176, 140, 104], [240, 235, 228], Math.min(1, Math.min(v, w))); });
const speckle = tex((x, y, i) => x % 128 < 3 || y % 128 < 3 ? [176, 160, 138] : mix([236, 227, 212], [196, 172, 142], N40[i] * .7 + N12[i] * .3 > .6 ? .8 : 0));
const cream = tex((x, y, i) => mix([226, 217, 198], [200, 186, 160], N12[i] * .6 + N40[i] * .4));
const fade = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(40,34,28,0)'); g.addColorStop(.6, 'rgba(40,34,28,.12)'); g.addColorStop(1, 'rgba(40,34,28,.42)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
const spot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(30,26,22,.6)'); g.addColorStop(.55, 'rgba(30,26,22,.34)'); g.addColorStop(1, 'rgba(30,26,22,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const vinyl = tex((x, y, i) => mix([203, 185, 156], [181, 160, 130], N12[i] * .7 + N40[i] * .3));

/* ---------- materials ---------- */
const std = (color, roughness = .6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  ao: new THREE.MeshBasicMaterial({ map: fade, transparent: true, depthWrite: false }), blob: new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false }),
  core: std('#f1efea', .95), cap: std('#2b2d2f', .9), houseFloor: std('#c9b99f', .85), carpet: std('#cfcac1', 1),
  furn: std('#d6d2c9', .95), ground: std('#b9b7ae', 1), patio: std('#c4c0b7', .95), grass: std('#8f9c74', 1),
  cavity: std('#8d7a62', 1), stud: std('#d8b27c', .8), ply: std('#c9a673', .9), board: std('#cfd3d1', .95), membrane: std('#3f7fc4', .75),
  pex1: std('#d3392f', .4), pex2: std('#2c6bd0', .4), drain: std('#f4f4f2', .35),
  white: std('#f5f4f0', .55), trim: std('#f3f1ec', .5), china: std('#fbfbf9', .12, 0, { envMapIntensity: 1.1 }),
  oldWhite: std('#ece8df', .6), oldPaint: std('#e6e2d6', .9), oldPaintWarm: std('#e9ddc4', .85), chrome: std('#c9ccce', .18, 1), brass: std('#8a6a35', .3, 1),
  navy: std('#1c2740', .3, .3), appliance: std('#f1f1ee', .3), dark: std('#1c1d1f', .4),
  laminate: std('#fff', .35, 0, { map: laminate }), speck: std('#fff', .45, 0, { map: speckle }), vinyl: std('#fff', .5, 0, { map: vinyl }),
  oldTile: std('#fff', .5, 0, { map: cream }), oldGrout: std('#8a7355', 1), laundryTile: std('#7b726a', .7), laundryGrout: std('#4f4842', 1), whiteGrout: std('#d9d7d0', .9),
  smoked: new THREE.MeshStandardMaterial({ color: '#4d5049', roughness: .5, transparent: true, opacity: .93 }),
  obscure: new THREE.MeshStandardMaterial({ color: '#d5dedb', roughness: .35, transparent: true, opacity: .62, side: 2, depthWrite: false }),
  glass: new THREE.MeshStandardMaterial({ color: '#e8f3f0', roughness: .03, metalness: .1, transparent: true, opacity: .13, side: 2, depthWrite: false, envMapIntensity: 1.6 }),
  edge: new THREE.MeshStandardMaterial({ color: '#7fb0a4', roughness: .1, transparent: true, opacity: .75 }),
  frost: new THREE.MeshStandardMaterial({ color: '#eef6fb', emissive: '#dcebf5', emissiveIntensity: .75, roughness: .6 }),
  bulb: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff1da', emissiveIntensity: 1.1 }), oldBulb: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff0cf', emissiveIntensity: .55 }),
  silver: std('#dfe6e8', .08, 1), cedar: std('#fff', .8, 0, { map: wood([196, 146, 98], [160, 110, 68]) }), stucco: std('#ecebe5', 1), roof: std('#4a4d50', .7, .2), fence: std('#a28a6d', 1),
  aoB: new THREE.MeshBasicMaterial({ map: fade, transparent: true, depthWrite: false, side: 2 }), mark: new THREE.MeshBasicMaterial({ color: '#1f5fbd' }),
  ghost: new THREE.MeshBasicMaterial({ color: '#2f6fc9', transparent: true, opacity: .3, depthWrite: false }),
  /* swappable finishes */
  paint: std('#f3efe6', .92), floorTile: std('#fff', .5), floorGrout: std('#a9aaa6', 1), panTile: std('#fff', .6), wallTile: std('#fbfbf8', .16), wallGrout: std('#cfd0cc', 1),
  vanity: std('#fff', .5), top: std('#fafaf7', .22), metal: std('#17181a', .42, .55)
};

/* ---------- finish options; the first of each is the look named in the brief ---------- */
const FIN = {
  floor: { label: 'Floor tile', opts: [
    { n: 'Light gray, large', c: '#bcbdb9', tw: 2, th: 2, map: stone([198, 199, 195], [168, 170, 167]), g: '#858783' },
    { n: 'Warm sand', c: '#d3c4ad', tw: 2, th: 1, map: stone([218, 203, 180], [194, 176, 150]), g: '#a99879' },
    { n: 'Charcoal', c: '#54575a', tw: 2, th: 1, map: stone([96, 99, 102], [66, 69, 72]), g: '#3c3e40' }] },
  wall: { label: 'Shower tile', opts: [
    { n: 'White, stacked', c: '#f8f8f5', tw: 1, th: .5, off: 0, g: '#c9cac6', r: .14 },
    { n: 'White subway', c: '#fbfbf8', tw: .5, th: .25, off: .5, g: '#bfc0bc', r: .1 },
    { n: 'Soft green', c: '#9fb3a2', tw: .667, th: .2, off: .5, g: '#dfe2dc', r: .12 },
    { n: 'Pale stone', c: '#ddd6c9', tw: 2, th: 1, off: 0, g: '#b9b2a4', r: .4, map: stone([228, 222, 210], [207, 199, 184]) }] },
  vanity: { label: 'Vanity', opts: [
    { n: 'Light oak', c: '#d0ab7c', map: wood([222, 189, 146], [196, 158, 112]) },
    { n: 'Walnut', c: '#75513a', map: wood([136, 96, 68], [92, 61, 42]) },
    { n: 'White', c: '#f2f1ed' }] },
  metal: { label: 'Fixtures', opts: [
    { n: 'Matte black', c: '#1b1c1e', r: .45, m: .5 }, { n: 'Brushed nickel', c: '#b9b5ad', r: .28, m: 1 }, { n: 'Brushed brass', c: '#c29a55', r: .3, m: 1 }] },
  paint: { label: 'Paint', opts: [{ n: 'Warm white', c: '#f4f0e7' }, { n: 'Greige', c: '#d9d1c4' }, { n: 'Mist blue', c: '#cfdade' }] }
};

/* ---------- geometry helpers ---------- */
function box(w, h, d, mat, x = 0, y = 0, z = 0, r = 0) { // x,z centre; y is the bottom
  const g = r ? new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  if (mat.map) { const a = g.attributes.uv, n = g.attributes.normal, k = mat === M.speck ? .71 : 2; for (let i = 0; i < a.count; i++) { const X = Math.abs(n.getX(i)), Y = Math.abs(n.getY(i)), Z = Math.abs(n.getZ(i)), s = X > Y && X > Z ? [d, h] : Y > Z ? [w, d] : [w, h]; a.setXY(i, a.getX(i) * s[0] / k, a.getY(i) * s[1] / k); } }
  const m = new THREE.Mesh(g, mat); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; return m;
}
function blob(w, d, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.blob); m.rotation.x = -Math.PI / 2; m.position.set(0, .05, z); m.renderOrder = 1; return m; }
function grp(...k) { const g = new THREE.Group(); k.flat().forEach(o => o && g.add(o)); return g; }
/* bake a finished object into one mesh per material, which keeps draw calls low on phones */
function bake(o) {
  let n = 0, skip = false; o.traverse(c => { if (c.isMesh) { n++; if (c.type === 'Reflector' || c.isReflector || c.material === M.silver || Array.isArray(c.material)) skip = true; } }); if (n < 2 || skip) return o;
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group();
  o.traverse(c => { if (!c.isMesh) return; const k = c.material.uuid + c.castShadow + c.renderOrder; if (!by.has(k)) by.set(k, []); by.get(k).push(c); });
  by.forEach(L => {
    const P = [], N = [], U = [];
    L.forEach(c => { const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()), m = inv.clone().multiply(c.matrixWorld); g.applyMatrix4(m); const p = g.attributes.position.array, u = g.attributes.uv; const flip = m.determinant() < 0;
      for (let i = 0; i < p.length / 3; i++) { const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; for (let k = 0; k < 3; k++) { P.push(p[j * 3 + k]); N.push(g.attributes.normal.array[j * 3 + k]); } U.push(u ? u.getX(j) : 0, u ? u.getY(j) : 0); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const m = new THREE.Mesh(g, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L.some(c => c.receiveShadow); m.renderOrder = L[0].renderOrder; out.add(m);
  });
  out.position.copy(o.position); out.quaternion.copy(o.quaternion); out.scale.copy(o.scale); return out;
}
function tube(pts, r, mat, seg = 24) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', .08), pts.length * seg, r, 10), mat); m.castShadow = true; return m;
}
function cyl(r, h, mat, x, y, z, axis = 'y', seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2; m.castShadow = true; return m;
}
/* loft: smooth skin through superellipse rings {y,a,b,x,z,n} */
function loft(rings, mat, { capTop, capBottom, seg = 48 } = {}) {
  const p = [], idx = [];
  rings.forEach(({ y, a, b, x = 0, z = 0, n = 2 }) => {
    for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push(x + a * Math.sign(c) * Math.abs(c) ** (2 / n), y, z + b * Math.sign(s) * Math.abs(s) ** (2 / n)); }
  });
  const w = seg + 1;
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) { const a = r * w + i, b = a + w; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const cap = (r, up) => { const o = p.length / 3, g = rings[r]; p.push(g.x || 0, g.y, g.z || 0); for (let i = 0; i <= seg; i++) p.push(p[(r * w + i) * 3], g.y, p[(r * w + i) * 3 + 2]); for (let i = 0; i < seg; i++) up ? idx.push(o, o + i + 2, o + i + 1) : idx.push(o, o + i + 1, o + i + 2); };
  if (capTop) cap(rings.length - 1, true); if (capBottom) cap(0, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat.side === 2 ? mat : (mat.twin = mat.twin || Object.assign(mat.clone(), { side: 2 }))); m.castShadow = m.receiveShadow = true; return m;
}
/* flat slab with a superellipse hole, lying in XZ, thickness up */
function slabHole(w, d, t, hx, hz, ha, hb, n, mat, y, back) { // back: rear edge sits at z=0 and hz is measured from it
  if (back) hz -= d / 2;
  const s = new THREE.Shape(); s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2);
  const h = new THREE.Path(), P = []; for (let i = 0; i < 40; i++) { const q = i / 40 * Math.PI * 2, c = Math.cos(q), k = Math.sin(q); P.push(new THREE.Vector2(hx + ha * Math.sign(c) * Math.abs(c) ** (2 / n), -(hz + hb * Math.sign(k) * Math.abs(k) ** (2 / n)))); }
  h.setFromPoints(P); s.holes.push(h);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, back ? d / 2 : 0); m.castShadow = m.receiveShadow = true; return m;
}
/* subtract rectangles [u0,v0,u1,v1] */
function subtract(r, holes) {
  let L = [r];
  for (const h of holes) L = L.flatMap(q => {
    if (h[0] >= q[2] || h[2] <= q[0] || h[1] >= q[3] || h[3] <= q[1]) return [q];
    const o = [], a = Math.max(q[0], h[0]), b = Math.min(q[2], h[2]);
    if (q[0] < h[0]) o.push([q[0], q[1], h[0], q[3]]); if (q[2] > h[2]) o.push([h[2], q[1], q[2], q[3]]);
    if (q[1] < h[1]) o.push([a, q[1], b, h[1]]); if (q[3] > h[3]) o.push([a, h[3], b, q[3]]); return o;
  });
  return L.filter(q => q[2] - q[0] > .015 && q[3] - q[1] > .015);
}
/* tiled surface in a local XY plane facing +Z. Each tile has a small bevel; drawRange lays them one by one. */
function tileGeo(rect, tw, th, holes = [], off = 0, texScale = 3) {
  const p = [], uv = [], nor = [], idx = [], gap = .009, bv = .012, t = .022, r = rng(97), [U0, W0, U1, W1] = rect;
  let row = 0;
  for (let v = W0; v < W1 - .01; v += th, row++) for (let u = U0 - (row % 2 ? off * tw : 0); u < U1 - .01; u += tw) {
    const base = [Math.max(u, U0), v, Math.min(u + tw, U1), Math.min(v + th, W1)];
    if (base[2] - base[0] < .02) continue;
    const ox = r(), oy = r();
    for (const q of subtract(base, holes)) {
      const [a, b, c, d] = [q[0] + gap, q[1] + gap, q[2] - gap, q[3] - gap]; if (c - a < .03 || d - b < .03) continue;
      const i = p.length / 3, quad = (P, N) => { const k = p.length / 3; P.forEach(e => { p.push(...e); uv.push(ox + e[0] / texScale, oy + e[1] / texScale); nor.push(...N); }); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
      const A = a + bv, B = b + bv, C = c - bv, D = d - bv;
      quad([[A, B, t], [C, B, t], [C, D, t], [A, D, t]], [0, 0, 1]);
      quad([[a, b, 0], [c, b, 0], [C, B, t], [A, B, t]], [0, -.6, .8]); quad([[C, D, t], [c, d, 0], [a, d, 0], [A, D, t]].reverse(), [0, .6, .8]);
      quad([[a, d, 0], [a, b, 0], [A, B, t], [A, D, t]], [-.6, 0, .8]); quad([[c, b, 0], [c, d, 0], [C, D, t], [C, B, t]], [.6, 0, .8]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData.tiles = idx.length / 30; return g;
}
function sheet(rect, holes, mat, texScale) { // flat panel with holes, facing +Z
  const p = [], uv = [], n = [], idx = [];
  subtract(rect, holes).forEach(([a, b, c, d]) => { const k = p.length / 3; [[a, b], [c, b], [c, d], [a, d]].forEach(e => { p.push(e[0], e[1], 0); n.push(0, 0, 1); uv.push(e[0] / (texScale || 4), e[1] / (texScale || 4)); }); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

/* ---------- fixtures. Origin: wall line, floor level, centre; +Z comes out of the wall ---------- */
function toilet(old) {
  const c = M.china, g = grp(
    loft(old ? [{ y: 0, a: .36, b: .55, z: 1.15 }, { y: .25, a: .32, b: .5, z: 1.1 }, { y: .7, a: .34, b: .55, z: 1.15 }, { y: 1.05, a: .52, b: .72, z: 1.4 }, { y: 1.25, a: .58, b: .78, z: 1.48 }, { y: 1.3, a: .56, b: .76, z: 1.48 }]
      : [{ y: 0, a: .44, b: 1.0, z: 1.1, n: 3 }, { y: .4, a: .45, b: 1.02, z: 1.11, n: 3 }, { y: .95, a: .53, b: 1.08, z: 1.17, n: 2.7 }, { y: 1.27, a: .6, b: 1.13, z: 1.22, n: 2.5 }, { y: 1.34, a: .6, b: 1.13, z: 1.22, n: 2.5 }], c, { capTop: true }),
    loft([{ y: 1.32, a: .57, b: .78, z: 1.52, n: 2.2 }, { y: 1.36, a: .61, b: .82, z: 1.52, n: 2.2 }, { y: 1.42, a: .61, b: .82, z: 1.52, n: 2.2 }, { y: 1.47, a: .56, b: .77, z: 1.52, n: 2.2 }], c, { capTop: true }),
    old ? box(1.6, 1.15, .62, c, 0, 1.25, .36, .06) : box(1.25, 1.2, .56, c, 0, 1.25, .32, .1),
    old ? box(1.7, .11, .7, c, 0, 2.4, .36, .04) : box(1.29, .08, .6, c, 0, 2.45, .32, .035),
    old ? cyl(.03, .3, M.chrome, -.62, 2.15, .75, 'x') : cyl(.09, .03, M.metal, 0, 2.545, .32));
  g.add(blob(1.9, 3, 1.2)); return g;
}
function faucet(mat, h = .62, reach = .5) {
  return grp(tube([[0, 0, 0], [0, h * .8, 0], [0, h, reach * .25], [0, h, reach * .8], [0, h * .82, reach]], .035, mat), cyl(.075, .05, mat, 0, .025, 0), box(.045, .05, .26, mat, .13, h * .28, .02, .015), cyl(.04, .2, mat, .1, h * .33, 0, 'x'));
}
function vanityNew(w, d) {
  const body = box(w - .04, 1.55, d - .1, M.vanity, 0, .6, (d - .1) / 2 + .01, .015), z = d - .085, g = grp(body, [-1, 1].map(s => box(.05, .52, d - .1, M.vanity, s * (w / 2 - .045), 2.13, (d - .1) / 2 + .01)), box(w - .04, .52, .04, M.vanity, 0, 2.13, d - .12), slabHole(w, d, .12, 0, d * .52, w * .29, d * .3, 6, M.top, 2.65, 1));
  const half = (w - .1) / 2;
  [[-1, .66], [1, .66]].forEach(([s, y]) => { g.add(box(half - .015, 1.92, .06, M.vanity, s * half / 2, y, z, .012)); g.add(box(.035, .55, .05, M.metal, s * .11, 1.75, z + .055, .012)); });
  [-1, 1].forEach(s => [.12, d - .2].forEach(k => g.add(box(.1, .62, .1, M.metal, s * (w / 2 - .12), 0, k))));
  g.add(loft([{ y: 2.72, a: w * .3, b: d * .31, z: d * .52, n: 6 }, { y: 2.5, a: w * .285, b: d * .29, z: d * .52, n: 5 }, { y: 2.32, a: w * .24, b: d * .22, z: d * .52, n: 4 }, { y: 2.29, a: .06, b: .06, z: d * .52 }], M.china, { capTop: true }));
  const f = faucet(M.metal); f.position.set(0, 2.77, d * .13); g.add(f, blob(w * 1.25, d * 1.5, d / 2)); return g;
}
function basinOld(x, z, y, a, b) {
  return grp(loft([{ y: y + .0, a: a, b, x, z }, { y: y + .07, a: a * .97, b: b * .96, x, z }, { y: y + .08, a: a * .88, b: b * .84, x, z }, { y: y - .1, a: a * .8, b: b * .74, x, z }, { y: y - .38, a: a * .5, b: b * .45, x, z }, { y: y - .42, a: .05, b: .05, x, z }], M.china, { capTop: true }));
}
function mirrorNew(w, h) { // origin bottom centre on wall
  const t = .045; return grp(box(w, h, .06, M.metal, 0, 0, .04, .02), reflect(w - t * 2, h - t * 2, 0, t, .085));
}
const mirrors = [];
function reflect(w, h, x, y, z) {
  const g = new THREE.PlaneGeometry(w, h), a = new THREE.Mesh(g, M.silver), dpr = Math.min(devicePixelRatio || 1, 1.5);
  const b = new THREE.Reflector(g, { textureWidth: Math.round(700 * dpr), textureHeight: Math.round(700 * dpr * h / w), color: 0xbabcbc, clipBias: .002 });
  b.visible = false; mirrors.push([a, b]); const o = grp(a, b); o.position.set(x, y + h / 2, z); return grp(o);
}
function lightBar(w) { const g = grp(box(w * .55, .3, .06, M.metal, 0, -.15, .03, .02), box(w, .06, .07, M.metal, 0, -.03, .24, .02), box(.08, .06, .22, M.metal, 0, -.03, .13)); const n = 3; for (let i = 0; i < n; i++) { const x = (i - 1) * w * .4, s = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), M.bulb); s.position.set(x, .17, .24); g.add(s, cyl(.065, .07, M.metal, x, .02, .24)); } return g; }
function showerSet(rain = true) { // on wall; valve at 3.8 ft
  return grp(tube([[0, 6.75, .02], [0, 6.85, .3], [0, 6.85, .95], [0, 6.78, 1.05]], .036, M.metal), cyl(.42, .05, M.metal, 0, 6.68, 1.05), cyl(.1, .04, M.metal, 0, 6.75, .03, 'z'),
    cyl(.27, .03, M.metal, 0, 3.8, .03, 'z', 40), cyl(.09, .16, M.metal, 0, 3.8, .1, 'z'), box(.06, .3, .05, M.metal, 0, 3.8, .16, .02));
}
function glassPane(w, h, x, y, z) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, .035), M.glass); p.position.set(x, y + h / 2, z); p.renderOrder = 5; return grp(p, box(.02, h, .04, M.edge, x - w / 2, y, z), box(.02, h, .04, M.edge, x + w / 2, y, z), box(w, .02, .04, M.edge, x, y + h, z)); }
function showerGlass(w, h, doorSide = 1, doorW = 2.2) { // centred at x=0, standing on curb y=0, in XY plane
  const fx = w - doorW, dx = doorSide * (w - doorW) / 2, px = -doorSide * (w - fx) / 2, inner = dx - doorSide * doorW / 2 + doorSide * .22, g = grp(glassPane(fx, h, px, 0, 0), glassPane(doorW - .04, h, dx, 0, 0));
  g.add(box(w, .07, .06, M.metal, 0, h, 0, .02), box(w, .035, .07, M.metal, 0, 0, 0));
  g.add(tube([[inner, h * .42, .02], [inner, h * .42, .15], [inner, h * .62, .15], [inner, h * .62, .02]], .025, M.metal), tube([[inner, h * .42, -.02], [inner, h * .42, -.12], [inner, h * .62, -.12], [inner, h * .62, -.02]], .025, M.metal));
  [.18, .82].forEach(k => g.add(box(.16, .26, .1, M.metal, dx + doorSide * (doorW / 2 - .1), h * k, 0, .02))); return g;
}
function doorLeaf(w, h, mat, old) { // hinge at origin, leaf along +X
  const g = grp(box(w, h, .12, mat, w / 2, 0, 0)), f = [[w / 2, .55, w - .7, h * .4 - .6], [w / 2, h * .4 + .25, w - .7, h * .6 - .7]];
  if (!old) f.forEach(([x, y, a, b]) => [-.063, .063].forEach(z => g.add(box(a, b, .02, mat, x, y, z, .008)))); else [-.063, .063].forEach(z => g.add(box(w - .75, h - 1, .02, mat, w / 2, .5, z, .008)));
  [-.12, .12].forEach(z => g.add(old ? cyl(.09, .1, M.brass, w - .22, 3, z * 1.3, 'z') : grp(cyl(.08, .04, M.metal, w - .22, 3, z * .75, 'z'), box(.38, .06, .05, M.metal, w - .36, 2.97, z * 1.35, .02)))); return g;
}
function casing(w, h, y0, mat, t = .28, full) { // trim around an opening, centred, facing +Z
  const g = grp(box(t, h + t, .06, mat, -(w + t) / 2, y0 - (full ? t * .4 : 0), .03), box(t, h + t, .06, mat, (w + t) / 2, y0 - (full ? t * .4 : 0), .03), box(w + 2 * t, t, .06, mat, 0, y0 + h, .031));
  if (full) g.add(box(w + 2 * t + .1, .12, .2, mat, 0, y0 - .12, .09)); return g;
}
function windowUnit(w, h, y0, depth, frame = M.white, g0 = M.frost) {
  const t = .11, g = grp(), gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), g0); gl.position.set(0, y0 + h / 2, -depth * .6); gl.userData.noCast = 1; g.add(gl);
  const gb = gl.clone(); gb.rotation.y = Math.PI; gb.position.z -= .04; g.add(gb);
  [[w, t, 0, y0], [w, t, 0, y0 + h - t], [t, h, -w / 2 + t / 2, y0], [t, h, w / 2 - t / 2, y0], [t * .8, h, 0, y0]].forEach(a => g.add(box(a[0], a[1], .14, frame, a[2], a[3], -depth * .6)));
  [[w, .02, 0, y0 - .01], [w, .02, 0, y0 + h], [.02, h, -w / 2, y0], [.02, h, w / 2, y0]].forEach(a => g.add(box(a[0], a[1], depth, frame, a[2], a[3], -depth / 2))); return g;
}
function appliance(w, h, d, mat, kind) { // stands on floor, back at z=0
  const g = grp(box(w, h - (kind === 'fridge' ? 0 : .12), d, mat, 0, .04, d / 2, .05));
  if (kind === 'washer') { g.add(box(w, .1, d * .84, M.dark, 0, h - .1, d * .58, .04), box(w, .45, .3, mat, 0, h - .1, .16, .05), cyl(.09, .06, M.chrome, .5, h + .15, .33, 'z')); }
  if (kind === 'dryer') { g.add(box(w, .08, d, mat, 0, h - .09, d / 2, .03), box(w, .55, .3, mat, 0, h - .05, .16, .05), box(1.5, 1.2, .03, M.white, 0, 1.1, d + .005, .01), box(.25, .1, .06, M.chrome, .5, 1.65, d + .03, .02)); [-.7, .1, .7].forEach(x => g.add(cyl(.07, .05, M.chrome, x, h + .25, .33, 'z'))); }
  if (kind === 'fridge') { g.add(box(w + .01, .03, d + .01, M.whiteGrout, 0, h * .68, d / 2), box(.05, 1.2, .1, mat, -w / 2 + .15, h * .7, d + .05, .02), box(.05, 1.6, .1, mat, -w / 2 + .15, h * .36, d + .05, .02)); }
  return g;
}
