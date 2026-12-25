/* house.js: the second floor from sheet A-6, the master bath from A-5 (today) and A-7 (proposed), and the build timeline.
   Second-floor plan pixels convert to feet at 34.32 px/ft. The bath's back left corner is 0,0. Plan right = +X, plan down = +Z. */
const S = 34.32, X = px => (px - 953) / S, Z = py => (py - 1371) / S, CEIL = 8;
const scene = new THREE.Scene(), items = [], walls = [], solids = [], ceilings = [];

/* ---------- walls ---------- */
function wallBox(A, lo, hi, tags = {}, when) { // A = [x0,z0,x1,z1] in feet
  const sd = tags.bath, gap = .1; A = [...A]; if (sd === 'left') A[2] -= gap; if (sd === 'right') A[0] += gap; if (sd === 'back') A[3] -= gap; if (sd === 'front' && A[1] < 9) A[1] += gap; // room for the studs and board drawn in front
  const m = new THREE.Mesh(new THREE.BoxGeometry(A[2] - A[0], 1, A[3] - A[1]), [M.core, M.core, M.cap, M.core, M.core, M.core]);
  m.position.set((A[0] + A[2]) / 2, 0, (A[1] + A[3]) / 2); m.castShadow = m.receiveShadow = true; scene.add(m);
  const q = { m, lo, hi, tags, when, H: -1, box: A }; walls.push(q); return q;
}
/* w([x0,y0,x1,y1], [[from,to,sill,head]...], {bath:side}) ; from/to run along the long axis, in plan px */
function w(r, op = [], tags = {}) {
  const [x0, y0, x1, y1] = r, hor = x1 - x0 > y1 - y0, a = hor ? x0 : y0, b = hor ? x1 : y1, out = [];
  let c = a; op = [...op].sort((p, q) => p[0] - q[0]);
  op.forEach(o => { if (o[0] > c) out.push([c, o[0], 0, CEIL]); if (o[2] > 0) out.push([o[0], o[1], 0, o[2]]); if (o[3] < CEIL) out.push([o[0], o[1], o[3], CEIL]); c = o[1]; });
  if (c < b) out.push([c, b, 0, CEIL]);
  out.forEach(([p, q, lo, hi]) => wallBox(hor ? [X(p), Z(y0), X(q), Z(y1)] : [X(x0), Z(p), X(x1), Z(q)], lo, hi, tags));
}
const DOOR = [0, 6.7], WIN = [2.6, 6.6];
w([472, 386, 490, 1692]); w([490, 386, 855, 403], [[551, 757, ...WIN]]); w([837, 403, 852, 807]); w([852, 448, 1297, 466], [[949, 1155, ...WIN]]);
w([1279, 466, 1297, 1354]); w([719, 794, 837, 807], [[747, 825, ...DOOR]]); w([852, 794, 1078, 807], [[862, 940, ...DOOR]]);
w([719, 807, 733, 1090], [[903, 966, ...DOOR]]); w([490, 886, 719, 898]); w([1064, 807, 1078, 920]); w([942, 807, 954, 920], [[816, 900, ...DOOR]]); w([942, 920, 1279, 931]);
w([942, 931, 954, 1115], [[940, 1019, ...DOOR]]); w([954, 1103, 1279, 1115]); w([490, 1165, 640, 1182], [[509, 594, ...DOOR]]); w([850, 1224, 1173, 1238]); w([939, 1238, 953, 1354]);
w([472, 1674, 939, 1692], [[501, 554, ...WIN], [586, 680, ...DOOR]]);
{ const q = wallBox([X(633), Z(1125), X(745), Z(1142)], 0, CEIL); q.m.rotation.y = .7; q.box = [900, 900, 901, 901]; } // angled closet wall
/* the bath's own walls */
const BD = [3.10, 5.67]; // door, along the left wall
w([939, 1354, 953, 1692], [[1371 + BD[0] * S, 1371 + BD[1] * S, 0, 7]], { bath: 'left' }); w([953, 1354, 1297, 1371], [], { bath: 'back' }); w([1279, 1371, 1297, 1692], [], { bath: 'right' });
const WINDOW = [.93, 5.83, 3.93, 6.67], NICHE = [.95, 2.5, 2.37, 4.6];
{ const z0 = 8.833, z1 = Z(1692), f = [0, 0, 9.5, CEIL]; // back of the shower: window above, niche below
  subtract(f, [WINDOW, NICHE]).forEach(a => wallBox([a[0], z0, a[2], z1], a[1], a[3], { bath: 'front' })); wallBox([NICHE[0], z1 - .1, NICHE[2], z1], NICHE[1], NICHE[3], { bath: 'front' }); }

