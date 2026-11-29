// Scene 2 + Game 1 (Locate): arrival at หมู่บ้านบึงคาปี้ (storyboard S3-S4), then "ใครพูดอะไร?" in the village,
// then the thank-you + reputation ending (storyboard S5-S6). Content comes from data.js (verified).
import { makeCityBus } from './busmodel.js';
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, skyAndClouds, path, steam, signBoard, colliders, animated, gradTex, shophouses, streetWires, lanterns } from './world.js';
import { makeCritter, animateCritter } from './critters.js';
import { createUI, createControls, esc, gloom, bookHTML, tapTalk, walkText, talkText, INPUT, clearOfHud } from './ui.js';
import { portrait } from './portrait.js';
import { tutor } from './tutor.js';
import { gloss } from './vocab.js';
import { addWord, guideButton } from './guidebook.js';
import { saveRatio, prevRatio, growthHTML } from './level.js';
import { SPEECH, QUESTIONS, CARDS, RULES } from './data.js';
import { saveReport, openReportBook, starsFor } from './reportbook.js';
import { reportFace } from './reportface.js';
import { generateRound } from './g1gen.js';
import { bond } from './confidant.js';
import { t as tr, LANG } from './i18n.js';
import { DEV, JUMP, devPanel, devTag } from './dev.js';
import { track, trackLive } from './tracker.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const st = { lock: true, focus: null, phase: 'loading', name: 'คาปี้', round: 1, read: new Set(), readEver: { 1: new Set(), 2: new Set() }, qi: 0, yuzu: 0, attempts: 0, hint: 0, tapped: new Set(), picks: new Set(), chunk: false, chunkUsed: false, cards: [], wrongs: [], qStart: 0, results: [] };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st); ui.sfx.preloadMusic(['bus', 'village', 'bank', 'celebration']); ui.sfx.music('loading');   /* 28 Nov: loading-screen music */
const LOG = { scene: 'g1', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
trackLive(() => ({ ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }));
const log = (ev, data = {}) => LOG.events.push({ ev, t: Math.round(performance.now() - LOG.t0) / 1000, ...data });
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- renderer ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BG = new THREE.Color('#FBE7C6'); scene.background = BG; scene.fog = new THREE.Fog(BG, 34, 62);
const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 140); camera.layers.enable(1);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight('#FFF6E6', '#A9CF73', 1.9));
const sun = new THREE.DirectionalLight('#FFE3B8', 2.1);           // warm late-afternoon light (village mood)
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const sky = skyAndClouds(scene, '#8FD0E6', '#FBE7C6');
// easter egg: one cloud is shaped like a bunny, drifting slowly over the village
{ const g = new THREE.Group(), W = new THREE.MeshBasicMaterial({ color: '#FFFFFF' }); g.position.set(-30, 26, -34); scene.add(g);
  const blob = (r, x, y, z, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), W); m.position.set(x, y, z); m.scale.y = sy; g.add(m); };
  blob(3.0, 0, 0, 0, 0.8); blob(2.0, -2.6, -0.6, 0.4); blob(2.0, 2.6, -0.6, 0.4); blob(2.2, 0, 2.6, 0.6);   // body and head
  blob(0.9, -0.9, 5.4, 0.6, 2.4); blob(0.9, 0.9, 5.6, 0.6, 2.4);   // the ears
  animated.push(t => { g.position.x = -30 + ((t * 0.6) % 70); }); }

// ---------- load ----------
const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FO = n => `assets/forest/${n}.glb`, FD = n => `assets/food/${n}.glb`;
const LIST = [
  ...['rock-large'].map(F), 'assets/car/delivery.glb', 'assets/car/taxi.glb', ...['building-type-l', 'building-type-o', 'building-type-b', 'building-type-d', 'building-type-e', 'building-type-h', 'fence-low'].map(n => `assets/suburban/${n}.glb`), ...['patch-dirt'].map(n => `assets/forest/${n}.glb`),
  ...['stall-red', 'stall-green', 'stall-bench', 'stall-stool', 'cart', 'lantern', 'fountain-round', 'watermill', 'tree', 'tree-high', 'tree-crooked', 'tree-high-round', 'hedge', 'hedge-large', 'fence', 'rock-large', 'banner-red', 'banner-green'].map(F),
  ...['building-type-a', 'building-type-c', 'building-type-f', 'building-type-g', 'building-type-k', 'building-type-n', 'building-type-r', 'tree-large', 'planter'].map(S),
  ...['tree', 'tree-high', 'bridge', 'rocks-low', 'stones', 'plant', 'patch-grass', 'building-roof', 'flag'].map(FO),
  'assets/car/wheel-truck.glb',
  ...['orange', 'lemon', 'pumpkin', 'watermelon', 'cabbage', 'fish', 'barrel', 'apple', 'ice-cream-cup', 'carrot', 'corn'].map(FD),
];
await loadCapy();
await preload(LIST, p => $('#loading .bar i').style.width = (20 + p * 80) + '%');

// ---------- builders ----------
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
  const sh = new THREE.Shape(); sh.absarc(0, 0, 90, 0, Math.PI * 2, false);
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
place(scene, F('stall-red'), { x: -4.2, z: -10.2, s: 2.3, col: 1.4 });
place(scene, F('stall-green'), { x: 0, z: -10.6, s: 2.3, col: 1.4 });
place(scene, F('stall-red'), { x: 4.2, z: -10.2, s: 2.3, col: 1.4, tex: 'yellow' });
[['watermelon', -4.7, .9], ['pumpkin', -3.7, .9], ['orange', -0.6, 1.6], ['lemon', 0, 1.6], ['orange', 0.5, 1.6], ['apple', 0.2, 1.5], ['cabbage', 3.7, 1], ['carrot', 4.4, 1.3], ['corn', 4.9, 1.3], ['fish', -4.3, 1.1]].forEach(([n, x, s], i) => place(scene, FD(n), { x, z: -10.2 + (i % 2) * 0.25, y: 0.92, s, ry: rng() * 6, noShadow: true }));
place(scene, FD('barrel'), { x: -6.3, z: -9.4, s: 1.2, col: 0.5 }); place(scene, FD('barrel'), { x: 6.4, z: -9.6, s: 1.1, col: 0.5 });
place(scene, 'assets/car/delivery.glb', { x: 9.4, z: -11.2, s: 1.7, ry: -Math.PI / 2.4, col: 1.6 });
place(scene, F('banner-red'), { x: -2.2, z: -11.4, s: 2 }); place(scene, F('banner-green'), { x: 2.2, z: -11.4, s: 2 });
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
// bank interior, built away from the village (fog hides each from the other)
const IN = { x: 90, z: 0 };
{
  const g = new THREE.Group(); g.position.set(IN.x, 0, IN.z); scene.add(g);
  box(8, 0.1, 6, 0, -0.035, 0, '#F6EAD3', g); box(7.6, 0.02, 1.4, 0, 0.03, 1.2, '#BFE6E0', g, false);
  box(8, 3.2, 0.2, 0, 1.6, -3.1, '#CFEDE7', g); box(0.2, 3.2, 6.2, -4.1, 1.6, 0, '#E3F4F1', g); box(0.2, 3.2, 6.2, 4.1, 1.6, 0, '#E3F4F1', g);
  box(8, 0.3, 0.22, 0, 3.05, -3.1, '#2F6F8F', g);
  box(7.0, 0.85, 0.6, 0, 0.43, -1.4, '#2F6F8F', g); box(7.1, 0.08, 0.7, 0, 0.88, -1.4, '#FFFDF6', g);
  for (let x = -3; x <= 3; x += 1.5) box(0.6, 0.05, 0.4, x, 0.94, -1.45, '#FFE08A', g, false);
  box(8, 0.9, 0.04, 0, 0.45, -2.99, '#F4A72C', g, false); [-4.0, 4.0].forEach(x => box(0.04, 0.9, 6, x * 0.995, 0.45, 0, '#F4A72C', g, false));
  [-1.4, 1.4].forEach(z => { box(0.05, 1.0, 1.1, -3.98, 1.9, z, '#9ED8EE', g, false); box(0.05, 1.0, 1.1, 3.98, 1.9, z, '#9ED8EE', g, false); });
  [-2, 0, 2].forEach(x => { cyl(0.01, 0.01, 0.6, x, 2.9, 0.4, '#3B2A20', g); const l = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 12, 1, true), T('#FFE08A')); l.position.set(x, 2.55, 0.4); g.add(l); });
  [-2.4, 0, 2.4].forEach(x => { box(0.5, 0.35, 0.05, x - 0.3, 1.12, -1.62, '#2F3A40', g, false); });
  const pT = (a, b, c) => canvasTex(300, 400, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = '#FFFDF6'; q.fillRect(14, 14, w - 28, h - 28); q.fillStyle = '#2F6F8F'; q.font = '700 34px Mali'; q.textAlign = 'center'; a.split(' ').forEach((l, i) => q.fillText(l, w / 2, 90 + i * 46)); q.fillStyle = c; q.font = '700 26px Mali'; b.split(' ').forEach((l, i) => q.fillText(l, w / 2, 250 + i * 36)); });
  [[pT('ธนาคาร ไม่ขอ รหัสโอทีพี', 'ทางโทรศัพท์ ทุกกรณี', '#F2A7BE'), -2.6], [pT('ไม่แน่ใจ วางสายก่อน', 'โทรกลับ เบอร์ทางการ', '#7FCFC4'), 2.6]].forEach(([tx, x]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), new THREE.MeshToonMaterial({ map: tx, gradientMap: gradTex })); m.position.set(x, 2.25, -2.99); g.add(m); });
  const lg = canvasTex(512, 96, (q, w, h) => { q.fillStyle = '#2F6F8F'; q.beginPath(); q.roundRect(0, 0, w, h, 24); q.fill(); q.fillStyle = '#FFE08A'; q.font = '700 50px Mali'; q.textAlign = 'center'; q.fillText('ธนาคารคาปิไทย', w / 2, 66); });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.45), new THREE.MeshBasicMaterial({ map: lg })); m.position.set(0, 2.55, -2.99); g.add(m); }
  [[-3.2, 1.6], [-3.2, 0.6]].forEach(([x, z]) => { box(0.7, 0.45, 0.7, x, 0.23, z, '#F4A72C', g); box(0.7, 0.6, 0.12, x - 0.3, 0.65, z, '#F4A72C', g); });
  [[-1.2, 0.3], [1.2, 0.3]].forEach(([x, z]) => { cyl(0.04, 0.04, 0.9, x, 0.45, z, '#C9C2B8', g); });
  box(2.4, 0.05, 0.05, 0, 0.85, 0.3, '#D9603B', g, false);
  place(g, FO('plant'), { x: 3.5, z: -2.5, s: 1.8 }); cyl(0.25, 0.2, 0.4, 3.5, 0.2, -2.5, '#F2A7BE', g);
  box(0.9, 2.1, 0.08, 3.4, 1.05, 2.96, '#9ED8EE', g, false);
  colliders.push({ box: [IN.x - 3.6, IN.x + 3.6, IN.z - 1.75, IN.z - 1.05] }, { x: IN.x - 3.2, z: 1.6, r: 0.4 }, { x: IN.x - 3.2, z: 0.6, r: 0.4 });
  { const ph = new THREE.Group(); ph.position.set(0.7, 0.935, -1.5); ph.rotation.y = 0.5; g.add(ph);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.3), T('#2F3A40')); ph.add(b);
    const st = canvasTex(64, 64, (q, w, h) => { q.fillStyle = '#F2A7BE'; q.beginPath(); q.arc(32, 40, 18, 0, 7); q.fill(); q.beginPath(); q.ellipse(24, 14, 6, 14, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(40, 14, 6, 14, 0, 0, 7); q.fill(); q.fillStyle = '#2A1E16'; q.beginPath(); q.arc(26, 40, 3, 0, 7); q.fill(); q.beginPath(); q.arc(38, 40, 3, 0, 7); q.fill(); });
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: st, transparent: true })); sk.rotation.x = -Math.PI / 2; sk.position.y = 0.012; ph.add(sk); }
  colliders.push({ box: [IN.x - 1.3, IN.x + 1.3, IN.z + 0.2, IN.z + 0.4] }, { x: IN.x + 3.5, z: IN.z - 2.5, r: 0.45 },   // queue rope, plant
    { box: [IN.x - 5, IN.x - 3.85, IN.z - 4, IN.z + 4] }, { box: [IN.x + 3.85, IN.x + 5, IN.z - 4, IN.z + 4] }, { box: [IN.x - 5, IN.x + 5, IN.z - 4, IN.z - 2.9] }, { box: [IN.x - 5, IN.x + 5, IN.z + 2.95, IN.z + 4] });
}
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
// round 8: แม่มะนาว's kitchen (a second interior, far away like the bank). She is cooking for tomorrow's market.
const KIT = { x: 120, z: 0 };
{
  const g = new THREE.Group(); g.position.set(KIT.x, 0, KIT.z); scene.add(g);
  box(8, 0.1, 6, 0, -0.035, 0, '#D9B48A', g); for (let k = -3; k <= 3; k++) box(0.03, 0.01, 6, k * 1.1, 0.022, 0, '#C49A6C', g, false);
  box(8, 3.2, 0.2, 0, 1.6, -3.1, '#FBE3C0', g); box(0.2, 3.2, 6.2, -4.1, 1.6, 0, '#F7DDB5', g); box(0.2, 3.2, 6.2, 4.1, 1.6, 0, '#F7DDB5', g);
  for (let x = -3.75; x <= 3.75; x += 0.5) for (let y = 1.05; y <= 1.75; y += 0.35) box(0.46, 0.31, 0.02, x, y, -2.99, (Math.round(x * 2 + y * 3) % 2) ? '#BFE6E0' : '#FFFDF6', g, false);   // tiled splashback
  box(7.6, 0.9, 0.7, 0, 0.45, -2.6, '#8C5A33', g); box(7.7, 0.08, 0.8, 0, 0.92, -2.6, '#FFFDF6', g);                       // counter
  box(1.2, 0.08, 0.6, -1.0, 0.98, -2.6, '#3B3B3B', g); [-1.3, -0.7].forEach(x => cyl(0.18, 0.18, 0.02, x, 1.03, -2.6, '#555', g));   // gas stove
  cyl(0.28, 0.24, 0.32, -1.3, 1.2, -2.6, '#C0C6C8', g); cyl(0.26, 0.26, 0.04, -1.3, 1.37, -2.6, '#3B2A20', g);                    // soup pot
  { const wok = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), T('#2E2E2E')); wok.position.set(-0.7, 1.32, -2.6); g.add(wok); }
  steam(scene, KIT.x - 1.3, KIT.z - 2.6, 0.2);
  box(7.6, 0.06, 0.4, 0, 2.3, -2.85, '#C98A55', g); box(7.6, 0.06, 0.4, 0, 2.9, -2.85, '#C98A55', g);                      // shelves
  const foods = ['apple', 'banana', 'bread', 'cabbage', 'carrot', 'corn', 'lemon', 'orange', 'pear', 'pineapple', 'pumpkin', 'mug', 'cup-tea', 'fish'];
  foods.forEach((f, i) => place(g, FD(f), { x: -3.4 + (i % 7) * 1.1, z: -2.85, y: i < 7 ? 2.33 : 2.93, s: 1.2 }));
  [['watermelon', 1.6, -2.6], ['pumpkin', 2.4, -2.6], ['lemon', 0.6, -2.55], ['orange', 0.9, -2.5]].forEach(([f, x, z]) => place(g, FD(f), { x, z, y: 0.96, s: 1.3 }));
  box(0.9, 1.9, 0.7, 3.5, 0.95, -2.5, '#EAF4F2', g); box(0.04, 0.5, 0.05, 3.1, 1.3, -2.14, '#B9C2C4', g, false);             // fridge
  box(1.8, 0.08, 1.1, -2.2, 0.75, 0.6, '#C98A55', g); [[-2.95, 0.15], [-1.45, 0.15], [-2.95, 1.05], [-1.45, 1.05]].forEach(([x, z]) => cyl(0.04, 0.04, 0.75, x, 0.37, z, '#8C5A33', g));   // table
  ['fish', 'bread', 'apple'].forEach((f, i) => { cyl(0.18, 0.15, 0.03, -2.7 + i * 0.5, 0.8, 0.6, '#FFFDF6', g); place(g, FD(f), { x: -2.7 + i * 0.5, z: 0.6, y: 0.82, s: 1.0 }); });
  [[-3.3, 1.7], [-1.1, 1.7]].forEach(([x, z]) => { box(0.5, 0.45, 0.5, x, 0.23, z, '#F4A72C', g); });
  box(1.2, 1.0, 0.05, -2.0, 1.9, -2.99 + 0.001, '#9ED8EE', g, false);
  [-1.8, 1.2].forEach(x => { cyl(0.01, 0.01, 0.6, x, 2.9, 0.2, '#3B2A20', g); const l = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 12, 1, true), T('#F4A72C')); l.position.set(x, 2.55, 0.2); g.add(l); });
  box(0.9, 2.1, 0.08, 3.4, 1.05, 2.96, '#C98A55', g, false);
  colliders.push({ box: [KIT.x - 3.9, KIT.x + 3.9, KIT.z - 3.0, KIT.z - 2.15] }, { box: [KIT.x - 3.2, KIT.x - 1.2, KIT.z + 0.0, KIT.z + 1.2] }, { x: KIT.x - 3.3, z: 1.7, r: 0.35 }, { x: KIT.x - 1.1, z: 1.7, r: 0.35 });
  colliders.push({ box: [KIT.x - 5, KIT.x - 3.85, -4, 4] }, { box: [KIT.x + 3.85, KIT.x + 5, -4, 4] }, { box: [KIT.x - 5, KIT.x + 5, 2.95, 4] });
}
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

