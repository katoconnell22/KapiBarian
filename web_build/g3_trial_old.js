// Game 3 (Evaluate & Reflect): The Bunnybot Attack: ศึกพิทักษ์ข้อมูล. Storyboard pages 9-13: Bunnelius reveals herself
// on the HQ screens, Bunnybot crashes into the city and hacks the data centres, the boss briefs the agent with the super
// GPS, the agent strengthens each data centre by answering evaluation questions (battle: HP, weapons, streak, hints,
// adaptive dialogue from the game doc), then the final boss and the WIN / LOST endings. Content lives in g3data.js.
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, skyAndClouds, colliders, animated, gradTex } from './world.js';
import { thaiCity, CITY_MODELS } from './city.js';
import { makeCritter, animateCritter } from './critters.js';
import { makeBaboon, animateMonkey } from './monkey.js';
import { createUI, createControls, esc, gloom } from './ui.js';
import { portrait } from './portrait.js';
import { MISSIONS, FINAL, RULES } from './g3data.js';
import { createBattle } from './battle3.js';
import { eotmFrame } from './eotm.js';
import { bond } from './confidant.js';
import { DEV, JUMP, devPanel, devTag } from './dev.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const ORDER = ['A', 'B', 'C'];
const st = { lock: true, focus: null, phase: 'loading', name: 'คาปี้', done: {}, suit: false, hp: RULES.hp, streak: 0, shield: false, recent: [], tokens: RULES.finalTokens, bossHp: RULES.bossHp, results: [], crystals: 0 };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st);
const LOG = { scene: 'g3', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
const log = (ev, data = {}) => LOG.events.push({ ev, t: Math.round(performance.now() - LOG.t0) / 1000, ...data });
const wait = ms => new Promise(r => setTimeout(r, ms));
const MS = Object.fromEntries(MISSIONS.map(m => [m.id, m]));

// ---------- renderer ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BG = new THREE.Color('#DCD6F0'); scene.background = BG; scene.fog = new THREE.Fog(BG, 36, 70);
const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 160); camera.layers.enable(1);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9D9B0', 2.0));
const sun = new THREE.DirectionalLight('#FFF4DE', 2.0);           // bright midday city light
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const sky = skyAndClouds(scene, '#B9A8E8', '#DCD6F0');

// ---------- load ----------
const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FD = n => `assets/food/${n}.glb`;
const LIST = [
  ...['fountain-round-detail', 'lantern', 'banner-red', 'banner-green', 'tree', 'tree-high-round', 'hedge', 'stall-bench'].map(F),
  ...['tree-large', 'planter', 'fence-1x3'].map(S),
  'assets/car/van.glb', ...CITY_MODELS,
  ...['orange', 'lemon', 'ice-cream-cup', 'cup-coffee', 'banana'].map(FD),
];
await loadCapy();
await preload(LIST, p => $('#loading .bar i').style.width = (20 + p * 80) + '%');

// ---------- builders ----------
const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
function box(w, h, d, x, y, z, c, parent = scene, shadow = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), T(c)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
function cyl(rt, rb, h, x, y, z, c, parent = scene, seg = 12) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; go(); document.fonts && document.fonts.ready.then(go); return t; }
const flat = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, T(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
const rng = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// ---------- the city (bright, clean, a bit of green) ----------
flat(new THREE.CircleGeometry(100, 64), '#DCD3C3', 0, 0, 0);
const ROAD = '#8E98A0';
[-12, 12].forEach(z => { flat(new THREE.PlaneGeometry(80, 3.4), ROAD, 0, 0.008, z); for (let x = -40; x < 40; x += 3) flat(new THREE.PlaneGeometry(1.4, 0.16), '#FBF3E4', x, 0.012, z); });
[-12, 12].forEach(x => { flat(new THREE.PlaneGeometry(3.4, 80), ROAD, x, 0.009, 0); for (let z = -40; z < 40; z += 3) flat(new THREE.PlaneGeometry(0.16, 1.4), '#FBF3E4', x, 0.013, z); });
// zebra crossings near the plaza
[[-12, -8, 0], [12, 8, 0], [-8, -12, 1], [8, 12, 1]].forEach(([x, z, r]) => { for (let i = -3; i <= 3; i++) { const p = flat(new THREE.PlaneGeometry(0.4, 2.6), '#FBF3E4', r ? x + i * 0.7 : x, 0.014, r ? z : z + i * 0.7); if (!r) p.rotation.z = Math.PI / 2; } });
// plaza with lawn ring and fountain
flat(new THREE.CircleGeometry(8.4, 48), '#EFE6D6', 0, 0.01, 0);
flat(new THREE.RingGeometry(8.4, 9.6, 48), '#A3CB6A', 0, 0.011, 0);
place(scene, F('fountain-round-detail'), { x: 0, z: 0, s: 2.2, col: 1.9 });
const water = new THREE.Mesh(new THREE.CircleGeometry(1.55, 32), new THREE.MeshToonMaterial({ color: PAL.teal, gradientMap: gradTex, transparent: true, opacity: 0.9 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.62, 0); scene.add(water);
[[-6.2, 5.6, 2.4], [6.2, 5.6, -2.4], [-6.6, -4.6, 0.8], [6.6, -4.6, -0.8]].forEach(([x, z, r]) => place(scene, F('stall-bench'), { x, z, ry: r, s: 1.6, col: 0.7 }));
[[-7.6, 0], [7.6, 0], [0, 7.6], [-5.4, -5.4], [5.4, -5.4], [-5.4, 5.4], [5.4, 5.4]].forEach(([x, z]) => place(scene, F('lantern'), { x, z, s: 1.6, col: 0.3 }));
// buildings around the blocks (Kenney suburban, recoloured textures)
const B = [
  ['building-type-a', -20, -20, 0], ['building-type-c', -16, -19, 0], ['building-type-g', 16, -19, 0], ['building-type-k', 20.5, -20, 0],
  ['building-type-f', -20, -5, Math.PI / 2], ['building-type-n', -20.5, 18.5, Math.PI / 2], ['building-type-r', -16, 20, Math.PI],
  ['building-type-c', 20.5, 9.5, -Math.PI / 2], ['building-type-k', 20.5, 19, -Math.PI / 2], ['building-type-g', 16, 20.5, Math.PI],
  ['building-type-n', -7.5, 20.5, Math.PI], ['building-type-f', 10, 20.5, Math.PI],
];
const TEX = [undefined, 'orange', 'red', 'yellow'];
// round 9: the suburban houses are replaced by the Thai city in city.js (shophouses, towers, traffic)
// HQ tower: Anti-Fraud Org (north of the plaza)
const HQ = new THREE.Group(); HQ.position.set(0, 0, -20); scene.add(HQ);
box(7, 1.2, 5, 0, 0.6, 0, PAL.cream, HQ);
box(5.6, 13, 4.2, 0, 7.4, 0, '#7FCFC4', HQ);
for (let y = 2.2; y < 13.6; y += 1.5) box(5.8, 0.22, 4.4, 0, y, 0, PAL.cream, HQ);
box(5.9, 0.6, 4.5, 0, 14.1, 0, PAL.river, HQ);
const hqT = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = PAL.river; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFDF6'; g.textAlign = 'center'; g.font = '700 120px Mali'; g.fillText('Anti-Fraud Org', w / 2, 150); });
const hqSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.1), new THREE.MeshBasicMaterial({ map: hqT })); hqSign.position.set(0, 1.9, 2.13); HQ.add(hqSign);
box(1.8, 1.0, 0.1, 0, 0.5, 2.55, '#4E9E94', HQ);
colliders.push({ box: [-3.8, 3.8, -22.8, -17.2] });
// trees, planters, parked vans
const TREES = [[F('tree'), 1.4], [F('tree-high-round'), 1.5], [S('tree-large'), 4]];
[[-23, 5], [23, 2], [-4.6, -15.6], [4.6, -15.6], [-4.6, 15.6], [23, -9], [-23, -5]].forEach(([x, z]) => { const [p, s] = TREES[Math.floor(rng() * TREES.length)]; place(scene, p, { x, z, s: s * (0.9 + rng() * 0.3), ry: rng() * 6, col: 0.5 }); });
[[-9.6, -9.6], [9.6, -9.6], [-9.6, 9.6], [9.6, 9.6]].forEach(([x, z]) => place(scene, S('planter'), { x, z, s: 2.4, col: 0.8 }));

// bunting between lanterns over the plaza (festive, bright)
function bunting(x0, z0, x1, z1, y = 3.4, sag = 0.5) {
  const n = 12, cols = [PAL.yuzu, PAL.sakura, PAL.teal, PAL.meadow, PAL.cream];
  for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, y2 = y - Math.sin(k * Math.PI) * sag; const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), T(cols[i % cols.length])); f.position.set(x, y2 - 0.16, z); f.rotation.x = Math.PI; scene.add(f); }
}
bunting(-5.4, -5.4, 5.4, -5.4); bunting(-5.4, 5.4, 5.4, 5.4);

