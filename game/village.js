// The Game 1 village (บึงคาปี้), shared so Game 4 can use the exact same place (28 Nov).
// Copied from s2.js (ground, lake, pier, stilt houses, hot spring, market, shophouse ring, east side, bank outside,
// bunny paw easter egg, tiny houses, fences, gate, bus stop). Game 1 still builds its own copy in s2.js:
// if you change the village there, copy the change here too.
// buildVillage(scene, { x, z }) puts it in a group at (x, 0, z) and returns the lake, pier and spots in WORLD coordinates.
import * as THREE from 'three';
import { PAL, place, path, steam, signBoard, animated, gradTex, shophouses, streetWires, lanterns, makeCapy, hat } from './world.js';
import { makeCritter, animateCritter } from './critters.js';

const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FO = n => `assets/forest/${n}.glb`, FD = n => `assets/food/${n}.glb`;
export const VILLAGE_MODELS = [
  ...['rock-large'].map(F), 'assets/car/delivery.glb', 'assets/car/taxi.glb', ...['building-type-l', 'building-type-o', 'building-type-b', 'building-type-d', 'building-type-e', 'building-type-h', 'fence-low'].map(n => `assets/suburban/${n}.glb`), ...['patch-dirt'].map(n => `assets/forest/${n}.glb`),
  ...['stall-red', 'stall-green', 'stall-bench', 'stall-stool', 'cart', 'lantern', 'fountain-round', 'watermill', 'tree', 'tree-high', 'tree-crooked', 'tree-high-round', 'hedge', 'hedge-large', 'fence', 'rock-large', 'banner-red', 'banner-green'].map(F),
  ...['building-type-a', 'building-type-c', 'building-type-f', 'building-type-g', 'building-type-k', 'building-type-n', 'building-type-r', 'tree-large', 'planter'].map(S),
  ...['tree', 'tree-high', 'bridge', 'rocks-low', 'stones', 'plant', 'patch-grass', 'building-roof', 'flag'].map(FO),
  'assets/car/wheel-truck.glb',
  ...['orange', 'lemon', 'pumpkin', 'watermelon', 'cabbage', 'fish', 'barrel', 'apple', 'ice-cream-cup', 'carrot', 'corn'].map(FD),
];