/* ---------- ground, floors, stairs, furniture for scale ---------- */
function slab(px, y, t, mat, sh) { const b = box(X(px[2]) - X(px[0]), t, Z(px[3]) - Z(px[1]), mat, (X(px[0]) + X(px[2])) / 2, y, (Z(px[1]) + Z(px[3])) / 2); b.castShadow = !!sh; scene.add(b); return b; }
const ground = new THREE.Mesh(new THREE.CircleGeometry(190, 64), M.ground); ground.rotation.x = -Math.PI / 2; ground.position.y = -9.4; ground.receiveShadow = true; scene.add(ground);
[[472, 386, 855, 1692], [855, 448, 1297, 1115], [855, 1115, 954, 1354], [1279, 1115, 1297, 1354], [855, 1354, 1297, 1692]].forEach(r => {
  slab(r, -9.4, 8.6, M.stucco, true); slab(r, -.8, .72, M.houseFloor); const c = slab(r, CEIL + .001, .15, M.white, true); c.visible = false; ceilings.push(c);
});
slab([472, 1692, 815, 1893], -.9, .75, M.patio, true); [[472, 1692, 479, 1893], [808, 1692, 815, 1893], [472, 1886, 815, 1893]].forEach(r => slab(r, -.15, 3.6, M.stucco, true));
for (let i = 0; i < 5; i++) slab([1018 + i * 31, 1115, 1049 + i * 31, 1224], -9.4, 8.7 - i * .62, M.furn, true);
slab([1173, 1115, 1279, 1354], -9.4, 5.6, M.furn, true); for (let i = 0; i < 7; i++) slab([1142 - i * 31, 1238, 1173 - i * 31, 1354], -9.4, 5 - i * .62, M.furn, true); slab([954, 1115, 1018, 1224], -.8, .72, M.houseFloor);
[[540, 440, 700, 640, 1.8], [1000, 500, 1180, 700, 1.8], [500, 1300, 700, 1520, 1.9], [500, 1300, 512, 1520, 3.6], [786, 1601, 939, 1674, 2.6], [954, 1035, 1109, 1103, 2.7], [1188, 931, 1279, 1103, 1.6]].forEach(r => { const b = slab(r, -.08, r[4], M.furn, true); solids.push({ o: b }); });

/* ---------- rooms ---------- */
/* Room-local space: stand at the entry looking in. +X = right, origin = back left corner, +Z = back toward you. */
const R = {};
function room(id, px, py, ry, W, D, H) { const g = new THREE.Group(); g.position.set(X(px), 0, Z(py)); g.rotation.y = ry; scene.add(g); g.updateMatrixWorld(true); return R[id] = { id, g, W, D, H, f: {} }; }
function face(r, name, x, z, dx, dz, len, side = name) {
  const o = new THREE.Object3D(), d = V3(dx, 0, dz), u = V3(0, 1, 0), n = d.clone().cross(u); o.matrixAutoUpdate = false; o.matrix.makeBasis(d, u, n).setPosition(x, 0, z); r.g.add(o); o.updateMatrixWorld(true);
  return r.f[name] = { o, len, side, r };
}
function floorFace(r) { const o = new THREE.Object3D(); o.matrixAutoUpdate = false; o.matrix.makeBasis(V3(1, 0, 0), V3(0, 0, -1), V3(0, 1, 0)).setPosition(0, 0, r.D); r.g.add(o); return r.f.floor = { o, r }; }
/* put(object, parent, {in:[t0,t1], out:[t0,t1], fx, side, solid}) registers it on the build timeline (0 = today, 1 = done) */
function put(r, o, par, q = {}) {
  let t = o;
  if (q.fx !== 'tiles') { o = bake(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3(0, 0, 0)); c.y = b.min.y; t = new THREE.Group(); t.position.copy(c); o.position.sub(c); t.add(o); }
  par.add(t); const it = { o: t, r, y: t.position.y, ...q }; items.push(it); if (q.solid) solids.push(it); return it;
}
const on = (f, o, u, v, q) => { o.position.set(u, v, q && q.z || 0); return put(f.r, o, f.o, q); };
const D1 = [.05, .13], D2 = [.10, .19], D3 = [.16, .25];           // demolition
const BOARD = [.44, .50], MEM = [.49, .54], PAINT = [.70, .76];