// ---------- Mr. Monkey's office (HQ screens get hacked here) ----------
// Built away from the city (fog hides the city behind it). Same look as the Scene 1 boss office: cream, teal, yuzu.
const OF = { x: 90, z: 0 };
{
  const g = new THREE.Group(); g.position.set(OF.x, 0, OF.z); scene.add(g);
  box(12, 0.1, 9, 0, -0.05, 0, '#F6EAD3', g);
  box(5.2, 0.05, 3.2, 0, 0.02, 0.4, PAL.yuzu, g, false); box(4.8, 0.06, 2.8, 0, 0.03, 0.4, '#FFE08A', g, false);
  box(12, 4.2, 0.2, 0, 2.1, -4.4, '#BFE6E0', g); box(0.2, 4.2, 9, -6, 2.1, 0, '#CFEDE7', g); box(0.2, 4.2, 9, 6, 2.1, 0, '#CFEDE7', g);
  // window band with sky and city towers
  box(7.6, 1.6, 0.05, 0, 2.6, -4.28, '#9ED8EE', g, false);
  [[-3, 0.9, '#7FCFC4'], [-1.8, 1.3, PAL.cream], [-0.4, 0.7, '#4E9E94'], [1.1, 1.2, '#7FCFC4'], [2.6, 0.9, PAL.cream]].forEach(([x, h, c]) => box(0.9, h, 0.03, x, 1.8 + h / 2, -4.25, c, g, false));
  [1.75, 3.45].forEach(y => box(7.8, 0.12, 0.12, 0, y, -4.24, PAL.cream, g, false)); [-3.9, 0, 3.9].forEach(x => box(0.12, 1.8, 0.12, x, 2.6, -4.24, PAL.cream, g, false));
  const lg = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = PAL.river; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFDF6'; c.textAlign = 'center'; c.font = '700 120px Mali'; c.fillText('Anti-Fraud Org', w / 2, 150); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.56), new THREE.MeshBasicMaterial({ map: lg })); sign.position.set(0, 3.75, -4.28); g.add(sign);
  // boss desk with monitors, coffee and a banana
  const DZ = -2.2;
  box(3.0, 0.12, 1.2, 0, 1.0, DZ, PAL.caramel, g); box(2.9, 0.9, 0.08, 0, 0.5, DZ + 0.56, PAL.yuzu, g); box(0.1, 0.95, 1.1, -1.45, 0.48, DZ, PAL.yuzu2, g); box(0.1, 0.95, 1.1, 1.45, 0.48, DZ, PAL.yuzu2, g);
  [-0.65, 0.65].forEach(o => { box(0.9, 0.55, 0.05, o, 1.45, DZ - 0.45, '#2F3A40', g); box(0.8, 0.45, 0.02, o, 1.45, DZ - 0.42, '#BFE6E0', g, false); });
  place(g, FD('cup-coffee'), { x: -1.2, z: DZ + 0.3, y: 1.06, s: 1.4 }); place(g, FD('banana'), { x: 1.0, z: DZ + 0.3, y: 1.06, s: 1.6, ry: 0.6 });
  // trophy shelf + plants
  box(1.6, 0.1, 0.4, -4.2, 1.6, -4.1, PAL.caramel, g); box(1.6, 0.1, 0.4, -4.2, 2.3, -4.1, PAL.caramel, g);
  cyl(0.12, 0.08, 0.3, -4.6, 1.8, -4.1, '#FFE08A', g); cyl(0.1, 0.1, 0.25, -3.9, 2.47, -4.1, PAL.maple, g);
  [[-5.2, -3.6], [5.2, -3.6]].forEach(([x, z]) => { cyl(0.32, 0.26, 0.6, x, 0.3, z, PAL.maple, g); place(g, F('tree'), { x, z, y: 0.55, s: 0.9 }); });
  // the suit on a stand, waiting
  const stand = new THREE.Group(); stand.position.set(4.0, 0, -2.6); g.add(stand);
  cyl(0.05, 0.05, 1.5, 0, 0.75, 0, '#3B2A20', stand); cyl(0.3, 0.3, 0.05, 0, 0.03, 0, '#3B2A20', stand);
  box(0.7, 0.8, 0.3, 0, 1.4, 0, PAL.river, stand); box(0.72, 0.12, 0.32, 0, 1.1, 0, PAL.yuzu, stand); box(0.6, 0.8, 0.04, 0, 1.25, -0.2, PAL.maple, stand);
  stand.visible = false;
}


// ---------- characters ----------
const LOOK = { chai: { polo: PAL.caramel, trim: '#9C6638', collar: PAL.cream, scarf: PAL.cream, scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, fur: '#9C8F78' } };
const DRESS = { chai: c => { const hatG = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 20), T('#E8CFA0')); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 16), T('#E8CFA0')); top.position.y = 0.1; const band = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 16), T(PAL.maple)); band.position.y = 0.04; hatG.add(brim, top, band); hat(c, hatG, 0.04); } };
// the super suit (from Game 2)
const SUIT = { polo: PAL.river, trim: PAL.yuzu, collar: '#FFE08A', scarf: PAL.yuzu, scarfDark: PAL.yuzu2, scarfLight: '#FFCB6B' };
const plain = makeCapy({}); const suit = makeCapy(SUIT);
const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6, 1, 4), new THREE.MeshToonMaterial({ color: PAL.maple, gradientMap: gradTex, side: THREE.DoubleSide }));
cape.geometry.translate(0, -0.3, 0); cape.position.set(0, suit.userData.height * 0.62, -0.3); cape.rotation.x = 0.25; cape.castShadow = true; suit.add(cape);
const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), T('#FFE08A')); emblem.position.set(0, suit.userData.height * 0.46, 0.33); suit.add(emblem);
const player = new THREE.Group(); player.add(plain, suit); plain.visible = false; scene.add(player); player.userData.vy = 0;
thaiCity(scene, { keep: [[-21.8, -13.2, -0.8, 7.8], [13.2, 21.8, -7.8, 0.8], [-1.3, 7.3, 13.3, 21.9]], player });
let body = suit; st.suit = true;
player.position.set(-1.6, 0, -6.4); player.rotation.y = Math.PI;
const boss = makeBaboon(); boss.position.set(1.6, 0, -9.6); scene.add(boss); colliders.push({ x: 1.6, z: -9.6, r: 0.6 });

