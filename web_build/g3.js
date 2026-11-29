// Game 2 (Understand): ทีมฮีโร่ปราบข่าวลวง. Storyboard frame: Mr. Monkey gives the agent a super suit, the fake
// 5,000 baht message reaches the phone, the super GPS shows 3 city residents who need help (each holds one part of
// the message and needs one suit power), then the report to the boss (boss stage B1/B2) and the hack cliffhanger.
// The adaptive L1-L3 engine, stars, evidence step and two-tier items follow the game doc. Content lives in g2data.js.
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, skyAndClouds, colliders, animated, gradTex, shophouses, streetWires, lanterns } from './world.js';
import { makeBunnybot } from './bunnybot.js';
import { makeBunnelius, animateBunnelius } from './bunnelius.js';
import { guideButton } from './guidebook.js';
import { thaiCity, CITY_MODELS } from './city.js';
import { makeCritter, animateCritter } from './critters.js';
import { makeBaboon, animateMonkey } from './monkey.js';
import { createUI, createControls, esc, gloom, tapTalk, walkText, talkText, clearOfHud } from './ui.js';
import { portrait } from './portrait.js';
import { tutor } from './tutor.js';
import { CASES, DEDUCE, RULES, SHOWDOWN } from './g3cases.js';
import { createDesk } from './detective.js';
import { icon } from './icons.js';
import { DEV, JUMP, devPanel, devTag } from './dev.js';
import { bond } from './confidant.js';
import { t as tr } from './i18n.js';
import { showBoard, photo } from './caseboard.js';
import { makeCityBus } from './busmodel.js';
import { buildOffice } from './officefloor.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const ORDER = CASES.map(c => c.id);
const CASE = Object.fromEntries(CASES.map(c => [c.id, c]));
const st = { lock: true, focus: null, phase: 'loading', name: 'คาปี้', done: {}, stars: {}, cards: [], results: [], heroes: [], lastStars: null, boss: {}, suit: false, pieces: [], fps: [] };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st); ui.sfx.preloadMusic(['livestream', 'clone', 'opening', 'scheme_bunny', 'rain', 'inside_the_booth', 'shrinking', 'celebration']); ui.sfx.music('loading');   /* 28 Nov: loading-screen music */
const LOG = { scene: 'g3', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
trackLive(() => ({ ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }));
const log = (ev, data = {}) => LOG.events.push({ ev, t: Math.round(performance.now() - LOG.t0) / 1000, ...data });
const wait = ms => new Promise(r => setTimeout(r, ms));
// time-based animation (smooth on slow phones too): fn(k) with k from 0 to 1 over ms
const tween = (ms, fn) => new Promise(r => { const t0 = performance.now(); const go = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else r(); }; go(); });

// ---------- renderer ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BG = new THREE.Color('#4A4468'); scene.background = BG; scene.fog = new THREE.Fog(BG, 36, 70);
const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 160); camera.layers.enable(1);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight('#C8C0F0', '#4A3F5E', 1.55));
const sun = new THREE.DirectionalLight('#FFD3A0', 1.15);           // evening: low warm light, purple sky
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const sky = skyAndClouds(scene, '#2E2A50', '#6B5E8E');

// ---------- load ----------
const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FD = n => `assets/food/${n}.glb`;
const LIST = [
  ...['fountain-round-detail', 'lantern', 'banner-red', 'banner-green', 'tree', 'tree-high-round', 'hedge', 'stall-bench'].map(F),
  ...['tree-large', 'planter', 'fence-1x3'].map(S),
  'assets/car/van.glb', 'assets/car/wheel-truck.glb', ...CITY_MODELS,
  ...['orange', 'lemon', 'ice-cream-cup', 'cup-coffee', 'banana', 'mug'].map(FD), 'assets/forest/plant.glb',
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
  ['building-type-a', 20, -5, -Math.PI / 2], ['building-type-c', 20.5, 9.5, -Math.PI / 2], ['building-type-k', 20.5, 19, -Math.PI / 2], ['building-type-g', 16, 20.5, Math.PI],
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

// ---------- Mr. Monkey's office (Game 2 opening, storyboard: congratulated in the boss's office) ----------
// Built away from the city (fog hides the city behind it). Same look as the Scene 1 boss office: cream, teal, yuzu.
const OF = { x: 90, z: 0 };
// the same office floor as Game 1, busier now (paper stacks, coffee cups). Kapi's photo is taped over the leopard.
const OFFICE = buildOffice(scene, { ox: OF.x, oz: OF.z, mess: 2, useColliders: false, peel: 0.35, bunny: portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeBunnelius({ cape: false, headset: false, innocent: true }), key: 'bunny_cute' }), kapi: portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'eotm_me' }), kapiName: st.name, fish: portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeCritter('fish'), key: 'eotm_fish' }) });
const OB = OFFICE.BOSS, W = (x, z) => [OF.x + x, OF.z + z];   // office-local to world
scene.userData.board = new THREE.Vector3(OF.x - 3.3, 1.55, OF.z - 3.0);
// camera on the standing case board (it faces south-west, toward the boss's desk)
const boardShot = (speed = 2.2) => { const B = scene.userData.board; boss.position.set(B.x + 0.1, 0, B.z - 1.3); boss.rotation.y = -1.2; player.position.set(B.x - 1.7, 0, B.z + 1.35); player.rotation.y = Math.atan2(B.x - player.position.x, B.z - player.position.z); shot([B.x - 2.7, 1.9, B.z + 1.0], [B.x - 0.2, 1.45, B.z - 0.3], speed); };

// ---------- characters ----------
const fruit = (n, s, tint) => { const o = place(scene, FD(n), { s, tint }); scene.remove(o); return o; };
const LOOK = {
  yuzu: { polo: PAL.sakura, trim: '#C96E8C', collar: PAL.cream, scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, scale: 0.95, fur: '#B97B4F' },
  moji: { polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' },
  manao: { polo: PAL.meadow, trim: '#5E8E37', collar: PAL.cream, scarf: PAL.maple, scarfDark: '#A9452A', scarfLight: '#EE8A66', hideBag: true, hideCrest: true },
  barami: { polo: PAL.river, trim: '#1E4D66', collar: '#FFFFFF', scarf: PAL.yuzu, scarfDark: '#C9831A', scarfLight: '#FFCB6B', hideBag: true, hideCrest: true, scale: 1.05 },
  bingsu: { polo: PAL.teal, trim: '#4E9E94', collar: PAL.cream, scarf: PAL.sakura, scarfDark: '#D9839E', scarfLight: '#FBC8D7', bag: PAL.maple, bagLight: '#EE8A66', bagDark: '#A9452A', hideCrest: true, scale: 0.78 },
};
const DRESS = {
  yuzu: c => { hat(c, fruit('orange', 2.0)); const cane = cyl(0.03, 0.03, 0.7, 0.32, 0.35, 0.12, '#7A4A26', c.userData.body); cane.rotation.z = 0.12; },
  moji: c => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), T('#FFF8EC')); m.scale.y = 0.7; hat(c, m, 0.08); },
  manao: c => hat(c, fruit('lemon', 1.8, '#C8F08A')),
  bingsu: c => hat(c, fruit('ice-cream-cup', 1.2)),
  barami: c => { const tie = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), T('#2F6F8F')); tie.rotation.x = Math.PI; tie.scale.z = 0.4; tie.position.set(0, c.userData.height * 0.5, 0.33); c.userData.body.add(tie); },
};
const MENTOR = { moji: { name: 'ปู่โมจิ', color: '#3F7A4F', pitch: 0.7 }, manao: { name: 'แม่มะนาว', color: '#6E9E3A', pitch: 1.05 }, bingsu: { name: 'น้องบิงซู', color: '#3E9C92', pitch: 1.5 } };
// the detective look: tan trench coat and a brown fedora
const SUIT = { polo: '#B08A5E', trim: '#6B4A2E', collar: '#E8D9BE', scarf: '#8A5A36', scarfDark: '#6B4A2E', scarfLight: '#B07A50', hideBag: true, kapi: true };
const fedora = c => { const g = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 20), T('#5A3F2C')); g.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.2, 16), T('#5A3F2C')); crown.position.y = 0.11; g.add(crown); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 16), T('#2A1E16')); band.position.y = 0.04; g.add(band); hat(c, g, -0.02); };
const plain = makeCapy({ kapi: true }); const suit = makeCapy(SUIT); fedora(suit);
const cape = new THREE.Group();
const player = new THREE.Group(); player.add(plain, suit); suit.visible = false; scene.add(player); player.userData.vy = 0;
thaiCity(scene, { keep: [[14.4, 18.8, -5.6, -1.2], [0, 4.4, 14.2, 18.6], [-18.8, -14.4, 1.2, 5.6], [-10.5, -1.5, 11.6, 14.3]], player, extras: true, traffic: false });
// ---------- bus stop on the south road (the route 70 bus from the village is parked there) ----------
{
  const SX = -6.3, SZ = 9.75;
  const g = new THREE.Group(); g.position.set(SX, 0, SZ); scene.add(g);
  box(2.8, 0.1, 1.2, 0, 2.3, 0, PAL.river, g); box(2.8, 0.06, 1.25, 0, 2.36, 0, '#FFE08A', g, false);
  box(2.7, 1.5, 0.06, 0, 1.25, -0.55, '#BFE6E0', g); [-1.3, 1.3].forEach(x => cyl(0.05, 0.05, 2.3, x, 1.15, -0.5, '#3B2A20', g));
  box(2.0, 0.08, 0.42, 0, 0.48, -0.3, PAL.caramel, g); [-0.85, 0.85].forEach(x => box(0.08, 0.45, 0.36, x, 0.24, -0.3, '#3B2A20', g));
  const sg = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#2F6F8F'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFDF6'; c.textAlign = 'center'; c.font = '700 64px Mali'; c.fillText('ป้ายรถเมล์', w / 2, 100); c.font = '600 46px Mali'; c.fillText('สาย 70 · บึงคาปี้', w / 2, 190); });
  cyl(0.05, 0.05, 2.6, 1.7, 1.3, 0.2, '#3B2A20', g);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: sg, side: THREE.DoubleSide })); sm.position.set(1.7, 2.45, 0.24); g.add(sm);
  colliders.push({ box: [SX - 1.45, SX + 1.45, SZ - 0.65, SZ - 0.45] });
  const { bus } = makeCityBus(scene, 'assets/car/wheel-truck.glb'); bus.scale.setScalar(0.85); bus.position.set(-5.6, 0, 13.25); scene.add(bus);
  colliders.push({ box: [-9.6, -1.6, 12.2, 14.3] });
}
// ---------- phone repair kiosk: on its own, in front of the shophouses across the road from the plaza (front faces the plaza) ----------
const KX = 3.75, KZ = 13.7;   // clear of the shophouse row that starts at x 5.2
const SHADY = { at: [KX, KZ - 0.9] };
{
  const g = new THREE.Group(); g.position.set(KX, 0, KZ); g.rotation.y = Math.PI; scene.add(g);
  box(1.9, 0.9, 0.7, 0, 0.45, 0.35, '#3A3F4A', g); box(2.0, 0.08, 0.8, 0, 0.92, 0.35, PAL.caramel, g);
  box(1.9, 2.4, 0.1, 0, 1.2, -0.6, '#2B2F38', g);
  const aw = canvasTex(512, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFDF6' : '#4E5868'; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.0), new THREE.MeshToonMaterial({ map: aw, gradientMap: gradTex })); awn.position.set(0, 2.45, 0.1); awn.rotation.x = 0.18; g.add(awn);
  const sg = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1B1E2E'; c.fillRect(0, 0, w, h); c.fillStyle = '#2CE6D2'; c.textAlign = 'center'; c.font = '700 70px Mali'; c.fillText('ซ่อมมือถือ', w / 2, 100); c.font = '600 34px Mali'; c.fillStyle = '#FFFDF6'; c.fillText('ปลดล็อก · แก้เครื่อง', w / 2, 146); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: sg })); sm.position.set(0, 1.95, -0.54); g.add(sm);
  [[-0.6, 0.98, 0.25, '#2F3A40'], [-0.2, 0.98, 0.4, '#5A6470'], [0.55, 0.98, 0.3, '#2F3A40']].forEach(([x, y, z, c]) => box(0.18, 0.03, 0.32, x, y, z, c, g));
  colliders.push({ box: [KX - 1.0, KX + 1.0, KZ - 0.75, KZ + 0.65] });
  { const bb = new THREE.Group(); bb.position.set(KX, 0, KZ + 0.75); scene.add(bb);
    [-1.1, 1.1].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), T('#4E5868')); p.position.set(x, 1.6, 0); bb.add(p); });
    const tx = canvasTex(768, 320, (c, w, h) => { c.fillStyle = '#FFF1F5'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2A7BE'; c.fillRect(0, h - 40, w, 40);
      c.fillStyle = '#D9603B'; c.font = '900 96px Mali'; c.textAlign = 'left'; c.fillText('BUNNY FIX', 250, 150); c.fillStyle = '#2A1E16'; c.font = '700 40px Mali'; c.fillText('ซ่อมมือถือ เร็ว ปลอดภัย', 252, 215);
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(130, 190, 80, 0, 7); c.fill(); c.fillStyle = '#F7F2EA'; [[95, 60], [165, 60]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y + 30, 24, 70, 0, 0, 7); c.fill(); });
      c.fillStyle = '#F2A7BE'; [[95, 90], [165, 90]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 12, 44, 0, 0, 7); c.fill(); });
      c.fillStyle = '#2A1E16'; [[105, 185], [155, 185]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); }); c.fillStyle = '#F2A7BE'; c.beginPath(); c.arc(130, 210, 9, 0, 7); c.fill(); });
    const pn = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.08), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); pn.position.set(0, 3.25, 0); pn.rotation.y = Math.PI; bb.add(pn); }
  // the man himself: dark hoodie, cap, always on his phone
  const o = makeCapy({ polo: '#3A3F4A', trim: '#22262E', collar: '#4A505C', scarf: '#2B2F38', scarfDark: '#1B1E26', scarfLight: '#4A505C', hideBag: true, hideCrest: true, fur: '#8A6A4E' });
  const cap = new THREE.Group(); const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), T('#1B1E26')); cap.add(top);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.2), T('#1B1E26')); brim.position.set(0, 0.01, 0.17); cap.add(brim); hat(o, cap, -0.03); SHADY.cap = cap;
  const ph = box(0.12, 0.2, 0.03, 0, o.userData.height * 0.5, 0.36, '#14161F', o.userData.body || o, false); ph.rotation.x = -0.6;
  o.position.set(KX - 0.3, 0, KZ + 0.3); o.rotation.y = Math.PI; scene.add(o); SHADY.obj = o; SHADY.ry0 = o.rotation.y;   // behind the counter, facing the street
  const kp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.28), new THREE.MeshBasicMaterial({ color: '#14161F' })); kp.position.set(KX - 0.5, 0.99, KZ - 0.35); kp.rotation.y = 0.4; scene.add(kp); scene.userData.kioskPhone = kp;
  { const ck = new THREE.Group(); ck.position.set(0.1, 0, 0.16); kp.add(ck);   // easter egg: a little carrot keychain
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12), T('#C9C9C9')); ring.rotation.x = Math.PI / 2; ck.add(ring);
    const car = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 8), T('#F28C28')); car.rotation.z = Math.PI / 2; car.position.set(0.07, 0, 0.02); ck.add(car);
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 5), T('#6FB043')); lf.rotation.z = -Math.PI / 2; lf.position.set(0.005, 0, 0.02); ck.add(lf); }
  
}
let body = plain;
player.position.set(-1.6, 0, -6.4); player.rotation.y = Math.PI;
// Mr. Monkey in front of HQ
const boss = makeBaboon(); boss.position.set(1.6, 0, -9.6); scene.add(boss); colliders.push({ x: 1.6, z: -9.6, r: 0.6 });
// case spots: a small shop front with a witness standing outside
const CL = {};
function booth(C) {
  const g = new THREE.Group(); const [x, z] = C.at; const back = [Math.sin(C.ry), Math.cos(C.ry)];
  g.position.set(x - back[0] * 1.6, 0, z - back[1] * 1.6); g.rotation.y = C.ry; scene.add(g);
  const col = { pharm: '#2E9D63', noodle: '#D9603B', bank: '#2F6F8F' }[C.id];
  box(2.6, 2.6, 0.2, 0, 1.3, -0.4, '#EFE6D6', g); box(2.0, 0.9, 0.7, 0, 0.45, 0.2, PAL.caramel, g); box(2.1, 0.07, 0.8, 0, 0.93, 0.2, '#FFF9EE', g);
  const aw = canvasTex(512, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFDF6' : col; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.1), new THREE.MeshToonMaterial({ map: aw, gradientMap: gradTex })); awn.position.set(0, 2.55, 0.2); awn.rotation.x = 0.16; g.add(awn);
  const sg = canvasTex(512, 140, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF9EE'; c.textAlign = 'center'; c.font = '700 74px Mali'; c.fillText(C.icon + ' ' + C.place, w / 2, 96); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), new THREE.MeshBasicMaterial({ map: sg })); sm.position.set(0, 2.05, -0.28); g.add(sm);
  const lamp = new THREE.PointLight('#FFD38A', 6, 6); lamp.position.set(0, 2.3, 0.8); g.add(lamp);
  colliders.push({ x: g.position.x, z: g.position.z, r: 1.3 });
}
for (const C of CASES) {
  booth(C);
  const o = makeCritter(C.witness.kind); o.position.set(C.at[0], 0, C.at[1]); o.rotation.y = C.ry; scene.add(o);
  colliders.push({ x: C.at[0], z: C.at[1], r: 0.45 }); CL[C.id] = { obj: o, at: C.at, ry: C.ry, ry0: C.ry };
}
// city folk wandering (ambient)
const FOLK = [['fish', 6, 10, 'ข่าวแจกเงินอะไรนะ ใครก็ส่งต่อกันในกลุ่ม'], ['duck', 9, 4, 'วันนี้อากาศดีจัง ก๊าบ!'], ['owl', -9, -4, 'ฮู้ ๆ เห็นคนใส่ชุดซูเปอร์บินผ่านไปเมื่อกี้']].map(([k, x, z, line]) => { const o = makeCritter(k); o.position.set(x, 0, z); scene.add(o); return { obj: o, home: [x, z], ang: rng() * 6, line }; });

// ---------- cast ----------
// Stamping (user request 27 Nov): tap the stamp and Kapi's 3D paw reaches in from the bottom-right, grabs the real
// stamp off the desk and follows the mouse or finger over the desk. The arm stretches like rubber when it goes far.
// Then tap a person's CARD on the desk: the paw slams the stamp down and leaves a red "ตัวปลอม" ink mark on that card.
function stampReach() {
  const S = booth3.stamp, home = S.position.clone(), homeR = S.rotation.clone(), homeP = S.parent;
  const TM = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const fur = TM('#C68A5B'), pad = TM('#E9B79A'), sleeve = TM('#2B3F66'), cuff = TM('#F2D36B');
  const rig = new THREE.Group(); scene.add(rig);
  const unit = r => new THREE.CylinderGeometry(r, r * 1.15, 1, 12, 1, true).translate(0, 0.5, 0);
  const arm = new THREE.Mesh(unit(0.055), fur), slv = new THREE.Mesh(unit(0.08), sleeve); arm.castShadow = true; rig.add(arm, slv);
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), cuff); rig.add(elbowBall);   // the jacket cuff
  // the paw: a round palm with four chubby fingers and a thumb wrapped around the stamp's handle
  const hand = new THREE.Group(); rig.add(hand);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), fur); palm.scale.set(1.15, 0.85, 1); palm.position.y = 0.02; palm.castShadow = true; hand.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), fur); const a = -0.75 + i * 0.5; f.position.set(Math.sin(a) * 0.05, -0.045, Math.cos(a) * 0.055); f.scale.set(1, 1.5, 1); hand.add(f);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), pad); tip.position.set(Math.sin(a) * 0.065, -0.07, Math.cos(a) * 0.07); hand.add(tip); }
  const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), fur); thumb.position.set(0, -0.04, -0.07); thumb.scale.set(1, 1.4, 1); hand.add(thumb);
  const deskY = booth3.cardA.getWorldPosition(new THREE.Vector3()).y + 0.006;
  const HOVER = 0.14, GRIP = -0.31;   // stamp hangs under the palm: its rubber is 0.31 below the paw
  const shoulder = () => camera.localToWorld(new THREE.Vector3(0.62, -0.8, -0.75));
  const sw = S.getWorldPosition(new THREE.Vector3());
  const pos = shoulder().lerp(sw, 0.25), tgt = new THREE.Vector3(sw.x, deskY - GRIP + HOVER, sw.z);
  let grabbed = false, alive = true, raf = 0, k0 = performance.now(), down = 0;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  const toDesk = (cx, cy) => { ray.setFromCamera(new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), camera);
    plane.constant = -(deskY + HOVER); if (!ray.ray.intersectPlane(plane, hit) || hit.distanceTo(ray.ray.origin) > 4) ray.ray.at(2.2, hit);
    booth3.g.worldToLocal(hit); hit.x = Math.max(-0.95, Math.min(1.3, hit.x)); hit.z = Math.max(-0.3, Math.min(0.75, hit.z)); booth3.g.localToWorld(hit);   // stays over the desk
    tgt.x = hit.x; tgt.z = hit.z; };
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const draw = () => {
    hand.position.copy(pos); hand.position.y -= down;
    hand.rotation.set(0, -0.35, 0);
    const sh = shoulder(), wrist = hand.position.clone().add(new THREE.Vector3(0.04, 0.06, 0.05));
    dir.subVectors(wrist, sh); const len = dir.length(); dir.normalize();
    const th = Math.max(0.45, Math.min(1, 0.9 / len));   // thinner when stretched
    arm.position.copy(sh); arm.quaternion.setFromUnitVectors(up, dir); arm.scale.set(th, len, th);
    slv.position.copy(sh); slv.quaternion.copy(arm.quaternion); slv.scale.set(1, Math.min(len * 0.55, 0.5), 1);
    elbowBall.position.copy(sh).addScaledVector(dir, Math.min(len * 0.55, 0.5)); elbowBall.scale.set(1.25, 0.6, 1.25); elbowBall.quaternion.copy(arm.quaternion);
  };
  const loop = now => { if (!alive) return;
    const k = Math.min(1, (now - k0) / 280);
    if (!grabbed) { const e = 1 - (1 - k) ** 3; pos.lerpVectors(shoulder(), new THREE.Vector3(sw.x, sw.y - GRIP, sw.z), e);
      if (k >= 1) { grabbed = true; hand.add(S); S.position.set(0, GRIP + 0.005, 0); S.rotation.set(0, 0.35, 0); } }
    else pos.lerp(tgt, 0.3);
    draw(); raf = requestAnimationFrame(loop); };
  const mv = e => toDesk(e.clientX, e.clientY);
  addEventListener('pointermove', mv, true); addEventListener('pointerdown', mv, true);
  booth3.reaching = true; raf = requestAnimationFrame(loop);
  const tw = (ms, f) => new Promise(r => { const t0 = performance.now(); const st = n => { const k = Math.min(1, (n - t0) / ms); f(k); if (k < 1) requestAnimationFrame(st); else r(); }; requestAnimationFrame(st); });
  return {
    // bring the stamp down on a card and leave the ink there
    async slam(card) {
      const c = card.getWorldPosition(new THREE.Vector3());
      tgt.set(c.x, deskY - GRIP + HOVER, c.z); await tw(160, () => pos.lerp(tgt, 0.45)); pos.copy(tgt);
      await tw(110, k => down = HOVER * k * k);
      booth3.ink(card); ui.sfx.pop();
      await tw(90, () => {}); await tw(200, k => down = HOVER * (1 - k));
    },
    // changed your mind: carry the stamp back and set it down on the ink pad
    async putBack() {
      tgt.set(sw.x, deskY - GRIP + HOVER, sw.z); await tw(220, () => pos.lerp(tgt, 0.4)); pos.copy(tgt);
      const drop = pos.y - (sw.y - GRIP + 0.005); await tw(140, k => down = drop * k); ui.sfx.click();
    },
    remove() { alive = false; cancelAnimationFrame(raf); removeEventListener('pointermove', mv, true); removeEventListener('pointerdown', mv, true);
      homeP.add(S); S.position.copy(home); S.rotation.copy(homeR); scene.remove(rig); booth3.reaching = false; },
  };
}
let cpTutDone = false;
// Tips (27 Nov): Mr. Monkey's hints after a mistake get a 💡 Tips label and the key words lit up
const TIP_KW = ['ใครเป็นคนออก', 'ใครออก', 'ใครลงชื่อ', 'ใครเขียน', 'ใครทำ', 'ออกทางไหน', 'เทียบกับแฟ้ม', 'แฟ้มของเรา', 'แฟ้มเรา', 'แฟ้ม', 'หลักฐาน', 'ลายเซ็น', 'เบอร์ผู้ส่ง', 'เมื่อไหร่', 'อยากให้ทำอะไร', 'ทำเพื่ออะไร', 'เพื่ออะไร', 'ขัดกัน', 'ขัด', 'ไม่ใช่เหตุผล', 'ไม่ได้แปลว่าจริง', 'ไม่ได้บอกว่าจริงหรือปลอม', 'เงินจะไปที่ไหน', 'กรอบสีส้ม', 'กะพริบ', 'แหล่งที่เชื่อได้', 'ตรงกับแฟ้ม'];
const TIP_RE = new RegExp('(“[^”]+”|"[^"]+"|' + TIP_KW.sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
// English: translate the whole hint first (cutting it into marked pieces would break the translation), then mark quoted words
const tipHTML = t => { const e = tr(t); return e !== t ? esc(e).replace(/(“[^”]+”|"[^"]+")/g, '<mark class="tipk">$1</mark>') : esc(t).replace(TIP_RE, '<mark class="tipk">$1</mark>'); };
{ const c = document.createElement('style'); c.textContent = `.tipb{display:inline-block;font:800 11px Mali,sans-serif;background:#FFD54A;color:#5A3A00;border-radius:10px;padding:1px 8px;margin-right:6px;box-shadow:0 2px 0 rgba(90,58,0,.25);vertical-align:1px}
  mark.tipk{background:linear-gradient(transparent 45%,#FFE27A 45%);color:inherit;font-weight:800;padding:0 1px;border-radius:2px}
  .rulecard mark.tipk{background:none;color:#FFD86B;text-decoration:underline 3px rgba(255,216,107,.55);text-underline-offset:5px}   /* 28 Nov: on the dark tips card a yellow block hid the white text */
  .bw-sub.tip .ic-bub{box-shadow:0 0 0 3px #FFD54A,0 6px 0 rgba(59,42,32,.2)}
  .rulecard .tipb{font-size:13px;padding:2px 10px}`; document.head.appendChild(c); }
const meImg = mood => portrait(st.suit ? SUIT : { kapi: true }, { side: 'L', mood, key: st.suit ? 'me_det' : 'me', extra: st.suit ? fedora : undefined });
ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 });
const bossImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBaboon, key: 'baboon' });
ui.setCast('boss', { name: 'Mr. Monkey', color: '#4E8FA8', img: bossImg, side: 'R', pitch: 0.62 });
for (const [id, m] of Object.entries(MENTOR)) { const img = mood => portrait(LOOK[id], { side: 'R', mood, key: 'v_' + id, extra: DRESS[id] }); ui.setCast(id, { name: m.name + ' (วิทยุ)', color: m.color, img, side: 'R', pitch: m.pitch, size: id === 'bingsu' ? 0.62 : 0.7 }); m.img = img; }
for (const C of CASES) { const img = () => portrait({ kapi: true }, { side: 'R', mood: 'neutral', build: () => makeCritter(C.witness.kind), key: 'w_' + C.id }); CL[C.id].img = img; ui.setCast('w_' + C.id, { name: C.witness.name, color: C.witness.color, img, side: 'R', pitch: { owl: 0.8, duck: 1.3, cat: 1.4 }[C.witness.kind] }); }
const SHADY_LOOK = { polo: '#3A3F4A', trim: '#22262E', collar: '#4A505C', scarf: '#2B2F38', scarfDark: '#1B1E26', scarfLight: '#4A505C', hideBag: true, hideCrest: true, fur: '#8A6A4E' };
const shadyCap = c => { const cap = new THREE.Group(); const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), T('#1B1E26')); cap.add(top); const brim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.2), T('#1B1E26')); brim.position.set(0, 0.01, 0.17); cap.add(brim); hat(c, cap, -0.03); };
ui.setCast('shady', { name: '???', color: '#4A505C', img: mood => portrait(SHADY_LOOK, { side: 'R', mood, key: 'shady', extra: shadyCap }), side: 'R', pitch: 0.85 });
const botImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBunnybot, key: 'bunnybot' });
ui.setCast('bot', { name: '???', color: PAL.glitch, img: botImg, side: 'R', pitch: 1.8 });   // named only when Sompong calls it out
setTimeout(() => { meImg('neutral'); bossImg('worried'); ORDER.forEach(id => CL[id].img()); }, 80);
// ---------- POIs + labels ----------
const POI = {};
for (const C of CASES) POI[C.id] = { at: CL[C.id].obj.position, label: C.witness.name, act: () => caseScene(C.id), top: () => new THREE.Vector3(CL[C.id].obj.position.x, CL[C.id].obj.userData.height + 0.7, CL[C.id].obj.position.z), btn: 'สืบ', r: 2.2, id: C.id };
POI.boss = { at: boss.position, label: 'Mr. Monkey', act: () => talkBoss(), top: () => new THREE.Vector3(boss.position.x, 3.9, boss.position.z), btn: 'คุย', r: 2.4 };
POI.shady = { at: SHADY.obj.position, label: 'ร้านซ่อมมือถือ', act: () => reveal(), top: () => new THREE.Vector3(SHADY.obj.position.x, 2.4, SHADY.obj.position.z), btn: 'จับตัว', r: 2.6, id: 'shady' };
for (const p of Object.values(POI)) { const el = document.createElement('div'); el.className = 'nt'; el.innerHTML = `<div class="mk hidden">!</div><div class="name">${p.label}</div>`; $('#labels').appendChild(el); p.el = el; p.mk = el.querySelector('.mk'); }
const open = id => st.phase === 'explore' && (id === 'shady' ? st.chase : !st.chase && !st.done[id]);
function updateMarkers() { for (const id of [...ORDER, 'shady']) { const mk = POI[id].mk; if (!open(id)) { mk.className = 'mk hidden'; continue; } mk.textContent = id === 'shady' ? '🚨' : '🔍'; mk.className = 'mk'; } POI.boss.mk.className = ORDER.every(id => st.done[id]) && !st.chase && st.phase === 'explore' ? 'mk' : 'mk hidden'; POI.boss.mk.textContent = '📌'; }

