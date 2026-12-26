/* house.js: the house from the measured plan, the four work areas, and the build timeline.
   Plan pixels (page 2 of the floor plan) convert to feet at 21.83 px/ft. Plan right = +X, plan down = +Z. */
const S = 21.83, X = px => (px - 760) / S, Z = py => (py - 1000) / S, CEIL = 8.04;
const scene = new THREE.Scene(), items = [], walls = [], solids = [], ceilings = [];

/* ---------- walls ---------- */
/* w([x0,y0,x1,y1], [[from,to,sill,head]...], {room:side,...}, when) ; from/to run along the long axis, in plan px */
function w(r, op = [], tags = {}, when) {
  const [x0, y0, x1, y1] = r, hor = x1 - x0 > y1 - y0, a = hor ? x0 : y0, b = hor ? x1 : y1, out = [];
  let c = a; op = [...op].sort((p, q) => p[0] - q[0]);
  op.forEach(o => { if (o[0] > c) out.push([c, o[0], 0, CEIL]); if (o[2] > 0) out.push([o[0], o[1], 0, o[2]]); if (o[3] < CEIL) out.push([o[0], o[1], o[3], CEIL]); c = o[1]; });
  if (c < b) out.push([c, b, 0, CEIL]);
  out.forEach(([p, q, lo, hi]) => {
    const A = hor ? [X(p), Z(y0), X(q), Z(y1)] : [X(x0), Z(p), X(x1), Z(q)];
    const m = new THREE.Mesh(new THREE.BoxGeometry(A[2] - A[0], 1, A[3] - A[1]), [M.core, M.core, M.cap, M.core, M.core, M.core]);
    m.position.set((A[0] + A[2]) / 2, 0, (A[1] + A[3]) / 2); m.castShadow = m.receiveShadow = true; scene.add(m);
    walls.push({ m, lo, hi, tags, when, H: -1, box: A });
  });
}
const DOOR = [0, 6.7], WIN = [2.6, 6.6];
w([396, 449, 801, 467], [[467, 575, ...WIN], [648, 691, ...DOOR], [715, 780, ...DOOR]]);
w([396, 467, 414, 952], [[482, 541, ...WIN], [677, 741, ...WIN], [812, 890, ...WIN]]);
w([414, 745, 447, 754]); w([581, 745, 796, 754]); w([584, 754, 592, 823]);
w([414, 944, 592, 953], [[420, 520, 1, 6.7], [527, 583, ...DOOR]]); w([584, 953, 592, 1035]);
w([796, 440, 804, 750], [[625, 680, ...DOOR]]); w([790, 754, 798, 922]);
w([592, 1026, 763, 1035], [[656, 758, 3.5, 6.4]], { patio: 'back' });
w([804, 382, 900, 399]); w([796, 399, 804, 440]); w([883, 399, 890, 592], [[449, 497, ...DOOR]]); w([804, 530, 883, 538]); w([890, 435, 938, 442]);
w([928, 288, 1171, 306], [[970, 1063, ...WIN]]); w([938, 306, 946, 442]); w([1152, 306, 1171, 590], [[509, 571, ...WIN]]);
w([866, 592, 985, 597.8], [[897, 952, ...DOOR]]);
w([883, 667, 975, 675]); w([883, 675, 891, 1030], [[757, 813, ...DOOR]]); w([891, 744, 920, 752]); w([992, 744, 1037, 752]);
w([890, 965, 1064, 972], [[915, 1040, ...DOOR]]); w([1064, 965, 1071, 1030]); w([890, 1026, 1152, 1034]);
w([1152, 754.2, 1171, 1471], [[920, 1015, ...WIN], [1330, 1465, 4.6, 7]]);
w([747, 1052, 763, 1130]); w([755, 1130, 763, 1365], [[1130, 1208, ...WIN], [1215, 1273, ...DOOR]]); w([581, 1283, 755, 1291]);
w([575, 1291, 593, 1634]); w([593, 1360, 849, 1368], [[597, 730, ...DOOR], [772, 828, ...DOOR]]); w([849, 1365, 857, 1471]);
w([575, 1634, 849, 1650], [[622, 806, .3, 6.8]]);
/* hallway bath */
w([985, 592, 1152, 597.8], [], { hall: 'left' }); w([1154.2, 590, 1171, 754.2], [[604, 661, 3.7, 6.6]], { hall: 'back' }); w([1045, 746.2, 1154.2, 752], [], { hall: 'right' });
w([977, 597.8, 982.8, 675], [[607, 658, ...DOOR]], { hall: 'front' }); w([982.8, 668.6, 1040, 675], [], { hall: 'right' }); w([1037, 675, 1042.8, 752], [], { hall: 'front' });
/* master bath + laundry (they share a wall) */
w([849, 1471, 1019, 1477.8], [], { master: 'left' }); w([849, 1636.2, 1016, 1650], [[946, 999, 4.4, 6.5]], { master: 'right' });
w([849, 1477.8, 854.3, 1636.2], [[1513.6, 1569, ...DOOR]], { master: 'front' }, 'before'); w([849, 1477.8, 854.3, 1636.2], [[1538.5, 1594.4, ...DOOR]], { master: 'front' }, 'after');
w([1015.2, 1477.8, 1018.8, 1636.2], [], { master: 'back', laundry: 'right' });
w([1019, 1471, 1156.2, 1477.8], [[1067.4, 1140.9, ...DOOR]], { laundry: 'front' }, 'before'); w([1019, 1471, 1156.2, 1477.8], [[1068, 1122.6, ...DOOR]], { laundry: 'front' }, 'after');
w([1156.2, 1471, 1171, 1650], [], { laundry: 'left' }); w([1016, 1636.2, 1156.2, 1650], [[1066.7, 1112.5, 4.6, 6.3]], { laundry: 'back' });