function skin(f, before, after, oldMat, stripTo = CEIL) { // paint today, open studs, new board, new paint
  const L = f.len, H = f.r.H, q = { side: f.side };
  const cav = sheet([0, 0, L, H], after, M.cavity); cav.position.z = -.075; put(f.r, cav, f.o, { ...q, in: [.02, .03], out: [.50, .51], fx: 'cut' });
  const st = grp(); for (let u = .07; u < L; u += 1.333) subtract([u - .06, 0, u + .06, H], after).forEach(a => st.add(box(a[2] - a[0], a[3] - a[1], .05, M.stud, (a[0] + a[2]) / 2, a[1], -.045)));
  [[0, .12], [H - .12, H]].forEach(v => subtract([0, v[0], L, v[1]], after).forEach(a => st.add(box(a[2] - a[0], a[3] - a[1], .05, M.stud, (a[0] + a[2]) / 2, a[1], -.044))));
  after.forEach(h => { if (h[1] > 0 || h[3] < H) { st.add(box(h[2] - h[0] + .2, .3, .055, M.stud, (h[0] + h[2]) / 2, h[3], -.043)); [h[0] - .06, h[2] + .06].forEach(u => st.add(box(.12, H, .055, M.stud, u, 0, -.043))); } });
  st.children.forEach(c => c.castShadow = false);
  put(f.r, st, f.o, { ...q, in: [.02, .03], out: [.50, .51], fx: 'cut' });
  put(f.r, box(L, .012, .11, M.cap, L / 2, H, -.05), f.o, { ...q }); [.004, L - .004].forEach(u => put(f.r, box(.012, H, .1, M.core, u, 0, -.052), f.o, { ...q }));
  const ao = grp(), strip = (w, h, x, y, z, rx, rz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.ao); m.rotation.order = 'ZXY'; m.rotation.set(rx, 0, rz); m.position.set(x, y, z); m.renderOrder = 1; ao.add(m); };
  subtract([0, 0, L, .9], after).forEach(a => { strip(a[2] - a[0], .7, (a[0] + a[2]) / 2, .35, .052, 0, 0); const m = new THREE.Mesh(new THREE.PlaneGeometry(a[2] - a[0], .8), M.ao); m.rotation.x = Math.PI / 2; m.rotation.x = -Math.PI / 2; m.scale.y = -1; m.material = M.aoB; m.position.set((a[0] + a[2]) / 2, .046, .4); m.renderOrder = 1; ao.add(m); });
  strip(H, .55, .275, H / 2, .05, 0, -Math.PI / 2); strip(H, .55, L - .275, H / 2, .05, 0, Math.PI / 2);
  put(f.r, ao, f.o, { ...q });
  put(f.r, sheet([0, 0, L, H], before, oldMat), f.o, { ...q, out: D3, fx: 'grow' });
  put(f.r, sheet([0, 0, L, H], after, M.board), f.o, { ...q, in: BOARD, fx: 'grow' });
  const p = sheet([0, 0, L, H], after, M.paint); p.position.z = .006; put(f.r, p, f.o, { ...q, in: PAINT, fx: 'grow' });
}
const tiled = [];
function newTile(f, kind, rect, holes, t) { // rebuilt whenever a finish is swapped
  const isF = kind === 'floor', q = isF ? {} : { side: f.side };
  if (!isF) { const m = sheet(rect, holes, M.membrane); m.position.z = .012; put(f.r, m, f.o, { ...q, in: MEM, fx: 'grow' }); }
  const g = sheet(rect, holes, isF ? M.floorGrout : kind === 'pan' ? M.floorGrout : M.wallGrout); g.position.z = .02; put(f.r, g, f.o, { ...q, in: [t[0], t[0] + .01], fx: 'cut' });
  const m = new THREE.Mesh(new THREE.BufferGeometry(), isF ? M.floorTile : kind === 'pan' ? M.panTile : M.wallTile); m.position.z = .022; m.receiveShadow = true;
  tiled.push({ m, kind, rect, holes }); put(f.r, m, f.o, { ...q, in: t, fx: 'tiles' });
}
function oldFloor(f, rect, holes, tw, mat, grout, t = D3) {
  const g = sheet(rect, holes, grout); g.position.z = .008; put(f.r, g, f.o, { out: [t[1] - .02, t[1]], fx: 'cut' });
  const m = new THREE.Mesh(tileGeo(rect, tw, tw, holes, 0, 2), mat); m.position.z = .01; m.receiveShadow = true; put(f.r, m, f.o, { out: t, fx: 'tiles' });
}
function subfloor(f, rect, holes) { const p = sheet(rect, holes, M.ply); p.position.z = -.03; f.o.add(p); for (let u = 4; u < rect[2]; u += 4) { const l = box(.02, rect[3], .004, M.cavity, u, 0, -.027); f.o.add(l); } }
function base(f, a, b) { on(f, box(b - a, .42, .05, M.trim, 0, 0, .03, .01), (a + b) / 2, 0, { in: [.90, .94], side: f.side }); }
function pipes(r, t, runs) { runs.forEach(([pts, mat, rad]) => put(r, tube(pts, rad || .035, mat, 10), r.g, { in: t, out: [.46, .50], fx: 'draw' })); }
const curb = (r, x0, z0, x1, z1) => put(r, box(x1 - x0, .36, z1 - z0, M.top, (x0 + x1) / 2, 0, (z0 + z1) / 2, .02), r.g, { in: [.54, .57] });
const drain = (r, x, z) => put(r, grp(box(.36, .02, .36, M.metal, x, .05, z, .005), box(.28, .022, .28, M.dark, x, .052, z)), r.g, { in: [.74, .76], fx: 'cut' });