// ---------- input + movement (the suit flies) ----------
let near = null, target = null, pWalk = null;
const walkTo = (x, z, speed = 3) => new Promise(r => { pWalk = { x, z, speed, r }; });
const jump = () => { if (!st.lock) { player.userData.vy = 6; ui.sfx.whoosh(); } };
const ctl = createControls(() => near && !st.lock && near.act(), jump); ctl.show(false);
const keysDown = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keysDown[k] = true; if (k === 'e' && !st.lock && near) { e.preventDefault(); near.act(); } if (k === ' ') { e.preventDefault(); jump(); } });
addEventListener('keyup', e => keysDown[e.key.toLowerCase()] = false);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
/* 29 Nov: no more tap-to-walk (joystick on phones, keys on laptops). Tapping the person you stand next to still talks. */
canvas.addEventListener('pointerdown', e => { if (st.lock || document.body.classList.contains('cp-on')) return; tapTalk(e, camera, near); });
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
  const fly = false;   // detectives walk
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
const diveLock = { on: false };   // cutscenes that drive the camera directly
function updateCam(dt) {
  if (diveLock.on) return;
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
    if (k !== 'boss' && !open(k)) continue;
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
  if (st.chase) return POI.shady;
  if (ORDER.every(id => st.done[id])) return POI.boss;
  let best = null, bd = 1e9; ORDER.forEach(id => { if (!open(id)) return; const d = player.position.distanceTo(CL[id].obj.position); if (d < bd) { bd = d; best = POI[id]; } }); return best;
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

// ---------- power effect (rings around the agent) ----------
const fx = [];
function burst(color, at, n = 4) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 6, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })); m.rotation.x = Math.PI / 2; m.position.set(at.x, 0.6 + i * 0.5, at.z); scene.add(m); fx.push({ m, k: -i * 0.18 }); } }

const bot = makeBunnybot(); bot.visible = false; scene.add(bot);
const botFx = { drop: 0, dead: 0 };
function botTick(dt, t) {
  if (!bot.visible) return;
  if (botFx.drop < 1) { botFx.drop = Math.min(1, botFx.drop + dt * 1.4); bot.position.y = (1 - botFx.drop) ** 2 * 18; }
  if (botFx.dead) { botFx.dead = Math.min(1, botFx.dead + dt * 0.5); bot.userData.body.rotation.x = -botFx.dead * 0.35; bot.userData.body.position.y = -botFx.dead * 0.6; }
  else bot.userData.head.rotation.y = Math.sin(t * 1.3) * 0.25;
}
// ---------- loop ----------
const clock = new THREE.Clock(); const cheer = { on: false };
(function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  let moving = move(dt, t);
  if (pWalk) { const p = player.position, dx = pWalk.x - p.x, dz = pWalk.z - p.z, d = Math.hypot(dx, dz); if (d < 0.08) { const r = pWalk.r; pWalk = null; r(); } else { const s2 = Math.min(d, pWalk.speed * dt); p.x += dx / d * s2; p.z += dz / d * s2; player.rotation.y = Math.atan2(dx, dz); moving = true; } }
  animateCapy(body, dt, moving, t); ui.sfx.walking(dt, moving);   /* 28 Nov footsteps */
    animateMonkey(boss, dt, t, st.flex ? 1 : 0.2);
  { const d = Math.atan2(player.position.x - boss.position.x, player.position.z - boss.position.z); let dd = d - boss.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); boss.rotation.y += dd * Math.min(1, dt * 3); }
  for (const id of ORDER) {
    const c = CL[id], o = c.obj; animateCritter(o, dt, t);
    const d = Math.hypot(player.position.x - o.position.x, player.position.z - o.position.z);
    const want = d < 4 || st.focus === id ? Math.atan2(player.position.x - o.position.x, player.position.z - o.position.z) : c.ry0; let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 4);
    o.position.y = cheer.on ? Math.abs(Math.sin(t * 6 + c.at[0])) * 0.3 : 0;
  }
  botTick(dt, t);
  if (!st.caught) { const o = SHADY.obj, d = Math.hypot(player.position.x - o.position.x, player.position.z - o.position.z); const want = d < 3.2 ? Math.atan2(o.position.x - player.position.x, o.position.z - player.position.z) : SHADY.ry0; let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 3); animateCapy(o, dt, false, t); }
  FOLK.forEach(f => { f.ang += dt * 0.25; const x = f.home[0] + Math.cos(f.ang) * 2.2, z = f.home[1] + Math.sin(f.ang) * 2.2; f.obj.rotation.y = Math.atan2(x - f.obj.position.x, z - f.obj.position.z); f.obj.position.set(x, cheer.on ? Math.abs(Math.sin(t * 6 + f.home[0])) * 0.3 : 0, z); animateCritter(f.obj, dt, t); });
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.k += dt; if (f.k < 0) { f.m.visible = false; continue; } f.m.visible = true; f.m.scale.setScalar(1 + f.k * 5); f.m.material.opacity = Math.max(0, 0.9 - f.k * 0.75); if (f.k > 1.2) { scene.remove(f.m); fx.splice(i, 1); } }
  water.rotation.z += dt * 0.3;
  animated.forEach(f => f(t, dt));
  sky.update(t, camT); updateCam(dt); updateGuide(t); if (window.__camO) { camera.position.set(...window.__camO[0]); camera.lookAt(...window.__camO[1]); } renderer.render(scene, camera); project();
  requestAnimationFrame(loop);
})();

// ---------- HUD ----------
const FPL = Object.fromEntries(CASES.map(c => [c.id, c.fpLabel]));
function hud() {
  $('#score').classList.add('hidden');
  if (st.phase === 'explore') {
    if (st.chase) ui.quest('จับตัวคนร้าย', 'ไปที่<b>ร้านซ่อมมือถือ</b> ข้างป้ายรถเมล์ สาย 70');
    else if (ORDER.every(id => st.done[id])) ui.quest('คดีลับของบันนี่บอท', 'ได้รอยนิ้วมือครบแล้ว! กลับไปหา <b>Mr. Monkey</b> หน้าตึก เพื่อต่อบอร์ดคดี');
    else ui.quest('คดีลับของบันนี่บอท', `ไปที่จุด 🔍 ตรวจหลักฐานให้ครบ<div class="trail">${ORDER.map(id => `<span class="${st.done[id] ? 'on' : ''}">${CASE[id].icon} ${CASE[id].place}${st.done[id] ? ' ✔' : ''}</span>`).join('')}</div>${st.fps.length ? `<span class="bunny">🖐️ ${st.fps.map(id => FPL[id]).join(' · ')}</span>` : ''}`);
  } else ui.quest(null);
  updateMarkers();
}
function faceShot(obj, lean = 0) {
  const p = obj.position, P = player.position, dx = p.x - P.x, dz = p.z - P.z, L = Math.hypot(dx, dz) || 1;
  const sx = -dz / L, sz = dx / L;
  shot([P.x - dx / L * 2.6 + sx * 2.0, 2.3, P.z - dz / L * 2.6 + sz * 2.0], [(p.x + P.x) / 2, (obj.userData.height || 1.5) * 0.65, (p.z + P.z) / 2], 3);
}

// ---------- the case board (dark green felt; Game 1 and 2 clues are already pinned) ----------
function caseBoard(final = false) {
  const it = [
    { id: 'q', x: 50, y: 40, r: 0, ...photo({ icon: '?', name: final ? 'ร้านซ่อมมือถือ?' : 'ใครอยู่เบื้องหลัง?', sub: final ? '' : 'ยังไม่รู้', cls: 'unk' }) },
    { id: 'g1', x: 14, y: 24, r: -4, kind: 'msg', html: '<b>เกม 1 · ใบแจ้งเหตุ</b>ยายยูซุเกือบโอนเงินเข้า<br>บัญชี นายสมปอง' },
    { id: 'g2', x: 86, y: 22, r: 3, kind: 'num', html: '🐰 099-555-0123' },
  ];
  const pos = { pharm: [17, 78, -3], noodle: [50, 86, 2], bank: [83, 76, -2] };
  CASES.forEach(C => { const [x, y, r] = pos[C.id]; it.push(st.done[C.id] ? { id: C.id, x, y, r, kind: 'note', cls: 'fp', html: `🖐️ <b>${esc(C.fpLabel)}</b><br><small>${esc(C.place)}</small>` } : { id: C.id, x, y, r, kind: 'note', cls: 'pink', html: `${C.icon} <b>รายงานใหม่</b><br>${esc(C.place)}` }); });
  const strings = [];
  if (st.done.pharm) strings.push(['pharm', 'g2', true]);
  if (st.done.noodle) strings.push(['noodle', 'g1', true]);
  if (final) ORDER.forEach(id => strings.push([id, 'q', true]));
  return { items: it, strings };
}

// ---------- a case: witness → evidence desk → back to the street ----------
import { levelFrom, saveRatio, prevRatio, growthHTML } from './level.js';
import { track, trackLive } from './tracker.js';
import { saveReport, openReportBook, starsFor } from './reportbook.js';
import { reportFace } from './reportface.js';
const LEVEL = levelFrom('g2', 'g1');
const desk = createDesk({ ui, log, level: LEVEL, botImg, meImg: m => meImg(m), witnessImg: () => CL[st.cur]?.img() });
async function caseScene(id) {
  if (st.lock || !open(id)) return;
  const C = CASE[id]; st.cur = id;
  st.phase = 'case'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden');
  st.focus = id; faceShot(CL[id].obj); $('#vn').classList.add('clear');
  await ui.say([...C.talk.map(t => ({ who: 'w_' + id, text: t, mood: 'worried' })), { who: 'me', text: 'ขอดูหลักฐานหน่อยนะ', mood: 'think' }]);
  $('#vn').classList.remove('clear'); st.focus = null;
  const r = await desk.run(C);
  st.results.push(r); log('case_done', r); st.done[id] = true; st.fps.push(id);
  st.focus = id; faceShot(CL[id].obj);
  await ui.say([{ who: 'w_' + id, text: { pharm: 'ฮู้! ต่อไปลุงจะบอกลูกค้าให้เช็กก่อนว่าใครเป็นคนเขียน', noodle: 'ก๊าบ! ป้าจะเก็บเงินไว้ขายก๋วยเตี๋ยวต่อดีกว่า ขอบใจนะนักสืบ', bank: 'เมี้ยว ขอบคุณค่ะ เราจะชี้ให้ลูกค้าดูประกาศจริงคู่กับ SMS' }[id], mood: 'happy', emo: '♥' }]);
  st.focus = null; camShot = null;
  const all = ORDER.every(k => st.done[k]);
  if (all) await ui.say([{ who: 'boss', text: 'ได้รอยนิ้วมือครบสามรอยแล้ว! กลับมาที่หน้าตึก มาต่อบอร์ดคดีกัน', mood: 'worried', emo: '💦' }]);
  st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
}
async function talkBoss() {
  if (st.lock) return;
  if (ORDER.every(id => st.done[id]) && !st.chase) return boardFinale();
  st.lock = true; st.focus = 'boss';
  await ui.say([{ who: 'boss', text: st.chase ? 'ร้านซ่อมมือถือข้างป้ายรถเมล์ ไปเลยนักสืบ!' : 'ยังขาดรอยนิ้วมืออีก ' + ORDER.filter(id => !st.done[id]).length + ' รอย ไปที่จุด 🔍 ในเมืองนะ', mood: 'worried', emo: '💦' }]);
  st.focus = null; st.lock = false;
}

// ---------- connect the fingerprints on the board ----------
async function boardFinale() {
  st.phase = 'board'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden');
  await ui.wipeIn(); const bossHome = boss.position.clone(); boardShot(50); await ui.wipeOut();
  await ui.say([{ who: 'boss', text: 'มาดูกัน... รอยนิ้วมือทั้งสามรอย เชื่อมเข้ากับบอร์ดยังไง', mood: 'think' }]);
  const B1 = caseBoard(true);
  await showBoard(ui, { cls: 'noir', title: 'คดีลับของบันนี่บอท', ...B1, caption: 'เบอร์ 🐰 · บัญชีนายสมปอง · SMS ชวนไปร้านซ่อมมือถือ ป้ายรถเมล์ สาย 70', btn: 'วิเคราะห์' });
  // deduce: where do all three point?
  let first = 1;
  for (; ;) {
    const ord = DEDUCE.opts.map((_, i) => i).sort(() => Math.random() - 0.5);
    const i = await ui.modal(`<h2>🕵️ ${esc(DEDUCE.q)}</h2><div class="fpRow">${ORDER.map(id => `<span>🖐️ ${esc(FPL[id])}</span>`).join('')}</div>`, ord.map(k => ({ t: DEDUCE.opts[k][0], c: 'ghost' })));
    const o = DEDUCE.opts[ord[i]];
    if (o[1] === 1) break;
    first = 0; ui.sfx.bad(); await ui.say([{ who: 'boss', text: 'ยังไม่ใช่... ' + o[1], mood: 'think' }]);
  }
  log('deduce', { first_try: first }); st.deduceFirst = first; ui.sfx.good();
  await ui.say([
    { who: 'me', text: 'เบอร์ 🐰 ใช้ขายน้ำสมุนไพร บัญชีนายสมปองรับเงินลงทุน และ SMS ปลอมชวนคนไปร้านซ่อมมือถือ... ทั้งหมดคือคนคนเดียว!', mood: 'surprised', emo: '!' },
    { who: 'me', text: 'ร้านซ่อมมือถือข้างป้ายรถเมล์... คนที่ใส่หมวกแก๊ป ก้มหน้าเล่นมือถือตลอด!', mood: 'surprised' },
    { who: 'boss', text: 'ไปเลยนักสืบ! ผมจะแจ้งตำรวจตามไป', mood: 'worried', emo: '💦' },
  ]);
  await ui.wipeIn(); boss.position.copy(bossHome);
  player.position.set(1.6, 0, -6.6); player.rotation.y = Math.PI; camT.copy(player.position); camShot = null; await ui.wipeOut();
  st.chase = true; st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
  ui.toast('ไปที่ร้านซ่อมมือถือข้างป้ายรถเมล์! 🚨', 3500);
}

// ---------- the reveal at the repair kiosk ----------
async function reveal() {
  if (st.lock || !st.chase) return;
  st.phase = 'reveal'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden'); st.caught = true;
  const S = SHADY.obj; S.rotation.y = Math.atan2(player.position.x - S.position.x, player.position.z - S.position.z);
  faceShot(S); $('#vn').classList.add('clear');
  await ui.say([
    { who: 'me', text: 'ขอโทษนะ ช่วยถอดหมวกหน่อยได้ไหม', mood: 'think' },
    { who: 'shady', text: 'ผ...ผมแค่ซ่อมมือถือนะ มีอะไรเหรอ', mood: 'worried' },
    { fn: () => { const k = scene.userData.kioskPhone; k.material.color.set('#B48CFF'); ui.sfx.pop(); } },
    { text: 'ติ๊ง! มือถือบนโต๊ะร้านสว่างขึ้น หน้าจอขึ้นว่า: 🐰 099-555-0123 · กำลังส่ง SMS “ธนาคารคาปี้” 5,000 ข้อความ...' },
    { who: 'shady', text: 'ใครจะพิสูจน์ได้ว่าเป็นผม!', mood: 'worried' },
  ]);
  // present the evidence: the three fingerprints
  await ui.modal(`<h2>🕵️ แสดงหลักฐาน</h2><div class="fpCards">${CASES.map(C => `<div><b>${C.icon} ${esc(C.place)}</b><span>🖐️ ${esc(C.fpLabel)}</span></div>`).join('')}</div><p class="sub">หลักฐานทั้งสามชิ้นชี้มาที่ร้านนี้</p>`, [{ t: 'แสดงหลักฐาน!', c: 'green' }]);
  ui.sfx.good();
  ui.setCast('shady', { name: 'นายสมปอง', color: '#4A505C', img: m => portrait(SHADY_LOOK, { side: 'R', mood: m, key: 'shady' }), side: 'R', pitch: 0.85 });
  await ui.say([
    { text: 'ชายคนนั้นถอดหมวกแก๊ปออกช้า ๆ' },
    { fn: () => { SHADY.cap.visible = false; ui.sfx.pop(); } },
    { who: 'shady', text: 'ชิ... ใช่ ผมเอง นายสมปอง', mood: 'worried' },
    { who: 'shady', text: 'แต่แกจับฉันไม่ได้หรอก! บันนี่บอท ออกมา!', mood: 'surprised', emo: '!' },
  ]);
  // Bunnybot drops into the plaza, and now it has a name
  ui.setCast('bot', { name: 'บันนี่บอท', color: PAL.glitch, img: botImg, side: 'R', pitch: 1.8 });
  bot.position.set(-3.2, 18, 3.2); bot.rotation.y = Math.atan2(player.position.x + 3.2, player.position.z - 3.2); bot.visible = true; botFx.drop = 0; ui.sfx.bad();
  shot([player.position.x + 7, 5.5, player.position.z + 9], [-3.2, 3.6, 3.2], 2); await wait(1600);
  await ui.say([
    { who: 'bot', text: 'บี๊บ! ปกป้องเจ้านาย! ข้าจะพูดซ้ำจนทุกคนเชื่อ!' },
    { who: 'me', text: 'พูดซ้ำกี่ครั้งก็ไม่ทำให้เป็นความจริง ทุกคำของแก ฉันมีหลักฐานหักล้าง!', mood: 'surprised', emo: '!' },
  ]);
  $('#vn').classList.remove('clear'); await showdown(); $('#vn').classList.add('clear');
  await ui.say([
    { who: 'bot', text: 'ERROR... ข้อมูล... ถูก... เปิดโปง... บี๊บ...' },
    { text: 'ไฟบนตัวบันนี่บอทดับลงทีละดวง' },
    { who: 'boss', text: 'ตำรวจมาแล้ว! นายสมปอง คุณถูกจับในข้อหาฉ้อโกง', mood: 'happy' },
  ]);
  $('#vn').classList.remove('clear');
  await ending();
}

// ---------- showdown: break each of Bunnybot's claims with the one piece of evidence that disproves it ----------
function showdown() {
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'showdown'; document.body.appendChild(d);
    let k = 0, lives = 3, wrong = 0;
    const draw = (msg = '') => {
      const S = SHOWDOWN[k], ord = S.ord || (S.ord = S.opts.map((_, i) => i).sort(() => Math.random() - 0.5));
      d.innerHTML = `<div class="sd-top"><img src="${botImg('neutral')}" alt=""><div class="sd-hp">${SHOWDOWN.map((_, i) => `<i class="${i < k ? 'off' : ''}"></i>`).join('')}<small>ระบบของบันนี่บอท</small></div></div>
        <div class="sd-claim"><small>บันนี่บอทอ้างว่า (${k + 1}/3)</small><b>“${esc(S.claim)}”</b></div>
        <div class="sd-q">🖐️ เลือกหลักฐาน 1 ชิ้นจากคดี ที่หักล้างคำนี้ได้ <span class="sd-lives">${'🔎'.repeat(lives)}</span></div>
        ${msg ? `<div class="sd-msg">${msg}</div>` : ''}
        <div class="sd-opts">${ord.map(i => `<button class="sd-ev" data-i="${i}">${esc(S.opts[i][0])}</button>`).join('')}</div>`;
      d.querySelectorAll('.sd-ev').forEach(b => b.onclick = async () => {
        const o = S.opts[+b.dataset.i]; d.querySelectorAll('.sd-ev').forEach(x => x.disabled = true);
        if (o[1] === 1) {
          b.classList.add('ok'); ui.sfx.good(); d.classList.add('hit'); log('showdown', { claim: k, ok: 1 });
          const fl = document.createElement('div'); fl.id = 'flash'; document.body.appendChild(fl); await wait(300); fl.remove();
          bot.userData.eyes[k % 2].material.color.set('#555'); if (k === 2) bot.userData.core.material.color.set('#555');
          await wait(700); d.classList.remove('hit'); k++;
          if (k >= SHOWDOWN.length) { d.remove(); st.showdownWrong = wrong; botFx.dead = 0.01; return res(); }
          return draw('✔ ระบบหนึ่งของบันนี่บอทดับแล้ว! คำต่อไป...');
        }
        wrong++; lives--; b.classList.add('no'); ui.sfx.bad(); log('showdown', { claim: k, ok: 0 });
        if (lives <= 0) { lives = 3; S.ord = null; return draw('บี๊บ ๆ ฮิฮิ! บันนี่บอทรีบูตตัวเอง... อ่านคำอ้างอีกที แล้วหาหลักฐานที่<b>บอกตรงข้าม</b>กับมัน'); }
        draw(`ยังไม่ได้ผล: ${esc(o[1])}`);
      });
    };
    draw();
  });
}

// ---------- ending: full circle, the bus home, a rule to keep ----------
async function ending() {
  await ui.wipeIn();
  shot([-1.2, 3.0, 4.6], [-5.6, 1.2, 12.4], 50); await ui.wipeOut();
  await ui.say([
    { text: 'เงินของยายยูซุ ป้าเป็ด และชาวเมืองทุกคน ถูกส่งคืน' },
    { text: 'เย็นนั้น คาปี้นั่งรถเมล์สาย 70 กลับหมู่บ้านบึงคาปี้ ไปงานเลี้ยงที่ยายยูซุจัดให้' },
    { who: 'boss', text: 'นักสืบคาปี้ ช่วงนี้ไม่ต้องแปะรูปทับเสือดาวหิมะแล้วนะ เดี๋ยวผมทำกรอบใหม่ให้เลย', mood: 'happy', emo: '♪' },
  ]);
  // reflect: pick the rule you will keep (no wrong answer)
  const i = await ui.modal(`<h2>📓 กฎนักสืบของฉัน</h2><p class="sub">ถ้าเจอข้อความแบบนี้อีก ฉันจะใช้กฎข้อไหนเป็นข้อแรก (ไม่มีคำตอบผิด)</p>`, RULES.map(t => ({ t, c: 'ghost' })));
  log('rule', { rule: i }); st.rule = RULES[i];
  await showReport();
}
async function cpReport() {
  ui.sfx.music('celebration');
  const K = st.coach || { caseLog: [], trapSeen: {}, signals: {} };
  const mark = n => n === 0 ? ['ok', 'ถูกตั้งแต่ครั้งแรก'] : n <= 2 ? ['hint', 'ถูกหลังได้คำใบ้'] : ['help', 'ถูกเมื่อบอสช่วย'];
  const row = r => { const who = r.tries === 1 ? ['ok', 'ประทับถูกตั้งแต่ครั้งแรก'] : ['help', `ประทับผิด ${r.tries - 1} ครั้ง แล้วแก้ได้`], q = mark(r.q), ev = mark(r.ev);
    return `<div class="rp-row"><b>${esc(r.name)}</b><span class="rp ${who[0]}"><small>ใครคือตัวปลอม</small>${who[1]}</span><span class="rp ${q[0]}"><small>ทำไม</small>${q[1]}</span><span class="rp ${ev[0]}"><small>หลักฐาน</small>${ev[1]}</span></div>`; };
  const TN = { new: 'ใหม่กว่า = จริงกว่า', look: 'ดูจากสภาพกระดาษ', stamp: 'มีตรา ลายเซ็น = จริง', claim: 'เชื่อสิ่งที่เอกสารอ้างเอง', misread: 'อ่านไม่ครบ' };
  const traps = Object.entries(K.trapSeen || {}).sort((a, b) => b[1] - a[1]);
  const L = K.caseLog || [], readFirst = L.filter(r => !r.sig.rush && !r.sig.nofile).length, last = L[L.length - 1];
  const notes = [
    `อ่านครบ (บัตรทั้งสองใบ + แฟ้มของเรา) ก่อนประทับ ${readFirst}/${L.length} เคส`,
    K.signals?.stuck ? `มีช่วงที่ติดอยู่นาน ${K.signals.stuck} ครั้ง แล้วไปต่อได้` : 'ไม่มีช่วงที่ติดอยู่นานเลย',
    last && !last.q && !last.ev && last.tries === 1 ? 'เคสสุดท้ายทำได้เองทั้งหมด โดยไม่ต้องมีใครช่วย' : 'เคสสุดท้ายยังต้องใช้คำใบ้ ครั้งหน้าลองถาม 3 ข้อนี้ก่อนตอบ',
  ];
  const SN = ['บอกน้อย', 'บอกบ้าง', 'บอกเยอะ'];
  const clean = r => r ? 1 / (r.tries + r.q + r.ev) : 0;
  const ratio = L.length ? L.filter(r => r.tries === 1 && !r.q && !r.ev).length / L.length : 0, prev = prevRatio('g3'); saveRatio('g3', ratio);
  const grow = growthHTML({ label: ['คนแรก', 'คนสุดท้าย'], from: clean(L[0]), to: clean(last), ratio, prev, level: LEVEL });
  const RL = ['ใครเป็นคนทำเอกสารนี้?', 'เอกสารนี้ทำขึ้นเพื่ออะไร?', 'ตรงกับแหล่งที่เชื่อได้ไหม?'];
  const k = await ui.modal(`<h2>กฎจับตัวปลอมของฉัน</h2><p class="sub">คราวหน้าเจอเอกสารที่น่าสงสัย ฉันจะถามข้อไหนก่อน (ไม่มีคำตอบผิด)</p>`, RL.map(t => ({ t, c: 'ghost' })));
  log('rule', { rule: k }); log('scene_end', { won: 1, level: LEVEL, coach: K }); saveLog(); saveProgress(['g3']);
  /* 28 Nov: the report book replaces the report modal. One card per person at the checkpoint. */
  const CI = { yuzu: '👵', manao: '🍋', barami: '🏦', boss: '🐵' };
  const items = st.results.filter(r => /^cp_/.test(r.case)).map(r => { const C = CP_CASES.find(x => 'cp_' + x.id === r.case) || {}; const lg = L.find(x => x.name === r.name) || { q: 0, ev: 0 }, bad = (r.tries - 1) + (lg.q || 0) + (lg.ev || 0);
    return { ic: CI[C.id] || '👥', t: r.name, m: bad === 0 ? 'ok' : r.tries > 2 || bad >= 4 ? 'miss' : 'retry', q: `${r.name} มาสองคน ใครคือตัวปลอม และรู้ได้จากอะไร?`,
      how: r.tries === 1 ? (bad ? `ประทับถูกตั้งแต่ครั้งแรก แต่ต้องใช้คำใบ้ตอนบอกเหตุผล ${bad} ครั้ง` : 'ประทับถูก และบอกเหตุผลได้เองตั้งแต่ครั้งแรก') : `ประทับผิด ${r.tries - 1} ครั้ง แล้วกลับไปอ่านจนแก้ได้`,
      right: C.clone ? `บัตร ${C.clone} คือตัวปลอม` : '', tip: (C.after && C.after[0] && C.after[0].text) || (C.hint && C.hint.face) || RL[k] }; });
  await saveReport('g3', { items, face: reportFace('g3', starsFor(items)), time_s: Math.round((performance.now() - LOG.t0) / 1000), rule: RL[k] });
  const i = await openReportBook(ui, 'g3', { fresh: true, buttons: [{ t: 'เล่นอีกครั้ง', c: 'ghost' }, { t: 'กลับเมนู', c: 'ghost' }, { t: 'ไปเกม 4 ▶', c: 'green' }] });
  await ui.wipeIn(); location.href = ['g3.html', 'index.html', 'g4.html'][i] || 'index.html';
}
async function showReport() {
  const sk = CASES.map(C => { const r = st.results.find(x => x.case === C.id) || {}; return `<div>${C.icon} ${esc(C.skill)}<b>${r.judgeFirst ? '✔' : '↻'}</b>${r.judgeFirst ? 'ตัดสินถูกตั้งแต่ครั้งแรก' : 'ลองอีกครั้งจนเจอ'}</div>`; }).join('');
  const clues = st.results.reduce((a, r) => a + (r.misses || 0), 0);
  const rs = CASES.map(C => st.results.find(x => x.case === C.id)).filter(Boolean);
  const clean = r => r ? 1 / (1 + (r.misses || 0)) : 0;   // fewer harmless taps = sharper eye
  const ratio = rs.length ? rs.filter(r => r.judgeFirst).length / rs.length : 0, prev = prevRatio('g3'); saveRatio('g3', ratio);
  const grow = growthHTML({ label: ['ความแม่นคดีแรก', 'ความแม่นคดีสุดท้าย'], from: clean(rs[0]), to: clean(rs[rs.length - 1]), ratio, prev, level: LEVEL });
  const cal = { sr: rs.filter(r => r.conf === 'sure' && r.judgeFirst).length, sw: rs.filter(r => r.conf === 'sure' && !r.judgeFirst).length, u: rs.filter(r => r.conf && r.conf !== 'sure').length };
  const calHTML = `<h3>ฉันรู้ตัวไหมว่ารู้จริง</h3><div class="stat"><div>🙂 มั่นใจ และถูก<b>${cal.sr}</b>ครั้ง</div><div>🙂 มั่นใจ แต่พลาด<b>${cal.sw}</b>ครั้ง</div><div>🤔😬 ขอทวนก่อน<b>${cal.u}</b>ครั้ง</div></div>
    <p class="sub">${cal.sw ? 'มีครั้งที่มั่นใจแต่พลาด ลองหาหลักฐานให้ครบก่อนมั่นใจนะ' : cal.u ? 'รู้ตัวว่ายังไม่แน่ใจแล้วกลับไปทวน คือนิสัยของนักอ่านที่ดี' : 'ความมั่นใจของเธอตรงกับหลักฐานทุกครั้ง เยี่ยม!'}</p>`;
  log('scene_end', { won: 1, level: LEVEL }); saveLog(); saveProgress(['g3']);
  const i = await ui.modal(`<h2>ปิดคดี! นักสืบคาปี้</h2><h3>พลังการอ่าน: ประเมินและสะท้อนคิด</h3><div class="stat">${sk}</div>${calHTML}${grow}
    <p class="sub">แตะจุดที่ไม่แปลก ${clues} ครั้ง · ไม่มีคะแนน ไม่มีจับเวลา ทุกครั้งที่แตะผิดคือการได้รู้ว่าอะไรไม่ใช่หลักฐาน</p>
    ${st.rule ? `<h3>กฎนักสืบของฉัน</h3><p>📓 ${esc(st.rule)}</p>` : ''}`, [{ t: 'เล่นอีกครั้ง', c: 'ghost' }, { t: 'กลับเมนู', c: 'green' }]);
  await ui.wipeIn(); location.href = i === 1 ? 'index.html' : 'g3.html';
}
function saveLog() { try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); const E = { ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }; a.push(E); track(E);; localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-40))); } catch (e) { } }
function saveProgress(keys) { try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); keys.forEach(k => p[k] = true); localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { } }

// ---------- intro: the dark office, blinds down, a detective is made ----------
// ================= Game 3 opening (storyboard: the laptop hack, Bunnelius LIVE, the clones) =================
const bunImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBunnelius, key: 'bunnelius' });
ui.setCast('bun', { name: 'บันนีเลียส', color: '#8B5CF6', img: bunImg, side: 'R', pitch: 1.6 });
// Kapi's own pink laptop on his desk (the same one as in Game 1), with a screen we can draw on
const LAP = (() => {
  const x = OF.x + OFFICE.POD.x + 1.0, z = OF.z + OFFICE.POD.z + 0.05, y = 0.81;
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.6), T('#F7C6D3')); base.position.y = 0.02; g.add(base);
  const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.29); lid.rotation.x = -0.22; g.add(lid);
  const sh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.58, 0.035), T('#F7C6D3')); sh.position.y = 0.29; lid.add(sh);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const tex = new THREE.CanvasTexture(cv);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.48), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, 0.3, 0.02); lid.add(scr);
  const q = cv.getContext('2d');
  const draw = (mode, t = 0) => {
    if (mode === 'work') { q.fillStyle = '#FFFDF6'; q.fillRect(0, 0, 512, 300); q.fillStyle = '#2F6F8F'; q.fillRect(0, 0, 512, 40); q.fillStyle = '#fff'; q.font = 'bold 22px Mali, sans-serif'; q.fillText('รายงานคดี.docx', 16, 28); q.fillStyle = '#B9AE98'; for (let i = 0; i < 8; i++) q.fillRect(30, 70 + i * 26, 300 + ((i * 53) % 140), 10); }
    else if (mode === 'glitch') { for (let i = 0; i < 40; i++) { q.fillStyle = ['#8B5CF6', '#14092A', '#FF5C8A', '#2CE6D2', '#FFFDF6'][(Math.random() * 5) | 0]; q.fillRect(0, Math.random() * 300, 512, 4 + Math.random() * 22); } }
    else if (mode === 'live') { q.fillStyle = '#14092A'; q.fillRect(0, 0, 512, 300); q.fillStyle = '#D93A34'; q.fillRect(16, 14, 86, 34); q.fillStyle = '#fff'; q.font = 'bold 24px Mali, sans-serif'; q.fillText('● LIVE', 22, 40); q.fillStyle = '#B48CFF'; q.font = 'bold 60px Mali, sans-serif'; q.fillText('🐰', 220, 190); }
    tex.needsUpdate = true;
  };
  draw('work');
  return { g, draw, pos: new THREE.Vector3(x, y + 0.34, z - 0.28) };
})();
// a far-away night square for the clone scene (lanterns, wet ground, a giant hologram of Bunnelius)
const CS = { x: 220, z: 0 };
const cloneStage = (() => {
  const g = new THREE.Group(); g.position.set(CS.x, 0, CS.z); g.visible = false; scene.add(g);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshToonMaterial({ color: '#2A2440', gradientMap: gradTex })); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.003; g.add(gr);
  for (let i = 0; i < 9; i++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3 + (i % 3), 2), new THREE.MeshToonMaterial({ color: ['#3A3150', '#463A5E', '#2F2944'][i % 3], gradientMap: gradTex })); sh.position.set(-9 + i * 2.25, (3 + (i % 3)) / 2, -7.5); g.add(sh);
    for (let w = 0; w < 3; w++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ color: (i + w) % 3 ? '#FFE08A' : '#3A3150' })); win.position.set(-9.5 + i * 2.25 + w * 0.5, 2 + (w % 2) * 0.9, -6.49); g.add(win); } }
  // the hologram screen
  const holo = new THREE.Group(); holo.position.set(0, 4.4, -4.5); g.add(holo);
  const tex = new THREE.TextureLoader().load(bunImg('neutral'));
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.0), new THREE.MeshBasicMaterial({ color: '#8B5CF6', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); holo.add(frame);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false })); face.position.z = 0.02; holo.add(face);
  const live = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.32), new THREE.MeshBasicMaterial({ color: '#D93A34' })); live.position.set(-1.6, 1.25, 0.03); holo.add(live);
  // the scanning beam
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 3.2), new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); beam.position.y = 1.6; g.add(beam);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); cone.position.set(0, 2.4, -2.2); cone.rotation.x = -0.5; g.add(cone);
  return { g, holo, beam, cone, face };
})();
// the TOOOM: a full-screen bunny thump (big letters, motion lines, dust puffs, the room shakes)
async function thump() {
  const d = document.createElement('div'); d.id = 'tooom';
  d.innerHTML = `<div class="lines">${[0, 1, 2, 3, 4, 5].map(i => `<i style="--i:${i}"></i>`).join('')}</div><b>TOOOM!</b>${[0, 1, 2, 3, 4, 5, 6].map(i => `<span class="puff" style="--i:${i}"></span>`).join('')}`;
  document.body.appendChild(d); ui.sfx.bad(); document.body.classList.add('quake');
  await wait(650); document.body.classList.remove('quake'); ui.sfx.lose(); await wait(700); d.classList.add('out'); await wait(300); d.remove();
}
// the live stream itself, full screen inside the laptop bezel
function liveStream(lines) {
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'livestream';
    d.innerHTML = `<div class="bezel"><div class="vid"><div class="bg"></div><img class="bun" src="${bunImg('neutral')}" alt="">
      <div class="tag">● LIVE</div><div class="views">👁 <b>1,204</b></div><div class="title">🐰 BUNNELIUS TV · ช่องทางการ</div>
      <div class="lchat">${['ยายเต่า: ใครน่ะ?', 'ลุงเป็ด: จอเราโดนเจาะ!', 'แม่มะนาว: ปิดไม่ได้!!', 'คุณหิมะ: 😱', 'น้องบิงซู: นี่มันอะไรกัน'].map((c, i) => `<p style="--i:${i}">${c}</p>`).join('')}</div>
      <div class="sub"><p></p><small>แตะเพื่อดูต่อ ▶</small></div><div class="scan"></div></div></div>`;
    document.body.appendChild(d);
    let i = 0, n = 1204; const views = setInterval(() => { n += 300 + ((Math.random() * 900) | 0); const v = d.querySelector('.views b'); if (v) v.textContent = n.toLocaleString('en-US'); }, 400);
    const next = async () => {
      if (i >= lines.length) { clearInterval(views); d.onclick = null; d.classList.add('out'); await wait(350); d.remove(); return res(); }
      const L = lines[i++]; d.onclick = null;
      if (L.fn) { await L.fn(d); return next(); }
      const p = d.querySelector('.sub p'); p.innerHTML = `<b>บันนีเลียส:</b> ${esc(L.t)}`; ui.sfx.pop();
      const img = d.querySelector('.bun'); img.src = bunImg(L.mood || 'neutral'); img.classList.remove('talk'); void img.offsetWidth; img.classList.add('talk');
      if (L.big) { d.classList.remove('zoom'); void d.offsetWidth; d.classList.add('zoom'); }
      setTimeout(() => { d.onclick = () => { ui.sfx.click(); next(); }; }, 350);
    };
    next();
  });
}
// the village's mouse (same model as Game 1)
function makeMouse() {
  const g = new THREE.Group(), fur = T('#B9AFA6'), pink = T('#F2A7BE');
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), fur); body.scale.set(1, 0.9, 1.25); body.position.y = 0.15; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), fur); head.position.set(0, 0.25, 0.17); g.add(head);
  [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), pink); e.position.set(sd * 0.08, 0.36, 0.14); e.lookAt(sd * 0.3, 0.5, 0.6); g.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), T('#2B1E16')); ey.position.set(sd * 0.04, 0.28, 0.27); g.add(ey); });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), pink); nose.position.set(0, 0.24, 0.29); g.add(nose);
  const hatM = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.08, 14), T('#E8CFA0')); hatM.position.set(0, 0.36, 0.17); g.add(hatM);
  return g;
}
// everyone Kapi knows, from the village and the office: capybaras, the fish, cat, duck, frog, turtle, owl, the mouse and the boss himself
const CLONE_CAST = [
  // (no Grandpa Moji: Kapi only meets him in Game 4)
  ['fish', () => makeCritter('fish')],
  ['yuzu', () => { const c = makeCapy(LOOK.yuzu); DRESS.yuzu(c); return c; }],
  ['cat', () => makeCritter('cat')],
  ['barami', () => { const c = makeCapy(LOOK.barami); DRESS.barami(c); return c; }],
  ['boss', () => makeBaboon()],
  ['manao', () => { const c = makeCapy(LOOK.manao); DRESS.manao(c); return c; }],
  ['duck', () => makeCritter('duck')],
  ['mouse', () => { const m = makeMouse(); m.scale.setScalar(2.2); return m; }],
  ['bingsu', () => { const c = makeCapy(LOOK.bingsu); DRESS.bingsu(c); return c; }],
  ['frog', () => makeCritter('frog')],
  ['turtle', () => makeCritter('turtle')],
];
async function cloneScene() {
  ui.sfx.music('clone');
  const C = cloneStage, N = CLONE_CAST.length;
  const bg0 = scene.background.clone(), fn = scene.fog.near, ff = scene.fog.far;
  C.g.visible = true; scene.background = new THREE.Color('#120C22'); scene.fog.color.set('#120C22'); scene.fog.near = 12; scene.fog.far = 34;
  // everyone stands in a gentle arc facing the hologram
  const spot = i => { const a = (i / (N - 1) - 0.5) * 1.5; return new THREE.Vector3(CS.x + Math.sin(a) * 6.2, 0, CS.z + 4.6 - Math.cos(a) * 3.6); };
  const folk = CLONE_CAST.map(([, mk], i) => { const o = mk(); o.position.copy(spot(i)); o.rotation.y = Math.atan2(CS.x - o.position.x, (CS.z - 4.5) - o.position.z); scene.add(o); return o; });
  const tint = o => { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); if (m.material.color) m.material.color.lerp(new THREE.Color('#9F7BFF'), 0.32); if (m.material.emissive) m.material.emissive.set('#24124F'); m.material.transparent = true; } }); return o; };
  const setOp = (o, a) => o.traverse(m => { if (m.isMesh && m.material) m.material.opacity = a; });
  const C2 = (px, py, pz, lx, ly, lz) => { camera.position.set(CS.x + px, py, CS.z + pz); camera.lookAt(CS.x + lx, ly, CS.z + lz); };
  diveLock.on = true;
  C2(0, 2.0, 9.5, 0, 2.4, -3);
  await ui.wipeOut();
  await ui.say([{ text: 'ในเวลาเดียวกัน ทุกหน้าจอในเมืองสว่างขึ้นพร้อมกัน...' }]);
  for (let k = 0; k < 5; k++) { C.holo.visible = k % 2 === 0; ui.sfx.pop(); await wait(110); }
  C.holo.visible = true;
  await tween(1200, k => C2(0, 2.0 + k * 0.8, 9.5 - k * 1.5, 0, 2.4 + k * 0.4, -3));
  await ui.say([{ who: 'bun', text: 'ทุกคนที่เจ้าคาปี้รู้จัก... ยืนนิ่ง ๆ นะ ฮิฮิ!', mood: 'happy' }]);
  // the scan sweeps across everyone
  C.cone.material.opacity = 0.12; C.beam.material.opacity = 0.75; ui.sfx.whoosh();
  C2(0, 3.2, 10.5, 0, 0.9, 1.5);
  await tween(1800, k => { C.beam.position.set(-7 + k * 14, 1.6, 1.4); });
  C.beam.material.opacity = 0;
  // ONE clone each phases in beside its original (a step back and to the side)
  ui.sfx.bad();
  const clones = CLONE_CAST.map(([, mk], i) => { const c = tint(mk()); c.position.copy(folk[i].position); c.rotation.y = folk[i].rotation.y; setOp(c, 0); scene.add(c); return c; });
  await tween(1000, k => clones.forEach((c, i) => { const o = folk[i].position, out = new THREE.Vector3(o.x - CS.x, 0, o.z - (CS.z - 4.5)).normalize();
    c.position.set(o.x + out.x * 0.9 * k, 0, o.z + out.z * 0.9 * k); setOp(c, k < 0.85 ? (Math.random() < 0.5 ? 0.2 : 0.85) : 1); }));
  clones.forEach(c => setOp(c, 1));
  C2(-2.2, 1.5, 7.2, -1.2, 1.0, 2.4);
  await ui.say([{ text: 'ฟิ้ว! ข้าง ๆ ทุกคน มีตัวเองอีกคนโผล่ขึ้นมา... ทั้งชาวบ้าน คนในออฟฟิศ และบอส!' }]);
  C2(3.0, 1.6, 7.0, 2.6, 1.3, 2.2);
  await ui.say([{ who: 'boss', text: 'นั่น... ผมเหรอ!?', mood: 'surprised', emo: '!' }, { who: 'bun', text: 'MUHAHAHA! โคลน! ทุกคนมีตัวปลอมแล้ว!', mood: 'happy' }]);
  // every clone turns to the camera at the same moment, then they scatter into town
  ui.sfx.bad();
  const r0 = clones.map(c => c.rotation.y);
  C2(0, 1.4, 11, 0, 1.0, 2);
  await tween(350, k => clones.forEach((c, i) => { c.rotation.y = r0[i] + (Math.atan2((CS.x) - c.position.x, (CS.z + 11) - c.position.z) - r0[i]) * k; }));
  await ui.say([{ text: 'ตัวปลอมทุกตัวหันมาพร้อมกัน... แล้วเดินแยกย้ายเข้าเมืองไป' }]);
  await tween(1600, k => clones.forEach((c, i) => { const d = i % 2 ? 1 : -1; c.rotation.y = d * 1.2; c.position.x += d * 0.04; c.position.z += 0.012; }));
  await ui.say([{ text: 'ตัวจริงยังยืนงงอยู่ตรงนั้น... แต่ตอนนี้ ใครจะรู้ว่าใครเป็นตัวจริง?' }]);
  await ui.wipeIn();
  [...folk, ...clones].forEach(o => scene.remove(o)); C.g.visible = false; C.cone.material.opacity = 0;
  scene.background = bg0; scene.fog.color.copy(bg0); scene.fog.near = fn; scene.fog.far = ff; diveLock.on = false;
}
// ================= Game 3 (new): THE CHECKPOINT =================
// Clones queue at HQ asking for a REAL stamp. Kapi reads their papers against the office file.
// Case 1 (Grandma Yuzu) is a worked example: the boss's inner monologue is shown as text, one line at a time.
const CPQ = { x: 0, z: -15.4 };                  // the window in front of the HQ door
const mkYuzu = () => { const c = makeCapy(LOOK.yuzu); DRESS.yuzu(c); return c; };
const cpStage = (() => {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  // firewall cage (left of the door)
  const cage = new THREE.Group(); cage.position.set(-2.7, 0, -16.1); g.add(cage);
  cyl(0.72, 0.78, 0.14, 0, 0.07, 0, '#2B2440', cage, 24); cyl(0.72, 0.72, 0.1, 0, 2.15, 0, '#2B2440', cage, 24);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.0, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#9F7BFF', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 1.1; cage.add(glass);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cyl(0.025, 0.025, 2.0, Math.sin(a) * 0.68, 1.1, Math.cos(a) * 0.68, '#6B5AA8', cage, 6); }
  const cl = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1B1430'; c.fillRect(0, 0, w, h); c.fillStyle = '#C9B3FF'; c.font = '700 34px Mali'; c.textAlign = 'center'; c.fillText('FIREWALL', w / 2, 44); });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshBasicMaterial({ map: cl })); lab.position.set(0, 2.42, 0.2); cage.add(lab);
  const cageLight = new THREE.PointLight('#9F7BFF', 4, 4); cageLight.position.set(0, 1.4, 0.4); cage.add(cageLight);
  // safe room: the HQ door glows green
  const doorLight = new THREE.PointLight('#5BE38A', 0, 5); doorLight.position.set(0, 1.6, -16.6); g.add(doorLight);
  const lamp = new THREE.PointLight('#FFD08A', 6, 7); lamp.position.set(1.8, 2.4, -15.2); g.add(lamp);
  // the window desk Kapi sits behind
  const kiosk = [box(1.3, 0.75, 0.6, 2.25, 0.38, -16.2, '#6B4A2E', g), box(1.4, 0.06, 0.7, 2.25, 0.78, -16.2, PAL.caramel, g)];   // hidden while the window view renders
  // the checkpoint booth: a little glass kiosk around the desk, CCTV on the roof aimed at the window
  const BX = 2.25, BZ = -16.55, glassM = new THREE.MeshBasicMaterial({ color: '#BFE3F5', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  [[-0.95, 0], [0.95, 0]].forEach(([x]) => { kiosk.push(box(0.08, 2.3, 1.5, BX + x, 1.15, BZ, '#4E8FA8', g)); });
  kiosk.push(box(2.0, 0.12, 1.6, BX, 2.34, BZ, '#4E8FA8', g), box(2.0, 0.5, 0.08, BX, 2.1, BZ + 0.74, PAL.cream, g));
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.25), glassM); gw.position.set(BX, 1.42, BZ + 0.74); g.add(gw); kiosk.push(gw);
  const sg = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#4E8FA8'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF9EE'; c.font = '700 38px Mali'; c.textAlign = 'center'; c.fillText('ด่านตรวจ', w / 2, 46); });
  const sgm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ map: sg })); sgm.position.set(BX, 2.1, BZ + 0.79); g.add(sgm);
  const door = box(0.06, 2.1, 1.3, BX + 0.95, 1.05, BZ, '#7FCFC4', g); door.material = glassM.clone(); door.material.opacity = 0.35; kiosk.push(sgm, door);
  const cam = new THREE.Group(); cam.position.set(BX - 0.7, 2.5, BZ + 0.7); g.add(cam);
  cyl(0.03, 0.03, 0.3, 0, -0.1, 0, '#4E5868', cam, 6); const cb = box(0.18, 0.14, 0.34, 0, 0.04, 0.12, '#EDEDE6', cam); cam.rotation.set(0.35, -0.5, 0);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), new THREE.MeshBasicMaterial({ color: '#FF3B30' })); red.position.set(0.06, 0.06, 0.3); cam.add(red); kiosk.push(cam);   /* 28 Nov: hide it from the window view too (it sat next to Mr. Monkey's face) */
  setInterval(() => red.visible = !red.visible, 700);
  // rain
  const N = 1400, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = -9 + Math.random() * 18; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = -21 + Math.random() * 16; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#AFC3E8', size: 0.05, transparent: true, opacity: 0.7 })); g.add(rain);
  // the queue: one of everyone the clones copied (the pairs wait further back in the dark)
  const queue = ['bingsu', 'duck', 'frog', 'mouse', 'manao', 'turtle', 'fish', 'cat'].map((k, i) => { const o = CLONE_CAST.find(c => c[0] === k)[1](); o.position.set(0.4 + (i % 2 ? 0.35 : -0.35), 0, -13.6 + i * 1.05); o.rotation.y = Math.PI; g.add(o); return o; });
  let on = false;
  const tick = () => { if (!on) return; const p = geo.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) - 0.16; if (y < 0) y = 9; p.setY(i, y); } p.needsUpdate = true; requestAnimationFrame(tick); };
  return { g, cage, doorLight, queue, kiosk, boothDoor: door, start() { if (on) return; on = true; g.visible = true; tick(); }, stop() { on = false; g.visible = false; } };
})();
// ---------- the inside of the checkpoint booth, in 3D (same toon look as Kapi's office desk in Game 1) ----------
// Built far from the city. The CRT screen shows a live feed from a second camera at the booth window.
const IN = { x: 320, z: 0 };
const booth3 = (() => {
  const g = new THREE.Group(); g.position.set(IN.x, 0, IN.z); g.visible = false; scene.add(g);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const bx = (w, h, d, x, y, z, c, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const cy = (rt, rb, h, x, y, z, c, p = g, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const tex = (w, h, draw) => canvasTex(w, h, draw);
  // room: cream wall, teal wainscot, warm side walls (Game 1 office colours)
  // back wall with a wide open window (the interview window): wall pieces around the opening
  const WY0 = 1.0, WY1 = 2.2, WX = 1.15;
  bx(4.2, WY0, 0.1, 0, WY0 / 2, -1.0, '#F6E7C1'); bx(4.2, 3.2 - WY1, 0.1, 0, (3.2 + WY1) / 2, -1.0, '#F6E7C1');
  bx(2.1 - WX, WY1 - WY0, 0.1, -(2.1 + WX) / 2, (WY0 + WY1) / 2, -1.0, '#F6E7C1'); bx(2.1 - WX, WY1 - WY0, 0.1, (2.1 + WX) / 2, (WY0 + WY1) / 2, -1.0, '#F6E7C1');
  bx(4.2, 0.9, 0.12, 0, 0.45, -0.96, '#7FCFC4');
  // wooden frame, a wide sill (the counter people lean on), the glass pane slid open to one side
  bx(WX * 2 + 0.2, 0.1, 0.12, 0, WY1 + 0.05, -0.97, '#A0673A'); bx(0.1, WY1 - WY0 + 0.2, 0.12, -WX - 0.05, (WY0 + WY1) / 2, -0.97, '#A0673A'); bx(0.1, WY1 - WY0 + 0.2, 0.12, WX + 0.05, (WY0 + WY1) / 2, -0.97, '#A0673A');
  bx(WX * 2 + 0.3, 0.07, 0.42, 0, WY0 - 0.02, -0.86, '#C98A55');
  { const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.3, WY1 - WY0 - 0.06), new THREE.MeshBasicMaterial({ color: '#CFEFF5', transparent: true, opacity: 0.28, depthWrite: false })); pane.position.set(-WX + 0.17, (WY0 + WY1) / 2, -0.93); g.add(pane);
    bx(0.04, WY1 - WY0 - 0.04, 0.04, -WX + 0.33, (WY0 + WY1) / 2, -0.93, '#A0673A'); }
  bx(0.1, 3.2, 3.2, -1.75, 1.6, 0.4, '#F3D9A8'); bx(0.1, 3.2, 3.2, 1.75, 1.6, 0.4, '#F3D9A8');
  // little rainy window on the left wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshBasicMaterial({ map: tex(256, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2B3466'); gr.addColorStop(1, '#4A4468'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(190,210,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = (i * 37) % w, y = (i * 53) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 16); c.stroke(); } }) }));
  win.position.set(-1.69, 1.75, -0.25); win.rotation.y = Math.PI / 2; g.add(win); bx(0.06, 0.8, 1.0, -1.7, 1.75, -0.25, PAL.cream).scale.set(1, 1, 1); win.position.x = -1.66;
  // pinboard with sticky notes on the back wall (right)
  { const pb = new THREE.Group(); pb.position.set(1.69, 1.75, 0.2); pb.rotation.y = -Math.PI / 2; g.add(pb); bx(0.9, 0.6, 0.04, 0, 0, 0, '#C98B54', pb); bx(0.82, 0.52, 0.03, 0, 0, 0.02, '#E2C08A', pb);
    [['#FFE98A', -0.25, 0.11, 0.1], ['#F2A7BE', 0.07, -0.07, -0.12], ['#BFE3F5', 0.27, 0.11, 0.08]].forEach(([c, x, y, r]) => { const n = bx(0.18, 0.18, 0.01, x, y, 0.04, c, pb); n.rotation.z = r; }); }
  // bunting along the top of the back wall
  ['#D9603B', '#F4A72C', '#7FCFC4', '#F2A7BE', '#8DBF5A', '#F4A72C', '#D9603B'].forEach((c, i) => { const tri = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 3), M(c)); tri.rotation.x = Math.PI; tri.position.set(-1.2 + i * 0.4, 2.62 - Math.sin(i / 6 * Math.PI) * 0.12, -0.9); g.add(tri); });
  // the desk
  bx(2.9, 0.08, 1.25, 0, 0.78, 0.05, PAL.caramel); bx(2.8, 0.74, 1.15, 0, 0.37, 0.05, '#B9784A'); bx(2.82, 0.05, 0.05, 0, 0.75, 0.68, '#A86A3E');
  // the view out of the window: rendered live from Kapi's seat in the booth outside
  const rt = new THREE.WebGLRenderTarget(880, 440); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(WX * 2, WY1 - WY0), new THREE.MeshBasicMaterial({ map: rt.texture })); screen.position.set(0, (WY0 + WY1) / 2, -1.06); g.add(screen);
  // a little CAM monitor on the desk corner
  const crt = new THREE.Group(); crt.position.set(1.12, 0.82, -0.32); crt.rotation.y = -0.45; g.add(crt);
  bx(0.42, 0.32, 0.3, 0, 0.17, 0, '#F3E6CC', crt); bx(0.36, 0.25, 0.02, 0, 0.18, 0.15, '#3B3540', crt);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.22), new THREE.MeshBasicMaterial({ color: '#2B3A44' })); tv.position.set(0, 0.18, 0.162); crt.add(tv);
  const tvLab = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.04), new THREE.MeshBasicMaterial({ map: tex(160, 40, (c, w, h) => { c.fillStyle = '#FFE9A0'; c.fillRect(0, 0, w, h); c.fillStyle = '#6B5546'; c.font = '700 24px Mali'; c.textAlign = 'center'; c.fillText('CAM', w / 2, 29); }) })); tvLab.position.set(0, 0.02, 0.152); crt.add(tvLab);
  const fig = makeCapy({ kapi: true }); fig.scale.setScalar(0.12); fig.position.set(0.12, 0.34, 0.05); fig.rotation.y = -0.3; crt.add(fig);
  // the document slot in front of the monitor

  // the two cards (land on the desk out of the slot)
  const cardTex = (kind, tag) => tex(320, 200, (c, w, h) => {
    if (kind === 'permit') { c.fillStyle = '#FFF6E2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7BAE5B'; c.fillRect(0, 0, w, 30); c.strokeStyle = '#7BAE5B'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); }
    else if (kind === 'idc') { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#EAF4F8'); gr.addColorStop(1, '#CFE4EE'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#9FC3D4'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); }
    else if (kind === 'shiny') { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#FFF6D8'); gr.addColorStop(.35, '#FBDDF1'); gr.addColorStop(.65, '#DDF0FF'); gr.addColorStop(1, '#FFE9A8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#E0B040'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#E0B040'; c.beginPath(); c.arc(272, 50, 26, 0, 7); c.fill(); }
    else { c.fillStyle = '#E9DFC6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,90,60,.25)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 40 * i + 10); c.lineTo(w, 40 * i + 30); c.stroke(); } c.strokeStyle = '#C9302C'; c.lineWidth = 5; c.beginPath(); c.arc(270, 52, 26, 0, 7); c.stroke(); }
    c.fillStyle = '#C9A27E'; c.fillRect(24, 56, 70, 96); c.fillStyle = 'rgba(42,30,22,.45)'; c.fillRect(112, 74, 150, 12); c.fillRect(112, 102, 110, 12); c.fillRect(112, 130, 130, 12);
    c.fillStyle = '#2A1E16'; c.font = '800 26px Mali'; c.fillText(kind === 'permit' ? 'ตลาด' : 'ID', 24, kind === 'permit' ? 24 : 40);
    c.fillStyle = '#FFF9EE'; c.fillRect(w - 70, h - 62, 56, 50); c.strokeStyle = '#2A1E16'; c.lineWidth = 4; c.strokeRect(w - 70, h - 62, 56, 50); c.fillStyle = '#2A1E16'; c.font = '900 36px Mali'; c.fillText(tag, w - 55, h - 24); });
  const paperTex = (kind, tag) => kind === 'news' ? tex(320, 200, (c, w, h) => {
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#3B5A7A'; c.fillRect(0, 0, w, 34); c.fillStyle = '#fff'; c.font = '900 22px Mali'; c.fillText('ข่าว', 12, 25);
      c.fillStyle = 'rgba(42,30,22,.75)'; c.fillRect(12, 48, 230, 14); c.fillStyle = '#C9C2D0'; c.fillRect(12, 76, 110, 70);
      c.fillStyle = 'rgba(42,30,22,.4)'; for (let i = 0; i < 5; i++) c.fillRect(134, 80 + i * 14, 160 - (i % 2) * 40, 6); c.fillStyle = '#F4A72C'; c.fillRect(12, 158, 150, 14);
      c.fillStyle = '#FFF9EE'; c.fillRect(w - 70, h - 62, 56, 50); c.strokeStyle = '#2A1E16'; c.lineWidth = 4; c.strokeRect(w - 70, h - 62, 56, 50); c.fillStyle = '#2A1E16'; c.font = '900 36px Mali'; c.fillText(tag, w - 55, h - 24); })
    : kind === 'sched' ? tex(320, 200, (c, w, h) => {
      c.fillStyle = '#F6EED8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3F7A4F'; c.fillRect(0, 0, w, 30); c.fillStyle = '#fff'; c.font = '800 18px Mali'; c.fillText('ตารางแผงตลาดเช้า', 12, 22);
      c.strokeStyle = 'rgba(42,30,22,.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(10, 46 + i * 24); c.lineTo(w - 90, 46 + i * 24); c.stroke(); } for (let x of [70, 150]) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 166); c.stroke(); }
      c.fillStyle = 'rgba(244,167,44,.5)'; c.fillRect(10, 94, w - 100, 24); c.strokeStyle = '#3F7A4F'; c.lineWidth = 5; c.beginPath(); c.arc(270, 70, 26, 0, 7); c.stroke();
      c.fillStyle = '#FFF9EE'; c.fillRect(w - 70, h - 62, 56, 50); c.strokeStyle = '#2A1E16'; c.lineWidth = 4; c.strokeRect(w - 70, h - 62, 56, 50); c.fillStyle = '#2A1E16'; c.font = '900 36px Mali'; c.fillText(tag, w - 55, h - 24); })
    : ['chat', 'sms', 'notice', 'order', 'memo'].includes(kind) ? tex(320, 200, (c, w, h) => {
      const K = { sms: ['#E9F5EC', '#3E8A55', 'ข้อความ'], chat: ['#E9F5EC', '#3E8A55', 'แชท'], notice: ['#FFFDF6', '#2F6F8F', 'ประกาศธนาคาร'], order: ['#FFFDF6', '#4E8FA8', 'คำสั่ง HQ'], memo: ['#FFF1A8', '#C9831A', 'บันทึกจากบอส'] }[kind];
      c.fillStyle = K[0]; c.fillRect(0, 0, w, h); c.fillStyle = K[1]; c.fillRect(0, 0, w, 30); c.fillStyle = '#fff'; c.font = '800 18px Mali'; c.fillText(K[2], 12, 22);
      if (kind === 'chat' || kind === 'sms') { [[14, 44, 190], [14, 84, 230], [14, 124, 150]].forEach(([x, y, ww]) => { c.fillStyle = '#fff'; c.fillRect(x, y, ww, 30); c.fillStyle = 'rgba(42,30,22,.35)'; c.fillRect(x + 10, y + 12, ww - 30, 6); }); }
      else { c.fillStyle = 'rgba(42,30,22,.4)'; for (let i = 0; i < 5; i++) c.fillRect(14, 50 + i * 24, 200 - (i % 2) * 50, 7);
        if (kind !== 'memo') { c.strokeStyle = K[1]; c.lineWidth = 5; c.beginPath(); c.arc(262, 70, 26, 0, 7); c.stroke(); } }
      c.fillStyle = '#FFF9EE'; c.fillRect(w - 70, h - 62, 56, 50); c.strokeStyle = '#2A1E16'; c.lineWidth = 4; c.strokeRect(w - 70, h - 62, 56, 50); c.fillStyle = '#2A1E16'; c.font = '900 36px Mali'; c.fillText(tag, w - 55, h - 24); })
    : cardTex(kind, tag);
  const cardM = (kind, tag) => { const side = M('#E6D9C2'); const top = new THREE.MeshToonMaterial({ map: paperTex(kind, tag), gradientMap: gradTex, emissive: new THREE.Color('#000000') }); return [side, side, top, side, side, side]; };
  const mkCard = (kind, tag, x, z, r) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.01, 0.215), cardM(kind, tag)); m.position.set(x, 0.825, z); m.rotation.y = r; m.castShadow = true; g.add(m); m.userData.home = m.position.clone(); return m; };
  const cardA = mkCard('shiny', 'A', 0.02, 0.45, 0.1), cardB = mkCard('old', 'B', 0.44, 0.47, -0.08);
  // the red ink the stamp leaves on a card
  const inks = [], inkTex = tex(400, 180, (c, w, h) => { c.strokeStyle = 'rgba(214,40,40,.9)'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = 'rgba(214,40,40,.92)'; c.font = '900 96px Mali'; c.textAlign = 'center'; c.fillText('ตัวปลอม', w / 2, 126); });
  // our file: a manila folder with a sheet poking out
  const folder = new THREE.Group(); folder.position.set(-0.6, 0.82, 0.22); folder.rotation.y = 0.18; folder.scale.setScalar(1.25); g.add(folder);
  const fM = new THREE.MeshToonMaterial({ color: '#F2B945', gradientMap: gradTex, emissive: new THREE.Color('#000000') });
  const fb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), fM); fb.castShadow = true; folder.add(fb);
  bx(0.34, 0.006, 0.26, 0.02, 0.02, -0.05, '#FFF9EE', folder); bx(0.14, 0.031, 0.05, -0.1, 0.002, -0.16, '#EBC97E', folder);
  const folderLabel = who => tex(300, 100, (c, w, h) => { c.fillStyle = '#5A3E10'; c.font = '800 34px Mali'; c.fillText('แฟ้มของเรา', 12, 44); c.font = '600 26px Mali'; c.fillText(who, 12, 84); });
  const ft = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshBasicMaterial({ map: folderLabel('ยายยูซุ'), transparent: true })); ft.rotation.x = -Math.PI / 2; ft.position.set(0, 0.017, 0.04); folder.add(ft);
  // rubber stamp on an open ink pad (right of the desk)
  const pad = new THREE.Group(); pad.position.set(1.0, 0.82, 0.4); g.add(pad);
  bx(0.3, 0.035, 0.2, 0, 0.018, 0, '#A4A9B4', pad); bx(0.26, 0.01, 0.16, 0, 0.04, 0, '#C9302C', pad); const lid = bx(0.3, 0.012, 0.2, 0, 0.12, -0.12, '#C8CCD4', pad); lid.rotation.x = -1.1;
  /* 28 Nov: invisible box over the ink pad AND the whole stamp, so tapping anywhere on the stamp works (not just the yellow label) */
  const stampHit = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.24), new THREE.MeshBasicMaterial({ visible: false })); stampHit.position.set(0, 0.27, 0); pad.add(stampHit);
  const stamp = new THREE.Group(); stamp.position.set(1.0, 0.86, 0.4); g.add(stamp);
  const sBase = bx(0.22, 0.07, 0.13, 0, 0.035, 0, '#3B2A20', stamp); const sRub = bx(0.2, 0.02, 0.11, 0, -0.005, 0, '#E8463A', stamp);
  const sBand = cy(0.05, 0.05, 0.03, 0, 0.085, 0, '#E0B040', stamp); const sH = cy(0.032, 0.04, 0.16, 0, 0.18, 0, '#A87A50', stamp); const sK = new THREE.Mesh(new THREE.SphereGeometry(0.065, 18, 14), M('#B5835A')); sK.position.y = 0.29; sK.castShadow = true; stamp.add(sK);
  const sLab = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.06), new THREE.MeshBasicMaterial({ map: tex(200, 60, (c, w, h) => { c.fillStyle = '#3B2A20'; c.fillRect(0, 0, w, h); c.fillStyle = '#FF6A5A'; c.font = '900 36px Mali'; c.textAlign = 'center'; c.fillText('ตัวปลอม', w / 2, 44); }) })); sLab.position.set(0, 0.035, 0.066); stamp.add(sLab);
  const stampMats = [sBase, sBand, sH, sK].map(m => m.material);
  // Kapi's things: mug, plant, yuzu ball, desk lamp
  place(g, FD('mug'), { x: -1.05, z: -0.25, y: 0.82, s: 0.55, ry: 0.6 });
  place(g, 'assets/forest/plant.glb', { x: 1.3, z: 0.25, y: 0.82, s: 0.5 });
  place(g, FD('orange'), { x: 0.62, z: 0.08, y: 0.82, s: 0.6 });
  { const L = new THREE.Group(); L.position.set(-1.25, 0.82, -0.05); L.rotation.y = Math.PI; g.add(L); cy(0.12, 0.14, 0.04, 0, 0.02, 0, PAL.teal, L); const arm = cy(0.02, 0.02, 0.55, 0, 0.3, 0, '#4E8FA8', L, 8); arm.rotation.z = 0.25; const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 18, 1, true), new THREE.MeshToonMaterial({ color: PAL.teal, gradientMap: gradTex, side: THREE.DoubleSide })); shade.position.set(-0.12, 0.6, 0.02); shade.rotation.z = 0.6; L.add(shade);
    const pl = new THREE.PointLight('#FFD08A', 3, 3.5); pl.position.set(-0.3, 0.45, 0.2); L.add(pl); }
  // the intercom on the left wall: speaker grille and a light that glows while the boss talks
  const ic = new THREE.Group(); ic.position.set(-1.68, 1.25, 0.55); ic.rotation.y = Math.PI / 2; g.add(ic);
  bx(0.34, 0.46, 0.06, 0, 0, 0, '#4E8FA8', ic); bx(0.26, 0.2, 0.02, 0, 0.06, 0.035, '#2F6176', ic);
  for (let i = 0; i < 5; i++) bx(0.22, 0.015, 0.01, 0, 0.0 + i * 0.035, 0.047, '#9FD3E8', ic);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: '#2F5040' })); led.position.set(0.11, -0.16, 0.04); ic.add(led);
  const icl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.06), new THREE.MeshBasicMaterial({ map: tex(300, 60, (c, w, h) => { c.fillStyle = '#FFF9EE'; c.font = '700 30px Mali'; c.textAlign = 'center'; c.fillText('อินเตอร์คอม', w / 2, 42); }), transparent: true })); icl.position.set(0, -0.12, 0.04); ic.add(icl);
  // CCTV camera at the booth window (outside), looking at whoever stands there
  const ccCam = new THREE.PerspectiveCamera(46, 2, 0.3, 80); ccCam.position.set(2.25, 1.45, -17.3); ccCam.lookAt(2.25, 1.3, -15.2);
  // view camera: Kapi's seat, looking down at the desk and the monitor (like the Game 1 laptop shot)
  const view = { pos: new THREE.Vector3(IN.x, 1.72, IN.z + 1.75), look: new THREE.Vector3(IN.x, 1.18, IN.z - 0.55) };
  let on = false, t0 = 0;
  const glowOn = new Set();
  const haloTex = tex(128, 128, (c, w, h) => { const r = c.createRadialGradient(64, 64, 20, 64, 64, 64); r.addColorStop(0, 'rgba(255,220,90,1)'); r.addColorStop(.55, 'rgba(255,214,90,.75)'); r.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); });
  const halo = (o, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.y = -0.008; o.add(m); o.userData.halo = m; };
  const setGlow = (obj, yes) => { yes ? glowOn.add(obj) : glowOn.delete(obj); if (!yes) { if (obj.userData.halo) obj.userData.halo.material.opacity = 0; const ms = Array.isArray(obj.material) ? obj.material : [obj.material]; ms.forEach(m => m.emissive && m.emissive.set('#000')); } };
  animated.push((t, dt) => {
    if (!on) return;
    // the window looks straight out: Kapi's own head and the booth's glass shell are not in the way
    const hid = [...cpStage.kiosk, player].filter(o => o.visible); hid.forEach(o => o.visible = false);
    renderer.setRenderTarget(rt); renderer.render(scene, ccCam); renderer.setRenderTarget(null);
    hid.forEach(o => o.visible = true);
    const k = 0.18 + Math.sin(t * 4) * 0.12;
    glowOn.forEach(o => { if (o.userData.halo) o.userData.halo.material.opacity = 0.55 + Math.sin(t * 4) * 0.35; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.emissive && m.emissive.setRGB(k * 0.6, k * 0.5, 0)); });
    if (booth3.stampReady) { stamp.position.y = 0.86 + Math.abs(Math.sin(t * 3)) * 0.04; }
  });
  halo(cardA, 0.62, 0.44); halo(cardB, 0.62, 0.44); halo(fb, 0.7, 0.56);
  return {
    g, crt, tv, screen, cardA, cardB, folder: fb, stamp, pad, stampHit, led, ccCam, view, setGlow, stampReady: false,
    stampMats, setStampOff(off) { stampMats.forEach((m, i) => m.color.set(off ? ['#6A6470', '#9A96A0', '#8A8690', '#8A8690'][i] : ['#3B2A20', '#E0B040', '#A87A50', '#B5835A'][i])); },
    start() { on = true; g.visible = true; }, stop() { on = false; g.visible = false; },
    // swap what lies on the desk for the next case
    ink(card) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.09), new THREE.MeshBasicMaterial({ map: inkTex, transparent: true, depthWrite: false }));
      m.rotation.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.5); m.position.y = 0.0065; card.add(m); inks.push(m); },
    setCase(kA, kB, who) { inks.splice(0).forEach(m => m.parent && m.parent.remove(m)); cardA.material = cardM(kA, 'A'); cardB.material = cardM(kB, 'B'); ft.material.map = folderLabel(who); ft.material.needsUpdate = true; },
  };
})();
const glassify = o => { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; } }); return o; };
const opac = (o, a) => o.traverse(m => { if (m.isMesh && m.material) m.material.opacity = a; });
const purple = o => o.traverse(m => { if (m.isMesh && m.material && m.material.color) { m.material.color.lerp(new THREE.Color('#9F7BFF'), 0.4); if (m.material.emissive) m.material.emissive.set('#2A1460'); } });
const wristband = o => { const h = o.userData.height || 1.2; const r = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.045, 8, 28), new THREE.MeshBasicMaterial({ color: '#5BE38A' })); r.rotation.x = Math.PI / 2; r.position.y = h * 0.38; o.add(r); return r; };
// camera for the checkpoint: the 3D scene sits in the strip above the desk
const cpCam = (strip = true) => { camera.position.set(6.2, 4.4, -7.4); camera.lookAt(-0.2, 0.7, -14.6); if (strip) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.33, innerWidth, innerHeight); else camera.clearViewOffset(); };

