// Game 2 (Understand): ทีมฮีโร่ปราบข่าวลวง. Storyboard frame: Mr. Monkey gives the agent a super suit, the fake
// 5,000 baht message reaches the phone, the super GPS shows 3 city residents who need help (each holds one part of
// the message and needs one suit power), then the report to the boss (boss stage B1/B2) and the hack cliffhanger.
// The adaptive L1-L3 engine, stars, evidence step and two-tier items follow the game doc. Content lives in g2data.js.
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, skyAndClouds, colliders, animated, gradTex, shophouses, streetWires, lanterns } from './world.js';
import { thaiCity, CITY_MODELS } from './city.js';
import { saveReport, openReportBook, starsFor } from './reportbook.js';
import { reportFace } from './reportface.js';
import { makeCritter, animateCritter } from './critters.js';
import { makeBaboon, animateMonkey } from './monkey.js';
import { createUI, createControls, esc, gloom, tapTalk, walkText, talkText, clearOfHud } from './ui.js';
import { portrait } from './portrait.js';
import { makeBunnybot } from './bunnybot.js';
import { guideButton } from './guidebook.js';
import { icon } from './icons.js';
import { HEROES, MESSAGE, G2CARDS, BOSS } from './g2data.js';
import { DEV, JUMP, devPanel, devTag } from './dev.js';
import { bond } from './confidant.js';
import { t as tr } from './i18n.js';
import { createPhoneBattle } from './phonebattle.js';
import { showBoard, photo } from './caseboard.js';
import { makeCityBus } from './busmodel.js';
import { buildOffice } from './officefloor.js';
import { eotmFrame } from './eotm.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const ORDER = ['TH', 'LR', 'EL'];
const st = { lock: true, focus: null, phase: 'loading', name: 'คาปี้', done: {}, stars: {}, cards: [], results: [], heroes: [], lastStars: null, boss: {}, suit: false, pieces: [] };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st); ui.sfx.preloadMusic(['opening', 'suit', 'flying', 'phone_dive', 'inside_the_phone', 'critical_attack', 'defeat', 'celebration', 'livestream']); ui.sfx.music('loading');   /* 28 Nov: loading-screen music */
const LOG = { scene: 'g2', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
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
const BG = new THREE.Color('#CFEAF2'); scene.background = BG; scene.fog = new THREE.Fog(BG, 36, 70);
const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 160); camera.layers.enable(1);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9D9B0', 2.0));
const sun = new THREE.DirectionalLight('#FFF4DE', 2.0);           // bright midday city light
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const sky = skyAndClouds(scene, '#8FD0E6', '#CFEAF2');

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
const OFFICE = buildOffice(scene, { ox: OF.x, oz: OF.z, mess: 1, useColliders: false, kapi: portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'eotm_me' }), kapiName: st.name, fish: portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeCritter('fish'), key: 'eotm_fish' }) });
const OB = OFFICE.BOSS, W = (x, z) => [OF.x + x, OF.z + z];   // office-local to world
scene.userData.board = new THREE.Vector3(OF.x - 3.3, 1.55, OF.z - 3.0);
// camera on the standing case board (it faces south-west, toward the boss's desk)
const boardShot = (speed = 2.2) => { const B = scene.userData.board; boss.position.set(B.x + 0.1, 0, B.z - 1.3); boss.rotation.y = -1.2; player.position.set(B.x - 1.7, 0, B.z + 1.35); player.rotation.y = Math.atan2(B.x - player.position.x, B.z - player.position.z); shot([B.x - 2.7, 1.9, B.z + 1.0], [B.x - 0.2, 1.45, B.z - 0.3], speed); };

// ---------- inside the phone: battle arena (our palette: ink, yuzu, maple, cream; Bunnybot's glitch purple) ----------
const AR = { x: -90, z: 0 };
const arena = new THREE.Group(); arena.position.set(AR.x, 0, AR.z); scene.add(arena);
{
  const fl = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: '#2A1E16' })); fl.rotation.x = -Math.PI / 2; arena.add(fl);
  const grid = new THREE.GridHelper(32, 32, PAL.yuzu, '#5A3F2C'); grid.position.y = 0.01; arena.add(grid);
  [5.2, 5.5].forEach((r, i) => { const t = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.12, 64), new THREE.MeshBasicMaterial({ color: i ? PAL.maple : PAL.yuzu, side: THREE.DoubleSide })); t.rotation.x = -Math.PI / 2; t.position.y = 0.02; arena.add(t); });
  // tall "app icon" pillars and chat bubbles floating in the dark: the inside of a phone
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 11 + (i % 3); const h = 3 + (i * 7 % 5);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, 1.6), new THREE.MeshBasicMaterial({ color: [PAL.yuzu, '#5A3F2C', PAL.maple, '#8B5CF6'][i % 4] })); m.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); arena.add(m); }
  arena.userData.bits = [];
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.06), new THREE.MeshBasicMaterial({ color: i % 2 ? PAL.yuzu : PAL.maple })); const a = i * 2.1; m.position.set(Math.cos(a) * (4 + i % 5), 2 + (i % 4), Math.sin(a) * (4 + i % 5) - 2); arena.add(m); arena.userData.bits.push(m); }
  // the viruses (Bunnybot's work): one body per floor, each its own colour and shape, all with the same angry eyes
  //   TH old-photo virus: purple spiky ball · LR fake-link virus: green crystal with chain links · EL fake-voice boss: red speaker with sound rings + crown
  const v = new THREE.Group(); v.position.set(0, 2.1, -3.2); arena.add(v);
  const coreM = new THREE.MeshToonMaterial({ color: '#8B5CF6', gradientMap: gradTex, emissive: '#3B1E80' });
  const spin = new THREE.Group(); v.add(spin);   // children[0]: the part that rotates
  const bodies = {};
  { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), coreM); g.add(core);
    const pos = new THREE.IcosahedronGeometry(1.05, 0).attributes.position; const seen = new Set();
    for (let i = 0; i < pos.count; i++) { const p = new THREE.Vector3().fromBufferAttribute(pos, i); const k = p.toArray().map(n => n.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), coreM); sp.position.copy(p.clone().multiplyScalar(1.15)); sp.lookAt(p.clone().multiplyScalar(3)); sp.rotateX(Math.PI / 2); g.add(sp); }
    bodies.TH = g; }
  { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), coreM); core.scale.y = 1.25; g.add(core);
    const linkM = new THREE.MeshToonMaterial({ color: '#BFF5D6', gradientMap: gradTex });
    [0, 1, 2].forEach(i => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 8, 18), linkM); const a = i / 3 * Math.PI * 2; t.position.set(Math.cos(a) * 1.55, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.55); t.rotation.set(a, a * 0.5, 0); g.add(t); });
    bodies.LR = g; }
  { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), coreM); g.add(core);
    const ringM = new THREE.MeshBasicMaterial({ color: '#FFB067', transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    [1.45, 1.8, 2.15].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 40), ringM); t.rotation.x = Math.PI / 2; g.add(t); });
    bodies.EL = g; }
  Object.values(bodies).forEach(g => { g.visible = false; spin.add(g); });
  // the boss wears a crown (does not spin)
  const crown = new THREE.Group(); const crM = new THREE.MeshToonMaterial({ color: '#FFD23F', gradientMap: gradTex });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.22, 10, 1, true), crM); crown.add(band);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 5), crM); c.position.set(Math.cos(a) * 0.5, 0.26, Math.sin(a) * 0.5); crown.add(c); }
  crown.position.set(0, 1.25, 0); crown.rotation.z = 0.15; crown.visible = false; v.add(crown);
  [-0.36, 0.36].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFF9EE' })); e.position.set(x, 0.18, 0.95); v.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#2A1E16' })); pu.position.set(x, 0.16, 1.12); v.add(pu);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: '#2A1E16' })); br.position.set(x, 0.46, 1.06); br.rotation.z = x > 0 ? 0.45 : -0.45; v.add(br); });
  const lt = new THREE.PointLight('#FFFFFF', 30, 12); lt.position.set(0, 0, 1.5); v.add(lt);
  v.userData.bodies = bodies; v.userData.crown = crown; v.userData.light = lt; bodies.TH.visible = true;
  arena.userData.virus = v; arena.userData.coreM = coreM; arena.visible = false;
}
const ARENA_BG = new THREE.Color('#1C130D');
const VP = { x: 7, y: 1.6, z: -2, kx: 0.5, kz: 4.5 };   // virus spot and Kapi's spot in the arena (camera solved for 844x390)
const arenaFx = {
  saved: null, t: 0, hit: 0, lunge: 0, dying: 0,
  setFloor(F, k) { const v = arena.userData.virus; this.dying = 0; v.visible = true; v.userData.base = F.boss ? 1.3 : 1; v.scale.setScalar(v.userData.base); arena.userData.coreM.color.set(F.color);
    const B = v.userData.bodies; Object.keys(B).forEach(id => B[id].visible = id === (B[F.hid] ? F.hid : 'TH')); v.userData.crown.visible = !!F.boss; v.userData.light.color.set(F.color); this.glow = new THREE.Color(F.color).multiplyScalar(0.35); },
  firewall() { this.fire = 1; },
  enter() {
    const v = arena.userData.virus; v.scale.setScalar(1); v.visible = true; this.dying = 0; this.fire = 0;
    this.saved = { p: player.position.clone(), r: player.rotation.y, hover };
    arena.visible = true; sky.dome.visible = false; scene.background = ARENA_BG; scene.fog.color.copy(ARENA_BG); scene.fog.near = 14; scene.fog.far = 34;
    // Pokémon framing: over Kapi's shoulder (big, from behind, bottom-left), the virus small and far away top-right
    player.position.set(AR.x + VP.kx, 0, AR.z + VP.kz); player.rotation.y = Math.atan2(VP.x - VP.kx, VP.z - VP.kz); hover = 0; st.inArena = true;
    camShot = { pos: new THREE.Vector3(AR.x, 1.6, AR.z + 7.5), look: new THREE.Vector3(AR.x + 2, -0.5, AR.z - 3), speed: 50 };
  },
  exit() {
    arena.visible = false; sky.dome.visible = true; scene.background = BG; scene.fog.color.copy(BG); scene.fog.near = 36; scene.fog.far = 70; st.inArena = false;
    if (this.saved) { player.position.copy(this.saved.p); player.rotation.y = this.saved.r; hover = this.saved.hover; } camShot = null;
  },
  hitV() { this.hit = 1; burst(PAL.yuzu, new THREE.Vector3(AR.x + VP.x, 0, AR.z + VP.z), 4); },
  hurtMe() { this.lunge = 1; },
  die() { this.dying = 1; burst(PAL.hl, new THREE.Vector3(AR.x + VP.x, 0, AR.z + VP.z), 6); },
  tick(dt, t) {
    if (!arena.visible) return;
    const v = arena.userData.virus, c = v.children[0];
    c.rotation.y += dt * 0.8; c.rotation.x = Math.sin(t * 0.7) * 0.3;
    this.hit = Math.max(0, this.hit - dt * 2.2); this.lunge = Math.max(0, this.lunge - dt * 2);
    const L = Math.sin(this.lunge * Math.PI); v.position.set(VP.x + Math.sin(this.hit * 30) * this.hit * 0.3 + (VP.kx + 1.2 - VP.x) * L, VP.y + Math.sin(t * 2) * 0.18 - 0.4 * L, VP.z + (VP.kz - 2.2 - VP.z) * L);
    arena.userData.coreM.emissive.set(this.hit > 0.5 ? '#FFFFFF' : (this.glow || '#3B1E80'));
    if (this.dying) { this.dying += dt; v.scale.setScalar(Math.max(0.001, (v.userData.base || 1) * (1 - (this.dying - 1) * 1.6))); c.rotation.y += dt * 12; }
    arena.userData.bits.forEach((b, i) => { b.position.y = 2 + (i % 4) + Math.sin(t * 1.3 + i) * 0.3; b.rotation.y = t * 0.5 + i; });
  },
};
// ---------- characters ----------
const fruit = (n, s, tint) => { const o = place(scene, FD(n), { s, tint }); scene.remove(o); return o; };
const LOOK = {
  yuzu: { polo: PAL.sakura, trim: '#C96E8C', collar: PAL.cream, scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, scale: 0.95, fur: '#B97B4F' },
  moji: { polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' },
  manao: { polo: PAL.meadow, trim: '#5E8E37', collar: PAL.cream, scarf: PAL.maple, scarfDark: '#A9452A', scarfLight: '#EE8A66', hideBag: true, hideCrest: true },
  bingsu: { polo: PAL.teal, trim: '#4E9E94', collar: PAL.cream, scarf: PAL.sakura, scarfDark: '#D9839E', scarfLight: '#FBC8D7', bag: PAL.maple, bagLight: '#EE8A66', bagDark: '#A9452A', hideCrest: true, scale: 0.78 },
};
const DRESS = {
  yuzu: c => { hat(c, fruit('orange', 2.0)); const cane = cyl(0.03, 0.03, 0.7, 0.32, 0.35, 0.12, '#7A4A26', c.userData.body); cane.rotation.z = 0.12; },
  moji: c => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), T('#FFF8EC')); m.scale.y = 0.7; hat(c, m, 0.08); },
  manao: c => hat(c, fruit('lemon', 1.8, '#C8F08A')),
  bingsu: c => hat(c, fruit('ice-cream-cup', 1.2)),
};
const MENTOR = { moji: { name: 'ปู่โมจิ', color: '#3F7A4F', pitch: 0.7 }, manao: { name: 'แม่มะนาว', color: '#6E9E3A', pitch: 1.05 }, bingsu: { name: 'น้องบิงซู', color: '#3E9C92', pitch: 1.5 } };
// the super suit: river blue with yuzu trim and a maple cape
const SUIT = { polo: PAL.river, trim: PAL.yuzu, collar: '#FFE08A', scarf: PAL.yuzu, scarfDark: PAL.yuzu2, scarfLight: '#FFCB6B', kapi: true, hero: true };
const plain = makeCapy({ kapi: true }); const suit = makeCapy(SUIT);
// the suit on a stand in the boss's office corner
{
  const stand = new THREE.Group(); stand.position.set(OF.x - 3.1, 0, OF.z - 5.1); scene.add(stand);
  cyl(0.55, 0.6, 0.3, 0, 0.15, 0, '#2A1E16', stand); cyl(0.5, 0.5, 0.04, 0, 0.32, 0, PAL.yuzu, stand);
  const man = makeCapy(SUIT); man.position.y = 0.34; man.scale.setScalar(0.95); stand.add(man);   // the suit on a headless-looking mannequin
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.0, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#CDEFF0', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = 1.32; stand.add(glass); cyl(0.64, 0.64, 0.06, 0, 2.34, 0, '#2A1E16', stand);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = 1.3; stand.add(beam);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#2A1E16'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#F4A72C'; g.font = 'bold 34px Mali, sans-serif'; g.textAlign = 'center'; g.fillText('SUPER SUIT', 128, 44); return new THREE.CanvasTexture(c); })() }));
  lbl.position.set(0, 0.2, 0.62); stand.add(lbl);
  scene.userData.suitStand = stand; scene.userData.suitMan = man; scene.userData.suitGlass = glass;
}
const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6, 1, 4), new THREE.MeshToonMaterial({ color: PAL.maple, gradientMap: gradTex, side: THREE.DoubleSide }));
cape.geometry.translate(0, -0.3, 0); cape.position.set(0, suit.userData.height * 0.62, -0.3); cape.rotation.x = 0.25; cape.castShadow = true; if (!suit.userData.hero) suit.add(cape);   /* 28 Nov: the suit model has its own cape; this old one stuck out of Kapi's head */
const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), T('#FFE08A')); emblem.position.set(0, suit.userData.height * 0.46, 0.33); suit.add(emblem);
const player = new THREE.Group(); player.add(plain, suit); suit.visible = false; scene.add(player); player.userData.vy = 0;
thaiCity(scene, { keep: [[14.4, 18.8, -5.6, -1.2], [0, 4.4, 14.2, 18.6], [-5.6, -1.2, 4.4, 8.8], [-10.5, -1.5, 11.6, 14.3]], player, extras: true });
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
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.2), T('#1B1E26')); brim.position.set(0, 0.01, 0.17); cap.add(brim); hat(o, cap, -0.03);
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
// residents who need help (one per suit power)
const CL = {
  TH: { at: [-4.0, 8.7], ry: 2.9 },
  LR: { at: [-2.55, 8.15], ry: -2.4 },
  EL: { at: [-5.45, 7.85], ry: 2.5 },
};
for (const id of ORDER) {
  const k = HEROES[id].client.kind, c = CL[id], o = k === 'yuzu' ? makeCapy(LOOK.yuzu) : makeCritter(k); if (k === 'yuzu') DRESS.yuzu(o); c.capy = k === 'yuzu'; o.position.set(c.at[0], 0, c.at[1]); o.rotation.y = c.ry; scene.add(o);
  colliders.push({ x: c.at[0], z: c.at[1], r: 0.45 }); c.obj = o; c.ry0 = c.ry;
  // GPS beacon above each resident
  const bc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 7, 20, 1, true), new THREE.MeshBasicMaterial({ color: HEROES[id].color, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  bc.position.set(c.at[0], 3.5, c.at[1]); bc.visible = false; c.beacon = bc;
  // a bench next to them
}
// city folk wandering (ambient)
const FOLK = [['fish', 6, 10, 'ข่าวแจกเงินอะไรนะ ใครก็ส่งต่อกันในกลุ่ม'], ['duck', 9, 4, 'วันนี้อากาศดีจัง ก๊าบ!'], ['owl', -9, -4, 'ฮู้ ๆ เห็นคนใส่ชุดซูเปอร์บินผ่านไปเมื่อกี้']].map(([k, x, z, line]) => { const o = makeCritter(k); o.position.set(x, 0, z); scene.add(o); return { obj: o, home: [x, z], ang: rng() * 6, line }; });

// ---------- cast ----------
const meImg = mood => portrait(st.suit ? SUIT : { kapi: true }, { side: 'L', mood, key: st.suit ? 'me_suit' : 'me' });
ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 });
const bossImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBaboon, key: 'baboon' });
ui.setCast('boss', { name: 'Mr. Monkey', color: '#4E8FA8', img: bossImg, side: 'R', pitch: 0.62 });
for (const [id, m] of Object.entries(MENTOR)) { const img = mood => portrait(LOOK[id], { side: 'R', mood, key: 'v_' + id, extra: DRESS[id] }); ui.setCast(id, { name: m.name + ' (วิทยุ)', color: m.color, img, side: 'R', pitch: m.pitch, size: id === 'bingsu' ? 0.62 : 0.7 }); m.img = img; }
for (const id of ORDER) { const c = HEROES[id].client; const img = c.kind === 'yuzu' ? (mood => portrait(LOOK.yuzu, { side: 'R', mood, key: 'v_yuzu', extra: DRESS.yuzu })) : (mood => portrait({ kapi: true }, { side: 'R', mood: 'neutral', build: () => makeCritter(c.kind), key: 'cl_' + id })); ui.setCast('c_' + id, { name: c.name, color: c.kind === 'yuzu' ? '#E26D8F' : HEROES[id].color, img, side: 'R', pitch: c.kind === 'yuzu' ? 1.1 : 1.0, size: c.kind === 'yuzu' ? 0.7 : 0.6 }); CL[id].img = img; }
const botImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBunnybot, key: 'bunnybot' });
ui.setCast('bot', { name: '???', color: PAL.glitch, img: botImg, side: 'R', pitch: 1.8 });   // nobody knows its name yet (revealed in Game 3)
setTimeout(() => { meImg('neutral'); bossImg('happy'); ORDER.forEach(id => CL[id].img()); }, 80);
// ---------- the scam photo: a real rendered snapshot (old relief-bag queue at the district office) ----------
function makeQueuePhoto() {
  const W = 640, H = 400;
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.setPixelRatio(1); R.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#BFDDEA');
  sc.add(new THREE.HemisphereLight('#FFF6E4', '#B49A78', 2.2)); const sl = new THREE.DirectionalLight('#FFF1D6', 1.6); sl.position.set(4, 8, 6); sc.add(sl);
  const cam = new THREE.PerspectiveCamera(38, W / H, 0.1, 100); cam.position.set(3.2, 2.4, 7.4); cam.lookAt(-0.4, 1.5, 0);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const bx = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); sc.add(m); return m; };
  bx(30, 0.1, 30, 0, -0.05, 0, '#D9C6A4');
  // district office: steps, columns, pediment, sign
  bx(7.4, 0.3, 2.2, -0.6, 0.15, -2.4, '#EFE6D6'); bx(7.0, 3.4, 1.6, -0.6, 1.9, -3.0, '#F6EEDF');
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.8, 12), M('#FFFBF2')); c.position.set(-3.4 + i * 1.12, 1.7, -1.95); sc.add(c); }
  const tri = new THREE.Shape(); tri.moveTo(-3.9, 0); tri.lineTo(3.9, 0); tri.lineTo(0, 1.1); tri.lineTo(-3.9, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.8, bevelEnabled: false }), M('#E8DCC6')); roof.position.set(-0.6, 3.62, -3.6); sc.add(roof);
  bx(7.6, 0.25, 2.0, -0.6, 3.5, -2.6, '#E8DCC6');
  const sg = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#2F6F8F'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF9EE'; c.textAlign = 'center'; c.font = '700 54px Mali'; c.fillText('ที่ว่าการอำเภอ', w / 2, 66); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.56), new THREE.MeshBasicMaterial({ map: sg })); sm.position.set(-0.6, 3.15, -1.75); sc.add(sm);
  // the banner that gives it away: relief bags, not money
  const bn = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#FFF4D6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#D9603B'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#D9603B'; c.textAlign = 'center'; c.font = '700 58px Mali'; c.fillText('จุดแจกถุงยังชีพ', w / 2, 84); });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: bn })); bm.position.set(1.9, 1.75, -1.0); sc.add(bm);
  [1.0, 2.2].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6), M('#6B5546')); p.position.set(x + 0.3, 0.8, -1.02); sc.add(p); });
  // stacked relief bags
  for (let i = 0; i < 5; i++) bx(0.45, 0.4, 0.35, 2.2 + (i % 3) * 0.5, 0.2 + Math.floor(i / 3) * 0.4, -1.2, '#F2E4C4');
  // the long queue of seniors
  const furs = ['#B9A08A', '#A68E78', '#C4B2A0', '#9C8470', '#BBA894', '#A99580', '#C9B8A6', '#B0987F'];
  const polos = ['#8DBF5A', '#F2A7BE', '#7FCFC4', '#F4A72C', '#2F6F8F', '#D9603B', '#C9A0DC', '#FFE08A'];
  for (let i = 0; i < 9; i++) {
    const o = makeCapy({ polo: polos[i % 8], trim: polos[(i + 3) % 8], collar: '#FFF9EE', scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, fur: furs[i % 8], scale: 0.85 + (i % 3) * 0.05 });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M('#F4F1EA')); hair.scale.y = 0.55; hat(o, hair, 0.0);
    o.position.set(1.4 - i * 0.78, 0, -0.6 + i * 0.62); o.rotation.y = Math.PI * 0.62; sc.add(o);
  }
  R.render(sc, cam);
  // old phone photo look: warm fade, grain, vignette, date stamp
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.filter = 'sepia(.28) saturate(.85) contrast(.95) brightness(1.05)'; c.drawImage(R.domElement, 0, 0); c.filter = 'none';
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,35,10,.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  c.font = '700 22px monospace'; c.fillStyle = '#FF9A3C'; c.textAlign = 'right'; c.fillText("15 03 '22", W - 16, H - 16);
  const url = cv.toDataURL('image/jpeg', 0.85); R.dispose();
  document.documentElement.style.setProperty('--queuePhoto', `url(${url})`); document.body.classList.add('hasQueuePhoto');
  return url;
}
setTimeout(() => { try { makeQueuePhoto(); } catch (e) { console.warn('queue photo', e); } }, 200);


