// Thai city for Games 2 and 3 (round 9). Everything is sized to the capybara (about 1.6 tall):
// a storey is about 2.4, a car is about 1.3 tall and 3 long, so buildings tower over cars, not the other way round.
// Layout keeps the old road grid (roads at x/z = +-12, walk limit +-25 / +-24), the plaza, HQ and each game's spots.
import * as THREE from 'three';
import { place, colliders, animated, gradTex, shophouses, streetWires, lanterns } from './world.js';

export const CITY_MODELS = ['sedan', 'suv', 'hatchback-sports', 'taxi', 'van', 'delivery', 'cone'].map(n => `assets/car/${n}.glb`);
const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
const box = (w, h, d, x, y, z, c, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? T(c) : c); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const cyl = (rt, rb, h, x, y, z, c, parent, seg = 10) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
const canvasTex = (w, h, paint) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const hit = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];

// condo / office tower with a window grid
const winTex = (base, glass) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 32) for (let x = 10; x < w; x += 30) { g.fillStyle = glass; g.fillRect(x, y, 20, 20); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, 20, 5); } });
function tower(scene, x, z, w, d, h, base, glass, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const tex = winTex(base, glass); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, Math.round(w / 2.6)), Math.max(1, Math.round(h / 5)));
  const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: gradTex });
  box(w, h, d, 0, h / 2, 0, m, g);
  box(w + 0.3, 0.4, d + 0.3, 0, h + 0.2, 0, '#EADBC0', g);
  box(w * 0.3, 1.2, d * 0.3, w * 0.2, h + 0.9, 0, '#D8CDBA', g);      // rooftop water tank room
  cyl(0.5, 0.5, 1, -w * 0.25, h + 0.9, d * 0.2, '#7FB3C8', g);         // water tank
  box(w + 0.1, 2.6, d + 0.1, 0, 1.3, 0, '#F3E6CC', g);                  // podium
  return g;
}
// a 24-hour convenience store (generic, no real brand)
function conbini(scene, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(6.4, 3.4, 4.6, 0, 1.7, -2.3, '#FFFDF6', g);
  box(6.5, 0.5, 4.7, 0, 3.15, -2.3, '#2E9D63', g); box(6.5, 0.18, 4.7, 0, 2.86, -2.3, '#F28C28', g);
  box(5.6, 2.2, 0.06, 0, 1.2, 0.02, '#BFE6F2', g); box(1.4, 2.2, 0.08, 0, 1.1, 0.06, '#E9F6FA', g);
  const sign = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#2E9D63'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 60px Mali, sans-serif'; c.textAlign = 'center'; c.fillText('ร้านสะดวกซื้อ 24 ชม.', w / 2, 70); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.05), new THREE.MeshBasicMaterial({ map: sign })); s.position.set(0, 3.15, 0.08); g.add(s);
  box(0.6, 0.9, 0.5, 2.6, 0.45, 0.45, '#E84D3D', g);                    // ice cream fridge outside
  return g;
}
// tuk-tuk (built, not a model): 3 wheels, canopy, bench
export function makeTukTuk(col = '#2F7FD0') {
  const g = new THREE.Group();
  box(1.1, 0.5, 2.2, 0, 0.55, 0, col, g); box(1.0, 0.08, 1.6, 0, 1.75, -0.2, '#F4C542', g); box(1.08, 0.06, 1.7, 0, 1.82, -0.2, col, g);
  [[-0.5, 0.3], [0.5, 0.3], [-0.5, -0.9], [0.5, -0.9]].forEach(([x, z]) => box(0.06, 1.2, 0.06, x, 1.2, z, '#D8D8D0', g));
  box(0.9, 0.35, 0.5, 0, 0.95, -0.7, '#C9302C', g); box(0.6, 0.5, 0.06, 0, 1.25, 0.95, '#BFE6F2', g); box(0.7, 0.06, 0.06, 0, 1.0, 0.9, '#3B3B3B', g);
  [[0, 1.0], [-0.55, -0.7], [0.55, -0.7]].forEach(([x, z]) => { const w = cyl(0.26, 0.26, 0.18, x, 0.26, z, '#2E2A26', g, 12); w.rotation.z = Math.PI / 2; });
  return g;
}
function vendorCart(scene, x, z, ry, umb = '#D9603B') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(1.4, 0.8, 0.8, 0, 0.6, 0, '#C98B54', g); box(1.45, 0.06, 0.85, 0, 1.02, 0, '#EADBC0', g);
  [[-0.5, 0.4], [0.5, 0.4]].forEach(([dx, dz]) => { const w = cyl(0.18, 0.18, 0.08, dx, 0.18, dz, '#3B3B3B', g); w.rotation.x = Math.PI / 2; });
  cyl(0.03, 0.03, 1.6, 0, 1.8, 0, '#8A8A84', g);
  const u = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 8), T(umb)); u.position.y = 2.6; g.add(u);
  for (let i = 0; i < 4; i++) box(0.18, 0.12, 0.18, -0.45 + i * 0.3, 1.12, 0, ['#F4A72C', '#8DBF5A', '#D9603B', '#FFE08A'][i], g);
  return g;
}
// elevated skytrain on pillars, a train gliding along (backdrop, north of the city)
function skytrain(scene, z, x0, x1, y = 7.5) {
  const g = new THREE.Group(); scene.add(g);
  box(x1 - x0, 0.7, 2.6, (x0 + x1) / 2, y, z, '#D8D2C4', g);
  for (let x = x0 + 4; x < x1; x += 10) { box(1.0, y - 0.3, 1.0, x, (y - 0.3) / 2, z, '#C9C2B2', g); box(2.8, 0.6, 1.2, x, y - 0.55, z, '#C9C2B2', g); }
  const train = new THREE.Group(); g.add(train);
  for (let i = 0; i < 4; i++) { box(4.2, 1.6, 2.0, i * 4.4, y + 1.15, z, '#F4F1EA', train); box(4.2, 0.35, 2.02, i * 4.4, y + 0.75, z, '#2E9D63', train); box(3.6, 0.6, 2.04, i * 4.4, y + 1.45, z, '#3F5A6A', train); }
  animated.push(t => { train.position.x = x0 + ((t * 6) % (x1 - x0 + 30)) - 20; });
  return g;
}