// ---------- the route 70 bus (simple version of the cutscene bus) ----------
// same route 70 bus as the bus cutscene (busmodel.js). Here the camera sees its other side, so it is mirrored
// front to back stays the same; the side sign is flipped back so the text still reads the right way
const { bus, body: busBody, WIN: BWIN } = makeCityBus(scene, 'assets/car/wheel-truck.glb'); scene.add(bus);
// the same passengers as the bus ride (Kapi sits at the window until getting off)
const busKapi = makeCapy({ hideBag: true, kapi: true }); busKapi.scale.setScalar(1.7 / busKapi.userData.height); busKapi.position.set(BWIN[1] + 0.05, 1.2, 0.25); busKapi.rotation.y = 0.35; busBody.add(busKapi);
[{ kind: 'cat', x: BWIN[0] + 0.1, ry: 0.6 }, { kind: 'owl', x: BWIN[2] - 0.1, ry: -0.2 }, { kind: 'duck', x: BWIN[3] + 0.1, ry: 1.0 }].forEach(p => { const o = makeCritter(p.kind); o.scale.setScalar(1.05); o.position.set(p.x, 1.38, 0.1); o.rotation.y = p.ry; busBody.add(o); });
bus.scale.set(0.85, 0.85, -0.85); bus.traverse(o => { if (o.userData.flipText) o.scale.x = -1; });
bus.position.set(-40, 0, 22.6); bus.visible = false;

// ---------- characters ----------
const fruit = (n, s, tint) => { const o = place(scene, FD(n), { s, tint }); scene.remove(o); return o; };
const LOOK = {
  yuzu: { polo: PAL.sakura, trim: '#C96E8C', collar: PAL.cream, scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, scale: 0.95, fur: '#B97B4F' },
  moji: { polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' },
  manao: { polo: PAL.meadow, trim: '#5E8E37', collar: PAL.cream, scarf: PAL.maple, scarfDark: '#A9452A', scarfLight: '#EE8A66', hideBag: true, hideCrest: true },
  bingsu: { polo: PAL.teal, trim: '#4E9E94', collar: PAL.cream, scarf: PAL.sakura, scarfDark: '#D9839E', scarfLight: '#FBC8D7', bag: PAL.maple, bagLight: '#EE8A66', bagDark: '#A9452A', hideCrest: true, scale: 0.78 },
  barami: { polo: PAL.river, trim: '#1E4D66', collar: '#FFFFFF', scarf: PAL.yuzu, scarfDark: '#C9831A', scarfLight: '#FFCB6B', hideBag: true, hideCrest: true, scale: 1.05 },
};
const DRESS = {
  yuzu: c => { hat(c, fruit('orange', 2.0)); const cane = cyl(0.03, 0.03, 0.7, 0.32, 0.35, 0.12, '#7A4A26', c.userData.body); cane.rotation.z = 0.12; },
  moji: c => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), T('#FFF8EC')); m.scale.y = 0.7; m.castShadow = true; hat(c, m, 0.08); const cane = cyl(0.03, 0.03, 0.7, 0.32, 0.35, 0.12, '#7A4A26', c.userData.body); cane.rotation.z = 0.12; },
  manao: c => hat(c, fruit('lemon', 1.8, '#C8F08A')),
  bingsu: c => hat(c, fruit('ice-cream-cup', 1.2)),
  barami: c => { const tie = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), T('#2F6F8F')); tie.rotation.x = Math.PI; tie.scale.z = 0.4; tie.position.set(0, c.userData.height * 0.5, 0.33); c.userData.body.add(tie); },
};
const NPC = {
  yuzu: { name: 'ยายยูซุ', color: '#E26D8F', at: [0.6, 4.2], ry: 0.2, pitch: 1.1, role: 'คุณยายผู้ถาม' },
  moji: { name: 'ปู่โมจิ', color: '#3F7A4F', at: [-12.5, -1.4], ry: -Math.PI / 2, pitch: 0.7, role: 'สามีของยาย' },
  manao: { name: 'แม่มะนาว', color: '#6E9E3A', at: [KIT.x - 1.0, KIT.z - 1.75], ry: Math.PI, pitch: 1.05, role: 'แม่ค้าตลาดเช้า' },
  bingsu: { name: 'น้องบิงซู', color: '#3E9C92', at: [7.6, 0.8], ry: 0, pitch: 1.5, role: 'นักเรียน ม.3' },
  barami: { name: 'พี่บารมี', color: '#2F6F8F', at: [IN.x, IN.z - 2.2], ry: 0, pitch: 0.85, role: 'พนักงานธนาคาร' },
};
/* 29 Nov playtest: 5 hearts (was 4); the first miss on each question is still free */
const HEARTS = 5; st.hearts = HEARTS;
const IDS = ['manao', 'bingsu', 'barami'];   // 2026-11-27: ปู่โมจิ removed, the player finds 3 people
for (const [id, n] of Object.entries(NPC)) {
  const c = makeCapy(LOOK[id]); DRESS[id](c);
  c.position.set(n.at[0], 0, n.at[1]); c.rotation.y = n.ry; scene.add(c);
  n.obj = c; n.ry0 = n.ry; n.col = { x: n.at[0], z: n.at[1], r: 0.45 }; colliders.push(n.col);
}
const moveNPC = (id, x, z) => { const n = NPC[id]; n.obj.position.set(x, 0, z); n.col.x = x; n.col.z = z; };
// ---------- everyone is busy with something (village life) ----------
// Each informant has a home activity that plays while they are at their spot; props hide when they leave it.
const V3 = new THREE.Vector3();
place(scene, F('stall-stool'), { x: NPC.moji.at[0] + 0.05, z: NPC.moji.at[1], s: 1.6 });
{ // ปู่โมจิ fishing off the end of the pier
  const n = NPC.moji, o = n.obj, b = o.userData.body, L = o.userData.limbs, h = o.userData.height;
  const rodG = new THREE.CylinderGeometry(0.018, 0.03, 2.4, 6); rodG.translate(0, 1.2, 0);
  const rod = new THREE.Mesh(rodG, T('#8C5A33')); rod.position.set(0.12, h * 0.42, 0.28); rod.rotation.x = 1.05; b.add(rod);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), T('#D9603B')); scene.add(bob);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 10 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#FFFDF6' })); scene.add(line);
  let catchT = 6;
  n.act = (t, dt, home) => {
    rod.visible = bob.visible = line.visible = home; if (!home) return;
    o.position.y = 0.42; if (L.legR) L.legR.rotation.x = -1.35; if (L.legL) L.legL.rotation.x = -1.35;
    if (L.armR) L.armR.rotation.x = -1.1; if (L.armL) L.armL.rotation.x = -0.9;
    catchT -= dt; const pull = catchT < 0 ? Math.sin(Math.min(1, -catchT / 0.8) * Math.PI) : 0; if (catchT < -0.8) { catchT = 7 + Math.random() * 5; splash(bob.position.x, bob.position.z); }
    rod.rotation.x = 1.05 - pull * 0.6 + Math.sin(t * 1.3) * 0.03;
    const tip = rod.localToWorld(V3.set(0, 2.4, 0)).clone();
    const fx = o.position.x + Math.sin(o.rotation.y) * 3.1, fz = o.position.z + Math.cos(o.rotation.y) * 3.1;
    bob.position.set(fx, -0.08 + Math.sin(t * 2.2) * 0.03 - (catchT < 1.2 && catchT > 0 ? Math.abs(Math.sin(t * 14)) * 0.06 : 0) + pull * 0.4, fz);
    const pos = line.geometry.attributes.position; for (let i = 0; i < 10; i++) { const k = i / 9; pos.setXYZ(i, tip.x + (bob.position.x - tip.x) * k, tip.y + (bob.position.y - tip.y) * k - Math.sin(k * Math.PI) * 0.35 * (1 - pull), tip.z + (bob.position.z - tip.z) * k); } pos.needsUpdate = true;
  };
  n.noTurn = true;
  // 2026-11-27: Grandpa is no longer in Game 1 (only 3 people to find). Hide him and his fishing gear, then drop him from the cast.
  /* 28 Nov: he is back on his stool fishing (scenery only: not one of the 3 people to find) */
  const act = n.act; animated.push((t, dt) => act(t, dt || 0.016, true)); delete NPC.moji;
}
{ // แม่มะนาว arranging fruit on her stall
  const n = NPC.manao, o = n.obj, L = o.userData.limbs;
  n.act = (t, dt, home, near) => { if (!home || near) return; if (L.armR) L.armR.rotation.x = -1.25 + Math.sin(t * 2.4) * 0.35; if (L.armL) L.armL.rotation.x = -1.1 + Math.sin(t * 2.4 + 2) * 0.35; o.userData.body.rotation.x = 0.12; };
}
{ // น้องบิงซู on the bench with her phone, her kite tied to the bench
  const n = NPC.bingsu, o = n.obj, b = o.userData.body, L = o.userData.limbs, h = o.userData.height;
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.03), T('#2F3A40')); phone.position.set(0, h * 0.45, 0.32); phone.rotation.x = -0.6; b.add(phone);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshBasicMaterial({ color: '#BFE6F2' })); scr.position.z = 0.017; phone.add(scr);
  const kite = new THREE.Group(); scene.add(kite);
  const ks = new THREE.Shape(); ks.moveTo(0, 0.55); ks.lineTo(0.38, 0); ks.lineTo(0, -0.7); ks.lineTo(-0.38, 0); ks.lineTo(0, 0.55);
  kite.add(new THREE.Mesh(new THREE.ShapeGeometry(ks), new THREE.MeshToonMaterial({ color: '#F2A7BE', gradientMap: gradTex, side: THREE.DoubleSide })));
  const tail = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshBasicMaterial({ color: ['#FFE08A', '#7FCFC4'][i % 2], side: THREE.DoubleSide })); kite.add(m); tail.push(m); }
  const kl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#FFFDF6' })); scene.add(kl);
  n.act = (t, dt, home) => {
    phone.visible = kite.visible = kl.visible = home; if (!home) return;
    o.position.y = 0.36; if (L.legR) L.legR.rotation.x = -1.4; if (L.legL) L.legL.rotation.x = -1.4;
    if (L.armR) L.armR.rotation.x = -1.0; if (L.armL) L.armL.rotation.x = -1.0; if (L.head) L.head.rotation.x = 0.22 + Math.sin(t * 0.8) * 0.05;
    kite.position.set(n.at[0] + 2.8 + Math.sin(t * 0.7) * 0.6, 7.2 + Math.sin(t * 1.1) * 0.4, n.at[1] - 3.2); kite.rotation.z = Math.sin(t * 1.3) * 0.25; kite.lookAt(camera.position);
    tail.forEach((m, i) => m.position.set(Math.sin(t * 4 + i) * 0.12, -0.8 - i * 0.22, 0));
    const p = kl.geometry.attributes.position; p.setXYZ(0, n.at[0] + 0.7, 0.5, n.at[1]); p.setXYZ(1, kite.position.x, kite.position.y - 0.6, kite.position.z); p.needsUpdate = true;
  };
  n.noTurn = true;
}
{ // พี่บารมี at his counter, typing
  const n = NPC.barami, L = n.obj.userData.limbs;
  n.act = (t, dt, home, near) => { if (!home || near) return; if (L.armR) L.armR.rotation.x = -1.1 + Math.abs(Math.sin(t * 9)) * 0.12; if (L.armL) L.armL.rotation.x = -1.1 + Math.abs(Math.sin(t * 9 + 1.5)) * 0.12; };
}
// bathers with yuzu fruit on their heads (village tradition from the game doc)
[[-0.9, -0.6, 0.6], [1.0, 0.4, -2.4]].forEach(([x, z, ry], i) => {
  const c = makeCapy({ polo: PAL.cream, trim: PAL.cream, collar: PAL.cream, hideBag: true, hideCrest: true, hideScarf: true, scale: 0.62 });
  c.position.set(x, -0.3, z); c.rotation.y = ry; scene.add(c); hat(c, fruit('orange', 2.0));
  animated.push((t, dt) => { c.position.y = -0.3 + Math.sin(t * 1.3 + i * 2) * 0.03; animateCapy(c, dt, false, t); });
});
// ambient elderly villagers (70% of the village are elders)
const AMB = [
  { kind: 'turtle', name: 'ยายเต่า', tip: 'เคล็ดลับยาย: จำคำสำคัญ 2 ถึง 3 คำ แล้วกวาดตาหาในคำพูดของแต่ละคน', at: [-18.6, 1.4], y: 0.55, ry: 0.6, line: 'อาบแดดริมบึงสบายที่สุด แต่ช่วงนี้มีเบอร์แปลก ๆ โทรมาบ่อยจังเลยจ้ะ', act: 'sun' },
  { kind: 'owl', name: 'ตานกฮูก', tip: 'ประโยคที่คล้ายกันหลอกตาได้ ต้องตรงทุกคำนะ ฮู้', at: [-3.2, 10.4], y: 0.42, ry: 0.5, line: 'ข้อความบอกว่าได้รางวัล ตาก็ยังไม่ได้กดนะ ฮู้ ๆ', act: 'paper' },
  { kind: 'duck', name: 'ป้าเป็ด', tip: 'เมื่อวานมีคนโทรมาบอกว่าบัญชีป้าจะโดนระงับ ป้าวางสายเลย ก๊าบ!', at: [5.4, -9.2], ry: Math.PI, line: 'ผักสด ๆ จ้า ก๊าบ!', act: 'sell' },
  { kind: 'frog', name: 'ลุงอ๊บ', tip: 'อ่านไม่ทันก็เปิดโหมดหั่นท่อน อ่านทีละท่อนง่ายขึ้นเยอะ อ๊บ', at: [9.6, -6.6], ry: -0.4, line: 'ผักบุ้งปีนี้งามมาก รดน้ำทุกเช้าเลย อ๊บ!', act: 'water' },
  { kind: 'cat', name: 'ป้าเหมียว', tip: 'ลืมว่าใครพูดอะไร กลับไปฟังเจ้าตัวซ้ำได้นะเหมียว', at: [-4.5, -6.2], ry: 0.6, line: 'กวาดลานหน้าบ้านทุกวัน ใจก็สะอาดด้วยเหมียว', act: 'sweep' },
].map(a => { const o = makeCritter(a.kind); o.position.set(a.at[0], a.y || 0, a.at[1]); o.rotation.y = a.ry; scene.add(o); if (!(a.y > 0.5)) colliders.push({ x: a.at[0], z: a.at[1], r: 0.42 }); return { ...a, obj: o, ry0: a.ry }; });
place(scene, F('stall-bench'), { x: -3.2, z: 10.4, s: 2, ry: 0, col: 0.75 });
{ // props for the busy residents
  const by = k => AMB.find(a => a.act === k);
  const owl = by('paper'), np = canvasTex(256, 180, (g, w, h) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3B2A20'; g.font = '700 34px Mali'; g.fillText('ข่าวบึงคาปี้', 14, 44); g.fillStyle = '#C9C2B8'; for (let i = 0; i < 6; i++) g.fillRect(14, 64 + i * 18, i % 2 ? 150 : 220, 8); });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.38), new THREE.MeshToonMaterial({ map: np, gradientMap: gradTex, side: THREE.DoubleSide })); paper.position.set(0, 0.75, 0.38); owl.obj.userData.body.add(paper); owl.prop = paper;
  const frog = by('water'), can = new THREE.Group(); can.position.set(0.32, 0.55, 0.25); frog.obj.userData.body.add(can);
  can.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 10), T('#7FCFC4'))); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 6), T('#7FCFC4')); sp.rotation.x = 1.0; sp.position.set(0, 0.04, 0.18); can.add(sp); frog.prop = can;
  frog.drops = [0, 1, 2, 3].map(i => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: '#9FDDF0' })); scene.add(d); d.userData.k = i / 4; return d; });
  const cat = by('sweep'), broom = new THREE.Group(); broom.position.set(0.25, 0.5, 0.2); cat.obj.userData.body.add(broom);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), T('#C98A55')); st.position.y = -0.1; broom.add(st);
  const bh = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), T('#E8CFA0')); bh.position.y = -0.6; bh.rotation.x = Math.PI; broom.add(bh); broom.rotation.x = 0.5; cat.prop = broom;
  const duck = by('sell'); const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.3, 10, 1, true, -1, 2), T('#F2A7BE')); apron.position.y = 0.45; duck.obj.userData.body.add(apron);
}
function ambAct(a, t, dt, near) {
  const b = a.obj.userData.body;
  if (a.act === 'paper' && a.prop) a.prop.rotation.y = Math.sin(t * 0.5) * 0.15;
  if (a.act === 'water' && a.prop) { a.prop.rotation.x = near ? 0 : 0.7 + Math.sin(t * 1.5) * 0.15; a.drops.forEach(d => { d.visible = !near; const k = (t * 0.9 + d.userData.k) % 1; const sp = a.prop.localToWorld(V3.set(0, 0.1, 0.32)); d.position.set(sp.x + k * 0.1, sp.y - k * 0.5, sp.z + k * 0.15); }); }
  if (a.act === 'sweep' && a.prop) { if (!near) { b.rotation.y = Math.sin(t * 3) * 0.35; a.prop.rotation.z = Math.sin(t * 3) * 0.4; } else b.rotation.y = 0; }
  if (a.act === 'sell') b.position.y = Math.abs(Math.sin(t * 3)) * 0.05;
  if (a.act === 'sun') b.rotation.z = Math.sin(t * 0.5) * 0.05;
}