// ---------- POIs + labels ----------
const POI = {};
for (const id of ORDER) POI[id] = { at: CL[id].obj.position, label: HEROES[id].client.name, act: () => diveScene(), top: () => new THREE.Vector3(CL[id].obj.position.x, CL[id].obj.userData.height + 0.7, CL[id].obj.position.z), btn: 'ช่วย', r: 2.2, id };
POI.boss = { at: boss.position, label: 'Mr. Monkey', act: () => talkBoss(), top: () => new THREE.Vector3(boss.position.x, 3.9, boss.position.z), btn: 'คุย', r: 2.4 };
for (const p of Object.values(POI)) { const el = document.createElement('div'); el.className = 'nt'; el.innerHTML = `<div class="mk hidden">!</div><div class="name">${p.label}</div>`; $('#labels').appendChild(el); p.el = el; p.mk = el.querySelector('.mk'); }
const open = id => id === 'TH' && st.phase === 'explore';
function updateMarkers() { for (const id of ORDER) { const mk = POI[id].mk, d = st.done[id]; if (!open(id)) { mk.className = 'mk hidden'; CL[id].beacon.visible = false; continue; } mk.textContent = '📱💬'; mk.className = 'mk' + (d ? ' pick' : st.phase === 'explore' ? ' glow' : ''); CL[id].beacon.visible = false; } POI.boss.mk.className = 'mk hidden'; }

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
canvas.addEventListener('pointerdown', e => { if (st.lock) return; tapTalk(e, camera, near); });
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
  if (st.rider) { const P = player.position, ry = player.rotation.y; boss.position.set(P.x - Math.sin(ry) * 0.26, P.y + 0.62, P.z - Math.cos(ry) * 0.26); boss.rotation.set(player.rotation.x * 0.6, ry, player.rotation.z); }
  if (st.flyY != null) hover = st.flyY; else hover += ((fly ? 1.25 + Math.sin(t * 2.2) * 0.12 : 0) - hover) * Math.min(1, dt * 3);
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
  if (window.__diveFx && window.__diveFx.lockCam) return;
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
  let best = null, bd = 1e9; ORDER.forEach(id => { if (st.done[id] || !open(id)) return; const d = player.position.distanceTo(CL[id].obj.position); if (d < bd) { bd = d; best = POI[id]; } }); return best;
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

// ---------- loop ----------
const clock = new THREE.Clock(); const cheer = { on: false };
(function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  let moving = move(dt, t);
  if (pWalk) { const p = player.position, dx = pWalk.x - p.x, dz = pWalk.z - p.z, d = Math.hypot(dx, dz); if (d < 0.08) { const r = pWalk.r; pWalk = null; r(); } else { const s2 = Math.min(d, pWalk.speed * dt); p.x += dx / d * s2; p.z += dz / d * s2; player.rotation.y = Math.atan2(dx, dz); moving = true; } }
  if (window.__diveFx?.on) window.__diveFx.tick(dt, t);
  animateCapy(body, dt, moving, t); ui.sfx.walking(dt, moving);   /* 28 Nov footsteps */
  cape.rotation.x = 0.2 + (st.flyY != null ? 1.1 : hover > 0.3 ? 0.25 : 0) + Math.sin(t * (st.flyY != null ? 22 : 9)) * (st.flyY != null ? 0.15 : 0.06);
  animateMonkey(boss, dt, t, st.flex ? 1 : 0.2);
  { const d = Math.atan2(player.position.x - boss.position.x, player.position.z - boss.position.z); let dd = d - boss.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); boss.rotation.y += dd * Math.min(1, dt * 3); }
  for (const id of ORDER) {
    const c = CL[id], o = c.obj; if (c.capy) animateCapy(o, dt, false, t); else animateCritter(o, dt, t);
    const d = Math.hypot(player.position.x - o.position.x, player.position.z - o.position.z);
    const want = d < 4 || st.focus === id ? Math.atan2(player.position.x - o.position.x, player.position.z - o.position.z) : c.ry0; let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 4);
    o.position.y = cheer.on ? Math.abs(Math.sin(t * 6 + c.at[0])) * 0.3 : 0;
    c.beacon.material.opacity = 0.16 + Math.sin(t * 3 + c.at[0]) * 0.06;
  }
  { const o = SHADY.obj, d = Math.hypot(player.position.x - o.position.x, player.position.z - o.position.z); const want = d < 3.2 ? Math.atan2(o.position.x - player.position.x, o.position.z - player.position.z) : SHADY.ry0; let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 3); animateCapy(o, dt, false, t); }
  FOLK.forEach(f => { f.ang += dt * 0.25; const x = f.home[0] + Math.cos(f.ang) * 2.2, z = f.home[1] + Math.sin(f.ang) * 2.2; f.obj.rotation.y = Math.atan2(x - f.obj.position.x, z - f.obj.position.z); f.obj.position.set(x, cheer.on ? Math.abs(Math.sin(t * 6 + f.home[0])) * 0.3 : 0, z); animateCritter(f.obj, dt, t); });
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.k += dt; if (f.k < 0) { f.m.visible = false; continue; } f.m.visible = true; f.m.scale.setScalar(1 + f.k * 5); f.m.material.opacity = Math.max(0, 0.9 - f.k * 0.75); if (f.k > 1.2) { scene.remove(f.m); fx.splice(i, 1); } }
  water.rotation.z += dt * 0.3; arenaFx.tick(dt, t);
  animated.forEach(f => f(t, dt));
  sky.update(t, camT); updateCam(dt); updateGuide(t); if (window.__camO) { camera.position.set(...window.__camO[0]); camera.lookAt(...window.__camO[1]); } renderer.render(scene, camera); project();
  requestAnimationFrame(loop);
})();