// Bunnybot: a giant robot bunny (original design), glitch purple for villains only
const G = PAL.glitch;
function makeBunnybot() {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const add = (geo, mat, x, y, z, p = b) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const shell = M('#EDE7F6'), dark = M('#3A2C5C'), pur = M(G), pink = M(PAL.sakura);
  [-0.8, 0.8].forEach(x => { add(new THREE.CylinderGeometry(0.42, 0.5, 1.6, 10), dark, x, 0.8, 0); add(new THREE.BoxGeometry(1.1, 0.4, 1.5), pur, x, 0.2, 0.2); });
  const torso = add(new THREE.CylinderGeometry(1.5, 1.7, 2.4, 12), shell, 0, 2.8, 0);
  add(new THREE.BoxGeometry(1.6, 1.1, 0.2), dark, 0, 2.9, 1.55);
  const core = add(new THREE.CircleGeometry(0.34, 16), new THREE.MeshBasicMaterial({ color: G }), 0, 2.9, 1.66);
  [-1, 1].forEach(s => { const arm = new THREE.Group(); arm.position.set(s * 1.85, 3.6, 0); b.add(arm); add(new THREE.CylinderGeometry(0.32, 0.28, 1.8, 8), pur, 0, -0.8, 0, arm); add(new THREE.SphereGeometry(0.45, 10, 8), dark, 0, -1.8, 0, arm); arm.rotation.z = s * 0.25; b.userData['arm' + s] = arm; });
  const head = new THREE.Group(); head.position.set(0, 4.9, 0); b.add(head);
  const hb = add(new THREE.SphereGeometry(1.25, 16, 12), shell, 0, 0, 0, head); hb.scale.set(1.1, 0.95, 1);
  add(new THREE.BoxGeometry(1.7, 0.6, 0.3), dark, 0, 0.05, 1.08, head);
  const eyes = [-0.42, 0.42].map(x => add(new THREE.CircleGeometry(0.17, 12), new THREE.MeshBasicMaterial({ color: '#FF5C8A' }), x, 0.06, 1.24, head));
  [-0.55, 0.55].forEach((x, i) => { const ear = new THREE.Group(); ear.position.set(x, 0.9, -0.1); head.add(ear); const e = add(new THREE.CapsuleGeometry(0.28, 1.9, 4, 10), shell, 0, 1.15, 0, ear); e.scale.z = 0.6; add(new THREE.CapsuleGeometry(0.15, 1.5, 4, 8), pink, 0, 1.15, 0.12, ear); ear.rotation.z = i ? -0.15 : 0.15; b.userData['ear' + i] = ear; });
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), dark, 0.9, 1.2, -0.3, head); add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: G }), 0.9, 1.65, -0.3, head);
  root.userData = { height: 7.6, body: b, head, eyes, core };
  return root;
}
// Bunnelius (seen only on screen): a small bunny mastermind in a purple coat (original design)
function makeBunnelius() {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const add = (geo, mat, x, y, z, p = b) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  add(new THREE.CylinderGeometry(0.32, 0.45, 0.8, 12), M(G), 0, 0.45, 0);
  add(new THREE.ConeGeometry(0.12, 0.3, 4), M('#FFE08A'), 0, 0.62, 0.32).rotation.x = Math.PI;
  const head = new THREE.Group(); head.position.set(0, 1.12, 0); b.add(head);
  add(new THREE.SphereGeometry(0.36, 16, 12), M('#FFFFFF'), 0, 0, 0, head);
  add(new THREE.SphereGeometry(0.1, 8, 6), M(PAL.sakura), 0, -0.06, 0.33, head);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M('#3B2A20')); eye.name = 'Eye';
  [-0.13, 0.13].forEach(x => { const e = eye.clone(); e.position.set(x, 0.08, 0.32); head.add(e); });
  const mono = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 6, 16), M('#FFE08A')); mono.position.set(0.13, 0.08, 0.34); head.add(mono);
  [-0.15, 0.15].forEach((x, i) => { const e = add(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), M('#FFFFFF'), x, 0.6, -0.02, head); e.rotation.z = i ? -0.2 : 0.2; add(new THREE.CapsuleGeometry(0.05, 0.42, 4, 6), M(PAL.sakura), x, 0.6, 0.04, head).rotation.z = i ? -0.2 : 0.2; });
  root.userData = { height: 1.9, body: b };
  return root;
}
const bot = makeBunnybot(); bot.position.set(0, 0, -2.6); bot.rotation.y = 0; bot.visible = false; scene.add(bot);
const botCol = { x: 0, z: -2.6, r: 2.4 }; colliders.push(botCol);
const botFx = { shake: 0, dead: false };

// the three data centres (hacked domes turn teal once protected)
const DCP = { A: [-17.5, 3.5], B: [17.5, -3.5], C: [3, 17.6] };
const DOME = {};
const CL = {};
for (const id of ORDER) {
  const m = MS[id], [x, z] = DCP[id];
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); scene.add(g);
  box(5.2, 4.6, 4.2, 0, 2.3, 0, '#E3E8EE', g); box(5.4, 0.3, 4.4, 0, 4.7, 0, m.color, g); box(5.3, 0.5, 4.3, 0, 0.25, 0, '#B9C3CC', g);
  [-1.6, 1.6].forEach(dx => [1.4, 2.4, 3.4].forEach(y => { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#7FCFC4' })); l.position.set(dx, y, 2.12); g.add(l); }));
  box(1.4, 2.0, 0.1, 0, 1.0, 2.12, '#2F3A40', g);
  const sT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = m.color; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFDF6'; c.textAlign = 'center'; c.font = '700 52px Mali'; c.fillText(m.th, w / 2, 70); c.font = '600 34px Mali'; c.fillText(m.name, w / 2, 125); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshBasicMaterial({ map: sT })); sg.position.set(0, 3.6, 2.14); g.add(sg);
  colliders.push({ x, z, r: 3.1 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: G, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })); dome.position.set(x, 0, z); scene.add(dome); DOME[id] = dome;
  const dir = new THREE.Vector3(-x, 0, -z).normalize();
  const spot = new THREE.Object3D(); spot.position.set(x + dir.x * 4.0, 0, z + dir.z * 4.0); spot.userData.height = 2.2; scene.add(spot);
  const bc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 7, 20, 1, true), new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  bc.position.set(spot.position.x, 3.5, spot.position.z); scene.add(bc);
  CL[id] = { obj: spot, at: [spot.position.x, spot.position.z], beacon: bc };
}
const setDome = (id, mode) => { const d = DOME[id]; d.material.color.set(mode === 'safe' ? PAL.teal : G); d.material.opacity = mode === 'off' ? 0 : mode === 'safe' ? 0.22 : 0.3; };
// city folk hiding from the robot (ambient)
const FOLK = [['duck', 9, 6], ['owl', -9, -4], ['frog', -6, 11]].map(([k, x, z]) => { const o = makeCritter(k); o.position.set(x, 0, z); scene.add(o); return { obj: o, home: [x, z], ang: Math.random() * 6 }; });