export function buildVillage(world, { x: OXV = 0, z: OZV = 0, market = true, radius = 46 } = {}) {
  const scene = new THREE.Group(); scene.position.set(OXV, 0, OZV); world.add(scene);
  const colliders = [];   // Game 4 has no free walking; kept so the copied code runs unchanged
  const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
  function box(w, h, d, x, y, z, c, parent = scene, shadow = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), T(c)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
  function cyl(rt, rb, h, x, y, z, c, parent = scene, seg = 12) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
  function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; go(); document.fonts && document.fonts.ready.then(go); return t; }
  const flat = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, T(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  
  // ---------- the village: บึงคาปี้, a lake town where old Thai houses meet a small modern district ----------
  // West: the lake (บึง) with a pier, stilt houses, fish, ducks and lily pads. North: the morning market.
  // East: the newer side (modern houses, a vegetable garden, a bench where น้องบิงซู sits). South-west: the bank
  // (enter it to find พี่บารมี). By the gate: ย่านจิ๋ว, tiny houses for the smallest residents.
  const LAKE = { x: -15, z: -3, rx: 7.6, rz: 6.2 };
  const inLake = (x, z, pad = 0) => ((x - LAKE.x) / (LAKE.rx + pad)) ** 2 + ((z - LAKE.z) / (LAKE.rz + pad)) ** 2 < 1;
  const PIER = { x0: -13.4, x1: -6.9, z: -1.4, w: 1.6 };
  const onPier = (x, z) => x > PIER.x0 + 0.2 && x < PIER.x1 + 0.6 && Math.abs(z - PIER.z) < PIER.w / 2 - 0.3;
  { // ground with a hole where the lake is
    const sh = new THREE.Shape(); sh.absarc(0, 0, radius, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absellipse(LAKE.x, -LAKE.z, LAKE.rx, LAKE.rz, 0, Math.PI * 2, true); sh.holes.push(hole);
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sh, 96), T('#A3CB6A')); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  }
  for (let i = 0; i < 40; i++) { const r = 1 + rng() * 2.5, a = rng() * 6.28, d = 4 + rng() * 30; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (inLake(x, z, r + 0.6)) continue; flat(new THREE.CircleGeometry(r, 18), rng() > .5 ? '#94BF5C' : '#AED277', x, 0.005, z); }
  // road along the south edge with the bus stop
  flat(new THREE.PlaneGeometry(160, 3.4), '#D8C3A0', 0, 0.008, 22.4);
  for (let x = -60; x < 60; x += 3) flat(new THREE.PlaneGeometry(1.4, 0.16), '#FBF3E4', x, 0.012, 22.4);
  path(scene, [[2, 21], [1.6, 16], [1.2, 12], [0.4, 8], [0, 4]], 2.2);
  path(scene, [[0, -3.5], [0.2, -6], [0, -8]], 2.0);
  path(scene, [[-6, -7.4], [0, -7.6], [6, -7.4]], 1.6);
  path(scene, [[3.4, 1], [6.5, 1.4], [9.5, 1.8]], 1.6);
  path(scene, [[-3.4, 1], [-5.4, 0], [-7.2, -1.4]], 1.6);
  path(scene, [[-1.4, 6.2], [-3.6, 8.2], [-6.2, 8.6]], 1.5);
  
  // --- the lake ---
  {
    const bed = new THREE.Mesh(new THREE.CircleGeometry(1, 56), T('#3F8FA7')); bed.scale.set(LAKE.rx, LAKE.rz, 1); bed.rotation.x = -Math.PI / 2; bed.position.set(LAKE.x, -0.8, LAKE.z); scene.add(bed);
    const bank = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.8, 56, 1, true), new THREE.MeshToonMaterial({ color: '#B98E5C', gradientMap: gradTex, side: THREE.BackSide })); bank.scale.set(LAKE.rx, 1, LAKE.rz); bank.position.set(LAKE.x, -0.4, LAKE.z); scene.add(bank);
    const sand = new THREE.Mesh(new THREE.RingGeometry(1, 1.13, 72), T('#EAD7A8')); sand.scale.set(LAKE.rx, LAKE.rz, 1); sand.rotation.x = -Math.PI / 2; sand.position.set(LAKE.x, 0.007, LAKE.z); sand.receiveShadow = true; scene.add(sand);
  }
  const ripT = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#62BCD0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 36; i++) { const x = (i * 137) % w, y = (i * 211) % h, l = 30 + (i * 17) % 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 9, x + l, y); g.stroke(); }
  });
  ripT.wrapS = ripT.wrapT = THREE.RepeatWrapping; ripT.repeat.set(3, 2.4);
  const glintT = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 26; i++) { const x = (i * 97) % w, y = (i * 173) % h; g.beginPath(); g.ellipse(x, y, 9, 2.5, 0, 0, 7); g.fill(); } });
  glintT.wrapS = glintT.wrapT = THREE.RepeatWrapping; glintT.repeat.set(2.4, 2);
  const waterM = new THREE.MeshToonMaterial({ map: ripT, gradientMap: gradTex, transparent: true, opacity: 0.8, depthWrite: false });
  const lakeW = new THREE.Mesh(new THREE.CircleGeometry(1, 72), waterM); lakeW.scale.set(LAKE.rx, LAKE.rz, 1); lakeW.rotation.x = -Math.PI / 2; lakeW.position.set(LAKE.x, -0.12, LAKE.z); lakeW.renderOrder = 2; scene.add(lakeW);
  const glint = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ map: glintT, transparent: true, opacity: 0.55, depthWrite: false })); glint.scale.copy(lakeW.scale); glint.rotation.x = -Math.PI / 2; glint.position.set(LAKE.x, -0.1, LAKE.z); glint.renderOrder = 3; scene.add(glint);
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.965, 1.0, 72), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false })); foam.scale.set(LAKE.rx, LAKE.rz, 1); foam.rotation.x = -Math.PI / 2; foam.position.set(LAKE.x, -0.09, LAKE.z); foam.renderOrder = 3; scene.add(foam);
  animated.push(t => { ripT.offset.set(t * 0.012, t * 0.006); glintT.offset.set(-t * 0.02, t * 0.01); foam.material.opacity = 0.45 + Math.sin(t * 1.4) * 0.2; const k = 1 + Math.sin(t * 1.4) * 0.006; foam.scale.set(LAKE.rx * k, LAKE.rz * k, 1); });
  colliders.push({ fn: (x, z) => inLake(x, z, 0.42) && !onPier(x, z) });
  // lily pads + reeds
  const pads = [];
  [[-11, -6.6], [-17.5, -6.8], [-19.8, -3.2], [-12.2, 2.2], [-16.6, 1.8], [-9.6, -4.2], [-14, -7.4]].forEach(([x, z], i) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.42 + (i % 3) * 0.08, 14, 0.4, 5.5), T(i % 2 ? '#6FAE4B' : '#8DBF5A')); p.rotation.x = -Math.PI / 2; p.position.set(x, -0.07, z); p.rotation.z = i; scene.add(p);
    if (i % 3 === 0) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 6), T('#F2A7BE')); f.position.set(x + 0.1, 0.02, z); scene.add(f); p.userData.flower = f; }
    pads.push(p);
  });
  animated.push(t => pads.forEach((p, i) => { p.position.y = -0.07 + Math.sin(t * 1.3 + i) * 0.015; p.rotation.z = i + Math.sin(t * 0.4 + i) * 0.1; }));
  for (let i = 0; i < 18; i++) {
    const a = 0.6 + i * 0.29 + rng() * 0.1; if (a > 2.6 && a < 3.7) continue;     // keep the pier side open
    const x = LAKE.x + Math.cos(a) * LAKE.rx * 0.97, z = LAKE.z + Math.sin(a) * LAKE.rz * 0.97;
    for (let k = 0; k < 3; k++) { const h = 0.7 + rng() * 0.6; const r = cyl(0.025, 0.035, h, x + (rng() - 0.5) * 0.4, h / 2 - 0.1, z + (rng() - 0.5) * 0.4, '#5E8E37'); r.rotation.z = (rng() - 0.5) * 0.3; if (k === 0) cyl(0.06, 0.06, 0.22, r.position.x, h - 0.05, r.position.z, '#8C5A33'); }
  }
  // fish swimming under the surface; now and then one jumps
  const FISH = [];
  ['#F4A72C', '#FFFDF6', '#F2A7BE', '#E8862E', '#7FCFC4', '#FFE08A', '#D9603B'].forEach((c, i) => {
    const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), T(c)); b.scale.set(1.7, 0.75, 0.6); g.add(b);
    const tl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), T(c)); tl.rotation.z = Math.PI / 2; tl.position.x = -0.36; tl.scale.z = 0.3; g.add(tl);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), T('#2A1C14')); e.position.set(0.2, 0.04, 0.07); g.add(e);
    scene.add(g); FISH.push({ g, tl, a: rng() * 6.28, f: 0.35 + (i % 4) * 0.15, sp: (0.18 + rng() * 0.15) * (i % 2 ? 1 : -1), jump: -1 });
  });
  const rings = [];
  function splash(x, z) { const m = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.24, 24), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, -0.06, z); m.renderOrder = 4; scene.add(m); rings.push({ m, k: 0 }); }
  let nextJump = 3;
  animated.push((t, dt) => {
    FISH.forEach(f => {
      f.a += f.sp * dt; const x = LAKE.x + Math.cos(f.a) * LAKE.rx * f.f, z = LAKE.z + Math.sin(f.a) * LAKE.rz * f.f;
      const dx = -Math.sin(f.a) * LAKE.rx * f.f * Math.sign(f.sp), dz = Math.cos(f.a) * LAKE.rz * f.f * Math.sign(f.sp);
      f.g.position.x = x; f.g.position.z = z; f.g.rotation.y = Math.atan2(-dz, dx);
      f.tl.rotation.y = Math.sin(t * 9 + f.a * 5) * 0.5;
      if (f.jump >= 0) { f.jump += dt / 0.9; const k = f.jump; f.g.position.y = -0.4 + Math.sin(Math.min(1, k) * Math.PI) * 1.1; f.g.rotation.z = (0.5 - k) * 1.6; if (k >= 1) { f.jump = -1; f.g.rotation.z = 0; splash(x, z); } }
      else f.g.position.y = -0.42 + Math.sin(t * 2 + f.a) * 0.04;
    });
    if ((nextJump -= dt) < 0) { const f = FISH[Math.floor(rng() * FISH.length)]; if (f.jump < 0) { f.jump = 0; splash(f.g.position.x, f.g.position.z); } nextJump = 4 + rng() * 5; }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.k += dt; r.m.scale.setScalar(1 + r.k * 4); r.m.material.opacity = Math.max(0, 0.9 - r.k * 0.9); if (r.k > 1) { scene.remove(r.m); rings.splice(i, 1); } }
  });
  // ducks paddling on the lake
  const DUCKS = [0, 1, 2].map(i => { const d = makeCritter('duck'); d.scale.setScalar(i ? 0.5 : 0.65); scene.add(d); return { d, a: i * 2.1, f: 0.55 + i * 0.12 }; });
  animated.push((t, dt) => DUCKS.forEach((o, i) => { o.a += dt * 0.12; const x = LAKE.x - 2.4 + Math.cos(o.a) * 4.0 * o.f, z = LAKE.z + Math.sin(o.a) * LAKE.rz * 0.8 * o.f; /* west of the pier so they never swim through it */ o.d.position.set(x, -0.32 + Math.sin(t * 2 + i) * 0.03, z); o.d.rotation.y = Math.atan2(-Math.sin(o.a) * LAKE.rx, Math.cos(o.a) * LAKE.rz); animateCritter(o.d, dt, t); }));
  // the pier
  {
    const L = PIER.x1 - PIER.x0, cx = (PIER.x0 + PIER.x1) / 2;
    box(L, 0.12, PIER.w, cx, -0.04, PIER.z, '#C98A55');
    for (let x = PIER.x0 + 0.25; x < PIER.x1; x += 0.5) box(0.04, 0.02, PIER.w, x, 0.025, PIER.z, '#9C6638', scene, false);
    [PIER.x0 + 0.1, cx, PIER.x1 - 0.3].forEach(x => [-1, 1].forEach(s => cyl(0.08, 0.08, 1.4, x, -0.5, PIER.z + s * (PIER.w / 2 - 0.05), '#8C5A33')));
    cyl(0.06, 0.06, 0.7, PIER.x0 + 0.1, 0.35, PIER.z + PIER.w / 2 - 0.05, '#8C5A33'); cyl(0.06, 0.06, 0.7, PIER.x0 + 0.1, 0.35, PIER.z - PIER.w / 2 + 0.05, '#8C5A33');
    // a little rowboat tied up beside the pier
    const boat = new THREE.Group(); boat.position.set(-10.6, -0.12, PIER.z - 1.5); scene.add(boat);
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 14, 1, false, 0, Math.PI), T('#D9603B')); hull.rotation.set(0, 0, -Math.PI / 2);   /* 28 Nov: lies flat with the open side up (it stood on end like a red pipe) */ hull.scale.set(1, 1, 0.55); hull.position.y = 0.02; boat.add(hull);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.9), T('#C98A55')); seat.position.y = 0.0; boat.add(seat);
    place(scene, F('stall-stool'), { x: -12.5 + 0.05, z: -1.4, s: 1.6 });   /* Grandpa Moji's stool, same spot as Game 1 */
    animated.push(t => { boat.position.y = -0.12 + Math.sin(t * 1.2) * 0.03; boat.rotation.z = Math.sin(t * 0.9) * 0.04; });
    signBoard(scene, 'ท่าน้ำบึงคาปี้', -6.4, 1.6, -0.2, -0.6, 2.0);
  }
  // traditional Thai stilt houses around the lake (steep roofs with upswept finials)
  function thaiHouse(x, z, ry, wall = '#E8CFA0', roof = '#D9603B', stilts = 1.0, s = 1) {
    s *= 1.35;   // round 8: houses in proportion with the villagers
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
    if (!inLake(x, z, 0)) colliders.push({ x, z, r: 2.0 * s });
    const y0 = stilts;
    [-1.3, 0, 1.3].forEach(px => [-1.1, 1.1].forEach(pz => cyl(0.09, 0.1, y0 + 1, px, (y0 - 1) / 2, pz, '#8C5A33', g)));
    box(3.4, 0.16, 3.0, 0, y0, 0, '#C98A55', g);
    box(3.0, 1.7, 2.4, 0, y0 + 0.93, -0.1, wall, g);
    for (let k = -1; k <= 1; k++) box(0.03, 1.7, 2.42, k * 0.75, y0 + 0.93, -0.1, '#C9A16C', g, false);
    [-0.8, 0.8].forEach(px => { box(0.6, 0.6, 0.05, px, y0 + 1.1, 1.12, '#5E4030', g, false); box(0.7, 0.08, 0.08, px, y0 + 0.78, 1.15, '#C98A55', g, false); });
    box(0.7, 1.2, 0.05, 0, y0 + 0.66, 1.12, '#8C5A33', g, false);
    box(3.4, 0.08, 0.5, 0, y0 + 0.04, 1.4, '#C98A55', g);                                     // veranda
    for (let k = 0; k < 7; k++) cyl(0.025, 0.025, 0.5, -1.6 + k * 0.53, y0 + 0.3, 1.62, '#8C5A33', g);
    const side = 1.55, h = 1.6;                                                                  // steep gable roof
    [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.1, Math.hypot(side, h) + 0.2), T(roof)); r.position.set(0, y0 + 1.78 + h / 2, -0.1 + sd * side / 2); r.rotation.x = sd * Math.atan2(h, side); r.castShadow = true; g.add(r); });
    const tri = new THREE.Shape(); tri.moveTo(-side, 0); tri.lineTo(side, 0); tri.lineTo(0, h); tri.lineTo(-side, 0);
    [-1, 1].forEach(sd => { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), T('#FBF3E4')); m.position.set(sd * 1.5, y0 + 1.78, -0.1); m.rotation.y = sd * Math.PI / 2; g.add(m); });
    [-1, 1].forEach(sd => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.6, 6), T('#F4A72C')); f.position.set(sd * 1.95, y0 + 1.78 + h + 0.15, -0.1); f.rotation.z = -sd * 0.6; g.add(f); });
    for (let k = 0; k < 5; k++) box(0.9, 0.06, 0.28, 1.0, y0 - 0.2 - k * (y0 / 5), 1.9 + k * 0.26, '#C98A55', g);   // little stair
    return g;
  }
  thaiHouse(-20.4, -8.6, 0.5, '#E8CFA0', '#D9603B', 1.1);
  thaiHouse(-22.4, 0.4, 1.35, '#F7E3C9', '#3F7A4F', 1.1, 0.9);
  thaiHouse(-11.2, -13.2, Math.PI / 2, '#F7E3C9', '#D9603B', 0.6, 0.95);   // บ้านแม่มะนาว (enter to find her cooking)
  const MDOOR = [-7.2, -14.5];
  signBoard(scene, 'บ้านแม่มะนาว', -7.6, 1.4, -16.0, Math.PI / 2, 1.8, '#E9F5D8');
  colliders.push({ box: [-13.4, -8.1, -16.6, -11.6] });   // house body only; the steps and door (east side) stay walkable
  // the turtle's rock in the lake
  place(scene, F('rock-large'), { x: -18.6, z: 1.4, s: 1.2, y: -0.4 });
  
  // --- hot spring in the square ---
  place(scene, F('fountain-round'), { s: [2.6, 1.4, 2.6], col: 2.7 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.15, 40), new THREE.MeshToonMaterial({ color: '#7FCFC4', gradientMap: gradTex, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.3; scene.add(water);
  animated.push(t => water.material.color.setHSL(0.47, 0.45, 0.65 + Math.sin(t * 1.5) * 0.015));
  steam(scene, 0, 0, 1.8);
  [[2.9, -1.6, 0.7], [-2.6, -2.2, 0.8], [-3.1, 1.1, 0.6], [3.1, 1.6, 0.55], [0.4, -3.2, 0.7]].forEach(([x, z, s]) => place(scene, FO('stones'), { x, z, s: s * 1.4, ry: rng() * 6 }));
  place(scene, FO('building-roof'), { x: 5.4, z: -3.6, s: 2.6, ry: -0.5, col: 1.6 });
  signBoard(scene, 'บ่อน้ำร้อนบึงคาปี้', 3.8, 2.3, 3.4, -0.5, 2.6);
  cyl(0.07, 0.07, 2, 3.8, 1, 3.38, PAL.caramel); colliders.push({ x: 3.8, z: 3.4, r: 0.3 });
  [[-2.6, 4.2], [2.6, 4.6], [-4, -1], [4.2, 0.6]].forEach(([x, z]) => place(scene, F('lantern'), { x, z, s: 1.3, col: 0.3 }));
  
  // --- morning market (north) with string lights and a delivery truck (city meets village) ---
  if (market) {   /* Game 1's stalls; Game 4 puts its own numbered stalls here instead */
  place(scene, F('stall-red'), { x: -4.2, z: -10.2, s: 2.3, col: 1.4 });
  place(scene, F('stall-green'), { x: 0, z: -10.6, s: 2.3, col: 1.4 });
  place(scene, F('stall-red'), { x: 4.2, z: -10.2, s: 2.3, col: 1.4, tex: 'yellow' });
  [['watermelon', -4.7, .9], ['pumpkin', -3.7, .9], ['orange', -0.6, 1.6], ['lemon', 0, 1.6], ['orange', 0.5, 1.6], ['apple', 0.2, 1.5], ['cabbage', 3.7, 1], ['carrot', 4.4, 1.3], ['corn', 4.9, 1.3], ['fish', -4.3, 1.1]].forEach(([n, x, s], i) => place(scene, FD(n), { x, z: -10.2 + (i % 2) * 0.25, y: 0.92, s, ry: rng() * 6, noShadow: true }));
  place(scene, FD('barrel'), { x: -6.3, z: -9.4, s: 1.2, col: 0.5 }); place(scene, FD('barrel'), { x: 6.4, z: -9.6, s: 1.1, col: 0.5 });
  }
  place(scene, 'assets/car/delivery.glb', { x: 9.4, z: -11.2, s: 1.7, ry: -Math.PI / 2.4, col: 1.6 });
  if (market) { place(scene, F('banner-red'), { x: -2.2, z: -11.4, s: 2 }); place(scene, F('banner-green'), { x: 2.2, z: -11.4, s: 2 }); }
  signBoard(scene, 'ตลาดเช้า', 0, 3.6, -11.5, 0, 2);
  place(scene, F('stall-bench'), { x: -1.8, z: -6.2, s: 2, ry: Math.PI / 2, col: 0.75 });
  function stringLights(x0, z0, x1, z1, y = 3.0, n = 14) {
    const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new THREE.Vector3(x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * 0.45, z0 + (z1 - z0) * k)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5E4030' })));
    const bulbs = [];
    for (let i = 1; i < n; i++) { const k = i / n; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: ['#FFE08A', '#F2A7BE', '#FFFDF6', '#7FCFC4'][i % 4] })); b.position.set(x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * 0.45 - 0.1, z0 + (z1 - z0) * k); scene.add(b); bulbs.push(b); }
    [[x0, z0], [x1, z1]].forEach(([x, z]) => { cyl(0.05, 0.05, y, x, y / 2, z, '#5E4030'); colliders.push({ x, z, r: 0.2 }); });
    animated.push(t => bulbs.forEach((b, i) => b.scale.setScalar(0.9 + Math.sin(t * 3 + i) * 0.15)));
  }
  // round 7: a ring of Thai shophouses (ตึกแถว) around the village edge, plus lanterns over the market lane
  [-62, -22, 22, 62].forEach((deg, i) => { const r = deg * Math.PI / 180, x = Math.sin(r) * 28, z = -Math.cos(r) * 27; shophouses(scene, { x, z, ry: Math.atan2(-x, -z), n: 4, seed: 7 + i * 13 }); });
  streetWires(scene, [-13.5, -24.5], [13.5, -24.5]); streetWires(scene, [-24, -12], [-13.5, -24.5], { bunting: false, poles: false }); streetWires(scene, [24, -12], [13.5, -24.5], { bunting: false, poles: false });
  lanterns(scene, [-6.6, -10.3], [6.6, -10.3], 4.1, 7);
  stringLights(-6.6, -8.2, 6.6, -8.2); stringLights(-6.6, -8.2, -6.6, -12.4, 3.0, 8); stringLights(6.6, -8.2, 6.6, -12.4, 3.0, 8);
  
  // --- the newer east side: modern houses, a garden, benches, street lamps ---
  const H = (n, x, z, ry, tex, s = 4.3) => place(scene, S(n), { x, z, ry, s, col: 2.3 * s / 3.3, tex });
  H('building-type-f', 13, 2.4, -Math.PI / 2, 'red'); H('building-type-a', 12.5, -6.5, -Math.PI / 2.4, 'orange'); H('building-type-k', 11.5, 10, -Math.PI / 1.6, 'yellow');
  H('building-type-c', -13.4, -15.2, 0.3, 'orange'); H('building-type-g', 10, -15, -0.4, 'red'); H('building-type-r', 17, -1, -Math.PI / 2, 'yellow');
  H('building-type-l', 16.4, 6.8, -Math.PI / 2, undefined); H('building-type-o', 4.8, -15.6, 0.1, 'yellow');
  place(scene, F('stall-bench'), { x: 7.6, z: 0.75, s: 2, ry: 0, col: 0.75 }); place(scene, S('planter'), { x: 9.8, z: 4, s: 3, col: 0.8 });
  place(scene, F('hedge-large'), { x: 9.2, z: 6.2, s: 2, ry: Math.PI / 2, col: 1.0 });
  for (let i = 0; i < 6; i++) place(scene, F('fence'), { x: 6.5 + i, z: 6.8, s: 1.6, ry: Math.PI / 2 }); colliders.push({ box: [6.0, 12.0, 6.6, 7.0] });
  place(scene, 'assets/car/taxi.glb', { x: 15.2, z: 11.6, s: 1.7, ry: 0.4, col: 1.4 });
  function lamp(x, z) { colliders.push({ x, z, r: 0.25 }); cyl(0.06, 0.08, 3.0, x, 1.5, z, '#2F6F8F'); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFE08A' })); hd.position.set(x, 3.05, z); scene.add(hd); colliders.push({ x, z, r: 0.2 }); }
  [[6.4, 3.4], [6.4, -2.8], [-3.6, 6.6], [3.4, 11.6], [-6.4, -6.0]].forEach(([x, z]) => lamp(x, z));
  // vegetable garden (the frog's)
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = 7.2 + c * 1.25, z = -4.0 - r * 1.3;
    place(scene, FO('patch-dirt'), { x, z, s: 1.1 });
    place(scene, FD(['cabbage', 'carrot', 'pumpkin'][(r + c) % 3]), { x, z, s: 1.1, y: 0.08, ry: rng() * 6, noShadow: true });
  }
  for (let i = 0; i < 4; i++) place(scene, S('fence-low'), { x: 6.6 + i * 1.1, z: -2.9, s: 1.2 });
  // butterflies over the garden, birds over the village
  const FLY = [];
  ['#F2A7BE', '#FFE08A', '#FFFDF6'].forEach((c, i) => { const g = new THREE.Group(); [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.09, 6), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); w.position.x = s * 0.08; g.add(w); g.userData['w' + s] = w; }); scene.add(g); FLY.push({ g, i }); });
  const BIRDS = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 3), T('#FFFDF6')); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.24; w.scale.z = 0.2; g.add(w); g.userData['w' + s] = w; }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), T('#FFFDF6')); b.scale.z = 1.8; g.add(b); scene.add(g); return { g, i }; });
  animated.push(t => {
    FLY.forEach(({ g, i }) => { g.position.set(8.4 + Math.sin(t * 0.7 + i * 2) * 1.6, 0.7 + Math.abs(Math.sin(t * 2.3 + i)) * 0.5, -4.6 + Math.cos(t * 0.9 + i) * 1.2); g.userData['w-1'].rotation.y = Math.sin(t * 18 + i) * 1.1; g.userData.w1.rotation.y = -Math.sin(t * 18 + i) * 1.1; g.rotation.x = -1.2; });
    BIRDS.forEach(({ g, i }) => { const a = t * 0.18 + i * 1.6, r = 14 + i * 2.5; g.position.set(Math.cos(a) * r - 4, 9 + i * 0.6 + Math.sin(t + i) * 0.3, Math.sin(a) * r - 4); g.rotation.y = -a; g.userData['w-1'].rotation.x = Math.sin(t * 8 + i) * 0.5; g.userData.w1.rotation.x = Math.sin(t * 8 + i) * 0.5; });
  });
  
  // --- the bank (south-west). พี่บารมี works inside; enter through the glass door. ---
  const BANK = { x: -10.6, z: 8.8, w: 6.0, d: 5.0, h: 4.8, door: [-7.6, 8.8] };   // round 8: bigger, a two-storey shophouse bank
  {
    const g = new THREE.Group(); g.position.set(BANK.x, 0, BANK.z); scene.add(g);
    box(BANK.w, BANK.h, BANK.d, 0, BANK.h / 2, 0, '#FFF6E6', g);
    box(BANK.w + 0.1, 0.35, BANK.d + 0.1, 0, BANK.h - 0.1, 0, '#2F6F8F', g); box(BANK.w + 0.3, 0.12, BANK.d + 0.3, 0, BANK.h + 0.12, 0, '#7FCFC4', g);
    box(BANK.w + 0.02, 0.3, BANK.d + 0.02, 0, 0.15, 0, '#BFE6E0', g, false);
    [-1.2, 1.2].forEach(z => { box(0.05, 1.1, 1.0, BANK.w / 2 + 0.01, 1.7, z, '#BFE6F2', g, false); box(0.07, 1.2, 0.08, BANK.w / 2 + 0.02, 1.7, z, '#FFFFFF', g, false); });
    box(0.06, 2.1, 1.3, BANK.w / 2 + 0.01, 1.05, 0, '#9ED8EE', g, false); box(0.08, 2.2, 0.08, BANK.w / 2 + 0.03, 1.1, 0, '#FFFFFF', g, false);
    box(0.06, 0.7, 0.45, BANK.w / 2 + 0.01, 0.35, 0.95, '#F4A72C', g, false);                 // tiny door for the smallest customers
    [-1, 1].forEach(s => box(0.5, 0.5, 0.05, s * 1.3, 1.6, BANK.d / 2 + 0.01, '#BFE6F2', g, false));
    box(0.9, 1.3, 0.3, -0.2, 0.65, BANK.d / 2 + 0.15, '#2F6F8F', g); box(0.6, 0.35, 0.02, -0.2, 0.95, BANK.d / 2 + 0.31, '#BFE6E0', g, false);   // ATM
    // upper floor: windows, balcony rail and a striped awning over the entrance, like a Thai shophouse branch
    [-1.6, 0, 1.6].forEach(z => { box(0.06, 0.9, 0.9, BANK.w / 2 + 0.01, 3.55, z, '#BFE6F2', g, false); box(0.08, 1.0, 0.06, BANK.w / 2 + 0.03, 3.55, z, '#FFFFFF', g, false); });
    box(0.5, 0.08, BANK.d - 0.4, BANK.w / 2 + 0.25, 2.95, 0, '#EADBC0', g); for (let k = -4; k <= 4; k++) box(0.04, 0.4, 0.04, BANK.w / 2 + 0.45, 3.15, k * (BANK.d - 0.6) / 8, '#2F6F8F', g, false);
    { const aw = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshToonMaterial({ color: '#7FCFC4', gradientMap: gradTex, side: THREE.DoubleSide })); aw.position.set(BANK.w / 2 + 0.4, 2.35, 0); aw.rotation.set(0, Math.PI / 2, 0); aw.rotateX(-1.0); g.add(aw); }
    colliders.push({ box: [BANK.x - BANK.w / 2, BANK.x + BANK.w / 2, BANK.z - BANK.d / 2, BANK.z + BANK.d / 2] });
  }
  signBoard(scene, 'ธนาคารคาปิไทย', BANK.x + BANK.w / 2 + 0.06, BANK.h - 0.55, BANK.z, Math.PI / 2, 3.8, '#BFE6E0');
  const tinyT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3B2A20'; g.font = '700 26px Mali'; g.textAlign = 'center'; g.fillText('ประตูสัตว์ตัวเล็ก', w / 2, 42); });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.14), new THREE.MeshBasicMaterial({ map: tinyT })); m.position.set(BANK.x + BANK.w / 2 + 0.05, 0.85, BANK.z + 0.95); m.rotation.y = Math.PI / 2; scene.add(m); }
  // easter egg: a trail of little bunny paw prints from the nibbled carrots into the bushes
  { const pawT = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#7A5A40'; q.beginPath(); q.ellipse(64, 80, 22, 30, 0, 0, 7); q.fill(); [[38, 40], [56, 30], [74, 30], [92, 40]].forEach(([x, y]) => { q.beginPath(); q.arc(x, y, 9, 0, 7); q.fill(); }); });
    const pm = new THREE.MeshBasicMaterial({ map: pawT, transparent: true, opacity: 0.55, depthWrite: false });
    // ...the trail ends at a hedge someone trimmed into a bunny
    { const hg = T('#5E9E48'), tp = new THREE.Group(); tp.position.set(-7.3, 0, 21.5); tp.rotation.y = -0.6; scene.add(tp);
      const bl = (r, x, y, z, sy = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), hg); m.position.set(x, y, z); m.scale.y = sy; m.castShadow = true; tp.add(m); };
      bl(0.55, 0, 0.5, 0); bl(0.38, 0, 1.15, 0.12); bl(0.13, -0.14, 1.7, 0.08, 2.6); bl(0.13, 0.14, 1.72, 0.08, 2.6); bl(0.18, 0, 0.35, -0.55);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.25, 12), T('#C9845A')); pot.position.y = 0.12; tp.add(pot);
      colliders.push({ x: -7.3, z: 21.5, r: 0.6 }); }
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), pm); m.rotation.x = -Math.PI / 2; m.rotation.z = 0.5; m.position.set(-10.2 + i * 0.32 + (i % 2) * 0.08, 0.02, 19.2 + i * 0.22 + (i % 2 ? 0.12 : 0)); scene.add(m); } }
  // ย่านจิ๋ว: tiny houses for the smallest residents (a Zootopia-style nod)
  [[-9.2, 15.4, 0.2], [-10.4, 16.6, 0.6], [-8.0, 16.8, -0.3], [-11.2, 14.8, 1.0], [-9.6, 17.8, 0.1]].forEach(([x, z, ry], i) => colliders.push({ x, z, r: 0.45 }) && 0 || place(scene, S(['building-type-b', 'building-type-d', 'building-type-e', 'building-type-h', 'building-type-a'][i]), { x, z, ry, s: 0.75, tex: [undefined, 'orange', 'yellow', 'red', 'orange'][i], col: 0.45 }));
  // round 8: no sign, a little mouse lives here with her tiny vegetable rows
  function makeMouse() {
    const g = new THREE.Group(), fur = T('#B9AFA6'), pink = T('#F2A7BE');
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), fur); body.scale.set(1, 0.9, 1.25); body.position.y = 0.15; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), fur); head.position.set(0, 0.25, 0.17); g.add(head);
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), pink); e.position.set(sd * 0.08, 0.36, 0.14); e.lookAt(sd * 0.3, 0.5, 0.6); g.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), T('#2B1E16')); ey.position.set(sd * 0.04, 0.28, 0.27); g.add(ey); });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), pink); nose.position.set(0, 0.24, 0.29); g.add(nose);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16, Math.PI * 1.3), pink); tail.position.set(0, 0.12, -0.22); tail.rotation.y = Math.PI / 2; g.add(tail);
    const hatM = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.08, 14), T('#E8CFA0')); hatM.position.set(0, 0.36, 0.17); g.add(hatM);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -11.6 + c * 0.32, z = 18.2 + r * 0.3; box(0.26, 0.05, 0.22, x, 0.03, z, '#8A5A3B', scene, false); const crop = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), T(r === 1 ? '#F28C28' : '#6FB043')); crop.position.set(x, 0.12, z); scene.add(crop); if (r === 1 && c % 2 === 0) { crop.scale.y = 0.45; crop.position.y = 0.08; const bite = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.01, 8), T('#FFD9B0')); bite.position.set(x, 0.115, z); scene.add(bite); } }
    const mouse = makeMouse(); mouse.position.set(-10.6, 0, 17.6); mouse.rotation.y = 0.6; scene.add(mouse);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), T('#7FCFC4')); can.position.set(0.12, 0.2, 0.14); mouse.add(can);
    animated.push(t => { mouse.position.y = Math.abs(Math.sin(t * 3)) * 0.05; mouse.rotation.y = 0.6 + Math.sin(t * 0.7) * 0.6; can.rotation.z = -0.4 + Math.sin(t * 3) * 0.3; });
  }
  
  
  // fences, hedges, props
  for (let i = 0; i < 5; i++) place(scene, F('hedge'), { x: -4 - i, z: -4.8, s: 2, ry: Math.PI / 2 });
  [[6, 12], [-3, 15], [-10, 3.6], [7, -1.4], [-6, -11], [14, -10], [-18, 9], [-19, -11]].forEach(([x, z]) => place(scene, FO('plant'), { x, z, s: 2.2, ry: rng() * 6 }));
  [[-5, 14], [8, 9], [5, -14], [15, 6], [-21, 6]].forEach(([x, z]) => place(scene, FO('patch-grass'), { x, z, s: 2, ry: rng() * 6 }));
  [[-4.5, 17, 1.4], [16, 14, 1.3], [-2, -17, 1.6]].forEach(([x, z, s]) => place(scene, F('rock-large'), { x, z, s, ry: rng() * 6, col: s }));
  const TREES = [[F('tree'), 1.3], [F('tree-high'), 1.2], [F('tree-crooked'), 1.3], [F('tree-high-round'), 1.5], [FO('tree'), 1.7], [FO('tree-high'), 1.6], [S('tree-large'), 4]];
  const TEX = [undefined, 'orange', 'red', 'yellow', 'orange'];
  const tree = (x, z) => { if (inLake(x, z, 1.6) || Math.hypot(x - BANK.x, z - BANK.z) < 5.5) return; const [p, s] = TREES[Math.floor(rng() * TREES.length)]; place(scene, p, { x, z, s: s * (0.85 + rng() * 0.4), ry: rng() * 6, col: 0.45, tex: TEX[Math.floor(rng() * TEX.length)] }); };
  [[15, -5], [7, 15.5], [-13.6, 12], [14, 17], [-6.6, 18.5], [11, 13], [-19, 12], [-24, -8], [-20, -13], [17, 8.6], [19, -11], [-13, 5.6], [-24, 4]].forEach(([x, z]) => tree(x, z));
  for (let i = 0; i < 90; i++) { const a = rng() * Math.PI * 2, d = 27 + rng() * 14; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 19 && (z < 26 || Math.abs(x) < 14)) continue; tree(x, z); }
  // bunting over the square
  function bunting(x0, z0, x1, z1, y = 3.2, sag = 0.4) {
    const n = Math.max(6, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.5)), cols = ['#F4A72C', '#F2A7BE', '#7FCFC4', '#8DBF5A', '#FFE08A'];
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * sag, z0 + (z1 - z0) * t)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#FFFDF6' })));
    const ang = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) { const p = pts[i].clone().lerp(pts[i + 1], 0.5); const f = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.4, 3), T(cols[i % cols.length])); f.rotation.set(Math.PI, ang + Math.PI / 2, 0); f.scale.z = 0.25; f.position.set(p.x, p.y - 0.2, p.z); scene.add(f); }
  }
  bunting(-2.6, 4.2, 2.6, 4.6, 2.9, 0.3); bunting(-4, -1, -2.6, 4.2, 2.9, 0.25); bunting(4.2, 0.6, 2.6, 4.6, 2.9, 0.25);
  
  // ---------- the village gate (storyboard S3: "Welcome! ... THE VILLAGE") ----------
  const GZ = 14.2, GX = 1.5;
  [-2.0, 2.0].forEach(o => { cyl(0.2, 0.24, 3.6, GX + o, 1.8, GZ, '#C98A55'); cyl(0.3, 0.3, 0.2, GX + o, 3.65, GZ, '#9C6638'); colliders.push({ x: GX + o, z: GZ, r: 0.35 }); place(scene, F('lantern'), { x: GX + o * 1.45, z: GZ + 0.4, s: 1.1 }); });
  box(5.0, 0.32, 0.4, GX, 3.35, GZ, '#9C6638'); box(5.6, 0.16, 0.6, GX, 3.62, GZ, '#D9603B');
  const gateT = canvasTex(1024, 200, (g, w, h) => {
    g.fillStyle = '#FBF3E4'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 40); g.fill(); g.lineWidth = 12; g.strokeStyle = '#3F7A4F'; g.stroke();
    g.fillStyle = '#3F7A4F'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 84px Mali, sans-serif'; g.fillText('หมู่บ้านบึงคาปี้', w / 2, 86); g.font = '700 38px Mali, sans-serif'; g.fillStyle = '#E8862E'; g.fillText('ยินดีต้อนรับ · WELCOME', w / 2, 158);
  });
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), new THREE.MeshToonMaterial({ map: gateT, gradientMap: gradTex, side: THREE.DoubleSide })); gate.position.set(GX, 2.82, GZ + 0.22); gate.castShadow = true; scene.add(gate);
  [[GX - 2.6, GZ + 0.6], [GX + 2.6, GZ + 0.6]].forEach(([x, z], i) => { for (let k = 0; k < 4; k++) place(scene, F('hedge'), { x: x + (i ? 1 : -1) * k * 1.0, z, s: 1.8, ry: Math.PI / 2 }); });
  // bus stop at the road
  cyl(0.06, 0.06, 2.4, 4.4, 1.2, 20.6, '#2F6F8F'); colliders.push({ x: 4.4, z: 20.6, r: 0.3 });
  const stopT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2F6F8F'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill(); g.fillStyle = '#FFFDF6'; g.textAlign = 'center'; g.font = '700 54px Mali'; g.fillText('ป้ายรถ', w / 2, 112); g.font = '700 78px Mali'; g.fillStyle = '#FFE08A'; g.fillText('70', w / 2, 190); });
  const stop = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshToonMaterial({ map: stopT, gradientMap: gradTex, side: THREE.DoubleSide })); stop.position.set(4.4, 2.5, 20.65); stop.material.side = THREE.FrontSide; scene.add(stop); const stop2 = stop.clone(); stop2.rotation.y = Math.PI; stop2.position.z = 20.55; scene.add(stop2);
  box(2.4, 0.12, 0.5, 6.0, 0.5, 20.6, '#C98A55'); [5.0, 7.0].forEach(x => box(0.1, 0.5, 0.4, x, 0.25, 20.6, '#9C6638'));
  
  const W = (x, z) => [x + OXV, z + OZV];
  return { group: scene, MOJI: [-12.5 + OXV, -1.4 + OZV], LAKE: { ...LAKE, x: LAKE.x + OXV, z: LAKE.z + OZV }, PIER: { ...PIER, x0: PIER.x0 + OXV, x1: PIER.x1 + OXV, z: PIER.z + OZV }, W };
}