// ---------- HUD ----------
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const TRAIL = {
  TH: { place: 'ป้ายรถเมล์', goal: 'ยายยูซุกำลังจะส่งรูปต่อ! บินไปที่ป้ายรถเมล์',
    thanks: 'ขอบใจนะหลาน ยายเกือบส่งรูปนี้ให้ทั้งชมรมแล้ว', chain: 'รูปนี้เหรอ ยายอ๊บส่งมาให้ยายตอนยายนั่งรถเมล์อยู่ ยายอ๊บขายผักอยู่ที่ตลาดนะ' },
  LR: { place: 'ตลาด', goal: 'บินไปหายายอ๊บที่ตลาด ฝั่งตะวันออก',
    thanks: 'ขอบใจจ้ะหลาน ยายไม่กดลิงก์แล้ว', chain: 'ข้อความนี้ยายได้มาพร้อมคลิปเสียงจากยายเต่า ยายเต่านั่งอยู่ที่ปากซอยฝั่งใต้' },
  EL: { place: 'ปากซอยฝั่งใต้', goal: 'บินไปหายายเต่าที่ปากซอยฝั่งใต้',
    thanks: 'ขอบใจนะหลาน ยายจะโทรถามลูกก่อนทุกครั้ง', chain: 'คลิปนี้มีเบอร์แปลกส่งมาให้ยายก่อนใคร ไม่มีชื่อ มีแต่รูปกระต่าย 🐰 ยายเลยส่งต่อให้ยายอ๊บ' },
};
function hud() {
  $('#score').classList.add('hidden');
  if (st.phase === 'explore') ui.quest('ภารกิจ: หยุดข้อความ', 'ยายยูซุอยู่ที่<b>ป้ายรถเมล์</b> นิ้วอยู่บนปุ่มส่งแล้ว! เดินไปหยุดยายเร็ว');
  else ui.quest(null);
  updateMarkers();
}
// the case board as it stands now (briefing, after each rescue, and in the report)
function boardItems(final = false) {
  const it = [
    { id: 'msg', x: 50, y: 26, r: -2, kind: 'msg', html: `<b>ข่าวด่วน!! แจกเงิน 5,000 บาท</b>กำลังส่งต่อกันในกลุ่ม “${esc(MESSAGE.from)}”` },
    { id: 'n_TH', x: 15, y: 20, r: -5, kind: 'note', html: '🖼️ <b>รูปปลอม</b><br>ภาพคนต่อแถว' },
    { id: 'n_LR', x: 85, y: 18, r: 4, kind: 'note', cls: 'pink', html: '🔗 <b>ลิงก์ปลอม</b><br>ลงทะเบียนรับเงิน' },
    { id: 'n_EL', x: 87, y: 44, r: -3, kind: 'note', cls: 'teal', html: '🔊 <b>เสียงปลอม</b><br>คลิป “รัฐมนตรี”' },
  ];
  // only ยายยูซุ is on the board: the dive happens in her phone (user decision 25 Nov). ยายอ๊บ and ยายเต่า still stand with her in the city.
  it.push({ id: 'TH', x: 30, y: final ? 57 : 66, r: -3, ...photo({ img: CL.TH.img('neutral'), name: HEROES.TH.client.name, sub: '📍 ป้ายรถเมล์', cls: st.done.TH ? 'done' : '' }) });
  return it;
}
function boardStrings(newId = null) {
  const s = ORDER.map(id => ['n_' + id, 'msg']);
  return s;
}

// ---------- shared HTML helpers ----------
const LV = { 1: ['ง่าย', 'lv1'], 2: ['กลาง', 'lv2'], 3: ['ยาก', 'lv3'] };
function markText(text, marks = []) { let t = esc(tr(text)); marks.forEach(m => { const e = esc(tr(m)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); t = t.replace(new RegExp(e, 'gi'), x => `<mark>${x}</mark>`); }); return t.replace(/\n/g, '<br>'); }
function chunkHTML(H, i, marks, extra = '') { const c = H.manual[i]; return `<div class="chunk ${extra}" data-c="${i}"><div class="n">${i + 1}</div><div><b class="mh">${esc(c.h)}</b><div>${markText(c.t, marks)}</div></div></div>`; }
const marksFor = (item, i) => [...(item.h2 && item.h2.c === i ? item.h2.mark : []), ...(item.h2 && item.h2.c2 === i ? item.h2.mark2 : [])];
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ABC = 'ABCD';
import { levelFrom, saveRatio, prevRatio, growthHTML } from './level.js';
import { track, trackLive } from './tracker.js';
const LEVEL = levelFrom('g1'); st.level = LEVEL;
const pb = createPhoneBattle({ ui, st, level: LEVEL, demo: true, arena: arenaFx, me: m => meImg(m), radio: m => bossImg(m || 'happy'), radioName: 'Mr. Monkey (วิทยุ)', radioVoice: 'monkey', client: (id, m) => CL[id].img(m), log });

// ---------- manual in chunk mode (พร้อมลุย! unlocks on the last chunk) ----------
function readManual(hid) {
  const H = HEROES[hid]; const t0 = performance.now();
  const MB = $('#modal'); MB.classList.add('jr');
  const found = new Set(); let opened = false;
  return new Promise(res => ui.modal(`<div class="book"></div><div class="paws"><i class="pw l"><s></s></i><i class="pw r"><s></s></i></div>`, [], (b, close0) => {
    const close = () => { MB.classList.remove('jr'); close0(); };
    let i = 0; const root = b.querySelector('.book');
    const render = () => {
      const c = H.manual[i];
      // reading quest: find the word on the page that matches each meaning (vocabulary in context, PISA "Understand")
      const hunt = H.words.filter(w => G2CARDS[w] && c.t.includes(w)), left = hunt.filter(w => !found.has(w));
      const kws = [...H.words, ...H.old].filter(w => c.t.includes(w));
      root.innerHTML = `<div class="pg l"><div class="strap"></div>
          <div class="ttl"><span class="sub">คู่มือฮีโร่</span><h2>${H.icon} ${H.name}</h2><span class="sub">(${H.en})</span></div>
          ${hunt.length ? `<div class="hunt-hd big">🔍 ภารกิจ: หาคำในหน้าขวา<br><span>ที่มีความหมายแบบนี้ แล้วแตะคำนั้น 👉</span></div>${hunt.map(w => found.has(w) ? `<div class="stk got">✨ <b>${esc(w)}</b><small>${esc(G2CARDS[w][0])}</small></div>` : `<div class="stk">❓ <small>${esc(G2CARDS[w][0])}</small></div>`).join('')}`
            : `<div class="hunt-hd">📖 หน้านี้ไม่มีคำให้ตามหา อ่านให้เข้าใจแล้วไปต่อได้เลย</div>`}
          <div class="stampc">${H.part}</div></div><div class="rings"></div>
        <div class="pg r ${opened ? '' : 'open'}">
          <div class="pola"><img src="${MENTOR[H.mentor].img('happy')}" alt=""><b>${MENTOR[H.mentor].name}</b><i>“${esc(H.mentorLine)}”</i></div>
          <div class="pgn">${i + 1} / ${H.manual.length}</div>
          ${left.length ? `<div class="tapme">👆 แตะคำในข้อความนี้ที่ตรงกับความหมายทางซ้าย (เหลือ ${left.length} คำ)</div>` : ''}<b class="mh">${esc(c.h)}</b><div class="txt">${markText(c.t, kws)}</div>
          <div class="sp-btns">${left.length ? '<button class="ghost" id="mHelp">🔍 ช่วยหา</button>' : ''}<button class="ghost" id="mPrev" ${i ? '' : 'disabled'}>‹</button>${i < H.manual.length - 1 ? `<button class="teal" id="mNext" ${left.length ? 'disabled' : ''}>${left.length ? `หาอีก ${left.length} คำก่อนนะ` : 'ท่อนต่อไป'}</button>` : `<button class="green" id="mGo" ${left.length ? 'disabled' : ''}>${left.length ? `หาอีก ${left.length} คำก่อนนะ` : 'พร้อมลุย!'}</button>`}</div></div>
        <div class="jtabs">${H.manual.map((_, k) => `<span class="${k === i ? 'on' : ''}" data-t="${k}">${k + 1}</span>`).join('')}</div>`;
      opened = true;
      root.querySelectorAll('mark').forEach(m => { const w = hunt.find(w => tr(w).toLowerCase() === m.textContent.toLowerCase()); m.className = w ? (found.has(w) ? 'hw got' : 'hw') : 'kw'; if (w && !found.has(w)) m.onclick = () => { found.add(w); ui.sfx.good(); log('word_found', { hero: hid, word: w }); const z = document.createElement('div'); z.className = 'stkpop'; z.textContent = 'เจอแล้ว! +1 🔍'; document.body.appendChild(z); setTimeout(() => z.remove(), 900); render(); }; });
      const hp = root.querySelector('#mHelp'); if (hp) hp.onclick = () => { ui.sfx.pop(); root.querySelectorAll('mark.hw:not(.got)').forEach(m => { m.classList.add('peek'); setTimeout(() => m.classList.remove('peek'), 1600); }); log('word_help', { hero: hid }); };
      root.querySelectorAll('.jtabs span').forEach(x => x.onclick = () => { const k = +x.dataset.t; if (k < i || (k === i + 1 && !left.length)) { ui.sfx.click(); i = k; render(); } });
      const p = root.querySelector('#mPrev'); p.onclick = () => { ui.sfx.click(); i--; render(); };
      const n = root.querySelector('#mNext'); if (n) n.onclick = () => { ui.sfx.whoosh(); i++; render(); };
      const g = root.querySelector('#mGo'); if (g) g.onclick = () => { log('manual_read', { hero: hid, read_s: Math.round((performance.now() - t0) / 100) / 10, found: found.size }); close(); res(); };
    };
    render();
  }));
}