// ---------- cast ----------
const meImg = mood => portrait(SUIT, { side: 'L', mood, key: 'me_suit' });
setTimeout(() => {
  eotmFrame(scene, { src: 'assets/eotm_leopard.jpg', name: 'คุณหิมะ', month: 'ตุลาคม', kapi: portrait({}, { side: 'L', mood: 'happy', key: 'eotm_me' }), kapiName: st.name, x: OF.x - 5.88, y: 2.2, z: OF.z - 2.55, ry: Math.PI / 2 });
  eotmFrame(scene, { src: portrait({}, { side: 'R', mood: 'happy', build: () => makeCritter('fish'), key: 'eotm_fish' }), name: 'คุณปลาทู', month: 'พฤศจิกายน', x: OF.x - 5.88, y: 2.2, z: OF.z + 1.75, ry: Math.PI / 2 });
}, 150);
ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 });
const bossImg = mood => portrait({}, { side: 'R', mood, build: makeBaboon, key: 'baboon' });
ui.setCast('boss', { name: 'Mr. Monkey', color: '#4E8FA8', img: bossImg, side: 'R', pitch: 0.62 });
const chaiImg = mood => portrait(LOOK.chai, { side: 'R', mood, key: 'v_chai', extra: DRESS.chai });
ui.setCast('chai', { name: 'ปู่ชัย (วิทยุ)', color: '#9C6638', img: chaiImg, side: 'R', pitch: 0.75, size: 0.7 });
const nelImg = () => portrait({}, { side: 'R', mood: 'neutral', build: makeBunnelius, key: 'bunnelius' });
ui.setCast('nel', { name: 'Bunnelius', color: G, img: nelImg, side: 'R', pitch: 1.4, size: 0.62 });
const botImg = () => portrait({}, { side: 'R', mood: 'neutral', build: makeBunnybot, key: 'bunnybot' });
ui.setCast('bot', { name: 'Bunnybot', color: G, img: botImg, side: 'R', pitch: 1.9, size: 0.72 });
setTimeout(() => { meImg('neutral'); bossImg('happy'); chaiImg('neutral'); nelImg(); botImg(); }, 80);

// ---------- POIs + labels ----------
const POI = {};
for (const id of ORDER) POI[id] = { at: CL[id].obj.position, label: MS[id].th, act: () => mission(id), top: () => new THREE.Vector3(CL[id].obj.position.x, 2.9, CL[id].obj.position.z), btn: 'ป้องกัน', r: 2.6, id };
const botSpot = new THREE.Object3D(); botSpot.position.set(0, 0, 0.6); scene.add(botSpot);
POI.bot = { at: botSpot.position, label: 'Bunnybot', act: () => finalBattle(), top: () => new THREE.Vector3(0, 2.6, 0.6), btn: 'สู้!', r: 2.8 };
for (const p of Object.values(POI)) { const el = document.createElement('div'); el.className = 'nt'; el.innerHTML = `<div class="mk hidden">!</div><div class="name">${p.label}</div>`; $('#labels').appendChild(el); p.el = el; p.mk = el.querySelector('.mk'); }
const nextId = () => ORDER.find(id => !st.done[id]);
const open = id => id === 'bot' ? ORDER.every(k => st.done[k]) && !st.done.bot : id === nextId();
function updateMarkers() {
  for (const id of ORDER) { const mk = POI[id].mk, d = st.done[id]; CL[id].beacon.visible = !d && open(id); mk.textContent = d ? '💎' : open(id) ? MS[id].icon : '🔒'; mk.className = 'mk' + (d ? ' pick' : open(id) && st.phase === 'explore' ? ' glow' : ''); }
  POI.bot.mk.textContent = '!'; POI.bot.mk.className = 'mk' + (open('bot') ? ' glow' : ' hidden');
}

// ---------- input + movement (the suit flies) ----------
let near = null, target = null;
const jump = () => { if (!st.lock) { player.userData.vy = 6; ui.sfx.whoosh(); } };
const ctl = createControls(() => near && !st.lock && near.act(), jump); ctl.show(false);
const keysDown = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keysDown[k] = true; if (k === 'e' && !st.lock && near) { e.preventDefault(); near.act(); } if (k === ' ') { e.preventDefault(); jump(); } });
addEventListener('keyup', e => keysDown[e.key.toLowerCase()] = false);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerdown', e => { if (st.lock) return; ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(floorPlane, p)) target = p; });
$('#prompt').onclick = () => near && !st.lock && near.act();
const PR = 0.42;
const blocked = (x, z) => {
  if (Math.abs(x) > 25 || Math.abs(z) > 24) return true;
  return colliders.some(c => c.box ? (x > c.box[0] - PR && x < c.box[1] + PR && z > c.box[2] - PR && z < c.box[3] + PR) : ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + PR) ** 2));
};
let hover = 0, stepT = 0;
function move(dt, t) {
  let dx = 0, dz = 0;
  if (!st.lock) {
    if (keysDown.w || keysDown.arrowup) dz--; if (keysDown.s || keysDown.arrowdown) dz++; if (keysDown.a || keysDown.arrowleft) dx--; if (keysDown.d || keysDown.arrowright) dx++;
    dx += ctl.v.x; dz += ctl.v.z;
    if (Math.hypot(dx, dz) > 0.15) target = null; else { dx = dz = 0; if (target) { const tx = target.x - player.position.x, tz = target.z - player.position.z, d = Math.hypot(tx, tz); if (d < 0.2) target = null; else { dx = tx / d; dz = tz / d; } } }
  } else target = null;
  // flying: hover above the ground while exploring in the suit, land next to whoever you talk to
  const fly = st.suit && st.phase === 'explore' && !near;
  hover += ((fly ? 1.25 + Math.sin(t * 2.2) * 0.12 : 0) - hover) * Math.min(1, dt * 3);
  const u = player.userData; u.jy = (u.jy || 0) + u.vy * dt; u.vy -= 15 * dt; if (u.jy <= 0) { u.jy = 0; u.vy = Math.max(0, u.vy); }
  player.position.y = hover + u.jy;
  const L = Math.hypot(dx, dz);
  body.rotation.x += ((L && fly ? 0.35 : 0) - body.rotation.x) * Math.min(1, dt * 5);
  if (!L) return false;
  const k = Math.min(1, L); dx /= L; dz /= L;
  const p = player.position, sp = (fly ? 7.2 : 5.4) * dt * k; let moved = false;
  if (!blocked(p.x + dx * sp, p.z + dz * sp)) { p.x += dx * sp; p.z += dz * sp; moved = true; }
  else if (!blocked(p.x + dx * sp, p.z)) { p.x += dx * sp; moved = true; }
  else if (!blocked(p.x, p.z + dz * sp)) { p.z += dz * sp; moved = true; } else target = null;
  let d = Math.atan2(dx, dz) - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, dt * 12);
  if (moved && !fly && p.y < 0.01 && (stepT += dt) > 0.27) { stepT = 0; ui.sfx.step(); }
  return moved && !fly;
}