/* ---------- ground, floors, ceilings, furniture for scale ---------- */
function slab(px, y, t, mat, sh) { const b = box(X(px[2]) - X(px[0]), t, Z(px[3]) - Z(px[1]), mat, (X(px[0]) + X(px[2])) / 2, y, (Z(px[1]) + Z(px[3])) / 2); b.castShadow = !!sh; scene.add(b); return b; }
const ground = new THREE.Mesh(new THREE.CircleGeometry(170, 64), M.ground); ground.rotation.x = -Math.PI / 2; ground.position.y = -.75; ground.receiveShadow = true; scene.add(ground);
[[396, 449, 890, 1035], [796, 382, 940, 449], [890, 435, 1171, 1035], [928, 288, 1171, 435], [755, 1035, 1171, 1650], [575, 1283, 755, 1650]].forEach(r => {
  slab(r, -.7, .62, M.houseFloor); const c = slab(r, CEIL + .001, .15, M.white, true); c.visible = false; ceilings.push(c);
});
slab([370, 953, 755, 1283], -.7, .6, M.patio); slab([368, 1035, 372, 1125], -.1, 5.6, M.fence); slab([368, 1190, 372, 1268], -.1, 5.6, M.fence); slab([368, 1265, 590, 1269], -.1, 5.6, M.fence);
[[623, 676, 795, 744, 1.5], [623, 722, 795, 744, 2.7], [502, 518, 579, 682, 2.5], [984, 324, 1150, 443, 1.9], [1003, 754, 1150, 846, 1.9], [597, 1431, 763, 1553, 1.9], [597, 1431, 602, 1553, 3.6],
[859, 1204, 899, 1469, 1.5], [859, 1204, 872, 1469, 2.7], [899, 1424, 1058, 1469, 1.5], [899, 1456, 1058, 1469, 2.7], [596, 755, 676, 826, 5.8], [676, 755, 790, 800, 3], [745, 800, 789, 916, 3], [598, 976, 763, 1025, 3], [414, 855, 486, 942, 2.5], [1125, 1148, 1151, 1295, 4], [414, 585, 432, 660, 4]]
  .forEach(r => { const b = slab(r, -.08, r[4], M.furn, true); solids.push({ o: b }); });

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