// ---------- battle presentation (Persona-inspired, our own look) ----------
// Each item is a turn against a "เงาความเข้าใจผิด" (a misreading). Pick the power's answer (skill), then aim at the
// weak point by tapping the manual chunk that supports it (or give the reason, for two-tier items).
// Answer + support = WEAK! (and 1 MORE on a first try). Answer only = HIT. Wrong = BLOCK, with a hint.
function splash(text, cls = '', ms = 900) { const d = document.createElement('div'); d.className = 'bsplash ' + cls; d.innerHTML = `<b>${text}</b>`; document.body.appendChild(d); return new Promise(r => setTimeout(() => { d.remove(); r(); }, ms)); }
const evFor = item => item.ev || (item.type === 'mc' ? item.show : null);
function askItem(hid, item, ctx) {
  const H = HEROES[hid], who = H.client.name, evList = evFor(item);
  const perm = shuffle([...(item.opts || item.cards)].map((_, i) => i));
  const evShow = (() => { const need = new Set(evList || []); const others = shuffle(H.manual.map((_, i) => i).filter(i => !need.has(i))).slice(0, Math.max(0, 3 - need.size)); return [...need, ...others].sort((a, b) => a - b); })();
  const M = $('#modal'); M.classList.add('battle');
  return new Promise(res => ui.modal(`<div class="bt2"></div>`, [], (b, close) => {
    const s = { stage: item.type === 'order' ? 'order' : 'answer', ans: -1, reason: -1, ev: -1, opens: 0, man: false, slots: [] };
    const root = b.querySelector('.bt2');
    const finish = () => { M.classList.remove('battle'); close(); res(s); };
    const next = () => {
      if (s.stage === 'answer' && item.type === 'tt') { s.stage = 'reason'; return render(); }
      const ansOk = item.type === 'order' ? s.slots.join() === item.order.join() : s.ans === item.ok;
      if ((s.stage === 'answer' || s.stage === 'order') && evList && ansOk) { s.stage = 'evidence'; return render(); }
      finish();
    };
    const render = () => {
      const left = `<div class="bside">${phoneHTML([hid], true)}${item.scene ? `<div class="bscn"><b>สถานการณ์</b> ${markText(item.scene)}</div>` : ''}
        <div class="shd"><div class="blob"><i></i><i></i><u></u></div><span>เงาความเข้าใจผิด</span></div>
        <div class="shd-say"><img src="${CL[hid].img()}" alt=""><div><b>${esc(who)}</b> “${esc(item.ask)}”</div></div></div>`;
      const sn = s.stage === 'evidence' ? 2 : 1;
      let right = `<div class="cmd-hd"><span class="lv ${LV[ctx.level][1]}">ระดับ${LV[ctx.level][0]}</span><span class="hp3">${'♥'.repeat(Math.max(0, st.hp ?? 3))}<i>${'♥'.repeat(3 - Math.max(0, st.hp ?? 3))}</i></span><span class="stps"><b class="${sn === 1 ? 'on' : 'dn'}">① ตอบ</b><b class="${sn === 2 ? 'on' : ''}">② หาหลักฐาน</b></span><button class="ghost sm" id="manBtn">${s.man ? 'กลับ' : '📖 คู่มือ'}</button></div>`;
      if (s.man) right += `<div class="cmd-man">${H.manual.map((_, i) => chunkHTML(H, i, [])).join('')}</div>`;
      else if (s.stage === 'answer') right += `<p class="qq">${esc(item.q || 'เลือกคำตอบที่ถูกที่สุด')}</p><div class="skills">${perm.map((oi, k) => `<button class="sk" data-o="${oi}"><b>${ABC[k]}</b><span>${esc(item.opts[oi][0])}</span></button>`).join('')}</div>`;
      else if (s.stage === 'reason') right += `<div class="locked"><span class="sub">คำตอบของคุณ</span> ${esc(item.opts[s.ans][0])}</div><p class="qq">เพราะอะไร?</p><div class="skills">${item.reasons.map((r, k) => `<button class="sk" data-r="${k}"><b>${'abc'[k]}</b><span>${esc(r)}</span></button>`).join('')}</div>`;
      else if (s.stage === 'order') right += `<p class="qq">${esc(item.q)}</p><div class="slots">${[0, 1, 2].map(k => `<div class="slot">${k + 1}. ${s.slots[k] !== undefined ? esc(item.cards[s.slots[k]]) : '<span class="sub">แตะการ์ดด้านล่าง</span>'}</div>`).join('')}</div>
          <div class="skills two">${perm.map(ci => `<button class="sk ${s.slots.includes(ci) ? 'used' : ''}" data-k="${ci}"><span>${esc(item.cards[ci])}</span></button>`).join('')}</div>
          <div class="sp-btns"><button class="ghost" id="oClear">เริ่มใหม่</button><button class="green" id="oGo" ${s.slots.length === 3 ? '' : 'disabled'}>ส่งคอมโบ!</button></div>`;
      else if (s.stage === 'evidence') right += `<div class="locked"><span class="sub">คำตอบของคุณ</span> ${item.type === 'order' ? s.slots.map(k => esc(item.cards[k])).join(' → ') : esc(item.opts[s.ans][0])}</div><p class="qq aim">👆 แตะท่อนในคู่มือที่บอกแบบนี้ <span class="sub">(เลือก 1 จาก ${evShow.length} ท่อน)</span></p><div class="cmd-man">${evShow.map(i => chunkHTML(H, i, [], 'tap')).join('')}</div>`;
      root.innerHTML = left + `<div class="bcmd">${right}</div>`;
      const gk = s.stage === 'evidence' ? 'gh2' : 'gh1', gt = root.querySelector(s.stage === 'evidence' ? '.qq.aim' : '.sk');  // the hand points at the instruction, never at one part (that would give the answer away)
      if (!st[gk] && gt && !s.man) { gt.classList.add('ghosted'); gt.insertAdjacentHTML('beforeend', '<span class="ghand">👆</span>'); root.addEventListener('click', () => { st[gk] = true; }, { once: true }); }
      root.querySelector('#manBtn').onclick = () => { ui.sfx.click(); s.man = !s.man; if (s.man) s.opens++; render(); };
      root.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { ui.sfx.click(); s.ans = +x.dataset.o; next(); });
      root.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { ui.sfx.click(); s.reason = +x.dataset.r; next(); });
      root.querySelectorAll('.chunk.tap').forEach(x => x.onclick = () => { ui.sfx.whoosh(); s.ev = +x.dataset.c; next(); });
      root.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { ui.sfx.pop(); const k = +x.dataset.k; const at = s.slots.indexOf(k); if (at >= 0) s.slots.splice(at, 1); else if (s.slots.length < 3) s.slots.push(k); render(); });
      const oc = root.querySelector('#oClear'); if (oc) oc.onclick = () => { s.slots = []; render(); };
      const og = root.querySelector('#oGo'); if (og) og.onclick = () => { ui.sfx.click(); next(); };
    };
    render();
  }));
}
// grade an attempt: answer right? fully right (with evidence / reason)?
function grade(item, s) {
  const ans = item.type === 'order' ? s.slots.join() === item.order.join() : s.ans === item.ok;
  const reason = item.type === 'tt' ? s.reason === item.rok : true;
  const evl = evFor(item); const ev = evl ? evl.includes(s.ev) : true;
  return { ans, reason, ev, full: ans && reason && ev };
}

// ---------- feedback screens ----------
async function compareView(hid, item, s, g) {
  const H = HEROES[hid]; const ch = item.ev || item.show || [];
  const mine = item.type === 'order' ? s.slots.map(k => esc(item.cards[k])).join(' → ') + ` · ทิ้ง ${esc(item.cards[item.bin])}` : esc(item.opts[s.ans][0]) + (item.type === 'tt' ? `<br><span class="sub">เพราะ</span> ${esc(item.reasons[s.reason])}` : '');
  if (pb.open) await pb.fx(g.full ? 'crit' : 'hit', g.full ? (s.first ? 'พิสูจน์ได้ตั้งแต่ครั้งแรก!' : 'พิสูจน์ได้!') : 'ยังไม่โดนจุดอ่อน');
  else await splash(g.full ? (s.first ? 'WEAK!<i>1 MORE</i>' : 'WEAK!') : 'HIT!<i>ยังไม่โดนจุดอ่อน</i>', g.full ? 'weak' : 'hit');
  const extra0 = item.link1 && g.full ? `<div class="wcard"><div class="w">${esc(item.link1.word)}</div><div>คำนี้เจอแล้วในเกม 1!</div><div class="src">${esc(item.link1.who)}: “${esc(item.link1.line)}”</div></div>` : '';
  if (g.full) {
    // team doc: Compare View on every correct answer. Kept short: the supporting line flashes, tap or wait to go on.
    await new Promise(r => { const d = document.createElement('div'); d.className = 'flashcmp'; d.innerHTML = `<b>✔ ในคู่มือบอกว่า</b>${ch.map(i => `<div class="cmp-i"><b>ท่อน ${i + 1}</b> ${markText(H.manual[i].t, marksFor(item, i))}</div>`).join('')}`; document.body.appendChild(d); const done = () => { clearTimeout(tm); d.remove(); r(); }; const tm = setTimeout(done, 2600); d.onclick = done; });
    if (extra0) await ui.modal(`<h2>เข้าใจถูกต้อง!</h2>${extra0}`, [{ t: 'ต่อไป', c: 'green' }]); if (item.beat) await ui.say([{ text: item.beat }, { who: 'c_' + hid, text: 'ขอบใจมากนะหลาน ยายเกือบบล็อกเบอร์หลานตัวเองซะแล้ว', mood: 'happy' }]); return; }
  let title = 'เข้าใจถูกต้อง!', note = '';
  if (!g.reason) { title = 'คำตอบถูก แต่เหตุผลยังไม่ใช่'; note = `<p class="tip">เหตุผลที่ถูกคือ: ${esc(item.reasons[item.rok])}</p>`; }
  else if (!g.ev) { title = 'คำตอบถูก แต่ยังไม่ใช่ท่อนที่บอกแบบนั้น'; note = `<p class="tip">ท่อนที่สนับสนุนคำตอบคือ ท่อน ${evFor(item).map(i => i + 1).join(' หรือ ท่อน ')} ลองเทียบดูนะ</p>`; }
  const extra = item.link1 && g.full ? `<div class="wcard"><div class="w">${esc(item.link1.word)}</div><div>คำนี้เจอแล้วในเกม 1!</div><div class="src">${esc(item.link1.who)}: “${esc(item.link1.line)}”</div></div>` : '';
  await ui.modal(`<h2>${title}</h2>${note}<div class="cmp"><div class="side"><b class="lb">คำตอบของคุณ</b><div class="cmp-i">${mine}</div></div><div class="side"><b class="lb">ในคู่มือ</b>${ch.map(i => `<div class="cmp-i"><b>ท่อน ${i + 1} · ${esc(H.manual[i].h)}</b><br>${markText(H.manual[i].t, marksFor(item, i))}</div>`).join('')}</div></div>${extra}`, [{ t: 'ต่อไป', c: 'green' }]);
  if (g.full && item.beat) await ui.say([{ text: item.beat }, { who: 'c_' + hid, text: 'ขอบใจมากนะหลาน ยายเกือบบล็อกเบอร์หลานตัวเองซะแล้ว', mood: 'happy' }]);
}
async function hint1(hid, item, s) {
  const H = HEROES[hid];
  const fb = item.type === 'order' ? 'ลำดับยังไม่ถูกนะ' : item.type === 'tt' && s.ans === item.ok ? 'คำตอบถูก แต่เหตุผลยังไม่ใช่' : (item.opts[s.ans][1] || 'ยังไม่ใช่คำตอบที่ดีที่สุด');
  if (pb.open) { await pb.fx('block'); pb.say(item.h1); } else { ui.sfx.bad(); await splash('BLOCK!<i>เงาปัดพลังนี้ทิ้ง</i>', 'block'); }
  await ui.say([{ who: 'c_' + hid, text: `เอ๊ะ ${fb}`, mood: 'neutral' }, { who: H.mentor, text: item.h1, mood: 'think' }]);
}
async function hint2(hid, item, s) {
  const H = HEROES[hid];
  const fb = item.type === 'order' ? '' : item.type === 'tt' && s.ans === item.ok ? 'คำตอบถูก แต่เหตุผลยังไม่ใช่' : (item.opts[s.ans][1] || '');
  const right = item.type === 'order' ? item.order.map(k => esc(item.cards[k])).join(' → ') + ` และโยน ${esc(item.cards[item.bin])} ลงถังขยะ` : esc(item.opts[item.ok][0]) + (item.type === 'tt' ? `<br><span class="sub">เพราะ</span> ${esc(item.reasons[item.rok])}` : '');
  const cs = [item.h2.c, item.h2.c2].filter(x => x !== undefined);
  const url = item.h2.url ? `<div class="url">${item.h2.url.map((u, i) => `<span class="${i === 1 ? 'dom' : ''}">${esc(u)}</span>`).join('')}</div><p class="sub">อ่านโดเมนจากขวาไปซ้าย:</p><div class="url rtl">${item.h2.rtl.map((u, i) => `<span class="${i === 0 ? 'dom' : ''}">${esc(u)}</span>`).join('<i>←</i>')}</div>` : '';
  await ui.modal(`<h2>คำใบ้ใหญ่: ดูประโยคสำคัญ</h2>${fb ? `<p>${esc(fb)}</p>` : ''}<p class="tip">คำตอบที่ถูก: ${right}</p>${url}${cs.map(i => chunkHTML(H, i, marksFor(item, i))).join('')}<p class="sub">ข้อนี้ยังไม่ผ่าน ไม่เป็นไร ลองข้อต่อไปที่ง่ายลงหน่อยนะ</p>`, [{ t: 'เข้าใจแล้ว', c: 'green' }]);
}

// ---------- adaptive quest for one power (2 to 6 items) ----------
function g1Score() { try { const logs = JSON.parse(localStorage.getItem('kapi_logs') || '[]').filter(l => l.scene === 'g1' && l.results && l.results.length); const l = logs[logs.length - 1]; if (!l) return null; return Math.round(l.results.filter(r => r.first_try).length / l.results.length * 5);   /* Game 1 now has 3 questions + a 3 to 5 row card, not 9 */ } catch (e) { return null; } }
async function runQuest(hid) {
  const H = HEROES[hid];
  let L;
  if (st.lastStars === null) { const sc = g1Score(); L = sc !== null && sc >= 4 ? 2 : 1; } else L = st.lastStars >= 2 ? 2 : 1;
  log('hero_start', { hero: hid, start_level: L });
  const used = { 1: 0, 2: 0, 3: 0 }; let n = 0, stars = 1, cleared = false; st.hp = 3;
  await pb.enter(hid); pb.setHP(3); pb.setVirus(100); pb.hide(false);
  const hurt = async () => {
    st.hp--; pb.setHP(st.hp); if (st.hp > 0) return false; log('quest_lost', { hero: hid }); pb.hide(true);
    // in-game bad ending: the fake news spreads through the club group
    const prev = camShot, c = CL[hid].obj.position;
    await ui.wipeIn(); gloom(true); ui.sfx.lose(); shot([c.x + 2.6, 2.4, c.z + 4.6], [c.x, 1.3, c.z], 50); await ui.wipeOut();
    await ui.say([
      { text: 'ยายเชื่อข่าว แล้วกดแชร์ต่อในกลุ่ม "ชมรมคาปี้วัยเก๋า"...' },
      { who: 'c_' + hid, text: 'ทั้งกลุ่ม 132 คนกรอกเลขบัญชีกันใหญ่เลย... ยายทำให้เพื่อน ๆ เดือดร้อนหมดแล้ว', mood: 'worried' },
      { text: 'เสียงไวรัสหัวเราะดังมาจากในมือถือ: “ฮิฮิ! ข้อมูลไหลมาเทมาเลย!”' },
      { who: H.mentor, text: 'อย่าเพิ่งท้อนะหลาน กลับไปอ่านคู่มือให้เข้าใจ แล้วลองใหม่อีกครั้ง', mood: 'think' },
    ]);
    await ui.wipeIn(); gloom(false); camShot = prev; await ui.wipeOut();
    st.results = st.results.filter(r => r.hero !== hid); return true; };
  while (n < 6 && !cleared) {
    const pool = H.items['L' + L]; let item, repeat = false;
    if (used[L] < 2) item = pool[used[L]++]; else { item = pool[0]; repeat = true; }
    n++;
    const t0 = performance.now(); let hints = 0, opens = 0, attempts = 1, outcome;
    if (n > 1) pb.say(L === 3 ? 'ไวรัสโกรธแล้ว! ข้อนี้ยากขึ้นนะ' : 'ไวรัสโจมตีอีกแล้ว!');
    const s1 = await pb.ask(item, { level: L, evList: evFor(item) }); opens += s1.opens;
    const g1 = grade(item, s1);
    let gFinal = g1, sFinal = s1;
    if (g1.ans) {
      ui.sfx.good(); s1.first = true; await compareView(hid, item, s1, g1);
      if (g1.full) { if (L === 3) { cleared = true; stars = 3; } else L++; outcome = 'up'; }
      else outcome = 'stay';
    } else {
      if (await hurt()) return runQuest(hid);
      await hint1(hid, item, s1); hints = 1; attempts = 2;
      const s2 = await pb.ask(item, { level: L, evList: evFor(item) }); opens += s2.opens;
      const g2 = grade(item, s2); gFinal = g2; sFinal = s2;
      if (g2.ans) { ui.sfx.good(); bond(H.mentor, 'ฟังคำใบ้แล้วลองใหม่จนเข้าใจ', MENTOR[H.mentor].img('happy'), log); await compareView(hid, item, s2, g2); if (g2.full && L === 3) { cleared = true; stars = 2; } outcome = 'stay'; }
      else { ui.sfx.bad(); if (await hurt()) return runQuest(hid); await hint2(hid, item, s2); hints = 2; L = Math.max(1, L - 1); outcome = 'down'; }
    }
    const r = { q: item.id, hero: hid, level: item.id.slice(3, 5), first_try: g1.full ? 1 : 0, attempts, answer_ok: gFinal.ans ? 1 : 0, evidence_ok: evFor(item) ? (gFinal.ev ? 1 : 0) : '', reason_ok: item.type === 'tt' ? (gFinal.reason ? 1 : 0) : '', hints, time_s: Math.round((performance.now() - t0) / 100) / 10, manual_opens: opens, repeat: repeat ? 1 : 0, outcome };
    st.results.push(r); log('item_done', r);
  }
  if (cleared && stars === 1) stars = 2;
  await pb.exit();
  return { stars, items: n, cleared };
}