const player = makeCapy({ kapi: true }); player.position.set(1.8, 0, 18.6); player.rotation.y = Math.PI; scene.add(player); player.userData.vy = 0;

// ---------- cast (portraits for the dialogue) ----------
const meImg = mood => portrait({ kapi: true }, { side: 'L', mood });
ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 });
for (const [id, n] of Object.entries(NPC)) {
  const img = mood => portrait(LOOK[id], { side: 'R', mood, key: 'v_' + id, extra: DRESS[id] });
  ui.setCast(id, { name: n.name, color: n.color, img, side: 'R', pitch: n.pitch, size: id === 'bingsu' ? 0.62 : 0.7 }); n.img = img;
}
['neutral', 'happy', 'worried', 'surprised', 'think'].forEach((m, i) => setTimeout(() => { meImg(m); Object.values(NPC).forEach(n => n.img(m)); }, 60 + i * 120));

// ---------- POIs + labels ----------
const POI = {};
for (const [id, n] of Object.entries(NPC)) POI[id] = { at: n.obj.position, label: n.name, act: () => talk(id), top: () => new THREE.Vector3(n.obj.position.x, n.obj.userData.height + 0.75, n.obj.position.z), btn: id === 'yuzu' ? 'คุย' : 'ฟัง', r: 1.8, id };
const ROOMS = {
  bank: { c: IN, out: [BANK.door[0] + 1.3, BANK.door[1]], outRy: Math.PI / 2, who: 'barami' },
  kitchen: { c: KIT, out: [MDOOR[0] + 1.2, MDOOR[1]], outRy: Math.PI / 2, who: 'manao' },
};
async function enterRoom(k) { if (st.lock) return; const R = ROOMS[k].c; st.lock = true; ui.sfx.click(); if (k === 'bank') ui.sfx.music('bank'); await ui.wipeIn(); st.inside = k; player.position.set(R.x + 2.6, 0, R.z + 1.9); player.rotation.y = -Math.PI * 0.75; camT.copy(player.position); camera.position.set(R.x + 1.3, 4.3, R.z + 7.0); lookCur.set(R.x + 1.5, 1.2, -0.8); await ui.wipeOut(); st.lock = false; log('room_in', { room: k }); }
async function exitRoom() { if (st.lock || !st.inside) return; const o = ROOMS[st.inside]; st.lock = true; ui.sfx.click(); ui.sfx.music('village'); await ui.wipeIn(); st.inside = false; player.position.set(o.out[0], 0, o.out[1]); player.rotation.y = o.outRy; camT.copy(player.position); camera.position.set(camT.x, 9, camT.z + 9.6); lookCur.set(camT.x, 0.6, camT.z - 0.4); await ui.wipeOut(); st.lock = false; }
// Baramee stands behind the bank counter, so give him a longer talk range
if (POI.barami) POI.barami.r = 2.6;
POI.kitDoor = { at: new THREE.Vector3(MDOOR[0] + 0.4, 0, MDOOR[1]), label: 'บ้านแม่มะนาว', act: () => enterRoom('kitchen'), top: () => new THREE.Vector3(MDOOR[0], 3.2, MDOOR[1]), btn: 'เข้า', r: 1.8, door: true };
POI.kitExit = { at: new THREE.Vector3(KIT.x + 3.4, 0, KIT.z + 2.3), label: 'ทางออก', act: () => exitRoom(), top: () => new THREE.Vector3(KIT.x + 3.4, 2.4, KIT.z + 2.3), btn: 'ออก', r: 1.5, door: true };
POI.bankDoor = { at: new THREE.Vector3(BANK.door[0] + 0.6, 0, BANK.door[1]), label: 'ธนาคารคาปิไทย', act: () => enterRoom('bank'), top: () => new THREE.Vector3(BANK.door[0] + 0.3, 3.4, BANK.door[1]), btn: 'เข้า', r: 1.7, door: true };
POI.bankExit = { at: new THREE.Vector3(IN.x + 3.4, 0, IN.z + 2.3), label: 'ทางออก', act: () => exitRoom(), top: () => new THREE.Vector3(IN.x + 3.4, 2.4, IN.z + 2.3), btn: 'ออก', r: 1.5, door: true };
const enterBank = () => enterRoom('bank'), exitBank = () => exitRoom();
AMB.forEach((a, i) => POI['amb' + i] = { at: a.obj.position, label: a.name, act: () => bubble(a, true), top: () => new THREE.Vector3(a.obj.position.x, a.obj.userData.height + 0.6, a.obj.position.z), btn: 'ทัก', r: 1.6, amb: a });
for (const p of Object.values(POI)) { const el = document.createElement('div'); el.className = 'nt'; el.innerHTML = `<div class="mk hidden">!</div><div class="name">${p.label}</div>`; $('#labels').appendChild(el); p.el = el; p.mk = el.querySelector('.mk'); }
function bubble(a, force) {
  // one greeting, then (when you stop to talk) one tip or story bit. No endless repeat chatter.
  if (a.done || (!force && a.said)) return; a.said = 1;
  const show = (txt, ms) => { const b = document.createElement('div'); b.className = 'bub'; b.textContent = txt; $('#labels').appendChild(b); a.bub = b; ui.sfx.voice('capy', 1.3); clearTimeout(a.bt); a.bt = setTimeout(() => { b.remove(); if (a.bub === b) a.bub = null; }, ms); };
  if (!force) return show(a.line, 3400);
  a.done = 1; for (const k in POI) if (POI[k].amb === a) { POI[k].el && POI[k].el.remove(); delete POI[k]; }
  show(a.line, 2600); setTimeout(() => show('💡 ' + a.tip, 5200), 2700);
  log('amb_hi', { who: a.kind });
}
function updateMarkers() {
  const q = QS[st.qi];
  for (const id of Object.keys(NPC)) {
    const mk = POI[id].mk; let txt = '', cls = '';
    if (st.phase === 'return' && id === 'yuzu') txt = '!';
    if (st.phase === 'explore') { if (id === 'yuzu') { if (st.read.size >= IDS.length) txt = '!'; } else if (!st.read.has(id)) txt = '!'; }
    else if (st.phase === 'board') { if (id === 'yuzu') txt = '📋'; }
    else if (st.phase === 'question') { if (id === 'yuzu') txt = ''; else if (st.hint >= 3 && q.answers.some(a => a[0] === id)) { txt = '?'; cls = 'glow'; } else if (st.picks.has(id)) { txt = '✓'; cls = 'pick'; } }
    mk.textContent = txt; mk.className = 'mk ' + cls + (txt ? '' : ' hidden');
  }
  [[POI.bankDoor, 'barami'], [POI.kitDoor, 'manao']].forEach(([d, id]) => { if (d && d.mk) { const m = POI[id].mk; d.mk.textContent = m.textContent; d.mk.className = m.className; } });
}

