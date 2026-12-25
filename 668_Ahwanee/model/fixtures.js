/* fixtures.js: the products named on sheet A-8, built to their listed sizes. Origin: wall line, floor, centre; +Z comes out of the wall. */
M.gold = std('#c29a55', .28, 1); M.khaki = std('#a3968a', .55); M.flute = std('#e4e3dd', .25); M.wire = std('#e9b93a', .5);
M.metal.color.set('#b9b5ad'); M.metal.roughness = .28; M.metal.metalness = 1;
M.led = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff6e6', emissiveIntensity: 1.3 }); M.blue = new THREE.MeshStandardMaterial({ color: '#8fd8ff', emissive: '#39b6f5', emissiveIntensity: 1.1 });
M.water = new THREE.MeshStandardMaterial({ color: '#8fd6cf', roughness: .06, transparent: true, opacity: .62, envMapIntensity: 1.2 });

function stadium(w, h, d, mat, x, y, z) { // upright pill, y = bottom
  const r = w / 2, s = new THREE.Shape(); s.moveTo(r, r - h / 2); s.lineTo(r, h / 2 - r); s.absarc(0, h / 2 - r, r, 0, Math.PI); s.lineTo(-r, r - h / 2); s.absarc(0, r - h / 2, r, Math.PI, Math.PI * 2);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 20 }), mat); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; return m;
}
function vanitySpec() { // 72 x 22 x 32 in
  const w = 6, d = 1.833, z = d - .06, g = grp(box(w - .08, 1.5, d - .1, M.khaki, 0, .58, (d - .1) / 2 + .01, .01), box(w - .08, .45, .08, M.khaki, 0, 2.07, d - .13), ...[-1, 1].map(s => box(.06, .45, d - .1, M.khaki, s * (w / 2 - .07), 2.07, (d - .1) / 2 + .01)));
  [-1, 1].forEach(s => [.14, d - .16].forEach(k => g.add(box(.16, .6, .16, M.khaki, s * (w / 2 - .13), 0, k, .01))));
  [-1, 1].forEach(s => {
    const top = slabHole(w / 2, d, .14, 0, d * .53, .74, .5, 5, M.top, 2.527, 1); top.position.x = s * w / 4; g.add(top);
    g.add(loft([{ y: 2.6, a: .75, b: .51, x: s * w / 4, z: d * .53, n: 5 }, { y: 2.35, a: .7, b: .46, x: s * w / 4, z: d * .53, n: 5 }, { y: 2.18, a: .5, b: .3, x: s * w / 4, z: d * .53, n: 4 }, { y: 2.16, a: .05, b: .05, x: s * w / 4, z: d * .53 }], M.china, { capTop: true }));
    const f = faucet(M.gold, .5, .42); f.position.set(s * w / 4, 2.667, .2); g.add(f); [-.28, .28].forEach(k => g.add(cyl(.045, .14, M.gold, s * w / 4 + k, 2.74, .2), box(.16, .035, .04, M.gold, s * w / 4 + k * 1.15, 2.8, .2, .01)));
    [0, 1].forEach(k => { const x = s * (1.2 + k * 1.13); g.add(box(1.09, 1.8, .05, M.khaki, x, .65, z, .012), stadium(.8, 1.52, .02, M.flute, x, .79, z + .025));
      for (let i = -4; i <= 4; i++) { const u = i * .086, h = 1.52 - .8 + 2 * Math.sqrt(Math.max(0, .16 - u * u)) - .04; g.add(box(.03, h, .02, M.white, x + u, .79 + .76 - h / 2, z + .045, .008)); } });
    g.add(cyl(.022, 1.6, M.gold, s * 1.765, 1.55, z + .1), cyl(.045, .12, M.gold, s * 1.765, 1.55, z + .09), cyl(.045, .1, M.gold, s * 1.765, 2.32, z + .09), cyl(.045, .1, M.gold, s * 1.765, .78, z + .09));
  });
  for (let i = 0; i < 4; i++) { const y = .66 + i * .455; g.add(box(1.16, .42, .05, M.khaki, 0, y, z, .01), box(.94, .24, .012, M.khaki, 0, y + .09, z + .03, .005), cyl(.045, .08, M.gold, 0, y + .21, z + .07, 'z')); }
  g.add(blob(w * 1.1, d * 1.5, d / 2)); return g;
}
function mirrorCabinet(w, h) { const m = h - .42; const g = grp(box(w, h, .1, M.khaki, 0, 0, .06), box(w, .05, .42, M.khaki, 0, 0, .21), box(w, .05, .42, M.khaki, 0, .38, .21), box(.05, .4, .42, M.khaki, -w / 2 + .025, 0, .21), box(.05, .4, .42, M.khaki, w / 2 - .025, 0, .21), box(w, m, .4, M.khaki, 0, .42, .2), box(w - .2, .015, .05, M.led, 0, .365, .3));
  [-1, 1].forEach(s => g.add(box(.09, m - .22, .02, M.led, s * (w / 2 - .28), .53, .42, .005))); [[-1.6, .3], [-1.3, .22], [.9, .3], [1.5, .26]].forEach(([x, k]) => g.add(cyl(.06, k, M.china, x, .05 + k / 2, .22)));
  return grp(g, reflect(w - .8, m - .06, 0, .45, .405)); }