async function loseFight(hid) {
  ui.sfx.sting('defeat');
  log('quest_lost', { hero: hid });
  arenaFx.exit(); const c = CL[hid].obj.position;
  await ui.wipeIn(); gloom(true); ui.sfx.lose(); shot([c.x + 2.6, 2.4, c.z + 4.6], [c.x, 1.3, c.z], 50); await ui.wipeOut();
  await ui.say([
    { text: 'ไวรัสชนะ... ยายกดแชร์ข้อความต่อในกลุ่ม "ชมรมคาปี้วัยเก๋า"' },
    { who: 'c_' + hid, text: 'ทั้งกลุ่ม 132 คนกรอกเลขบัญชีกันใหญ่เลย... ยายทำให้เพื่อน ๆ เดือดร้อนหมดแล้ว', mood: 'worried' },
    { text: 'เสียงไวรัสหัวเราะดังมาจากในมือถือ: “ฮิฮิ! ข้อมูลไหลมาเทมาเลย!”' },
    { who: 'me', text: 'ยังไม่จบ! อ่านข้อความให้ดีอีกรอบ แล้วสู้ใหม่!', mood: 'surprised', emo: '!' },
  ]);
  await ui.wipeIn(); gloom(false); camShot = null; arenaFx.enter(); await ui.wipeOut();
}
// ---------- story: one resident, one power ----------
// round 7: close-up when talking. Over Kapi's shoulder, facing the person (or in front of them if they are busy facing away).
function faceShot(obj, busy = false, lean = 0) {
  const P = player.position, N = obj.position;
  if (busy) { const f = new THREE.Vector3(Math.sin(obj.rotation.y), 0, Math.cos(obj.rotation.y)); camShot = { pos: new THREE.Vector3(N.x + f.x * 2.3 + f.z * 0.6, 1.6, N.z + f.z * 2.3 - f.x * 0.6), look: new THREE.Vector3(N.x, 0.95, N.z), speed: 3.2 }; return; }
  const d = new THREE.Vector3(P.x - N.x, 0, P.z - N.z); if (d.lengthSq() < 0.01) d.set(0, 0, 1); d.normalize();
  const side = new THREE.Vector3(-d.z, 0, d.x);
  player.rotation.y = Math.atan2(N.x - P.x, N.z - P.z);
  camShot = { pos: new THREE.Vector3(P.x + d.x * 1.9 + side.x * 1.35, 2.05, P.z + d.z * 1.9 + side.z * 1.35), look: new THREE.Vector3(N.x - side.x * lean, 1.0, N.z - side.z * lean), speed: 3.2 };
}
// ---------- the dive: the phone screen becomes a portal and Kapi leaps in ----------
const diveFx = window.__diveFx = { on: false, t: 0, portal: null, stars: [], fruit: [],
  tick(dt, t) {
    this.t += dt;
    if (this.portal) this.portal.userData.scr.material.opacity = 0.75 + Math.sin(t * 14) * 0.2;
    const y = CL.TH.obj; this.stars.forEach((s, i) => { const a = t * 3 + i * 2.09; s.position.set(y.position.x + Math.cos(a) * 0.42, 1.25 + Math.sin(t * 6 + i) * 0.05, y.position.z + Math.sin(a) * 0.42); s.rotation.y = t * 4; });
  } };
function makePortal() {
  // Yuzu's phone stays phone-sized in her paw; its screen glows and Kapi shrinks down into it
  const Y = CL.TH.obj.position, P = player.position, d = new THREE.Vector3(P.x - Y.x, 0, P.z - Y.z).normalize();
  const ph = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.03), new THREE.MeshBasicMaterial({ color: '#2A1E16' })); ph.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.31), new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0.9 })); scr.position.z = 0.017; ph.add(scr);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32), new THREE.MeshBasicMaterial({ color: PAL.yuzu, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); halo.position.z = 0.02; ph.add(halo);
  ph.position.set(Y.x + d.x * 0.45, 0.95, Y.z + d.z * 0.45); ph.lookAt(P.x, 0.95, P.z); scene.add(ph); ph.userData = { scr, halo }; return ph;
}
// Persona-style cut-in: the hero's face slams across the screen with the move name
async function cutIn(big, small) {
  const c = document.createElement('div'); c.id = 'cutin';
  c.innerHTML = `<div class="band"></div><div class="band b2"></div><img src="${meImg('surprised')}" alt=""><b>${big}</b><i>${small}</i>`;
  document.body.appendChild(c); ui.sfx.whoosh(); await wait(1500); c.classList.add('out'); await wait(300); c.remove();
}
async function diveIn() {
  ui.sfx.music(null, { fadeOut: 300 }); ui.sfx.sting('phone_dive', 0.6);
  // in front of the grandmas: Yuzu's own phone powers up and Kapi shrinks into it, with real effects
  const P0 = player.position.clone();
  diveFx.on = true; const ph = diveFx.portal = makePortal(); const pp = ph.position.clone();
  await cutIn('PHONE DIVE!', 'ดำดิ่งเข้าไปในมือถือ!');
  // a side-on camera, on whichever side has nobody standing in the way
  const dx = P0.x - pp.x, dz = P0.z - pp.z, L = Math.hypot(dx, dz) || 1, nx = dx / L, nz = dz / L, mid = new THREE.Vector3((P0.x + pp.x) / 2, 0, (P0.z + pp.z) / 2);
  const side = sg => new THREE.Vector3(mid.x - nz * 3.8 * sg, 2.4, mid.z + nx * 3.8 * sg);   // far and high enough to see over everyone's heads
  const crowd = sg => ORDER.filter(id => CL[id].obj.position.distanceTo(new THREE.Vector3(side(sg).x, 0, side(sg).z)) < 1.6).length;
  const cp = crowd(1) <= crowd(-1) ? side(1) : side(-1);
  shot([cp.x, cp.y, cp.z], [mid.x, 0.95, mid.z], 5);
  // effects: a light beam from the screen to Kapi, orbiting sparks, pulsing rings
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.4, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  scene.add(beam);
  const setBeam = (from, to, op) => { const d = new THREE.Vector3().subVectors(to, from); beam.scale.set(1, d.length(), 1); beam.position.copy(from).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); beam.material.opacity = op; };
  const sparks = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), new THREE.MeshBasicMaterial({ color: i % 3 ? '#FFE08A' : '#B48CFF', transparent: true })); scene.add(m); sparks.push(m); }
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 40), new THREE.MeshBasicMaterial({ color: PAL.yuzu, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.position.copy(pp); r.quaternion.copy(ph.quaternion); scene.add(r); return r; });
  const orbit = (c, k, rad, h) => sparks.forEach((m, i) => { const a = k * 10 + i * (Math.PI * 2 / sparks.length); m.position.set(c.x + Math.cos(a) * rad, c.y + h * ((i % 5) / 5) + Math.sin(k * 6 + i) * 0.08, c.z + Math.sin(a) * rad); m.rotation.y += 0.2; });
  const pulse = k => rings.forEach((r, i) => { const t = (k * 2.5 + i / 3) % 1; r.scale.setScalar(1 + t * 4); r.material.opacity = 0.85 * (1 - t); });
  // 1. the screen powers up and reaches for Kapi
  ui.sfx.pop();
  await tween(1100, k => { ph.userData.scr.material.color.setHSL(0.72, 0.9, 0.55 + k * 0.35); pulse(k); setBeam(pp, new THREE.Vector3(P0.x, 0.8, P0.z), k * 0.35); orbit(new THREE.Vector3(P0.x, 0.15, P0.z), k, 0.7 - k * 0.15, 1.3); });
  // 2. Kapi rises, spins, and shrinks while spiralling into the screen, leaving a sparkle trail
  ui.sfx.whoosh(); burst(PAL.yuzu, player.position, 4);
  const trail = [];
  await tween(1500, k => {
    const e = k * k * (3 - 2 * k), along = new THREE.Vector3().lerpVectors(new THREE.Vector3(P0.x, 0.2, P0.z), pp, e);
    const sw = Math.sin(e * Math.PI) * 0.45 * (1 - e), a = e * Math.PI * 6;
    player.position.set(along.x + Math.cos(a) * sw, along.y + Math.sin(e * Math.PI) * 0.5, along.z + Math.sin(a) * sw);
    player.scale.setScalar(Math.max(0.04, 1 - e * 0.96)); player.rotation.y += 0.35;
    if (Math.random() < 0.5) { const t = new THREE.Mesh(new THREE.OctahedronGeometry(0.03 + 0.03 * (1 - e), 0), new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? '#FFE08A' : '#FFF9EE', transparent: true })); t.position.copy(player.position); scene.add(t); trail.push(t); }
    trail.forEach(t => { t.material.opacity *= 0.93; t.scale.multiplyScalar(0.97); });
    pulse(k); setBeam(pp, player.position, 0.35 + e * 0.3); orbit(player.position, k, 0.5 * (1 - e) + 0.08, 0.3);
    camShot = { pos: new THREE.Vector3(cp.x + (pp.x - cp.x) * e * 0.4, 2.4 - e * 1.0, cp.z + (pp.z - cp.z) * e * 0.4), look: player.position.clone(), speed: 10 };
  });
  // 3. in! flash, shockwave, the burst knocks grandma over
  player.visible = false; ph.userData.scr.material.color.set('#FFF9EE'); ui.sfx.good();
  const sw = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.45, 48), new THREE.MeshBasicMaterial({ color: '#FFF9EE', transparent: true, side: THREE.DoubleSide, depthWrite: false })); sw.position.set(pp.x, 0.06, pp.z); sw.rotation.x = -Math.PI / 2; scene.add(sw);
  const fl = document.createElement('div'); fl.id = 'flash'; document.body.appendChild(fl);
  CL.TH.obj.rotation.x = -0.5; CL.TH.obj.position.y = -0.05;
  await tween(450, k => { sw.scale.setScalar(1 + k * 9); sw.material.opacity = 1 - k; sparks.forEach(m => m.position.lerp(pp, 0.2)); });
  fl.remove();
  // 4. the camera follows him into the screen, then the data tunnel
  const cam0 = camera.position.clone(); camShot = null; diveFx.lockCam = true;
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(ph.quaternion);
  await tween(550, k => { camera.position.lerpVectors(cam0, pp.clone().addScaledVector(fwd, 0.12), k * k); camera.lookAt(pp); });
  const tn = document.createElement('div'); tn.id = 'tunnel';
  tn.innerHTML = `${[0, 1, 2, 3, 4, 5].map(i => `<i style="--d:${i * 0.12}s"></i>`).join('')}<p>กำลังเชื่อมต่อ... มือถือของยายยูซุ</p>`;
  document.body.appendChild(tn); ui.sfx.good(); await wait(1400);
  [beam, sw, ...sparks, ...rings, ...trail].forEach(m => scene.remove(m)); scene.remove(ph); diveFx.portal = null;
  diveFx.lockCam = false; player.position.copy(P0); player.scale.setScalar(1); player.visible = true;
  tn.classList.add('out'); setTimeout(() => tn.remove(), 400);
}
async function popOut() {
  ui.sfx.music('flying', { vol: 0.12 });
  // Kapi tumbles out of Yuzu's phone; she sits dazed with stars, yuzu everywhere, Op and Tao staring
  const Y = CL.TH.obj; Y.rotation.x = -0.35; Y.position.y = -0.18; CL.TH.ry0 = 2.4; Y.rotation.y = 2.4;
  for (let i = 0; i < 3; i++) { const sm = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial({ color: '#FFE08A' })); scene.add(sm); diveFx.stars.push(sm); }
  [[-3.3, 9.3], [-4.6, 9.5], [-3.6, 8.0], [-2.9, 9.0], [-4.9, 8.2]].forEach(([x, z], i) => diveFx.fruit.push(place(scene, FD('orange'), { x, z, s: 1.3, ry: i })));
  player.position.set(-2.3, 0, 9.5); player.rotation.y = -Math.PI * 0.55; hover = 0;
  ORDER.forEach(id => { CL[id].ry0 = Math.atan2(player.position.x - CL[id].obj.position.x, player.position.z - CL[id].obj.position.z); });
  shot([-1.0, 2.3, 5.2], [-3.9, 0.7, 8.7], 50);
  const fl = document.createElement('div'); fl.id = 'flash'; document.body.appendChild(fl);
  player.scale.setScalar(0.1); player.position.y = 1.4;
  await tween(450, k => { player.scale.setScalar(0.1 + k * 0.9); player.position.y = 1.4 * (1 - k) + Math.sin(k * Math.PI) * 0.6; });
  player.position.y = 0; ui.sfx.pop(); fl.remove();
}
async function diveScene() {
  if (st.lock) return;
  st.phase = 'dive'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden');
  st.focus = 'TH'; faceShot(CL.TH.obj); $('#vn').classList.add('clear');
  await ui.say([
    { who: 'c_TH', text: 'หลานคาปี้! มาพอดีเลย ยายกำลังจะส่งข่าวดีให้ทั้งชมรม', mood: 'happy', emo: '♪' },
    { who: 'c_LR', text: 'ส่งมาเลยยูซุ ฉันจะได้ส่งต่อด้วย', mood: 'happy' },
    { who: 'c_EL', text: 'ฉันเพิ่งได้คลิปเสียงรัฐมนตรีมาด้วยนะ', mood: 'happy' },
    { who: 'me', text: 'อย่ากดนะยาย! ข้อความนี้มีไวรัส!', mood: 'surprised', emo: '!' },
    { who: 'me', text: 'ชุดนี้ดำดิ่งเข้าไปในมือถือได้... PHONE DIVE!', mood: 'surprised', emo: '!' },
  ]);
  $('#vn').classList.remove('clear'); st.focus = null;
  await diveIn(); ui.sfx.music('inside_the_phone', { vol: 0.2, fadeIn: 500 });   /* 28 Nov: starts as soon as Kapi is in, softer */
  arenaFx.enter();
  const out = await pb.run({ onLose: F => loseFight(F.hid) });
  st.results.push(...out); out.forEach(r => log('item_done', r));
  ORDER.forEach(id => { st.done[id] = true; const r = out.filter(x => x.hero === id); st.stars[id] = r.every(x => x.first_try) ? 3 : 2; st.heroes.push({ hero: id, stars: st.stars[id], items: r.length }); });
  await ui.wipeIn(); arenaFx.exit(); await popOut(); await ui.wipeOut();
  await ui.say([
    { who: 'c_TH', text: 'โอ๊ย... ดาวเต็มหัวเลย หลานโผล่ออกมาจากมือถือยายจริง ๆ เหรอ', mood: 'surprised', emo: '!' },
    { text: 'ติ๊ง! มือถือทั้งสามเครื่องขึ้นข้อความพร้อมกัน: “ข้อความนี้ถูกลบแล้ว”' },
    { who: 'c_LR', text: 'ฉันก็คิดว่าลิงก์มีคำว่า gov ต้องปลอดภัย เกือบกรอกเลขบัตรไปแล้ว', mood: 'worried' },
    { who: 'c_EL', text: 'ส่วนฉันเชื่อเพราะเสียงเหมือนเป๊ะ... ที่แท้เอไอทำได้', mood: 'worried' },
    { who: 'me', text: 'กลโกงเปลี่ยนหน้าตาได้เรื่อย ๆ เลยต้องอ่านให้เข้าใจทุกครั้ง ไม่ใช่แค่ดูว่าหน้าตาเหมือนอันไหน', mood: 'happy' },
  ]);
  // the shady man at the repair stall looks away
  shot([SHADY.obj.position.x + 2.8, 2.0, SHADY.obj.position.z + 2.6], [SHADY.obj.position.x, 1.0, SHADY.obj.position.z], 2.5); await wait(1500);
  camShot = null; finale();
}
async function powerShow(hid) {
  const H = HEROES[hid]; const p = player.position;
  shot([p.x + 3, 2.6, p.z + 5], [p.x, 1.4, p.z], 2.5);
  // ALL-OUT ATTACK: comic panels (agent, power, resident) then the misreading shatters
  const ov = document.createElement('div'); ov.id = 'allout'; ov.style.setProperty('--c', H.color);
  ov.innerHTML = `<div class="pn p1"><img src="${meImg('happy')}" alt=""></div><div class="pn p2"><span>${H.icon}</span><b>${esc(H.power)}</b></div><div class="pn p3"><img src="${CL[hid].img('happy')}" alt=""></div><div class="aot"><b>ALL-OUT ATTACK!</b><i>ความเข้าใจผิดถูกปัดเป่า</i></div>`;
  document.body.appendChild(ov);
  ui.sfx.whoosh(); player.userData.vy = 5; burst(H.color, p, 5); await wait(700); ui.sfx.good(); burst('#FFE08A', CL[hid].obj.position, 3);
  await wait(1700); ov.remove(); camShot = null;
}
const cardHTML = c => `<div class="wcard"><div class="w">${esc(c)}</div><div>${esc(G2CARDS[c][0])}</div><div class="src">${esc(G2CARDS[c][1])}</div></div>`;