/* ---------- master bath ---------- */
let doorOpt = 'slide', bathDoor, dimGroup; const dims = [];
{
  const r = room('bath', 953, 1371, 0, 9.5, 8.833, CEIL), { W, D } = r, G = r.g, P = M.oldPaintWarm;
  const px = 4.183, pw = .333, pz = 5.77, pl = D - pz, ph = 6.667, sf = 5.833; // new partition; shower front line
  const L = face(r, 'left', 0, D, 0, -1, D), B = face(r, 'back', 0, 0, 1, 0, W), Rr = face(r, 'right', W, 0, 0, 1, D), F = face(r, 'front', W, D, -1, 0, W), fl = floorFace(r);
  const PS = face(r, 'ps', px, pz, 0, 1, pl), PT = face(r, 'pt', px + pw, D, 0, -1, pl), PE = face(r, 'pe', px + pw, pz, -1, 0, pw);
  const dr = [D - BD[1], 0, D - BD[0], 7], win = [W - WINDOW[2], WINDOW[1], W - WINDOW[0], WINDOW[3]], nic = [W - NICHE[2], NICHE[1], W - NICHE[0], NICHE[3]];
  skin(L, [dr], [dr], P); skin(B, [], [], P); skin(F, [win], [win, nic], P);
  /* the one-hour wall is never opened: new paint goes over the board that is there */
  put(r, sheet([0, 0, D, CEIL], [], P), Rr.o, { side: 'right', out: [.70, .76], fx: 'cut' }); { const p = sheet([0, 0, D, CEIL], [], M.paint); p.position.z = .006; put(r, p, Rr.o, { side: 'right', in: PAINT, fx: 'grow' }); put(r, box(D, .012, .5, M.cap, D / 2, CEIL, -.26), Rr.o, { side: 'right' }); }
  subfloor(fl, [0, 0, W, D], []); oldFloor(fl, [0, 0, W, D], [], 1, M.oldTile, M.oldGrout); newTile(fl, 'floor', [0, 0, W, D], [[0, 0, px + pw, D - sf]], [.62, .70]);
  on(F, windowUnit(3, .84, 0, .5), W - 2.43, WINDOW[1], { side: 'front' });
  on(L, casing(2.57, 7, 0, M.trim, .15), (dr[0] + dr[2]) / 2, 0, { side: 'left' }); on(L, casing(2.57, 7, 0, M.trim, .15), (dr[0] + dr[2]) / 2, 0, { side: 'left', z: -.47 });
  on(L, grp(box(.03, 7, .5, M.trim, -1.285, 0, -.24), box(.03, 7, .5, M.trim, 1.285, 0, -.24), box(2.6, .03, .5, M.trim, 0, 6.985, -.24)), (dr[0] + dr[2]) / 2, 0, { side: 'left' });
  bathDoor = doorLeaf(2.5, 6.95, M.trim); bathDoor.position.set(-.33, .02, 5.6); G.add(bathDoor);

  /* today (layout from A-5; the look of the old fixtures is a guess) */
  const tub = grp(slabHole(2.62, 4.96, .12, 0, 0, 1.02, 2.12, 5, M.china, 1.28), loft([{ y: 1.39, a: 1.03, b: 2.13, n: 5 }, { y: 1.1, a: .96, b: 2.0, n: 4.5 }, { y: .35, a: .82, b: 1.75, n: 4 }, { y: .25, a: .6, b: 1.4, n: 4 }], M.china, { capTop: true }), box(.1, 1.3, 4.96, M.china, -1.26, 0, 0, .03));
  tub.rotation.y = -Math.PI / 2; tub.position.set(2.5, 0, 7.51); put(r, tub, G, { out: D2, solid: 1 });
  put(r, box(.333, CEIL, 2.98, P, 5.167, 0, 7.343), G, { out: [.12, .22], solid: 1 }); put(r, box(.333, .012, 2.98, M.cap, 5.167, CEIL, 7.343), G, { out: [.12, .13], fx: 'cut' });
  put(r, grp(cyl(.045, 5, M.chrome, 2.5, 6.5, 6.25, 'x'), ...Array.from({ length: 9 }, (_, i) => box(.16, 5.9, .12, M.white, .16 + i * .15, .55, 6.25 + (i % 2) * .07, .05))), G, { out: D1 });
  const oldT = (f, rect, holes, side) => { const g = sheet(rect, holes, M.whiteGrout); g.position.z = .012; put(r, g, f.o, { side, out: D3, fx: 'cut' }); const m = new THREE.Mesh(tileGeo(rect, .355, .355, holes), M.oldWhite); m.position.z = .014; put(r, m, f.o, { side, out: D2, fx: 'tiles' }); };
  oldT(L, [0, 1.4, 2.65, 6.6], [], 'left'); oldT(F, [4.5, 1.4, W, 6.6], [win], 'front'); oldT(face(r, 'po', 5, 6.18, 0, 1, 2.65), [0, 1.4, 2.65, 6.6], []);
  const ov = grp(box(W - .06, 2.3, 1.85, M.oldWhite, 0, .15, .93), box(W - .06, .15, 1.6, M.dark, 0, 0, .8), slabHole(W / 2 - .03, 2, .13, -.01 - .3 + .0, 1, .72, .5, 2, M.laminate, 2.45, 1), slabHole(W / 2 - .03, 2, .13, .03, 1, .72, .5, 2, M.laminate, 2.45, 1), box(W - .06, .33, .07, M.laminate, 0, 2.58, .04));
  ov.children[2].position.x = -W / 4 + .0; ov.children[3].position.x = W / 4; [[-W / 4 - .31, 0], [W / 4 + .03, 0]].forEach(([x]) => { ov.add(basinOld(x, 1, 2.58, .84, .62)); const f = faucet(M.chrome, .4, .42); f.position.set(x, 2.6, .22); ov.add(f); });
  for (let i = 0; i < 8; i++) { const x = -4.1 + i * 1.17; ov.add(box(1.08, 2, .03, M.white, x, .3, 1.86, .01), cyl(.045, .06, M.chrome, x + (i % 2 ? -.4 : .4), 1.9, 1.9, 'z')); }
  on(B, ov, W / 2, 0, { out: D2, solid: 1, not: 'shower' }); on(B, reflect(W - .8, 3, 0, 0, .03), W / 2, 3.1, { side: 'back', out: D1 }); on(B, box(4.4, .4, .4, M.oldBulb, 0, 0, .2, .08), W / 2, 6.6, { side: 'back', out: D1 });
  on(F, toilet(true), W - 7.62, 0, { out: D2, solid: 1 });

  /* rough-in: routes are for illustration, the sheets don't draw them */
  pipes(r, [.30, .42], [[[[7.62, .07, 8.2], [7.9, .07, 7.6], [8.5, .07, 7.24]], M.drain, .13], [[[2.1, .07, 8.5], [4.9, .07, 8.45], [7.62, .07, 8.2]], M.drain, .085], [[[8.2, .07, 1.42], [8.1, .07, 4.6], [7.8, .07, 7.6]], M.drain, .085], [[[1.6, 1.5, .02], [1.6, .3, .02], [4.35, .3, .02], [7.2, .07, .5], [8.1, .07, 1.6]], M.drain, .07], [[[4.35, 1.5, .02], [4.35, .32, .02]], M.drain, .07],
    [[[.02, .5, .4], [.02, .5, 2.8], [.1, .09, 3.2], [.1, .09, 5.7], [.02, .5, 6.2], [.02, 3.6, 7.25]], M.pex1], [[[.02, .7, .3], [.02, .7, 2.7], [.22, .09, 3.2], [.22, .09, 5.7], [.02, .7, 6.4], [.02, 3.6, 7.5]], M.pex2],
    [[[.03, .7, .3], [.4, .7, .02], [6.6, .7, .02], [7.2, .09, .3], [9.2, .09, .5], [9.2, .09, 7], [9.35, .5, 7.5]], M.pex2], [[[.03, .5, .4], [.4, .5, .02], [6.5, .5, .02], [7, .09, .4], [9, .09, .6], [9, .09, 2.4]], M.pex1]]);
  pipes(r, [.36, .44], [[[[.02, 4, 2.1], [.02, 7.6, 2.1], [2.26, 7.95, 4.41], [6.68, 7.95, 4.41], [6.28, 7.95, 7.3]], M.wire, .025], [[[.02, 4, 1.9], [.02, 7.4, 1.9], [1.6, 6.3, .02], [4.4, 6.3, .02]], M.wire, .025], [[[.02, 4, 2.6], [.02, 7.7, 2.6], [4.08, 7.95, 5.25]], M.wire, .025]]);

  /* new partition: 4 in thick, stops at 6 ft 8 in */
  const st = grp(); [0, 1.0, 2.0, pl - .13].forEach(z => st.add(box(.29, ph - .24, .125, M.stud, px + pw / 2, .12, pz + z + .065))); [0, ph - .12].forEach(y => st.add(box(.29, .12, pl, M.stud, px + pw / 2, y, pz + pl / 2))); put(r, st, G, { in: [.29, .36], out: [.50, .51], fx: 'cut' });
  put(r, box(pw - .04, ph - .02, pl - .03, M.board, px + pw / 2, 0, pz + pl / 2 + .01), G, { in: BOARD, fx: 'grow', solid: 1 });
  [[PT, pl], [PE, pw]].forEach(([f, l]) => { const p = sheet([0, 0, l, ph], [], M.paint); put(r, p, f.o, { in: PAINT, fx: 'grow' }); }); put(r, box(pw, .05, pl, M.top, px + pw / 2, ph - .01, pz + pl / 2), G, { in: [.68, .71] });

  /* tile */
  newTile(fl, 'pan', [0, 0, px, D - sf], [[.55, .18, 3.6, .48]], [.60, .64]); newTile(L, 'wall', [0, 0, D - sf, CEIL], [], [.55, .63]); newTile(F, 'wall', [W - px, 0, W, CEIL], [win, nic], [.57, .65]); newTile(PS, 'wall', [0, 0, pl, ph], [], [.58, .66]);
  newTile(B, 'wall', [6.96, 0, W, 4], [], [.62, .68]); newTile(Rr, 'wall', [0, 0, 5.68, 4], [], [.63, .69]);
  curb(r, 0, sf, px, sf + .333);
  put(r, grp(box(3.05, .03, .3, M.dark, 2.075, .02, D - .33), box(2.98, .02, .23, M.metal, 2.075, .045, D - .33), ...Array.from({ length: 28 }, (_, i) => box(.05, .004, .15, M.dark, .69 + i * .1025, .065, D - .33))), G, { in: [.74, .76], fx: 'cut' });
  const nb = grp(), nw = 1.42, nh = 2.1; nb.add(box(nw, nh, .02, M.white, 0, 0, -.36), box(.05, nh, .38, M.white, -nw / 2 + .025, 0, -.18), box(.05, nh, .38, M.white, nw / 2 - .025, 0, -.18), box(nw, .05, .38, M.white, 0, 0, -.18), box(nw, .05, .38, M.white, 0, nh - .05, -.18), box(nw, .05, .36, M.white, 0, .72, -.18), box(nw, .05, .36, M.white, 0, 1.38, -.18),
    box(.12, nh + .16, .05, M.white, -nw / 2 - .02, -.08, .05), box(.12, nh + .16, .05, M.white, nw / 2 + .02, -.08, .05), box(nw + .16, .12, .05, M.white, 0, -.08, .05), box(nw + .16, .12, .05, M.white, 0, nh - .04, .05));
  [[-.42, .05, M.dark, .4], [-.1, .05, M.white, .46], [.25, .05, M.gold, .3], [-.3, .77, M.white, .42], [.3, .77, M.dark, .34], [-.45, 1.43, M.dark, .42], [-.15, 1.43, M.gold, .3], [.35, 1.43, M.white, .4]].forEach(([x, y, m, h]) => nb.add(cyl(.09, h, m, x, y + h / 2, -.17), cyl(.03, .1, M.dark, x, y + h + .05, -.17)));
  on(F, nb, W - 1.66, 2.5, { side: 'front', in: [.70, .74], fx: 'cut' });

  /* fixtures */
  put(r, slidingGlass(px, ph - .36), G, { in: [.90, .96], opt: 'slide', solid: 1 }).o.position.add(V3(0, .36, sf + .167)); put(r, swingGlass(px, ph - .36), G, { in: [.90, .96], opt: 'swing', solid: 1 }).o.position.add(V3(0, .36, sf + .167));
  items.filter(i => i.opt).forEach(i => i.y = i.o.position.y);
  on(L, showerPanel(), D - 7.39, 0, { side: 'left', in: [.85, .90] });
  on(B, vanitySpec(), 3, 0, { in: [.78, .84], solid: 1, not: 'shower' }); on(B, mirrorCabinet(5.3, 2.1), 3, 3.42, { side: 'back', in: [.86, .90] }); [1.6, 4.4].forEach(x => on(B, globeLight(), x, 6.2, { side: 'back', in: [.89, .93] }));
  const j = whirlpool(); j.position.set(W - 1.24, 0, 2.8); put(r, j, G, { in: [.76, .82], solid: 1 });
  on(Rr, smartToilet(), 7.24, 0, { in: [.82, .87], solid: 1 });
  [[2.26, 4.41], [6.68, 4.41], [6.28, 7.3]].forEach(([x, z]) => put(r, grp(cyl(.3, .05, M.white, x, CEIL - .03, z), cyl(.23, .02, M.bulb, x, CEIL - .06, z), cyl(.24, .02, M.wire, x, CEIL, z)), G, { in: [.87, .91], ceil: 1 }));
  { const g = grp(box(.95, .07, .95, M.white, 0, 0, 0, .03)); for (let i = 0; i < 7; i++) g.add(box(.75, .02, .035, M.dark, 0, -.015, -.33 + i * .11)); g.add(box(.7, .02, .7, M.mark, 0, .07, 0)); g.position.set(4.08, CEIL - .08, 5.25); put(r, g, G, { in: [.87, .91], ceil: 1 }); }
  const plate = (f, u, v, n, m = M.white) => on(f, grp(box(.24 + (n - 1) * .15, .38, .03, m, 0, -.19, .035, .01), ...Array.from({ length: n }, (_, i) => box(.09, .2, .03, m === M.white ? M.trim : M.white, (i - (n - 1) / 2) * .15, -.1, .055, .008))), u, v, { side: f.side, in: [.88, .92] });
  plate(L, D - 2.3, 4, 3); plate(L, D - .8, 4, 1); plate(Rr, 3.14, 4.22, 1, M.mark); plate(F, W - 8.46, 4, 1);
  base(L, dr[2] + .15, D - 1.85); base(F, 0, W - px - pw); base(Rr, 5.7, D); on(PT, box(pl, .42, .05, M.trim, 0, 0, .03, .01), pl / 2, 0, { in: [.90, .94] });

  /* dimensions exactly as written on A-7 */
  dimGroup = new THREE.Group(); G.add(dimGroup); const dm = new THREE.MeshBasicMaterial({ color: '#1f5fbd', depthTest: false, transparent: true });
  [[[0, D + 1.1], [W, D + 1.1], '9′ 6″', 1], [[W + 1.1, 0], [W + 1.1, D], '8′ 10″', 1], [[0, 2.3], [6, 2.3], 'Vanity 6′ 0″'], [[6.02, 1], [7.05, 1], '1′ 0″'], [[6.8, 0], [6.8, 5.58], 'Tub 5′ 7″'], [[4.52, 7.24], [6.97, 7.24], '2′ 5″ clear'], [[0, 5.5], [px, 5.5], 'Shower 4′ 2″'], [[-.75, sf], [-.75, D], '3′ 0″'], [[8.5, 5.58], [8.5, 7.24], '1′ 8″ to center']].forEach(([a, b, t, all]) => {
    const hx = a[1] === b[1], l = hx ? b[0] - a[0] : b[1] - a[1], g = new THREE.Group(), y = .3, bar = (sx, sz, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, .03, sz), dm); m.position.set(x, y, z); m.renderOrder = 20; g.add(m); };
    bar(hx ? l : .045, hx ? .045 : l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); [a, b].forEach(e => bar(hx ? .045 : .34, hx ? .34 : .045, e[0], e[1])); g.userData.all = all; dimGroup.add(g); dims.push({ g, all, t, at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2] });
  });
}