function globeLight() { const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 28, 18), M.bulb); s.position.set(0, .12, .32); return grp(cyl(.13, .04, M.gold, 0, 0, .03, 'z'), cyl(.025, .3, M.gold, 0, 0, .18, 'z'), cyl(.07, .06, M.gold, 0, -.03, .32), s); }
function smartToilet() { // 26.7 x 15.9 x 17.9 in, no tank
  const c = M.china, g = grp(loft([{ y: 0, a: .43, b: .9, z: .98, n: 3.2 }, { y: .5, a: .47, b: .96, z: 1.02, n: 3 }, { y: 1, a: .59, b: 1.05, z: 1.1, n: 2.8 }, { y: 1.24, a: .655, b: 1.1, z: 1.12, n: 2.6 }, { y: 1.27, a: .655, b: 1.1, z: 1.12, n: 2.6 }], c, { capTop: true }),
    loft([{ y: 1.285, a: .64, b: 1.08, z: 1.12, n: 2.6 }, { y: 1.31, a: .662, b: 1.11, z: 1.12, n: 2.6 }, { y: 1.4, a: .662, b: 1.11, z: 1.12, n: 2.6 }, { y: 1.45, a: .62, b: 1.06, z: 1.12, n: 2.6 }], c, { capTop: true }),
    box(1.2, .05, .72, M.dark, 0, 1.44, .44, .02), box(.03, .05, .6, M.blue, -.655, 1.33, .45, .01), box(.03, .05, .6, M.blue, .655, 1.33, .45, .01), cyl(.08, .05, M.metal, .66, 1.12, .5, 'x'));
  for (let i = 0; i < 5; i++) g.add(box(.07, .006, .07, M.blue, -.28 + i * .14, 1.49, .5, .002)); g.add(blob(1.8, 2.9, 1.1)); return g;
}
function whirlpool() { // 67 x 29.5 in, 22 in rim, centred; long axis is z, controls on +x
  const w = 2.45, d = 5.56, g = grp(slabHole(w, d, .1, -.08, -.1, .93, 2.3, 7, M.china, 1.74), loft([{ y: 1.8, a: .94, b: 2.31, x: -.08, z: -.1, n: 7 }, { y: 1.3, a: .86, b: 2.18, x: -.08, z: -.1, n: 6 }, { y: .5, a: .7, b: 1.8, x: -.08, z: -.25, n: 5 }, { y: .42, a: .5, b: 1.5, x: -.08, z: -.25, n: 4 }], M.china, { capTop: true }),
    box(.08, 1.74, d - .06, M.china, -w / 2 + .06, 0, 0, .03), box(w - .06, 1.74, .08, M.china, 0, 0, d / 2 - .06, .03), box(w - .06, 1.74, .06, M.china, 0, 0, -d / 2 + .04), box(.03, .55, 4.3, M.white, -w / 2 + .02, .3, 0, .012), box(1.7, .55, .03, M.white, 0, .3, d / 2 - .02, .012),
    box(1.9, .2, .42, M.china, -.06, 1.83, d / 2 - .26, .08), box(1.05, .17, .2, M.dark, -.08, 1.86, d / 2 - .52, .07));
  const wt = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 4.4), M.water); wt.rotation.x = -Math.PI / 2; wt.position.set(-.08, 1.42, -.1); g.add(wt);
  for (let i = 0; i < 4; i++) [-.42, .26].forEach(x => g.add(cyl(.06, .03, M.chrome, x, .5, -.9 + i * .62))); [-1.3, .1].forEach(z => [-.96, .8].forEach(x => g.add(cyl(.1, .04, M.chrome, x, 1.05, z, 'x')))); g.add(cyl(.15, .02, M.chrome, -.08, .5, -1.5));
  g.add(tube([[1.03, 1.84, -1.35], [1.03, 2.2, -1.35], [.9, 2.3, -1.35], [.62, 2.2, -1.35]], .055, M.chrome), cyl(.09, .04, M.chrome, 1.03, 1.86, -1.35)); [-.85, -.55, -.25].forEach(z => g.add(cyl(.07, .13, M.chrome, 1.03, 1.9, z), box(.18, .03, .04, M.chrome, 1.0, 1.96, z, .01)));
  g.add(cyl(.06, .1, M.chrome, 1.03, 1.88, .15), tube([[1.03, 1.9, .15], [1.03, 2.25, .15], [.95, 2.36, .15]], .035, M.chrome), cyl(.11, .06, M.chrome, .92, 2.36, .15, 'x'), box(.17, .03, .34, M.dark, 1.03, 1.835, .75, .01), box(.1, .008, .2, M.blue, 1.03, 1.864, .75)); g.add(blob(3.3, 6.4, 0)); return g;
}
function showerPanel() { // all-in-one tower: rain head, body jets, hand shower, three handles
  const g = grp(box(.68, 4.6, .12, M.metal, 0, 1.75, .09, .02), box(.62, .05, 1.35, M.metal, 0, 6.3, .72, .02), box(.5, .012, .62, M.blue, 0, 6.286, 1.02), box(.36, .22, .02, M.dark, 0, 5.15, .155, .005), box(.2, .06, .01, M.blue, 0, 5.23, .167));
  for (let i = 0; i < 6; i++) g.add(box(.5, .025, .02, M.dark, 0, 4.25 + i * .1, .152)); [[-.24, 3.85], [.24, 3.85], [-.24, 2.55], [.24, 2.55]].forEach(([x, y]) => g.add(cyl(.075, .1, M.chrome, x, y, .19, 'z')));
  [3.62, 3.25, 2.88].forEach(y => g.add(cyl(.11, .13, M.chrome, 0, y, .2, 'z'), cyl(.12, .02, M.blue, 0, y, .16, 'z'))); g.add(tube([[0, 2.2, .15], [0, 2.2, .4], [0, 2.1, .5]], .045, M.chrome));
  g.add(box(.26, .34, .06, M.china, .42, 5.35, .25, .02), box(.08, .6, .06, M.chrome, .42, 4.8, .22, .02), tube([[.42, 4.8, .22], [.52, 3.4, .3], [.5, 2.5, .32], [.3, 2.3, .2], [.26, 2.7, .16]], .022, M.chrome)); return g;
}
/* both glass options start at x=0 on the left wall, y=0 on the curb */
function slidingGlass(w, h) {
  const a = w * .52, g = grp(glassPane(a, h, a / 2, 0, .06), glassPane(w * .54, h - .1, w - w * .27 - .02, .04, -.07), cyl(.04, w, M.metal, w / 2, h - .42, -.0, 'x'), box(w, .04, .1, M.metal, w / 2, 0, 0));
  [w * .54, w - .32].forEach(x => { g.add(cyl(.12, .05, M.metal, x, h - .29, -.03, 'z'), cyl(.12, .05, M.metal, x, h - .56, -.03, 'z')); }); [.3, a - .35].forEach(x => g.add(cyl(.06, .12, M.metal, x, h - .42, .04, 'z'))); [.03, w - .03].forEach(x => g.add(box(.08, .16, .12, M.metal, x, h - .5, 0, .01)));
  g.add(tube([[w * .54, h * .38, -.09], [w * .54, h * .38, -.22], [w * .54, h * .62, -.22], [w * .54, h * .62, -.09]], .028, M.metal)); return g;
}
function swingGlass(w, h) { // as drawn on A-7: hinged near the partition, opening into the shower
  const x0 = 1.8, x1 = 3.75, g = grp(glassPane(x0, h, x0 / 2, 0, 0), glassPane(w - x1 - .02, h, (w + x1) / 2, 0, 0), box(w, .035, .07, M.metal, w / 2, 0, 0), box(w, .06, .06, M.metal, w / 2, h, 0, .02)), d = grp(glassPane(x1 - x0 - .05, h - .06, -(x1 - x0) / 2, .02, 0));
  [.18, .82].forEach(k => d.add(box(.2, .26, .1, M.metal, -.06, h * k, 0, .02))); const p = -(x1 - x0) + .22; [-1, 1].forEach(s => d.add(tube([[p, h * .42, s * .02], [p, h * .42, s * .14], [p, h * .6, s * .14], [p, h * .6, s * .02]], .025, M.metal))); d.position.set(x1, 0, 0); d.rotation.y = 1.0; g.add(d); return g;
}