// ---------- camera ----------
let camShot = null; const lookCur = new THREE.Vector3(); const camT = new THREE.Vector3().copy(player.position);
const shot = (pos, look, speed = 2.2) => { camShot = { pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), speed }; };
function updateCam(dt) {
  let pos, look, sp = 3;
  const f = st.focus && CL[st.focus] ? CL[st.focus].obj.position : st.focus === 'boss' ? boss.position : null;
  if (camShot) { pos = camShot.pos; look = camShot.look; sp = camShot.speed; }
  else if (f) { const mid = f.clone().lerp(player.position, 0.4); pos = new THREE.Vector3(mid.x + 1.4, 4.4, mid.z + 6.4); look = new THREE.Vector3(mid.x, 1.0, mid.z); }
  else { camT.lerp(player.position, Math.min(1, dt * 4)); pos = new THREE.Vector3(camT.x, 10.5 + hover, camT.z + 11); look = new THREE.Vector3(camT.x, 0.8 + hover * 0.5, camT.z - 0.4); }
  const k = Math.min(1, dt * sp); camera.position.lerp(pos, k); lookCur.lerp(look, k); camera.lookAt(lookCur);
  sun.position.set(camT.x - 10, 18, camT.z + 8); sun.target.position.copy(camT);
}

// ---------- labels / proximity / guide ----------
const v = new THREE.Vector3();
const free = () => st.phase === 'explore' && !st.lock;
function project() {
  let best = null, bd = 9; const fr = free();
  for (const [k, p] of Object.entries(POI)) {
    v.copy(p.top()).project(camera);
    const vis = v.z < 1 && fr && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    p.el.style.display = vis ? '' : 'none';
    p.el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; p.el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
    const d = Math.hypot(p.at.x - player.position.x, p.at.z - player.position.z);
    if (k !== 'boss' && (st.done[k] || !open(k))) continue;
    if (d < p.r && d < bd && fr) { bd = d; best = p; }
  }
  near = best; ctl.setAct(best ? best.btn : null);
  const pr = $('#prompt');
  if (best) { pr.textContent = `${best.label} (E)`; pr.classList.remove('hidden'); pr.style.left = best.el.style.left; pr.style.top = parseFloat(best.el.style.top) - 30 + 'px'; } else pr.classList.add('hidden');
}
const arrow = new THREE.Group(); scene.add(arrow);
const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), T(PAL.yuzu)); cone.rotation.x = Math.PI; arrow.add(cone);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), T(PAL.yuzu)); ring.rotation.x = Math.PI / 2; scene.add(ring);
const edge = document.createElement('div'); edge.id = 'edge'; edge.innerHTML = '<span>➜</span>'; document.body.appendChild(edge);
function goal() {
  if (st.lock || st.phase !== 'explore') return null;
  const n = nextId(); return n ? POI[n] : open('bot') ? POI.bot : null;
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
    edge.style.display = ''; edge.style.left = ((x / m + 1) / 2 * innerWidth) + 'px'; edge.style.top = ((1 - (y / m + 0.12)) / 2 * innerHeight) + 'px';
    edge.firstChild.style.transform = `rotate(${-a}rad)`;
  }
}

// ---------- power effect (rings around the agent) ----------
const fx = [];
function burst(color, at, n = 4) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 6, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })); m.rotation.x = Math.PI / 2; m.position.set(at.x, 0.6 + i * 0.5, at.z); scene.add(m); fx.push({ m, k: -i * 0.18 }); } }


// ---------- loop ----------
const clock = new THREE.Clock(); const cheer = { on: false };
let waveT = 0;
(function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  const moving = move(dt, t);
  animateCapy(body, dt, moving, t);
  cape.rotation.x = 0.2 + (hover > 0.3 ? 0.25 : 0) + Math.sin(t * 9) * 0.06;
  animateMonkey(boss, dt, t, st.flex ? 1 : 0.2);
  { const d = Math.atan2(player.position.x - boss.position.x, player.position.z - boss.position.z); let dd = d - boss.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); boss.rotation.y += dd * Math.min(1, dt * 3); }
  if (bot.visible) {
    const u = bot.userData, b = u.body;
    if (!botFx.dead) { b.position.y = Math.sin(t * 1.6) * 0.12; u.head.rotation.y = Math.sin(t * 0.7) * 0.25; b.userData.ear0.rotation.z = 0.15 + Math.sin(t * 3) * 0.08; b.userData.ear1.rotation.z = -0.15 - Math.sin(t * 3 + 1) * 0.08; u.eyes.forEach(e => e.visible = Math.sin(t * 13) > -0.9); u.core.material.color.set(Math.sin(t * 5) > 0 ? G : '#FF5C8A'); }
    if (botFx.shake > 0) { botFx.shake -= dt; b.position.x = Math.sin(t * 70) * 0.25 * Math.min(1, botFx.shake * 3); } else b.position.x = 0;
    if (!botFx.dead && st.phase !== 'loading' && (waveT += dt) > 2.6) { waveT = 0; burst(G, { x: bot.position.x, z: bot.position.z }, 1); }
    const want = Math.atan2(player.position.x - bot.position.x, player.position.z - bot.position.z); let dd = want - bot.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); bot.rotation.y += dd * Math.min(1, dt * 1.2);
  }
  for (const id of ORDER) CL[id].beacon.material.opacity = 0.16 + Math.sin(t * 3 + CL[id].at[0]) * 0.06;
  FOLK.forEach(f => { f.ang += dt * (st.done.bot ? 0.25 : 0.6); const x = f.home[0] + Math.cos(f.ang) * 1.6, z = f.home[1] + Math.sin(f.ang) * 1.6; f.obj.rotation.y = Math.atan2(x - f.obj.position.x, z - f.obj.position.z); f.obj.position.set(x, cheer.on ? Math.abs(Math.sin(t * 6 + f.home[0])) * 0.3 : Math.abs(Math.sin(t * 9 + f.home[0])) * (st.done.bot ? 0 : 0.08), z); animateCritter(f.obj, dt, t); });
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.k += dt; if (f.k < 0) { f.m.visible = false; continue; } f.m.visible = true; f.m.scale.setScalar(1 + f.k * 5); f.m.material.opacity = Math.max(0, 0.9 - f.k * 0.75); if (f.k > 1.2) { scene.remove(f.m); fx.splice(i, 1); } }
  water.rotation.z += dt * 0.3;
  animated.forEach(f => f(t, dt));
  sky.update(t, camT); updateCam(dt); updateGuide(t); if (window.__camO) { camera.position.set(...window.__camO[0]); camera.lookAt(...window.__camO[1]); } renderer.render(scene, camera); project();
  requestAnimationFrame(loop);
})();

// ---------- HUD ----------
const bar = (v, max, cls) => `<div class="hpb ${cls}"><i style="width:${Math.max(0, v / max * 100)}%"></i><span>${Math.max(0, Math.round(v))}/${max}</span></div>`;
function hud() {
  const sc = $('#score'); sc.classList.toggle('hidden', st.phase !== 'explore');
  sc.innerHTML = `💎 <b>${st.crystals}/3</b>`;
  if (st.phase === 'explore') {
    const n = nextId();
    ui.quest('GPS ซูเปอร์', `${n ? `บินไปป้องกัน <b>${MS[n].th}</b> (ระดับ${MS[n].level})` : 'คริสตัลครบ 3 ชิ้นแล้ว! บินไปหา <b>Bunnybot</b> ที่ลานน้ำพุ'}
      <div class="gps">${ORDER.map(id => `<span class="${st.done[id] ? 'on' : ''}" style="--c:${MS[id].color}">${MS[id].icon} ${MS[id].name}${st.done[id] ? ' 💎' : ''}</span>`).join('')}</div>
      <div class="hp2"><span>เรา</span>${bar(st.hp, RULES.hp, 'me')}<span>Bunnybot</span>${bar(st.bossHp, RULES.bossHp, 'bot')}</div>`);
  } else ui.quest(null);
  updateMarkers();
}