// ---------- the fake message (generic chat UI, not a real app's branding) ----------
function phoneHTML(ids = ['LR', 'TH', 'EL'], mini = false) {
  const tag = id => mini ? '' : st.done[id] ? `<span class="ok">✔ ตรวจแล้ว</span>` : `<span class="lock">🔒 ${HEROES[id].icon} <span>${HEROES[id].name}</span></span>`;
  const part = {
    LR: `<div class="cm"><span class="av">🍊</span><div class="cb"><small>ยายยูซุ</small>${esc(MESSAGE.text)}<div class="lnk"><b>ลงทะเบียนรับเงิน 5,000 บาท</b><u>${esc(MESSAGE.link)}</u></div>${tag('LR')}</div></div>`,
    TH: `<div class="cm"><span class="av">🍊</span><div class="cb pic"><div class="photo"><i class="bld">🏛️</i><i class="q">🧓👵🧓👴👵🧓👴</i></div><span class="cap">${esc(MESSAGE.image)}</span>${tag('TH')}</div></div>`,
    EL: `<div class="cm"><span class="av">🍊</span><div class="cb"><div class="voice"><b>▶</b><span class="wave">${Array.from({ length: 18 }, (_, k) => `<i style="height:${4 + ((k * 7) % 13)}px"></i>`).join('')}</span><em>0:25</em></div><span class="cap">“${esc(MESSAGE.voice)}”</span>${tag('EL')}</div></div>`,
  };
  return `<div class="phone ${mini ? 'mini' : ''}"><div class="scr"><div class="ph-bar"><span>16:09</span><span>📶 🔋</span></div><div class="ph-hd"><span>‹</span><b>👥 ${esc(MESSAGE.from)}</b><span class="sub">(132)</span></div><div class="ph-body">${ids.map(k => part[k]).join('')}</div></div></div>`;
}
const chatHTML = () => phoneHTML();
function openBook(tab = 'msg') {
  if (st.lock) return;
  const tabs = `<div class="btabs">${[['msg', 'ข้อความต้นเรื่อง'], ['res', 'ผลสืบสวน'], ['cards', `การ์ดคำศัพท์ (${st.cards.length})`]].map(([k, t]) => `<button data-t="${k}" class="${tab === k ? 'on' : 'ghost'}">${t}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'msg') body = chatHTML();
  else if (tab === 'res') body = ORDER.filter(id => st.done[id]).map(id => `<div class="rescard sm" style="--c:${HEROES[id].color}"><b>${HEROES[id].icon} ${esc(HEROES[id].part)}</b> ✔<p>${esc(HEROES[id].result)}</p></div>`).join('') || '<p>ยังไม่มีผลสืบสวน บินไปช่วยคนในเมืองก่อนนะ</p>';
  else body = st.cards.length ? st.cards.map(cardHTML).join('') : '<p>ช่วยคนในเมืองให้สำเร็จเพื่อเก็บการ์ดคำศัพท์</p>';
  ui.modal(`<h2>สมุดหลักฐาน</h2>${tabs}${body}`, [{ t: 'ปิด', c: 'green' }], (b, close) => b.querySelectorAll('.btabs button').forEach(x => x.onclick = () => { close(); setTimeout(() => openBook(x.dataset.t), 0); }));
}
$('#bookBtn').style.display = 'none';   // (28 Nov) no guidebook button before Game 3: the Phone Dive has its own 📖 manual; words are still collected
$('#setBtn').onclick = () => { if (!st.lock) ui.openSettings(); };