// ---------- input + movement ----------
let near = null, target = null;
const jump = () => { if (!st.lock && player.position.y <= 0.001) { player.userData.vy = 6.0; ui.sfx.pop(); } };
const ctl = createControls(() => near && !st.lock && near.act(), jump); ctl.show(false);
const keysDown = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keysDown[k] = true; if (k === 'e' && !st.lock && near) { e.preventDefault(); near.act(); } if (k === ' ') { e.preventDefault(); jump(); } });
addEventListener('keyup', e => keysDown[e.key.toLowerCase()] = false);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
/* 29 Nov: no more tap-to-walk (joystick on phones, keys on laptops). Tapping the person you stand next to still talks. */
canvas.addEventListener('pointerdown', e => { if (st.lock) return; tapTalk(e, camera, near); });
$('#prompt').onclick = () => near && !st.lock && near.act();
const PR = 0.42;
const blocked = (x, z) => {
  if (st.inside) { const R = ROOMS[st.inside].c; if (x < R.x - 3.7 + PR || x > R.x + 3.7 - PR || z < R.z - 2.9 + PR || z > R.z + 2.9 - PR) return true; }
  else if (Math.hypot(x * 0.95, z) > 24 || z > 20.8) return true;
  const air = player.position.y > 0.3;   // mid-jump you clear small things (crates, plants, benches, lamps)
  return colliders.some(c => c.fn ? c.fn(x, z) : c.box ? (x > c.box[0] - PR && x < c.box[1] + PR && z > c.box[2] - PR && z < c.box[3] + PR) : (!(c.r <= 0.8 && (air || (player.position.x - c.x) ** 2 + (player.position.z - c.z) ** 2 < (c.r + PR) ** 2)) && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + PR) ** 2));
};
let stepT = 0;
function move(dt) {
  let dx = 0, dz = 0;
  if (!st.lock) {
    if (keysDown.w || keysDown.arrowup) dz--; if (keysDown.s || keysDown.arrowdown) dz++; if (keysDown.a || keysDown.arrowleft) dx--; if (keysDown.d || keysDown.arrowright) dx++;
    dx += ctl.v.x; dz += ctl.v.z;
    if (Math.hypot(dx, dz) > 0.15) target = null; else { dx = dz = 0; if (target) { const tx = target.x - player.position.x, tz = target.z - player.position.z, d = Math.hypot(tx, tz); if (d < 0.2) target = null; else { dx = tx / d; dz = tz / d; } } }
  } else target = null;
  const u = player.userData; u.vy -= 15 * dt; player.position.y = Math.max(0, player.position.y + u.vy * dt); if (player.position.y === 0) u.vy = Math.max(0, u.vy);
  const L = Math.hypot(dx, dz); if (!L) return false;
  const k = Math.min(1, L); dx /= L; dz /= L;
  const p = player.position, sp = 5.4 * dt * k; let moved = false;
  if (!blocked(p.x + dx * sp, p.z + dz * sp)) { p.x += dx * sp; p.z += dz * sp; moved = true; }
  else if (!blocked(p.x + dx * sp, p.z)) { p.x += dx * sp; moved = true; }
  else if (!blocked(p.x, p.z + dz * sp)) { p.z += dz * sp; moved = true; } else target = null;
  let d = Math.atan2(dx, dz) - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, dt * 12);
  if (moved && p.y === 0 && (stepT += dt) > 0.27) { stepT = 0; ui.sfx.step(); }
  return moved && p.y === 0;
}

// ---------- camera ----------
let camShot = null; const lookCur = new THREE.Vector3(); const camT = new THREE.Vector3().copy(player.position);
const shot = (pos, look, speed = 2.2) => { camShot = { pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), speed }; };
function updateCam(dt) {
  let pos, look, sp = 3;
  const f = st.focus && NPC[st.focus] ? NPC[st.focus].obj.position : null;
  if (camShot) { pos = camShot.pos; look = camShot.look; sp = camShot.speed; }
  else if (f) { const mid = f.clone().lerp(player.position, 0.35); pos = new THREE.Vector3(mid.x + 1.2, 4.6, mid.z + 6.4); look = new THREE.Vector3(mid.x, 1.0, mid.z); }
  else if (st.inside) { const R = ROOMS[st.inside].c; camT.lerp(player.position, Math.min(1, dt * 4)); pos = new THREE.Vector3(R.x + (camT.x - R.x) * 0.5, 4.3, R.z + 7.0); look = new THREE.Vector3(R.x + (camT.x - R.x) * 0.6, 1.2, camT.z * 0.3 - 0.8); }
  else { camT.lerp(player.position, Math.min(1, dt * 4)); pos = new THREE.Vector3(camT.x, 9.0, camT.z + 9.6); look = new THREE.Vector3(camT.x, 0.6, camT.z - 0.4); }
  const k = Math.min(1, dt * sp); camera.position.lerp(pos, k); lookCur.lerp(look, k); camera.lookAt(lookCur);
  sun.position.set(camT.x - 9, 15, camT.z + 8); sun.target.position.copy(camT);
}

// ---------- labels / proximity / guide ----------
const v = new THREE.Vector3();
const free = () => ['explore', 'question', 'return', 'board'].includes(st.phase) && !st.lock;
function project() {
  let best = null, bd = 9; const fr = free();
  for (const p of Object.values(POI)) {
    v.copy(p.top()).project(camera);
    const vis = v.z < 1 && fr && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    p.el.style.display = vis ? '' : 'none';
    p.el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; p.el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
    const d = Math.hypot(p.at.x - player.position.x, p.at.z - player.position.z);
    if (p.amb) { if (d < 2.6 && fr) bubble(p.amb); if (p.amb.bub) { p.amb.bub.style.left = p.el.style.left; p.amb.bub.style.top = parseFloat(p.el.style.top) - 26 + 'px'; p.amb.bub.style.display = vis ? '' : 'none'; } }
    if (d < p.r && d < bd && fr) { bd = d; best = p; }
  }
  near = best; ctl.setAct(best ? best.btn : null);
  const pr = $('#prompt');
  if (best && !best.amb) { pr.textContent = `${best.label} (E)`; pr.classList.remove('hidden'); pr.style.left = best.el.style.left; pr.style.top = parseFloat(best.el.style.top) - 30 + 'px'; } else pr.classList.add('hidden');
}
const arrow = new THREE.Group(); scene.add(arrow);
const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), T('#F4A72C')); cone.rotation.x = Math.PI; arrow.add(cone);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), T('#F4A72C')); ring.rotation.x = Math.PI / 2; scene.add(ring);
const edge = document.createElement('div'); edge.id = 'edge'; edge.innerHTML = '<span>➜</span>'; document.body.appendChild(edge);
function goal() { const g = goal0(); if (!g) return null; const room = g === POI.barami ? 'bank' : g === POI.manao ? 'kitchen' : false; if (room === st.inside) return g; if (st.inside) return st.inside === 'bank' ? POI.bankExit : POI.kitExit; return room === 'bank' ? POI.bankDoor : POI.kitDoor; }
function goal0() {
  if (st.lock) return null;
  if (st.phase === 'explore') {
    if (st.read.size >= IDS.length) return POI.yuzu;
    // nearest unread informant
    let best = null, bd = 1e9; IDS.forEach(id => { if (st.read.has(id)) return; const d = player.position.distanceTo(NPC[id].obj.position); if (d < bd) { bd = d; best = POI[id]; } }); return best;
  }
  if (st.phase === 'return') return POI.yuzu;
  if (st.phase === 'question' && st.hint >= 3) { const id = QS[st.qi].answers.find(a => !st.picks.has(a[0]))?.[0]; return id ? POI[id] : null; }
  return null;
}
function updateGuide(t) {
  const g = goal();
  arrow.visible = ring.visible = !!g; edge.style.display = 'none';
  if (!g) return;
  const top = g.top(); arrow.position.set(top.x, top.y + 0.5 + Math.abs(Math.sin(t * 3)) * 0.35, top.z); arrow.rotation.y = t * 1.5;
  ring.position.set(g.at.x, 0.06, g.at.z); ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
  const p = top.clone().project(camera);
  if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.88) {
    let x = p.x, y = p.y; if (p.z > 1) { x = -x; y = -y; }
    const a = Math.atan2(y, x), m = Math.max(Math.abs(x) / 0.72, Math.abs(y) / 0.55);
    edge.style.display = ''; { const P = clearOfHud((x / m + 1) / 2 * innerWidth, (1 - (y / m + 0.12)) / 2 * innerHeight); edge.style.left = P[0] + 'px'; edge.style.top = P[1] + 'px'; }
    edge.firstChild.style.transform = `rotate(${-a}rad)`;
  }
}