// ---------- battle (team doc: Q1-Q10, weapons, HP 100 for all of Game 3) ----------
const battle = createBattle({
  st, sfx: ui.sfx, log,
  img: { bot: botImg, me: meImg, chai: chaiImg, meFull: () => portrait(SUIT, { side: 'L', mood: 'happy', key: 'me_suit', full: true }), botFull: () => portrait({}, { side: 'R', mood: 'neutral', build: makeBunnybot, key: 'bunnybot', full: true }) },
  // each data centre can take the boss down by a third of the way to cannon range, so the bar keeps moving across all 3
  onBossHit: n => { const floor = st.phase === 'final' ? 0 : RULES.bossHp - (st.crystals + 1) * (RULES.bossHp - RULES.cannon) / 3; st.bossHp = Math.max(floor, st.bossHp - n); botFx.shake = 0.6; },
});
const SKILL = { cred: 'ประเมินความน่าเชื่อถือ', conflict: 'จับข้อมูลที่ขัดกัน', evidence: 'ใช้หลักฐานสรุป' };
// one data centre: Grandpa Chai's reading brief, the evidence, then its questions. Returns false if HP ran out.
async function runMission(m) {
  const avail = qi => m.sources.filter(s => s.from === undefined || qi >= s.from);
  await ui.say([{ who: 'chai', text: m.brief, mood: 'think' }]);
  await battle.evidence(avail(0));
  for (let qi = 0; qi < m.qs.length; qi++) {
    if (qi > 0 && avail(qi).length > avail(qi - 1).length) {
      await ui.say([{ text: 'ยายวางสาย แล้วโทรหาข้าวปั้นที่เบอร์เดิม... และมีข้อความใหม่จากผู้โทรเข้ามา' }]);
      await battle.evidence(avail(qi).filter(s => !avail(qi - 1).includes(s)));
    }
    const r = await battle.run(m, m.qs[qi], avail(qi));
    st.results.push(r); log('q_done', r); hud();
    if (r.lost) return false;
  }
  return true;
}
async function mission(id) {
  if (st.lock || st.done[id] || !open(id)) return;
  const m = MS[id]; st.phase = 'mission'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden');
  const c = CL[id].obj.position; shot([c.x + (DCP[id][0] - c.x) * -0.9 + 2, 3.4, c.z + (DCP[id][1] - c.z) * -0.9 + 2], [DCP[id][0], 2.2, DCP[id][1]], 2);
  await ui.say([
    { text: `${m.th} (${m.name}) · ระดับ${m.level}` },
    { who: 'bot', text: m.id === 'A' ? 'ถ้าแน่จริงก็ลองจับจุดผิดของฉันให้ได้สิ!' : m.id === 'B' ? 'ประกาศโรงพยาบาล ฉันคัดมาจากของจริงเลยนะ!' : 'ข่าวด่วนจากฉัน! คนแชร์กันทั้งเมืองแล้ว!' },
    { who: 'chai', text: 'ปู่ชัยเอง! ติดตรงไหน กดขอคำใบ้ได้เลยนะหลาน อ่านหลักฐานให้ครบก่อนตอบ', mood: 'happy' },
  ]);
  camShot = null; log('mission_start', { m: id });
  if (!(await runMission(m))) return lost();
  const mine = st.results.filter(r => r.missionId === id);
  await ui.modal(`<h2>${m.icon} ${esc(m.th)} ปลอดภัยแล้ว!</h2><div class="stat">${Object.entries(SKILL).filter(([k]) => mine.some(r => r.skill === k)).map(([k, n]) => `<div>${n}<b>${mine.filter(r => r.skill === k && r.first_ok).length}/${mine.filter(r => r.skill === k).length}</b>ถูกตั้งแต่ครั้งแรก</div>`).join('')}<div>HP<b>${Math.round(st.hp)}</b>เหลือ</div></div>`, [{ t: 'รับคริสตัล 💎', c: 'green' }]);
  st.done[id] = true; st.crystals++; setDome(id, 'safe'); log('mission_clear', { m: id, boss_hp: st.bossHp });
  const ov = document.createElement('div'); ov.id = 'power'; ov.style.setProperty('--c', m.color); ov.innerHTML = `<div class="pw"><span>💎</span><b>Evidence Crystal ${id}!</b><i>${esc(m.clear)}</i></div>`; document.body.appendChild(ov); ui.sfx.good(); burst(PAL.teal, { x: DCP[id][0], z: DCP[id][1] }, 4);
  await wait(1900); ov.remove();
  ctl.show(true); $('#hud-tr').classList.remove('hidden'); st.phase = 'explore'; st.lock = false; hud();
  if (ORDER.every(k => st.done[k])) await ui.say([{ who: 'boss', text: 'คริสตัลครบ 3 ชิ้นแล้ว! บินไปหา Bunnybot ที่ลานน้ำพุ ปิดคดีมันซะ!', mood: 'happy' }]);
  else ui.toast(`ป้องกันสำเร็จ! ต่อไป: <b>${MS[nextId()].th}</b>`, 3500);
}