// ---------- intro (storyboard: boss gives the super suit, fake news reaches the phone, super GPS) ----------
// the transformation: a full-screen hero sequence (like a magical-girl / tokusatsu henshin)
async function transformSeq(power) {
  ui.sfx.music('suit', { fadeIn: 300 });
  const plainImg = portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'me' });
  const suitImg = portrait(SUIT, { side: 'L', mood: 'surprised', key: 'me_suit' });
  const parts = [['suit', 'ชุดซูเปอร์สูท']];   // one suit, one power: PHONE DIVE (the old gloves, boots and cape are gone)
  const d = document.createElement('div'); d.id = 'henshin';
  d.innerHTML = `<div class="rays"></div><div class="ring"></div><img class="who" src="${plainImg}" alt=""><div class="parts">${parts.map(([e, n], i) => `<div class="pt" style="--i:${i}"><i>${icon(e)}</i><b>${n}</b></div>`).join('')}</div><div class="title"><b>SUPER ${esc(st.name)}!</b><span>พลังพิเศษ: PHONE DIVE 📱</span></div>`;
  document.body.appendChild(d); ui.sfx.whoosh();
  await wait(700); d.classList.add('spin'); ui.sfx.pop();
  for (let i = 0; i < parts.length; i++) { await wait(430); d.querySelectorAll('.pt')[i].classList.add('on'); d.classList.remove('flashp'); void d.offsetWidth; d.classList.add('flashp'); ui.sfx.pop(); }
  await wait(450); d.querySelector('.who').src = suitImg; d.classList.remove('spin'); d.classList.add('done'); ui.sfx.good();
  await wait(1900); d.classList.add('out'); await wait(350); d.remove();
}
// opening (added 2026-11-27): Mr. Monkey names Kapi employee of the month and slaps Kapi's photo over the snow leopard's.
// A leopard-only copy of the frame covers the real one (which already has Kapi taped on); the flying photo lands, the copy goes.
function suitItemGet() {
  if (!document.getElementById('itemGetCss')) { const c = document.createElement('style'); c.id = 'itemGetCss'; c.textContent = `
#itemget{position:fixed;left:30%;top:4vh;transform:translateX(-50%);z-index:70;background:radial-gradient(circle,#3A2D5C 0%,#1E1830 70%);border:4px solid #FFE08A;border-radius:28px;box-shadow:0 8px 0 rgba(0,0,0,.25);width:min(58vh,340px);aspect-ratio:1;pointer-events:none;display:flex;align-items:center;justify-content:center;animation:igIn .5s cubic-bezier(.2,1.6,.4,1)}
#itemget .rays{position:absolute;inset:-12%;border-radius:50%;background:repeating-conic-gradient(rgba(255,240,170,.75) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 25%,transparent 70%);mask:radial-gradient(circle,#000 25%,transparent 70%);animation:igSpin 7s linear infinite}
#itemget .glow{position:absolute;inset:18%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,224,138,.55) 45%,transparent 72%)}
#itemget img{position:relative;height:92%;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 0 3px #2A1E16) drop-shadow(0 0 14px #FFE08A);animation:igBob 1.6s ease-in-out infinite}
#itemget b{position:absolute;bottom:-4%;left:50%;transform:translateX(-50%);white-space:nowrap;font:900 clamp(15px,2.6vw,22px) 'Mali';color:#FFF9EE;background:#2A1E16;border:3px solid #FFE08A;border-radius:12px;padding:2px 12px}
@keyframes igIn{0%{transform:translateX(-50%) scale(.2);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
@keyframes igSpin{to{transform:rotate(360deg)}}@keyframes igBob{50%{transform:translateY(-6px)}}`; document.head.appendChild(c); }
  const d = document.createElement('div'); d.id = 'itemget';
  d.innerHTML = `<div class="rays"></div><div class="glow"></div><img src="${portrait(SUIT, { side: 'L', mood: 'happy', key: 'suit_full', full: true })}" alt=""><b>✨ ชุดซูเปอร์สูท ✨</b>`;
  document.body.appendChild(d); ui.sfx.good(); return d;
}
async function eotmOpening() {
  for (let i = 0; i < 60 && !OFFICE.EOTM.kapi; i++) await wait(50);
  const fr = OFFICE.EOTM.kapi; if (!fr) return;
  const cover = eotmFrame(fr.parent, { src: 'assets/eotm_leopard.jpg', name: 'คุณหิมะ', month: 'ตุลาคม', x: fr.position.x + 0.012, y: fr.position.y, z: fr.position.z, ry: fr.rotation.y, w: 0.82 });
  fr.updateMatrixWorld(true); const fp = new THREE.Vector3(); fr.getWorldPosition(fp);
  const nx = Math.sin(fr.rotation.y), nz = Math.cos(fr.rotation.y);   // the way the frame faces
  boss.position.set(fp.x + nx * 0.9 + nz * 0.75, 0, fp.z + nz * 0.9 - nx * 0.75); boss.rotation.y = Math.atan2(fp.x - boss.position.x, fp.z - boss.position.z) + 0.9;
  player.position.set(fp.x + nx * 1.7 - nz * 0.5, 0, fp.z + nz * 1.7 + nx * 0.5); player.rotation.y = Math.atan2(fp.x - player.position.x, fp.z - player.position.z);
  const cp = [fp.x + nx * 2.9 - nz * 0.2, 1.75, fp.z + nz * 2.9 + nx * 0.2];
  shot(cp, [fp.x, 1.55, fp.z], 50); camera.position.set(...cp); lookCur.set(fp.x, 1.55, fp.z);
  await ui.wipeOut();
  await ui.say([
    { who: 'boss', text: 'ทุกคน ฟังทางนี้! ประกาศรางวัลพนักงานดีเด่นประจำเดือนนี้...', mood: 'happy', emo: '♪' },
    { who: 'boss', text: `ได้แก่... ${st.name}! ที่ช่วยยายยูซุกับหมู่บ้านบึงคาปี้ไว้ได้ทั้งหมู่บ้าน!`, mood: 'happy', emo: '♥' },
    { who: 'me', text: 'ฉันเหรอ!? ขอบคุณนะบอส!', mood: 'surprised', emo: '!' },
    { who: 'boss', text: 'ยังไม่มีเวลาทำกรอบใหม่... งั้นเอารูปเธอแปะตรงนี้ไปก่อนละกัน!', mood: 'think' },
  ]);
  // the photo flies from the boss's paw onto the frame: slap!
  const tex = new THREE.TextureLoader().load(portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'eotm_me' })); tex.colorSpace = THREE.SRGBColorSpace;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.45), new THREE.MeshBasicMaterial({ map: tex, color: '#FFFFFF' }));
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.52), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); card.position.z = -0.002; pic.add(card);
  scene.add(pic); pic.rotation.y = fr.rotation.y;
  const from = new THREE.Vector3(boss.position.x, 1.3, boss.position.z), to = new THREE.Vector3(fp.x + nx * 0.03, fp.y - 0.02, fp.z + nz * 0.03);
  ui.sfx.whoosh();
  await tween(520, k => { pic.position.lerpVectors(from, to, k); pic.position.y += Math.sin(k * Math.PI) * 0.35; pic.rotation.z = (1 - k) * 2.4 - 0.16; pic.scale.setScalar(0.6 + k * 0.4); });
  ui.sfx.pop(); ui.sfx.good(); burst(PAL.yuzu, new THREE.Vector3(fp.x + nx * 0.2, 0, fp.z + nz * 0.2), 4);
  scene.remove(pic); cover.parent.remove(cover);   // the real frame: Kapi taped on crooked, the leopard peeking out behind
  shot([fp.x + nx * 1.5, 1.7, fp.z + nz * 1.5], [fp.x, 1.62, fp.z], 3); await wait(700);
  await ui.say([
    { who: 'me', text: 'เอ๊ะ... รูปเราถูกแปะทับเสือดาวหิมะเหรอเนี่ย 😅', mood: 'surprised', emo: '💦' },
    { who: 'boss', text: 'คุณหิมะเขาไม่ว่าหรอก! ยินดีด้วยนะ!', mood: 'happy', emo: '♥' },
  ]);
  await ui.wipeIn();
}
async function intro() {
  ui.sfx.music('opening');   /* 28 Nov music */
  st.phase = 'intro'; st.lock = true;
  const bossHome = boss.position.clone();
  await eotmOpening();
  // by the employee of the month frames: a handshake (storyboard panel 1)
  boss.position.set(OF.x - 7.5, 0, OF.z - 0.2); boss.rotation.y = 0;   /* 28 Nov: a step further apart, camera further back */
  player.position.set(OF.x - 7.5, 0, OF.z + 1.9); player.rotation.y = Math.PI;
  shot([OF.x - 1.6, 2.9, OF.z + 2.4], [OF.x - 7.6, 1.4, OF.z + 0.8], 50); camera.position.set(OF.x - 1.6, 2.9, OF.z + 2.4); lookCur.set(OF.x - 7.6, 1.4, OF.z + 0.8);
  await ui.wipeOut();
  const shake = tween(1400, k => { const y = Math.abs(Math.sin(k * Math.PI * 5)) * 0.06; boss.position.y = y; player.position.y = y; });
  await ui.say([
    { who: 'boss', text: `เพราะเธอแท้ ๆ ${st.name} ตอนนี้ทั้งจังหวัดรู้จัก Anti-Fraud Org แล้ว!`, mood: 'happy', emo: '♥' },
    { who: 'boss', text: 'ซึ่งแปลว่า... สายโทรเข้ามากขึ้น! กลับไปทำงานได้แล้ว!', mood: 'worried', emo: '💦' },
  ]);
  await shake; boss.position.y = 0; player.position.y = 0;
  // the boss's office: the case
  await ui.wipeIn();
  boss.position.set(...[OF.x + OB.x, 0, OF.z + OB.z]); boss.rotation.y = 0; player.position.set(OF.x + OB.x + 0.5, 0, OF.z + OB.z + 1.6); player.rotation.y = Math.PI;
  shot([OF.x - 2.2, 3.0, OF.z + 2.6], [OF.x + OB.x, 1.3, OF.z + OB.z], 50); camera.position.set(OF.x - 1.6, 3.4, OF.z + 3.6); lookCur.set(OF.x + OB.x, 1.3, OF.z + OB.z);
  await ui.wipeOut();
  await ui.say([{ fn: () => ui.sfx.pop() }, { text: 'ติ๊ง! มือถือของคาปี้สั่น ข้อความจากยายยูซุ' }]);
  await ui.modal(`<h2>ข้อความจากยายยูซุ 🍊</h2><div class="phone"><div class="scr"><div class="ph-bar"><span>08:12</span><span>📶 🔋</span></div><div class="ph-hd"><span>‹</span><b>ยายยูซุ</b></div><div class="ph-body">
    <div class="cm"><span class="av">🍊</span><div class="cb"><small>ยายยูซุ</small>หลานคาปี้จ๋า ยายนั่งรถเมล์เข้าเมืองอยู่ จะเอาส้มยูซุไปขอบใจหลานนะ</div></div>
    <div class="cm"><span class="av">🍊</span><div class="cb pic"><div class="photo"><i class="bld">🏛️</i><i class="q">🧓👵🧓👴👵🧓👴</i></div><span class="cap">ข่าวดี! แจกเงินผู้สูงอายุ เดี๋ยวยายส่งให้ทั้งชมรมเลย</span></div></div></div></div></div>`, [{ t: 'ไม่นะยาย!', c: 'green' }]);
  log('message_seen');
  await ui.say([{ who: 'boss', text: 'ยายยูซุจากหมู่บ้านบึงคาปี้นี่นา! มาดูที่บอร์ดคดีนี่', mood: 'worried' }]);
  boardShot(2.2); await wait(1300);
  await showBoard(ui, { title: 'คดี: ข่าวแจกเงิน 5,000 บาท', items: boardItems(), strings: boardStrings(), caption: 'ข้อความเดียว ซ่อนกลโกงไว้ <b>3 แบบ</b> · ยายยูซุกำลังจะส่งต่อให้ทั้งชมรม', btn: 'รับทราบ' });
  await ui.say([
    { who: 'boss', text: 'ถ้ายายยูซุกดส่ง ทั้งชมรม 132 คนจะโดนหลอกไปด้วย ต้องหยุดที่ต้นทาง!', mood: 'worried', emo: '💦' },
  ]);
  // the suit reveal (storyboard panel 2): spotlight on the glass case
  shot([OF.x - 3.1, 1.55, OF.z - 2.6], [OF.x - 3.1, 1.25, OF.z - 5.1], 2.4); await wait(900);
  ui.sfx.good();
  const power = { 1: 1, 2: 2, 3: 3 }[LEVEL] || 2;
  const itemGet = suitItemGet();   // the boss stands in front of the case, so the suit pops up in front of the screen (item-get style)
  await ui.say([
    { who: 'boss', text: 'ผมให้ชุดซูเปอร์สูทนี้แก่เธอ!', mood: 'happy', emo: '!' },
    { who: 'boss', text: 'มันมีท่าเด็ดท่าเดียว: PHONE DIVE ดำดิ่งเข้าไปในมือถือ แล้วไล่ตามข้อความไปถึงต้นตอ', mood: 'think' },
    { who: 'me', text: 'ชุดของฉัน... ใส่เลยนะ!', mood: 'surprised', emo: '!' },
  ]);
  itemGet.remove();
  await transformSeq(power);
  scene.userData.suitStand.visible = false;
  plain.visible = false; suit.visible = true; body = suit; st.suit = true; ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 }); burst(PAL.yuzu, player.position, 6);
  shot([OF.x + OB.x + 2.4, 1.6, OF.z + OB.z + 4.2], [player.position.x, 1.0, player.position.z], 50);
  ui.sfx.good(); await wait(500);
  await ui.say([{ who: 'me', text: 'รับทราบ! ไปหยุดยายยูซุที่ป้ายรถเมล์!', mood: 'happy', emo: '!' }]);
  // no lift today: Mr. Monkey throws the window open and Kapi flies out like a real hero
  await ui.wipeIn(); ui.sfx.music('flying');
  const WX = OF.x - 3.65, WZ = OF.z - 6;   // the free strip of window to the right of the boss's desk (nothing in the way)
  boss.position.set(WX + 0.85, 0, WZ + 0.85); boss.rotation.y = -Math.PI * 0.8;
  player.position.set(WX - 0.15, 0, WZ + 1.5); player.rotation.y = Math.PI;   // straight in front of the window: nothing between Kapi and the glass
  const pane = new THREE.Group(); pane.position.set(WX - 0.8, 1.95, WZ + 0.16); scene.add(pane);
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ color: '#CDEFF0', transparent: true, opacity: 0.45, side: THREE.DoubleSide })); g.position.x = 0.8; pane.add(g);
    [[0.8, 0.8, 1.6, 0.07], [0.8, -0.8, 1.6, 0.07], [0.02, 0, 0.07, 1.6], [1.58, 0, 0.07, 1.6]].forEach(([x, y, w, h]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); f.position.set(x, y, 0); pane.add(f); }); }
  const cb = OFFICE.board; if (cb) cb.visible = false;   // the standing case board would block the view
  shot([WX - 0.2, 3.0, WZ + 3.9], [WX + 0.2, 0.9, WZ + 0.9], 4); camera.position.set(WX - 0.2, 3.0, WZ + 3.9); lookCur.set(WX + 0.2, 0.9, WZ + 0.9);   // side view along the window wall: the desk is behind the camera
  await ui.wipeOut();
  await ui.say([{ who: 'boss', text: 'รอลิฟต์ไม่ทันแล้ว! ยายยูซุอยู่ที่ป้ายรถเมล์ ออกทางนี้เลย!', mood: 'worried', emo: '!' }]);
  ui.sfx.whoosh(); await tween(700, k => { pane.rotation.y = -k * 1.9; });   // the window swings open, wind rushes in
  const wind = document.createElement('div'); wind.id = 'windfx'; document.body.appendChild(wind);
  await ui.say([{ who: 'me', text: 'ไปล่ะบอส!', mood: 'happy', emo: '!' }]);
  // run-up, leap, out into the sky
  const a0 = player.position.clone();
  await tween(650, k => { player.position.set(a0.x + (WX - a0.x) * k, 0, a0.z + (WZ + 0.6 - a0.z) * k); });
  // ...and Mr. Monkey can't resist: he jumps on Kapi's back
  await ui.say([{ who: 'boss', text: 'เดี๋ยว! รอผมด้วย! ผมก็อยากบินบ้าง!', mood: 'surprised', emo: '!' }]);
  { const b0 = boss.position.clone(); ui.sfx.whoosh();
    await tween(520, k => { const P = player.position, ry = player.rotation.y, tx = P.x - Math.sin(ry) * 0.26, tz = P.z - Math.cos(ry) * 0.26;
      boss.position.set(b0.x + (tx - b0.x) * k, b0.y + (0.62 - b0.y) * k + Math.sin(k * Math.PI) * 1.2, b0.z + (tz - b0.z) * k); boss.rotation.y += 0.25; }); }
  st.rider = true; ui.sfx.pop();
  await ui.say([{ who: 'me', text: 'บอส!? หนักนะเนี่ย!', mood: 'surprised', emo: '💦' }]);
  ui.sfx.whoosh(); st.flyY = 0;
  await tween(700, k => { st.flyY = Math.sin(k * Math.PI * 0.6) * 2.2; player.position.z = WZ + 0.6 - k * 3.4; player.rotation.x = -k * 1.1; });
  const fl0 = document.createElement('div'); fl0.id = 'flash'; fl0.style.background = '#FFF9EE'; document.body.appendChild(fl0); await wait(220);
  // over the city: a fast flight with speed lines, then a superhero landing at the bus stop
  scene.remove(pane); if (cb) cb.visible = true;
  const LX = -1.6, LZ = 3.6, from = new THREE.Vector3(26, 0, -26);
  player.position.set(from.x, 0, from.z); player.rotation.set(0, Math.atan2(LX - from.x, LZ - from.z), 0); st.flyY = 12; hover = 12;
  player.rotation.x = 0; fl0.remove();
  const sp = document.createElement('div'); sp.id = 'speedl'; document.body.appendChild(sp);
  ui.toast(`<b class="disp">ซูเปอร์${esc(st.name)} ออกบิน!</b>`, 1800);
  await tween(2600, k => {
    const e = 1 - (1 - k) * (1 - k);
    player.position.x = from.x + (LX - from.x) * e; player.position.z = from.z + (LZ - from.z) * e; st.flyY = 12 - 5 * e + Math.sin(k * 12) * 0.25;   // high above the rooftops
    player.children[0] && (player.rotation.z = Math.sin(k * 6) * 0.25);
    const P = player.position; camShot = { pos: new THREE.Vector3(P.x + 4.5, P.y + 2.2 + st.flyY * 0.15, P.z + 5.5), look: new THREE.Vector3(P.x, P.y + 0.6, P.z), speed: 12 };
  });
  // dive down and land, one knee and a fist
  shot([LX + 3.4, 1.6, LZ + 4.2], [LX, 0.6, LZ], 10); player.rotation.z = 0;
  await tween(450, k => { st.flyY = 7 * (1 - k * k); });
  st.flyY = null; hover = 0; sp.remove(); wind.remove();
  st.rider = false;   // the boss tumbles off on landing
  { const b0 = boss.position.clone(); tween(600, k => { boss.position.set(b0.x + k * 1.1, (b0.y) * (1 - k) + Math.sin(k * Math.PI) * 0.8, b0.z + k * 0.6); boss.rotation.x = k * Math.PI * 2; }).then(() => { boss.rotation.x = 0; }); }
  ui.sfx.bad(); burst(PAL.yuzu, player.position, 8); burst('#FFFFFF', player.position, 6);
  ui.sfx.boom && ui.sfx.boom(); const imp = document.createElement('div'); imp.id = 'impact'; imp.innerHTML = '<b>ตึ้ง!</b>'; document.body.appendChild(imp);
  document.body.classList.add('quake'); await wait(550); document.body.classList.remove('quake'); imp.remove();
  player.rotation.y = Math.PI; await wait(500);
  await ui.say([{ who: 'boss', text: 'ฮ่า ๆ เท่ไปเลย! ...เวียนหัวนิดหน่อย ผมกลับไปดูคดีที่ออฟฟิศนะ ฝากยายยูซุด้วย!', mood: 'happy', emo: '💦' }]);
  await ui.wipeIn(); boss.position.copy(bossHome); boss.rotation.set(0, 0, 0); await ui.wipeOut();
  shot([0.8, 3.2, 3.0], [-4.2, 1.0, 8.6], 1.5); await wait(1400); camShot = null;
  log('intro_done');
  await howToG2();
  startExplore();
}
/* 29 Nov: one simple how-to card before the first task of the game */
function howToG2() {
  return ui.howTo({ game: 'เกม 2', title: 'หยุดข้อความปลอม', walk: true,
    goal: 'อ่านให้เข้าใจว่าข้อความ “แจกเงิน 5,000 บาท” หลอกยายยูซุยังไง',
    steps: [['🧓', 'ไปหายายยูซุที่ป้ายรถเมล์', 'ตามลูกศรสีส้ม แล้วกดคุย'], ['📱', 'PHONE DIVE: สู้ไวรัสในมือถือ', 'ทำทีละขั้น: ① ดูว่าไวรัสทำอะไร ② เลือกอาวุธที่แก้ได้ ③ อ่านแชทแล้วตอบ']],
    note: 'ตาแรก คาปี้จะเล่นให้ดูก่อน 1 ตา · ตอบผิดไม่เป็นไร Mr. Monkey จะบอกใบ้ทางวิทยุ' });
}
async function gpsShots(ids) {
  for (const id of ids) { const c = CL[id].at; shot([c[0] + 3, 4, c[1] + 6], [c[0], 1, c[1]], 2.4); ui.toast(`<b class="disp">GPS ซูเปอร์</b><br>${HEROES[id].icon} ${HEROES[id].client.name} · ${esc(HEROES[id].part)}`, 1600); await wait(1600); }
  camShot = null;
}
function startExplore() {
  ui.sfx.music('flying', { vol: 0.12 });   /* 28 Nov: the flying music carries on in the city, a bit softer */
  st.phase = 'explore'; st.lock = false; ctl.show(true); $('#hud-tr').classList.remove('hidden'); hud();
  ui.toast(`เดินไปหายายยูซุ แล้วกดปุ่มคุย<br><small>${walkText()}</small>`, 4500);
}
async function talkBoss() {
  if (st.lock) return;
  if (!ORDER.every(id => st.done[id])) { const left = ORDER.filter(id => !st.done[id]).length; return ui.say([{ who: 'boss', text: `ยังมีอีก ${left} คนที่ต้องการความช่วยเหลือ ดู GPS ซูเปอร์แล้วบินไปเลย!`, mood: 'neutral', cam: 'boss' }]); }
  finale();
}