// ================= Game 3 cases (v2, PISA Evaluate) =================
// Both people always hold the SAME kind of paper, and both papers look believable.
// The real person's paper has a harmless oddity (old, expired, a typo, a stain), so "messy" never means "fake".
// The giveaway is the SOURCE (who issued it), its PURPOSE, or a CLASH with a trusted source, found by comparing papers.
// After stamping the clone, the player answers a question with tempting wrong answers (like PISA distractors),
// then supports it with evidence: one line from the clone's paper + the line it clashes with in another paper.
// Fields: kinds (3D paper look), docs (A, B, F = our file), notes (boss / Kapi lines per paper), question {t, opts, ok},
// vs (which paper the evidence is compared with), pairs ([clone line, other line] combos that count), hint {face, q, ev}.

// ---------- case 1: Grandma Yuzu (worked example). Who issued it? About 200 words ----------
const CP_YUZU = {
  id: 'yuzu', name: 'ยายยูซุ', look: 'yuzu', kinds: { A: 'idc', B: 'idc' }, clone: 'A', vs: 'F',
  arrive: [{ text: 'ยายยูซุสองคน เดินมาที่หน้าต่างพร้อมกัน ยิ้มเหมือนกัน ถือบัตรแบบเดียวกัน' }, { who: 'cA', text: 'หลานคาปี้ ยายเพิ่งต่ออายุบัตรมาเมื่อหัวค่ำนี้เอง บัตรใหม่เอี่ยมเลย', mood: 'happy' }, { who: 'cB', text: 'บัตรยายหมดอายุไปแล้วจ้ะ ยังไม่ว่างไปต่อ แต่นี่บัตรยายจริง ๆ นะ', mood: 'worried' }],
  docs: {
    A: `<div class="cpd idc"><div class="cpd-h">บัตรประจำตัวชาวบ้าน · ตำบลบึงคาปี้</div><div class="cpd-who">บัตรของ ยูซุ A</div><div class="cphoto"></div>
      <p class="ln" data-k="a_name">ชื่อ: นางยูซุ ใจดี · เกิด 4 ก.พ. 2491</p>
      <p class="ln" data-k="a_addr">ที่อยู่: บ้านเลขที่ 7 หมู่ 3 บึงคาปี้</p>
      <p class="ln" data-k="a_date">ออกบัตร: 26 พ.ย. 2569 · หมดอายุ: 25 พ.ย. 2577</p>
      <p class="ln" data-k="a_by">ออกโดย: ศูนย์ต่ออายุบัตรออนไลน์บึงคาปี้ (ทำบัตรใหม่ได้ใน 5 นาที)</p>
      <p class="ln fine" data-k="a_note">บัตรนี้ใช้แทนบัตรเดิมได้ทันที</p></div>`,
    B: `<div class="cpd idc"><div class="cpd-h">บัตรประจำตัวชาวบ้าน · ตำบลบึงคาปี้</div><div class="cpd-who">บัตรของ ยูซุ B</div><div class="cphoto"></div>
      <p class="ln" data-k="b_name">ชื่อ: นางยูซุ ใจดี · เกิด 4 ก.พ. 2491</p>
      <p class="ln" data-k="b_addr">ที่อยู่: บ้านเลขที่ 7 หมู่ 3 บึงคาปี้</p>
      <p class="ln" data-k="b_date">ออกบัตร: 3 มี.ค. 2561 · หมดอายุ: 2 มี.ค. 2569</p>
      <p class="ln" data-k="b_by">ออกโดย: ที่ทำการหมู่บ้านบึงคาปี้ · ลงชื่อ ผู้ใหญ่บ้าน</p></div>`,
    F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · บันทึกโดยฝ่ายทะเบียน อัปเดต 25 พ.ย. 2569</div>
      <p class="ln" data-k="f_1">ยายยูซุ อาศัยอยู่บ้านเลขที่ 7 หมู่ 3 มากว่า 40 ปี</p>
      <p class="ln" data-k="f_2">บัตรประจำตัว: ออกโดยที่ทำการหมู่บ้าน 3 มี.ค. 2561 หมดอายุแล้ว นัดไปต่ออายุที่ที่ทำการหมู่บ้านวันที่ 1 ธ.ค.</p>
      <p class="ln" data-k="f_3">หมายเหตุ: บัตรประจำตัวทำออนไลน์ไม่ได้ ต้องไปทำด้วยตัวเองที่ที่ทำการหมู่บ้านเท่านั้น</p>
      <p class="ln" data-k="f_4">25 พ.ย.: ยายแจ้งว่ามีเบอร์แปลกส่งรูปกระต่ายน่ารักมาให้</p></div>`,
  },
  // worked example: the boss thinks out loud, but about the SOURCE, not the looks
  notes: {
    A: [{ t: 'ใบนี้ใหม่เอี่ยม ออกวันนี้เอง... แต่ใหม่กว่า ไม่ได้แปลว่าจริงกว่านะ', hl: ['a_date'] }, { t: 'ข้อแรกที่ผมถามเสมอ: ใครเป็นคนออกบัตร? ศูนย์ต่ออายุบัตรออนไลน์... จำชื่อนี้ไว้ก่อน', hl: ['a_by'] }],
    B: [{ t: 'ใบนี้หมดอายุแล้ว ดูแย่กว่า... แต่หมดอายุ ไม่ได้แปลว่าปลอม', hl: ['b_date'] }, { t: 'ออกโดยที่ทำการหมู่บ้าน มีผู้ใหญ่บ้านลงชื่อ จำไว้เหมือนกัน', hl: ['b_by'] }],
    F: [{ t: 'ทีนี้เทียบกับแฟ้มของเรา... แฟ้มบอกว่าบัตรทำได้ที่ไหน?', hl: ['f_3'] }, { t: 'ทำออนไลน์ไม่ได้... แล้วบัตรใบไหนบอกว่าทำออนไลน์ล่ะ?', hl: ['f_3', 'a_by'] }],
  },
  qwhy: ['ใหม่หรือเก่า ไม่ได้บอกว่าจริงหรือปลอม บัตรจริงก็ใหม่ได้', null, 'ประโยคนี้แค่ฟังดูน่าสงสัย ยังไม่ใช่หลักฐาน ลองเทียบกับแฟ้ม', 'ลองอ่านอีกที ชื่อและที่อยู่ตรงกับแฟ้มทุกตัวเลย'], question: { t: 'ทำไมบัตรของยูซุ A ถึงเชื่อไม่ได้?', ok: 1, opts: ['เพราะบัตรเพิ่งออกวันนี้ ใหม่เกินกว่าจะเชื่อได้', 'เพราะแฟ้มบอกว่าบัตรทำออนไลน์ไม่ได้ แต่ใบนี้ออกออนไลน์', 'เพราะบัตรเขียนว่าใช้แทนบัตรเดิมได้ทันที', 'เพราะชื่อและที่อยู่ในบัตร ไม่ตรงกับแฟ้มของเรา'] },
  qtrap: ['new', null, 'claim', 'misread'],
  pairs: [['a_by', 'f_3']],
  hint: { face: 'เดี๋ยว! อย่าดูแค่ว่าบัตรใหม่หรือเก่า ดูว่าใครออกบัตร แล้วเทียบกับแฟ้มเรา', q: 'เดี๋ยว! ใหม่หรือเก่าไม่ใช่เหตุผล เหตุผลคือ "ใครเป็นคนออก"', ev: 'หาบรรทัดในบัตรที่ขัดกับแฟ้ม เช่น บรรทัดที่บอกว่าใครออกบัตร' },
  notif: ['ธนาคารบึงคาปี้', 'บัญชีของยายยูซุ ถูกเข้าใช้จากอุปกรณ์ใหม่'], cry: 'คาปี้! ยายเองนะ! ปล่อยยายออกไป!',
  caught: 'ตรา "ตัวปลอม" ส่งสัญญาณไปที่กรง... ยายยูซุ (A) ช็อตเป็นพิกเซลสีม่วง แล้วถูกดูดเข้ากรงไฟร์วอลล์', thanks: 'ขอบใจนะหลาน ยายนึกว่าบัตรหมดอายุแล้วจะไม่มีใครเชื่อซะอีก',
  after: [{ who: 'boss', text: 'ดูแค่ใหม่หรือเก่า สวยหรือยับ ไม่ได้ ต้องดูว่าใครออก แล้วตรงกับแหล่งที่เชื่อได้ไหม', mood: 'happy' }],
};

// ---------- case 2: Mama Manao. Source: two market stall permits; who can really issue one? ----------
const CP_MANAO = {
  id: 'manao', name: 'แม่มะนาว', look: 'manao', kinds: { A: 'permit', B: 'permit' }, clone: 'B', vs: 'F',
  arrive: [
    { text: 'คนต่อไป... แม่มะนาวสองคน ต่างคนต่างยื่นใบอนุญาตขายของในตลาด' },
    { who: 'cB', text: 'คาปี้ ใบเก่าแม่หาย เลยต่อใบใหม่ทางออนไลน์เมื่อกี้เอง ใช้แทนได้เลยนะ', mood: 'happy' },
    { who: 'cA', text: 'ใบของแม่เปื้อนแกงไปหน่อย แต่คุณสมศรีเซ็นให้กับมือเลยนะ', mood: 'worried' },
  ],
  docs: {
    A: `<div class="cpd idc permit"><div class="cpd-h">ใบอนุญาตขายของ · ตลาดเช้าบึงคาปี้</div><div class="cpd-who">ใบของ แม่มะนาว A</div><div class="cphoto"></div>
      <p class="ln" data-k="a_name">ชื่อ: แม่มะนาว · แผงที่ 12 (เขียนด้วยปากกา)</p>
      <p class="ln" data-k="a_what">ขาย: แกงถุง ข้าวแกง · เปิด 05:00 ถึง 10:00</p>
      <p class="ln" data-k="a_by">ออกโดย: คุณสมศรี หัวหน้าตลาดเช้า · ลงชื่อด้วยลายมือ</p>
      <p class="ln" data-k="a_rule">เงื่อนไข: ต่อใบอนุญาตทุกปี กับหัวหน้าตลาดที่ห้องตลาด</p>
      <p class="ln fine" data-k="a_note">(มีคราบแกงเปื้อนที่มุมบัตร)</p></div>`,
    B: `<div class="cpd idc permit"><div class="cpd-h">ใบอนุญาตขายของ · ตลาดเช้าบึงคาปี้</div><div class="cpd-who">ใบของ แม่มะนาว B</div><div class="cphoto"></div>
      <p class="ln" data-k="b_name">ชื่อ: แม่มะนาว · แผงที่ 12</p>
      <p class="ln" data-k="b_what">ขาย: แกงถุง ข้าวแกง · เปิด 05:00 ถึง 10:00</p>
      <p class="ln" data-k="b_by">ออกโดย: ระบบตลาดเช้าออนไลน์ · อนุมัติอัตโนมัติ 26 พ.ย. 21:58</p>
      <p class="ln" data-k="b_rule">เงื่อนไข: ต่ออายุออนไลน์ได้ตลอด 24 ชม. ที่ market-renew.co</p>
      <p class="ln fine" data-k="b_note">ใบนี้ใช้แทนใบเดิมได้ทันที ใบเก่าถือเป็นโมฆะ</p></div>`,
    F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · อัปเดต 26 พ.ย. 2569</div>
      <p class="ln" data-k="f_1">แม่มะนาว ขายแกงที่ตลาดเช้ามา 15 ปี แผง 12 เปิด 05:00 ถึง 10:00</p>
      <p class="ln" data-k="f_2">ใบอนุญาตขายของ ออกโดยคุณสมศรีเท่านั้น แม่ค้าต้องมาลงชื่อต่อหน้าที่ห้องตลาด</p>
      <p class="ln" data-k="f_3">26 พ.ย. 21:30: คุณสมศรีโทรแจ้งว่ามีลิงก์ "ต่อใบอนุญาตออนไลน์" ปลอม ส่งในกลุ่มแม่ค้า</p>
      <p class="ln" data-k="f_4">25 พ.ย.: คุณสมศรียืนยันกับเราว่าแม่มะนาวเปิดแผงครบทุกวัน</p></div>`,
  },
  notes: {
    A: [{ t: 'ใบนี้เปื้อนแกง... เปื้อนไม่ได้แปลว่าปลอม ใครออกให้?' }],
    B: [{ t: 'ใบนี้สะอาดเอี่ยม... ใครออกให้? แล้วต่ออายุยังไง?' }],
    F: [{ t: 'แฟ้มบอกว่าใบอนุญาตออกได้ทางไหน? แล้วคืนนี้คุณสมศรีโทรมาแจ้งอะไร?' }],
  },
  qwhy: ['สะอาดหรือเปื้อน ไม่ได้บอกว่าจริงหรือปลอม', null, 'ประโยคนี้แค่ฟังดูน่าสงสัย ยังไม่ใช่หลักฐาน ลองเทียบกับแฟ้ม', 'ลองอ่านอีกที เวลาเปิดแผงตรงกับแฟ้มทุกตัว'],
  question: { t: 'ทำไมใบอนุญาตของแม่มะนาว B ถึงเชื่อไม่ได้?', ok: 1, opts: ['เพราะใบสะอาดเกินไป ไม่มีคราบแกงเลยสักนิด', 'เพราะออกทางออนไลน์ แต่แฟ้มบอกว่าต้องลงชื่อต่อหน้า', 'เพราะเขียนว่าใบเก่าใช้ไม่ได้แล้วทันที', 'เพราะเวลาเปิดแผงไม่ตรงกับแฟ้มของเรา'] },
  qtrap: ['look', null, 'claim', 'misread'],
  pairs: [['b_by', 'f_2'], ['b_rule', 'f_2'], ['b_rule', 'f_3'], ['b_by', 'f_3']],
  hint: { face: 'ใบอนุญาตใครออกให้? ออกทางไหน? เทียบกับแฟ้มสิ', q: 'สะอาดหรือเปื้อน ไม่ใช่เหตุผล ดูว่าใครออก และออกทางไหน', ev: 'หาบรรทัดว่าใครออกบัตร หรือวิธีต่ออายุ แล้วหาบรรทัดในแฟ้มที่ขัดกัน' },
  notif: ['กลุ่มแชทหมู่บ้าน', 'แม่มะนาวตัวจริงถูกขังแทน ตัวปลอมได้แผง 12 ไป'], cry: 'คาปี้! แม่เองนะ! ใบนั่นมันปลอม!',
  caught: 'ตรา "ตัวปลอม" ส่งสัญญาณไปที่กรง... แม่มะนาว (B) ช็อตเป็นพิกเซลสีม่วง แล้วถูกดูดเข้ากรงไฟร์วอลล์', thanks: 'ขอบใจนะคาปี้ พรุ่งนี้มากินแกงที่แผงแม่นะ แม่เลี้ยงเอง',
  after: [{ who: 'boss', text: 'ใบที่ดูสะอาดกว่า ไม่ได้แปลว่าจริงกว่า ถ้าออกจากที่ที่ออกให้ไม่ได้จริง ก็เชื่อไม่ได้', mood: 'think' }],
};