// ---------- final boss ----------
async function finalBattle() {
  if (st.lock || !open('bot')) return;
  st.phase = 'final'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden');
  shot([5, 3, 9], [0, 3.5, -2.6], 2);
  await ui.say([
    { who: 'nel', text: 'สาม Data Center รอดแล้วก็จริง แต่ยังมีด่านสุดท้าย!' },
    { who: 'bot', text: 'FINAL DEFENSE ACTIVATED! ฉันมีรายงานจริง ๆ นะ! ลองจับผิดคำสรุปของฉันให้ได้สิ!' },
    { who: 'chai', text: 'ด่านสุดท้ายแล้วหลาน ใจเย็น ๆ อ่านรายงานให้ครบก่อนยิง', mood: 'think' },
  ]);
  camShot = null;
  const FM = { id: 'F', th: 'บอสใหญ่', icon: '🤖' };
  await ui.say([{ who: 'chai', text: FINAL.brief, mood: 'think' }]);
  await battle.evidence(FINAL.sources);
  // Q10 unlocks the Final Truth Cannon. It is not repeated for damage: once it is right, the cannon ends the fight.
  for (;;) {
    const r = await battle.run(FM, FINAL.q, FINAL.sources, { final: true });
    st.results.push(r); log('q_done', r); hud();
    if (r.lost) return lost();
    if (r.correct && r.proofCorrect !== 0) break;
    await ui.say([{ who: 'chai', text: 'ไม่เป็นไรหลาน อ่านรายงานอีกครั้ง แล้วลองใหม่', mood: 'think' }]);
  }
  // Final Truth Cannon
  const ov = document.createElement('div'); ov.id = 'power'; ov.style.setProperty('--c', PAL.teal); ov.innerHTML = `<div class="pw"><span>💎💎💎</span><b>Final Truth Cannon!</b><i>ปิดคดีด้วยหลักฐาน</i></div>`; document.body.appendChild(ov);
  shot([4, 2.6, 8], [0, 3.5, -2.6], 2.5); ui.sfx.whoosh(); burst('#FFE08A', player.position, 6); await wait(600); botFx.shake = 1.2; burst(PAL.teal, { x: bot.position.x, z: bot.position.z }, 6); ui.sfx.good();
  st.bossHp = 0; await wait(1500); ov.remove(); log('cannon');
  return win();
}
async function win() {
  st.phase = 'end'; st.lock = true; hud(); st.done.bot = true; botFx.dead = true; ORDER.forEach(id => setDome(id, 'safe'));
  bot.userData.eyes.forEach(e => e.material.color.set('#555')); bot.userData.core.material.color.set('#555');
  const sink = { k: 0 }; animated.push((t, dt) => { if (sink.k < 1) { sink.k += dt * 0.5; bot.userData.body.rotation.x = -sink.k * 0.35; bot.userData.body.position.y = -sink.k * 0.6; } });
  await ui.say([
    { text: 'Bunnybot เสียพลัง ไฟบนตัวดับลงทีละจุด' },
    { who: 'bot', text: 'ERROR! ข้อมูลของฉันถูกเปิดโปงหมดแล้ว!' },
    { who: 'nel', text: 'เป็นไปไม่ได้! ฉันทำให้ข่าวดูจริงขนาดนี้!' },
    { who: 'me', text: 'ข้อมูลที่ดูน่าเชื่อถือ ไม่ได้แปลว่ามีหลักฐานเพียงพอ!', mood: 'happy', emo: '!' },
    { fn: () => { cheer.on = true; } },
    { who: 'boss', text: 'ยอดเยี่ยม เมืองของเราปลอดภัยแล้ว!', mood: 'happy' },
  ]);
  cheer.on = false;
  await banner('MISSION COMPLETE', 'TRUTH WINS!', 'win');
  await report(true);
}
async function lost() {
  gloom(true); ui.sfx.lose && ui.sfx.lose();
  st.phase = 'end'; st.lock = true; ctl.show(false); $('#hud-tr').classList.add('hidden'); hud();
  shot([5, 3, 9], [0, 3.5, -2.6], 2);
  await ui.say([
    { text: 'Bunnybot ยังคงยืนอยู่กลางเมือง' },
    { who: 'bot', text: 'ฮ่า ๆ! แยกไม่ออกสินะว่าอะไรคือหลักฐาน อะไรเป็นแค่คำกล่าวอ้าง!' },
    { who: 'boss', text: 'กลับไปดูข้อที่เราพลาด แล้วลองหาหลักฐานใหม่อีกครั้ง', mood: 'think' },
  ]);
  await banner('REVIEW EVIDENCE', 'TRY AGAIN', 'lost');
  await report(false);
}
function banner(a, b, cls) { return new Promise(res => { const el = document.createElement('div'); el.id = 'banner'; el.className = cls; el.innerHTML = `<div><b>${a}</b><span>${b}</span></div>`; document.body.appendChild(el); ui.sfx[cls === 'win' ? 'good' : 'bad'](); setTimeout(() => { el.remove(); res(); }, 2600); }); }
const ALLQ = [...MISSIONS.flatMap(m => m.qs.map(q => ({ ...q, mid: m.id }))), { ...FINAL.q, mid: 'F' }];
async function report(won) {
  const sk = { cred: ['ประเมินความน่าเชื่อถือ', 0, 0], conflict: ['จับข้อมูลที่ขัดกัน', 0, 0], evidence: ['ใช้หลักฐานสรุป', 0, 0] };
  const rows = st.results.filter((r, i, a) => a.findLastIndex(x => x.questionId === r.questionId) === i);
  rows.forEach(r => { if (!sk[r.skill]) return; sk[r.skill][2]++; if (r.first_ok) sk[r.skill][1]++; });
  const learn = rows.filter(r => r.first_ok).length, hints = st.results.reduce((a, r) => a + (r.hintsUsed || 0), 0), misses = st.results.reduce((a, r) => a + r.attempts - (r.correct ? 1 : 0), 0);
  const missed = rows.filter(r => !r.first_ok).map(r => ALLQ.find(q => q.id === r.questionId)).filter(Boolean);
  log('scene_end', { won: won ? 1 : 0, hp: st.hp, boss_hp: st.bossHp, learn, hints, misses, questions: rows.length }); saveLog(won);
  if (won) saveProgress(['g3']);
  const i = await ui.modal(`<h2>${won ? 'ภารกิจสำเร็จ! ปกป้องเมืองคาปี้ได้แล้ว' : 'ยังไม่สำเร็จ ลองอีกครั้งนะ'}</h2>
    <h3>รายงานพลังการอ่าน: ประเมินและสะท้อนคิด</h3>
    <div class="stat">${Object.values(sk).map(([n, a, b]) => `<div>${n}<b>${a}/${b}</b>ทำได้ตั้งแต่ครั้งแรก</div>`).join('')}<div>ใช้คำใบ้<b>${hints}</b>ครั้ง</div></div>
    <p class="sub">ยิงพลาดรวม ${misses} ครั้ง · พลาดไม่ใช่เรื่องเสียหาย ทุกครั้งที่พลาดคือข้อมูลว่าต้องอ่านตรงไหนเพิ่ม</p>
    ${missed.length ? `<h3>ทบทวนด่านที่ต้องลองหลายครั้ง</h3>${missed.map(q => `<div class="rescard sm" style="--c:${q.mid === 'F' ? PAL.glitch : MS[q.mid].color}"><b>${esc(q.title)}</b><p class="sub">${esc(q.why)}</p></div>`).join('')}` : st.results.length ? '<p><b>ทำได้ตั้งแต่ครั้งแรกทุกด่าน!</b> แยกหลักฐานออกจากคำกล่าวอ้างได้ทุกครั้ง</p>' : ''}
    <h3>รู้ไว้ใช้จริง</h3><ul><li>ข้อมูลที่ดูน่าเชื่อถือ ไม่ได้แปลว่ามีหลักฐานเพียงพอ ดูว่าใครพูด พูดเมื่อไร และหลักฐานรองรับข้อสรุปจริงไหม</li><li>ถ้าถูกหลอกออนไลน์ โทรสายด่วน 1441 ได้ตลอด 24 ชั่วโมง</li></ul>
    <p class="sub">เล่นอีกครั้ง: ลำดับตัวเลือกจะสลับใหม่ทุกครั้ง</p>`,
    [{ t: won ? 'เล่นอีกครั้ง' : 'ลองใหม่', c: 'ghost' }, { t: 'กลับเมนู', c: 'green' }]);
  await ui.wipeIn(); location.href = i === 1 ? 'index.html' : 'g3.html?skip=1';
}
function saveLog() { try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); a.push({ ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results, battle: { boss_hp: st.bossHp, crystals: st.crystals } }); localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-50))); } catch (e) { } }
function saveProgress(keys) { try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); keys.forEach(k => p[k] = true); localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { } }

// ---------- evidence notebook ----------
function openBook() {
  if (st.lock) return;
  const done = MISSIONS.filter(m => st.done[m.id]);
  const srcs = [...done.flatMap(m => m.sources), ...(st.done.bot ? FINAL.sources : [])];
  if (!srcs.length) return ui.toast('ยังไม่มีหลักฐาน บินไปป้องกันศูนย์ข้อมูลก่อนนะ', 3000);
  battle.evidence(srcs);
}
$('#bookBtn').onclick = () => openBook();
$('#setBtn').onclick = () => { if (!st.lock) ui.openSettings(); };