/* 1. hallway bath ------------------------------------------------ */
{
  const r = room('hall', 1152, 600, -Math.PI / 2, 6.625, 7.646, 7.98), { W, D } = r, tx = W - 2.66, tz = 4.896, ex = 3.042;
  const L = face(r, 'left', 0, D, 0, -1, D), B = face(r, 'back', 0, 0, 1, 0, W), Rr = face(r, 'right', W, 0, 0, 1, tz), Rt = face(r, 'ret', W, tz, -1, 0, W - ex, 'front'), E = face(r, 'entry', ex, tz, 0, 1, D - tz, 'right'), F = face(r, 'front', ex, D, -1, 0, ex), fl = floorFace(r);
  const win = [.18, 3.7, 2.79, 6.6], dr = [.38, 0, 2.72, 6.7], miss = [ex, 0, W, D - tz];
  skin(L, [], [], M.oldPaint); skin(B, [win], [win], M.oldPaint); skin(Rr, [], [], M.oldPaint); skin(Rt, [], [], M.oldPaint); skin(E, [], [], M.oldPaint); skin(F, [dr], [dr], M.oldPaint);
  subfloor(fl, [0, 0, W, D], [miss]); oldFloor(fl, [0, 0, tx, D], [miss], 1, M.vinyl, M.oldGrout); newTile(fl, 'floor', [0, 0, tx, D], [miss], [.62, .70]);
  on(B, grp(windowUnit(2.61, 2.9, 0, .85), casing(2.61, 2.9, 0, M.trim, .2, true)), 1.485, 3.7, { side: 'back' });
  const bl = grp(box(2.75, .2, .2, M.white, 0, 1.75, .12)); for (let i = 0; i < 13; i++) { const s = box(2.7, .015, .16, M.white, 0, i * .135, .12); s.rotation.x = .5; bl.add(s); } on(B, bl, 1.485, 4.75, { side: 'back', out: D1 });
  on(F, casing(2.34, 6.7, 0, M.trim), 1.55, 0, { side: 'front' });
  const leaf = doorLeaf(2.3, 6.65, M.trim, true); leaf.position.set(2.62, .02, D - .02); leaf.rotation.y = Math.PI / 2 - .06; put(r, leaf, r.g, { side: 'front' });
  // today
  const tub = grp(slabHole(2.66, 4.88, .12, 0, 0, 1.02, 2.1, 5, M.china, 1.28), loft([{ y: 1.39, a: 1.03, b: 2.11, n: 5 }, { y: 1.1, a: .96, b: 2.0, n: 4.5 }, { y: .35, a: .82, b: 1.75, n: 4 }, { y: .25, a: .6, b: 1.4, n: 4 }], M.china, { capTop: true }), box(.1, 1.3, 4.88, M.china, -1.28, 0, 0, .03));
  tub.position.set(tx + 1.33, 0, tz / 2); put(r, tub, r.g, { out: D2, solid: 1 });
  const slid = grp(box(.16, .14, 4.86, M.chrome, 0, 4.6, 0), box(.16, .08, 4.86, M.chrome, 0, 0, 0), box(.12, 4.7, .08, M.chrome, 0, 0, -2.4), box(.12, 4.7, .08, M.chrome, 0, 0, 2.4));
  [[-1.15, -.04], [1.15, .04]].forEach(([z, x]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(.03, 4.5, 2.5), M.obscure); p.position.set(x, 2.33, z); slid.add(p, box(.05, 4.5, .08, M.chrome, x, .08, z - 1.24), box(.05, 4.5, .08, M.chrome, x, .08, z + 1.24)); }); slid.add(box(.08, .16, 2.3, M.chrome, -.14, 1.9, -1.15));
  slid.position.set(tx + .12, 1.4, tz / 2); put(r, slid, r.g, { out: D1 });
  [[Rr, [0, 1.4, tz, 6.4]], [B, [tx, 1.4, W, 6.4]], [Rt, [0, 1.4, 2.66, 6.4]]].forEach(([f, q]) => { const g = sheet(q, [], M.whiteGrout); g.position.z = .015; put(r, g, f.o, { side: f.side, out: D3, fx: 'cut' }); const m = new THREE.Mesh(tileGeo(q, .355, .355), M.oldWhite); m.position.z = .016; put(r, m, f.o, { side: f.side, out: D2, fx: 'tiles' }); });
  const v = grp(box(2, 2.35, 1.0, M.oldWhite, -.75, 0, .5), box(1.5, 2.35, 1.55, M.oldWhite, .98, 0, .78), box(2.02, .1, 1.05, M.white, -.74, 2.35, .53), slabHole(1.56, 1.62, .1, 0, .84, .6, .46, 2, M.white, 2.35, 1), basinOld(0, .84, 2.45, .72, .57));
  v.children[3].position.x = .98; v.children[4].position.x = .98; v.children[4].traverse(o => o.castShadow = false); [-1.25, -.3].forEach(x => { v.add(box(.85, 1.35, .03, M.white, x, .25, 1.01, .01), box(.85, .45, .03, M.white, x, 1.75, 1.01, .01), cyl(.045, .06, M.dark, x, 1.97, 1.05, 'z')); }); v.add(box(1.3, 1.8, .03, M.white, .98, .25, 1.56, .01));
  const fo = faucet(M.chrome, .5, .45); fo.position.set(.98, 2.5, .22); v.add(fo); on(L, v, 3.34, 0, { out: D2, solid: 1 });
  on(L, reflect(3.9, 3, 0, 0, .03), 3.1, 3.1, { side: 'left', out: D1 }); on(L, box(3, .35, .4, M.oldBulb, 0, 0, .2, .08), 3.2, 6.75, { side: 'left', out: D1 });
  on(L, toilet(true), 6.3, 0, { out: D2, solid: 1 });
  // rough-in
  pipes(r, [.30, .42], [[[[W - .4, .07, 2.4], [2.2, .07, 2.4], [1.1, .07, 2.6], [1.1, .07, 1.3]], M.drain, .12], [[[.06, .07, 4.3], [1.1, .07, 4.0], [1.1, .07, 2.6]], M.drain, .07],
    [[[.02, 1.8, 1.3], [.02, 1.8, 4.6], [.02, 2.1, 4.6]], M.pex2], [[[.02, 1.6, 3], [.02, 1.6, 4.3], [.02, 2.1, 4.3]], M.pex1], [[[5.3, .4, tz - .02], [5.3, 6.7, tz - .02]], M.pex2], [[[5.15, .4, tz - .02], [5.15, 3.8, tz - .02]], M.pex1]]);
  // new: tub and shower stay in the same alcove
  newTile(Rr, 'wall', [0, 0, tz, r.H], [], [.55, .63]); newTile(B, 'wall', [tx, 0, W, r.H], [], [.58, .66]); newTile(Rt, 'wall', [0, 0, 2.66, r.H], [], [.58, .66]);
  const tubNew = grp(slabHole(2.66, 4.88, .12, 0, 0, 1.02, 2.1, 5, M.china, 1.28), loft([{ y: 1.39, a: 1.03, b: 2.11, n: 5 }, { y: 1.1, a: .96, b: 2.0, n: 4.5 }, { y: .35, a: .82, b: 1.75, n: 4 }, { y: .25, a: .6, b: 1.4, n: 4 }], M.china, { capTop: true }), box(.1, 1.3, 4.88, M.china, -1.28, 0, 0, .03));
  tubNew.position.set(tx + 1.33, 0, tz / 2); put(r, tubNew, r.g, { in: [.78, .84], solid: 1 });
  const g = showerGlass(tz - .06, 5.2, 1, 2.35); g.rotation.y = -Math.PI / 2; g.position.set(tx, 1.32, tz / 2); put(r, g, r.g, { in: [.91, .96], solid: 1 });
  on(Rt, showerSet(), 1.33, 0, { side: 'front', in: [.86, .90] });
  on(L, vanityNew(3.4, 1.55), 3.34, 0, { in: [.78, .84], solid: 1 }); on(L, toilet(), 6.3, 0, { in: [.82, .87], solid: 1 });
  on(L, mirrorNew(2.8, 2.9), 3.34, 3.5, { side: 'left', in: [.87, .91] }); on(L, lightBar(2.2), 3.34, 6.8, { side: 'left', in: [.89, .93] });
  base(L, 0, 1.6); base(L, 5.1, D); base(B, 0, tx - .2); base(E, 0, D - tz); base(Rt, 2.85, W - ex);
}
/* 2. master bath ------------------------------------------------- */
{
  const r = room('master', 1013, 1480, -Math.PI / 2, 7.042, 7.167, CEIL), { W, D } = r, sw = 2.667, sl = 5;
  const L = face(r, 'left', 0, D, 0, -1, D), B = face(r, 'back', 0, 0, 1, 0, W), Rr = face(r, 'right', W, 0, 0, 1, D), F = face(r, 'front', W, D, -1, 0, W), fl = floorFace(r);
  const win = [.64, 4.4, 3.07, 6.5], d0 = [2.96, 0, 5.5, 6.7], d1 = [1.8, 0, 4.36, 6.7], P = M.oldPaintWarm;
  skin(L, [], [], P); skin(B, [], [], P); skin(Rr, [win], [win], P); skin(F, [d0], [d1], P);
  subfloor(fl, [0, 0, W, D], []); oldFloor(fl, [0, 0, W, D], [], .708, M.oldTile, M.oldGrout); newTile(fl, 'floor', [0, 0, W, D], [[0, D - sl, sw, D]], [.62, .70]);
  on(Rr, grp(windowUnit(2.43, 2.1, 0, .72), casing(2.43, 2.1, 0, M.trim, .16, true)), 1.855, 4.4, { side: 'right' });
  on(F, casing(2.54, 6.7, 0, M.trim), 4.23, 0, { side: 'front', out: D2 }); on(F, casing(2.56, 6.7, 0, M.trim), 3.08, 0, { side: 'front', in: [.80, .84] });
  const a = doorLeaf(2.5, 6.65, M.trim, true); a.position.set(4.06, .02, D - .03); a.rotation.y = Math.PI / 2; put(r, a, r.g, { side: 'front', out: D1 });
  const b = doorLeaf(2.5, 6.65, M.trim); b.position.set(2.7, .02, D + .3); b.rotation.y = -Math.PI / 2 + .12; put(r, b, r.g, { side: 'front', in: [.84, .88] });
  on(F, casing(2.56, 6.7, 0, M.trim), 3.08, 0, { z: -.36, in: [.80, .84], side: 'front' });
  // today: tiled stall just inside the door, long laminate vanity
  const s0 = D - 3.25, st = grp(box(.3, CEIL, 3.25, P, 4.35, 0, D - 1.625), box(.75, 6.9, .3, M.speck, 4.575, 0, s0 + .15), box(.35, 6.9, .3, M.speck, W - .175, 0, s0 + .15), box(W - 4.2, .6, .3, M.speck, (W + 4.2) / 2, 6.3, s0 + .15), box(W - 4.2, CEIL - 6.9, .28, P, (W + 4.2) / 2, 6.9, s0 + .155), box(W - 4.2, .5, .34, M.speck, (W + 4.2) / 2, 0, s0 + .15),
    box(.05, 6.9, 2.95, M.speck, 4.53, 0, D - 1.475), box(.05, 6.9, 2.95, M.speck, W - .02, 0, D - 1.475), box(W - 4.5, 6.9, .05, M.speck, (W + 4.5) / 2, 0, D - .03), box(W - 4.5, .1, 2.95, M.speck, (W + 4.5) / 2, 0, D - 1.475));
  st.add(box(1.7, 5.2, .06, M.smoked, 5.82, .5, s0 + .1), box(.07, 5.3, .1, M.chrome, 4.98, .5, s0 + .1), box(.07, 5.3, .1, M.chrome, 6.66, .5, s0 + .1), box(1.75, .07, .1, M.chrome, 5.82, 5.72, s0 + .1), box(.12, .35, .1, M.white, 6.45, 3, s0 + .02));
  put(r, st, r.g, { out: [.10, .21], solid: 1 });
  const v = grp(box(D - .1, 2.3, 1.5, M.oldWhite, 0, .15, .75), box(D - .1, .15, 1.3, M.dark, 0, 0, .65), slabHole(D - .05, 1.66, .13, 2.0, .83, .62, .46, 2, M.laminate, 2.45, 1), box(D - .05, .35, .07, M.laminate, 0, 2.58, .04), basinOld(2.0, .83, 2.58, .74, .57));
  for (let i = 0; i < 5; i++) { const x = -2.8 + i * 1.4; if (i % 2) [0, 1, 2].forEach(k => v.add(box(1.3, .62, .03, M.white, x, .3 + k * .68, 1.51, .01), cyl(.045, .06, M.white, x, .6 + k * .68, 1.55, 'z'))); else v.add(box(1.3, 2, .03, M.white, x, .3, 1.51, .01), cyl(.045, .06, M.white, x + .5, 1.6, 1.55, 'z')); }
  const f0 = faucet(M.chrome, .4, .42); f0.position.set(2.0, 2.63, .22); v.add(f0); on(L, v, D / 2, 0, { out: D2, solid: 1 });
  on(L, reflect(D - .3, 2.9, 0, 0, .03), D / 2 + .1, 3, { side: 'left', out: D1 }); on(L, box(4.2, .55, .4, M.oldBulb, 0, 0, .2, .06), 3.2, 6.5, { side: 'left', out: D1 });
  on(B, toilet(true), 5.83, 0, { out: D2, solid: 1 });
  [L, B, Rr, F].forEach(f => on(f, box(f.len, .2, .1, M.trim, 0, 0, .05), f.len / 2, CEIL - .21, { side: f.side, out: D3 }));
  const wd = grp(box(1.7, 6.2, 2.75, M.white, 0, 0, 0), box(.03, 6, .02, M.whiteGrout, .86, .1, 0), box(.05, .6, .06, M.chrome, .88, 2.9, -.12), box(.05, .6, .06, M.chrome, .88, 2.9, .12)); wd.rotation.y = -Math.PI / 2; wd.position.set(5.6, -.06, D + 1.25); put(r, wd, r.g, { out: D1, solid: 1, hideCut: 'front' });
  // rough-in
  pipes(r, [.30, .42], [[[[1.33, .07, 2.5], [3.5, .07, 1.6], [5.83, .07, 1.1]], M.drain, .12], [[[W - .1, .07, D - 1.25], [6.2, .07, 3], [5.83, .07, 1.1]], M.drain, .07],
    [[[1.25, 6.7, .02], [1.25, .5, .02], [5.4, .5, .02], [5.4, .9, .02]], M.pex2], [[[1.42, 3.8, .02], [1.42, .7, .02], [W - .02, .7, .04], [W - .02, .7, D - 1.4], [W - .02, 2, D - 1.4]], M.pex1], [[[5.4, .5, .02], [W - .03, .5, .04], [W - .03, .5, D - 1.1], [W - .03, 2, D - 1.1]], M.pex2]]);
  // new
  newTile(fl, 'pan', [0, D - sl, sw, D], [], [.60, .64]); newTile(L, 'wall', [D - sl, 0, D, CEIL], [], [.55, .64]); newTile(B, 'wall', [0, 0, sw, CEIL], [], [.58, .66]);
  curb(r, sw - .17, 0, sw + .17, sl + .17); curb(r, 0, sl - .17, sw + .17, sl + .17); drain(r, 1.33, 2.5);
  const g = showerGlass(sl - .06, 6.2, 1, 2.3); g.rotation.y = -Math.PI / 2; g.position.set(sw, .37, sl / 2); put(r, g, r.g, { in: [.91, .96], solid: 1 });
  const g2 = grp(glassPane(sw - .04, 6.2, 0, 0, 0), box(sw, .07, .06, M.metal, 0, 6.2, 0, .02), box(sw, .035, .07, M.metal, 0, 0, 0)); g2.position.set(sw / 2, .37, sl); put(r, g2, r.g, { in: [.90, .95], solid: 1 });
  on(B, showerSet(), 1.33, 0, { side: 'back', in: [.86, .90] });
  on(Rr, vanityNew(2.5, 1.75), D - 1.27, 0, { in: [.78, .84], solid: 1 }); on(B, toilet(), 5.83, 0, { in: [.82, .87], solid: 1 });
  on(Rr, mirrorNew(2.1, 2.9), D - 1.27, 3.5, { side: 'right', in: [.87, .91] }); on(Rr, lightBar(1.8), D - 1.27, 6.8, { side: 'right', in: [.89, .93] });
  base(L, 0, D - sl - .2); base(B, sw + .2, W); base(Rr, 0, D - 2.55); base(F, 4.65, W);
}
/* 3. laundry room to full bath ------------------------------------ */
{
  const r = room('laundry', 1154, 1634, Math.PI, 6.104, 7.0625, CEIL), { W, D } = r, sd = 3;
  const L = face(r, 'left', 0, D, 0, -1, D), B = face(r, 'back', 0, 0, 1, 0, W), Rr = face(r, 'right', W, 0, 0, 1, D), F = face(r, 'front', W, D, -1, 0, W), fl = floorFace(r);
  const win = [1.9, 4.6, 4.0, 6.3], d0 = [2.13, 0, 5.5, 6.7], d1 = [2.16, 0, 4.66, 6.7], P = M.oldPaintWarm;
  skin(L, [], [], P); skin(B, [win], [win], P); skin(Rr, [], [], P); skin(F, [d0], [d1], P);
  subfloor(fl, [0, 0, W, D], []); oldFloor(fl, [0, 0, W, D], [], 1, M.laundryTile, M.laundryGrout); newTile(fl, 'floor', [0, 0, W, D - sd], [], [.62, .70]);
  on(B, windowUnit(2.1, 1.7, 0, .72), 2.95, 4.6, { side: 'back' }); on(B, casing(2.1, 1.7, 0, M.trim, .15, true), 2.95, 4.6, { side: 'back', out: D2 });
  on(F, casing(3.37, 6.7, 0, M.trim), 3.815, 0, { z: -.42, side: 'front', out: D2 }); [0, -.42].forEach(z => on(F, casing(2.5, 6.7, 0, M.trim), 3.41, 0, { z, side: 'front', in: [.80, .84] }));
  [[.62, -.12], [3.95, .12]].forEach(([x, a]) => { const l = grp(); [0, 1].forEach(k => { const o = grp(box(.05, 6.5, .1, M.white, 0, 0, .05), box(.05, 6.5, .1, M.white, 0, 0, .8), box(.05, .2, .8, M.white, 0, 0, .42), box(.05, .2, .8, M.white, 0, 6.3, .42), box(.05, .2, .8, M.white, 0, 3, .42)); for (let i = 0; i < 34; i++) { const s = box(.02, .15, .68, M.white, 0, .25 + i * .178, .425); s.rotation.z = .5; s.castShadow = false; o.add(s); } o.position.x = k * .1 * Math.sign(a); l.add(o); }); l.position.set(x, 0, D + .35); l.rotation.y = a * 2; put(r, l, r.g, { side: 'front', out: D1 }); });
  const lf = doorLeaf(2.45, 6.65, M.trim); lf.position.set(1.46, .02, D + .36); lf.rotation.y = -Math.PI / 2 + .1; put(r, lf, r.g, { side: 'front', in: [.84, .88] });
  // today
  on(B, appliance(2.25, 3.6, 2.2, M.appliance, 'dryer'), 1.45, 0, { z: .25, out: D1, solid: 1 }); on(B, appliance(2.4, 5.5, 2.3, M.appliance, 'fridge'), 3.95, 0, { z: .15, out: D1, solid: 1 });
  on(Rr, appliance(2.25, 3.6, 2.25, M.navy, 'washer'), 4.75, 0, { z: .1, out: D1, solid: 1 });
  const cb = grp(box(D - .1, 2.3, 1, M.oldWhite, 0, 0, .5)); for (let i = 0; i < 4; i++) cb.add(box(1.68, 2.15, .03, M.white, -2.62 + i * 1.745, .07, 1.01, .01), cyl(.035, .06, M.chrome, -2.62 + i * 1.745 + (i % 2 ? -.7 : .7), .3, 1.05, 'z')); on(Rr, cb, D / 2, 5.6, { side: 'right', out: D2 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.55, 28, 12, 0, 7, Math.PI / 2, Math.PI / 2), M.oldBulb); dome.scale.y = .55; dome.position.set(3, CEIL - .12, 3.6); put(r, grp(dome, cyl(.58, .1, M.chrome, 3, CEIL - .07, 3.6)), r.g, { out: D1, ceil: 1 });
  // rough-in
  pipes(r, [.30, .42], [[[[3.05, .07, 1.5], [4.6, .07, 3], [4.9, .07, 4.3]], M.drain, .12], [[[.08, .07, 4.9], [2.5, .07, 4.7], [4.9, .07, 4.3]], M.drain, .07],
    [[[W - .02, 6.7, 1.42], [W - .02, .5, 1.42], [W - .02, .5, 3.9], [W - .02, .9, 3.9]], M.pex2], [[[W - .02, 3.8, 1.58], [W - .02, .7, 1.58], [W - .04, .7, .02], [.03, .7, .02], [.02, .7, 4.7], [.02, 2, 4.7]], M.pex1], [[[W - .02, .5, 1.42], [W - .04, .5, .03], [.04, .5, .03], [.03, .5, 5.05], [.03, 2, 5.05]], M.pex2]]);
  // new
  newTile(fl, 'pan', [0, D - sd, W, D], [], [.60, .64]); newTile(B, 'wall', [0, 0, W, CEIL], [win], [.55, .64]); newTile(L, 'wall', [D - sd, 0, D, CEIL], [], [.58, .66]); newTile(Rr, 'wall', [0, 0, sd, CEIL], [], [.58, .66]);
  curb(r, 0, sd - .17, W, sd + .17); drain(r, W / 2, 1.5);
  const g = showerGlass(W - .06, 6.2, -1, 2.3); g.position.set(W / 2, .37, sd); put(r, g, r.g, { in: [.91, .96], solid: 1 });
  on(Rr, showerSet(), 1.5, 0, { side: 'right', in: [.86, .90] });
  on(L, vanityNew(3, 1.5), D - 4.89, 0, { in: [.78, .84], solid: 1 }); on(Rr, toilet(), 4.3, 0, { in: [.82, .87], solid: 1 });
  on(L, mirrorNew(2.5, 2.9), D - 4.89, 3.5, { side: 'left', in: [.87, .91] }); on(L, lightBar(2), D - 4.89, 6.8, { side: 'left', in: [.89, .93] });
  base(L, 0, .65); base(L, 3.7, D - sd - .2); base(Rr, sd + .2, D); base(F, 0, 1.88); base(F, 4.95, W);
}
/* 4. patio laundry cover ------------------------------------------ */
{
  const r = room('patio', 640, 1035, 0, 5, 3, 8.75), K = face(r, 'back', 0, 0, 1, 0, 5.63);
  on(K, grp(windowUnit(4.66, 2.9, 0, .4, M.white, M.frost), casing(4.66, 2.9, 0, M.trim, .16, true)), 3.06, 3.5, {});
  const G = r.g;
  [[4.96, .06, 0, 0], [0, 0, 4.1, 0], [0, 4.22, 4.9, 1]].forEach(([a, b, c, k], i) => { if (i === 1) { const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .05, 4.2), M.ghost); m.position.set(-.1, -.06, 2.1); G.add(m); } if (i === 2) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, .05, .18), M.ghost); m.position.set(2.45, -.06, 4.2); G.add(m); } });
  put(r, box(5.3, .18, 3.3, M.patio, 2.5, -.1, 1.55), G, { in: [.26, .34], fx: 'grow' });
  pipes(r, [.34, .44], [[[[1.1, 3.1, .06], [1.1, 2.6, .06], [.2, 2.6, .06], [.2, .1, .06]], M.pex2], [[[1.35, 3.1, .06], [1.35, 2.4, .06], [.35, 2.4, .06], [.35, .1, .06]], M.pex1], [[[.75, 3.0, .08], [.75, .1, .08]], M.drain, .08]]);
  const frame = h => { const g = grp(); [[.06, .06], [4.94, .06], [.06, 2.94], [4.94, 2.94], [2.5, 2.94]].forEach(([x, z]) => g.add(box(.14, h - z * .13, .14, M.stud, x, 0, z))); g.add(box(5, .14, .14, M.stud, 2.5, h - .52, 2.94), box(5, .14, .14, M.stud, 2.5, h - .14, .06)); return g; };
  const cover = (h, opt) => {
    put(r, frame(h), G, { in: [.40, .50], opt });
    const s = grp(), sideShape = new THREE.Shape([[0, 0], [3, 0], [3, h - .4], [0, h]].map(a => new THREE.Vector2(...a)));
    [0, 5].forEach(x => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sideShape, { depth: .08, bevelEnabled: false }), M.cedar); m.rotation.y = -Math.PI / 2; m.position.x = x + (x ? .06 : .02); m.castShadow = m.receiveShadow = true; s.add(m); });
    put(r, s, G, { in: [.50, .62], solid: 1, opt }); s.children.forEach(c => c.material.map && (c.geometry.attributes.uv.needsUpdate = true));
    const rf = box(5.6, .12, 3.75, M.roof, 2.5, 0, 0); rf.rotation.x = Math.atan(.4 / 3); rf.position.set(2.5, h - .14, 1.62); put(r, rf, G, { in: [.62, .70], opt });
    const dh = h - .52; [[.08, 1, 1.75], [4.92, -1, 1.75]].forEach(([x, k, a]) => { const d = grp(); [0, 1].forEach(j => { const p = grp(box(1.18, dh, .08, M.cedar, .59, 0, 0, .01)); for (let i = 0; i < 4; i++) p.add(box(.015, dh - .1, .01, M.dark, .2 + i * .28, .05, .045)); p.position.set(0, .03, 0); if (j) { p.position.set(1.18 * Math.cos(a), .03, 1.18 * Math.sin(a)); p.rotation.y = -(a - Math.PI + .5) ; } else p.rotation.y = -a; d.add(p); }); d.scale.x = k; d.position.set(x, 0, 3.02); put(r, d, G, { in: [.90, .97], opt }); });
  };
  cover(6.9, 'tall'); cover(3.55, 'low');
  const wa = appliance(2.25, 3.6, 2.25, M.navy, 'washer'); wa.position.set(1.3, .06, .2); put(r, wa, G, { in: [.76, .82], opt: 'tall', solid: 1 });
  const dy = appliance(2.25, 3.6, 2.2, M.appliance, 'dryer'); dy.position.set(3.7, .06, .2); put(r, dy, G, { in: [.80, .86], opt: 'tall', solid: 1 });
  [1.3, 3.7].forEach((x, i) => { const g = grp(box(2.25, 2.85, 2.2, M.appliance, 0, 0, 1.1, .05), cyl(.7, .06, M.chrome, 0, 1.35, 2.22, 'z', 40), cyl(.56, .08, M.dark, 0, 1.35, 2.23, 'z', 40), box(1.2, .22, .03, M.dark, .2, 2.5, 2.21, .01)); g.position.set(x, .06, .2); put(r, g, G, { in: [.76 + i * .04, .82 + i * .04], opt: 'low', solid: 1 }); });
}