// ---------- finale: thanks, reputation, report to the boss (boss stage), then the hack ----------
async function finale() {
  ui.sfx.music('celebration');
  st.phase = 'end'; st.lock = true; hud(); ctl.show(false); $('#hud-tr').classList.add('hidden'); $('#toast').classList.add('hidden');
  await ui.wipeIn();
  diveFx.stars.forEach(m => scene.remove(m)); diveFx.stars = []; diveFx.on = false;
  boardShot(50); await ui.wipeOut();
  await ui.say([{ who: 'boss', text: 'ยอดเยี่ยม! ลบไวรัสได้ทั้งกลุ่มแชท ช่วยยายได้ครบทั้งสามคน มาดูบอร์ดกัน', mood: 'happy' }]);
  await showBoard(ui, { title: 'คดี: ข่าวแจกเงิน 5,000 บาท', items: boardItems(true), strings: boardStrings(), caption: 'ข้อความปลอมทุกชิ้นในกลุ่มแชท มีลายเซ็นกระต่าย 🐰 เหมือนกัน', btn: 'ต่อไป' });
  // (removed 2026-11-27: the mysterious phone number / repair-stall call scene and the boss report-writing step bossB2)
  await hack();
  await showReport();
}
function pcWrap(inner) { return `<div class="pc"><div class="pc-bar"><span></span><span></span><span></span><b>ระบบรายงานภารกิจ · Anti-Fraud Org</b></div><div class="pc-body">${inner}</div></div>`; }
function evidenceRow() { return `<div class="evrow">${ORDER.map(id => `<div class="rescard sm" style="--c:${HEROES[id].color}"><b>${HEROES[id].icon} ${esc(HEROES[id].part)}</b><p>${esc(HEROES[id].result)}</p></div>`).join('')}</div>`; }
async function bossB1() {
  const b1 = BOSS.b1; let attempts = 0; const t0 = performance.now();
  for (; ;) {
    const i = await ui.modal(pcWrap(`<p class="sub">ขั้นที่ 1/2 · รวมหลักฐาน</p>${evidenceRow()}<p class="qq">${esc(b1.q)}</p><div class="opts">${b1.opts.map((o, k) => `<button class="opt${attempts >= 2 && k === b1.ok ? ' glow' : ''}" data-x="${k}"><b>${ABC[k]}</b>${esc(o[0])}</button>`).join('')}</div>`), [], (b, close) => b.querySelectorAll('[data-x]').forEach(x => x.onclick = () => close(+x.dataset.x)));
    attempts++;
    if (i === b1.ok) break;
    ui.sfx.bad(); await ui.say([{ text: b1.opts[i][1] }, { who: 'boss', text: b1.h1, mood: 'think' }]);
  }
  ui.sfx.good(); st.boss.b1 = { attempts, time_s: Math.round((performance.now() - t0) / 100) / 10 }; log('boss_b1', st.boss.b1);
}
async function bossB2() {
  const b2 = BOSS.b2; let attempts = 0; const t0 = performance.now(); const perm = shuffle(b2.cards.map((_, i) => i));
  let picks = [];
  for (; ;) {
    const res = await ui.modal(pcWrap(`<div class="b2"></div>`), [], (b, close) => {
      const root = b.querySelector('.b2');
      const render = () => {
        root.innerHTML = `<p class="sub">เขียนรายงาน · สรุปใจความ</p><p class="qq">${esc(b2.q)}</p><div class="report">${[0, 1, 2].map(k => `<div class="slot">${picks[k] !== undefined ? esc(b2.cards[picks[k]][0]) : `<span class="sub">${['ข่าวนี้คืออะไร', 'เหตุผลจากหลักฐาน', 'ควรทำอะไร'][k]}</span>`}</div>`).join('')}</div>
          <div class="opts two">${perm.map(ci => `<button class="opt ${picks.includes(ci) ? 'used' : ''}${attempts >= 2 && b2.use.includes(ci) ? ' glow' : ''}" data-k="${ci}">${esc(b2.cards[ci][0])}</button>`).join('')}</div>
          <div class="sp-btns"><button class="ghost" id="bClear">เริ่มใหม่</button><button class="green" id="bGo" ${picks.length === 3 ? '' : 'disabled'}>ส่งรายงาน</button></div>`;
        root.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { ui.sfx.pop(); const k = +x.dataset.k, at = picks.indexOf(k); if (at >= 0) picks.splice(at, 1); else if (picks.length < 3) picks.push(k); render(); });
        root.querySelector('#bClear').onclick = () => { picks = []; render(); };
        root.querySelector('#bGo').onclick = () => close(picks.slice());
      };
      render();
    });
    attempts++;
    const bad = res.filter(k => !b2.use.includes(k));
    if (!bad.length) { const bonus = res.join() === '0,1,2'; st.boss.b2 = { attempts, bonus: bonus ? 1 : 0, time_s: Math.round((performance.now() - t0) / 100) / 10 }; log('boss_b2', st.boss.b2); ui.sfx.good();
      await ui.modal(pcWrap(`<h2>ส่งรายงานแล้ว!</h2><div class="report done">${res.map(k => `<div class="slot">${esc(b2.cards[k][0])}</div>`).join('')}</div>${bonus ? '<p class="tip">เรียงได้ครบ 3 ส่วน: บอกว่าเป็นข่าวอะไร บอกเหตุผล แล้วบอกว่าควรทำอะไร สุดยอด!</p>' : '<p class="tip">ใช้การ์ดถูกครบ! ลองนึกดูว่าถ้าเรียง ข่าวอะไร → เหตุผล → ควรทำอะไร จะอ่านง่ายขึ้นอีก</p>'}`), [{ t: 'ต่อไป', c: 'green' }]);
      return; }
    ui.sfx.bad(); picks = res.filter(k => b2.use.includes(k));
    await ui.say([...bad.map(k => ({ text: `“${b2.cards[k][0]}” ใช้ไม่ได้ เพราะ${b2.cards[k][1]}` })), { who: 'boss', text: b2.h1, mood: 'think' }]);
  }
}
async function hack() {
  ui.sfx.music('livestream', { fadeIn: 200 });
  const ov = document.createElement('div'); ov.id = 'hack';
  ov.innerHTML = `<div class="gl">ERROR · ระบบถูกเจาะ!</div><img class="botface" src="${botImg('neutral')}" alt="">`; document.body.appendChild(ov);
  ui.sfx.bad(); await wait(900); ui.sfx.bad();
  await ui.say([
    { who: 'bot', text: 'บี๊บ ๆ ฮิฮิ! เก่งนี่ เจ้าคาปี้ ช่วยยายได้ตั้ง 3 คน', mood: 'neutral' },
    { who: 'bot', text: 'แต่ข้อความของข้ายังมีอีกเป็นพัน! แกหาตัวข้าไม่เจอหรอก บี๊บ!', mood: 'neutral' },
    { who: 'me', text: 'หุ่นยนต์!? แกเป็นใครกัน!', mood: 'surprised', emo: '!' },
  ]);
  ov.remove(); log('hacked');
  // the power goes out (Game 3 starts in this dark office)
  const bl = document.createElement('div'); bl.id = 'blackout'; document.body.appendChild(bl); ui.sfx.lose();
  await wait(900);
  await ui.say([
    { who: 'boss', text: 'ไฟดับ!? ทุกจอโดนเจาะพร้อมกัน... นี่ไม่ใช่แค่ข่าวปลอมธรรมดาแล้ว', mood: 'worried' },   /* 28 Nov: old yuzu-note easter egg removed */
  ]);
  bl.innerHTML = '<div><span>โปรดติดตามตอนต่อไป</span><b>เกม 3: ด่านตรวจตัวปลอม</b></div>'; bl.classList.add('ttl');
  await wait(2600); bl.remove();
}
async function showReport() {
  const total = ORDER.reduce((a, id) => a + st.stars[id], 0);
  const ft = st.results.filter(r => r.first_try).length, hints = st.results.reduce((a, r) => a + r.hints, 0);
  const weak = ORDER.filter(id => st.stars[id] === 1);
  const tip = weak.length ? `ทบทวนคู่มือ ${weak.map(id => HEROES[id].name).join(' และ ')} อีกครั้ง โดยเฉพาะท่อนจุดอ่อนของพลัง` : total === 9 ? 'สุดยอด! เข้าใจทั้งความสามารถและข้อจำกัดของทุกพลัง' : 'ก่อนตอบข้อยาก ลองเปิดคู่มือท่อนจุดอ่อนของพลังดูอีกครั้ง';
  const rate = f => { const x = st.results.filter(r => r.floor === f); return x.length ? x.filter(r => r.first_try).length / x.length : 0; };
  const ratio = st.results.length ? ft / st.results.length : 0, prev = prevRatio('g2'); saveRatio('g2', ratio);
  const grow = growthHTML({ label: ['ชั้น 1 (ยาย)', 'ชั้น 3 (บอส)'], from: rate(1), to: rate(3), ratio, prev, level: LEVEL });
  log('scene_end', { stars: total, first_try: ft, hints, items: st.results.length, cards: st.cards.length, level: LEVEL }); saveLog(); saveProgress(['g2']);
  /* 28 Nov: the report book replaces the report modal. One card per virus move in the battles. */
  const TN = { twist: ['🔍', 'ถอดความ'], shield: ['🔗', 'เชื่อมโยง'], fog: ['🧠', 'ใจความแฝง'] };
  const bt = st.results.filter(r => r.type), items = (bt.length ? bt : st.results).map((r, n) => { const [ic, nm] = TN[r.type] || ['📱', 'ข้อ']; const bad = (r.wrong || 0) + (r.wrong_skill || 0);
    return { ic, t: `${nm} ${n + 1}`, m: r.first_try ? 'ok' : bad >= 3 ? 'miss' : 'retry', q: r.qt || '', how: r.first_try ? 'เข้าใจตั้งแต่ครั้งแรก' : `${r.pick ? `ตอนแรกเลือก "${r.pick}" ` : ''}พลาด ${bad} ครั้ง แล้วอ่านแชทอีกทีจนเข้าใจ`, right: r.right || '', tip: r.tip || '' }; });
  await saveReport('g2', { items, face: reportFace('g2', starsFor(items)), time_s: Math.round((performance.now() - LOG.t0) / 1000) });
  const i = await openReportBook(ui, 'g2', { fresh: true, buttons: [{ t: 'เล่นอีกครั้ง', c: 'ghost' }, { t: 'กลับเมนู', c: 'ghost' }, { t: 'ไปเกม 3 ▶', c: 'green' }] });
  await ui.wipeIn(); location.href = ['g2.html', 'index.html', 'g3.html'][i];
}
function saveLog() { try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); const E = { ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results, heroes: st.heroes, boss: st.boss }; a.push(E); track(E);; localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-50))); } catch (e) { } }
function saveProgress(keys) { try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); keys.forEach(k => p[k] = true); localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { } }

try { ui.quest.face = bossImg('happy'); } catch (e) { }
window.__g2 = { boardItems, boardStrings, showBoard, readManual, st, CL, POI, player, ui, LOG, camera, scene, THREE, HEROES, diveScene, popOut, diveIn, finale, bossB1, bossB2, hud, intro, startExplore };

// ---------- start: loading screen waits for a tap (also unlocks sound) ----------
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
// developer jumps (?jump=TH | LR | EL | finale | b1 | b2 | hack | report)
const suitUp = () => { plain.visible = false; suit.visible = true; body = suit; st.suit = true; ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 }); };
async function devJump(j) {
  suitUp(); await ui.wipeOut(); player.position.set(-2.4, 0, 6.6);
  if (['TH', 'LR', 'EL', 'dive'].includes(j)) { startExplore(); return diveScene(); }
  ORDER.forEach(id => { st.done[id] = true; st.stars[id] = 2; st.heroes.push({ hero: id, stars: 2, items: 0 }); });
  st.phase = 'end'; st.lock = true; ctl.show(false); $('#hud-tr').classList.add('hidden'); hud();
  if (j === 'pop') { diveFx.on = true; await popOut(); return; }
  if (j === 'finale') return finale();
  if (j === 'b1') { await bossB1(); await bossB2(); await hack(); return showReport(); }
  if (j === 'b2') { await bossB2(); await hack(); return showReport(); }
  if (j === 'hack') { await hack(); return showReport(); }
  if (j === 'report') return showReport();
}
devPanel();
$('#loading').addEventListener('click', async () => {
  $('#loading').remove();
  if (JUMP) devJump(JUMP);
  else if (Q.has('skip')) { suitUp(); player.position.set(-1.6, 0, 3.6); await ui.wipeOut(); await howToG2(); startExplore(); }
  else intro();
}, { once: true });