// ---------- intro (doc section 4-5, storyboard pages 9-11) ----------
async function intro() {
  st.phase = 'intro'; st.lock = true;
  const bossHome = boss.position.clone();
  boss.position.set(OF.x, 0, OF.z - 1.2); player.position.set(OF.x + 0.4, 0, OF.z + 1.6); player.rotation.y = Math.PI;
  shot([OF.x + 3.2, 3.2, OF.z + 6.4], [OF.x, 1.6, OF.z - 0.8], 1.6); camera.position.set(OF.x + 4, 3.6, OF.z + 7.5); lookCur.set(OF.x, 1.6, OF.z - 0.8);
  await ui.wipeOut();
  await ui.say([{ text: 'สำนักงานใหญ่ Anti-Fraud Org หลังจากเจ้าหน้าที่ส่งรายงานภารกิจ...' }, { who: 'boss', text: 'เดี๋ยวนะ จอทุกเครื่องเป็นอะไรไป!?', mood: 'surprised', emo: '!' }]);
  // the HQ screens glitch into a purple hack signal: Bunnelius LIVE
  const hk = document.createElement('div'); hk.id = 'hack'; hk.innerHTML = '<div class="gl">LIVE · สัญญาณถูกแฮก</div>'; document.body.appendChild(hk); ui.sfx.bad();
  await wait(700);
  await ui.modal(`<div class="live"><span class="rec">● LIVE</span><img src="${nelImg()}" alt="Bunnelius"><p class="title">Bunnelius</p></div>`, [{ t: 'ฟังต่อ...', c: 'ghost' }]);
  await ui.say([
    { who: 'nel', text: 'ฮ่า ๆ ๆ! ฉันคือ Bunnelius ผู้อยู่เบื้องหลังข้อความหลอกลวงที่พวกเธอเจอมา!' },
    { who: 'nel', text: 'ฉันจะส่ง Bunnybot ไปขโมยข้อมูลจาก Data Center ทั้งเมือง ยิ่งได้ข้อมูลมาก มันก็ยิ่งแข็งแกร่ง แล้วจะถล่มสำนักงานใหญ่ของพวกเธอ!' },
  ]);
  hk.remove();
  // Bunnybot crashes into the city centre and hacks the data centres
  await ui.wipeIn();
  boss.position.copy(bossHome); player.visible = false;
  bot.visible = true; bot.position.y = 30; camera.position.set(9, 4, 12); lookCur.set(0, 4, -2.6); shot([9, 4, 12], [0, 4, -2.6], 3);
  await ui.wipeOut();
  await new Promise(r => { const t0 = performance.now(); const fall = () => { const k = Math.min(1, (performance.now() - t0) / 900); bot.position.y = 30 * (1 - k * k); if (k < 1) requestAnimationFrame(fall); else r(); }; fall(); });
  botFx.shake = 0.8; ui.sfx.bad(); burst(G, { x: 0, z: -2.6 }, 4); log('bot_landed');
  await ui.say([{ text: 'หุ่นยนต์ Bunnybot ตกลงมากลางเมือง แล้วปล่อยคลื่นแฮกไปยังธนาคาร โรงพยาบาล และศูนย์ข้อมูลกลาง' }]);
  for (const id of ORDER) { const [x, z] = DCP[id]; shot([x * 0.55 + 4, 6, z * 0.55 + 6], [x, 2, z], 2.6); await wait(700); setDome(id, 'hack'); ui.sfx.bad(); burst(G, { x, z }, 2); await wait(600); }
  shot([6, 3.5, 9], [0, 5, -2.6], 2.4); await wait(600);
  await ui.say([{ who: 'bot', text: 'TARGET LOCKED! เริ่มภารกิจขโมยข้อมูล!' }]);
  // back at HQ: briefing + super GPS
  await ui.wipeIn();
  player.visible = true; boss.position.set(OF.x, 0, OF.z - 1.2); player.position.set(OF.x + 0.4, 0, OF.z + 1.6); camShot = null; st.focus = 'boss';
  camera.position.set(OF.x + 4, 3.6, OF.z + 7.5); lookCur.set(OF.x, 1.6, OF.z - 0.8);
  await ui.wipeOut();
  await ui.say([
    { who: 'me', text: 'ถ้าอย่างนั้นเราต้องหยุดมันก่อนที่ทุกคนจะถูกหลอก!', mood: 'surprised', emo: '!' },
    { who: 'boss', text: 'ดูนี่! Bunnybot กำลังโจมตีศูนย์ข้อมูล 3 แห่ง มันใช้ข้อความที่ดูน่าเชื่อถือแต่บิดเบือนหลักฐานเป็นพลังงาน', mood: 'worried' },
    { who: 'boss', text: 'หน้าที่ของพวกเธอไม่ใช่แค่หาข้อมูล แต่ต้องอ่านให้เข้าใจ ตรวจสอบว่าใครเป็นคนพูด และดูว่าหลักฐานรองรับข้อสรุปจริงไหม', mood: 'think' },
    { who: 'boss', text: 'ไปที่ศูนย์ข้อมูลทีละแห่ง ตอบคำถามประเมินเพื่อสอนระบบรักษาความปลอดภัยของมัน ยิ่งตอบแม่น การป้องกันก็ยิ่งแข็งแรง', mood: 'neutral' },
    { who: 'bot', text: 'ถ้าแน่จริงก็ลองจับจุดผิดของฉันให้ได้สิ!' },
  ]);
  st.focus = null;
  await ui.modal(`<h2>ภารกิจ: The Bunnybot Attack</h2><div class="steps"><div><b>📄 อ่าน</b>หลักฐานของแต่ละศูนย์</div><div><b>🎯 ตอบ</b>แล้วเลือกอาวุธ ยิง!</div><div><b>💎 เก็บ</b>คริสตัล 3 ชิ้น ปลดล็อกปืนใหญ่</div></div><p class="sub">HP 100 · ตอบผิด −15 · HP หมด = เริ่ม Game 3 ใหม่</p>`, [{ t: 'ลุยเลย!', c: 'green' }]);
  await ui.wipeIn();
  boss.position.copy(bossHome); player.position.set(-6, 1.2, 7); hover = 1.2; camT.copy(player.position); camera.position.set(-6, 12, 19); lookCur.set(-6, 1, 7);
  await ui.wipeOut();
  log('intro_done'); startExplore();
}
function startExplore() {
  st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
  ui.toast('บินตาม GPS ซูเปอร์ไปที่ศูนย์ข้อมูล เริ่มจาก<b>ธนาคาร</b>', 4500);
}
const setupCity = () => { bot.visible = true; bot.position.y = 0; ORDER.forEach(id => setDome(id, st.done[id] ? 'safe' : 'hack')); player.position.set(-6, 0, 7); };

try { ui.quest.face = chaiImg('happy'); } catch (e) { }
window.__g3 = { st, CL, POI, player, ui, LOG, camera, scene, THREE, MISSIONS, FINAL, mission, finalBattle, win, lost, hud, intro, startExplore, battle };

// developer jumps (?jump=A | B | C | final | win | lost)
async function devJump(j) {
  setupCity(); await ui.wipeOut(); startExplore();
  const pre = { B: ['A'], C: ['A', 'B'], final: ORDER, win: ORDER, lost: ORDER }[j] || [];
  pre.forEach(id => { st.done[id] = true; st.crystals++; setDome(id, 'safe'); }); hud();
  if (ORDER.includes(j)) { const p = CL[j].obj.position; player.position.set(p.x, 0, p.z); return mission(j); }
  if (j === 'final') { player.position.set(0, 0, 2.6); return finalBattle(); }
  if (j === 'win') { st.bossHp = 0; st.lock = true; ctl.show(false); return win(); }
  if (j === 'lost') return lost();
}
devPanel();
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
$('#loading').addEventListener('click', async () => {
  $('#loading').remove();
  if (JUMP) devJump(JUMP);
  else if (Q.has('skip')) { setupCity(); await ui.wipeOut(); startExplore(); }
  else intro();
}, { once: true });