/* work-area outlines for the whole-house view */
const marks = Object.values(R).map(r => { const g = grp(), pat = r.id === 'patio', y = pat ? .3 : 4.36, z = .16; const f = new THREE.Mesh(new THREE.PlaneGeometry(r.W, r.D), M.ghost.clone()); f.material.opacity = .2; f.rotation.x = -Math.PI / 2; f.position.set(r.W / 2, y - .01, r.D / 2); g.add(f); [[r.W + z, z, r.W / 2, 0], [r.W + z, z, r.W / 2, r.D], [z, r.D, 0, r.D / 2], [z, r.D, r.W, r.D / 2]].forEach(a => { const m = new THREE.Mesh(new THREE.BoxGeometry(a[0], .03, a[1]), M.mark); m.position.set(a[2], y, a[3]); g.add(m); }); r.g.add(g); return g; });

/* ---------- finishes ---------- */
const pick = { floor: 0, wall: 0, vanity: 0, metal: 0, paint: 0 };
let patioOpt = 'tall';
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
  for (const i of items) {
    const a = i.in ? clamp((p - i.in[0]) / (i.in[1] - i.in[0])) : 1, b = i.out ? clamp((p - i.out[0]) / (i.out[1] - i.out[0])) : 0, id = i.r.id;
    let vis = a > 0 && b < 1 && (!i.opt || i.opt === patioOpt); const live = vis;
    if (view.mode === 'orbit') { if (id === view.active) { if (i.side && view.cut[i.side]) vis = false; } else if (i.side && id !== 'patio') vis = false; if (i.hideCut && id === view.active && !view.cut[i.hideCut]) vis = vis; }
    if (i.ceil && view.mode !== 'walk') vis = false;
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