// ---------- mini map (29 Nov playtest: players got lost finding the villagers) ----------
// A small map in the top-right corner: the village, the lake, the bank and Mama Manao's house, Kapi as an arrow,
// and each villager's face. While exploring, the ones not heard yet pulse orange; heard ones get a tick.
// People who are inside a building are drawn at its door.
const MM = (() => {
  const W = 52, H = 46, X0 = -26, Z0 = -24, u = x => (x - X0) / W * 100, v = z => (z - Z0) / H * 100;
  const el = document.createElement('div'); el.id = 'mmap'; el.className = 'hidden';
  const ell = (x, z, rx, rz, c) => `<ellipse cx="${u(x)}" cy="${v(z)}" rx="${rx / W * 100}" ry="${rz / H * 100}" fill="${c}"/>`;
  const rect = (x, z, w, d, c) => `<rect x="${u(x - w / 2)}" y="${v(z - d / 2)}" width="${w / W * 100}" height="${d / H * 100}" rx="2" fill="${c}"/>`;
  el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${ell(0, -1.6, 25.2, 23, '#BFE3A0')}${ell(LAKE.x, LAKE.z, LAKE.rx, LAKE.rz, '#7FC6E4')}${rect(BANK.x, BANK.z, BANK.w, BANK.d, '#2F6F8F')}${rect(MDOOR[0] - 1.6, MDOOR[1] - 1.8, 4.2, 3.4, '#C98A55')}${ell(0.6, 4.2, 2.2, 1.8, '#FFFFFF')}${rect(GX, GZ + 1.2, 4, 1.2, '#D9603B')}</svg><b class="mm-t">แผนที่</b>`;
  const where = id => id === 'barami' ? { x: BANK.door[0], z: BANK.door[1] } : id === 'manao' ? { x: MDOOR[0], z: MDOOR[1] } : NPC[id].obj.position;
  const faces = ['yuzu', ...IDS].map(id => { const f = document.createElement('i'); f.className = 'mm-f'; f.dataset.id = id; f.innerHTML = `<img src="${NPC[id].img('happy')}" alt=""><s></s>`; f.style.setProperty('--c', NPC[id].color); el.appendChild(f); return f; });
  const me = document.createElement('i'); me.className = 'mm-me'; el.appendChild(me);
  document.body.appendChild(el);
  let last = '';
  return function update() {
    const on = ['explore', 'question', 'board', 'return'].includes(st.phase) && !document.body.classList.contains('vn-open') && !document.body.classList.contains('talking');
    el.classList.toggle('hidden', !on); if (!on) return;
    const q = QS[st.qi];
    faces.forEach(f => { const id = f.dataset.id, p = where(id);
      let cls = 'mm-f';
      if (st.phase === 'explore') cls += id === 'yuzu' ? (st.read.size >= IDS.length ? ' go' : '') : st.read.has(id) ? ' done' : ' go';
      else if (st.phase === 'return' || st.phase === 'board') cls += id === 'yuzu' ? ' go' : '';
      else if (st.phase === 'question' && st.hint >= 3 && q && q.answers.some(a => a[0] === id)) cls += ' go';
      if (f.className !== cls) f.className = cls;
      f.style.left = u(p.x) + '%'; f.style.top = v(p.z) + '%'; });
    const P = st.inside ? (st.inside === 'bank' ? { x: BANK.door[0], z: BANK.door[1] } : { x: MDOOR[0], z: MDOOR[1] }) : player.position;
    const k = `${u(P.x).toFixed(1)},${v(P.z).toFixed(1)},${player.rotation.y.toFixed(2)}`;
    if (k !== last) { last = k; me.style.left = u(P.x) + '%'; me.style.top = v(P.z) + '%'; me.style.transform = `translate(-50%,-50%) rotate(${Math.PI - player.rotation.y}rad)`; }
  };
})();

// ---------- loop ----------
const clock = new THREE.Clock(); const cheer = { on: false };
(function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  const moving = move(dt);
  animateCapy(player, dt, moving, t); ui.sfx.walking(dt, moving);   /* 28 Nov footsteps */
  for (const [id, n] of Object.entries(NPC)) {
    const o = n.obj, u = o.userData;
    let mv = false;
    if (n.walkTo) { const dx = n.walkTo[0] - o.position.x, dz = n.walkTo[1] - o.position.z, d = Math.hypot(dx, dz); if (d < 0.08) { n.walkTo = null; n.walkDone && n.walkDone(); } else { const s = Math.min(d, (n.speed || 2.2) * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; n.col.x = o.position.x; n.col.z = o.position.z; o.rotation.y = Math.atan2(dx, dz); mv = true; } }
    const home = !n.walkTo && Math.hypot(o.position.x - n.at[0], o.position.z - n.at[1]) < 0.15;
    const dP = Math.hypot(player.position.x - o.position.x, player.position.z - o.position.z), near = dP < 3.2;
    if (!n.walkTo) { const want = ((near || st.focus === id) && !(n.noTurn && home)) ? Math.atan2(player.position.x - o.position.x, player.position.z - o.position.z) : n.ry0; let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 5); }
    animateCapy(o, dt, mv, t);
    o.position.y = cheer.on ? Math.abs(Math.sin(t * 7 + u.phase)) * 0.35 : 0;
    u.body.rotation.x = 0; if (u.limbs.head) u.limbs.head.rotation.x = 0;
    if (n.act && !cheer.on) n.act(t, dt, home, near || st.focus === id);
  }
  AMB.forEach(a => { animateCritter(a.obj, dt, t); const d = Math.hypot(player.position.x - a.obj.position.x, player.position.z - a.obj.position.z); const want = d < 3 ? Math.atan2(player.position.x - a.obj.position.x, player.position.z - a.obj.position.z) : a.ry0; let dd = want - a.obj.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); a.obj.rotation.y += dd * Math.min(1, dt * 4); a.obj.position.y = (a.y || 0) + (cheer.on ? Math.abs(Math.sin(t * 6 + a.at[0])) * 0.3 : 0); ambAct(a, t, dt, d < 3); });
  animated.forEach(f => f(t, dt));
  if (bus.userData.drive) bus.userData.drive(dt);
  sky.update(t, camT); updateCam(dt); updateGuide(t); MM(); renderer.render(scene, camera); project();
  requestAnimationFrame(loop);
})();

// ---------- questions for this run ----------
// First play: the 9 authored questions (with the Q1 tutorial and story beats). Replays: new exact-wording questions
// generated from the villagers' speech (4 per round) plus the authored pick-two question, so every run is different.
let QS = QUESTIONS;
function useGenerated(seed = Date.now()) {
  const names = Object.fromEntries(IDS.map(id => [id, NPC[id].name]));
  const all = generateRound(SPEECH, 1, IDS, 7, names, seed);
  if (!all || all.length < 7) return false;
  const r1 = all.slice(0, 3), r2 = all.slice(3, 7);
  const withCards = q => ({ ...q, cards: Object.keys(CARDS).filter(c => SPEECH['R' + q.round][q.answers[0][0]][q.answers[0][1]].text.includes(CARDS[c][2])) });
  QS = [...r1.map(withCards), ...r2.map(withCards), QUESTIONS.find(q => q.id === 'B5')];   // row 5 is always the Mr. Sompong line (Game 3 needs it)
  log('generated', { qs: QS.map(q => q.phrases[0]) });
  return true;
}
// (English demo mode keeps the authored questions: generated phrases are Thai-only)
try { if (LANG !== 'en' && JSON.parse(localStorage.getItem('kapi_progress') || '{}').g1 && !Q.has('authored')) useGenerated(); } catch (e) { }

// ---------- HUD ----------
const heartsHTML = () => `<div class="hrts" title="ก่อนมิจฉาชีพโทรกลับ">${'❤️'.repeat(Math.max(0, st.hearts))}${'🤍'.repeat(Math.max(0, HEARTS - Math.max(0, st.hearts)))}</div>`;
const TAGC = { 'เหตุการณ์': 't-event', 'ข้อมูลสำคัญ': 't-key', 'ความคิดเห็น': 't-opinion', 'คำแนะนำ': 't-advice' };
function askHTML(q, underline) {
  // quoted phrases become tappable chips ("หั่นคำถาม")
  let i = 0;
  return esc(tr(q.ask)).replace(/"([^"]+)"/g, (m, p) => `<span class="qp${st.tapped.has(p) ? ' on' : ''}${underline ? ' ul' : ''}" data-p="${esc(p)}">“${p}”</span>`);
}
function hud() {
  const sc = $('#score'); sc.classList.add('hidden');   /* 28 Nov: the yuzu counter is gone (it did not mean anything to players) */
  if (0) sc.classList.toggle('hidden', !['explore', 'question', 'board', 'between', 'end'].includes(st.phase)); sc.innerHTML = `<span class="yz"></span>ส้มยูซุ <b>${st.yuzu}</b>` + (['question', 'board'].includes(st.phase) ? `<span class="hrt" title="ก่อนมิจฉาชีพโทรกลับ">${'❤️'.repeat(Math.max(0, st.hearts))}${'🤍'.repeat(Math.max(0, HEARTS - Math.max(0, st.hearts)))}</span>` : '');
  if (st.phase === 'explore') {
    const n = st.read.size;
    ui.quest(`ฟังให้ครบ`, n < IDS.length ? `เดินไปฟังว่าแต่ละคนพูดอะไร (<b>${n}/${IDS.length}</b>)<div class="dots">${IDS.map(id => `<span class="${st.read.has(id) ? 'on' : ''}">${NPC[id].name}</span>`).join('')}</div>` : 'ฟังครบแล้ว! กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน');
  } else if (st.phase === 'question') {
    const q = QS[st.qi];
    const pickRow = q.pick ? `<div class="picks">เลือกแล้ว: ${[...st.picks].map(id => `<b>${NPC[id].name}</b>`).join(', ') || '-'} (${st.picks.size}/${q.pick}) ${st.picks.size === q.pick ? '<button class="green" id="submitPicks">ส่งคำตอบ</button>' : ''}</div>` : '';
    ui.quest(`ยายถาม ข้อ ${st.qi + 1}/${R1N}`, `${askHTML(q, st.hint >= 2)}${pickRow}${st.hint >= 2 ? `<div class="tip">คำใบ้: ${esc(q.h2)}</div>` : ''}<div class="exact">หาคำที่ตรงกันทุกคำ ไม่ใช่แค่ความหมายคล้าย</div>${heartsHTML()}`);
    $('#quest').classList.add('wide');
    $('#quest').querySelectorAll('.qp').forEach(el => el.onclick = e => { e.stopPropagation(); const p = el.dataset.p; if (st.tapped.has(p)) st.tapped.delete(p); else { st.tapped.add(p); ui.sfx.pop(); } el.classList.toggle('on', st.tapped.has(p)); if (q.tutorial && st.tapped.size) tutorial(2); });
    const sb = $('#submitPicks'); if (sb) sb.onclick = e => { e.stopPropagation(); submitPicks(); };
  } else if (st.phase === 'return') {
    ui.quest('กลับไปหายายยูซุ', 'ได้ข้อมูลครบแล้ว! กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน เพื่อกรอกใบแจ้งเหตุด้วยกัน');
  } else if (st.phase === 'board') {
    const done = BQ().filter(q => st.board.done[q.id]).length;
    ui.quest('กรอกใบแจ้งเหตุกับยาย', `จับคู่ประโยคกับคนที่พูด <b>${done}/${BQ().length}</b><div class="exact">หาคำที่ตรงกันทุกคำ ไม่ใช่แค่ความหมายคล้าย</div>${heartsHTML()}<div class="picks"><button class="green" id="openBoard">📋 เปิดการ์ด</button></div><div class="tip">ลืมว่าใครพูดอะไร? เดินไปฟังซ้ำได้เลย</div>`);
    const ob = $('#openBoard'); if (ob) ob.onclick = e => { e.stopPropagation(); openBoard(); };
  } else { ui.quest(null); }
  if (st.phase !== 'question') $('#quest').classList.remove('wide');
  updateMarkers();
}
const tutSeen = new Set();   // each tutorial spotlight plays once (27 Nov: same dim + tap-to-continue look as Game 2)
async function tutorial(step) {
  st.tutStep = step;
  if (step && !tutSeen.has(step)) { tutSeen.add(step); $('#toast').classList.add('hidden');
    if (step === 1) await tutor({ targets: ['#quest'], arrow: '#quest .qp', who: 'ขั้นที่ 1 · หั่นคำถาม', text: 'ก่อนออกตามหา แตะคำใน “เครื่องหมายคำพูด” ให้เป็นสีเหลือง นี่คือคำที่เราต้องตามหาให้เจอครบทุกคำ' });
    else if (step === 2) await tutor({ targets: [], who: 'ขั้นที่ 2 · หั่นข้อความ', text: 'เดินไปหาคนที่น่าจะพูดประโยคนี้ แล้วกดปุ่มคุยเพื่อฟัง' });
    if (st.tutStep !== step) return; }
  if (step === 1) ui.toast('<b class="disp">ขั้นที่ 1 · หั่นคำถาม</b><br>แตะคำใน “เครื่องหมายคำพูด” ด้านบนซ้าย ให้กลายเป็นสีเหลือง นี่คือคำที่ต้องตามหา', 60000);
  else if (step === 2) ui.toast('<b class="disp">ขั้นที่ 2 · หั่นข้อความ</b><br>เดินไปหาคนที่น่าจะพูด เปิด <b>โหมดหั่นท่อน</b> แล้วหาท่อนที่มีคำเหล่านี้<b>ครบทุกคำ</b>', 7000);
  else $('#toast').classList.add('hidden');
}

// ---------- speech panel (listening to an informant) ----------
function speechBody(id) {
  const chunks = SPEECH['R' + st.round][id];
  const q = QS[st.qi];
  const hintIdx = st.phase === 'question' && st.hint >= 3 ? q.answers.filter(a => a[0] === id).map(a => a[1]) : [];
  if (!st.chunk) return `<p class="para">“${gloss(esc(chunks.map(c => tr(c.text)).join(' ')))}”</p>`;   // each part is translated on its own (English mode)
  return chunks.map((c, i) => `<div class="chunk${hintIdx.includes(i) ? ' hint' : ''}"><div class="n">${i + 1}</div><div><span class="tag ${TAGC[c.tag] || ''}">${esc(c.tag)}</span><div>${gloss(esc(c.text))}</div></div></div>`).join('');
}
function openSpeech(id) {
  const n = NPC[id]; st.focus = id;
  return new Promise(res => {
    const inQ = st.phase === 'question', q = QS[st.qi];
    ui.modal(`<div class="speech"><div class="sp-hd"><img src="${n.img('neutral')}" alt=""><div><div class="nm" style="--c:${n.color}">${n.name}</div><div class="sub">${n.role}</div></div><button class="teal" id="chunkBtn"></button></div>
      ${inQ ? `<div class="sp-q">${askHTML(q, st.hint >= 2)}</div>` : ''}<div class="sp-body"></div>
      <div class="sp-btns"><button class="ghost" id="spClose">${inQ ? 'ไม่ใช่ ไปหาคนอื่น' : 'ฟังจบแล้ว'}</button>${inQ ? (st.picks.has(id) ? '<button class="ghost" id="unpick">ยกเลิกเลือก</button>' : '<button class="green" id="yes">ใช่คนนี้!</button>') : ''}</div></div>`, [], (b, close) => {
      const body = b.querySelector('.sp-body'), cb = b.querySelector('#chunkBtn');
      const render = () => { body.innerHTML = speechBody(id); cb.textContent = `โหมดหั่นท่อน: ${st.chunk ? 'เปิด' : 'ปิด'}`; cb.classList.toggle('on', st.chunk); };
      render();
      if (inQ && q.tutorial && !tutSeen.has(3)) { tutSeen.add(3); setTimeout(() => tutor({ targets: [cb], arrow: cb, who: 'ขั้นที่ 3 · โหมดหั่นท่อน', text: 'ปุ่มนี้คือโหมดหั่นท่อน มันแบ่งคำพูดเป็นท่อนสั้น ๆ หาท่อนที่มีคำสีเหลืองครบทุกคำ ถ้าเจอ กด “ใช่คนนี้!”' }), 350); }
      cb.onclick = () => { ui.sfx.click(); st.chunk = !st.chunk; if (st.chunk) st.chunkUsed = true; render(); };
      const done = v => { st.focus = null; close(v); res(v); };
      b.querySelector('#spClose').onclick = () => done('close');
      const y = b.querySelector('#yes'); if (y) y.onclick = () => done('yes');
      const u = b.querySelector('#unpick'); if (u) u.onclick = () => { st.picks.delete(id); hud(); done('unpick'); };
    });
  });
}

// ---------- talking ----------
// round 7: close-up when talking. Over Kapi's shoulder, facing the person (or in front of them if they are busy facing away).
function faceShot(obj, busy = false, lean = 0) {
  const P = player.position, N = obj.position;
  if (busy) { const f = new THREE.Vector3(Math.sin(obj.rotation.y), 0, Math.cos(obj.rotation.y)); camShot = { pos: new THREE.Vector3(N.x + f.x * 2.3 + f.z * 0.6, 1.6, N.z + f.z * 2.3 - f.x * 0.6), look: new THREE.Vector3(N.x, 0.95, N.z), speed: 3.2 }; return; }
  const d = new THREE.Vector3(P.x - N.x, 0, P.z - N.z); if (d.lengthSq() < 0.01) d.set(0, 0, 1); d.normalize();
  const side = new THREE.Vector3(-d.z, 0, d.x);
  player.rotation.y = Math.atan2(N.x - P.x, N.z - P.z);
  camShot = { pos: new THREE.Vector3(P.x + d.x * 1.9 + side.x * 1.35, 2.05, P.z + d.z * 1.9 + side.z * 1.35), look: new THREE.Vector3(N.x - side.x * lean, 1.0, N.z - side.z * lean), speed: 3.2 };
}
async function talk(id) {
  if (st.lock) return;
  if (id === 'yuzu') {
    if (st.phase === 'board') return openBoard();
    if (st.phase === 'return') return startQuestions(true);
    if (st.phase === 'explore') {
      if (st.read.size < IDS.length) return ui.say([{ who: 'yuzu', text: `หลาน${st.name} ไปฟังทุกคนให้ครบก่อนนะ ตอนนี้ฟังแล้ว ${st.read.size} จาก ${IDS.length} คน แล้วค่อยกลับมาหายาย`, mood: 'think' }]);
      return startQuestions();
    }
    if (st.phase === 'question') return ui.say([{ who: 'yuzu', html: `ยายถามว่า... ${esc(QS[st.qi].ask)}`, mood: 'think' }]);
    return;
  }
  if (st.phase === 'explore') {
    if (st.round === 1 && !st.read.size && !st.chunkHint) { st.chunkHint = true; }
    const first = !st.read.has(id);
    if (first) { st.read.add(id); st.readEver[st.round].add(id); log('read', { who: id, round: st.round }); }
    faceShot(NPC[id].obj, NPC[id].noTurn, 1.5); $('#modal').classList.add('side'); document.body.classList.add('talking'); await openSpeech(id); $('#modal').classList.remove('side'); document.body.classList.remove('talking'); camShot = null;
    hud();
    if (first && st.read.size === IDS.length) { ui.toast('ฟังครบทุกคนแล้ว! กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน'); bond('yuzu', 'ฟังทุกคนจนครบก่อนตอบ', NPC.yuzu.img('happy'), log); }
    else if (first && st.read.size === 1) ui.toast('ถ้าลืมว่าใครพูดอะไร กลับมาฟังเจ้าตัวได้ตลอด', 5000);
  } else if (st.phase === 'board' || st.phase === 'return') {
    faceShot(NPC[id].obj, NPC[id].noTurn, 1.5); $('#modal').classList.add('side'); document.body.classList.add('talking'); await openSpeech(id); $('#modal').classList.remove('side'); document.body.classList.remove('talking'); camShot = null; log('board_listen', { who: id });
  } else if (st.phase === 'question') {
    const q = QS[st.qi];
    if (q.tutorial && !st.tapped.size) { ui.say([{ who: 'me', text: 'เดี๋ยวก่อน! ยายบอกให้แตะคำในเครื่องหมายคำพูดก่อน จะได้รู้ว่าต้องหาคำไหน', mood: 'think' }]); tutorial(1); return; }
    st.chunk = true; st.chunkUsed = true;
    faceShot(NPC[id].obj, NPC[id].noTurn, 1.5); $('#modal').classList.add('side'); document.body.classList.add('talking'); const r = await openSpeech(id); $('#modal').classList.remove('side'); document.body.classList.remove('talking'); camShot = null;
    if (r === 'yes') choose(id);
  }
}

// ---------- questions ----------
async function startQuestions(board = false) {
  st.hearts = HEARTS;
  if (board) {
    const lv = reportLevel(), n = { hard: 5, mid: 4, easy: 3 }[lv];
    const why = { hard: 'หลานหาข้อมูลเก่งมาก ยายเลยขอให้ช่วยกรอกครบทั้ง 5 ช่องเลย!', mid: 'หลานหาข้อมูลได้ดี ยายขอให้ช่วยกรอก 4 ช่องนะ', easy: 'ยายเลือกมาแค่ 3 ช่องที่สำคัญที่สุดก่อน ค่อย ๆ ทำไปด้วยกันนะหลาน' }[lv];
    log('report_level', { level: lv, rows: n });
    await ui.say([{ who: 'yuzu', text: `ได้ข้อมูลครบแล้วเหรอหลาน! ${why} ช่วยยายจับคู่หน่อยว่าใครเป็นคนพูดแต่ละประโยค ตรงทุกคำนะ`, mood: 'happy' }]);
    return startBoard();
  }
  st.phase = 'question'; st.qi = 0; hud();
  await ui.say([{ who: 'yuzu', text: `ดีมากหลาน! ยายจะอ่านใบแจ้งเหตุทีละช่อง หลานหาให้หน่อยนะว่าใครพูดคำนั้นตรงทุกคำ แล้วเดินไปหาคนนั้นเลย`, mood: 'happy' }]);
  beginQ();
}
// ---------- round 2: Grandma's matching card (IELTS-style "match the statement to the person", still PISA Locate) ----------
const R1N = 3;   // locating questions in round 1
// ADAPTIVE REPORT (2026-11-27): how well the player did the locating round sets how hard Grandma's report card is.
//   all 3 first try → 'hard': all 5 rows, hints only after the 3rd send
//   2 first try     → 'mid' : 4 rows, hints after the 2nd send
//   0-1 first try   → 'easy': 3 rows, hints right after the 1st wrong send
// The Mr. Sompong row (B5) is always on the card (Game 3 needs it).
function reportLevel() { const r1 = st.results.filter(r => r.round === 1), ft = r1.filter(r => r.first_try).length; return ft >= R1N ? 'hard' : ft >= R1N - 1 ? 'mid' : 'easy'; }
const HINT_AT = { hard: 3, mid: 2, easy: 1 };
const BQ = () => { const pool = QS.slice(R1N), last = pool[pool.length - 1], rest = pool.slice(0, -1), n = { hard: 5, mid: 4, easy: 3 }[(st.board && st.board.lvl) || 'mid'];
  return [...rest.slice(0, Math.max(0, n - 1)), last]; };
function startBoard() {
  st.phase = 'board'; st.qi = R1N; st.board = { slots: {}, done: {}, tries: {}, subs: 0, t0: performance.now(), lvl: (st.board && st.board.lvlFixed) || reportLevel() };
  BQ().forEach(q => { st.board.slots[q.id] = []; st.board.tries[q.id] = 0; });
  log('board_start', { gen: BQ().some(q => q.gen) ? 1 : 0, level: st.board.lvl, rows: BQ().length }); hud(); openBoard();
}
function openBoard() {
  if (st.phase !== 'board' || st.lock) return;
  const B = st.board, qs = BQ(); let sel = null;
  const M = $('#modal'); M.classList.add('boardm');
  ui.modal('<div class="mboard"></div>', [], (b, close0) => {
    const close = () => { M.classList.remove('boardm'); close0(); };
    const root = b.querySelector('.mboard');
    const draw = () => {
      const full = qs.every(q => B.done[q.id] || B.slots[q.id].length === (q.pick || 1));
      root.innerHTML = `<div class="mb-hd"><img src="${NPC.yuzu.img('think')}" alt=""><div><b>ใบแจ้งเหตุของยาย</b><span class="sub">① แตะเลือกคน ② แตะช่อง ? ข้างประโยคที่คนนั้นพูด</span></div></div>
        <div class="mb-stk">${IDS.map(id => `<button class="stkr ${sel === id ? 'on' : ''}" data-id="${id}"><img src="${NPC[id].img('happy')}" alt=""><span>${NPC[id].name}</span></button>`).join('')}</div>
        <div class="mb-rows">${qs.map((q, i) => `<div class="mb-row ${B.done[q.id] ? 'ok' : ''}"><b class="n">${i + 1}</b><div class="stm">${esc(q.ask)}${q.pick ? ` <span class="sub">(${q.pick} คน)</span>` : ''}</div><div class="slots">${Array.from({ length: q.pick || 1 }, (_, k) => { const id = B.slots[q.id][k]; return `<button class="slot ${id ? 'on' : ''} ${sel && !id && !B.done[q.id] ? 'ready' : ''}" data-q="${q.id}" data-k="${k}" ${B.done[q.id] ? 'disabled' : ''}>${id ? `<img src="${NPC[id].img('neutral')}" alt=""><span>${NPC[id].name}</span>` : '?'}</button>`; }).join('')}</div></div>`).join('')}</div>
        <div class="sp-btns"><button class="ghost" id="mbLeave">🚶 ไปฟังอีกรอบ</button><button class="green" id="mbSend" ${full ? '' : 'disabled'}>ส่งให้ยาย ✉️</button></div>`;
      root.querySelectorAll('.stkr').forEach(x => x.onclick = () => { ui.sfx.pop(); sel = sel === x.dataset.id ? null : x.dataset.id; draw(); });
      root.querySelectorAll('.slot').forEach(x => x.onclick = () => {
        const arr = B.slots[x.dataset.q], k = +x.dataset.k;
        if (sel) { if (arr.includes(sel)) return ui.sfx.bad(); arr[k] = sel; ui.sfx.click(); sel = null; }
        else if (arr[k]) { arr.splice(k, 1); ui.sfx.click(); }
        draw();
      });
      root.querySelector('#mbLeave').onclick = () => { ui.sfx.click(); close(); ui.toast('ฟังเสร็จแล้ว กลับมาเปิดการ์ดได้ที่ <b>ยายยูซุ</b> หรือปุ่มบนการ์ดภารกิจ', 4000); };
      const sd = root.querySelector('#mbSend'); sd.onclick = () => { close(); submitBoard(); };
    };
    draw();
  });
}
async function submitBoard() {
  const B = st.board, qs = BQ(); B.subs++;
  const wrongRows = [];
  qs.forEach(q => {
    if (B.done[q.id]) return; B.tries[q.id]++;
    const ans = new Set(q.answers.map(a => a[0])), pick = B.slots[q.id].filter(Boolean);
    if (pick.length === ans.size && pick.every(x => ans.has(x))) B.done[q.id] = true;
    else { wrongRows.push([q, pick.filter(x => !ans.has(x))]); B.slots[q.id] = pick.filter(x => ans.has(x)); }
  });
  log('board_submit', { n: B.subs, wrong: wrongRows.map(([q, bad]) => q.id + ':' + bad.join('|')).join(',') });
  if (!wrongRows.length) return boardWin();
  ui.sfx.bad();
  if (await loseHeart(wrongRows.some(([q]) => B.tries[q.id] >= 2))) return;   // only a row missed again costs a heart
  const okN = qs.filter(q => B.done[q.id]).length;
  await ui.say([{ who: 'yuzu', text: `ถูกแล้ว ${okN} จาก ${qs.length} ประโยค! ที่เหลืออีก ${wrongRows.length} ประโยคยังไม่ใช่ ยายล็อกข้อที่ถูกไว้ให้แล้วนะ`, mood: 'think' },
    ...wrongRows.slice(0, 2).map(([q, bad]) => bad.length ? { who: bad[0], text: q.h1[bad[0]] ?? q.h2, mood: 'think' } : { who: 'yuzu', text: q.h2, mood: 'think' })]);
  if (B.subs >= HINT_AT[B.lvl]) ui.toast(`<b class="disp">คำใบ้</b><br>${wrongRows.map(([q]) => esc(q.h2)).join('<br>')}`, 8000);
  openBoard();
}
async function boardWin() {
  const B = st.board, qs = BQ(); st.lock = true;
  qs.forEach(q => { const r = { q: q.id, round: 2, gen: q.gen ? 1 : 0, mode: 'board', first_try: B.tries[q.id] === 1 ? 1 : 0, attempts: B.tries[q.id], misses: B.tries[q.id] - 1, hints: B.subs >= HINT_AT[B.lvl] && B.tries[q.id] > 1 ? 2 : 0, time_s: Math.round((performance.now() - B.t0) / 100) / 10 }; st.results.push(r); log('q_done', r); });
  const firsts = qs.filter(q => B.tries[q.id] === 1).length, gain = firsts * 3 + (qs.length - firsts);
  st.yuzu += gain; ui.sfx.good(); hud();
  const sp = SPEECH.R1;
  const rows = qs.map((q, i) => `<div class="cmp-i"><b>${i + 1}. ${q.answers.map(([id, ci]) => `${NPC[id].name} · ท่อน ${ci + 1}`).join(' + ')}</b><br>${q.answers.map(([id, ci]) => { let t = esc(tr(sp[id][ci].text)); q.phrases.forEach(ph => { const P = esc(tr(ph)); t = t.split(P).join(`<mark>${P}</mark>`); }); return t; }).join('<br>')}</div>`).join('');
  await ui.modal(`<h2>จับคู่ครบทุกประโยค!</h2><p>ถูกตั้งแต่ส่งครั้งแรก <b>${firsts}/${qs.length}</b> ประโยค · ได้ส้มยูซุ <b>+${gain}</b></p><div class="cmp1">${rows}</div>`, [{ t: 'ต่อไป', c: 'green' }]);
  const newCards = [...new Set(qs.flatMap(q => q.cards || []))].filter(c => !st.cards.includes(c) && CARDS[c]);
  newCards.forEach(c => addWord(c, CARDS[c][0], CARDS[c][2], 'g1'));
  if (newCards.length) st.cards.push(...newCards);   /* 28 Nov: no word-card popup; the words still go into the guidebook */
  st.lock = false; return ending();
}
function beginQ() {
  const q = QS[st.qi];
  Object.assign(st, { attempts: 0, hint: 0, tapped: new Set(), picks: new Set(), qStart: performance.now(), chunkUsed: false, wrongs: [] });
  st.phase = 'question'; hud(); log('q_start', { q: q.id });
  if (q.tutorial) setTimeout(() => tutorial(1), 300);
  else ui.toast(`<b class="disp">ยายถาม ข้อ ${st.qi + 1}</b><br>${esc(q.ask)}`, 4500);
}
function recordQ(q) {
  const r = { q: q.id, round: q.round, gen: q.gen ? 1 : 0, phrase: q.gen ? q.phrases[0] : undefined, first_try: st.attempts === 0 ? 1 : 0, attempts: st.attempts + 1, hints: st.hint, time_s: Math.round((performance.now() - st.qStart) / 100) / 10, tapped: st.tapped.size, chunk_used: st.chunkUsed ? 1 : 0, misses: st.attempts, wrong_who: st.wrongs.join('|') };   /* 29 Nov: misses is a number (the sheet showed junk like "barami0") */
  st.results.push(r); log('q_done', r);
}
function choose(id) {
  const q = QS[st.qi];
  if (st.tutStep) tutorial(0);
  if (q.pick) {
    st.picks.add(id); while (st.picks.size > q.pick) st.picks.delete([...st.picks][0]); hud();
    ui.toast(st.picks.size < q.pick ? `เลือกแล้ว ${st.picks.size} คน หาอีกคนที่พูดประโยคนี้ตรงทุกคำ` : 'ครบ 2 คนแล้ว กด <b>ส่งคำตอบ</b> ที่กล่องคำถาม');
    return;
  }
  if (q.answers.some(a => a[0] === id)) return success(q);
  wrong(q, [id]);
}
async function wrong(q, ids, pre = []) {
  st.wrongs.push(...ids); st.attempts++;
  st.hint = Math.min(3, st.attempts);
  ui.sfx.bad(); log('q_wrong', { q: q.id, who: ids.join('|'), hint: st.hint });
  await ui.say([...pre, ...ids.map(id => ({ who: id, text: q.h1[id] ?? q.h1._, mood: 'think' }))]);
  if (await loseHeart(st.attempts >= 2)) return;
  hud();
  if (st.hint === 2) ui.toast(`<b class="disp">คำใบ้</b><br>${esc(q.h2)}`, 6000);
  if (st.hint >= 3) { ui.toast('ดูคนที่มีเครื่องหมาย <b>?</b> ส่องแสงอยู่ แล้วอ่านท่อนที่ไฮไลต์ไว้', 6000); if (q.h3) await ui.say([{ who: 'yuzu', text: q.h3, mood: 'happy' }]); }
}
function submitPicks() {
  const q = QS[st.qi]; const ans = new Set(q.answers.map(a => a[0]));
  const picks = [...st.picks]; const right = picks.filter(p => ans.has(p)), bad = picks.filter(p => !ans.has(p));
  if (right.length === q.pick) return success(q);
  bad.forEach(b => st.picks.delete(b));
  wrong(q, bad, right.length ? [{ who: 'yuzu', text: 'ถูกไปครึ่งหนึ่งแล้ว! ยังมีอีกคนที่พูดประโยคนี้ตรงทุกคำ', mood: 'happy' }] : []);
}
async function success(q) {
  st.lock = true;
  const gain = st.attempts === 0 ? 3 : st.attempts === 1 ? 2 : 1;
  recordQ(q); st.yuzu += gain; ui.sfx.good(); hud();
  { const who = q.answers[0][0]; if (st.attempts > 0) bond(who, 'พลาดแล้วไม่ยอมแพ้ ลองใหม่จนเจอ', NPC[who].img('happy'), log); else if (st.chunkUsed) bond(who, 'อ่านทีละท่อนอย่างละเอียด', NPC[who].img('happy'), log); }
  const sp = SPEECH['R' + q.round];
  const right = q.answers.map(([id, ci]) => { let t = esc(tr(sp[id][ci].text)); q.phrases.forEach(p => { const P = esc(tr(p)); t = t.split(P).join(`<mark>${P}</mark>`); }); return `<div class="cmp-i"><b>${NPC[id].name} · ท่อน ${ci + 1}</b><br>${t}</div>`; }).join('');
  const left = q.para ? `<div class="cmp-i">${esc(tr(q.ask))}</div>` : q.phrases.map(p => `<div class="cmp-i">“<mark>${esc(tr(p))}</mark>”</div>`).join('');
  const praise = st.attempts === 0 ? (st.tapped.size ? 'หั่นคำถามแล้วเจอคำตรงกันเป๊ะ!' : 'หาเจอตั้งแต่ครั้งแรก ตรงกันทุกคำ!') : 'ลองอีกวิธีแล้วเจอจนได้ เก่งมาก!';
  await ui.modal(`<h2>${q.para ? 'ความหมายตรงกัน!' : 'ตรงกันทุกคำ!'}</h2><p>${praise} ได้ส้มยูซุ <b>+${gain}</b></p><div class="cmp"><div class="side"><b class="lb">ยายถาม</b>${left}</div><div class="side"><b class="lb">ในข้อความ</b>${right}</div></div>`, [{ t: 'ต่อไป', c: 'green' }]);
  const newCards = q.cards.filter(c => !st.cards.includes(c) && CARDS[c]);
  newCards.forEach(c => addWord(c, CARDS[c][0], CARDS[c][2], 'g1'));
  if (newCards.length) st.cards.push(...newCards);   /* 28 Nov: no word-card popup; the words still go into the guidebook */
  st.picks = new Set(); st.lock = false;
  if (st.qi === R1N - 1) return backToYuzu();
  if (st.qi === 8) return ending();
  st.qi++; beginQ();
}
const cardHTML = c => `<div class="wcard"><div class="w">${esc(c)}</div><div>${esc(CARDS[c][0])}</div><div class="src">${esc(CARDS[c][1])}: “${esc(CARDS[c][2])}”</div></div>`;

// hearts: the time before the scammer calls Grandma back. The first miss on a question is free (a hint);
// guessing again costs a heart, so tapping everything can't win. At 0 the scam wins this time (loseRound).
async function loseHeart(cost) {
  if (!cost) return false;
  st.hearts--; hud(); ui.sfx.bad(); log('heart_lost', { left: st.hearts });
  const sc = $('#score'); sc.classList.remove('hit'); void sc.offsetWidth; sc.classList.add('hit');
  if (st.hearts <= 0) { st.lost = (st.lost || 0) + 1; await loseRound(); return true; }
  if (!st.heartTold) { st.heartTold = true; await ui.say([{ who: 'yuzu', text: 'ตายแล้ว! โทรศัพท์บ้านดังอีกแล้ว เขาจะโทรกลับมาเรื่อย ๆ ถ้าหัวใจหมด ยายอาจเผลอเชื่อเขา ค่อย ๆ อ่านให้ชัวร์ อย่าเดานะหลาน', mood: 'worried' }]); }
  else ui.toast(`<b class="disp">ระวัง!</b><br>เหลือหัวใจ ${st.hearts} ดวง อ่านให้ชัวร์ก่อนตอบนะ`, 4000);
  return false;
}

// ---------- story beats ----------
// out of hearts: the scam wins this time. Show what happens, then replay the round (new questions in Thai).
async function loseRound() {
  st.lock = true; log('round_lost', { round: st.round, q: QS[st.qi].id }); ctl.show(false); ui.quest(null);
  // in-game bad ending: the village after the scam won (same look as every other cutscene)
  const keep = player.position.clone(), wasIn = st.inside;
  await ui.wipeIn(); gloom(true); ui.sfx.lose();
  st.inside = false;
  const spots = { yuzu: [0.4, 4.4], manao: [-1.6, 5.1], bingsu: [3.6, 6.2], barami: [-2.8, 6.3] };
  Object.entries(spots).forEach(([id, p]) => moveNPC(id, ...p));
  player.position.set(0.6, 0, 7.4); player.rotation.y = Math.PI; shot([0.6, 3.0, 13.2], [0.4, 1.3, 5.2], 50);
  await ui.wipeOut();
  await ui.say([
    { text: 'ยายเชื่อคนในสาย บอกรหัสโอทีพี แล้วโอนเงินเข้าบัญชีนายสมปอง...' },
    { who: 'yuzu', text: 'ยายโอนไปแล้ว... เงินเก็บของยายทั้งหมดเลย', mood: 'worried' },
    { who: 'barami', text: 'ใบแจ้งเหตุมีคำที่ไม่ตรง ธนาคารเลยอายัดบัญชีไม่ทันครับ...', mood: 'worried' },
    { who: 'manao', text: 'ตลาดเงียบไปหมด ทุกบ้านรีบเช็กบัญชีกันวุ่นเลย', mood: 'worried' },
    { who: 'barami', text: 'แต่ตอนนี้เรารู้ทางเขาแล้วครับ พลาดครั้งนี้ทำให้เรารู้ว่าต้องอ่านตรงไหนให้ละเอียด', mood: 'think' },
    { who: 'me', text: 'ยังไม่จบ! ย้อนกลับไปอ่านใหม่อีกรอบ คราวนี้ต้องจับให้ได้!', mood: 'surprised', emo: '!' },
  ]);
  await ui.wipeIn(); gloom(false);
  Object.keys(spots).forEach(id => moveNPC(id, NPC[id].at[0], NPC[id].at[1]));
  camShot = null; st.inside = wasIn; player.position.copy(keep);
  st.results = st.results.filter(r => r.round !== st.round);
  if (LANG !== 'en') useGenerated();
  const wasBoard = st.phase === 'board'; if (wasBoard) st.board.lvlFixed = st.board.lvl;
  st.hearts = HEARTS; st.qi = wasBoard ? R1N : 0; st.lock = false; ctl.show(true);
  await ui.wipeOut(); hud(); if (wasBoard) startBoard(); else beginQ();
}
async function backToYuzu() {
  st.phase = 'return'; log('round_end', { round: 1 }); hud();
  const r1 = st.results.filter(r => r.round === 1);
  await ui.modal(`<h2>หาครบทุกข้อแล้ว!</h2><p>ตอบถูกตั้งแต่ครั้งแรก <b>${r1.filter(r => r.first_try).length}/${R1N}</b> ข้อ</p><p class="sub">ต่อไป: กลับไปหายายยูซุ แล้วช่วยยายกรอกใบแจ้งเหตุ</p>`, [{ t: 'ไปหายาย', c: 'green' }]);
  st.lock = false; hud(); ui.toast('กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน 🍊', 3500);
}
async function ending() {
  ui.sfx.music('celebration');
  st.phase = 'end'; st.lock = true; hud(); ctl.show(false); log('round_end', { round: 2 });
  // everyone gathers at the hot spring (storyboard S5)
  const spots = { yuzu: [0.4, 4.4], manao: [-1.6, 5.1], bingsu: [3.6, 6.2], barami: [-2.8, 6.3] };
  Object.entries(spots).forEach(([id, p]) => moveNPC(id, ...p));
  st.inside = false; player.position.set(0.6, 0, 7.4); player.rotation.y = Math.PI;
  shot([0.6, 3.2, 13.6], [0.4, 1.3, 5.2], 2.5);
  await ui.wipeIn(); await ui.wipeOut();
  await ui.say([
    { who: 'yuzu', text: 'พี่บารมี นี่ใบแจ้งเหตุของยาย หลานช่วยกรอกให้ตรงทุกคำเลย', mood: 'happy' },
    { who: 'barami', text: 'ครบถ้วนตรงทุกคำเลยครับ ผมอายัดบัญชีของยาย และแจ้งธนาคารให้จับตาบัญชีของนายสมปองแล้ว', mood: 'happy' },
    { who: 'yuzu', text: 'โล่งอกไปที! ไม่มีใครเอาเงินเก็บของยายไปได้แล้ว', mood: 'happy', emo: '♥' },
    { who: 'yuzu', text: 'แต่แปลกนะ... เมื่อเช้าก่อนสายนั้นจะโทรมา มีเบอร์แปลก ๆ ส่งรูปกระต่ายน่ารัก ๆ มาให้ยายด้วย', mood: 'think' },
    { who: 'manao', text: 'กระต่าย? ใครส่งมาก็ไม่รู้ ยายอย่าไปกดอะไรนะ', mood: 'worried' },
    { who: 'yuzu', text: 'ถ้าไม่ได้เจ้าหน้าที่ช่วยอ่าน ยายกับปู่คงโดนหลอกไปแล้วแน่ ๆ', mood: 'worried' },
    { who: 'barami', text: 'จำไว้นะครับทุกคน ไม่แน่ใจเมื่อไร ให้วางสาย แล้วโทรกลับเบอร์ทางการเอง', mood: 'happy' },
    { fn: () => { cheer.on = true; ui.sfx.good(); } },
    { who: 'yuzu', text: 'ขอบคุณนะ Anti-Fraud Org! คราวหน้ามีอะไร ยายจะเรียกใช้บริการอีกแน่นอน!', mood: 'happy', emo: '♥' },
    { who: 'manao', text: 'แม่จะไปบอกทุกคนในตลาดเลย!', mood: 'happy' },
    { who: 'me', text: 'ด้วยความยินดี! อ่านให้ครบทุกคำ แล้วจะไม่โดนหลอก!', mood: 'happy' },
  ]);
  cheer.on = false;
  // storyboard S6: reputation across the country
  await ui.wipeIn();
  const card = document.createElement('div'); card.id = 'rep'; card.innerHTML = `<div class="hq news-bg"><div class="news paper"><div class="mast">ข่าวบึงคาปี้ <small>ฉบับเช้า</small></div><h3>ยายยูซุไม่โดนหลอก! เจ้าหน้าที่คาปี้ช่วยทันเวลา</h3><div class="crowd"><span>👵</span><span>🐹</span><span>🍋</span><span>🦆</span><span>🐸</span><span>🎉</span></div><p>ชาวบ้านบึงคาปี้แห่ขอบคุณ Anti-Fraud Org และตั้งกฎกันมิจฉาชีพ 5 ข้อไว้ใช้ทั้งหมู่บ้าน</p></div></div><div class="rp paper"><p class="sub">ข่าวดีแพร่ไปทั่วประเทศ</p><p class="title">ชื่อเสียงของ Anti-Fraud Org</p><div class="meter"><i></i></div><p>จากภารกิจนี้ Anti-Fraud Org กลายเป็นหน่วยงานต้านกลโกงที่ได้รับความเชื่อถือมากที่สุดแห่งหนึ่งของประเทศ!</p><button class="green" id="repOk">ต่อไป</button></div>`;
  document.body.appendChild(card); await ui.wipeOut();
  ui.sfx.good(); setTimeout(() => card.querySelector('.meter i').style.width = '72%', 300);
  await new Promise(r => card.querySelector('#repOk').onclick = () => { ui.sfx.click(); r(); });
  await ui.wipeIn(); card.remove(); await ui.wipeOut();
  await showReport();
}
async function showReport() {
  const ft = st.results.filter(r => r.first_try).length, hints = st.results.reduce((a, r) => a + r.hints, 0);
  const r2h = st.results.filter(r => r.round === 2).reduce((a, r) => a + r.hints, 0);
  const tip = r2h >= 2 ? 'ฝึกหาประโยคที่ตรงกับคำถามทุกคำ อย่าหยุดแค่เจอคำเดียว' : ft >= st.results.length - 1 ? 'สุดยอดนักอ่าน! พร้อมลุยภารกิจต่อไปในเมืองแล้ว' : 'ก่อนเลือกคำตอบ ลองเปิดโหมดหั่นท่อน แล้วเทียบคำทีละคำ';
  const part = rd => { const x = st.results.filter(r => r.round === rd); return x.length ? x.filter(r => r.first_try).length / x.length : 0; };
  const ratio = Math.min(st.results.length ? ft / st.results.length : 0, st.lost ? 0.49 : 1), prev = prevRatio('g1'); saveRatio('g1', ratio);
  const grow = growthHTML({ label: ['ตอนฟังพยาน', 'ตอนเขียนใบแจ้งเหตุ'], from: part(1), to: part(2), ratio, prev });
  log('scene_end', { first_try: ft, yuzu: st.yuzu, hints, cards: st.cards.length, level: ({ easy: 1, mid: 2, hard: 3 })[(st.board && st.board.lvl) || reportLevel()], board: (st.board && st.board.lvl) || reportLevel(), lost: st.lost || 0 });   /* 29 Nov: help_level for the sheet (1 = most help, like the other games) */ saveLog(); saveProgress(['s2', 'g1']);
  /* 28 Nov: the report book replaces the report modal. One card per question: who said it is the right answer. */
  const items = st.results.map(r => { const q = QS.find(x => x.id === r.q) || {}; const who = [...new Set((q.answers || []).map(([id]) => NPC[id] && NPC[id].name).filter(Boolean))].join(' และ ');
    return { ic: r.round === 2 ? '📝' : '👂', t: (r.round === 2 ? 'ใบแจ้งเหตุ ' : 'ฟังพยาน ') + (st.results.filter(x => x.round === r.round).indexOf(r) + 1), m: r.first_try ? 'ok' : 'retry',
      q: q.ask || '', how: r.first_try ? 'หาคนพูดเจอตั้งแต่ครั้งแรก' : `ลอง ${r.attempts} ครั้ง${r.hints ? ' และใช้คำใบ้' : ''} แล้วหาเจอ`, right: who ? `${who}${q.phrases && q.phrases[0] ? ` พูดว่า "${q.phrases[0]}"` : ''}` : '', tip: q.h2 || tip }; });
  await saveReport('g1', { items, face: reportFace('g1', starsFor(items)), time_s: Math.round((performance.now() - LOG.t0) / 1000) });
  const i = await openReportBook(ui, 'g1', { fresh: true, buttons: [{ t: 'เล่นอีกครั้ง', c: 'ghost' }, { t: 'ไปเกม 2 ▶', c: 'green' }] });
  await ui.wipeIn(); location.href = i === 1 ? 'g2.html' : 's2.html?arrive=1';
}
function saveLog() { try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); const E = { ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }; a.push(E); track(E);; localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-50))); } catch (e) { } }
function saveProgress(keys) { try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); keys.forEach(k => p[k] = true); localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { } }

// ---------- notebook ----------
const TOPIC = {
  R1: { moji: 'สายแปลกที่ปู่รับเองตอนบ่าย', manao: 'สิ่งที่แม่ได้ยินจากลำโพงตอนปู่คุยสาย', bingsu: 'สิ่งที่หนูค้นเจอในอินเทอร์เน็ต', barami: 'สิ่งที่ธนาคารทำ และไม่เคยทำ' },
  R2: { moji: 'ตอนที่ปู่ลองทดสอบคนในสาย', manao: 'สิ่งแปลก ๆ ในคลิปเสียง', bingsu: 'เรื่องเอไอกับคลิปของพี่ข้าวปั้น', barami: 'วิธียืนยันตัวตนที่ธนาคารแนะนำ' },
};
const WHERE = { moji: 'ตกปลาอยู่ที่ท่าน้ำริมบึง', manao: 'ทำกับข้าวอยู่ในบ้าน ข้างตลาดเช้า', bingsu: 'นั่งเล่นมือถือที่ม้านั่งฝั่งบ้านใหม่', barami: 'ทำงานอยู่ในธนาคารคาปิไทย' };
function openBook(tab = 'speech', who = null) {
  if (st.lock) return;
  const ids = IDS.filter(i => st.readEver[st.round].has(i)); who = who || ids[0];
  let left = '', right = '', pola = null;
  if (tab === 'speech') {
    left = ids.length ? `<div class="hunt-hd">💬 แตะชื่อเพื่อดูว่าใครเล่าเรื่องอะไร</div>${ids.map(id => `<button class="bk-who ${id === who ? 'on' : ''}" data-w="${id}"><img src="${NPC[id].img('neutral')}" alt="">${NPC[id].name}</button>`).join('')}` : '<p class="sub">ยังไม่ได้ฟังใครในรอบนี้</p>';
    // round 8: the book only keeps who said roughly what and where they are. For the exact words, go back and listen (PISA Locate = searching the text).
    if (who) { pola = { img: NPC[who].img('neutral'), name: NPC[who].name, quote: NPC[who].role }; right = `<b class="mh">${NPC[who].name} เล่าเรื่อง...</b><div class="topic">💬 ${esc(TOPIC['R' + st.round][who])}</div><div class="where">📍 ${esc(WHERE[who])}</div><p class="sub">สมุดจดไว้แค่หัวข้อ ถ้าอยากรู้ว่าพูดว่าอะไรแบบคำต่อคำ เดินไปฟังจากปากเจ้าตัวอีกครั้งนะ</p>`; }
    else right = '<p>เดินไปคุยกับคนในหมู่บ้านก่อนนะ</p>';
  } else if (tab === 'cards') { left = `<div class="hunt-hd">🃏 การ์ดคำศัพท์ ${st.cards.length} ใบ</div><p class="sub">ตอบถูกแล้วจะได้การ์ดใหม่</p>`; right = st.cards.length ? st.cards.map(cardHTML).join('') : '<p>ยังไม่มีการ์ด</p>'; }
  else { left = '<div class="hunt-hd">❓ วิธีหาคำตอบ</div>'; right = '<div class="steps"><div><b>1. หั่นคำถาม</b>แตะคำในเครื่องหมายคำพูด</div><div><b>2. อ่านทีละท่อน</b>เปิดโหมดหั่นท่อน</div><div><b>3. เทียบให้ครบทุกคำ</b>เจอคำเดียวยังไม่พอ ต้องตรงกันทั้งวลี</div></div>'; }
  const M = $('#modal'); M.classList.add('jr');
  ui.modal(bookHTML({ kicker: 'สมุดคู่มือ', title: '📒 คาปิบาเรียน', left, right: right + '<div class="sp-btns"><button class="green bk-close">ปิด</button></div>', pola, tabs: [{ k: 'speech', label: '💬' }, { k: 'cards', label: '🃏' }, { k: 'how', label: '❓' }], tab }), [], (b, close0) => {
    const close = () => { M.classList.remove('jr'); close0(); };
    b.querySelector('.bk-close').onclick = () => { ui.sfx.click(); close(); };
    b.querySelectorAll('.jtabs span').forEach(x => x.onclick = () => { ui.sfx.click(); close(); setTimeout(() => openBook(x.dataset.t), 0); });
    b.querySelectorAll('.bk-who').forEach(x => x.onclick = () => { ui.sfx.whoosh(); close(); setTimeout(() => openBook('speech', x.dataset.w), 0); });
  });
}
$('#bookBtn').style.display = 'none';   // (28 Nov) no guidebook button before Game 3: the Phone Dive has its own 📖 manual; words are still collected
$('#setBtn').onclick = () => { if (!st.lock) ui.openSettings(); };

// ---------- arrival (storyboard S3-S4) ----------
function driveBus(fromX, toX, dur) {
  return new Promise(res => { let k = 0; bus.visible = true; bus.userData.drive = dt => { k = Math.min(1, k + dt / dur); const e = fromX < toX && toX > 10 ? k * k : 1 - Math.pow(1 - k, 3); bus.position.x = fromX + (toX - fromX) * e; bus.children.forEach(c => { if (c.userData.wheel) c.rotation.z -= dt * 6 * Math.sign(toX - fromX); }); if (k >= 1) { bus.userData.drive = null; res(); } }; });
}
async function arrival() {
  st.phase = 'arrive'; st.lock = true;
  player.visible = false; moveNPC('yuzu', GX - 0.3, GZ - 3.2); NPC.yuzu.obj.rotation.y = 0;
  camera.position.set(8.5, 3.4, 15.5); lookCur.set(0.5, 1.4, 21.6); camera.lookAt(lookCur);
  shot([8.0, 3.2, 15.8], [1.5, 1.4, 21.6], 1.5);
  await ui.wipeOut();
  await driveBus(-40, 2.8, 3.2);
  ui.sfx.music('village'); ui.sfx.pop(); busKapi.visible = false; player.position.set(3.4, 0, 21.0); player.rotation.y = Math.PI; player.visible = true;
  await wait(700);
  await driveBus(2.8, 60, 2.6); bus.visible = false;
  await ui.say([{ text: 'รถเมล์สาย 70 จอดส่งที่ป้ายหน้าหมู่บ้านบึงคาปี้ แดดยามบ่ายอบอุ่นกำลังดี' }, { who: 'me', text: 'ถึงแล้ว! หมู่บ้านบึงคาปี้', mood: 'happy', emo: '♪' }]);
  // walk up to the gate while grandma comes out to meet us
  shot([GX + 3.5, 3.4, GZ + 7.5], [GX, 1.6, GZ - 0.5], 1.6);
  const walk = (o, to, sp) => new Promise(r => { const n = { walkTo: to, speed: sp, walkDone: r }; o === player ? (playerWalk = n) : Object.assign(NPC.yuzu, n); });
  await Promise.all([walk(player, [GX + 0.2, GZ + 1.9], 3.2), walk('yuzu', [GX - 0.1, GZ - 0.6], 1.2)]);
  st.focus = 'yuzu';
  await ui.say([
    { who: 'yuzu', text: 'ยินดีต้อนรับสู่หมู่บ้านบึงคาปี้จ้ะ! หลานคือเจ้าหน้าที่จาก Anti-Fraud Org ใช่ไหม', mood: 'happy', emo: '!' },
    { who: 'me', text: `ใช่แล้วยาย! ฉันชื่อ${st.name} มาช่วยดูแลเรื่องความปลอดภัยของข้อมูลให้ทุกคน`, mood: 'happy' },
    { who: 'yuzu', text: 'โล่งใจจริง ๆ เมื่อบ่ายมีคนโทรมาบอกว่าบัญชีของยายมีปัญหา ยายกลัวโดนหลอก', mood: 'worried' },
    { who: 'yuzu', text: 'พี่บารมีที่ธนาคารบอกว่าจะอายัดบัญชีให้ได้ ถ้ายายส่งใบแจ้งเหตุที่จดสิ่งที่พยานได้ยิน และคำแนะนำของธนาคาร ตรงทุกคำ พร้อมชื่อคนพูด', mood: 'think' },
    { who: 'yuzu', text: 'ทุกคนในหมู่บ้านได้ยินกันคนละชิ้น แต่ยายจำไม่ได้แล้วว่าใครพูดอะไร ช่วยยายกรอกหน่อยนะ', mood: 'worried' },
    { who: 'me', text: 'ไม่ต้องห่วงนะยาย ฉันจะไปฟังทุกคน แล้วกลับมาช่วยยายกรอกให้ตรงทุกคำ!', mood: 'surprised' },
  ]);
  // storyboard S4: for each piece of info, there is someone in town who said it
  st.focus = null; shot([BANK.x + 6.5, 3.4, BANK.z + 5.5], [BANK.x + 1, 1.6, BANK.z], 2);
  await wait(900);
  await ui.say([{ text: 'ข้อมูลแต่ละชิ้นที่ยายอยากรู้ มีคนในหมู่บ้านที่พูดเรื่องนั้นไว้ เช่น พี่บารมี พนักงานธนาคารที่จะรับใบแจ้งเหตุของยาย เขาทำงานอยู่ในธนาคารคาปิไทย ต้องเดินเข้าไปข้างในนะ' }, { who: 'barami', text: 'สวัสดีครับ! มีอะไรถามผมได้เลยนะ', mood: 'happy' }]);
  shot([MDOOR[0] + 5.5, 3.8, MDOOR[1] + 3.5], [MDOOR[0] - 3.0, 1.8, MDOOR[1]], 2.5); ui.toast('แม่มะนาว · อยู่ในบ้าน กำลังทำกับข้าวไปขายที่ตลาด', 1600); await wait(1600);
  shot([7.6 + 3.2, 3.2, 0.8 + 5.2], [7.6, 1.2, 0.8], 2.5); ui.toast('น้องบิงซู · นักเรียน ม.3', 1300); await wait(1300);
  camShot = null;
  moveNPC('yuzu', NPC.yuzu.at[0], NPC.yuzu.at[1]); NPC.yuzu.obj.rotation.y = NPC.yuzu.ry0;
  saveProgress(['s2']); log('arrive_done');
  await howToG1();
  startExplore();
}
let playerWalk = null;
// player auto-walk for cutscenes
animated.push((t, dt) => {
  if (!playerWalk) return;
  const p = player.position, dx = playerWalk.walkTo[0] - p.x, dz = playerWalk.walkTo[1] - p.z, d = Math.hypot(dx, dz);
  if (d < 0.08) { const r = playerWalk.walkDone; playerWalk = null; animateCapy(player, dt, false, t); r(); return; }
  const s = Math.min(d, playerWalk.speed * dt); p.x += dx / d * s; p.z += dz / d * s; player.rotation.y = Math.atan2(dx, dz); animateCapy(player, dt, true, t);
});
/* 29 Nov: one simple how-to card (playtest: a player thought "similar meaning" was enough, so the exact-words rule is spelled out) */
function howToG1() {
  return ui.howTo({ game: 'เกม 1', title: 'กรอกใบแจ้งเหตุให้ยายยูซุ', walk: true,
    goal: 'หาว่าใครพูดประโยคที่ยายถาม โดยคำต้องตรงกันทุกคำ',
    steps: [['👂', `ฟังให้ครบ ${IDS.length} คนก่อน`, 'ตามลูกศรสีส้ม หรือดูรูปหน้าบนแผนที่มุมขวาบน'],
      ['🔎', 'ยายถาม แล้วไปหาคนที่พูดคำนั้น', 'คำต้องตรงกันทุกคำ ไม่ใช่แค่ความหมายคล้ายกัน'],
      ['✅', 'ตัวอย่าง: ยายถาม “โอนเงินก่อน”', '✅ “...ต้อง<mark>โอนเงินก่อน</mark>นะ...” ตรงทุกคำ · ❌ “...จ่ายเงินก่อน...” ความหมายคล้าย แต่คำไม่ตรง']],
    note: `❤️ มีหัวใจ ${HEARTS} ดวง · ตอบผิดครั้งแรกของแต่ละข้อไม่เสียหัวใจ ได้คำใบ้แทน` });
}
function startExplore() {
  st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
  ui.toast(`ตามลูกศรสีส้มไปฟังทุกคน<br><small>${walkText()}</small>`, 5000);
}
async function quickStart() {
  st.phase = 'arrive'; player.position.set(1.4, 0, 9.0); player.rotation.y = Math.PI;
  await ui.wipeOut();
  await ui.say([{ who: 'yuzu', text: `กลับมาแล้วเหรอหลาน${st.name} ไปฟังทุกคนให้ครบ แล้วมาหายายที่บ่อน้ำร้อนนะ`, mood: 'happy', cam: 'yuzu' }]);
  await howToG1();
  startExplore();
}
try { ui.quest.face = NPC.yuzu.img('happy'); } catch (e) { }
window.__s2 = { colliders, blocked, openBoard, submitBoard, enterRoom, exitRoom, talk, st, NPC, POI, player, ui, LOG, camera, scene, THREE, get QS() { return QS; }, useGenerated, choose, success, beginQ, backToYuzu, ending, hud, talk, startQuestions, shot: (p, l) => shot(p, l, 50), free: () => { camShot = null; }, enterBank, exitBank };

// ---------- start: loading screen waits for a tap (also unlocks sound) ----------
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
let skip = Q.has('skip');   // no auto-continue: the village scene always plays from the arrival
if (Q.has('arrive')) skip = false;
// developer jumps (?jump=q1..q9 | round2 | ending | report)
async function devJump(j) {
  st.phase = 'arrive'; player.position.set(1.4, 0, 9.0); player.rotation.y = Math.PI;
  await ui.wipeOut(); startExplore();
  const m = /^q(\d)$/.exec(j);
  if (m) { const i = +m[1] - 1; st.read = new Set(IDS); IDS.forEach(id => st.readEver[1].add(id)); if (i >= R1N) { st.hearts = HEARTS; return startBoard(); } st.qi = i; beginQ(); return; }
  if (j === 'board') { st.read = new Set(IDS); IDS.forEach(id => st.readEver[1].add(id)); st.hearts = HEARTS; return startBoard(); }
  IDS.forEach(id => { st.readEver[1].add(id); st.readEver[2].add(id); });
  if (j === 'round2') { st.qi = 3; return backToYuzu(); }
  if (j === 'ending') return ending();
  if (j === 'report') return showReport();
}
devPanel();
$('#loading').addEventListener('click', () => { $('#loading').remove(); ui.sfx.music(JUMP || skip ? 'village' : 'bus'); JUMP ? devJump(JUMP) : skip ? quickStart() : arrival(); }, { once: true });