// ---------- case 3: Baramee the bank teller. Purpose: two "bank" text messages, about 300 words. The boss lets Kapi try alone ----------
const CP_BARAMI = {
  id: 'barami', name: 'พี่บารมี', look: 'barami', kinds: { A: 'sms', B: 'sms' }, clone: 'A', vs: 'F',
  arrive: [
    { text: 'คนต่อไป... พี่บารมีสองคน ในชุดพนักงานธนาคาร ต่างคนต่างยื่นมือถือมาให้ดู' },
    { who: 'cA', text: 'คาปี้ ธนาคารส่งข้อความนี้มา พี่กำลังช่วยลูกค้าย้ายเงินไปที่ปลอดภัยอยู่', mood: 'neutral' },
    { who: 'cB', text: 'ข้อความจากธนาคารคือใบนี้ต่างหาก พี่ไม่เคยให้ใครโอนเงินเลย', mood: 'worried' },
  ],
  docs: {
    A: `<div class="cpd sms"><div class="cpd-h">ข้อความ</div><div class="cpd-who">มือถือของ พี่บารมี A</div>
      <p class="ln meta" data-k="a_from">จาก: BKBank-Help · 096-555-7777</p>
      <p class="ln meta" data-k="a_time">26 พ.ย. 21:52</p>
      <p class="ln cbub" data-k="a_1">เรียนลูกค้าธนาคารบึงคาปี้ ระบบตรวจพบความผิดปกติ บัญชีของท่านจะถูกระงับถาวรภายในคืนนี้</p>
      <p class="ln cbub" data-k="a_2">เพื่อความปลอดภัย พนักงานของเรา คุณบารมี จะช่วยย้ายเงินของท่านไปยังบัญชีพักเงินชั่วคราวของธนาคาร</p>
      <p class="ln cbub" data-k="a_3">กรุณาโอนเงินไปที่ 123-4-56789 (บัญชีพักเงิน) ภายใน 1 ชั่วโมง แล้วส่งสลิปกลับมาที่เบอร์นี้</p>
      <p class="ln cbub" data-k="a_4">ขออภัยในความไม่สะดวก ธนาคารบึงคาปี้</p></div>`,
    B: `<div class="cpd sms"><div class="cpd-h">ข้อความ</div><div class="cpd-who">มือถือของ พี่บารมี B</div>
      <p class="ln meta" data-k="b_from">จาก: ธนาคารบึงคาปี้ · 02-123-4567</p>
      <p class="ln meta" data-k="b_time">26 พ.ย. 21:48</p>
      <p class="ln cbub" data-k="b_1">ประกาศ: ตามคำสั่ง Anti-Fraud Org บัญชีทุกบัญชีในหมู่บ้านถูกพักไว้ชั่วคราว เงินของท่านยังปลอดภัยอยู่ครบ</p>
      <p class="ln cbub" data-k="b_2">ธนาคารไม่มีบัญชีพักเงิน และพนักงานจะไม่ขอให้ท่านโอนเงินผ่านข้อความหรือโทรศัพท์</p>
      <p class="ln cbub" data-k="b_3">เมื่อยืนยันตัวตนที่ HQ แล้ว บัญชีจะเปิดใช้ได้ตามปกติค่ะะ</p></div>`,
    F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · อัปเดต 26 พ.ย. 2569</div>
      <p class="ln" data-k="f_1">พี่บารมี พนักงานธนาคารสาขาบึงคาปี้มา 8 ปี</p>
      <p class="ln" data-k="f_2">เบอร์ทางการของธนาคารบึงคาปี้: 02-123-4567 เท่านั้น</p>
      <p class="ln" data-k="f_3">ธนาคารยืนยันกับเรา: ไม่มี "บัญชีพักเงิน" และไม่ย้ายเงินลูกค้าให้ในทุกกรณี</p>
      <p class="ln" data-k="f_4">26 พ.ย. 21:47: HQ ล็อกบัญชีทุกบัญชีในหมู่บ้าน (ไม่ใช่ระงับถาวร)</p></div>`,
  },
  notes: { A: [{ t: 'ข้อความนี้ส่งมาจากเบอร์ไหน? แล้วสุดท้ายมันอยากให้ลูกค้าทำอะไร?' }, { who: 'me', t: 'ข้อความนี้อ้างว่ามาจากธนาคาร...' }], B: [{ t: 'ใบนี้บอกอะไรเรื่องบัญชีพักเงินบ้าง?' }, { who: 'me', t: 'อันนี้ก็อ้างว่ามาจากธนาคาร...' }], F: [{ t: 'แฟ้มบอกว่าเบอร์จริงของธนาคารคือเบอร์ไหน? ธนาคารมีบัญชีพักเงินไหม?' }] },
  qwhy: ['ข้อความบอกแบบนั้น แต่แฟ้มบอกว่าล็อกแค่ชั่วคราว แล้วสุดท้ายมันอยากให้ทำอะไร?', 'นั่นคือสิ่งที่ข้อความอ้าง ไม่ใช่สิ่งที่มันทำจริง เงินจะไปที่ไหน?', 'ชื่อคุณบารมีถูกใช้เพื่อให้ดูน่าเชื่อ ไม่ใช่จุดประสงค์หลัก', null], question: { t: 'ข้อความในมือถือของพี่บารมี A เขียนขึ้นมาเพื่ออะไร?', ok: 3, opts: ['เพื่อแจ้งลูกค้าว่าบัญชีจะถูกระงับภายในคืนนี้', 'เพื่อช่วยย้ายเงินของลูกค้าไปไว้ในที่ปลอดภัย', 'เพื่อแนะนำให้ลูกค้ารู้จักพนักงานชื่อคุณบารมี', 'เพื่อเร่งให้ลูกค้าโอนเงินเข้าบัญชีที่ธนาคารไม่มี'] },
  qtrap: ['claim', 'claim', 'claim', null],
  pairs: [['a_3', 'f_3'], ['a_2', 'f_3']],
  hint: { face: 'เดี๋ยว! ข้อความทั้งสองอ้างว่ามาจากธนาคาร เทียบเบอร์ผู้ส่งกับแฟ้มเราสิ', q: 'อย่าเชื่อสิ่งที่ข้อความบอกว่าตัวเองทำ ดูว่าสุดท้ายมันอยากให้เราทำอะไร', ev: 'ข้อความกดดันน่าสงสัย แต่หาบรรทัดที่ขัดกับแฟ้มของเราสิ' },
  hintWho: 'boss',
  notif: ['ธนาคารบึงคาปี้', 'มีคนโอนเงินออก 12 บัญชี เข้าบัญชี 123-4-56789'], cry: 'คาปี้! พี่เองนะ! พี่ไม่เคยให้ใครโอนเงินเลย!',
  caught: 'กรงช็อต... แต่พี่บารมี (A) กระชากตัวหลุดก่อนจะถูกดูดเข้าไป แล้ววิ่งหนี!', thanks: 'ขอบใจมากคาปี้... ระวังตัวด้วยนะ มันยังอยู่ข้างนอกนั่น',
  runs: 1, runTxt: 'กรงช็อต... แต่พี่บารมี (A) กระชากตัวหลุดก่อนจะถูกดูดเข้าไป แล้ววิ่งหนี!', after: [],
};

// ---------- case 4: the finale. Two Mr. Monkeys come back out of the dark, two HQ orders that clash, about 380 words ----------
const CP_BOSS = {
  id: 'boss', name: 'Mr. Monkey', look: 'boss', kinds: { A: 'order', B: 'order' }, clone: 'B', vs: 'F', fromDark: 1,
  arrive: [
    { text: 'เสียงฝีเท้าดังมาจากความมืด... สองคู่' },
    { text: 'Mr. Monkey สองคน เดินกลับมาที่หน้าต่างพร้อมกัน ตัวเปียกฝนทั้งคู่' },
    { who: 'cA', text: 'คาปี้! ผมจับมันได้แล้ว แต่ในความมืด มันกลายร่างเป็นผม! อย่าเชื่อมัน ทำตามคำสั่งที่ผมออกไว้', mood: 'surprised', emo: '!' },
    { who: 'cB', text: 'ไม่ ๆ ผมต่างหากที่จับมันได้! คนนั้นแหละตัวปลอม ผมเพิ่งออกคำสั่งใหม่ อ่านดูสิ', mood: 'worried' },
    { who: 'me', text: 'บอสสองคน... คราวนี้ไม่มีใครช่วยแล้ว ต้องคิดเอง', mood: 'think' },
  ],
  docs: {
    A: `<div class="cpd order"><div class="cpd-h">คำสั่ง Anti-Fraud Org ที่ 12/2569</div><div class="cpd-who">กระดาษของ Mr. Monkey A (มีคราบกาแฟ)</div>
      <p class="ln" data-k="a_time">ออกเมื่อ 26 พ.ย. 2569 เวลา 21:45 · ประกาศต่อหน้าทีม</p>
      <p class="ln" data-k="a_1">ข้อ 1: เปิดด่านตรวจหน้า HQ จนกว่าจะตรวจครบทุกคนในแถว</p>
      <p class="ln" data-k="a_2">ข้อ 2: ห้ามประทับตรา "ตัวจริง" ให้ใคร โดยไม่ตรวจเอกสาร</p>
      <p class="ln" data-k="a_3">ข้อ 3: ถ้าหัวหน้าต้องออกนอกด่าน ให้คาปี้ตรวจต่อเอง และห้ามรับคำสั่งใหม่ผ่านกระดาษ</p>
      <p class="ln" data-k="a_sign">ลงนาม: (ลายมือ) ม. ในวงกลม</p><div class="pstamp">HQ<br>ANTI-FRAUD</div></div>`,
    B: `<div class="cpd order"><div class="cpd-h">คำสั่ง Anti-Fraud Org ที่ 13/2569</div><div class="cpd-who">กระดาษของ Mr. Monkey B</div>
      <p class="ln" data-k="b_time">ออกเมื่อ 26 พ.ย. 2569 เวลา 23:40</p>
      <p class="ln" data-k="b_1">ข้อ 1: ยกเลิกคำสั่งที่ 12 ทั้งหมด</p>
      <p class="ln" data-k="b_2">ข้อ 2: ปิดด่านทันที และประทับตรา "ตัวจริง" ให้ทุกคนที่เหลือในแถว เพื่อปลดล็อกบัญชีให้เร็วที่สุด</p>
      <p class="ln" data-k="b_3">ข้อ 3: ส่งตราประทับให้ผู้ถือคำสั่งนี้เก็บรักษา</p>
      <p class="ln" data-k="b_sign">ลงนาม: Mr. Monkey (พิมพ์)</p><div class="pstamp">HQ<br>ANTI-FRAUD</div></div>`,
    F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · บันทึกโดยฝ่ายทะเบียน</div>
      <p class="ln" data-k="f_1">Mr. Monkey ลงนามด้วยลายมือ "ม." ในวงกลมเสมอ ไม่เคยใช้ชื่อพิมพ์</p>
      <p class="ln" data-k="f_2">คืนนี้ (26 พ.ย.) ฝ่ายทะเบียนบันทึกคำสั่งไว้ 1 ฉบับ: คำสั่งที่ 12 เวลา 21:45</p>
      <p class="ln" data-k="f_3">ทุกคำสั่งต้องประกาศต่อหน้าทีม และลงทะเบียนก่อนใช้</p></div>`,
  },
  // Kapi's inner monologue: each thought stops halfway and the player picks how it ends
  notes: {
    B: [{ who: 'me', t: 'คำสั่งที่ 13 บอกให้ยกเลิกคำสั่งที่ 12... แต่แฟ้มบอกว่าคืนนี้มีคำสั่งลงทะเบียนแค่ฉบับเดียว แปลว่า', choose: ['คำสั่งที่ 13 ไม่ได้ผ่านฝ่ายทะเบียน น่าสงสัยมาก', 'คงเพิ่งออก ฝ่ายทะเบียนยังไม่ทันลง ไม่เป็นไร'], ok: 0, hl: ['b_1'] },
        { who: 'me', t: 'ข้อ 3 ให้ส่งตราประทับให้คนถือคำสั่ง... เขียนมาเพื่ออะไร?', choose: ['เพื่อเอาตรา "ตัวจริง" ไปใช้เอง', 'เพื่อเก็บตราไว้ให้ปลอดภัย'], ok: 0, hl: ['b_3'] }],
    A: [{ who: 'me', t: 'คำสั่งที่ 12 ข้อ 3 บอกว่า ถ้าบอสออกนอกด่าน ห้ามรับคำสั่งใหม่ผ่านกระดาษ... บอสเพิ่งกลับมาจากข้างนอก ถ้าอย่างนั้น', choose: ['กระดาษคำสั่งใหม่ไม่ควรเชื่อ', 'ต้องทำตามกระดาษที่ใหม่กว่า'], ok: 0, hl: ['a_3'] }],
    F: [{ who: 'me', t: 'บอสลงนามด้วยลายมือเสมอ... แล้วใบไหนลงชื่อแบบพิมพ์?', choose: ['ใบที่ลงชื่อพิมพ์ "Mr. Monkey (พิมพ์)"', 'ใบที่ลงลายมือ "ม." ในวงกลม'], ok: 0, hl: ['f_1'] }],   /* 28 Nov: answers are the signatures, not order numbers */
  },
  open: { who: 'me', t: 'ไม่มีใครช่วยแล้ว... อ่านเอง คิดเอง' }, proofLine: { who: 'me', t: 'ตัวปลอม... ทีนี้ต้องพิสูจน์ให้ได้' }, hintWho: 'me',
  qwhy: ['ใหม่กว่าไม่ได้แปลว่าจริงกว่า โดยเฉพาะเมื่อมันไม่มีในแฟ้ม', null, 'ทั้งสองใบมีตรา HQ เหมือนกัน ตราจึงตัดสินไม่ได้', 'คราบกาแฟไม่ได้พิสูจน์อะไร ใครก็ทำเปื้อนได้'], question: { t: 'สองคำสั่งขัดกัน คาปี้ควรเชื่อคำสั่งไหน เพราะอะไร?', ok: 1, opts: ['คำสั่งที่ 13 เพราะออกทีหลัง จึงมาแทนคำสั่งเก่า', 'คำสั่งที่ 12 เพราะเป็นฉบับเดียวที่ลงทะเบียนในแฟ้ม', 'คำสั่งที่ 13 เพราะมีตรา HQ และชื่อ Mr. Monkey', 'คำสั่งที่ 12 เพราะมีคราบกาแฟของบอสติดอยู่'] },
  qtrap: ['new', null, 'stamp', 'look'],
  pairs: [['b_1', 'f_2'], ['b_time', 'f_2'], ['b_sign', 'f_1']],
  hint: { face: 'เดี๋ยวนะ... ทั้งสองใบมีตรา HQ เหมือนกัน ลองเทียบลายเซ็นกับการลงทะเบียนในแฟ้มอีกที', q: 'ใหม่กว่าหรือมีตรา ไม่ได้แปลว่าจริง ต้องดูว่าตรงกับแฟ้มไหม', ev: 'หาบรรทัดในคำสั่งที่ 13 ที่ขัดกับแฟ้มของเรา' },
  notif: ['Anti-Fraud Org', 'ด่านปิดแล้ว ตัวปลอมทั้งแถวได้ตรา "ตัวจริง" ไปหมด'], cry: 'คาปี้! ผมเอง! ดูลายเซ็นผมสิ!',
  caught: 'ตรา "ตัวปลอม" ส่งสัญญาณไปที่กรง... Mr. Monkey (B) ช็อตเป็นพิกเซลสีม่วง แล้วถูกดูดเข้ากรงไฟร์วอลล์',
  thanks: 'เก่งมาก คาปี้ คืนนี้เธอไม่ต้องให้ใครช่วยแล้วจริง ๆ', after: [{ who: 'me', text: 'เพราะฉันอ่านทุกอย่าง เทียบกับแฟ้ม แล้วคิดเองไงล่ะ', mood: 'happy' }],
};
const CP_CASES = [CP_YUZU, CP_MANAO, CP_BARAMI, CP_BOSS];
// ---------- second versions: same skill, different details. Used when a case is failed and restarted ----------
// Only the fields listed here replace the first version; everything else (look, cry, thanks...) is shared.
const CP_ALT = {
  // Yuzu v2: this time the REAL card is the new one, and the OLD-looking card is fake. Tell: who signed it.
  yuzu: {
    clone: 'A', vs: 'F',
    arrive: [{ text: 'ยายยูซุสองคน กลับมาที่หน้าต่างอีกครั้ง คราวนี้ถือบัตรคนละใบกับเมื่อกี้' }, { who: 'cA', text: 'หลานคาปี้ ยายใช้บัตรใบนี้มาหลายปีแล้วจ้ะ ดูสิ เก่าจนขอบลอกแล้ว', mood: 'happy' }, { who: 'cB', text: 'บัตรยายหมดอายุแล้วจ้ะ รูปก็เบลอ ยายขยับตอนถ่าย แต่นี่บัตรยายจริง ๆ นะ', mood: 'worried' }],
    docs: {
      A: `<div class="cpd idc"><div class="cpd-h">บัตรประจำตัวชาวบ้าน · ตำบลบึงคาปี้</div><div class="cpd-who">บัตรของ ยูซุ A</div><div class="cphoto"></div>
        <p class="ln" data-k="a_name">ชื่อ: นางยูซุ ใจดี · เกิด 4 ก.พ. 2491</p>
        <p class="ln" data-k="a_addr">ที่อยู่: บ้านเลขที่ 7 หมู่ 3 บึงคาปี้</p>
        <p class="ln" data-k="a_date">ออกบัตร: 5 มิ.ย. 2563 · หมดอายุ: 4 มิ.ย. 2571</p>
        <p class="ln" data-k="a_by">ออกโดย: ที่ทำการหมู่บ้านบึงคาปี้ · ลงชื่อ ผู้ใหญ่บ้าน สมพงษ์</p></div>`,
      B: `<div class="cpd idc"><div class="cpd-h">บัตรประจำตัวชาวบ้าน · ตำบลบึงคาปี้</div><div class="cpd-who">บัตรของ ยูซุ B</div><div class="cphoto"></div>
        <p class="ln" data-k="b_name">ชื่อ: นางยูซุ ใจดี · เกิด 4 ก.พ. 2491</p>
        <p class="ln" data-k="b_addr">ที่อยู่: บ้านเลขที่ 7 หมู่ 3 บึงคาปี้</p>
        <p class="ln" data-k="b_date">ออกบัตร: 3 มี.ค. 2561 · หมดอายุ: 2 มี.ค. 2569</p>
        <p class="ln" data-k="b_by">ออกโดย: ที่ทำการหมู่บ้านบึงคาปี้ · ลงชื่อ ผู้ใหญ่บ้าน มานพ</p>
        <p class="ln fine" data-k="b_note">หมายเหตุ: รูปถ่ายไม่ชัด ให้ถ่ายใหม่ครั้งหน้า</p></div>`,
      F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · บันทึกโดยฝ่ายทะเบียน อัปเดต 25 พ.ย. 2569</div>
        <p class="ln" data-k="f_1">ยายยูซุ อาศัยอยู่บ้านเลขที่ 7 หมู่ 3 มากว่า 40 ปี</p>
        <p class="ln" data-k="f_2">ผู้ใหญ่บ้านสมพงษ์ เกษียณไปเมื่อปี 2560 ตั้งแต่ปี 2561 ผู้ใหญ่บ้านคือ มานพ</p>
        <p class="ln" data-k="f_3">บัตรของยายยูซุ: ออกโดยที่ทำการหมู่บ้าน 3 มี.ค. 2561 หมดอายุแล้ว นัดต่ออายุวันที่ 1 ธ.ค.</p>
        <p class="ln" data-k="f_4">บัตรทุกใบต้องมีผู้ใหญ่บ้านที่อยู่ในตำแหน่งตอนนั้นลงชื่อ</p></div>`,
    },
    notes: {
      A: [{ t: 'ใบนี้ดูเก่า... แต่เก่ากว่า ไม่ได้แปลว่าจริงกว่านะ', hl: ['a_date'] }, { t: 'ดูชื่อคนลงชื่อไว้ แล้วไปเทียบกับแฟ้ม', hl: ['a_by'] }],
      B: [{ t: 'ใบนี้หมดอายุ แถมรูปเบลอ... ทั้งสองอย่างไม่ได้แปลว่าปลอม', hl: ['b_note'] }, { t: 'ใครลงชื่อในใบนี้?', hl: ['b_by'] }],
      F: [{ t: 'แฟ้มบอกว่าใครเป็นผู้ใหญ่บ้าน ตอนไหนบ้าง?', hl: ['f_2'] }],
    },
    question: { t: 'ทำไมบัตรของยูซุ A ถึงเชื่อไม่ได้?', ok: 2, opts: ['เพราะบัตรเก่าแล้ว ขอบลอกจนดูไม่น่าเชื่อ', 'เพราะรูปถ่ายในบัตรไม่ชัด', 'เพราะคนที่ลงชื่อ เกษียณไปก่อนปีที่ออกบัตรแล้ว', 'เพราะที่อยู่ในบัตรไม่ตรงกับแฟ้มของเรา'] },
    qwhy: ['เก่าหรือใหม่ ไม่ได้บอกว่าจริงหรือปลอม', 'รูปเบลออยู่ในบัตรของ B ต่างหาก และรูปเบลอไม่ได้แปลว่าปลอม', null, 'ลองอ่านอีกที ที่อยู่ตรงกับแฟ้มทุกตัว'],
    qtrap: ['look', 'look', null, 'misread'],
    pairs: [['a_by', 'f_2'], ['a_date', 'f_2'], ['a_by', 'f_4']],
    hint: { face: 'อย่าดูแค่ใหม่หรือเก่า ดูว่าใครลงชื่อ แล้วเทียบกับแฟ้ม', q: 'ใหม่ เก่า หรือรูปเบลอ ไม่ใช่เหตุผล เหตุผลคือ "ใครลงชื่อ"', ev: 'หาบรรทัดชื่อคนลงชื่อ แล้วหาบรรทัดในแฟ้มที่บอกว่าเขาเป็นผู้ใหญ่บ้านตอนไหน' },
    transfer: { t: 'ถ้าเจอเอกสารที่มีลายเซ็นของคนสำคัญ ควรตรวจอะไรก่อน?', ok: 0, opts: ['ตอนนั้นคนนั้นมีหน้าที่ลงชื่อจริงไหม', 'กระดาษดูเก่าหรือใหม่'] },
  },
  // Manao v2: purpose. A copycat page invents a food scare, quoting an official who said the opposite.
  manao: {
    clone: 'A', vs: 'F',
    arrive: [{ text: 'แม่มะนาวสองคน กลับมาอีกครั้ง คราวนี้ทั้งคู่ถือใบอนุญาตที่มีลายเซ็นคุณสมศรี' }, { who: 'cA', text: 'คุณสมศรีเพิ่งเซ็นใบใหม่ให้แม่เมื่อกี้นี้เองนะคาปี้', mood: 'happy' }, { who: 'cB', text: 'ใบของแม่ขาดนิดหน่อย ชื่อก็พิมพ์ผิด แต่ใช้มาทั้งปีแล้ว', mood: 'worried' }],
    docs: {
      A: `<div class="cpd idc permit"><div class="cpd-h">ใบอนุญาตขายของ · ตลาดเช้าบึงคาปี้</div><div class="cpd-who">ใบของ แม่มะนาว A</div><div class="cphoto"></div>
        <p class="ln" data-k="a_name">ชื่อ: แม่มะนาว · แผงที่ 12</p>
        <p class="ln" data-k="a_what">ขาย: แกงถุง ข้าวแกง · เปิด 05:00 ถึง 10:00</p>
        <p class="ln" data-k="a_date">ออกให้เมื่อ: 26 พ.ย. 2569 เวลา 22:40</p>
        <p class="ln" data-k="a_by">ออกโดย: คุณสมศรี หัวหน้าตลาดเช้า · ลงชื่อด้วยลายมือต่อหน้า</p></div>`,
      B: `<div class="cpd idc permit"><div class="cpd-h">ใบอนุญาตขายของ · ตลาดเช้าบึงคาปี้</div><div class="cpd-who">ใบของ แม่มะนาว B</div><div class="cphoto"></div>
        <p class="ln" data-k="b_name">ชื่อ: แม่มะนว · แผงที่ 12</p>
        <p class="ln" data-k="b_what">ขาย: แกงถุง ข้าวแกง · เปิด 05:00 ถึง 10:00</p>
        <p class="ln" data-k="b_date">ออกให้เมื่อ: 15 ม.ค. 2569</p>
        <p class="ln" data-k="b_by">ออกโดย: คุณสมศรี หัวหน้าตลาดเช้า · ลงชื่อด้วยลายมือ</p>
        <p class="ln fine" data-k="b_note">(มุมบัตรขาด)</p></div>`,
      F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · อัปเดต 26 พ.ย. 2569</div>
        <p class="ln" data-k="f_1">แม่มะนาว ขายแกงที่ตลาดเช้ามา 15 ปี แผง 12 เปิด 05:00 ถึง 10:00</p>
        <p class="ln" data-k="f_2">ใบอนุญาตขายของ ออกโดยคุณสมศรีเท่านั้น แม่ค้าต้องมาลงชื่อต่อหน้าที่ห้องตลาด</p>
        <p class="ln" data-k="f_3">คุณสมศรีไปเยี่ยมลูกที่เชียงใหม่ 24 ถึง 28 พ.ย. ไม่อยู่ที่ตลาด</p></div>`,
    },
    notes: {
      A: [{ t: 'ใบนี้มีลายเซ็นคุณสมศรี... ดูว่าเซ็นเมื่อไหร่' }],
      B: [{ t: 'ชื่อพิมพ์ผิด มุมขาด... ทั้งสองอย่างไม่ได้แปลว่าปลอม' }],
      F: [{ t: 'คืนนี้คุณสมศรีอยู่ที่ไหน?' }],
    },
    question: { t: 'ทำไมใบอนุญาตของแม่มะนาว A ถึงเชื่อไม่ได้?', ok: 2, opts: ['เพราะลายเซ็นคุณสมศรีดูสวยเกินไป', 'เพราะชื่อในใบพิมพ์ผิด ไม่ใช่ชื่อจริง', 'เพราะออกคืนนี้ แต่คุณสมศรีไม่อยู่ที่ตลาด', 'เพราะใบนี้เพิ่งออก ใหม่เกินไป'] },
    qwhy: ['ลายมือสวยหรือไม่สวย ตัดสินไม่ได้', 'ชื่อพิมพ์ผิดอยู่ในใบของ B และพิมพ์ผิดไม่ได้แปลว่าปลอม', null, 'ใหม่หรือเก่า ไม่ได้บอกว่าจริงหรือปลอม'],
    qtrap: ['stamp', 'look', null, 'new'],
    pairs: [['a_date', 'f_3'], ['a_by', 'f_3']],
    hint: { face: 'ทั้งสองใบมีลายเซ็นคุณสมศรี ดูว่าเซ็นเมื่อไหร่ แล้วเทียบกับแฟ้ม', q: 'ชื่อพิมพ์ผิดหรือบัตรขาด ไม่ใช่เหตุผล ดูว่าคุณสมศรีเซ็นให้ได้จริงไหม', ev: 'หาบรรทัดวันที่ออกบัตร แล้วหาบรรทัดในแฟ้มที่บอกว่าคุณสมศรีอยู่ที่ไหน' },
    transfer: { t: 'ถ้าเอกสารมีลายเซ็นของคนที่เชื่อได้ ควรเช็กอะไรเพิ่ม?', ok: 0, opts: ['คนนั้นเซ็นให้ได้จริงในวันเวลานั้นไหม', 'ลายเซ็นดูสวยไหม'] },
  },
  barami: {
    clone: 'A', vs: 'F',
    arrive: [{ text: 'พี่บารมีสองคน กลับมาอีกครั้ง ต่างคนต่างยื่นแชทในมือถือมาให้ดู' }, { who: 'cA', text: 'คาปี้ ธนาคารมีวิธีปลดล็อกบัญชีเร็ว ๆ แล้ว พี่กำลังช่วยลูกค้าอยู่', mood: 'neutral' }, { who: 'cB', text: 'อย่าเชื่อนะ ธนาคารไม่เคยขอรหัสใครเลย', mood: 'worried' }],
    docs: {
      A: `<div class="cpd sms"><div class="cpd-h">แชท</div><div class="cpd-who">มือถือของ พี่บารมี A</div>
        <p class="ln meta" data-k="a_from">จาก: ธนาคารบึงคาปี้ (LINE Official) ✓</p>
        <p class="ln meta" data-k="a_time">26 พ.ย. 22:10</p>
        <p class="ln cbub" data-k="a_1">บัญชีของท่านถูกล็อกโดย HQ ท่านสามารถปลดล็อกได้ทันทีโดยไม่ต้องไปที่ HQ</p>
        <p class="ln cbub" data-k="a_2">กดลิงก์ bkbank-unlock.co แล้วกรอกเลขบัญชีและรหัส PIN 6 หลัก</p>
        <p class="ln cbub" data-k="a_3">พนักงานของเรา คุณบารมี ยืนยันว่าวิธีนี้ปลอดภัย 100% สิทธิ์นี้หมดเที่ยงคืนนี้</p></div>`,
      B: `<div class="cpd sms"><div class="cpd-h">แชท</div><div class="cpd-who">มือถือของ พี่บารมี B</div>
        <p class="ln meta" data-k="b_from">จาก: ธนาคารบึงคาปี้ · 02-123-4567</p>
        <p class="ln meta" data-k="b_time">26 พ.ย. 21:50</p>
        <p class="ln cbub" data-k="b_1">บัญชีของท่านถูกพักไว้ชั่วคราว ตามคำสั่ง Anti-Fraud Org เงินของท่านยังอยู่ครบ</p>
        <p class="ln cbub" data-k="b_2">ธนาคารจะไม่ขอรหัส PIN ผ่านลิงก์ แชท หรือโทรศัพท์ไม่ว่ากรณีใด</p>
        <p class="ln cbub" data-k="b_3">โปรดยืนยันตัวตนที่ HQ ด้วยตัวเองเท่านั้นนะคะ ขอบคุณค่า</p></div>`,
      F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · อัปเดต 26 พ.ย. 2569</div>
        <p class="ln" data-k="f_1">พี่บารมี พนักงานธนาคารสาขาบึงคาปี้มา 8 ปี</p>
        <p class="ln" data-k="f_2">ธนาคารบึงคาปี้ติดต่อลูกค้าทาง SMS เบอร์ 02-123-4567 เท่านั้น ไม่มีบัญชี LINE</p>
        <p class="ln" data-k="f_3">ธนาคารยืนยัน: ไม่ขอรหัส PIN จากลูกค้าในทุกกรณี</p>
        <p class="ln" data-k="f_4">บัญชีที่ถูกล็อก ปลดได้ที่ HQ เท่านั้น</p></div>`,
    },
    notes: { A: [{ t: 'แชทนี้ขอให้ลูกค้าทำอะไร? ธนาคารเคยขอแบบนี้ไหม?' }, { who: 'me', t: 'แชทนี้อ้างว่ามาจากธนาคาร มีเครื่องหมายถูกด้วย...' }], B: [{ t: 'ใบนี้พูดเรื่องรหัส PIN ว่ายังไง?' }, { who: 'me', t: 'อันนี้ก็อ้างว่ามาจากธนาคาร...' }], F: [{ t: 'แฟ้มบอกว่าธนาคารติดต่อลูกค้าทางไหน? แล้วปลดล็อกบัญชีได้ที่ไหน?' }] },
    question: { t: 'แชทในมือถือของพี่บารมี A เขียนขึ้นมาเพื่ออะไร?', ok: 0, opts: ['เพื่อหลอกเอารหัส PIN โดยทำเป็นช่วยปลดล็อกบัญชี', 'เพื่อช่วยลูกค้าปลดล็อกบัญชีได้เร็วขึ้น', 'เพื่อบอกลูกค้าว่าธนาคารมีบัญชี LINE แล้ว', 'เพื่อเตือนว่าบัญชีถูก HQ ล็อกไว้'] },
    qwhy: [null, 'นั่นคือสิ่งที่แชทอ้าง แต่แฟ้มบอกว่าปลดได้ที่ HQ เท่านั้น แล้วมันขออะไรจากเรา?', 'แฟ้มบอกว่าธนาคารไม่มีบัญชี LINE เลย', 'มันพูดถึงการล็อกก็จริง แต่สุดท้ายมันอยากให้เราทำอะไร?'],
    qtrap: [null, 'claim', 'claim', 'claim'],
    pairs: [['a_2', 'f_3'], ['a_1', 'f_4']],
    hint: { face: 'แชทไหนขอรหัสเรา? เทียบช่องทางติดต่อกับแฟ้มสิ', q: 'อย่าเชื่อสิ่งที่แชทบอกว่าตัวเองทำ ดูว่าสุดท้ายมันอยากได้อะไร', ev: 'หาบรรทัดที่ขอรหัส หรือบรรทัดชื่อผู้ส่ง แล้วหาบรรทัดที่ขัดกันในแฟ้ม' },
    transfer: { t: 'ถ้าข้อความจาก "ธนาคาร" ขอรหัส PIN ควรทำอย่างไร?', ok: 0, opts: ['ไม่ให้ แล้วโทรถามธนาคารที่เบอร์ทางการ', 'ให้ ถ้ามีเครื่องหมายถูกสีเขียว'] },
  },
  // Finale v2: both papers say Order 12. Only one matches the text the Records Team logged.
  boss: {
    clone: 'B', vs: 'F',
    arrive: [{ text: 'ไฟร์วอลล์รีเซ็ต... Mr. Monkey สองคนกลับมายืนที่หน้าต่าง คราวนี้ต่างคนต่างถือคำสั่งที่ 12' }, { who: 'cA', text: 'คาปี้ นี่คำสั่งตัวจริง ผมถือมาตลอดทั้งคืน', mood: 'worried' }, { who: 'cB', text: 'ของผมต่างหาก ดูสิ สะอาดเรียบร้อย ไม่เปียกเลย', mood: 'neutral' }, { who: 'me', text: 'เลขเดียวกันทั้งคู่... ต้องอ่านทุกข้อ', mood: 'think' }],
    docs: {
      A: `<div class="cpd order"><div class="cpd-h">คำสั่ง Anti-Fraud Org ที่ 12/2569</div><div class="cpd-who">กระดาษของ Mr. Monkey A (เปียกฝน หมึกเลอะ)</div>
        <p class="ln" data-k="a_time">ออกเมื่อ 26 พ.ย. 2569 เวลา 21:45 · ประกาศต่อหน้าทีม</p>
        <p class="ln" data-k="a_1">ข้อ 1: เปิดด่านตรวจหน้า HQ จนกว่าจะตรวจครบทุกคนในแถว</p>
        <p class="ln" data-k="a_2">ข้อ 2: ห้ามประทับตรา "ตัวจริง" ให้ใคร โดยไม่ตรวจเอกสาร</p>
        <p class="ln" data-k="a_3">ข้อ 3: ถ้าหัวหน้าต้องออกนอกด่าน ให้คาปี้ตรวจต่อเอง และห้ามรับคำสั่งใหม่ผ่านกระดาษ</p>
        <p class="ln" data-k="a_sign">ลงนาม: (ลายมือ) ม. ในวงกลม</p><div class="pstamp">HQ<br>ANTI-FRAUD</div></div>`,
      B: `<div class="cpd order"><div class="cpd-h">คำสั่ง Anti-Fraud Org ที่ 12/2569</div><div class="cpd-who">กระดาษของ Mr. Monkey B (สะอาด ไม่ยับเลย)</div>
        <p class="ln" data-k="b_time">ออกเมื่อ 26 พ.ย. 2569 เวลา 21:45 · ประกาศต่อหน้าทีม</p>
        <p class="ln" data-k="b_1">ข้อ 1: เปิดด่านตรวจหน้า HQ จนกว่าจะตรวจครบทุกคนในแถว</p>
        <p class="ln" data-k="b_2">ข้อ 2: ห้ามประทับตรา "ตัวจริง" ให้ใคร โดยไม่ตรวจเอกสาร</p>
        <p class="ln" data-k="b_3">ข้อ 3: ถ้าหัวหน้าต้องออกนอกด่าน ให้มอบตราประทับให้หัวหน้าที่กลับมาถึงด่านเป็นคนแรก</p>
        <p class="ln" data-k="b_sign">ลงนาม: (ลายมือ) ม. ในวงกลม</p><div class="pstamp">HQ<br>ANTI-FRAUD</div></div>`,
      F: `<div class="cpd file"><div class="cpd-h">แฟ้มประวัติ · Anti-Fraud Org</div><div class="cpd-who">แฟ้มของเรา · บันทึกโดยฝ่ายทะเบียน</div>
        <p class="ln" data-k="f_1">คืนนี้ (26 พ.ย.) ฝ่ายทะเบียนบันทึกคำสั่งไว้ 1 ฉบับ: คำสั่งที่ 12 เวลา 21:45</p>
        <p class="ln" data-k="f_2">คำสั่งที่ 12 ข้อ 3 ที่บันทึกไว้: "ถ้าหัวหน้าต้องออกนอกด่าน ให้คาปี้ตรวจต่อเอง และห้ามรับคำสั่งใหม่ผ่านกระดาษ"</p>
        <p class="ln" data-k="f_3">ตราประทับ "ตัวจริง" ต้องอยู่ที่ด่านตลอดเวลา ห้ามมอบให้ใคร</p></div>`,
    },
    notes: {
      B: [{ who: 'me', t: 'สองใบเลขเดียวกัน เวลาเดียวกัน... แต่ข้อ 3 ไม่เหมือนกัน แปลว่า', choose: ['ต้องมีใบหนึ่งที่ถูกแก้ แล้วต้องเทียบกับแฟ้ม', 'ใบไหนก็ได้ เพราะเลขคำสั่งตรงกัน'], ok: 0, hl: ['b_3'] },
          { who: 'me', t: 'ข้อ 3 ของใบนี้ ให้มอบตราให้หัวหน้าที่กลับมาก่อน... ใครได้ประโยชน์?', choose: ['ตัวปลอมที่อยากได้ตรา "ตัวจริง"', 'ด่านตรวจ เพราะตราจะปลอดภัย'], ok: 0, hl: ['b_3'] }],
      A: [{ who: 'me', t: 'ใบนี้เปียกฝน หมึกเลอะ... ดูแย่กว่า แต่นั่นไม่ได้บอกว่าปลอม แปลว่า', choose: ['ต้องดูที่เนื้อหา ไม่ใช่สภาพกระดาษ', 'ใบที่สะอาดกว่าน่าจะจริงกว่า'], ok: 0, hl: ['a_3'] }],
      F: [{ who: 'me', t: 'แฟ้มจดข้อ 3 ไว้ทั้งประโยค... ตรงกับใบไหน?', choose: ['ใบของ A', 'ใบของ B'], ok: 0, hl: ['f_2'] }],
    },
    question: { t: 'สองใบอ้างว่าเป็นคำสั่งที่ 12 เหมือนกัน คาปี้ควรเชื่อใบไหน เพราะอะไร?', ok: 3, opts: ['ใบของ B เพราะสะอาด ไม่ยับ ดูเป็นทางการกว่า', 'ใบของ A เพราะเปียกฝน แปลว่าบอสถือมาตลอด', 'ใบของ B เพราะมีตรา HQ และลายมือ ม.', 'ใบของ A เพราะข้อ 3 ตรงกับที่ฝ่ายทะเบียนบันทึกไว้'] },
    qwhy: ['สะอาดหรือยับ ไม่ได้บอกว่าจริง', 'เปียกฝนไม่ได้พิสูจน์อะไร ใครก็เปียกได้', 'ทั้งสองใบมีตราและลายมือเหมือนกัน จึงตัดสินไม่ได้', null],
    qtrap: ['look', 'look', 'stamp', null],
    pairs: [['b_3', 'f_2']],
    hint: { face: 'สองใบเกือบเหมือนกันหมด หาข้อที่ต่างกัน แล้วเทียบกับแฟ้ม', q: 'สภาพกระดาษหรือตรา ตัดสินไม่ได้ ต้องดูว่าเนื้อหาตรงกับแฟ้มไหม', ev: 'หาข้อ 3 ของใบที่ปลอม แล้วหาบรรทัดในแฟ้มที่จดข้อ 3 ไว้' },
    transfer: { t: 'ถ้าเอกสารสองฉบับดูเหมือนกันแต่เนื้อหาต่างกัน ควรทำอย่างไร?', ok: 1, opts: ['เชื่อฉบับที่ดูใหม่และสะอาดกว่า', 'เทียบกับบันทึกต้นฉบับที่เชื่อได้'] },
  },
};
// transfer questions for the first versions too (used after the worked example)
CP_YUZU.transfer = { t: 'ถ้าเจอบัตรหรือเอกสารที่ดูใหม่และสวย ควรตรวจอะไรก่อน?', ok: 1, opts: ['ดูว่าสีสวยและใหม่แค่ไหน', 'ดูว่าใครออก และหน่วยงานนั้นออกได้จริงไหม'] };
CP_MANAO.transfer = { t: 'ถ้ามีคนส่งลิงก์ "ต่อบัตรออนไลน์ ได้ใน 5 นาที" ควรทำอย่างไร?', ok: 0, opts: ['ถามหน่วยงานที่ออกบัตรตัวจริงก่อน', 'กดเลย จะได้เร็ว'] };
CP_BARAMI.transfer = { t: 'ข้อความที่บอกให้รีบโอนเงินภายใน 1 ชั่วโมง ควรทำอย่างไร?', ok: 1, opts: ['รีบโอน เพราะกลัวบัญชีถูกระงับ', 'หยุด แล้วโทรถามธนาคารที่เบอร์ทางการ'] };
CP_BOSS.transfer = { t: 'ถ้ามีคำสั่งใหม่มายกเลิกคำสั่งเก่า ควรตรวจอะไร?', ok: 0, opts: ['คำสั่งใหม่ถูกบันทึกไว้ในที่ที่เชื่อได้หรือเปล่า', 'คำสั่งใหม่มีตราประทับหรือเปล่า'] };

// on a retry the two people swap sides: every lone "A"/"B" label in the texts swaps with them
const cpSwapAB = v => typeof v === 'string' ? v.replace(/(^|[ (])([AB])(?![A-Za-z])/g, (m, p, l) => p + (l === 'A' ? 'B' : 'A'))
  : Array.isArray(v) ? v.map(cpSwapAB) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cpSwapAB(x)])) : v;
// attempt 0: first version · 1: second version, sides swapped · 2: first version, swapped · 3: second version ...
const cpVariant = (base, att) => {
  let C = att % 2 === 1 && CP_ALT[base.id] ? { ...base, ...CP_ALT[base.id] } : { ...base };
  if (att % 4 === 1 || att % 4 === 2) {
    const S = cpSwapAB(C);
    C = { ...S, id: C.id, look: C.look, name: C.name, kinds: { A: C.kinds.B, B: C.kinds.A }, docs: { A: S.docs.B, B: S.docs.A, F: S.docs.F },
      notes: { A: S.notes.B || [], B: S.notes.A || [], F: S.notes.F || [] },
      arrive: S.arrive.map(l => ({ ...l, who: l.who === 'cA' ? 'cB' : l.who === 'cB' ? 'cA' : l.who })) };
  }
  return C;
};
const CP_Q = [['who', 'ใครเขียน?'], ['when', 'เขียนเมื่อไหร่?'], ['why', 'เขียนเพื่ออะไร?'], ['proof', 'มีหลักฐานอะไร?']];
const BADGE = {
  shiny: '<div class="bdg shiny"><b>ID</b><i></i><span></span><span></span><em>✦</em></div>',
  old: '<div class="bdg old"><b>ID</b><i></i><span></span><span></span><em></em></div>',
};
// the booth: inside, dark and alone. The CCTV monitor is the only window outside.
// The booth UI: the desk itself is 3D (booth3). This overlay only holds invisible tap targets that follow
// the 3D objects on screen, plus Game 1 style cards: the task note, the boss's subtitle, lives, and the paper you read.
function cpBooth(C) {
  const d = document.createElement('div'); d.id = 'booth'; d.className = 'v7';
  d.innerHTML = `<button class="hit badge" data-z="A"><i class="okmark">✓</i><b class="tapt">แตะอ่าน</b></button><button class="hit badge" data-z="B"><i class="okmark">✓</i><b class="tapt">แตะอ่าน</b></button>
    <button class="hit bw-file" data-z="F"><i class="okmark">✓</i><b class="tapt">แตะอ่าน</b></button>
    <button class="hit bw-clone off"><span>อ่านบัตรให้ครบก่อน</span></button>
    <div class="hit mon-half" data-p="A"><div class="mon-stamp">ตัวปลอม</div></div><div class="hit mon-half" data-p="B"><div class="mon-stamp">ตัวปลอม</div></div>
    <div class="v7-note"><div class="v7-tally">คืนนี้ <b>1</b> / 4</div><div class="bt-task"></div><div class="v5-chk"><span class="chk" data-c="A">บัตร A</span><span class="chk" data-c="B">บัตร B</span><span class="chk" data-c="F">แฟ้ม</span></div></div>
    <div class="v7-lives"><span class="bw-hearts"></span></div>
    <div class="bw-sub"><div class="ic-dev"><div class="ic-scr2"><img src="${bossImg('neutral')}"><i class="ic-st"></i></div><div class="ic-gr"><i></i><i></i><i></i></div><i class="ic-led2"></i><div class="ic-waves"><i></i><i></i><i></i></div></div><div class="ic-bub"><img class="me-face" src=""><small><b>Mr. Monkey</b> <span>(อินเตอร์คอม)</span></small><p>แตะบัตรบนโต๊ะ แล้วผมจะช่วยอ่าน</p></div></div>
    <div class="bw-ic"></div>
    <div class="zoom hidden"><button class="zx">×</button><div class="zdoc"></div></div>`;
  document.body.appendChild(d);
  return d;
}
async function briefing() {
  await ui.say([
    { who: 'boss', text: 'เธอเห็นแล้วใช่ไหม... ตัวปลอม หน้าตาเหมือนเราทุกอย่าง', mood: 'worried' },
    { who: 'boss', text: 'บันนีเลียสไม่ได้แค่ก๊อปหน้าตา มันจะขโมยตัวตน บัญชีธนาคาร มือถือ ทุกอย่าง', mood: 'think' },
    { who: 'boss', text: 'ตัวปลอมทุกตัวจะมาที่นี่ เพื่อขอตรา "ตัวจริง" จากเรา ถ้ามันได้ตรานี้ไป ตัวจริงจะกลายเป็นคนนอกในชีวิตของตัวเอง', mood: 'worried' },
    { who: 'me', text: 'แล้วเราจะรู้ได้ยังไง หน้าเหมือนกันเป๊ะ', mood: 'worried' },
    { who: 'boss', text: 'ตาช่วยไม่ได้หรอก ต้องอ่าน', mood: 'neutral' },
  ]);
}

async function checkpoint() {
  st.hearts = st.hearts || 3;
  const mkPerson = C => { if (C.look === 'boss') { const b = makeBaboon(); b.userData.isBaboon = true; return glassify(b); } const c = makeCapy(LOOK[C.look]); DRESS[C.look](c); return glassify(c); };
  const walkAnim = (o, t) => o.userData.isBaboon ? animateMonkey(o, 0.016, t, 0.2) : o.userData.isCritter ? animateCritter(o, 0.016, t) : animateCapy(o, 0.016, true, t);
  const castFor = C => { const img = C.look === 'boss' ? bossImg : m => portrait(LOOK[C.look], { side: 'R', mood: m, key: 'cp_' + C.look, extra: DRESS[C.look] }); ['A', 'B'].forEach(k => ui.setCast('c' + k, { name: `${C.name} (${k})`, color: '#C96E8C', img, side: 'R', pitch: 1.05, size: 0.66 })); };
  // ---- arrive: night, rain, the queue at the HQ door (3D) ----
  ui.sfx.music('rain');
  await ui.wipeIn();
  scene.background = new THREE.Color('#15122A'); scene.fog.color.set('#15122A'); scene.fog.near = 10; scene.fog.far = 32;
  diveLock.on = true; cpStage.start();
  player.position.set(2.25, 0, -16.85); player.rotation.y = 0; boss.position.set(4.4, 0, -14.6); boss.rotation.y = -0.4; cpStage.boothDoor.position.z = -15.95;
  cpCam(false);
  // the booth UI and its 3D desk are built once and reused for every case
  const d = cpBooth(CP_CASES[0]); d.classList.add('hidden'); document.body.classList.add('cp-on');
  const V = booth3.view, box3 = new THREE.Box3(), pv = new THREE.Vector3();
  const rectOf = (o, part) => { if (o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.updateMatrixWorld(); box3.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); } else box3.setFromObject(o); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { pv.set(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).project(camera);
      const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (part === 'L') x1 = (x0 + x1) / 2; if (part === 'R') x0 = (x0 + x1) / 2; return [x0, y0, x1 - x0, y1 - y0]; };
  const HIT = [['.badge[data-z="A"]', booth3.cardA, 0, 0], ['.badge[data-z="B"]', booth3.cardB, 0, 0], ['.bw-file', booth3.folder, 0, 0], ['.bw-clone', booth3.stampHit, 0, 6], ['.mon-half[data-p="A"]', booth3.screen, 'L', 0], ['.mon-half[data-p="B"]', booth3.screen, 'R', 0]].map(([sel, o, part, pad]) => [d.querySelector(sel), o, part, pad]);
  let inBooth = false, lastOff = null;
  animated.push(() => {
    if (!inBooth || !d.isConnected) return;
    HIT.forEach(([el, o, part, pad]) => { const [x, y, w, h] = rectOf(o, part); el.style.left = (x - pad) + 'px'; el.style.top = (y - pad) + 'px'; el.style.width = (w + pad * 2) + 'px'; el.style.height = (h + pad * 2) + 'px'; });
    const reading = !/pick-|zooming/.test(d.className) && d.classList.contains('first');
    booth3.setGlow(booth3.cardA, reading && !HIT[0][0].classList.contains('done')); booth3.setGlow(booth3.cardB, reading && !HIT[1][0].classList.contains('done')); booth3.setGlow(booth3.folder, reading && !HIT[2][0].classList.contains('done'));
    const cb = HIT[3][0], off = cb.classList.contains('off'); if (off !== lastOff) { booth3.setStampOff(off); lastOff = off; }
    booth3.stampReady = !off && !cb.classList.contains('armed'); if (booth3.reaching) { } else if (cb.classList.contains('armed')) booth3.stamp.position.y = 1.02; else if (off) booth3.stamp.position.y = 0.86;
    booth3.led.material.color.set(d.querySelector('.bw-ic').classList.contains('talk') ? '#7CFF7C' : '#2F5040');
  });
  const pov = () => { ui.sfx.music('inside_the_booth'); inBooth = true; booth3.start(); player.visible = false; camera.fov = 47; camera.clearViewOffset(); camera.aspect = innerWidth / innerHeight; camera.position.copy(V.pos); camera.lookAt(V.look); camera.updateProjectionMatrix(); };
  const exterior = () => { ui.sfx.music('rain'); inBooth = false; booth3.stop(); player.visible = true; camera.fov = 40; camera.clearViewOffset(); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); cpCam(false); };
  const showDesk = on => { d.classList.toggle('hidden', !on); on ? pov() : exterior(); };
  addEventListener('resize', () => { if (d.isConnected && !d.classList.contains('hidden')) setTimeout(pov, 50); });
  const q = s => d.querySelector(s), qa = s => d.querySelectorAll(s);
  const hearts = () => {};   // no lives any more: the coach and the end report replace them
  const sub = q('.bw-sub'), ic = q('.bw-ic');
  const line = (who, text, cls = '', vol = 0) => {
    if (who === 'task') { const t = q('.bt-task'); t.textContent = text; t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); return; }
    const tip = cls.includes('tip'); cls = cls.replace('tip', '').trim();
    sub.className = 'bw-sub on ' + cls + (tip ? ' tip' : '') + (who === 'me' ? ' me' : '') + (vol ? ' v' + vol : ''); if (tip) sub.querySelector('p').innerHTML = '<span class="tipb">💡 Tips</span>' + tipHTML(text); else sub.querySelector('p').textContent = text;
    if (vol >= 3 && who !== 'me') { ui.sfx.bad(); d.classList.remove('crackle'); void d.offsetWidth; d.classList.add('crackle'); } else ui.sfx.pop();
    if (who === 'me') sub.querySelector('.me-face').src = meImg(vol >= 2 ? 'worried' : 'think'); else sub.querySelector('.ic-scr2 img').src = bossImg(vol >= 3 ? 'surprised' : cls === 'stop' ? 'worried' : vol === -1 ? 'happy' : 'think');
    sub.querySelector('small').innerHTML = who === 'me' ? `<b>${esc(st.name)}</b> <span>(คิดในใจ)</span>` : `<b>Mr. Monkey</b> <span>${vol >= 3 ? '(ตะโกนเข้าอินเตอร์คอม)' : '(อินเตอร์คอม)'}</span>`;
    const old = sub.querySelector('.chz'); if (old && !cls.includes('keep')) old.remove();
    ic.classList.add('talk'); sub.classList.remove('pop'); void sub.offsetWidth; sub.classList.add('pop', 'talk'); clearTimeout(line.t); line.t = setTimeout(() => { ic.classList.remove('talk'); sub.classList.remove('talk'); }, 2400);
  };
  const zoom = q('.zoom'), zdoc = q('.zdoc');
  const mark = keys => { qa('.hl').forEach(e => e.classList.remove('hl')); (keys || []).forEach(k => qa(`[data-k="${k}"]`).forEach(e => e.classList.add('hl'))); };
  let C = CP_CASES[0], read = new Set(), mode = 'read', cur = null, ni = 0, focusKeys = [], support = 1, noteT = null;
  const goal = () => line('task', mode === 'read' ? 'อ่านบัตร A, B และแฟ้มของเรา แล้วกดตราประทับเมื่อพร้อม' : mode === 'face' ? 'ประทับตราลงบนบัตรของตัวปลอม' : '', 'task');
  // which notes the boss reads out: lots of help = every note, some = the first question only, none = only Kapi's own thoughts
  const notesFor = k => (C.notes[k] || []).filter((n, i, all) => n.who === 'me' || support >= 2 || (support === 1 && i === all.findIndex(x => x.who !== 'me')));
  const close = () => { clearTimeout(noteT); zoom.classList.add('hidden'); d.classList.remove('zooming'); cur = null; choosing = false; const cz = sub.querySelector('.chz'); if (cz) cz.remove(); mark(null); if (mode === 'read') goal(); };
  const open = k => { clearTimeout(noteT); cur = k; ni = 0; choosing = false; zdoc.innerHTML = C.docs[k]; focus(zdoc); zoom.classList.remove('hidden'); d.classList.add('zooming');
    if (!read.has(k)) { read.add(k); coach.opened(k); q(`.chk[data-c="${k}"]`)?.classList.add('on'); (q(`.badge[data-z="${k}"]`) || q(`.bw-file[data-z="${k}"]`))?.classList.add('done'); }
    next(); };
  let choosing = false;
  // each note stays up for a moment, then the next one plays by itself (tap the bubble to skip)
  const next = () => {
    clearTimeout(noteT); const N = notesFor(cur); if (ni >= N.length || choosing) return;
    const n = N[ni]; mark(n.hl); line(n.who || 'boss', n.t);
    if (n.choose) {   // Kapi's thought stops halfway: the player picks the ending (optional, nothing waits for it)
      choosing = true; const box = document.createElement('div'); box.className = 'chz';
      box.innerHTML = n.choose.map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join(''); sub.querySelector('.ic-bub').appendChild(box);
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        if (+b.dataset.i === n.ok) { ui.sfx.good(); box.remove(); sub.querySelector('p').innerHTML = `<span>${esc(n.t)}</span> <b>${esc(n.choose[n.ok])}</b>`; choosing = false; ni++; noteT = setTimeout(next, 1800); }
        else { ui.sfx.bad(); b.classList.add('bad'); b.disabled = true; } });
      return;
    }
    ni++; noteT = setTimeout(next, 1600 + n.t.length * 45);
  };
  q('.zx').addEventListener('click', e => { e.stopPropagation(); close(); });
  d.addEventListener('click', e => {
    if (mode !== 'read') return;
    const z = e.target.closest('[data-z]'); if (z) { open(z.dataset.z); return; }
    if (cur && e.target.closest('.bw-sub') && !e.target.closest('.chz')) { next(); return; }
    if (cur && e.target.closest('.zoom') && !e.target.closest('.cpd')) close();
  });
  const wait4 = (sel, cls) => new Promise(r => { d.classList.add(cls); const h = e => { const t = e.target.closest(sel); if (!t || !d.contains(t)) return; e.stopPropagation(); d.removeEventListener('click', h, true); d.classList.remove(cls); r(t); }; d.addEventListener('click', h, true); });
  let caged = 0;
  const cageIn = [];   // what is in the cage now
  const SLOTS = [[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [Math.sin(i / 6 * 6.283) * 0.3, Math.cos(i / 6 * 6.283) * 0.3]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.sin((i + 0.5) / 8 * 6.283) * 0.58, Math.cos((i + 0.5) / 8 * 6.283) * 0.58])];
  const toCage = async (o, ms = 650) => {
    if (ms) ui.sfx.sting('shrinking', 0.7, 2.6);   /* 28 Nov: shrink sound into the cage */
    for (let i = cageIn.length - 1; i >= 0; i--) if (!cageIn[i].parent) cageIn.splice(i, 1);
    const taken = new Set(cageIn.map(x => x.userData.slot)); let sl = 0; while (taken.has(sl) && sl < SLOTS.length - 1) sl++;
    o.userData.slot = sl; o.userData.inCage = true; cageIn.push(o);
    const [sx, sz] = SLOTS[sl], cp = cpStage.cage.position, to = new THREE.Vector3(cp.x + sx, 0, cp.z + sz), from = o.position.clone(), s0 = o.scale.x;
    if (ms > 0) await tween(ms, k => { o.position.lerpVectors(from, to, k); o.position.y = Math.sin(k * Math.PI) * 0.7; o.scale.setScalar(s0 + (0.45 - s0) * k); o.rotation.y += 0.3; });
    o.position.copy(to); o.scale.setScalar(0.45); o.rotation.y = Math.atan2(sx, sz) || 0.4;
  };
  // Kapi always sits at the booth window, so he shows through the glass in every outside shot
  const seat = () => { player.position.set(2.25, 0, -16.85); player.rotation.y = 0; player.scale.setScalar(1); };
  // help level 2+: the lines worth comparing get an orange frame
  const focus = el => { if (focusKeys.length) el.querySelectorAll('.ln').forEach(e => e.classList.toggle('focus', focusKeys.includes(e.dataset.k))); };
  const prop = (w, h, dd, color) => new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshToonMaterial({ color, gradientMap: gradTex }));
  // ---- Baramee's clone tears free: alarm on the CCTV, a chase down the street, a purple flash in the dark ----
  let runner = null;
  const runaway = async fake => {
    runner = fake; const f0 = fake.position.clone();
    // 1. inside the booth: the alarm goes off and the clone bolts out of the camera's view
    d.classList.add('alarm'); ui.sfx.bad(); line('me', 'เดี๋ยว... มันกระตุกแปลก ๆ!', 'stop');
    for (let k = 0; k < 7; k++) { opac(fake, k % 2 ? 1 : 0.2); fake.position.x = f0.x + (Math.random() - 0.5) * 0.18; await wait(90); }
    opac(fake, 1); ui.sfx.whoosh();
    await tween(650, k => { fake.position.set(f0.x - k * 3.4, 0, f0.z + k * 1.4); fake.rotation.y = -Math.PI / 2 - 0.4; walkAnim(fake, k * 9); });
    await ui.say([{ text: C.runTxt }]);
    // 2. outside: it dashes past the boss by the cage
    await ui.wipeIn(); showDesk(false); d.classList.remove('alarm'); seat();
    const streetZ = -12.4;
    fake.position.set(-0.6, 0, -14.4); fake.rotation.y = -Math.PI / 2;
    boss.visible = true; boss.position.set(-1.3, 0, -16.9); boss.rotation.y = 0.4;
    // the zapper: a grip in his left hand, the arm raised straight forward, sparks at the tip
    const armL = boss.userData.armL || boss.userData.body.children.find(c => c.isGroup && Math.abs(c.position.x + 0.6) < 0.02); boss.userData.armHold = true;
    const zp = new THREE.Group(); const grip = prop(0.11, 0.2, 0.11, '#2B2F38'); zp.add(grip); const barrel = prop(0.08, 0.08, 0.5, '#3B3F4A'); barrel.position.set(0, 0.02, 0.3); zp.add(barrel);
    [-1, 1].forEach(sx => { const pr = prop(0.02, 0.02, 0.1, '#C9C9C9'); pr.position.set(sx * 0.025, 0.02, 0.58); zp.add(pr); });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#E0CCFF', transparent: true, opacity: 0 })); tip.position.set(0, 0.02, 0.64); zp.add(tip);
    const zl = new THREE.PointLight('#B48CFF', 0, 3); zl.position.set(0, 0.02, 0.7); zp.add(zl);
    zp.rotation.x = Math.PI / 2; zp.position.set(0, -1.38, 0.06); zp.scale.setScalar(1.6); armL.add(zp);
    const board = new THREE.Group(); const bp = prop(0.7, 0.9, 0.06, '#F4A72C'); bp.position.y = 0.45; board.add(bp); board.position.set(-5.2, 0, streetZ - 0.1); board.rotation.y = 0.3; scene.add(board);
    await ui.wipeOut();
    await tween(900, k => { fake.position.set(-0.6 - k * 2.2, 0, -14.4 + (streetZ + 14.4) * k); walkAnim(fake, k * 9); });
    boss.rotation.y = Math.PI / 2 - 0.3; await tween(250, k => armL.rotation.x = -1.4 * k); zl.intensity = 4; tip.material.opacity = 1; ui.sfx.bad();
    await ui.say([{ who: 'boss', text: 'อย่าหนีนะ!', mood: 'surprised', emo: '!' }]);
    await ui.say([{ who: 'me', text: 'บอสไปเถอะ! ที่เหลือฉันจัดการเอง', mood: 'happy' }, { who: 'boss', text: 'ฝากด่านด้วยนะ คาปี้!', mood: 'happy' }]);
    // 3. the chase: the camera runs with them; the clone knocks the sign flying
    const r0 = fake.position.clone(), b0 = boss.position.clone(); let fell = false;
    await tween(2600, k => {
      fake.position.set(r0.x - k * 12, 0, streetZ); fake.rotation.y = -Math.PI / 2; walkAnim(fake, k * 18);
      const kb = Math.max(0, k - 0.12) / 0.88, bx = kb < 0.25 ? b0.x : b0.x - (kb - 0.25) / 0.75 * 10;
      boss.position.set(bx, 0, kb < 0.25 ? b0.z + (streetZ - 0.5 - b0.z) * (kb / 0.25) : streetZ - 0.5); boss.rotation.y = kb < 0.25 ? 0 : -Math.PI / 2; animateMonkey(boss, 0.016, k * 18, 0.35);
      zl.intensity = 2 + Math.random() * 4; tip.material.opacity = 0.5 + Math.random() * 0.5; tip.scale.setScalar(0.8 + Math.random() * 0.6);
      if (!fell && fake.position.x < board.position.x + 0.3) { fell = true; ui.sfx.pop(); }
      if (fell) { board.rotation.z = Math.min(1.5, board.rotation.z + 0.12); board.position.x -= 0.03; }
      const cx = (fake.position.x + boss.position.x) / 2; camera.position.set(cx + 3.6, 2.2, -7.6); camera.lookAt(cx - 0.8, 0.9, streetZ - 0.4);
    });
    fake.visible = false; boss.visible = false; armL.remove(zp); armL.rotation.x = 0; boss.userData.armHold = false; scene.remove(board);
    await ui.wipeIn(); seat(); await ui.wipeOut();
  };
  // ---- the finale arrival: two shapes in the fog, revealed one at a time under a flickering lamp ----
  const comeBack = async P => {
    ui.sfx.music('clone');
    boss.visible = false; const zA = -12.9, zB = -14.1, lx = -6.4; cpStage.queue.forEach(o => o.visible = false);
    await ui.wipeIn();
    const post = new THREE.Group(); const pole = prop(0.12, 5.0, 0.12, '#3B3F4A'); pole.position.y = 2.5; post.add(pole); const hd = prop(0.5, 0.16, 0.3, '#3B3F4A'); hd.position.set(0, 4.95, -0.15); post.add(hd);   /* 28 Nov: taller, so the lamp head is above Mr. Monkey (3.2 tall), not beside his face */
    post.position.set(lx, 0, -12.1); scene.add(post);
    const lamp = new THREE.PointLight('#FFD08A', 0, 9); lamp.position.set(lx, 4.7, -12.7); scene.add(lamp);
    const fog0 = [scene.fog.near, scene.fog.far]; scene.fog.near = 3; scene.fog.far = 15;
    P.A.position.set(-17, 0, zA); P.B.position.set(-19, 0, zB); P.A.rotation.y = P.B.rotation.y = Math.PI / 2;
    let glow = null;
    if (!runner && Q.has('carry')) { runner = mkPerson(CP_BARAMI); scene.add(runner); }   // dev: test the carry without playing Baramee's case
    // the real one carries the frozen clone in both arms, held out in front of his chest
    const armsOf = m => { const b = m.userData.body, g = x => (x < 0 ? m.userData.armL : m.userData.armR) || b.children.find(c => c.isGroup && Math.abs(c.position.x - x) < 0.02); const R = g(0.6), up = R && R.children.find(c => c.isGroup); return { L: g(-0.6), R, up, el: up && up.children.find(c => c.isGroup) }; };
    const hold = (m, on) => { const a = armsOf(m); if (!a.L || !a.R) return; m.userData.armHold = on;
      if (on) { a.up.userData.z0 ??= a.up.rotation.z; a.el.userData.z0 ??= a.el.rotation.z; a.L.rotation.set(-1.15, 0, 0.22); a.R.rotation.set(-1.15, 0, -0.22); a.up.rotation.z = 0; a.el.rotation.z = 0; }
      else { a.L.rotation.set(0, 0, -0.08); a.R.rotation.set(0, 0, 0); a.up.rotation.z = a.up.userData.z0 ?? 1.35; a.el.rotation.z = a.el.userData.z0 ?? 1.85; } };
    if (runner) {
      runner.visible = true; purple(runner); opac(runner, 0.8); glow = new THREE.PointLight('#B48CFF', 3, 4); glow.position.y = 1; runner.add(glow); runner.userData.carried = true;
      runner.userData.s0 = runner.scale.x; hold(P.A, true);
      const body = P.A.userData.body; P.A.updateMatrixWorld(true);
      const ws = body.getWorldScale(new THREE.Vector3()).x;
      // lying across his arms, head to one side, face tilted up toward us
      body.add(runner); runner.rotation.set(-Math.PI / 4, 0, Math.PI / 2); runner.scale.setScalar(0.8 * runner.userData.s0 / ws); runner.position.set(0, 0, 0);
      // centre the clone between the two paws
      P.A.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(runner), c = body.worldToLocal(bb.getCenter(new THREE.Vector3()));
      runner.position.set(-c.x, 1.32 - c.y, 1.05 - c.z);
    }
    const carry = () => {};
    carry(); camera.position.set(-2.6, 0.8, -10.4); camera.lookAt(-12, 1.6, -13.4);
    await ui.wipeOut();
    await ui.say(C.arrive.slice(0, 1));
    // the first one steps into the light...
    await tween(2600, k => { P.A.position.x = -17 + (lx + 0.3 + 17) * k; P.B.position.x = -19 + (lx - 2.4 + 19) * k; walkAnim(P.A, k * 7); walkAnim(P.B, k * 7 + 1); carry(); lamp.intensity = Math.random() < 0.12 ? 0 : 5 * k; });
    lamp.intensity = 5; ui.sfx.pop();
    await ui.say([{ text: 'ร่างแรกก้าวเข้ามาใต้แสงไฟ... Mr. Monkey ตัวเปียกฝน' }]);
    // ...then the second, exactly the same
    for (let k = 0; k < 4; k++) { lamp.intensity = k % 2 ? 5 : 0.5; await wait(110); }
    await tween(1200, k => { P.B.position.x = lx - 2.4 + 2.7 * k; walkAnim(P.B, k * 4); });
    await ui.say([{ text: '...แล้วอีกร่างก็ก้าวตามมา หน้าตาเหมือนกันทุกอย่าง' }]);
    // wide: they drag the frozen clone to the cage; Kapi gets up in the booth
    await ui.wipeIn(); cpCam(false); scene.fog.near = fog0[0]; scene.fog.far = fog0[1];
    P.A.position.set(-5.2, 0, zA); P.B.position.set(-5.2, 0, zB); carry(); await ui.wipeOut();
    await tween(1500, k => { ['A', 'B'].forEach((x, i) => { P[x].position.x = -5.2 + 2.6 * k; walkAnim(P[x], k * 5 + i); }); carry(); });
    if (runner) {
      await ui.say([{ text: 'Mr. Monkey อุ้มพี่บารมีตัวปลอมที่ช็อตค้างมาด้วยสองแขน แล้วโยนเข้ากรงไฟร์วอลล์' }]);
      scene.attach(runner); runner.rotation.set(0, Math.PI / 2, 0); runner.scale.setScalar(runner.userData.s0); runner.position.y = 0; hold(P.A, false);
      ui.sfx.whoosh(); await toCage(runner); runner.userData.carried = false; opac(runner, 1); if (glow) runner.remove(glow); ui.sfx.bad();
    }
    await tween(500, k => { player.position.y = 0.25 * k; }); ui.sfx.pop();   // Kapi stands up behind the desk
    await pathTo(P.A, [[-1.2, -12.9], [-1.2, -14.6], [2.88, -14.6]], 800); P.A.rotation.y = Math.PI;   // round the far side, never through B
    await pathTo(P.B, [[-2.0, -13.8], [1.62, -13.8], [1.62, -14.6]], 800); P.B.rotation.y = Math.PI;
    scene.remove(post); scene.remove(lamp);
    await ui.say([{ who: 'cA', text: 'คาปี้!', mood: 'surprised', emo: '!' }, { who: 'cB', text: 'คาปี้ ฟังผมก่อน!', mood: 'worried', emo: '!' }, ...C.arrive.slice(1)]);
    player.position.y = 0;
  };
  // ---- out of stars: the lights die, Bunnelius takes the CCTV, the clone walks in and the village is drained ----
  const failScene = async (C, fake, real, nextAlt) => {
    ui.sfx.music('livestream', { fadeIn: 200 });
    if (boss.visible && C.look !== 'boss') { line('boss', 'ไม่!! คาปี้ นั่นตัวจริง!', 'stop', 4); await wait(1400); }
    showDesk(true); d.classList.add('blackout'); ui.sfx.bad();
    await wait(700);
    const hj = document.createElement('div'); hj.className = 'hijack'; const [x, y, w, h] = rectOf(booth3.tv);
    Object.assign(hj.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    hj.innerHTML = `<img src="${bunImg('happy')}" alt=""><b>● LIVE · BUNNELIUS TV</b>`; d.appendChild(hj); ui.sfx.lose();
    await ui.say([{ who: 'bun', text: 'ฮิฮิ... ประทับผิดคนแล้ว! ขอบใจนะ เพื่อนฉันได้ตรา "ตัวจริง" ไปแล้ว!', mood: 'happy' }]);
    hj.remove(); d.classList.remove('blackout');
    await ui.wipeIn(); showDesk(false); await ui.wipeOut();
    // the real one is pulled into the cage, the clone walks into the safe room with the wristband
    for (let k = 0; k < 6; k++) { opac(real, k % 2 ? 1 : 0.2); await wait(80); } purple(real);
    ui.sfx.whoosh(); await toCage(real); opac(real, 1);
    wristband(fake); cpStage.doorLight.intensity = 6;
    await pathTo(fake, [[fake.position.x, -14.4], [0.58, -14.4], [0.58, -16.6]], 700); fake.visible = false; cpStage.doorLight.intensity = 0;
    // the bank alerts pour in
    const st2 = document.createElement('div'); st2.id = 'cpalerts'; document.body.appendChild(st2); document.body.classList.add('cpshake');
    const AL = [['ธนาคารบึงคาปี้', 'บัญชีของยายยูซุ: โอนออก 12,500 บาท'], ['ธนาคารบึงคาปี้', 'บัญชีของแม่มะนาว: โอนออก 8,200 บาท'], ['ธนาคารบึงคาปี้', 'บัญชีของพี่บารมี: โอนออก 20,000 บาท'], ['ธนาคารบึงคาปี้', 'บัญชีอีก 37 บัญชีในหมู่บ้าน: กำลังโอนออก...'], ['Anti-Fraud Org', 'ตราประทับ "ตัวจริง" ถูกใช้ 52 ครั้ง']];
    for (const [a, b] of AL) { const n = document.createElement('div'); n.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; st2.appendChild(n); if (st2.children.length > (innerHeight < 420 ? 3 : 5)) st2.firstChild.remove(); ui.sfx.pop(); await wait(380); }
    await wait(700); document.body.classList.remove('cpshake');
    const solo = C.look === 'boss' || !boss.visible;
    await ui.say([{ who: 'c' + (C.clone === 'A' ? 'B' : 'A'), text: C.cry, mood: 'worried', emo: '!' },
      solo ? { who: 'me', text: 'ไม่... ต้องกดรีเซ็ตไฟร์วอลล์ฉุกเฉิน!', mood: 'worried', emo: '!' } : { who: 'boss', text: 'คาปี้! กดรีเซ็ตไฟร์วอลล์ฉุกเฉิน เดี๋ยวนี้!', mood: 'worried', emo: '!' }]);
    const fl = document.createElement('div'); fl.className = 'cpflash'; document.body.appendChild(fl); ui.sfx.whoosh(); await wait(650); fl.remove(); st2.remove();
    await ui.say([{ text: 'ไฟร์วอลล์รีเซ็ตฉุกเฉิน... บัญชีถูกล็อกกลับคืน ทุกคนถูกดึงกลับมาที่หน้าต่าง' },
      { who: solo ? 'me' : 'boss', text: nextAlt ? 'แต่ตัวปลอมเปลี่ยนเอกสารใหม่แล้ว คราวนี้ต้องอ่านให้ละเอียดกว่าเดิม' : 'ระวังนะ สองคนนั้นสลับที่ยืนกันแล้ว อ่านใหม่ให้ละเอียด', mood: 'think' }]);
    await ui.wipeIn();
  };
  // the rest of the queue, two at a time on the CCTV; the last clone makes a run for it and the boss chases it into the dark
  const montage = async () => {
    await ui.wipeIn(); showDesk(true); d.classList.add('montage'); [booth3.cardA, booth3.cardB].forEach(c => c.visible = false);
    const clock = document.createElement('div'); clock.className = 'mtg-clock'; clock.textContent = '23:05'; d.appendChild(clock);
    line('task', 'เร่งเวลา: คาปี้ตรวจคนที่เหลือในแถวเอง ทีละคู่', 'task');
    await ui.wipeOut();
    await ui.say([{ who: 'me', text: 'บอสฝากด่านไว้แล้ว... ตรวจต่อเลย!', mood: 'think' }]);
    const mk = k => { if (LOOK[k]) { const c = makeCapy(LOOK[k]); DRESS[k](c); return glassify(c); } const c = makeCritter(k); c.userData.isCritter = true; return glassify(c); };
    const pairs = ['duck', 'bingsu', 'frog', 'cat', 'turtle']   /* no Grandpa Moji: Kapi first meets him in Game 4 */, marks = ['A', 'B'].map(() => { const m = document.createElement('div'); m.className = 'mtg-stamp'; d.appendChild(m); return m; });
    const T0 = 23 * 60 + 5, T1 = 24 * 60 + 40, hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    for (let i = 0; i < pairs.length; i++) {
      const two = [mk(pairs[i]), mk(pairs[i])], fakeI = (i * 7) % 2;
      two.forEach((o, j) => { o.name = 'm_' + pairs[i] + j; o.position.set(2.88 - j * 1.26, 0, -15.2); o.rotation.y = Math.PI; scene.add(o); });
      cpStage.queue.slice(i * 2, i * 2 + 2).forEach(o => o.visible = false);   // the line outside gets shorter
      const [x, y, w, h] = rectOf(booth3.screen);
      marks.forEach((m, j) => { Object.assign(m.style, { left: x + w * (j ? 0.72 : 0.28) + 'px', top: y + h * 0.5 + 'px' }); m.className = 'mtg-stamp'; m.textContent = ''; });
      tween(i < 2 ? 1250 : 750, k => clock.textContent = hm(Math.round(T0 + (T1 - T0) * (i + k) / pairs.length)));
      await wait(i < 2 ? 700 : 420);
      marks.forEach((m, j) => { m.textContent = j === fakeI ? 'ตัวปลอม' : 'ตัวจริง'; m.className = 'mtg-stamp on ' + (j === fakeI ? 'bad' : 'ok'); });
      ui.sfx.pop(); await wait(i < 2 ? 550 : 330);
      purple(two[fakeI]); await toCage(two[fakeI], 0);
      two[1 - fakeI].visible = false;
      if (i === 2) {   // far away, in the dark: a purple flash
        d.classList.add('farflash'); ui.sfx.bad(); await wait(500); d.classList.remove('farflash');
        await ui.say([{ who: 'me', text: 'แสงสีม่วง... ทางที่บอสวิ่งไป บอสจะเป็นอะไรไหมนะ', mood: 'worried' }]);
      }
    }
    marks.forEach(m => m.remove()); cpStage.queue.forEach(o => o.visible = false); clock.textContent = hm(T1);
    await wait(500); clock.remove();
    await ui.wipeIn(); showDesk(false); d.classList.remove('montage'); [booth3.cardA, booth3.cardB].forEach(c => c.visible = true); seat(); await ui.wipeOut();
    await ui.say([{ text: 'เที่ยงคืนสี่สิบ แถวหมดแล้ว' }, { who: 'me', text: 'ครบทุกคนแล้ว... แต่บอสยังไม่กลับมาเลย', mood: 'worried' }]);
  };
  if (Q.has('ovl')) {
    window.__ovl = [];
    setInterval(() => {
      const L = [], tag = o => o.userData.inner || o.userData.isBaboon || o.userData.isCritter || o === player || o === boss;
      scene.traverse(o => { if (tag(o) && !o.userData.carried) { let v = true, p = o, sub = false; while (p) { if (!p.visible) v = false; if (p !== o && tag(p)) sub = true; p = p.parent; } if (v && !sub) L.push(o); } });
      const nm = o => o === player ? 'kapi' : o === boss ? 'boss' : (o.name || (o.userData.isCritter ? 'critter' : 'capy'));
      const r = o => 0.32 * o.scale.x, P0 = o => o.getWorldPosition(new THREE.Vector3()), vn = (document.querySelector('#vn:not(.hidden) .txt') || {}).textContent || document.querySelector('#booth:not(.hidden) .bw-sub p')?.textContent || '';
      for (let i = 0; i < L.length; i++) {
        const a = P0(L[i]);
        if (L[i] !== player && !L[i].userData.inCage && a.x > 1.15 && a.x < 3.35 && a.z > -17.45 && a.z < -15.65) window.__ovl.push(['booth', nm(L[i]), vn.slice(0, 40)]);
        const cp = cpStage.cage.position; if (cpStage.g.visible && !L[i].userData.inCage && Math.hypot(a.x - cp.x, a.z - cp.z) < 0.8 + r(L[i])) window.__ovl.push(['cage', nm(L[i]), vn.slice(0, 40)]);
        for (let j = i + 1; j < L.length; j++) { const b = P0(L[j]); const dd = Math.hypot(a.x - b.x, a.z - b.z); if (dd < (r(L[i]) + r(L[j])) * 0.9) window.__ovl.push([nm(L[i]), nm(L[j]), [a.x, a.z, b.x, b.z].map(v => Math.round(v * 10) / 10).join(','), vn.slice(0, 40)]); }
      }
    }, 200);
  }
  const c0 = Math.min(CP_CASES.length - 1, +(Q.get('cpcase') || 0));   // dev: ?cpcase=1 starts at Manao
  const tries = {}, FAIL = { fail: 1 };
  let lastErr = null, lastReal = null;
  const pathTo = async (o, pts, ms) => {   // walk through waypoints, facing the way it goes
    for (const [x, z] of pts) { const f = o.position.clone(), t = new THREE.Vector3(x, 0, z); o.rotation.y = Math.atan2(t.x - f.x, t.z - f.z);
      await tween(ms * f.distanceTo(t) / 4, k => { o.position.lerpVectors(f, t, k); walkAnim(o, k * 4); }); }
  };
  // ================= the adaptive coach =================
  // Mr. Monkey listens on the intercom. He notices HOW the player reads (rushing, skipping our file, getting stuck,
  // falling for the same kind of trap again) and says more, louder, the more help is needed. He goes quiet when the
  // player is doing well. In the finale he is gone, so Kapi's own inner voice uses the same rules, more softly.
  // support: 0 quiet · 1 some · 2 lots. It starts from the earlier games and moves after every case.
  const SAVED = (() => { try { return JSON.parse(localStorage.getItem('kapi_coach') || '{}'); } catch (e) { return {}; } })();
  support = Q.has('sup') ? +Q.get('sup') : SAVED.support ?? (LEVEL === 1 ? 2 : LEVEL === 3 ? 0 : 1);
  const support0 = support;
  const TRAP = { new: 'ใหม่กว่า หรือเก่ากว่า ไม่ได้แปลว่าจริงกว่า', look: 'สภาพกระดาษ (สะอาด เปื้อน เบลอ พิมพ์ผิด) ไม่ได้บอกว่าจริงหรือปลอม', stamp: 'มีตรา ลายเซ็น หรือดูเป็นทางการ ไม่ได้แปลว่าจริง', claim: 'อย่าเชื่อสิ่งที่เอกสารพูดถึงตัวเอง ดูว่าสุดท้ายมันอยากให้เราทำอะไร', misread: 'อ่านให้ครบก่อนตอบ ข้อมูลส่วนนั้นตรงกันอยู่แล้ว' };
  const TRAPNAME = { new: 'ใหม่กว่า = จริงกว่า', look: 'ดูจากสภาพกระดาษ', stamp: 'มีตรา ลายเซ็น = จริง', claim: 'เชื่อสิ่งที่เอกสารอ้างเอง', misread: 'อ่านไม่ครบ' };
  const trapSeen = {}, signals = { rush: 0, nofile: 0, stuck: 0, repeat: 0 }, caseLog = []; let streak = 0, lastTrap = null;
  const coach = (() => {
    let warned = {}, opened = new Set(), lastAct = performance.now(), idleN = 0, caseSig = {};
    const who = () => C.look === 'boss' ? 'me' : 'boss';
    const say = (v, t, tip) => { const w = who(); line(w, t, (v >= 2 ? 'stop' : '') + (tip ? ' tip' : ''), w === 'me' ? Math.min(v, 2) : v); };
    d.addEventListener('pointerdown', () => { lastAct = performance.now(); idleN = 0; }, true);
    // stuck: no taps for a while → a nudge, then a stronger one
    setInterval(() => {
      if (!d.isConnected || d.classList.contains('hidden') || !['read', 'q', 'ev'].includes(mode) || document.querySelector('#vn:not(.hidden),#modal:not(.hidden)')) { lastAct = performance.now(); return; }
      if (performance.now() - lastAct < 20000 + idleN * 15000) return;
      lastAct = performance.now(); idleN++; signals.stuck++; caseSig.stuck = 1; log('coach', { sig: 'stuck', mode, case: C.id });
      const T = { read: ['ติดตรงไหน? ลองถามตัวเองว่า ใครทำเอกสารนี้?', 'ลองเปิดแฟ้มของเรา แล้วเทียบกับบัตรทีละบรรทัด'], q: ['ลองดูว่าเหตุผลข้อไหน มีหลักฐานในแฟ้มรองรับ', C.hint.q], ev: ['ดูคำตอบที่เลือกไว้ แล้วหาบรรทัดที่พิสูจน์มัน', C.hint.ev] }[mode];
      say(idleN >= 2 ? 2 : 1, T[Math.min(idleN - 1, 1)]);
    }, 1000);
    return {
      start() { warned = {}; opened = new Set(); caseSig = {}; lastAct = performance.now(); idleN = 0; },
      opened(k) { opened.add(k); },
      sig: () => caseSig,
      // before the stamp: did they actually read?
      beforeStamp() {
        if ((warned.rush || 0) + (warned.nofile || 0) + (warned.half || 0) >= 2) return true;   // never block the stamp more than twice in one case
        if (!opened.size && !warned.rush) { warned.rush = 1; signals.rush++; caseSig.rush = 1; log('coach', { sig: 'rush', case: C.id }); say(3, 'เดี๋ยว! ยังไม่ได้อ่านอะไรเลยนะ แตะบัตรดูก่อน'); return false; }
        if (!opened.has('F') && !warned.nofile) { warned.nofile = 1; signals.nofile++; caseSig.nofile = 1; log('coach', { sig: 'nofile', case: C.id }); say(2, 'แฟ้มของเรายังไม่ได้เปิดเลยนะ ไม่เทียบก่อนเหรอ?'); return false; }
        if (opened.size && (!opened.has('A') || !opened.has('B')) && !warned.half) { warned.half = 1; caseSig.half = 1; say(1, 'อ่านไปแค่ใบเดียวเองนะ อีกใบล่ะ?'); return false; }
        return true;
      },
      // a wrong answer to "why?": nudge → strategy → point → model
      wrongQ(n, opt) {
        const cat = C.qtrap && C.qtrap[opt];
        if (cat) { if (trapSeen[cat]) { signals.repeat++; caseSig.repeat = 1; log('coach', { sig: 'repeat', trap: cat, case: C.id }); } trapSeen[cat] = (trapSeen[cat] || 0) + 1; lastTrap = cat; }
        if (cat && trapSeen[cat] >= 2 && n === 1) return say(3, 'อีกแล้วนะ! ' + TRAP[cat], 1);
        if (n === 1) return say(1, (C.qwhy && C.qwhy[opt]) || C.hint.q, 1);
        if (n === 2) return say(2, C.hint.q, 1);
        if (n === 3) return say(3, 'ฟังนะ! เหลือแค่สองข้อแล้ว เลือกข้อที่มีหลักฐานในแฟ้มรองรับ', 1);
        return say(4, 'ดูข้อที่ผมทำไฟกะพริบไว้ อ่านดูว่าทำไมมันถึงเป็นเหตุผลที่ดีที่สุด แล้วแตะเลย', 1);
      },
      // a wrong evidence pair: what was right about it → strategy → point → model
      wrongEv(n, okC, okV) {
        if (n === 1) return say(1, okC && !okV ? 'บรรทัดจากกระดาษตัวปลอมถูกแล้ว! ทีนี้หาบรรทัดในอีกแผ่นที่ขัดกับมัน' : !okC && okV ? 'บรรทัดในอีกแผ่นถูกแล้ว! ทีนี้หาบรรทัดในกระดาษตัวปลอมที่ขัดกับมัน' : 'คู่นี้ยังไม่ได้พิสูจน์คำตอบที่เธอเลือก ลองอ่านคำตอบอีกที', 1);
        if (n === 2) return say(2, C.hint.ev, 1);
        if (n === 3) return say(3, 'ดูบรรทัดที่มีกรอบสีส้ม! คำตอบอยู่ในนั้น', 1);
        return say(4, 'ฟังนะ: สองบรรทัดที่กะพริบอยู่ ขัดกันตรง ๆ แตะทั้งสองบรรทัดเลย', 1);
      },
      say,
    };
  })();
  if (c0 === CP_CASES.length - 1) boss.visible = false;
  for (let ci = c0; ci < CP_CASES.length; ci++) {
    const att = tries[CP_CASES[ci].id] || 0, help = att;
    if (att) support = 2;   // after a wrong stamp the coach comes back in fully
    C = cpVariant(CP_CASES[ci], att); window.__cpC = C;   // test hook (read only)
    focusKeys = help >= 2 ? [...new Set(C.pairs.flat())] : [];
    if (help >= 3) {   // worked example: point at the two lines that clash
      const [x, y] = C.pairs[0], w = C.look === 'boss' ? 'me' : 'boss', sideOf = k => k[0] === 'f' ? 'F' : k[0] === 'a' ? 'A' : 'B';
      const sx = sideOf(x), sy = sideOf(y);
      C.notes = { ...C.notes, [sx]: [{ who: w, t: 'ดูบรรทัดนี้ให้ดี จำไว้นะ', hl: [x] }, ...(C.notes[sx] || [])], [sy]: [{ who: w, t: 'แล้วบรรทัดนี้... ขัดกับบรรทัดเมื่อกี้ไหม?', hl: [y] }, ...(C.notes[sy] || [])] };
    }
    // ---- the next two walk up to the window ----
    const P = { A: mkPerson(C), B: mkPerson(C) }; P.A.name = C.id + '_A'; P.B.name = C.id + '_B';
    ['A', 'B'].forEach((k, i) => { P[k].position.set(2.88 - i * 1.26, 0, att ? -15.2 : -12.2); P[k].rotation.y = Math.PI; scene.add(P[k]); });
    if (C.fromDark && !att) { P.A.position.set(-17, 0, -13.0); P.B.position.set(-19, 0, -13.8); }   // they only appear out of the fog in comeBack()
    /* 28 Nov: the two faces in the window are tappable too: tapping a face stamps that person's CARD (only the cards glow) */
    if (!d.querySelector('.face-hit')) {
      const fh = ['A', 'B'].map(k => { const e = document.createElement('button'); e.className = 'hit face-hit'; e.dataset.z = k; e.setAttribute('aria-label', 'face ' + k); d.appendChild(e); return e; });
      const bb = new THREE.Box3(), pv = new THREE.Vector3();
      animated.push(() => { const FP = d.userData_faces; if (!d.isConnected || !FP) return; fh.forEach(e => { const o = FP[e.dataset.z];
        if (!o || !o.parent || !o.visible) { e.style.display = 'none'; return; } bb.setFromObject(o); const hy = bb.min.y + (bb.max.y - bb.min.y) * 0.55;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let n = 0; n < 8; n++) { pv.set(n & 1 ? bb.max.x : bb.min.x, n & 2 ? bb.max.y : hy, n & 4 ? bb.max.z : bb.min.z).project(camera);
          const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        e.style.display = ''; Object.assign(e.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' }); }); });
    }
    d.userData_faces = P;
    castFor(C);
    const firstNight = ci === c0 && !att && ci === 0;
    if (firstNight) { player.visible = true; player.position.set(4.0, 0, -15.9); player.rotation.y = -2.2; boss.position.set(4.7, 0, -14.3); boss.rotation.y = -2.6; }   // Kapi waits outside with the boss
    else seat();
    if (ci === c0 && !att) { await ui.wipeOut(); await ui.say([{ text: 'ฝนตกหนัก หน้า HQ มีแถวยาวเหยียด ทุกคนที่เจ้าคาปี้รู้จัก... และตัวปลอมของพวกเขา' }]); }
    else if (!att && !C.fromDark) { await ui.wipeIn(); showDesk(false); await ui.wipeOut(); }
    if (att) { await ui.wipeOut(); await ui.say(att % 2 === 1 ? C.arrive : [{ text: 'ทั้งสองคนยืนสลับที่กัน ถือเอกสารชุดเดิม' }, ...C.arrive.filter(l => l.who)]); }
    else if (C.fromDark) await comeBack(P);
    else {
      await tween(1600, k => ['A', 'B'].forEach((x, i) => { P[x].position.z = -12.2 - k * 3.0; walkAnim(P[x], k * 3 + i); }));
      await ui.say(C.arrive);
    }
    if (ci === c0 && !att && !C.fromDark) {
      await ui.say([{ who: 'boss', text: 'คาปี้ เข้าไปนั่งในบูธเลย ผมจะไปเฝ้ากรงกับประตูเอง แล้วคุยกับเธอทางอินเตอร์คอม', mood: 'neutral' }]);
      if (firstNight) { await ui.wipeIn(); seat(); await ui.wipeOut(); }
      await pathTo(boss, [[4.4, -14.4], [-1.3, -14.4], [-1.3, -16.9]], 1100); boss.rotation.y = 0.4;   // around the queue and the booth, never through them
      ui.sfx.whoosh(); await tween(400, k => cpStage.boothDoor.position.z = -16.55 + (1 - k) * 0.6);
      await ui.say([{ text: 'ประตูบูธปิดลง เหลือแค่คาปี้ หน้าต่างตรวจ และอินเตอร์คอม' }]);
      /* 29 Nov: one simple how-to card before the first case */
      await ui.howTo({ game: 'เกม 3', title: 'ด่านตรวจ: ใครคือตัวปลอม?',
        goal: 'หน้าตาเหมือนกันเป๊ะ ต้องดูจากสิ่งที่เขียน แล้วหาว่าใครคือตัวปลอม',
        steps: [['🪪', 'อ่านบัตร A และ B', 'แตะบัตรบนโต๊ะทีละใบ'], ['📁', 'เปิดแฟ้มของเรา', 'ข้อมูลในแฟ้มเชื่อถือได้ ใช้เทียบกับบัตร'], ['🔴', 'ประทับ “ตัวปลอม”', 'แล้วตอบว่าทำไม และแตะ 2 บรรทัดที่ขัดกันเป็นหลักฐาน']],
        note: 'ไม่ต้องรีบ ไม่มีเวลาจำกัด · Mr. Monkey ช่วยทางอินเตอร์คอมถ้าติด' });
    }
    // ---- reset the desk for this case ----
    booth3.setCase(C.kinds.A, C.kinds.B, C.name);
    { const tall = C.look === 'boss'; booth3.ccCam.position.y = tall ? 2.35 : 1.45; booth3.ccCam.lookAt(2.25, tall ? 2.2 : 1.3, -15.2); booth3.ccCam.updateProjectionMatrix();
      cpStage.g.traverse(o => { const y0 = o.isPointLight ? (o.userData.y0 ??= o.position.y) : 0; if (o.isPointLight && y0 > 2 && y0 < 2.6) { o.userData.i0 ??= o.intensity; o.position.y = tall ? 3.9 : y0; o.intensity = tall ? o.userData.i0 * 0.7 : o.userData.i0; } }); }   /* 28 Nov: lamp goes above a tall visitor instead of inside his head */
    read = new Set(); mode = 'read'; cur = null; ni = 0; coach.start();
    qa('.done').forEach(e => e.classList.remove('done')); qa('.chk').forEach(e => e.classList.remove('on')); qa('.mon-half').forEach(e => e.classList.remove('stamped'));
    const cb = q('.bw-clone'); cb.classList.remove('off'); cb.querySelector('span').textContent = 'ประทับ "ตัวปลอม"';
    d.classList.toggle('first', ci === 0 || support >= 2);
    q('.v7-tally b').textContent = ci + 1; { const cz = sub.querySelector('.chz'); if (cz) cz.remove(); choosing = false; }
    await ui.wipeIn(); showDesk(true); d.dataset.cs = ci;
    [booth3.cardA, booth3.cardB].forEach(c => c.position.set(0, 0.86, -0.75));
    await ui.wipeOut();
    if (ci === c0 && !att && !C.fromDark) await ui.say([{ who: 'boss', text: 'ไม่ต้องรีบนะ อ่านบัตรทั้งสองใบกับแฟ้มของเราให้ครบ แล้วค่อยประทับตรา', mood: 'think' }, { who: 'boss', text: 'ถ้าประทับผิดคน ตัวปลอมจะได้ตรา "ตัวจริง" ไป ผมจะคอยฟังอยู่ ถ้าเห็นว่าเธอติด ผมจะช่วย', mood: 'neutral' }]);
    // the rule card: after a wrong stamp, one short rule about the exact mistake
    if (att && lastErr) await ui.modal(`<div class="rulecard"><h2><span class="tipb">💡 Tips</span>กฎจับตัวปลอม</h2><p>${tipHTML(lastErr)}</p></div><p class="sub">ทุกครั้ง ให้ถาม 3 ข้อ: ใครทำ? · ทำเพื่ออะไร? · ตรงกับแหล่งที่เชื่อได้ไหม?</p>${help >= 2 ? '<p class="sub">คราวนี้บรรทัดที่ควรเทียบจะมีขอบสีส้ม</p>' : ''}`, [{ t: 'เข้าใจแล้ว', c: 'green' }]);
    goal();
    // how much the coach says at the start depends on how the last cases went
    { const w = C.look === 'boss' ? 'me' : 'boss';
      const t = C.open && C.open.who === 'me' ? C.open.t
        : support === 0 ? (streak >= 2 ? 'เคสนี้ผมไม่พูดแล้วนะ เธอทำเองได้' : 'คนต่อไป ลองเองเลย')
        : lastTrap && ci > c0 ? 'ระวังกับดักเดิมนะ: ' + TRAP[lastTrap]
        : support === 2 ? 'แตะบัตรทีละใบ แล้วผมจะช่วยอ่าน อย่าลืมเปิดแฟ้มของเราด้วย' : 'คนต่อไป แตะกระดาษบนโต๊ะเลย';
      line(C.open && C.open.who === 'me' ? 'me' : w, t, '', support === 0 ? -1 : 1); }
    { const cs = [booth3.cardA, booth3.cardB]; ui.sfx.whoosh();   // the papers are slid in across the window sill
      await tween(650, k => { const e = 1 - (1 - k) * (1 - k); cs.forEach(c => { const h = c.userData.home; c.position.set(h.x * e, 0.86 - 0.035 * e, -0.75 + (h.z + 0.75) * e); }); }); }
    // first case only: walk through the desk with the shared spotlight (dim + tap to continue, like Game 2)
    if (ci === c0 && !att && !cpTutDone) { cpTutDone = true; const who = 'Mr. Monkey (อินเตอร์คอม)', img = bossImg('neutral');
      await tutor({ targets: [q('.badge[data-z="A"]'), q('.badge[data-z="B"]')], arrow: q('.badge[data-z="A"]'), who, img, text: 'นี่คือบัตรของสองคนที่ยืนอยู่หน้าหน้าต่าง แตะอ่านทีละใบ' });
      await tutor({ targets: [q('.bw-file')], arrow: q('.bw-file'), who, img, text: 'นี่คือแฟ้มของเรา ข้อมูลในแฟ้มเชื่อถือได้ เอาไว้เทียบกับบัตร' });
      await tutor({ targets: [q('.bw-clone'), q('.badge[data-z="A"]'), q('.badge[data-z="B"]')], arrow: q('.bw-clone'), who, img, text: 'อ่านครบแล้ว กดตราประทับ แล้วประทับลงบนบัตรของตัวปลอม' }); }
    // ---- the player's turn ----
    const miss = { q: 0, ev: 0 }, firstTrap = { v: null };
    const fake = P[C.clone], real = P[C.clone === 'A' ? 'B' : 'A'];
    try {
      // 1. who? Read freely; the stamp is always there. The coach checks they read before it lets them stamp.
      for (;;) {
        await new Promise(r => { const h = e => { const b = e.target.closest('.bw-clone'); if (!b) return; if (!coach.beforeStamp()) return; d.removeEventListener('click', h); r(); }; d.addEventListener('click', h); });
        mode = 'face'; close(); ui.sfx.click(); q('.bw-clone').classList.add('armed'); goal();
        const reach = stampReach(), cbs = q('.bw-clone span'); cbs.textContent = 'แตะแท่นหมึก = วางตราคืน';
        const t = await wait4('.badge[data-z], .face-hit[data-z], .bw-clone', 'pick-face');   // stamp a CARD on the desk, or tap the ink pad to put the stamp back
        cbs.textContent = 'ประทับ "ตัวปลอม"';
        if (t.classList.contains('bw-clone')) { await reach.putBack(); reach.remove(); q('.bw-clone').classList.remove('armed'); mode = 'read'; goal(); continue; }
        await reach.slam(t.dataset.z === 'A' ? booth3.cardA : booth3.cardB); await wait(350);
        reach.remove(); q('.bw-clone').classList.remove('armed');
        if (t.dataset.z !== C.clone) {   // a wrong stamp is the one real loss: the clone gets the REAL stamp
          lastErr = 'ดูให้ดีก่อนประทับ: ' + C.hint.face; firstTrap.v ??= C.hint.face; log('cp_miss', { case: C.id, step: 'face', try: att });
          delete d.dataset.cs; await failScene(C, fake, real, (att + 1) % 2 === 1 && !!CP_ALT[C.id]); throw FAIL;
        }
        break;
      }
      // 2. why? A PISA-style question with tempting wrong answers
      { const o = C.proofLine || { who: C.look === 'boss' ? 'me' : 'boss', t: C.look === 'boss' ? 'ตัวปลอม... ทีนี้ต้องพิสูจน์ให้ได้' : 'ใช่แล้ว! ทีนี้บอกผมหน่อย ทำไมถึงเป็นคนนี้?' }; line(o.who, o.t); }
      let order = C.question.opts.map((_, i) => i);
      if (att) order.sort(() => Math.random() - 0.5);
      if (support >= 2 || help >= 2) { const drop = order.find(i => i !== C.question.ok); order = order.filter(i => i !== drop); }
      const why = document.createElement('div'); why.className = 'why2';
      why.innerHTML = `<div class="why-c"><small>คำถาม</small><h3>${esc(C.question.t)}</h3><div class="why-q">${order.map(i => `<button data-i="${i}">${esc(C.question.opts[i])}</button>`).join('')}</div></div>`;
      d.appendChild(why); d.classList.add('asking'); mode = 'q';
      try {
        for (;;) {
          line('task', 'เลือกคำตอบที่มีเหตุผลดีที่สุด', 'task');
          const t = await wait4('.why2 .why-q button:not([disabled])', 'pick-q');
          if (+t.dataset.i === C.question.ok) { t.classList.add('good'); ui.sfx.good(); await wait(700); break; }
          t.classList.add('bad'); t.disabled = true; miss.q++; ui.sfx.bad();
          const cat = C.qtrap && C.qtrap[+t.dataset.i]; firstTrap.v ??= cat ? TRAPNAME[cat] : null; lastErr = (C.qwhy && C.qwhy[+t.dataset.i]) || C.hint.q; log('cp_miss', { case: C.id, step: 'q', opt: +t.dataset.i, trap: cat, try: att });
          coach.wrongQ(miss.q, +t.dataset.i);
          if (miss.q === 3) why.querySelectorAll('.why-q button:not([disabled])').forEach(b => { if (+b.dataset.i !== C.question.ok && why.querySelectorAll('.why-q button:not([disabled])').length > 2) { b.disabled = true; b.classList.add('gone'); } });
          if (miss.q >= 4) why.querySelector(`.why-q button[data-i="${C.question.ok}"]`).classList.add('pulse');
        }
      } finally { why.remove(); d.classList.remove('asking'); }
      // 3. evidence: one line from the clone's paper + the line in another paper, that together PROVE the chosen answer
      if (ci === 0 && !att) line(C.look === 'boss' ? 'me' : 'boss', 'หลักฐานต้องพิสูจน์คำตอบที่เธอเลือก: บรรทัดหนึ่งจากกระดาษตัวปลอม กับบรรทัดในอีกแผ่นที่ขัดกัน');
      mode = 'ev'; zdoc.innerHTML = `<div class="evh">หลักฐาน: แตะ 2 บรรทัดที่พิสูจน์คำตอบของเธอ (ฝั่งละ 1 บรรทัด)</div><div class="ev2"><div class="evc">${C.docs[C.clone]}</div><div class="evc">${C.docs[C.vs]}</div></div>`;
      focus(zdoc); zoom.classList.remove('hidden'); d.classList.add('zooming', 'evid'); mark(null);
      const [colC] = zdoc.querySelectorAll('.evc'); zdoc.querySelectorAll('.evc').forEach((c, i) => c.insertAdjacentHTML('afterbegin', `<div class="evt">${i ? 'อีกแผ่น' : 'กระดาษของตัวปลอม'}</div>`));
      const okKeysC = new Set(C.pairs.map(p => p[0])), okKeysV = new Set(C.pairs.map(p => p[1]));
      { const ans = document.createElement('div'); ans.className = 'evans'; ans.textContent = 'คำตอบของเธอ: ' + C.question.opts[C.question.ok]; zdoc.prepend(ans); }
      for (;;) {
        line('task', 'ซ้าย: กระดาษของตัวปลอม · ขวา: อีกแผ่น · แตะบรรทัดที่พิสูจน์คำตอบ ฝั่งละ 1 บรรทัด', 'task');
        let pc = null, pv2 = null;
        while (!pc || !pv2) {
          const t = await wait4('.zoom .ln', 'pick-line');
          if (colC.contains(t)) { if (pc) pc.classList.remove('sel'); pc = t; } else { if (pv2) pv2.classList.remove('sel'); pv2 = t; }
          t.classList.add('sel'); ui.sfx.click();
        }
        if (C.pairs.some(([x, y]) => x === pc.dataset.k && y === pv2.dataset.k)) { [pc, pv2].forEach(e => { e.classList.remove('sel'); e.classList.add('good'); }); ui.sfx.good(); break; }
        [pc, pv2].forEach(e => { e.classList.remove('sel'); e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 700); });
        miss.ev++; ui.sfx.bad(); log('cp_miss', { case: C.id, step: 'ev', pair: [pc.dataset.k, pv2.dataset.k], try: att });
        lastErr = C.hint.ev; coach.wrongEv(miss.ev, okKeysC.has(pc.dataset.k), okKeysV.has(pv2.dataset.k));
        if (miss.ev >= 3) C.pairs[0].forEach(k => zdoc.querySelectorAll(`.ln[data-k="${k}"]`).forEach(e => e.classList.add('focus')));
        if (miss.ev >= 4) C.pairs[0].forEach(k => zdoc.querySelectorAll(`.ln[data-k="${k}"]`).forEach(e => e.classList.add('pulse')));
      }
    } catch (e) {
      if (e !== FAIL) throw e;
      // ---- the case restarts: different papers, sides swapped, more help ----
      d.classList.remove('evid', 'zooming', 'asking', 'pick-face', 'pick-q', 'pick-line'); zoom.classList.add('hidden'); q('.bw-clone').classList.remove('armed');
      const w = d.querySelector('.why2'); if (w) w.remove();
      scene.remove(P.A); scene.remove(P.B);
      tries[C.id] = att + 1; streak = 0;
      log('cp_fail', { case: C.id, try: att, last: lastErr });
      ci--; continue;
    }
    d.classList.remove('evid');
    await wait(700); zoom.classList.add('hidden'); d.classList.remove('zooming');
    // worked-example players prove it on one short new question
    if (help >= 3 && C.transfer) {
      for (;;) { const T = C.transfer; const i = await ui.modal(`<h2>ลองอีกข้อ</h2><p>${esc(T.t)}</p>`, T.opts.map(t => ({ t, c: 'ghost' })));
        if (i === T.ok) { ui.sfx.good(); break; } ui.sfx.bad(); await ui.say([{ who: C.look === 'boss' ? 'me' : 'boss', text: C.hint.q, mood: 'think' }]); }
    }
    q(`.mon-half[data-p="${C.clone}"]`).classList.add('stamped'); ui.sfx.whoosh(); await wait(500);
    // ---- the coach adapts for the next case ----
    const sig = coach.sig(), clean = !miss.q && !miss.ev && !att && !sig.rush && !sig.nofile;
    const sup0 = support;
    if (clean) { streak++; support = Math.max(0, support - 1); } else if (miss.q + miss.ev >= 2 || sig.rush || att) { streak = 0; support = Math.min(2, support + 1); } else streak = 0;
    caseLog.push({ name: C.name, tries: att + 1, q: miss.q, ev: miss.ev, sig: { ...sig }, support: sup0 });
    log('cp_case', { case: C.id, misses: miss, tries: att + 1, sig, support: sup0, next: support });
    st.results.push({ case: 'cp_' + C.id, name: C.name, misses: miss.q + miss.ev, tries: att + 1, help: sup0, trap: firstTrap.v });
    if (ci < CP_CASES.length - 1 && C.look !== 'boss') line('boss', clean ? (streak >= 2 ? 'เยี่ยมมาก! เธอไม่ต้องให้ผมช่วยแล้ว เคสหน้าผมจะเงียบนะ' : 'เยี่ยม อ่านครบ เทียบครบ แบบนี้แหละ') : support > sup0 ? 'ไม่เป็นไร เคสหน้าผมจะช่วยมากขึ้นนะ' : 'ดีมาก ไปต่อ', '', clean ? -1 : 1);
    await wait(1200);
    // ---- resolve: the clone is zapped and pulled into the cage (or tears free and runs) ----
    delete d.dataset.cs;
    if (C.runs) await runaway(fake);
    else {
      purple(fake); await wait(900);
      await ui.wipeIn(); showDesk(false); seat(); await ui.wipeOut();
      ui.sfx.bad(); const fx0 = fake.position.x, fz0 = fake.position.z;
      const zap = new THREE.PointLight('#B48CFF', 0, 5); zap.position.set(fx0, 1.2, fz0 + 0.4); scene.add(zap);
      for (let k = 0; k < 8; k++) { opac(fake, k % 2 ? 1 : 0.15); zap.intensity = k % 2 ? 0 : 14; fake.position.x = fx0 + (Math.random() - 0.5) * 0.12; await wait(70); }
      scene.remove(zap); opac(fake, 1); fake.position.x = fx0;
      ui.sfx.whoosh(); opac(fake, 0.5); await toCage(fake); opac(fake, 1); caged++;
      await ui.say([{ text: C.caught }]);
    }
    if (C.look === 'boss') { await ui.say([{ who: 'c' + (C.clone === 'A' ? 'B' : 'A'), text: C.thanks, mood: 'happy' }, ...C.after]); lastReal = real; }   // the real boss stays outside with Kapi
    else {
      const wbr = wristband(real); cpStage.doorLight.intensity = 6; ui.sfx.good();
      await ui.say([{ who: 'c' + (C.clone === 'A' ? 'B' : 'A'), text: C.thanks, mood: 'happy' }, ...C.after]);
      await pathTo(real, [[real.position.x, -14.4], [0.58, -14.4], [0.58, -16.6]], 900);
      real.visible = false; cpStage.doorLight.intensity = 0;
    }
    if (CP_CASES[ci + 1] && CP_CASES[ci + 1].fromDark) await montage();
    else if (ci === 0) await ui.say([{ who: 'me', text: 'เฮ้อ... คนแรกเอง แถวยังยาวอีกเยอะ', mood: 'worried' }]);   /* 28 Nov: 'two more' line removed */
  }
  try { localStorage.setItem('kapi_coach', JSON.stringify({ support, traps: trapSeen, signals, from: 'g3' })); } catch (e) { }
  st.coach = { caseLog, trapSeen, signals, support0, support };
  // ---- the cliffhanger: the cage answers, a signal goes up, and for one frame we see who is really behind it ----
  showDesk(false); cpCam(false); seat();
  if (lastReal) { boss.position.copy(lastReal.position); boss.rotation.y = lastReal.rotation.y; lastReal.visible = false; } else boss.position.set(1.62, 0, -15.2);
  boss.visible = true; ui.sfx.bad();
  const beamM = new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 30, 10, 1, true), beamM); beam.position.set(cpStage.cage.position.x - 3, 15, cpStage.cage.position.z - 5); beam.rotation.set(-0.3, 0, 0.25); scene.add(beam);
  for (let k = 0; k < 10; k++) { cageIn.forEach(o => opac(o, k % 2 ? 1 : 0.25)); beamM.opacity = Math.min(0.7, k * 0.09); ui.sfx[k % 3 ? 'pop' : 'bad'](); await wait(140); }
  cageIn.forEach(o => opac(o, 1));
  await ui.say([{ text: 'ตัวปลอมทุกตัวในกรงกระพริบพร้อมกัน... แล้วสัญญาณสีม่วงก็พุ่งขึ้นฟ้า ไปทางชายเมือง' }]);
  await ui.wipeIn(); showDesk(true); [booth3.cardA, booth3.cardB].forEach(c => c.visible = false); await ui.wipeOut();
  ui.sfx.music('scheme_bunny', { fadeIn: 300 }); const gl = document.createElement('div'); gl.className = 'hijack tiny'; { const [x, y, w, h] = rectOf(booth3.tv); Object.assign(gl.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); }
  gl.innerHTML = `<div class="tv-room"><i></i><i></i><i></i><i></i><img src="${bunImg('worried')}" alt=""></div><b>● LIVE · BUNNELIUS TV</b>`; d.appendChild(gl); ui.sfx.lose();
  await wait(1600);
  await ui.say([{ text: 'เสียงกระซิบแผ่ว ๆ จากจอ: "...พวกเขาลืมฉันไปแล้ว"' }]);   // no portrait: the big avatar would spoil the tiny reveal
  gl.classList.add('off'); await wait(500); gl.remove();
  await ui.say([{ who: 'me', text: 'เมื่อกี้... ตัวเล็กนิดเดียวเอง นั่นคือบันนีเลียสตัวจริงเหรอ?', mood: 'surprised', emo: '?' }]);
  await ui.wipeIn(); showDesk(false); scene.remove(beam); await ui.wipeOut();
  await ui.say([{ who: 'boss', text: '...ผมรู้จักเธอ', mood: 'worried' }, { who: 'boss', text: 'กลับ HQ ก่อน มีเรื่องที่ผมต้องเล่าให้ฟัง', mood: 'think' }]);
  d.remove(); document.body.classList.remove('cp-on');
  await cpReport();
}
async function intro() {
  st.phase = 'intro'; st.lock = true; document.body.classList.add('noir');
  const bossHome = boss.position.clone();
  // ---- 1. late night at Kapi's own desk ----
  const DX = LAP.g.position.x, DZ = LAP.g.position.z;
  player.position.set(DX, 0, DZ + 0.95); player.rotation.y = Math.PI; boss.position.set(OF.x + OB.x, 0, OF.z + OB.z);
  shot([DX + 0.8, 2.0, DZ + 2.1], [DX, 0.9, DZ - 0.1], 50); camera.position.set(DX + 0.8, 2.0, DZ + 2.1); lookCur.set(DX, 0.9, DZ - 0.1);   // high over Kapi's shoulder: the laptop screen stays in view
  await ui.wipeOut();
  await ui.say([{ text: 'สองทุ่มกว่า ออฟฟิศเงียบสนิท เหลือแค่คาปี้ที่ยังพิมพ์รายงานคดีอยู่คนเดียว' }, { who: 'me', text: 'อีกนิดเดียวก็เสร็จแล้ว...', mood: 'think' }]);
  // ---- 2. the laptop gets hacked ----
  ui.sfx.bad();
  for (let k = 0; k < 8; k++) { LAP.draw('glitch'); document.body.classList.toggle('flick', k % 2 === 0); await wait(90); }
  document.body.classList.remove('flick'); LAP.draw('live'); ui.sfx.music('livestream', { fadeIn: 200 });   /* 28 Nov music */
  await ui.say([{ who: 'me', text: 'เอ๊ะ!? จอ... ขึ้นว่า LIVE?', mood: 'surprised', emo: '!' }]);
  // zoom right into the laptop screen
  $('#vn').classList.add('clear');
  const c0 = camera.position.clone(); diveLock.on = true;
  await tween(900, k => { const e = k * k; camera.position.lerpVectors(c0, new THREE.Vector3(DX, 1.12, DZ + 0.45), e); camera.lookAt(LAP.pos); });
  await liveStream([
    { t: 'MUHAHAHA!!! ทดสอบ ทดสอบ... ได้ยินกันไหม ชาวเมืองคาปี้ทั้งหลาย', mood: 'happy' },
    { t: 'ข้าคือ บันนีเลียส! ผู้ยิ่งใหญ่ที่สุดในโลกออนไลน์!', mood: 'neutral', big: 1 },
    { t: 'เจ้าคาปี้... แกกล้าดียังไง มาทำลายไวรัสของข้า!', mood: 'worried' },
    { t: 'คราวนี้ข้าจะเรียกบันนี่บอท มาขโมยข้อมูลของทุกคน แล้วทำลาย HQ ของแกให้ราบ!', mood: 'neutral' },
    { t: 'แต่ก่อนอื่น... ข้ามีของขวัญให้หมู่บ้านบึงคาปี้ ฮิฮิ', mood: 'happy' },
    { t: 'แกจะได้รู้ซึ้งถึงความโกรธของข้า!', mood: 'worried', big: 1 },
    { fn: async d => { d.classList.add('stomp'); await thump(); d.classList.remove('stomp'); const k = OFFICE.EOTM && OFFICE.EOTM.kapi; if (k) k.userData.setPeel(0.8); } },   // the thump shakes Kapi's photo half off the wall
  ]);
  diveLock.on = false; $('#vn').classList.remove('clear');
  // ---- 3. the clones ----
  await ui.wipeIn();
  await cloneScene();
  // ---- 4. back in the office: the boss's desk phone rings ----
  ui.sfx.music('opening', { vol: 0.25 });
  player.position.set(DX, 0, DZ + 0.95); player.rotation.y = Math.PI;
  shot([DX + 1.6, 1.5, DZ + 2.4], [DX, 1.0, DZ], 50); camera.position.set(DX + 1.6, 1.5, DZ + 2.4); lookCur.set(DX, 1.0, DZ); LAP.draw('work');
  await ui.wipeOut();
  ui.sfx.ringing(true); await wait(1400);
  await ui.say([{ text: 'กริ๊ง! โทรศัพท์บนโต๊ะดังขึ้น' }]); ui.sfx.ringing(false);
  await ui.say([ { who: 'boss', text: `${st.name}... เข้ามาที่ห้องผมเดี๋ยวนี้`, mood: 'worried' }]);
  await ui.wipeIn();
  boss.position.set(OF.x + OB.x, 0, OF.z + OB.z); boss.rotation.y = 0; player.position.set(OF.x + OB.x + 0.5, 0, OF.z + OB.z + 1.6); player.rotation.y = Math.PI;
  shot([OF.x - 2.2, 3.0, OF.z + 2.6], [OF.x + OB.x, 1.3, OF.z + OB.z], 50); camera.position.set(OF.x - 1.6, 3.4, OF.z + 3.6); lookCur.set(OF.x + OB.x, 1.3, OF.z + OB.z);
  await ui.wipeOut();
  await ui.say([
    { who: 'boss', text: '...', mood: 'worried' },
    { text: 'Mr. Monkey ไม่พูดอะไรสักคำ เขาลุกขึ้นช้า ๆ แล้วเดินไปที่หน้าต่าง' },
  ]);
  // cutscene: Mr. Monkey walks along the window wall and pulls each blind down
  $('#vn').classList.add('clear');
  shot([OF.x - 4.2, 2.4, OF.z - 1.2], [OF.x - 5.8, 1.8, OF.z - 6], 2.2);
  player.visible = false;   // keep Kapi out of this shot
  { const to = new THREE.Vector3(boss.position.x, 0, OF.z - 3.85), from = boss.position.clone(); boss.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); await tween(Math.max(200, from.distanceTo(to) * 380), k => boss.position.lerpVectors(from, to, k)); }
  for (let i = 0; i < OFFICE.blinds.length; i++) {
    const b = OFFICE.blinds[i], from = boss.position.clone(), to = new THREE.Vector3(OF.x + b.x, 0, OF.z - 3.85);   // in front of the desk, reaching up to the cord
    boss.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    await tween(Math.max(250, from.distanceTo(to) * 380), k => boss.position.lerpVectors(from, to, k));
    boss.rotation.y = Math.PI; ui.sfx.whoosh(); await OFFICE.closeBlind(i, 600); await wait(120);
  }
  // one desk lamp on
  const lamp = new THREE.PointLight('#FFC874', 0, 9); lamp.position.set(OF.x + OB.x, 2.2, OF.z + OB.z); scene.add(lamp); ui.sfx.pop();
  await tween(500, k => lamp.intensity = k * 14);
  const glow = document.createElement('div'); glow.id = 'lampglow'; document.body.appendChild(glow);
  boss.rotation.y = 0; player.visible = true; shot([OF.x - 2.2, 3.0, OF.z + 2.6], [OF.x + OB.x, 1.3, OF.z + OB.z], 2);
  $('#vn').classList.remove('clear');
  // the briefing, then the checkpoint (the old detective cases only run with ?old=1)
  if (!Q.has('old')) { await briefing(); glow.remove(); scene.remove(lamp); return checkpoint(); }
  boardShot(2.2); await wait(1200);
  await showBoard(ui, { cls: 'noir', title: 'คดีลับของบันนี่บอท', ...caseBoard(), caption: 'คืนนี้มีรายงานเข้ามาอีก <b>3 เรื่อง</b> แต่ละเรื่องหลอกคนคนละแบบ', btn: 'รับคดี' });
  await ui.say([
    { who: 'boss', text: 'ร้านขายยา ร้านก๋วยเตี๋ยว และธนาคาร... ทุกที่เจอข้อความหลอกคนละแบบ', mood: 'worried' },
    { who: 'boss', text: 'แต่คนร้ายมักทิ้งร่องรอยเดิมไว้เสมอ: เบอร์โทร ชื่อบัญชี หรือที่ส่งข้อความ', mood: 'think' },
    { who: 'boss', text: `${st.name} คืนนี้เธอไม่ใช่ซูเปอร์ฮีโร่ เธอคือนักสืบ`, mood: 'neutral' },
  ]);
  // the coat and hat
  const fl = document.createElement('div'); fl.id = 'flash'; document.body.appendChild(fl); ui.sfx.whoosh();
  await wait(280); plain.visible = false; suit.visible = true; body = suit; st.suit = true; ui.setCast('me', { name: st.name, color: '#8A5A36', img: meImg, side: 'L', pitch: 1.25, size: 0.68 }); burst('#B08A5E', player.position, 3);
  await wait(500); fl.remove(); ui.sfx.good();
  await ui.say([{ who: 'me', text: 'นักสืบคาปี้ รับคดีนี้เอง!', mood: 'happy', emo: '!' }]);
  await ui.modal(`<h2>🕵️ วิธีสืบคดี</h2><div class="steps"><div><b>🔍 ตรวจ</b>แตะจุดที่น่าสงสัยในหลักฐาน</div><div><b>⚖️ ตัดสิน</b>เชื่อได้ไหม เพราะอะไร</div><div><b>🖐️ รอยนิ้วมือ</b>หาสิ่งที่ตรงกับบอร์ดคดี</div></div><p class="sub">ไม่มีคะแนน ไม่มีจับเวลา แตะผิดก็แค่ได้รู้ว่าอะไรไม่ใช่หลักฐาน</p>`, [{ t: 'ออกสืบ!', c: 'green' }]);
  // out through the lift, past the frame
  await ui.wipeIn(); player.position.set(OF.x - 6.4, 0, OF.z + 3.6); player.rotation.y = -Math.PI / 2;
  shot([OF.x - 5.4, 2.4, OF.z + 5.2], [OF.x - 8.6, 1.4, OF.z + 3.6], 50); await ui.wipeOut();
  OFFICE.liftOpen(true); await walkTo(OF.x - 7.6, OF.z + 3.6, 2.4); await walkTo(OF.x - 8.5, OF.z + 3.6, 2.0); player.rotation.y = 0; await wait(300); OFFICE.liftOpen(false); await wait(600);
  await ui.wipeIn(); glow.remove(); scene.remove(lamp); boss.position.copy(bossHome);
  player.position.set(1.6, 0, -6.6); player.rotation.y = Math.PI; camT.copy(player.position); camShot = null;
  await ui.wipeOut(); log('intro_done');
  startExplore();
}
function startExplore() {
  ui.sfx.music('scheme_bunny', { vol: 0.22 });   /* 28 Nov: the city at night, Bunnelius is out there */
  document.body.classList.add('noir');
  st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
  ui.toast(`เดินไปที่จุด 🔍 แล้วกดปุ่มสืบ<br><small>${walkText()}</small>`, 4500);
}
try { ui.quest.face = bossImg('worried'); } catch (e) { }
guideButton(ui, () => st.lock);
window.__g3 = { st, CL, POI, player, ui, LOG, camera, scene, THREE, caseScene, boardFinale, reveal, ending, showReport, intro, startExplore, hud, CASE };
window.__g2 = window.__g3;   // test scripts use __g2

// ---------- start: loading screen waits for a tap (also unlocks sound) ----------
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
// developer jumps. Game 3 is the clone checkpoint (?jump=cp). The old detective cases (pharm | noodle | bank | board | chase | reveal | end | report, or ?old=1) are kept in the code but not in the menu.
const suitUp = () => { plain.visible = false; suit.visible = true; body = suit; st.suit = true; ui.setCast('me', { name: st.name, color: '#8A5A36', img: meImg, side: 'L', pitch: 1.25, size: 0.68 }); };
async function devJump(j) {
  suitUp(); await ui.wipeOut(); document.body.classList.add('noir');
  if (ORDER.includes(j)) { const C = CASE[j]; player.position.set(C.at[0] - Math.sin(C.ry) * -1.2, 0, C.at[1] + Math.cos(C.ry) * 1.2); startExplore(); st.lock = false; return caseScene(j); }
  ORDER.forEach(id => { st.done[id] = true; st.fps.push(id); st.results.push({ case: id, misses: 1, judgeFirst: 1 }); });
  if (j === 'board') { startExplore(); return boardFinale(); }
  if (j === 'chase' || j === 'reveal') { st.chase = true; player.position.set(-6.6, 0, 6.6); startExplore(); if (j === 'reveal') return reveal(); return; }
  if (j === 'cp') { plain.visible = true; suit.visible = false; body = plain; st.suit = false; ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 }); return checkpoint(); }
  if (j === 'end') return ending();
  if (j === 'report') return Q.has('old') ? showReport() : cpReport();
}
devPanel();
$('#loading').addEventListener('click', async () => {
  $('#loading').remove();
  if (JUMP) devJump(JUMP);
  else if (Q.has('skip')) devJump('cp');   // skip the intro: straight to the clone checkpoint
  else intro();
}, { once: true });