// a small temple chedi (เจดีย์) with a low wall, for Thai identity
function chedi(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(5.2, 0.5, 5.2, 0, 0.25, 0, '#F3E6CC', g); box(4.0, 0.6, 4.0, 0, 0.8, 0, '#FFFDF6', g); box(3.0, 0.6, 3.0, 0, 1.4, 0, '#FFFDF6', g);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.7), T('#E9C46A')); bell.position.y = 1.7; bell.scale.y = 1.25; bell.castShadow = true; g.add(bell);
  box(1.0, 0.5, 1.0, 0, 3.3, 0, '#E9C46A', g);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3.2, 12), T('#E2B04A')); spire.position.y = 5.1; spire.castShadow = true; g.add(spire);
  [[-2.6, 0], [2.6, 0], [0, -2.6]].forEach(([dx, dz]) => box(dx ? 0.2 : 5.4, 0.9, dz ? 0.2 : 5.4, dx, 0.45, dz, '#F6E7C1', g));
  [-1.6, 1.6].forEach(dx => { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), T('#5E9E4A')); t.position.set(dx, 1.6, 2.2); g.add(t); cyl(0.12, 0.15, 1.2, dx, 0.6, 2.2, '#8A5A3B', g); });
  return g;
}
// a weekend market: rows of striped tents with goods
function market(scene, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const cols = [['#D9603B', '#FFF6E0'], ['#2F7FD0', '#FFF6E0'], ['#2E9D63', '#FFF6E0']];
  for (let i = 0; i < 3; i++) { const [a] = cols[i]; const cx = (i - 1) * 2.4;
    [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]].forEach(([dx, dz]) => cyl(0.04, 0.04, 2.2, cx + dx, 1.1, dz, '#D8D8D0', g));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.7, 4), T(a)); roof.rotation.y = Math.PI / 4; roof.position.set(cx, 2.5, 0); roof.scale.set(1, 1, 1.05); roof.castShadow = true; g.add(roof);
    box(1.9, 0.75, 1.0, cx, 0.4, 0, '#C98B54', g);
    for (let k = 0; k < 4; k++) box(0.3, 0.22, 0.3, cx - 0.6 + k * 0.4, 0.88, 0, ['#F4A72C', '#8DBF5A', '#D9603B', '#FFE08A', '#F2A7BE'][(k + i) % 5], g); }
  return g;
}
// ---------- the city ----------
// opts.keep: rectangles [x0, x1, z0, z1] that must stay empty (plaza spots, game buildings)
// opts.player: the player object, so traffic stops for Kapi
export function thaiCity(scene, { keep = [], player = null, rowsOnly = false, extras = false, traffic = true } = {}) {
  const blockers = [...keep, [-10, 10, -10, 10], [-3.9, 3.9, -23, -17]];   // plaza + HQ
  const ok = r => !blockers.some(b => hit(r, b));
  // shophouse rows facing each road (front sits on the sidewalk)
  const ROWS = [
    { x: -8.4, z: -14.6, ry: 0, n: 2 }, { x: 8.4, z: -14.6, ry: 0, n: 2 },
    { x: -8.4, z: 14.6, ry: Math.PI, n: 2 }, { x: 8.4, z: 14.6, ry: Math.PI, n: 2 },
    { x: -14.6, z: -8.4, ry: Math.PI / 2, n: 2 }, { x: -14.6, z: 8.4, ry: Math.PI / 2, n: 2 },
    { x: 14.6, z: -8.4, ry: -Math.PI / 2, n: 2 }, { x: 14.6, z: 8.4, ry: -Math.PI / 2, n: 2 },
    // outer edge rows (backs to the walk limit)
    { x: -18.5, z: -21.2, ry: 0, n: 2 }, { x: 18.5, z: -21.2, ry: 0, n: 2 },
  ];
  ROWS.forEach((r, i) => {
    // body sits 3 deep behind the front edge; f = direction the shop fronts face
    const half = r.n * 3.2 / 2, fx = Math.round(Math.sin(r.ry)), fz = Math.round(Math.cos(r.ry));
    const cx = r.x - fx * 1.5, cz = r.z - fz * 1.5, hx = fx ? 1.5 : half, hz = fz ? 1.5 : half;
    const rect = [cx - hx, cx + hx, cz - hz, cz + hz];
    if (!ok(rect)) return;
    shophouses(scene, { x: r.x, z: r.z, ry: r.ry, n: r.n, seed: 21 + i * 7 });
    colliders.push({ box: rect });
  });
  if (rowsOnly) return;
  // corner blocks: condo / office towers, a convenience store
  [[-19, -14.8, 6, 5, 16, '#F3E6CC', '#7FB3C8'], [19.5, 16.5, 6, 6, 12, '#E9D2C0', '#6FA5BD'], [-19.5, 18.5, 6, 5, 20, '#DDE7E4', '#5E95AD']].forEach(([x, z, w, d, h, b, gl]) => {
    const rect = [x - w / 2, x + w / 2, z - d / 2, z + d / 2]; if (!ok(rect)) return; tower(scene, x, z, w, d, h, b, gl); colliders.push({ box: rect });
  });
  { const x = 19.5, z = -17.5, rect = [x - 3.2, x + 3.2, z - 4.6, z]; if (ok([x - 3.2, x + 3.2, z - 4.6, z + 1])) { conbini(scene, x, z + 0.6, 0); colliders.push({ box: [x - 3.2, x + 3.2, z - 4.0, z + 0.6] }); } }
  // skyline ring behind the walk limit (backdrop only)
  let s = 5; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const SK = [['#F3E6CC', '#7FB3C8'], ['#E9D2C0', '#6FA5BD'], ['#DDE7E4', '#5E95AD'], ['#F6E7C1', '#8FB8C9'], ['#E8DCEF', '#7E9CC0']];
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 36 + rnd() * 10, [b, gl] = SK[i % SK.length]; tower(scene, Math.cos(a) * r, Math.sin(a) * r, 5 + rnd() * 4, 5 + rnd() * 3, 12 + rnd() * 22, b, gl, -a); }
  skytrain(scene, -31, -70, 70);
  if (extras) {
    if (ok([-22.4, -16.6, -1.4, 4.4])) { chedi(scene, -19.5, 1.5); colliders.push({ box: [-22.2, -16.8, -1.2, 4.2] }); }
    if (ok([16.6, 22.4, 0.6, 5.6])) { market(scene, 19.5, 3.0, -Math.PI / 2); colliders.push({ box: [18.4, 20.6, -0.6, 6.6] }); }
  }
  // power lines, bunting and lanterns along the roads
  streetWires(scene, [-24, -13.2], [-13.2, -13.2]); streetWires(scene, [13.2, -13.2], [24, -13.2]); streetWires(scene, [-24, 13.2], [-13.2, 13.2], { bunting: false }); streetWires(scene, [13.2, 13.2], [24, 13.2], { bunting: false });
  streetWires(scene, [-13.2, -24], [-13.2, -13.2], { bunting: false }); streetWires(scene, [13.2, -24], [13.2, -13.2]);
  lanterns(scene, [-8, -10.8], [8, -10.8], 4.3, 8);
  // street food carts on the sidewalks around the plaza
  [[-9.0, -5.5, Math.PI / 2, '#D9603B'], [9.0, 5.5, -Math.PI / 2, '#2E9D63'], [-5.5, 9.0, Math.PI, '#F4A72C'], [5.6, -9.0, 0, '#2F7FD0']].forEach(([x, z, ry, c]) => {
    const rect = [x - 1, x + 1, z - 1, z + 1]; if (!keep.some(b => hit(rect, b))) { vendorCart(scene, x, z, ry, c); colliders.push({ x, z, r: 0.9 }); }
  });
  // parked cars and tuk-tuks at the kerb (sized to the capybara)
  [['sedan', -18.5, -12.9, Math.PI / 2], ['taxi', 18.5, 12.9, -Math.PI / 2], ['suv', -12.9, 18.0, 0]].forEach(([n, x, z, ry]) => { const rect = [x - 1.6, x + 1.6, z - 1.6, z + 1.6]; if (keep.some(b => hit(rect, b))) return; place(scene, `assets/car/${n}.glb`, { x, z, ry, s: 1.05 }); colliders.push({ x, z, r: 1.3 }); });
  [[12.9, -18.5, 0, '#2F7FD0'], [-12.9, 21.0, Math.PI, '#2E9D63']].forEach(([x, z, ry, c]) => { const k = makeTukTuk(c); k.position.set(x, 0, z); k.rotation.y = ry; scene.add(k); colliders.push({ x, z, r: 1.1 }); });
  [[-12.8, -12.8], [12.8, 12.8], [-12.8, 12.8]].forEach(([x, z]) => place(scene, 'assets/car/cone.glb', { x, z, s: 1.4 }));
  // moving traffic around the ring road; stops if Kapi is in the way
  const lap = (u, lane) => { const L = 24, k = ((u % (4 * L)) + 4 * L) % (4 * L), e = 12 + lane; if (k < L) return [-12 + k, -e, Math.PI / 2]; if (k < 2 * L) return [e, -12 + (k - L), 0]; if (k < 3 * L) return [12 - (k - 2 * L), e, -Math.PI / 2]; return [-e, 12 - (k - 3 * L), Math.PI]; };
  const cars = (traffic ? [['taxi', 0], ['sedan', 30], ['tuk', 55], ['hatchback-sports', 78]] : []).map(([n, u]) => {
    let o; if (n === 'tuk') { o = makeTukTuk('#E8862E'); scene.add(o); } else o = place(scene, `assets/car/${n}.glb`, { s: 1.05 });
    return { o, u, speed: n === 'tuk' ? 3.2 : 4.2 };
  });
  animated.push((t, dt) => cars.forEach(c => {
    const [x, z] = lap(c.u, -0.85); const near = player && Math.hypot(player.position.x - x, player.position.z - z) < 2.6;
    // keep a safe gap to the car in front (all cars share one lane), so a faster car slows down instead of driving into it
    const LAP = 96, gap = Math.min(...cars.filter(o => o !== c).map(o => ((o.u - c.u) % LAP + LAP) % LAP)), want = gap < 5.5 ? 0 : gap < 9 ? c.speed * (gap - 5.5) / 3.5 : c.speed;
    if (!near) c.u += (dt || 0.016) * want;
    const [x2, z2, ry] = lap(c.u, -0.85); const [xa, za] = lap(c.u + 0.6, -0.85);
    c.o.position.set(x2, 0, z2); c.o.rotation.y = Math.atan2(xa - x2, za - z2);
  }));
}