/* work-area outline for the whole-floor view */
const marks = Object.values(R).map(r => { const g = grp(), y = 4.36, z = .16; const f = new THREE.Mesh(new THREE.PlaneGeometry(r.W, r.D), M.ghost.clone()); f.material.opacity = .14; f.rotation.x = -Math.PI / 2; f.position.set(r.W / 2, y - .01, r.D / 2); g.add(f); [[r.W + z, z, r.W / 2, 0], [r.W + z, z, r.W / 2, r.D], [z, r.D, 0, r.D / 2], [z, r.D, r.W, r.D / 2]].forEach(a => { const m = new THREE.Mesh(new THREE.BoxGeometry(a[0], .03, a[1]), M.mark); m.position.set(a[2], y, a[3]); g.add(m); }); r.g.add(g); return g; });

/* ---------- finishes ---------- */
const pick = { wall: 0, floor: 0, paint: 0 };
function finish(k) {
  const o = FIN[k].opts[pick[k]], set = (m, col, map) => { m.color.set(col); if (m.map !== (map || null)) { m.map = map || null; m.needsUpdate = true; } };
  if (k === 'floor') { set(M.floorTile, o.map ? '#fff' : o.c, o.map); set(M.panTile, o.map ? '#fff' : o.c, o.map); M.floorGrout.color.set(o.g); tiled.filter(t => t.kind !== 'wall').forEach(t => { t.m.geometry.dispose(); t.m.geometry = t.kind === 'pan' ? tileGeo(t.rect, .1667, .1667, t.holes) : tileGeo(t.rect, o.tw, o.th, t.holes); }); }
  if (k === 'wall') { set(M.wallTile, o.map ? '#fff' : o.c, o.map); M.wallTile.roughness = o.r; M.wallGrout.color.set(o.g); tiled.filter(t => t.kind === 'wall').forEach(t => { t.m.geometry.dispose(); t.m.geometry = tileGeo(t.rect, o.tw, o.th, t.holes, o.off); }); }
  if (k === 'vanity') set(M.vanity, o.map ? '#fff' : o.c, o.map);
  if (k === 'metal') { M.metal.color.set(o.c); M.metal.roughness = o.r; M.metal.metalness = o.m; }
  if (k === 'paint') M.paint.color.set(o.c);
}
Object.keys(FIN).forEach(finish);
/* ---------- the timeline ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - t) ** 3, eio = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
/* view = {mode:'over'|'orbit'|'walk', active, cut:{side:true}} */
function pose(p, view) {
  bathDoor.visible = view.mode !== 'orbit' || !view.cut.left; bathDoor.rotation.y = view.tab === 'shower' ? Math.PI / 2 : .02;
  for (const i of items) {
    const a = i.in ? clamp((p - i.in[0]) / (i.in[1] - i.in[0])) : 1, b = i.out ? clamp((p - i.out[0]) / (i.out[1] - i.out[0])) : 0, id = i.r.id;
    let vis = a > 0 && b < 1 && (!i.opt || i.opt === doorOpt); const live = vis;
    if (view.mode === 'orbit') { if (id === view.active) { if (i.side && view.cut[i.side]) vis = false; } else if (i.side && id !== 'patio') vis = false; if (i.hideCut && id === view.active && !view.cut[i.hideCut]) vis = vis; }
    if (view.mode === 'over' && i.side || view.mode === 'orbit' && i.not === view.tab) vis = false;
    if (i.ceil && view.mode !== 'walk' && view.tab !== 'power') vis = false;
    i.live = live; i.o.visible = vis; if (!vis) continue;
    const o = i.o;
    if (i.fx === 'tiles') { const n = o.geometry.userData.tiles || 0; o.geometry.setDrawRange(0, Math.round(n * (i.out ? 1 - b : a)) * 30); }
    else if (i.fx === 'grow' || i.fx === 'draw') { const s = Math.max(.001, i.out && !i.in ? 1 - b : i.fx === 'draw' ? 1 : ease(a)); if (i.fx === 'draw') { const g = o.children[0].geometry; g.setDrawRange(0, Math.floor(g.index.count / 60 * a) * 60); } else o.scale.y = s; }
    else if (i.fx !== 'cut') { const e = ease(a), q = b * b; o.position.y = i.y + (1 - e) * 8 + q * 9; o.scale.setScalar(Math.max(.001, Math.min(1, a / .2, (1 - b) / .2))); }
  }
}
function poseWalls(p, view, k) { // k = how far to move toward the wanted height this frame
  let moving = false;
  for (const q of walls) {
    let H = CEIL;
    if (view.mode === 'over') H = 4.4;
    if (view.mode === 'orbit') { const s = q.tags[view.active]; H = s && !view.cut[s] ? CEIL : view.active === 'patio' && !s ? 1.2 : .22; }
    q.H = q.H < 0 ? H : Math.abs(H - q.H) < .02 ? H : (moving = true, q.H + (H - q.H) * k);
    const on = !q.when || (q.when === 'before' ? p < .24 : p >= .24), top = Math.min(q.hi, q.H);
    q.m.visible = on && top > q.lo + .01; if (q.m.visible) { q.m.scale.y = top - q.lo; q.m.position.y = q.lo + (top - q.lo) / 2; }
  }
  return moving;
}
