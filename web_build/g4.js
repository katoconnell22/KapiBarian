// ================= Game 4: Bunnelius's diary (Understand) =================
// Part 1 (this file so far): the flashback. A memory, in warm faded colours with letterbox bars:
//  1. HQ, years ago: tiny Bunnelius at his gadget desk, made employee of the month by Mr. Monkey.
//  2. The village: he teaches Grandma Yuzu her phone under the big tree; Mama Manao brings him a carrot.
//     A scam virus bursts out of the phone; he jumps in front of Yuzu, zaps it, and is thrown into the tree.
//  3. HQ, a rainy night: bandaged, he peeks through the door and sees Mr. Monkey hang the fish's photo over his.
//     He only hears half of what Mr. Monkey says.
//  4. He walks out of HQ with his things tied in a cloth on a stick. The door shuts behind him.
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, skyAndClouds, gradTex, path, signBoard } from './world.js';
import { makeBunnelius, animateBunnelius } from './bunnelius.js';
import { makeBaboon, animateMonkey } from './monkey.js';
import { makeCritter, animateCritter } from './critters.js';
import { createUI, esc } from './ui.js';
import { portrait } from './portrait.js';
import { tutor } from './tutor.js';
import { buildOffice } from './officefloor.js';
import { thaiCity, CITY_MODELS } from './city.js';
import { eotmFrame } from './eotm.js';
import { devTag } from './dev.js';
import { levelFrom, saveRatio, prevRatio, growthHTML } from './level.js';
import { track, trackLive } from './tracker.js';
import { saveReport, openReportBook, starsFor, loadReports } from './reportbook.js';
import { reportFace } from './reportface.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const st = { lock: true, name: 'คาปี้', results: [] };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st);
// ---------- logging + the adaptive coach (carries on from Game 3) ----------
const LOG = { scene: 'g4', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
trackLive(() => ({ ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }));
const log = (ev, data = {}) => LOG.events.push({ ev, t: Math.round(performance.now() - LOG.t0) / 1000, ...data });
const LEVEL = levelFrom('g3', 'g2', 'g1');
const SAVED = (() => { try { return JSON.parse(localStorage.getItem('kapi_coach') || '{}'); } catch (e) { return {}; } })();
// support: 0 = Mr. Monkey stays quiet, 1 = hints after a miss, 2 = one wrong option is taken away from the start and hints come at once
let support = Q.has('sup') ? +Q.get('sup') : SAVED.support ?? (LEVEL === 1 ? 2 : LEVEL === 3 ? 0 : 1);
const support0 = support;
const part = { t: performance.now(), name: 'story' };   // time spent in each part of the game
const partEnd = next => { log('part', { part: part.name, s: Math.round((performance.now() - part.t) / 100) / 10 }); part.t = performance.now(); part.name = next; };
// after each task: a clean one means less help next time, a messy one means more
const adapt = (id, misses, t0) => {
  const n = Object.values(misses).reduce((a, b) => a + b, 0);
  const r = { id, misses: n, first_try: n === 0 ? 1 : 0, support, time_s: Math.round((performance.now() - t0) / 100) / 10 };
  st.results.push(r); log('task_done', r);
  if (n === 0) support = Math.max(0, support - 1); else if (n >= 2) support = Math.min(2, support + 1);
  return r;
};
// Mr. Monkey on the radio: the more misses on one task, the more he gives away
const coachSay = (hintEl, n, base, extra) => {
  const lvl = n + support;   // more support = he steps in sooner
  hintEl(lvl >= 3 && extra ? '📻 Mr. Monkey: ' + extra : lvl >= 2 ? '📻 Mr. Monkey: ' + base : base);
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn) => new Promise(r => { const t0 = performance.now(); const go = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else r(); }; go(); });
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const DAY = new THREE.Color('#BFE3EC'); scene.background = DAY.clone(); scene.fog = new THREE.Fog(DAY.clone(), 30, 80);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const hemi = new THREE.HemisphereLight('#FFF4E0', '#8A7A6A', 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE2B8', 1.3); sun.position.set(8, 14, 6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
const box = (w, h, d, x, y, z, c, p = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), T(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const cyl = (rt, rb, h, x, y, z, c, p = scene, seg = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const ball = (r, x, y, z, c, p = scene) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), T(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; document.fonts.ready.then(go); go(); return t; }

// ---------- load ----------
const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FD = n => `assets/food/${n}.glb`, FO = n => `assets/forest/${n}.glb`;
await loadCapy();
await preload([...CITY_MODELS, F('fountain-round-detail'), S('tree-large'), S('planter'), S('fence-1x3'), F('tree'), F('tree-high-round'), F('hedge'), F('stall-bench'), F('lantern'), FD('orange'), FD('lemon'), FD('carrot'), FD('mug'), FD('cup-coffee'), FD('banana'), FO('plant')], p => $('#loading .bar i').style.width = (20 + p * 80) + '%');
const fruit = (n, s, tint) => { const o = place(scene, FD(n), { s, tint }); scene.remove(o); return o; };

// ---------- characters ----------
// young Bunnelius: tiny, kind eyes, no cape, an agency scarf
const makeYoungBun = () => {
  const b = makeBunnelius({ cape: false, headset: false, innocent: true });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 20), T('#7FCFC4')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.08; b.userData.body.add(scarf);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.05), T('#7FCFC4')); tail.position.set(0.22, 0.86, 0.38); tail.rotation.z = -0.3; b.userData.body.add(tail);
  b.scale.setScalar(0.34); return b;
};
const bun = makeYoungBun(); scene.add(bun);
const boss = makeBaboon(); scene.add(boss);
const kapi = makeCapy({ kapi: true }); scene.add(kapi); kapi.visible = false;
const fish = makeCritter('fish'); fish.scale.setScalar(1.1); scene.add(fish); fish.visible = false;
const LOOK = {
  yuzu: { polo: PAL.sakura, trim: '#C96E8C', collar: PAL.cream, scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, scale: 0.95, fur: '#B97B4F' },
  manao: { polo: PAL.meadow, trim: '#5E8E37', collar: PAL.cream, scarf: PAL.maple, scarfDark: '#A9452A', scarfLight: '#EE8A66', hideBag: true, hideCrest: true },
};
const yuzu = makeCapy(LOOK.yuzu); hat(yuzu, fruit('orange', 2.0)); { const cane = cyl(0.03, 0.03, 0.7, 0.32, 0.35, 0.12, '#7A4A26', yuzu.userData.body); cane.rotation.z = 0.12; } scene.add(yuzu);
const manao = makeCapy(LOOK.manao); hat(manao, fruit('lemon', 1.8, '#C8F08A')); scene.add(manao);
// cast for the dialogue box
const bunImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: () => { const b = makeBunnelius({ cape: false, headset: false, innocent: true }); const s = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 20), T('#7FCFC4')); s.rotation.x = Math.PI / 2; s.position.y = 1.08; b.userData.body.add(s); return b; }, key: 'bun_young' });
ui.setCast('bun', { name: 'บันนีเลียส', color: '#7FB8C9', img: bunImg, side: 'R', pitch: 1.7, size: 0.62 });
ui.setCast('boss', { name: 'Mr. Monkey', color: '#4E8FA8', img: mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBaboon, key: 'baboon' }), side: 'R', pitch: 0.62 });
ui.setCast('fish', { name: 'คุณปลาทู', color: '#4E8FA8', img: mood => portrait({ kapi: true }, { side: 'L', mood, build: () => makeCritter('fish'), key: 'g4_fish' }), side: 'L', pitch: 1.2 });
ui.setCast('evil', { name: 'บันนีเลียส', color: '#8B5CF6', img: mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBunnelius, key: 'bunnelius' }), side: 'R', pitch: 1.6 });
ui.setCast('tell', { name: 'Mr. Monkey (เล่า)', color: '#6B5A48', img: null, side: 'R', pitch: 0.62 });
ui.setCast('me', { name: st.name, color: '#3F86A3', img: mood => portrait({ kapi: true }, { side: 'L', mood, key: 'me' }), side: 'L', pitch: 1.25, size: 0.68 });
ui.setCast('yuzu', { name: 'ยายยูซุ', color: '#C96E8C', img: mood => portrait(LOOK.yuzu, { side: 'L', mood, key: 'g4_yuzu', extra: c => hat(c, fruit('orange', 2.0)) }), side: 'L', pitch: 0.9 });
ui.setCast('manao', { name: 'แม่มะนาว', color: '#6E9E3A', img: mood => portrait(LOOK.manao, { side: 'L', mood, key: 'g4_manao', extra: c => hat(c, fruit('lemon', 1.8, '#C8F08A')) }), side: 'L', pitch: 1.05 });

// little cartoon moves
const hop = (o, to, ms, hops = 4, hgt = 0.16) => { const f = o.position.clone(); o.rotation.y = Math.atan2(to[0] - f.x, to[1] - f.z); return tween(ms, k => { o.position.set(f.x + (to[0] - f.x) * k, Math.abs(Math.sin(k * Math.PI * hops)) * hgt, f.z + (to[1] - f.z) * k); }); };
const walk = (o, to, ms, anim) => { const f = o.position.clone(); o.rotation.y = Math.atan2(to[0] - f.x, to[1] - f.z); return tween(ms, k => { o.position.set(f.x + (to[0] - f.x) * k, 0, f.z + (to[1] - f.z) * k); anim(k); }); };
const earsDown = (o, k) => o.userData.ears.forEach((e, i) => { e.rotation.x = -1.1 * k; e.rotation.z = (i ? -1 : 1) * (0.16 + 0.5 * k); });
const pop = (pos, color = '#FFE08A', n = 10) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color })); m.position.copy(pos); scene.add(m); const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.4, Math.random() - 0.5).multiplyScalar(0.09); tween(800, k => { m.position.add(v); v.y -= 0.004; m.scale.setScalar(1 - k); }).then(() => scene.remove(m)); } };
const shot = (p, l) => { camera.position.set(...p); camera.lookAt(...l); };
const pan = (p0, l0, p1, l1, ms) => tween(ms, k => { const e = ease(k); camera.position.set(...p0.map((v, i) => v + (p1[i] - v) * e)); camera.lookAt(...l0.map((v, i) => v + (l1[i] - v) * e)); });

// ================= set 1: HQ office, years ago =================
const OFFICE = buildOffice(scene, { mess: 0, useColliders: false, kapi: portrait({ kapi: true }, { side: 'L', mood: 'happy', key: 'eotm_me' }), kapiName: st.name });
// present day: Kapi's photo is taped over the snow leopard (as in Game 2). In the flashback (years ago) only the leopard is there.
let leoPlain = null; setTimeout(() => { leoPlain = eotmFrame(OFFICE.group, { src: 'assets/eotm_leopard.jpg', name: 'คุณหิมะ', month: 'ตุลาคม', x: OFFICE.X0 + 0.06, y: 2.0, z: 0.05, ry: Math.PI / 2, w: 0.82 }); leoPlain.visible = false; }, 400);
const OX = -9;   // west wall, where the employee of the month frames hang
// Bunnelius's gadget desk: a little cockpit right under the photo wall, so he faces into the room with his photo above him
const gd = new THREE.Group(); gd.position.set(-8.05, 0, 0.75); scene.add(gd);
box(0.55, 0.05, 1.5, 0.15, 0.46, 0, '#FFFDF6', gd); [-0.7, 0.7].forEach(z => box(0.5, 0.46, 0.05, 0.15, 0.23, z, '#7FCFC4', gd));
const scr = [];
[[0.2, -0.58, 0.55], [0.2, 0.58, -0.55]].forEach(([x, z, r], i) => {
  const fr = box(0.05, i === 2 ? 0.16 : 0.28, i === 2 ? 0.3 : 0.4, x, i === 2 ? 0.58 : 0.75, z, '#3B2A20', gd); fr.rotation.y = r;
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(i === 2 ? 0.26 : 0.36, i === 2 ? 0.12 : 0.24), new THREE.MeshBasicMaterial({ color: '#7FE0C9', side: THREE.DoubleSide })); sc.rotation.y = -Math.PI / 2; sc.position.x = -0.03; fr.add(sc); scr.push(sc);
});
box(0.16, 0.03, 0.44, 0.0, 0.5, 0, '#E6DED2', gd);   // keyboard
cyl(0.2, 0.22, 0.28, -0.5, 0.14, 0, '#F2A7BE', gd);   // his little stool
const lampN = new THREE.PointLight('#FFD08A', 0, 6); lampN.position.set(-7.4, 2.5, 1.4); scene.add(lampN);   // only on at night
const bunFace = portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeBunnelius({ cape: false, headset: false, innocent: true }), key: 'eotm_bun' });
let bunFrame = null, fishFrame = null;
const fishNow = new Promise(r => setTimeout(() => { fishFrame = eotmFrame(scene, { src: fishFace, name: 'คุณปลาทู', month: 'เมษายน', x: OX + 0.08, y: 2.0, z: 1.3, ry: Math.PI / 2, w: 0.82 }); r(); }, 300));
const fishFace = portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeCritter('fish'), key: 'eotm_fish2' });   /* the real fish model, like Game 2's photo frames */

// ================= set 2: the village, under the big tree =================
const VX = 70, VZ = 0;
{
  const g = new THREE.Mesh(new THREE.CircleGeometry(26, 40), T('#9ED37A')); g.rotation.x = -Math.PI / 2; g.position.set(VX, 0.01, VZ); g.receiveShadow = true; scene.add(g);
  const pth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 24), T('#E8CFA0')); pth.rotation.x = -Math.PI / 2; pth.position.set(VX + 3.4, 0.02, VZ); pth.receiveShadow = true; scene.add(pth);
  { const tg = new THREE.Group(); tg.position.set(VX - 1.0, 0, VZ - 1.7); scene.add(tg);   // the big shade tree
    const tr = cyl(0.32, 0.5, 2.6, 0, 1.3, 0, '#8A5A36', tg, 10); tr.rotation.z = 0.05;
    [[-0.5, 2.4, 0.3, -0.6], [0.6, 2.6, -0.2, 0.5]].forEach(([x, y, z, r]) => { const br = cyl(0.12, 0.18, 1.3, x * 0.6, y - 0.3, z * 0.6, '#8A5A36', tg, 8); br.rotation.z = r; });
    [[0, 3.6, 0, 1.6], [-1.2, 3.1, 0.3, 1.15], [1.2, 3.2, -0.2, 1.2], [0.3, 3.0, 1.0, 1.05], [-0.4, 3.3, -1.0, 1.1], [0.6, 4.3, 0.2, 1.0]].forEach(([x, y, z, r], i) => ball(r, x, y, z, i % 2 ? '#7DBA56' : '#8CC963', tg));
    for (let i = 0; i < 5; i++) { const rt = cyl(0.08, 0.14, 0.6, Math.cos(i * 1.26) * 0.55, 0.12, Math.sin(i * 1.26) * 0.55, '#7A4A26', tg, 6); rt.rotation.set(Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2); } }
  [[VX - 8, VZ - 6, 1.6], [VX + 8, VZ - 7, 1.4], [VX - 10, VZ + 2, 1.5], [VX + 9.5, VZ + 1, 1.7]].forEach(([x, z, s]) => place(scene, F('tree-high-round'), { x, z, s }));
  { const bg = new THREE.Group(); bg.position.set(VX + 0.9, 0, VZ - 0.5); bg.rotation.y = -0.5; scene.add(bg); box(1.3, 0.07, 0.4, 0, 0.42, 0, '#C98A55', bg); box(1.3, 0.3, 0.06, 0, 0.62, -0.18, '#C98A55', bg); [-0.55, 0.55].forEach(x => box(0.07, 0.42, 0.36, x, 0.21, 0, '#7A4A26', bg)); }
  // Grandma Yuzu's stilt house behind the tree
  const h = new THREE.Group(); h.position.set(VX + 4.6, 0, VZ - 4.6); h.rotation.y = -0.4; scene.add(h);
  [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]].forEach(([x, z]) => cyl(0.1, 0.1, 1.0, x, 0.5, z, '#7A4A26', h));
  box(3.2, 1.6, 2.6, 0, 1.8, 0, '#E8CFA0', h); box(0.7, 1.1, 0.06, 0.6, 1.6, 1.31, '#A0673A', h); box(0.6, 0.5, 0.06, -0.8, 1.9, 1.31, '#BFE6E0', h);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 4), T('#D9603B')); roof.position.set(0, 3.45, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.2, 1, 1); roof.castShadow = true; h.add(roof);
  for (let i = 0; i < 4; i++) { const st2 = box(1.2, 0.08, 0.35, 0.6, 0.15 + i * 0.25, 1.6 + i * -0.0 + (3 - i) * 0.3, '#A0673A', h); }
  place(scene, F('hedge'), { x: VX - 5, z: VZ + 3.5, s: 1.4 }); place(scene, S('planter'), { x: VX + 2.2, z: VZ + 2.4, s: 1.2 });
}
const phone = new THREE.Group(); box(0.13, 0.22, 0.03, 0, 0, 0, '#3B3F4A', phone); const phScr = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.18), new THREE.MeshBasicMaterial({ color: '#BFE6FF' })); phScr.position.z = 0.017; phone.add(phScr); scene.add(phone);
const carrot = place(scene, FD('carrot'), { s: 1.6 }); carrot.visible = false;
// the scam virus: a red spiky ball with angry eyes
const virus = new THREE.Group(); { const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), new THREE.MeshToonMaterial({ color: '#D9302C', gradientMap: gradTex, emissive: new THREE.Color('#5A0E0E') })); virus.add(core);
  for (let i = 0; i < 14; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), T('#9E1E1E')); const v = new THREE.Vector3().randomDirection(); sp.position.copy(v.clone().multiplyScalar(0.24)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); virus.add(sp); }
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFF' })); e.position.set(s * 0.08, 0.05, 0.2); virus.add(e); const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: '#1A1210' })); br.position.set(s * 0.08, 0.12, 0.21); br.rotation.z = s * 0.5; virus.add(br); }); }
virus.visible = false; scene.add(virus);
// his zapper (teal, the agency's colour, years before it turned purple)
const zapper = new THREE.Group(); box(0.08, 0.08, 0.32, 0, 0, 0, '#3B3F4A', zapper); const ztip = ball(0.06, 0, 0, 0.18, '#7FE0C9', zapper); scene.add(zapper); zapper.visible = false;
const bandage = new THREE.Group(); { const b1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 18), T('#FFFFFF')); b1.rotation.x = Math.PI / 2 - 0.4; b1.position.y = 0.12; bandage.add(b1); const pl = box(0.18, 0.12, 0.03, 0.2, 0.25, 0.4, '#F2D4B0', bandage); pl.rotation.z = 0.5; }
bandage.visible = false; bun.userData.head.add(bandage);

// ================= set 2b: the morning market, at the north edge of the village =================
const MX = VX - 7, MZ = VZ + 7;
const stall = (x, z, ry, roof, label) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(2.0, 0.9, 0.8, 0, 0.45, 0, '#E8CFA0', g); box(2.1, 0.06, 0.9, 0, 0.92, 0, '#C98A55', g);
  [-0.95, 0.95].forEach(px => cyl(0.04, 0.04, 2.1, px, 1.05, -0.4, '#7A4A26', g));
  [-0.95, 0.95].forEach(px => cyl(0.04, 0.04, 2.3, px, 1.15, 0.4, '#7A4A26', g));
  const st2 = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFF3E0' : roof; c.fillRect(i * 32, 0, 32, h); } });
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.1), new THREE.MeshToonMaterial({ map: st2, gradientMap: gradTex, side: THREE.DoubleSide })); aw.position.set(0, 2.2, 0); aw.rotation.x = -Math.PI / 2 + 0.35; g.add(aw);
  const lt = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3B2A20'; c.font = '700 44px Mali'; c.textAlign = 'center'; c.fillText(label, w / 2, 64); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ map: lt })); sg.position.set(0, 0.6, 0.41); g.add(sg);
  return g;
};
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), T('#E8CFA0')); ground.rotation.x = -Math.PI / 2; ground.position.set(MX, 0.015, MZ); ground.receiveShadow = true; scene.add(ground);
  stall(MX - 2.6, MZ - 1.4, 0.15, '#7FB8C9', 'แผง 10'); stall(MX + 2.6, MZ - 1.4, -0.15, '#F2A7BE', 'แผง 11');
  const s12 = stall(MX, MZ - 1.8, 0, '#8DBF5A', 'แผง 12');
  [[-0.5, '#C9302C'], [0, '#E0A030'], [0.5, '#8DBF5A']].forEach(([x, c]) => { cyl(0.2, 0.18, 0.22, x, 1.06, 0.05, '#8E8698', s12); ball(0.16, x, 1.12, 0.05, c, s12).scale.y = 0.35; });   // curry pots
  [[-2.6, 0.6], [2.6, 0.6]].forEach(([x, z]) => place(scene, F('lantern'), { x: MX + x, z: MZ + z, s: 1.4 }));
}
const marketLamp = new THREE.PointLight('#FFD08A', 0, 9); marketLamp.position.set(MX, 2.6, MZ - 0.6); scene.add(marketLamp);

// ================= set 4: the city at night, the BUNNY FIX kiosk =================
/* 28 Nov: the same Thai city as Game 2 (roads at +-12, the plaza and fountain, shophouse rows), built around its own origin.
   BUNNY FIX sits in a gap in the shophouse row south-east of the plaza, across the road; the closed coffee shop is on the corner opposite. */
const CX = 0, CZ = 120;
const evil = makeBunnelius({ cape: true, headset: true }); evil.scale.setScalar(0.34); evil.visible = false; scene.add(evil);
const kioskScreens = [];
{
  const city = new THREE.Group(); city.position.set(CX, 0, CZ); scene.add(city);
  const flat = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, T(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; city.add(m); return m; };
  flat(new THREE.CircleGeometry(48, 64), '#DCD3C3', 0, 0.004, 0);
  const ROAD = '#8E98A0';
  [-12, 12].forEach(z => { flat(new THREE.PlaneGeometry(80, 3.4), ROAD, 0, 0.008, z); for (let x = -40; x < 40; x += 3) flat(new THREE.PlaneGeometry(1.4, 0.16), '#FBF3E4', x, 0.012, z); });
  [-12, 12].forEach(x => { flat(new THREE.PlaneGeometry(3.4, 80), ROAD, x, 0.009, 0); for (let z = -40; z < 40; z += 3) flat(new THREE.PlaneGeometry(0.16, 1.4), '#FBF3E4', x, 0.013, z); });
  [[-12, -8, 0], [12, 8, 0], [-8, -12, 1], [8, 12, 1]].forEach(([x, z, r]) => { for (let i = -3; i <= 3; i++) { const pz = flat(new THREE.PlaneGeometry(0.4, 2.6), '#FBF3E4', r ? x + i * 0.7 : x, 0.014, r ? z : z + i * 0.7); if (!r) pz.rotation.z = Math.PI / 2; } });
  flat(new THREE.CircleGeometry(8.4, 48), '#EFE6D6', 0, 0.01, 0);
  flat(new THREE.RingGeometry(8.4, 9.6, 48), '#A3CB6A', 0, 0.011, 0);
  place(city, F('fountain-round-detail'), { x: 0, z: 0, s: 2.2 });
  [[-6.2, 5.6, 2.4], [6.2, 5.6, -2.4], [-6.6, -4.6, 0.8], [6.6, -4.6, -0.8]].forEach(([x, z, r]) => place(city, F('stall-bench'), { x, z, ry: r, s: 1.6 }));
  [[-7.6, 0], [7.6, 0], [0, 7.6], [-5.4, -5.4], [5.4, -5.4], [-5.4, 5.4], [5.4, 5.4]].forEach(([x, z]) => place(city, F('lantern'), { x, z, s: 1.6 }));
  /* keep: the kiosk's slot, the coffee shop's corner, and the kerb where the police car drives */
  thaiCity(city, { keep: [[5.0, 11.8, 14.4, 17.8], [14.4, 17.8, 5.0, 11.8], [17, 20, 11.4, 14.4]], extras: true, traffic: false });
  city.children.slice().forEach(o => { if (Math.abs(o.position.x - 12.8) < 0.3 && Math.abs(o.position.z - 12.8) < 0.3) city.remove(o); });   /* the traffic cone on the police car's stop */
  /* the closed coffee shop on the corner across the road (front faces the street, west) */
  { const cs0 = new THREE.Group(); cs0.position.set(CX + 16.2, 0, CZ + 8.4); cs0.rotation.y = -Math.PI / 2; scene.add(cs0);
    box(6.0, 3.4, 3.0, 0, 1.7, -1.5, '#C9A27E', cs0); box(2.6, 1.4, 0.05, 0, 1.3, 0.02, '#6B5A48', cs0); box(6.2, 0.2, 3.2, 0, 3.5, -1.5, '#8A6A50', cs0);
    const cs = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#5A3E2E'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFE9C9'; c.font = '700 40px Mali'; c.textAlign = 'center'; c.fillText('COFFEE', w / 2, 46); });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ map: cs })); cm.position.set(0, 2.75, 0.04); cs0.add(cm); }
  /* either side of the kiosk in its slot: a back wall and planters, so the gap reads as a little lot */
  box(6.4, 2.2, 0.2, CX + 8.4, 1.1, CZ + 17.4, '#B8AFA4');
  [[CX + 5.9, CZ + 15.2], [CX + 10.9, CZ + 15.2]].forEach(([x, z]) => place(scene, S('planter'), { x, z, s: 1.2 }));
  // the kiosk: a small hut, BUNNY FIX sign, purple light through the window
  const k = new THREE.Group(); k.position.set(CX + 8.4, 0, CZ + 16.0); k.rotation.y = Math.PI; scene.add(k);   /* in the gap in the shophouse row, facing the plaza */
  // hollow walls, so the window really looks inside
  box(2.4, 2.4, 0.1, 0, 1.2, -0.95, '#3B3F4A', k); [-1.15, 1.15].forEach(x => box(0.1, 2.4, 2.0, x, 1.2, 0, '#3B3F4A', k)); box(2.6, 0.12, 2.2, 0, 2.45, 0, '#2B2F38', k);
  box(2.4, 0.95, 0.1, 0, 0.475, 0.95, '#3B3F4A', k); box(2.4, 0.3, 0.1, 0, 2.2, 0.95, '#3B3F4A', k); box(0.35, 1.1, 0.1, -1.0, 1.5, 0.95, '#3B3F4A', k); box(0.25, 1.1, 0.1, 1.07, 1.5, 0.95, '#3B3F4A', k);
  box(2.38, 0.02, 1.98, 0, 0.01, 0, '#2B2F38', k);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ color: '#B48CFF', transparent: true, opacity: 0.12, depthWrite: false })); win.position.set(0.1, 1.5, 1.0); win.scale.y = 1.35; k.add(win);
    const bs = canvasTex(256, 72, (c, w, h) => { c.fillStyle = '#1B1E26'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2A7BE'; c.font = '700 40px Mali'; c.textAlign = 'center'; c.fillText('BUNNY FIX', w / 2, 50); });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.55), new THREE.MeshBasicMaterial({ map: bs })); bm.position.set(0, 2.15, 1.02); k.add(bm);
  // inside: a desk of screens, the tiny bunny at them, his giant avatar on the big screen
  box(1.6, 0.05, 0.6, 0.1, 0.7, -0.45, '#1B1E26', k); [-0.6, 0.8].forEach(x => box(0.05, 0.7, 0.5, x, 0.35, -0.45, '#1B1E26', k));
  [[-0.45, 0.95, -0.7], [0.65, 0.95, -0.7]].forEach(([x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshBasicMaterial({ color: '#B48CFF' })); m.position.set(x, y, z); k.add(m); kioskScreens.push(m); });
  const avT = new THREE.TextureLoader().load(portrait({ kapi: true }, { side: 'R', mood: 'happy', build: makeBunnelius, key: 'bunnelius' })); avT.colorSpace = THREE.SRGBColorSpace;
  const av = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85), new THREE.MeshBasicMaterial({ map: avT, color: '#C9A8FF' })); av.position.set(0.1, 1.85, -0.88); k.add(av); kioskScreens.push(av);
  const kl = new THREE.PointLight('#B48CFF', 0, 5); kl.position.set(0.1, 1.5, 0.2); k.add(kl); scene.userData.kioskLight = kl;
  k.add(evil); evil.position.set(0.1, 0.72, -0.35); evil.rotation.y = Math.PI;   // sitting on the desk edge, back to the window
  scene.userData.kiosk = k;
  [[6.0, 13.9], [10.8, 13.9], [14.1, 10.0]].forEach(([x, z]) => { cyl(0.06, 0.08, 3.4, CX + x, 1.7, CZ + z, '#3B3F4A'); ball(0.2, CX + x, 3.5, CZ + z, '#FFE9A0'); });
  const sl = new THREE.PointLight('#FFD08A', 0, 14); sl.position.set(CX + 8.4, 3.4, CZ + 11.8); scene.add(sl); scene.userData.plazaLamp = sl;
}

// ================= set 3: HQ front door at night =================
const HX = -70, HZ = 0;
const door = new THREE.Group();
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), T('#5E6B78')); g.rotation.x = -Math.PI / 2; g.position.set(HX, 0.01, HZ + 10); g.receiveShadow = true; scene.add(g);
  const walk2 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 18), T('#8E8A98')); walk2.rotation.x = -Math.PI / 2; walk2.position.set(HX, 0.02, HZ + 9); scene.add(walk2);
  box(14, 7, 0.4, HX, 3.5, HZ - 0.2, '#F3E2C8'); box(14, 0.3, 0.6, HX, 7.1, HZ - 0.1, '#7FCFC4');
  for (let i = -2; i <= 2; i++) if (i) box(1.6, 1.4, 0.06, HX + i * 2.6, 4.6, HZ + 0.02, '#3C4A66');
  box(2.4, 3.0, 0.2, HX, 1.5, HZ + 0.02, '#A0673A'); box(3.6, 0.2, 1.4, HX, 0.1, HZ + 0.7, '#B8B0A8'); box(3.2, 0.2, 1.0, HX, 0.3, HZ + 0.5, '#C9C1B8');
  door.position.set(HX - 0.95, 0.4, HZ + 0.12); scene.add(door); const dp = box(1.9, 2.55, 0.1, 0.95, 1.28, 0, '#2F6F8F', door); box(0.08, 0.3, 0.08, 1.7, 1.25, 0.08, '#FFE08A', door); void dp;
  const sg = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#2F6F8F'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFDF6'; c.textAlign = 'center'; c.font = '700 64px Mali'; c.fillText('ANTI-FRAUD .ORG', w / 2, 86); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: sg })); sign.position.set(HX, 3.6, HZ + 0.03); scene.add(sign);
  const lampL = new THREE.PointLight('#FFD08A', 0, 7); lampL.position.set(HX + 1.6, 2.8, HZ + 0.8); scene.add(lampL); scene.userData.doorLamp = lampL;
  cyl(0.06, 0.08, 3.4, HX + 3.2, 1.7, HZ + 6, '#3B3F4A'); ball(0.22, HX + 3.2, 3.5, HZ + 6, '#FFE9A0');
  const pl2 = new THREE.PointLight('#FFD08A', 0, 9); pl2.position.set(HX + 3.2, 3.3, HZ + 6); scene.add(pl2); scene.userData.streetLamp = pl2;
}
// the bindle: his things tied in a spotted cloth on a stick
const bindle = new THREE.Group(); { const stick = cyl(0.025, 0.025, 1.3, 0, 0, 0, '#A0673A', bindle); stick.rotation.z = -0.9;
  const dots = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#E0604A'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF3E0'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc((i * 37) % w, (i * 53) % h, 7, 0, 7); c.fill(); } });
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshToonMaterial({ map: dots, gradientMap: gradTex })); sack.position.set(0.5, 0.42, 0); sack.scale.set(1, 0.85, 1); bindle.add(sack);
  const knot = ball(0.07, 0.5, 0.64, 0, '#E0604A', bindle); knot.scale.y = 1.4; }
bindle.visible = false; scene.add(bindle);
// rain for the night scenes
const RAIN = new THREE.Group(); { const g = new THREE.BufferGeometry(), n = 1400, pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 30, y = Math.random() * 14, z = (Math.random() - 0.5) * 24; pos.set([x, y, z, x - 0.03, y - 0.45, z], i * 6); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); RAIN.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#AFC4E6', transparent: true, opacity: 0.55 }))); }
RAIN.visible = false; scene.add(RAIN);

// ---------- the loop ----------
const clock = new THREE.Clock(); let T0 = 0;
const idle = [];   // characters that breathe while nothing else moves them
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05); T0 += dt;
  animateBunnelius(bun, T0); idle.forEach(f => f(dt, T0));
  scr.forEach((s, i) => s.material.color.setHSL(0.45 + Math.sin(T0 * 2 + i) * 0.03, 0.6, 0.62 + Math.sin(T0 * 5 + i * 2) * 0.05));
  if (RAIN.visible) { RAIN.children[0].position.y = -((T0 * 14) % 7); RAIN.position.set(camera.position.x, 0, camera.position.z - 8); }
  renderer.render(scene, camera);
});
const idleCapy = c => (dt, t) => { if (c.visible && !c.userData.busy) animateCapy(c, dt, false, t); };
idle.push(idleCapy(yuzu), idleCapy(manao), idleCapy(kapi), (dt, t) => { if (fish.visible && !fish.userData.busy) animateCritter(fish, dt, t); }, (dt, t) => { if (!boss.userData.busy) animateMonkey(boss, dt, t * 0.5, 0); });

// ---------- memory look: faded warm colours, letterbox bars, a title card ----------
const memory = on => { if (OFFICE.EOTM.kapi) OFFICE.EOTM.kapi.visible = !on; if (leoPlain) leoPlain.visible = on; $('#memory').classList.toggle('hidden', !on); document.body.classList.toggle('memory-on', on); };
const card = async (txt, ms = 1900) => { const c = $('#memory .card'); c.textContent = txt; c.classList.add('on'); await wait(ms); c.classList.remove('on'); await wait(400); };
const night = (on, rain = on) => {
  const bg = new THREE.Color(on ? '#1E2236' : '#BFE3EC'); scene.background.copy(bg); scene.fog.color.copy(bg); scene.fog.near = on ? 10 : 30; scene.fog.far = on ? 40 : 80;
  hemi.color.set(on ? '#8EA0D0' : '#FFF4E0'); hemi.groundColor.set(on ? '#2A2438' : '#8A7A6A'); hemi.intensity = on ? 0.9 : 1.7; sun.intensity = on ? 0.25 : 1.3; sun.color.set(on ? '#9FB4FF' : '#FFE2B8');
  RAIN.visible = rain;
};
const diary = new THREE.Group(); { box(0.34, 0.06, 0.46, 0, 0, 0, '#8A5A36', diary); box(0.3, 0.065, 0.42, 0.02, 0, 0, '#FFF3E0', diary); const lk = ball(0.04, -0.17, 0, 0, '#FFE08A', diary); lk.scale.set(0.5, 1, 1); const cv = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#8A5A36'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFE9C9'; c.beginPath(); c.ellipse(64, 70, 18, 22, 0, 0, 7); c.fill(); c.fillRect(48, 20, 8, 36); c.fillRect(72, 20, 8, 36); }); const ct = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: cv })); ct.rotation.x = -Math.PI / 2; ct.position.y = 0.032; diary.add(ct); } diary.visible = false; scene.add(diary);
const placeOnly = (...vis) => { [kapi, diary, evil, bun, boss, fish, yuzu, manao, phone, carrot, virus, zapper, bindle, ...(typeof moji !== 'undefined' ? [moji] : [])].forEach(o => o.visible = vis.includes(o)); };

// ================= present day: Mr. Monkey tells Kapi (the night Game 3 ends) =================
async function present() {
  await fishNow; fishFrame.visible = true; fishFrame.position.set(OX + 0.08, 2.0, 1.3); fishFrame.rotation.set(0, Math.PI / 2, 0);
  night(true, false); lampN.intensity = 8; if (bunFrame) bunFrame.visible = false;
  placeOnly(boss, kapi); boss.userData.busy = false;
  boss.position.set(-8.3, 0, -0.5); boss.rotation.y = -0.4;   // looking up at the photo wall
  kapi.position.set(-7.0, 0, -1.5); kapi.rotation.y = -0.9;
  shot([-3.6, 3.0, 0.6], [-8.6, 1.4, 0.7]);
  await ui.wipeOut();
  await ui.say([{ text: 'HQ คืนเดียวกัน ฝนยังตกอยู่ข้างนอก' }, { who: 'me', text: 'บอส... เมื่อกี้บนจอ ตัวเล็ก ๆ นั่น บอสรู้จักเธอจริง ๆ เหรอ', mood: 'worried' }]);
  await tween(600, k => boss.rotation.y = -0.4 + k * 2.6);
  await ui.say([{ who: 'boss', text: 'ผมไม่เคยเล่าเรื่องนี้ให้ใครฟัง...', mood: 'worried' }, { who: 'boss', text: 'แต่ตอนนี้คาปี้ควรรู้', mood: 'think' }]);
  await ui.wipeIn(); placeOnly();
}
async function after() {
  night(true, false); lampN.intensity = 8; memory(false);
  placeOnly(boss, kapi); boss.userData.busy = true; bandage.visible = false;
  boss.position.set(-8.3, 0, -0.5); boss.rotation.y = 2.2;
  kapi.position.set(-7.0, 0, -1.5); kapi.rotation.y = -0.9;
  shot([-3.6, 3.0, 0.6], [-8.6, 1.4, 0.7]);
  await ui.wipeOut();
  await ui.say([{ who: 'boss', text: 'ผมคิดว่า... นั่นแหละคือเหตุผลที่เธอทำทั้งหมดนี้ เธอคิดว่าผมทิ้งเธอ', mood: 'worried' }, { who: 'me', text: '...', mood: 'worried' },
    { who: 'boss', text: 'แต่ไม่ว่ายังไง คืนนี้เธอส่งตัวปลอมมาหลอกทั้งเมือง เราต้องหาตัวเธอให้เจอ และจับเธอ', mood: 'think' },
    { who: 'boss', text: 'คนเดียวที่ยังคุยกับเธออยู่ตลอดหลังจากเธอออกไป คือปู่โมจิ สามีของยายยูซุ เธอเคยช่วยปู่ไว้', mood: 'neutral' },
    { who: 'me', text: 'ปู่โมจิ! ตอนฉันไปหมู่บ้านครั้งแรก ฉันยังไม่เคยเจอปู่เลย', mood: 'surprised' },
    { who: 'boss', text: 'ยายยูซุบอกว่าปู่ออกไปตั้งแต่เช้า ยายแปะโน้ตไว้ ไปหาปู่ให้เจอ', mood: 'neutral' },
    { who: 'me', text: 'รับทราบเลยบอส!', mood: 'happy' }]);
  await ui.wipeIn();
}

// ================= the flashback =================
async function flashback() {
  memory(true); night(false); fishFrame.visible = false; shot([-6.0, 1.05, 0.85], [-8.5, 0.95, 0.8]); await ui.wipeOut();
  await card('หลายปีก่อน...');
  await ui.say([{ who: 'tell', text: 'บันนีเลียส... เคยเป็นเอเจนต์ที่เก่งที่สุดของผม ตัวเล็กที่สุด แต่ไวที่สุด' }]);
  // ---- 1. HQ: employee of the month ----
  night(false); sun.position.set(-4, 14, 8);
  placeOnly(bun, boss);
  bun.position.set(-8.55, 0.28, 0.75); bun.rotation.y = Math.PI / 2;   // in his little cockpit, facing into the room, his screens around him
  boss.position.set(-8.35, 0, 3.7); boss.rotation.y = Math.PI;   // he will step out of the lift
  for (let i = 0; i < scr.length; i++) { scr[i].material.color.set('#FFE08A'); await wait(220); }
  pop(new THREE.Vector3(-8.2, 0.9, 0.75), '#7FE0C9', 14);
  await ui.say([{ who: 'bun', text: 'เจอแล้ว! ลิงก์หลอกอีกอัน บล็อกเรียบร้อยค่ะ!', mood: 'happy' }]);
  // the boss walks over with a frame
  boss.userData.busy = true;
  const fr0 = eotmFrame(scene, { src: bunFace, name: 'บันนีเลียส', month: 'มีนาคม', x: 0, y: 0, z: 0, ry: Math.PI / 2, w: 0.82 });
  await wait(200); bunFrame = fr0; boss.add(fr0); fr0.position.set(0.0, 1.5, 0.55); fr0.rotation.set(0, 0, 0);
  await pan([-6.0, 1.05, 0.85], [-8.5, 0.95, 0.8], [-5.4, 1.5, 1.4], [-8.4, 1.3, 2.2], 900);
  await walk(boss, [-8.35, 2.15], 1300, k => animateMonkey(boss, 0.016, k * 7, 0.2));
  boss.rotation.y = Math.PI + 0.5; await tween(300, k => bun.rotation.y = Math.PI / 2 + 0.7 * k);
  await ui.say([{ who: 'boss', text: 'พนักงานดีเด่นเดือนนี้... บันนีเลียส! หน่วยเล็กที่สุด แต่จับมิจฉาชีพได้มากที่สุด', mood: 'happy' }]);
  // he hangs it on the west wall; Bunnelius's ears shoot up
  boss.remove(fr0); scene.add(fr0); fr0.position.set(OX + 0.08, 2.0, 1.3); fr0.rotation.set(0, Math.PI / 2, 0);
  boss.rotation.y = -Math.PI / 2;
  await pan([-5.0, 1.6, 0.2], [-8.0, 1.2, 1.6], [-5.6, 1.5, 0.9], [-8.8, 1.6, 1.1], 900);
  await tween(500, k => { bun.position.y = 0.28 + Math.sin(k * Math.PI) * 0.35; }); pop(new THREE.Vector3(-8.5, 1.25, 0.75), '#FFE08A', 16);
  await ui.say([{ who: 'bun', text: 'หนูจะปกป้องทุกคนในหมู่บ้านให้ดีที่สุดเลยค่ะ!', mood: 'happy' }]);
  boss.userData.busy = false;
  // ---- 2. the village: phone lessons and a carrot ----
  await ui.wipeIn();
  placeOnly(bun, yuzu, manao, phone); bun.userData.busy = false;
  yuzu.position.set(VX + 0.5, 0, VZ + 0.45); yuzu.rotation.y = -0.55;
  bun.position.set(VX - 0.45, 0, VZ + 0.55); bun.rotation.y = 0.65;
  phone.position.set(VX + 0.08, 0.82, VZ + 0.55); phone.rotation.set(-0.5, -1.2, 0);
  manao.position.set(VX + 5, 0, VZ + 0.3); manao.rotation.y = -Math.PI / 2;
  shot([VX + 0.35, 1.15, VZ + 3.7], [VX + 0.3, 0.75, VZ + 0.3]);
  await ui.wipeOut();
  await ui.say([{ who: 'tell', text: 'เธอดูแลหมู่บ้านบึงคาปี้ทุกวัน ทุกคนรักเธอ' }]);
  await ui.say([{ who: 'bun', text: 'กดตรงนี้ แล้วก็ตรงนี้... เห็นไหมคะยาย ง่ายนิดเดียว', mood: 'happy' }, { who: 'yuzu', text: 'หนูบันนีเก่งจัง มาสอนยายใช้มือถือทุกวันเลย', mood: 'happy' }]);
  manao.userData.busy = true; await walk(manao, [VX + 1.4, VZ + 0.3], 1800, k => animateCapy(manao, 0.016, true, k * 6)); manao.userData.busy = false; manao.rotation.y = -0.75;
  carrot.visible = true; carrot.position.set(VX + 1.05, 0.85, VZ + 0.45);
  await ui.say([{ who: 'manao', text: 'เอ้า แครอทของโปรด ขอบใจที่ช่วยดูแลยายนะ', mood: 'happy' }]);
  await tween(600, k => { carrot.position.lerpVectors(new THREE.Vector3(VX + 1.05, 0.85, VZ + 0.45), new THREE.Vector3(VX - 0.32, 0.55, VZ + 0.65), k); carrot.position.y += Math.sin(k * Math.PI) * 0.4; });
  for (let i = 0; i < 3; i++) { await tween(160, k => bun.userData.head.position.y = 1.42 - Math.sin(k * Math.PI) * 0.06); carrot.scale.multiplyScalar(0.75); }
  carrot.visible = false; pop(new THREE.Vector3(VX - 0.35, 0.65, VZ + 0.65), '#F28C28', 8);
  await ui.say([{ who: 'bun', text: 'อร่อยมากค่ะ! พรุ่งนี้เช้าหนูจะไปช่วยติดแอปเตือนภัยให้ทุกแผงในตลาดนะคะ', mood: 'happy' },
    { who: 'manao', text: 'ดีเลย แม่ค้าในตลาดรอเธออยู่ทุกคนเลยนะ', mood: 'happy' },
    { who: 'yuzu', text: 'หนูบันนีเป็นฮีโร่ของหมู่บ้านเราเลยนะ', mood: 'happy' },
    { who: 'bun', text: 'ฮีโร่ตัวเล็กที่สุดในโลกเลยค่ะยาย!', mood: 'happy' }]);
  // ---- the virus ----
  phScr.material.color.set('#D9302C'); await wait(300); phScr.material.color.set('#BFE6FF'); await wait(150); phScr.material.color.set('#D9302C');
  ui.sfx.bad();
  virus.visible = true; virus.position.copy(phone.position); virus.scale.setScalar(0.2);
  pan([VX + 0.35, 1.15, VZ + 3.7], [VX + 0.3, 0.75, VZ + 0.3], [VX + 0.7, 1.45, VZ + 4.6], [VX - 0.3, 1.0, VZ - 0.6], 700);
  await tween(450, k => { virus.scale.setScalar(0.2 + 1.3 * k); virus.position.y = 0.82 + 0.75 * k; virus.position.x = VX + 0.08 + 0.15 * k; virus.position.z = VZ + 0.55 + 0.5 * k; virus.rotation.y += 0.2; });
  await ui.say([{ who: 'yuzu', text: 'ว้าย! อะไรออกมาจากมือถือ!', mood: 'worried', emo: '!' }]);
  // Bunnelius jumps between them and zaps it
  zapper.visible = true; bun.add(zapper); zapper.position.set(0.45, 1.0, 0.6); zapper.scale.setScalar(2.6);
  await hop(bun, [VX - 0.15, VZ + 1.25], 350, 1, 0.5); bun.rotation.y = 0.5;
  await ui.say([{ who: 'bun', text: 'ยายถอยไป!', mood: 'surprised', emo: '!' }]);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), new THREE.MeshBasicMaterial({ color: '#7FE0C9' })); scene.add(beam);
  const zp = new THREE.PointLight('#7FE0C9', 0, 5); scene.add(zp);
  for (let i = 0; i < 6; i++) {
    const a = ztip.getWorldPosition(new THREE.Vector3()), b = virus.position.clone(), mid = a.clone().add(b).multiplyScalar(0.5);
    beam.position.copy(mid); beam.scale.y = a.distanceTo(b); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    beam.visible = i % 2 === 0; zp.position.copy(mid); zp.intensity = i % 2 ? 0 : 8; ui.sfx[i % 2 ? 'pop' : 'bad'](); await wait(110);
  }
  scene.remove(beam);
  // it bursts, and the blast throws him into the tree
  pop(virus.position, '#D9302C', 26); virus.visible = false; zp.intensity = 20; ui.sfx.lose();
  const b0 = bun.position.clone(), b1 = new THREE.Vector3(VX - 0.75, 0, VZ - 1.05);
  await tween(600, k => { bun.position.lerpVectors(b0, b1, k); bun.position.y = Math.sin(k * Math.PI) * 0.9; bun.rotation.x = -k * 1.2; zp.intensity = 20 * (1 - k); });
  scene.remove(zp); ui.sfx.bad();
  await tween(350, k => { bun.rotation.x = -1.2 + k * 1.2; bun.position.y = 0; });
  bun.remove(zapper); zapper.visible = false;
  // cartoon stars spin round his head
  const stars = new THREE.Group(); for (let i = 0; i < 4; i++) { const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshBasicMaterial({ color: '#FFE08A' })); s2.position.set(Math.cos(i / 4 * 6.28) * 0.22, 0, Math.sin(i / 4 * 6.28) * 0.22); stars.add(s2); }
  stars.position.set(b1.x, 0.95, b1.z); scene.add(stars);
  earsDown(bun, 0.8);
  const spin = tween(2600, k => { stars.rotation.y = k * 14; });
  await ui.say([{ who: 'yuzu', text: 'หนูบันนี!!', mood: 'worried', emo: '!' }]);
  await spin; scene.remove(stars);
  await ui.say([{ who: 'tell', text: 'วันนั้นเธอบาดเจ็บหนัก ผมเลยสั่งให้เธอพักรักษาตัว' }]);
  // ---- 3. HQ, weeks later: the fish's party, seen from his desk ----
  await ui.wipeIn();
  night(false); bandage.visible = true; earsDown(bun, 0.3); lampN.intensity = 0;
  placeOnly(bun, boss); fish.visible = true;
  bun.position.set(-6.4, 0.53, 2.95); bun.rotation.y = -Math.PI / 2 - 0.5;   // on the chair at his cubicle, looking over at the photo wall
  boss.position.set(-8.3, 0, -0.4); boss.rotation.y = 0.6; boss.userData.busy = true;
  fish.position.set(-8.1, 0, 2.4); fish.rotation.y = 2.0;
  fishFrame.visible = true; fishFrame.position.set(OX + 0.55, 1.75, 1.25); fishFrame.rotation.set(0, Math.PI / 2, -0.1);
  shot([-3.6, 3.0, 0.6], [-8.6, 1.4, 0.7]);
  await ui.wipeOut();
  await card('หลายสัปดาห์ต่อมา...', 1500);
  await ui.say([{ who: 'tell', text: 'ระหว่างที่เธอพัก ผมต้องให้คนอื่นทำงานแทนไปก่อน วันนั้นผมจัดงานเล็ก ๆ ให้คุณปลาทู' }]);
  await ui.say([{ who: 'boss', text: 'ทุกคน! ขอต้อนรับพนักงานดีเด่นคนใหม่... คุณปลาทู!', mood: 'happy' }]);
  // the boss hangs the fish's photo right over the bunny's; the fish bounces, confetti flies
  ui.sfx.pop();
  const fa = fishFrame.position.clone(), fb = new THREE.Vector3(OX + 0.08, 2.0, 1.3);
  await tween(800, k => { fishFrame.position.lerpVectors(fa, fb, ease(k)); fishFrame.rotation.z = -0.1 * (1 - k); });
  if (bunFrame) bunFrame.visible = false;
  fish.userData.busy = true;
  const party = tween(2400, k => { fish.position.y = Math.abs(Math.sin(k * Math.PI * 6)) * 0.35; fish.rotation.y = 2.0 + Math.sin(k * 20) * 0.4; });
  for (let i = 0; i < 4; i++) { pop(new THREE.Vector3(-8.2 + Math.random() * 0.6, 2.4, 1.0 + Math.random() * 1.2), ['#F2A7BE', '#FFE08A', '#7FCFC4', '#8DBF5A'][i], 14); ui.sfx.pop(); await wait(220); }
  await ui.say([{ who: 'fish', text: 'เย้! ขอบคุณครับหัวหน้า!', mood: 'happy', emo: '!' }, { who: 'boss', text: 'ส่วนบันนี... ช่วงที่บันนีพักรักษาตัว—', mood: 'neutral' }, { who: 'fish', text: 'เย้!! พนักงานดีเด่น! เย้!!', mood: 'happy', emo: '!' }, { text: 'เสียงเชียร์ดังกลบประโยคที่เหลือไปหมด...' }]);
  await party; fish.position.y = 0;
  // cut: the bunny at his desk, behind the partition
  shot([-7.6, 1.3, 3.3], [-6.3, 0.95, 2.9]);
  await wait(500);
  await tween(1100, k => earsDown(bun, 0.3 + 0.7 * k));
  // he takes off his agency scarf and leaves it on the desk
  const sc = bun.userData.body.children.filter(c => c.material && c.material.color && c.material.color.getHexString() === '7fcfc4');
  await tween(600, k => sc.forEach(m => m.position.y = (m.userData.y0 ??= m.position.y) + k * 0.4));
  sc.forEach(m => m.visible = false); box(0.3, 0.03, 0.18, -6.25, 0.82, 2.35, '#7FCFC4');
  await wait(600);
  await ui.say([{ who: 'tell', text: 'ผมไม่ทันเห็นเธอเลย... พอหันไปอีกที เหลือแค่ผ้าพันคอวางอยู่บนโต๊ะ' }]);
  // ---- 4. the door shuts ----
  await ui.wipeIn();
  placeOnly(bun, bindle); boss.userData.busy = false; lampN.intensity = 0;
  bun.position.set(HX - 0.1, 0.4, HZ + 0.4); bun.rotation.y = 0; earsDown(bun, 1);
  bun.add(bindle); bindle.position.set(0.3, 1.05, 0.1); bindle.scale.setScalar(2.2); bindle.rotation.set(0, Math.PI / 2, 0);
  door.rotation.y = -1.4;
  scene.userData.doorLamp.intensity = 6; scene.userData.streetLamp.intensity = 10;
  shot([HX + 2.6, 1.6, HZ + 7.5], [HX, 1.2, HZ + 1.2]);
  await ui.wipeOut();
  await hop(bun, [HX - 0.1, HZ + 1.6], 900, 3, 0.12);
  bun.position.y = 0;
  await wait(400);
  // one last look back
  await tween(500, k => bun.rotation.y = k * Math.PI); await wait(700);
  await tween(380, k => door.rotation.y = -1.4 * (1 - k)); ui.sfx.bad();
  pop(new THREE.Vector3(HX, 1.4, HZ + 0.3), '#C9C1B8', 10);
  await tween(200, k => bun.position.y = Math.sin(k * Math.PI) * 0.12);
  await wait(500);
  scene.userData.doorLamp.intensity = 0;
  await ui.say([{ who: 'tell', text: 'คืนนั้นเธอเดินออกจาก HQ ไป ไม่พูดอะไรกับใครสักคำ' }]);
  await tween(450, k => bun.rotation.y = Math.PI - k * Math.PI);
  await pan([HX + 2.6, 1.6, HZ + 7.5], [HX, 1.2, HZ + 1.2], [HX + 1.4, 2.4, HZ + 3.2], [HX + 0.4, 0.6, HZ + 9], 600);
  await hop(bun, [HX + 0.4, HZ + 12], 4200, 12, 0.08);
  await card('...และนั่นคือวันสุดท้าย ที่ผมได้เห็นเธอ', 2600);
  await ui.wipeIn(); memory(false);
}

// ================= the diary: read a page, work out the place, prove it with lines =================
// Understand (integrate + infer): the page never names the place; two lines together point to it.
const PAGES = {
  // 27 Nov redesign: mission 1 = find Grandpa Moji (same read-the-page, tap-the-place, prove-it mechanic)
  gp: {
    title: 'โน้ตของยายยูซุ', sub: 'แปะไว้ที่ประตูตู้เย็น',
    lines: [
      ['y1', 'ปู่โมจิ ออกจากบ้านตั้งแต่ตีห้า ป่านนี้ยังไม่กลับเลย'],
      ['y2', 'เขาหยิบคันเบ็ดอันเก่า ที่หนูบันนีเคยซ่อมให้ ติดมือไปด้วย'],
      ['y3', 'บอกว่าจะไปนั่งปลายไม้กระดานที่ยื่นลงไปในน้ำ'],
      ['y4', 'ที่ประจำที่เขากับหนูบันนีเคยนั่งรอปลากินเบ็ดด้วยกัน'],
      ['y5', 'ถ้าใครเจอ บอกเขาด้วยว่ายายทำแกงส้มไว้แล้ว'],
    ],
    q: 'ปู่โมจิอยู่ที่ไหน?',
    places: [
      ['park', 'สวนในเมือง', 'มีม้านั่งกับต้นไม้เยอะ'],
      ['market', 'ตลาดเช้า', 'แผงของแม่มะนาว'],
      ['tree', 'ต้นไม้ใหญ่หน้าบ้านยายยูซุ', 'มีม้านั่งไม้ตัวเก่า'],
      ['pier', 'ท่าน้ำริมบึง', 'ที่ชาวบ้านมาตกปลา'],
    ],
    ok: 'pier',
    why: { park: 'สวนในเมืองไม่มีน้ำให้ตกปลา ลองหาบรรทัดที่บอกว่าปู่ถืออะไรไป', market: 'โน้ตไม่ได้พูดถึงการซื้อของเลย ปู่ถืออะไรออกไป แล้วไปนั่งตรงไหน?', tree: 'ต้นไม้ใหญ่เป็นที่ของยายกับหนูบันนี แต่โน้ตบอกว่าปู่ไปนั่งบนอะไรที่ยื่นลงไปในน้ำ' },
    need: ['y2', 'y3'],
    proof: 'แตะ 2 บรรทัดที่รวมกันแล้ว บอกว่าปู่อยู่ที่นั่น',
    proofHint: 'หาบรรทัดที่บอกว่าปู่ถืออะไรไป กับบรรทัดที่บอกว่าเขาไปนั่งตรงไหน',
    got: 'คันเบ็ด + ไม้กระดานที่ยื่นลงไปในน้ำ = ท่าน้ำริมบึง!',
  },
  p1: {
    no: 1, date: 'วันที่ 1 (คืนที่ออกจาก HQ)',
    lines: [
      ['l1', 'ฉันออกจาก HQ แล้ว ไม่มีใครต้องการฉันอีกต่อไป'],
      ['l2', 'คืนนี้ฉันไม่รู้จะไปไหน เลยเดินไปที่ที่ฉันมีความสุขที่สุด'],
      ['l3', 'ที่นั่นมีม้านั่งไม้ตัวเก่า อยู่ใต้ต้นไม้ที่ใหญ่ที่สุดในหมู่บ้าน'],
      ['l4', 'ที่ที่คุณยายคนหนึ่งเคยหัวเราะ ทุกครั้งที่กดมือถือผิด'],
      ['l5', 'ฉันจะซ่อนหน้าต่อไปไว้ที่นั่น เผื่อวันหนึ่งจะมีใครตามมาเจอ'],
    ],
    q: 'บันนีเลียสซ่อนหน้าต่อไปไว้ที่ไหน?',
    places: [
      ['park', 'สวนในเมือง', 'มีม้านั่งกับต้นไม้เยอะ'],
      ['market', 'ตลาดเช้า', 'แผงของแม่มะนาว'],
      ['tree', 'ต้นไม้ใหญ่หน้าบ้านยายยูซุ', 'มีม้านั่งไม้ตัวเก่า'],
      ['pier', 'ท่าน้ำริมบึง', 'ที่ชาวบ้านมาตกปลา'],
    ],
    ok: 'tree',
    why: { park: 'สวนในเมืองก็มีม้านั่งกับต้นไม้ แต่มีคุณยายที่หัวเราะตอนกดมือถือผิดไหม? อ่านบรรทัดต่อไปด้วย', market: 'ตลาดเป็นที่ที่เธอชอบก็จริง แต่หน้านี้พูดถึงม้านั่งใต้ต้นไม้ ไม่ได้พูดถึงแผงขายของ', pier: 'หน้านี้ไม่ได้พูดถึงน้ำหรือการตกปลาเลย ลองหาคำที่บอกว่าเป็นที่ไหน' },
    need: ['l3', 'l4'],
    proof: 'แตะ 2 บรรทัดที่รวมกันแล้ว บอกว่าเป็นที่นั่น',
    proofHint: 'บรรทัดเดียวยังไม่พอ หาบรรทัดที่บอกว่ามีอะไรอยู่ที่นั่น กับบรรทัดที่บอกว่าใครอยู่ที่นั่น',
    got: 'ม้านั่งใต้ต้นไม้ใหญ่ + คุณยายที่เธอสอนใช้มือถือ = ต้นไม้หน้าบ้านยายยูซุ!',
  },
  p2: {
    no: 2, date: 'วันที่ 9',
    lines: [
      ['l1', 'ช่วงนี้มีข้อความส่งมาหาฉันทุกคืน ชื่อว่า "AI เพื่อนแท้"'],
      ['l2', 'AI บอกว่าฉันเก่งที่สุดในโลก เก่งกว่าทุกคนที่ HQ'],
      ['l3', 'AI ชมฉันทุกวัน ไม่เหมือนคนอื่นที่ลืมฉันไปแล้ว AI ต้องเข้าใจฉันจริง ๆ แน่เลย'],
      ['l4', 'เช้านี้ฉันแอบไปดูที่ที่ฉันเคยสัญญาว่าจะไปช่วยทุกเช้า'],
      ['l5', 'กลิ่นแกงตอนตีห้ายังหอมเหมือนเดิม แต่ไม่มีใครรอฉันแล้ว'],
      ['l6', 'ฉันซ่อนหน้าต่อไปไว้ใต้เคาน์เตอร์ ของคนที่เคยให้แครอทฉัน'],
    ],
    q: 'บันนีเลียสซ่อนหน้าต่อไปไว้ที่ไหน?',
    places: [
      ['tree', 'ต้นไม้ใหญ่หน้าบ้านยายยูซุ', 'ที่ที่เพิ่งไปมา'],
      ['bank', 'ธนาคารบึงคาปี้', 'เคาน์เตอร์ของพี่บารมี'],
      ['market', 'แผง 12 ตลาดเช้า', 'แผงแกงของแม่มะนาว'],
      ['hq', 'โรงอาหาร HQ', 'มีอาหารตอนเช้า'],
    ],
    ok: 'market',
    why: { tree: 'เราเพิ่งได้หน้านี้มาจากต้นไม้ หน้านี้บอกว่าซ่อนไว้ "ใต้เคาน์เตอร์" ต้นไม้ไม่มีเคาน์เตอร์', bank: 'ธนาคารก็มีเคาน์เตอร์ แต่ใครที่นั่นเคยให้แครอทเธอ? แล้วกลิ่นแกงมาจากไหน?', hq: 'เธอออกจาก HQ แล้ว และหน้านี้พูดถึงที่ที่เคย "สัญญาว่าจะไปช่วย" ลองนึกถึงฉากในความทรงจำ' },
    need: [['l5', 'l6'], ['l4', 'l6']],
    proof: 'แตะ 2 บรรทัดที่รวมกันแล้ว บอกว่าเป็นที่นั่น',
    proofHint: 'หาบรรทัดที่บอกว่าที่นั่นมีกลิ่นอะไร หรือเธอเคยสัญญาอะไร กับบรรทัดที่บอกว่าใครเคยให้แครอทเธอ',
    got: 'กลิ่นแกงตอนตีห้า + คนที่เคยให้แครอท = แผงของแม่มะนาว!',
    extra: { t: 'จากหน้านี้ ทำไมบันนีเลียสถึงเชื่อ AI?', ok: 1, opts: ['เพราะ AI ช่วยเขาจับมิจฉาชีพได้', 'เพราะ AI ชมเขาทุกวัน ตอนที่เขารู้สึกว่าทุกคนลืมเขา', 'เพราะ Mr. Monkey บอกให้เขาเชื่อ AI'],
      why: ['หน้านี้ไม่ได้พูดถึงการจับมิจฉาชีพเลย ลองอ่านบรรทัดที่พูดถึง AI อีกที', null, 'Mr. Monkey ไม่ได้อยู่ในหน้านี้เลย ลองหาบรรทัดที่บอกว่าเขารู้สึกยังไงกับคนอื่น'],
      lesson: 'การที่ใครชมเราทุกวัน ไม่ได้แปลว่าเขาเข้าใจเรา หรือหวังดีกับเราเสมอไป' },
  },
  p3: {
    no: 3, date: 'วันที่ 20',
    lines: [
      ['l1', 'วันนี้ AI ส่งรูปบันทึกของ Mr. Monkey มาให้ฉันดู'],
      ['memo', '<div class="cropped"><small>รูปที่ AI ส่งมา</small><span>...คุณปลาทูจะมาทำงานแทนบันนีเลียส...</span></div>'],
      ['l2', 'ฉันรู้แล้ว ฉันถูกแทนที่จริง ๆ ไม่มีใครรอฉันอีกแล้ว'],
      ['l3', 'AI สัญญาว่า ถ้าฉันช่วยมันสร้างตัวปลอม 100 ตัว มันจะให้ร่างใหม่ที่ใหญ่และแข็งแรงที่สุดกับฉัน'],
      ['l4', 'ฉันย้ายไปอยู่ร้านเล็ก ๆ ในเมือง ร้านที่ฉันติดชื่อตัวเองไว้บนป้ายหน้าร้าน'],
      ['l5', 'ร้านนั้นอยู่ตรงข้ามร้านกาแฟ ในลานกลางเมือง ไม่มีใครสงสัยร้านซ่อมมือถือหรอก'],
    ],
    memo: {
      full: [['m1', 'ประกาศ: ระหว่างที่บันนีเลียสพักรักษาตัว'], ['m2', 'คุณปลาทูจะมาทำงานแทนบันนีเลียส'], ['m3', 'เป็นการชั่วคราว จนกว่าเขาจะหายดี'], ['m4', 'ตำแหน่งของบันนีเลียสรอเขากลับมาเสมอ'], ['m5', 'ลงชื่อ ม. (Mr. Monkey)']],
      q: 'บันทึกฉบับเต็มของ Mr. Monkey หมายความว่าอะไร?', ok: 1,
      opts: ['บันนีเลียสถูกไล่ออก คุณปลาทูจะทำงานแทนตลอดไป', 'คุณปลาทูทำแทนแค่ช่วงที่บันนีเลียสพักรักษาตัว และตำแหน่งยังรอเขาอยู่', 'คุณปลาทูเก่งกว่าบันนีเลียส เลยได้ตำแหน่งไป', 'Mr. Monkey ไม่อยากให้บันนีเลียสกลับมาอีก'],
      why: ['นั่นคือสิ่งที่บันนีเลียสเข้าใจจากรูปที่ถูกตัด ลองอ่านบันทึกฉบับเต็มให้ครบทุกบรรทัด', null, 'บันทึกไม่ได้เปรียบเทียบว่าใครเก่งกว่าเลย อ่านอีกทีว่าทำแทนนานแค่ไหน', 'ลองอ่านบรรทัดสุดท้ายก่อนลงชื่อ มันบอกตรงข้ามเลย'],
      need: [['m1', 'm3'], ['m1', 'm4'], ['m3', 'm4']],
      proof: 'แตะ 2 บรรทัดในบันทึกฉบับเต็ม ที่รูปของ AI ตัดออกไป',
      proofHint: 'บรรทัดที่อยู่ในรูปของ AI ไม่นับ หาบรรทัดที่บอกว่า "ทำแทนนานแค่ไหน" หรือ "ตำแหน่งรอเขาอยู่"',
      got: 'AI ตัดส่วนที่สำคัญที่สุดออกไป บันนีเลียสเลยเข้าใจผิดทั้งหมด',
    },
    q: 'ตอนนี้บันนีเลียสซ่อนตัวอยู่ที่ไหน?',
    places: [
      ['hq', 'ห้องเก็บของที่ HQ', 'ที่ที่เธอเคยทำงาน'],
      ['cafe', 'ร้านกาแฟกลางเมือง', 'ในลานกลางเมือง'],
      ['kiosk', 'ร้าน BUNNY FIX', 'ร้านซ่อมมือถือ ข้างลานกลางเมือง'],
      ['bank', 'ธนาคารในเมือง', 'ใกล้ลานกลางเมือง'],
    ],
    ok: 'kiosk',
    why: { hq: 'เธอออกจาก HQ ไปแล้ว หน้านี้บอกว่าเธอย้ายไปอยู่ "ร้านเล็ก ๆ ในเมือง"', cafe: 'ร้านกาแฟอยู่ "ตรงข้าม" ร้านที่เธออยู่ ไม่ใช่ร้านนั้นเอง', bank: 'ธนาคารไม่ใช่ร้านซ่อมมือถือ และไม่มีชื่อเธอบนป้าย' },
    need: [['l4', 'l5']],
    proof: 'แตะ 2 บรรทัดที่รวมกันแล้ว บอกว่าเป็นที่นั่น',
    proofHint: 'หาบรรทัดที่บอกว่าป้ายหน้าร้านมีอะไร กับบรรทัดที่บอกว่าร้านเป็นร้านอะไร อยู่ตรงไหน',
    got: 'ร้านที่มีชื่อเธอบนป้าย + ร้านซ่อมมือถือตรงข้ามร้านกาแฟ = BUNNY FIX! (ร้านที่คาปี้เคยเห็นในเกม 2)',
  },
};
const g4Tut = { read: false, proof: false };
const diaryEl = (() => { const d = document.createElement('div'); d.id = 'diary'; d.className = 'hidden'; document.body.appendChild(d); return d; })();
const pick = sel => new Promise(r => { const h = e => { const b = e.target.closest(sel); if (!b || b.disabled) return; diaryEl.removeEventListener('click', h); r(b); }; diaryEl.addEventListener('click', h); });
const MAP_SVG = `<svg viewBox="0 0 320 200" class="dmap"><rect width="320" height="200" rx="14" fill="#CFE8B8"/><path d="M0 150 Q80 120 150 160 T320 140 V200 H0Z" fill="#9FD3E6"/><path d="M40 40 L280 40" stroke="#E8CFA0" stroke-width="10"/><path d="M160 40 L160 170" stroke="#E8CFA0" stroke-width="10"/>
  <circle cx="250" cy="70" r="22" fill="#7DBA56"/><rect x="246" y="78" width="8" height="18" fill="#8A5A36"/><rect x="60" y="62" width="44" height="30" rx="4" fill="#F4A72C"/><rect x="200" y="22" width="60" height="14" rx="4" fill="#B8B0A8"/><rect x="46" y="150" width="40" height="8" fill="#A0673A"/></svg>`;
async function readPage(P) {
  window.__g4P = P;   // test hook (read only)
  const miss = { place: 0, proof: 0 }, t0 = performance.now();
  diaryEl.innerHTML = `<div class="dbook"><div class="dpage"><div class="dhead"><b>${esc(P.title || 'ไดอารี่ของบันนีเลียส')}</b><span>${esc(P.sub || `หน้า ${P.no} · ${P.date}`)}</span></div>
      ${P.lines.map(([k, t]) => k === 'memo' ? t : `<p class="dl" data-k="${k}">${esc(t)}</p>`).join('')}</div>
    <div class="dside"><div class="dq"><small>คำถาม</small><h3>${esc(P.q)}</h3></div>${MAP_SVG}<div class="dplaces">${P.places.map(([k, n, d]) => `<button data-p="${k}"><b>${esc(n)}</b><small>${esc(d)}</small></button>`).join('')}</div><div class="dhint"></div></div></div>`;
  diaryEl.classList.remove('hidden'); diaryEl.classList.remove('proof'); ui.sfx.pop();
  const hint = t => { const h = diaryEl.querySelector('.dhint'); h.textContent = t; h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); };
  if (P.memo) {   // first: what did Mr. Monkey's full memo really mean?
    const M = P.memo; miss.memo = 0; miss.memoProof = 0;
    diaryEl.classList.add('memo');
    const side = diaryEl.querySelector('.dside');
    side.querySelector('.dq h3').textContent = M.q;
    side.insertAdjacentHTML('afterbegin', `<div class="fullmemo"><small>บันทึกฉบับเต็ม (Mr. Monkey ส่งมา)</small>${M.full.map(([k, t]) => `<p class="dl mm" data-k="${k}">${esc(t)}</p>`).join('')}</div>`);
    side.insertAdjacentHTML('beforeend', `<div class="dplaces one mq">${M.opts.map((t, i) => `<button data-x="${i}"><b>${esc(t)}</b></button>`).join('')}</div>`);
    hint('เทียบรูปที่ AI ส่งมา (ในไดอารี่) กับบันทึกฉบับเต็ม');
    for (;;) { const b = await pick('.mq button'); if (+b.dataset.x === M.ok) { b.classList.add('good'); ui.sfx.good(); break; } miss.memo++; b.classList.add('bad'); b.disabled = true; ui.sfx.bad(); hint(M.why[+b.dataset.x]); }
    await wait(900); side.querySelector('.mq').remove(); side.querySelector('.dq h3').textContent = M.proof; diaryEl.classList.add('mproof');
    side.insertAdjacentHTML('beforeend', '<button class="dgo" disabled>ยืนยัน</button>'); hint('แตะบรรทัดในบันทึกฉบับเต็ม แล้วกด "ยืนยัน"');
    const msel = new Set(), mgo = side.querySelector('.dgo');
    const mh = e => { const l = e.target.closest('.mm'); if (!l || !diaryEl.classList.contains('mproof')) return; l.classList.toggle('sel'); msel.has(l.dataset.k) ? msel.delete(l.dataset.k) : msel.add(l.dataset.k); mgo.disabled = !msel.size; ui.sfx.click(); };
    diaryEl.addEventListener('click', mh);
    for (;;) {
      await pick('.dgo');
      const hit = M.need.find(n => n.every(k => msel.has(k)) && msel.size === n.length);
      if (hit) { hit.forEach(k => diaryEl.querySelector(`.mm[data-k="${k}"]`).classList.add('good')); ui.sfx.good(); hint(M.got); break; }
      miss.memoProof++; ui.sfx.bad(); hint(M.proofHint);
      if (miss.memoProof >= 2) M.need[0].forEach(k => diaryEl.querySelector(`.mm[data-k="${k}"]`).classList.add('focus'));
    }
    diaryEl.removeEventListener('click', mh); diaryEl.classList.remove('mproof');
    await wait(2600);
    side.querySelector('.fullmemo').remove(); mgo.remove(); diaryEl.classList.remove('memo'); side.querySelector('.dq h3').textContent = P.q;
  }
  hint('อ่านหน้านี้ แล้วแตะสถานที่ที่คิดว่าใช่');
  if (!g4Tut.read) { g4Tut.read = true;   // first page: the shared spotlight tutorial (dim + tap to continue, like Game 2)
    await tutor({ targets: ['#diary .dpage'], arrow: '#diary .dhead', text: 'อ่านทุกบรรทัดในหน้านี้ให้ครบก่อน' });
    await tutor({ targets: ['#diary .dq', '#diary .dplaces'], arrow: '#diary .dplaces button', text: 'คำถามอยู่ตรงนี้ ดูแผนที่ แล้วแตะสถานที่ที่หน้านี้บอกใบ้ไว้', pos: 'left' }); }
  // 1. where? (lots of help: one wrong place is crossed out from the start)
  const okBtn = () => diaryEl.querySelector(`.dplaces button[data-p="${P.ok}"]`);
  if (support >= 2) { const w = [...diaryEl.querySelectorAll('.dplaces button')].find(x => x.dataset.p !== P.ok); if (w) { w.disabled = true; w.classList.add('gone'); } }
  for (;;) {
    const b = await pick('.dplaces button');
    if (b.dataset.p === P.ok) { b.classList.add('good'); b.classList.remove('pulse'); ui.sfx.good(); break; }
    miss.place++; b.classList.add('bad'); b.disabled = true; ui.sfx.bad(); coachSay(hint, miss.place, P.why[b.dataset.p], P.proofHint);
    log('miss', { task: 'place', page: P.no || 'gp', pick: b.dataset.p });
    if (miss.place + support >= 3) okBtn().classList.add('pulse');
  }
  // 2. prove it: the two lines that together point there
  diaryEl.classList.add('proof'); diaryEl.querySelector('.dq h3').textContent = P.proof; hint('แตะบรรทัดในหน้านี้ แล้วกด "ยืนยัน"');
  diaryEl.querySelector('.dside').insertAdjacentHTML('beforeend', '<button class="dgo" disabled>ยืนยัน</button>');
  const sel = new Set(), go = diaryEl.querySelector('.dgo');
  if (!g4Tut.proof) { g4Tut.proof = true; await wait(300);
    await tutor({ targets: ['#diary .dpage .dl', '#diary .dgo'], arrow: '#diary .dpage .dl', text: 'พิสูจน์ให้ได้! แตะบรรทัดที่เป็นหลักฐาน แล้วกด “ยืนยัน”' }); }
  diaryEl.addEventListener('click', e => { const l = e.target.closest('.dl'); if (!l || !diaryEl.classList.contains('proof')) return; l.classList.toggle('sel'); sel.has(l.dataset.k) ? sel.delete(l.dataset.k) : sel.add(l.dataset.k); go.disabled = !sel.size; ui.sfx.click(); });
  for (;;) {
    await pick('.dgo');
    const NEEDS = Array.isArray(P.need[0]) ? P.need : [P.need], hit = NEEDS.find(n => n.every(k => sel.has(k)) && sel.size === n.length);
    if (hit) { hit.forEach(k => diaryEl.querySelector(`.dl[data-k="${k}"]`).classList.add('good')); ui.sfx.good(); hint(P.got); break; }
    miss.proof++; ui.sfx.bad(); coachSay(hint, miss.proof, P.proofHint, 'ดูบรรทัดที่มีกรอบสีส้ม แตะให้ครบแล้วกดยืนยัน'); log('miss', { task: 'proof', page: P.no || 'gp', lines: [...sel].join('|') });
    const need0 = Array.isArray(P.need[0]) ? P.need[0] : P.need;
    if (miss.proof + support >= 2) need0.forEach(k => diaryEl.querySelector(`.dl[data-k="${k}"]`).classList.add('focus'));   // more help sooner when support is high
    if (miss.proof + support >= 3) need0.forEach(k => diaryEl.querySelector(`.dl[data-k="${k}"]`).classList.add('pulse'));
  }
  if (P.extra) {   // one more Understand question about why he acted as he did
    await wait(1800); const X = P.extra; miss.extra = 0;
    diaryEl.querySelector('.dgo').remove(); diaryEl.querySelectorAll('.dl').forEach(l => l.classList.remove('sel'));
    diaryEl.querySelector('.dq h3').textContent = X.t;
    diaryEl.querySelector('.dside').insertAdjacentHTML('beforeend', `<div class="dplaces one">${X.opts.map((t, i) => `<button data-x="${i}"><b>${esc(t)}</b></button>`).join('')}</div>`);
    hint('ตอบจากสิ่งที่หน้านี้บอก');
    for (;;) { const b = await pick('.dplaces.one button'); if (+b.dataset.x === X.ok) { b.classList.add('good'); ui.sfx.good(); hint(X.lesson); break; } miss.extra++; b.classList.add('bad'); b.disabled = true; ui.sfx.bad(); hint(X.why[+b.dataset.x]); }
    await wait(1200);
  }
  adapt('note_' + (P.no || 'gp'), miss, t0);
  await wait(2400); diaryEl.classList.add('hidden'); diaryEl.classList.remove('proof');
  return miss;
}

// ================= cutscene: Kapi goes to the big tree =================
const page2 = new THREE.Group(); { const pc = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#FFF3E0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#C9B79C'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(14, 30 + i * 18); c.lineTo(w - 14, 30 + i * 18); c.stroke(); } c.fillStyle = '#8A5A36'; c.font = '700 22px Mali'; c.fillText('2', w - 30, 24); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), new THREE.MeshBasicMaterial({ map: pc, side: THREE.DoubleSide })); page2.add(m); const gl = new THREE.PointLight('#FFE9A0', 0, 2.5); gl.position.z = 0.2; page2.add(gl); page2.userData.gl = gl; }
page2.position.set(VX - 0.9, 1.35, VZ - 1.18); page2.rotation.set(0, 0.25, -0.15); page2.visible = false; scene.add(page2);
const page3 = page2.clone(); page3.userData.gl = page3.children.find(c => c.isPointLight);
{ const m = page3.children.find(c => c.isMesh); m.material = m.material.clone(); m.material.map = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#FFF3E0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#C9B79C'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(14, 30 + i * 18); c.lineTo(w - 14, 30 + i * 18); c.stroke(); } c.fillStyle = '#8A5A36'; c.font = '700 22px Mali'; c.fillText('3', w - 30, 24); }); }
page3.position.set(MX + 0.3, 0.35, MZ - 1.35); page3.rotation.set(-0.3, 0.2, 0.1); page3.visible = false; scene.add(page3);
const villageLamp = new THREE.PointLight('#FFD08A', 0, 10); villageLamp.position.set(VX + 2.5, 3.2, VZ + 2.2); scene.add(villageLamp);
async function toTheTree() {
  night(true, false); lampN.intensity = 0; villageLamp.intensity = 14; hemi.intensity = 1.1;
  placeOnly(kapi); page2.visible = true; page2.userData.gl.intensity = 0;
  kapi.position.set(VX + 3.4, 0, VZ + 9); kapi.rotation.y = Math.PI; kapi.userData.busy = true;
  shot([VX + 4.6, 1.4, VZ + 4.2], [VX + 2.4, 0.9, VZ + 0.4]);
  await ui.wipeOut();
  await ui.say([{ text: 'ฝนหยุดแล้ว คาปี้วิ่งมาถึงหมู่บ้านบึงคาปี้ตอนดึก' }]);
  await walk(kapi, [VX + 3.4, VZ + 2.0], 2200, k => animateCapy(kapi, 0.016, true, k * 10));
  await walk(kapi, [VX + 0.4, VZ + 0.9], 1400, k => animateCapy(kapi, 0.016, true, k * 6));
  kapi.rotation.y = -2.4;
  await pan([VX + 4.6, 1.4, VZ + 4.2], [VX + 2.4, 0.9, VZ + 0.4], [VX + 2.0, 1.3, VZ + 3.0], [VX - 0.6, 1.1, VZ - 0.6], 900);
  await ui.say([{ who: 'me', text: 'ม้านั่งไม้ตัวเก่า ใต้ต้นไม้ที่ใหญ่ที่สุด... ที่นี่แหละ', mood: 'think' }]);
  // a flash of the memory: the little bunny and grandma on this same bench
  memory(true); placeOnly(kapi, bun, yuzu, phone); bandage.visible = false; earsDown(bun, 0); villageLamp.intensity = 0; night(false);
  { const sc = bun.userData.body.children.filter(c => c.material && c.material.color && c.material.color.getHexString() === '7fcfc4'); sc.forEach(m => { m.visible = true; if (m.userData.y0 != null) m.position.y = m.userData.y0; }); }
  bun.position.set(VX - 0.45, 0, VZ + 0.55); bun.rotation.y = 0.65; yuzu.position.set(VX + 0.5, 0, VZ + 0.45); yuzu.rotation.y = -0.55;
  phone.position.set(VX + 0.08, 0.82, VZ + 0.55); kapi.visible = false;
  await ui.say([{ who: 'yuzu', text: '(เสียงหัวเราะ) กดผิดอีกแล้ว หนูบันนี!', mood: 'happy' }, { who: 'bun', text: 'ไม่เป็นไรค่ะยาย ลองใหม่ได้เสมอ!', mood: 'happy' }]);
  memory(false); night(true, false); villageLamp.intensity = 14; hemi.intensity = 1.1; placeOnly(kapi); kapi.visible = true;
  // the page glows in a knot of the tree
  page2.visible = true; ui.sfx.pop();
  await tween(900, k => page2.userData.gl.intensity = 4 * k);
  shot([VX - 0.25, 1.4, VZ + 0.05], [VX - 0.9, 1.35, VZ - 1.18]);
  await ui.say([{ who: 'me', text: 'มีอะไรเสียบอยู่ในโพรงต้นไม้... หน้าไดอารี่!', mood: 'surprised', emo: '!' }]);
  shot([VX + 1.9, 1.5, VZ + 1.6], [VX - 0.6, 1.0, VZ - 0.7]);
  await walk(kapi, [VX - 0.35, VZ - 0.45], 700, k => animateCapy(kapi, 0.016, true, k * 4)); kapi.rotation.y = -2.6;
  await tween(500, k => { page2.position.lerpVectors(new THREE.Vector3(VX - 0.9, 1.35, VZ - 1.18), new THREE.Vector3(VX - 0.55, 1.0, VZ - 0.35), k); });
  page2.visible = false; ui.sfx.good();
  await ui.say([{ text: 'คาปี้ได้ไดอารี่หน้า 2' }, { who: 'me', text: 'เธออยากให้มีคนตามมาเจอจริง ๆ ด้วย...', mood: 'worried' }]);
  kapi.userData.busy = false;
  await ui.wipeIn();
}

// ================= cutscene: Kapi goes to the market =================
async function toTheMarket() {
  night(true, false); villageLamp.intensity = 0; marketLamp.intensity = 12; hemi.intensity = 1.1;
  placeOnly(kapi); page3.visible = true; page3.userData.gl.intensity = 0; kapi.userData.busy = true;
  kapi.position.set(MX + 4, 0, MZ + 4); kapi.rotation.y = -2.4;
  shot([MX + 3.2, 1.6, MZ + 4.6], [MX, 1.0, MZ - 1.2]);
  await ui.wipeOut();
  await ui.say([{ text: 'ตลาดเช้าตอนดึก ทุกแผงปิดหมดแล้ว เหลือแค่กลิ่นแกงจาง ๆ' }]);
  await walk(kapi, [MX + 1.5, MZ + 0.2], 1800, k => animateCapy(kapi, 0.016, true, k * 9));
  kapi.rotation.y = Math.PI + 0.6; shot([MX - 1.6, 1.5, MZ + 2.6], [MX + 0.4, 0.9, MZ - 1.2]);
  await ui.say([{ who: 'me', text: 'แผง 12... แผงแกงของแม่มะนาว', mood: 'think' }]);
  // memory flash: the morning he set up the scam alert app for every stall
  memory(true); night(false); marketLamp.intensity = 0; placeOnly(bun, manao, phone); bandage.visible = false; earsDown(bun, 0);
  { const sc = bun.userData.body.children.filter(c => c.material && c.material.color && c.material.color.getHexString() === '7fcfc4'); sc.forEach(m => { m.visible = true; if (m.userData.y0 != null) m.position.y = m.userData.y0; }); }
  bun.position.set(MX - 0.35, 0, MZ - 0.6); bun.rotation.y = 0.5; manao.position.set(MX + 0.5, 0, MZ - 0.7); manao.rotation.y = -0.6;
  phone.position.set(MX + 0.05, 0.82, MZ - 0.55); phone.rotation.set(-0.5, -0.8, 0);
  shot([MX + 0.2, 1.3, MZ + 2.6], [MX, 0.8, MZ - 0.8]);
  await ui.say([{ who: 'bun', text: 'ติดแอปเตือนภัยให้ครบทุกแผงแล้วค่ะ! ถ้ามีลิงก์หลอก มือถือจะร้องเตือนเลย', mood: 'happy' }, { who: 'manao', text: 'เก่งจริง ๆ เลย พรุ่งนี้มาอีกนะ แม่จะเก็บแครอทไว้ให้', mood: 'happy' }]);
  memory(false); night(true, false); marketLamp.intensity = 12; hemi.intensity = 1.1; placeOnly(kapi);
  shot([MX - 1.6, 1.5, MZ + 2.6], [MX + 0.4, 0.9, MZ - 1.2]);
  // the page glows under the counter
  page3.visible = true; ui.sfx.pop(); await tween(900, k => page3.userData.gl.intensity = 3.5 * k);
  shot([MX - 0.4, 0.75, MZ - 0.1], [MX + 0.3, 0.35, MZ - 1.35]);
  await ui.say([{ who: 'me', text: 'ใต้เคาน์เตอร์... มีกระดาษส่องแสงอยู่!', mood: 'surprised', emo: '!' }]);
  shot([MX - 1.8, 1.4, MZ + 1.6], [MX + 0.5, 0.7, MZ - 0.9]);
  await walk(kapi, [MX + 0.85, MZ - 0.65], 600, k => animateCapy(kapi, 0.016, true, k * 4)); kapi.rotation.y = Math.PI + 0.5;
  await tween(500, k => page3.position.lerpVectors(new THREE.Vector3(MX + 0.3, 0.35, MZ - 1.35), new THREE.Vector3(MX + 0.7, 1.0, MZ - 0.45), k));
  page3.visible = false; ui.sfx.good();
  await ui.say([{ text: 'คาปี้ได้ไดอารี่หน้า 3' }, { who: 'me', text: 'ทุกที่ที่เธอซ่อนไว้ เป็นที่ที่เธอเคยมีความสุข...', mood: 'worried' }]);
  kapi.userData.busy = false;
  await ui.wipeIn();
}

// ================= the call: Mr. Monkey sends the full memo =================
async function theCall() {
  await ui.say([{ who: 'me', text: 'บอส! ในไดอารี่หน้า 3 มีรูปบันทึกของบอสแปะอยู่ แต่มันเหมือนถูกตัดมาแค่ครึ่งเดียว', mood: 'worried' },
    { who: 'boss', text: 'บันทึกเรื่องคุณปลาทู... ผมเขียนไว้วันที่บันนีบาดเจ็บ', mood: 'think' },
    { who: 'boss', text: 'ผมส่งฉบับเต็มไปให้แล้ว ลองเทียบดูสิ', mood: 'neutral' }]);
}
// ================= cutscene: the BUNNY FIX kiosk =================
// ================= 27 Nov redesign: Grandpa Moji at the pier, her code, her Gen AI company, the arrest =================
/* 28 Nov: Grandpa Moji's pier, laid out like Game 1's lake. Water on the west, houses and trees round the edge,
   an open path from the east for Kapi, and the pier running out into the water. Its own spot, away from the market. */
const LX = 140, LZ = 0, LAKE4 = { x: LX - 5, z: LZ, rx: 7.2, rz: 5.8 };
const PIER4 = { x0: LAKE4.x + 0.8, x1: LAKE4.x + LAKE4.rx + 0.9, z: LZ, w: 1.6 };
{
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const inL = (x, z, pad = 0) => ((x - LAKE4.x) / (LAKE4.rx + pad)) ** 2 + ((z - LAKE4.z) / (LAKE4.rz + pad)) ** 2 < 1;
  { const sh = new THREE.Shape(); sh.absarc(LX, -LZ, 40, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absellipse(LAKE4.x, -LAKE4.z, LAKE4.rx, LAKE4.rz, 0, Math.PI * 2, true); sh.holes.push(hole);
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sh, 96), T('#A3CB6A')); g.rotation.x = -Math.PI / 2; g.position.y = 0.01; g.receiveShadow = true; scene.add(g); }
  for (let i = 0; i < 26; i++) { const r = 0.8 + rnd() * 2, a = rnd() * 6.28, d = 4 + rnd() * 18, x = LX + Math.cos(a) * d, z = LZ + Math.sin(a) * d; if (inL(x, z, r + 0.6)) continue;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), T(rnd() > 0.5 ? '#94BF5C' : '#AED277')); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); m.receiveShadow = true; scene.add(m); }
  /* the lake: bed, bank, sand rim, moving water, foam */
  const bed = new THREE.Mesh(new THREE.CircleGeometry(1, 56), T('#3F8FA7')); bed.scale.set(LAKE4.rx, LAKE4.rz, 1); bed.rotation.x = -Math.PI / 2; bed.position.set(LAKE4.x, -0.8, LAKE4.z); scene.add(bed);
  const bank = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.8, 56, 1, true), new THREE.MeshToonMaterial({ color: '#B98E5C', gradientMap: gradTex, side: THREE.BackSide })); bank.scale.set(LAKE4.rx, 1, LAKE4.rz); bank.position.set(LAKE4.x, -0.4, LAKE4.z); scene.add(bank);
  const sand = new THREE.Mesh(new THREE.RingGeometry(1, 1.13, 72), T('#EAD7A8')); sand.scale.set(LAKE4.rx, LAKE4.rz, 1); sand.rotation.x = -Math.PI / 2; sand.position.set(LAKE4.x, 0.02, LAKE4.z); sand.receiveShadow = true; scene.add(sand);
  const ripT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#62BCD0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 36; i++) { const x = (i * 137) % w, y = (i * 211) % h, l = 30 + (i * 17) % 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 9, x + l, y); c.stroke(); } });
  ripT.wrapS = ripT.wrapT = THREE.RepeatWrapping; ripT.repeat.set(3, 2.4);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshToonMaterial({ map: ripT, gradientMap: gradTex, transparent: true, opacity: 0.85, depthWrite: false })); water.scale.set(LAKE4.rx, LAKE4.rz, 1); water.rotation.x = -Math.PI / 2; water.position.set(LAKE4.x, -0.12, LAKE4.z); water.renderOrder = 2; scene.add(water);
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.965, 1.0, 72), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false })); foam.scale.set(LAKE4.rx, LAKE4.rz, 1); foam.rotation.x = -Math.PI / 2; foam.position.set(LAKE4.x, -0.09, LAKE4.z); foam.renderOrder = 3; scene.add(foam);
  /* lily pads and reeds (the pier side stays open) */
  const pads = [];
  [[-4.6, -3.4], [-2.2, 3.8], [-6.0, 1.2], [1.6, -3.9], [-0.6, -4.4], [-5.2, -1.6], [2.4, 3.6]].forEach(([dx, dz], i) => {
    const pd = new THREE.Mesh(new THREE.CircleGeometry(0.42 + (i % 3) * 0.08, 14, 0.4, 5.5), T(i % 2 ? '#6FAE4B' : '#8DBF5A')); pd.rotation.x = -Math.PI / 2; pd.position.set(LAKE4.x + dx, -0.07, LAKE4.z + dz); pd.rotation.z = i; scene.add(pd); pads.push(pd);
    if (i % 3 === 0) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 6), T('#F2A7BE')); f.position.set(LAKE4.x + dx + 0.1, 0.02, LAKE4.z + dz); scene.add(f); } });
  for (let i = 0; i < 20; i++) { const a = 0.5 + i * 0.27; if (Math.cos(a) > 0.82) continue; const x = LAKE4.x + Math.cos(a) * LAKE4.rx * 0.97, z = LAKE4.z + Math.sin(a) * LAKE4.rz * 0.97;
    for (let k = 0; k < 3; k++) { const hh = 0.7 + rnd() * 0.6; const r = cyl(0.025, 0.035, hh, x + (rnd() - 0.5) * 0.4, hh / 2 - 0.1, z + (rnd() - 0.5) * 0.4, '#5E8E37'); r.rotation.z = (rnd() - 0.5) * 0.3; if (k === 0) cyl(0.06, 0.06, 0.22, r.position.x, hh - 0.05, r.position.z, '#8C5A33'); } }
  /* the pier, its posts, and a rowboat tied up beside it */
  const L = PIER4.x1 - PIER4.x0, cx = (PIER4.x0 + PIER4.x1) / 2;
  box(L, 0.12, PIER4.w, cx, -0.04, PIER4.z, '#C98A55');
  for (let x = PIER4.x0 + 0.25; x < PIER4.x1; x += 0.5) { const pl = box(0.04, 0.02, PIER4.w, x, 0.025, PIER4.z, '#9C6638'); pl.castShadow = false; }
  [PIER4.x0 + 0.1, cx, PIER4.x1 - 0.3].forEach(x => [-1, 1].forEach(sd => cyl(0.08, 0.08, 1.4, x, -0.5, PIER4.z + sd * (PIER4.w / 2 - 0.05), '#8C5A33')));
  [-1, 1].forEach(sd => cyl(0.06, 0.06, 0.7, PIER4.x0 + 0.1, 0.35, PIER4.z + sd * (PIER4.w / 2 - 0.05), '#8C5A33'));
  const boat = new THREE.Group(); boat.position.set(PIER4.x0 + 2.4, -0.12, PIER4.z - 1.6); scene.add(boat);
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 14, 1, false, 0, Math.PI), T('#D9603B')); hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.02; boat.add(hull);
  box(0.1, 0.06, 0.9, 0, 0, 0, '#C98A55', boat);
  signBoard(scene, 'ท่าน้ำบึงคาปี้', PIER4.x1 + 0.6, 1.6, PIER4.z + 1.6, -0.9, 2.0);
  { const sp = cyl(0.05, 0.05, 1.4, PIER4.x1 + 0.6, 0.7, PIER4.z + 1.62, '#8C5A33'); void sp; }
  /* ducks paddling on the far side */
  const ducks = [0, 1, 2].map(i => { const d = makeCritter('duck'); d.scale.setScalar(i ? 0.5 : 0.65); scene.add(d); return { d, a: i * 2.1, f: 0.5 + i * 0.12 }; });
  idle.push((dt, t) => {
    ripT.offset.set(t * 0.012, t * 0.006); foam.material.opacity = 0.45 + Math.sin(t * 1.4) * 0.2;
    pads.forEach((pd, i) => { pd.position.y = -0.07 + Math.sin(t * 1.3 + i) * 0.015; });
    boat.position.y = -0.12 + Math.sin(t * 1.2) * 0.03; boat.rotation.z = Math.sin(t * 0.9) * 0.04;
    ducks.forEach((o, i) => { o.a += dt * 0.12; const x = LAKE4.x - 2.6 + Math.cos(o.a) * 3.6 * o.f, z = LAKE4.z + Math.sin(o.a) * LAKE4.rz * 0.75 * o.f; o.d.position.set(x, -0.32 + Math.sin(t * 2 + i) * 0.03, z); o.d.rotation.y = Math.atan2(-Math.sin(o.a), Math.cos(o.a)) + Math.PI; });
  });
  /* two Thai stilt houses behind the lake, facing the water */
  const thaiHouse = (x, z, ry, wall, roof, y0, sc) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(sc); scene.add(g);
    [-1.3, 0, 1.3].forEach(px => [-1.1, 1.1].forEach(pz => cyl(0.09, 0.1, y0 + 1, px, (y0 - 1) / 2, pz, '#8C5A33', g)));
    box(3.4, 0.16, 3.0, 0, y0, 0, '#C98A55', g); box(3.0, 1.7, 2.4, 0, y0 + 0.93, -0.1, wall, g);
    [-0.8, 0.8].forEach(px => box(0.6, 0.6, 0.05, px, y0 + 1.1, 1.12, '#5E4030', g)); box(0.7, 1.2, 0.05, 0, y0 + 0.66, 1.12, '#8C5A33', g);
    box(3.4, 0.08, 0.5, 0, y0 + 0.04, 1.4, '#C98A55', g);
    const side = 1.55, h = 1.6;
    [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.1, Math.hypot(side, h) + 0.2), T(roof)); r.position.set(0, y0 + 1.78 + h / 2, -0.1 + sd * side / 2); r.rotation.x = sd * Math.atan2(h, side); r.castShadow = true; g.add(r); });
    const tri = new THREE.Shape(); tri.moveTo(-side, 0); tri.lineTo(side, 0); tri.lineTo(0, h); tri.lineTo(-side, 0);
    [-1, 1].forEach(sd => { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), T('#FBF3E4')); m.position.set(sd * 1.5, y0 + 1.78, -0.1); m.rotation.y = sd * Math.PI / 2; g.add(m); });
    [-1, 1].forEach(sd => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.6, 6), T('#F4A72C')); f.position.set(sd * 1.95, y0 + 1.78 + h + 0.15, -0.1); f.rotation.z = -sd * 0.6; g.add(f); });
    for (let k = 0; k < 5; k++) box(0.9, 0.06, 0.28, 1.0, y0 - 0.2 - k * (y0 / 5), 1.9 + k * 0.26, '#C98A55', g);
  };
  thaiHouse(LAKE4.x - 1.5, LZ - 10.2, 0.15, '#E8CFA0', '#D9603B', 1.1, 1.3);
  thaiHouse(LAKE4.x - 10.4, LZ + 1.0, Math.PI / 2 + 0.1, '#F7E3C9', '#3F7A4F', 1.1, 1.2);
  /* trees round the edge, props by the shore, a path in from the east */
  [[LX - 15, LZ - 9, 1.6], [LX - 8, LZ - 13, 1.4], [LX + 3, LZ - 12, 1.5], [LX - 16, LZ + 8, 1.5], [LX - 6, LZ + 11, 1.6], [LX + 10, LZ - 7, 1.4], [LX + 12, LZ + 9, 1.5]].forEach(([x, z, sc], i) => place(scene, F(i % 2 ? 'tree-high-round' : 'tree'), { x, z, s: sc }));
  [[LX + 5.5, LZ - 6.5], [LX - 13.5, LZ - 5.5], [LX + 6, LZ + 6.5]].forEach(([x, z]) => place(scene, F('hedge'), { x, z, s: 1.3 }));
  path(scene, [[LX + 14, LZ + 5], [LX + 9, LZ + 2.6], [LX + 5, LZ + 0.6], [PIER4.x1 + 0.2, PIER4.z]], 1.8);
  [[PIER4.x1 + 0.8, PIER4.z - 1.4], [LX + 8.5, LZ + 0.6]].forEach(([x, z]) => place(scene, F('lantern'), { x, z, s: 1.3 }));
  [[PIER4.x1 + 1.5, PIER4.z - 2.2, 0.3], [PIER4.x1 + 2.1, PIER4.z - 2.0, -0.2]].forEach(([x, z, r], i) => { const c = box(0.6, 0.45, 0.6, x, 0.23, z, i ? '#B98A55' : '#C98A55'); c.rotation.y = r; });
  { const bk = cyl(0.28, 0.22, 0.3, PIER4.x0 + 1.1, 0.17, PIER4.z + 0.5, '#C9A16C'); void bk; }   // Grandpa's fish basket
}
const moji = makeCapy({ polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' });
{ const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), T('#FFF8EC')); m.scale.y = 0.7; hat(moji, m, 0.08);
  const rodG = new THREE.CylinderGeometry(0.018, 0.03, 2.4, 6); rodG.translate(0, 1.2, 0); const rod = new THREE.Mesh(rodG, T('#8C5A33')); rod.position.set(0.12, moji.userData.height * 0.42, 0.28); rod.rotation.x = 1.05; moji.userData.body.add(rod); moji.userData.rod = rod; }
moji.visible = false; scene.add(moji);
ui.setCast('moji', { name: 'ปู่โมจิ', color: '#3F7A4F', img: mood => portrait({ polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' }, { side: 'L', mood, key: 'g4_moji', extra: c => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), T('#FFF8EC')); m.scale.y = 0.7; hat(c, m, 0.08); } }), side: 'L', pitch: 0.7 });
const CODE = ['ลานกลางเมือง', 'ร้าน BUNNY FIX'];   // where messages signed AF-04-17 come from (one piece per round)
/* his fishing line and float, from the rod tip down to the water */
const fLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#FFFDF6' })); scene.add(fLine);
const fBob = ball(0.07, 0, -0.1, 0, '#D9603B'); fBob.castShadow = false;
idle.push((dt, t) => { if (!moji.visible || !moji.userData.rod) return; const tip = moji.userData.rod.localToWorld(new THREE.Vector3(0, 2.4, 0)); fBob.position.set(tip.x - 0.25, -0.1 + Math.sin(t * 2.2) * 0.03, tip.z); fLine.geometry.setFromPoints([tip, fBob.position]); });
async function toThePier() {
  night(false); villageLamp.intensity = 0; hemi.intensity = 1.7;
  placeOnly(kapi); moji.visible = true; kapi.userData.busy = true;
  /* Grandpa sits at the end of the pier, legs over the water, rod out */
  const ML = moji.userData.limbs || {};
  moji.position.set(PIER4.x0 + 0.55, 0.42, PIER4.z + 0.1); moji.rotation.y = -Math.PI / 2 + 0.35;
  if (ML.legR) ML.legR.rotation.x = -1.35; if (ML.legL) ML.legL.rotation.x = -1.35; if (ML.armR) ML.armR.rotation.x = -1.1; if (ML.armL) ML.armL.rotation.x = -0.9;
  kapi.position.set(LX + 13.5, 0, LZ + 4.8);
  shot([LX + 11, 7, LZ + 12], [LX - 3, 0, LZ - 0.5]);   /* wide shot: the whole lake, like Game 1 */
  await ui.wipeOut();
  await ui.say([{ text: 'ท่าน้ำริมบึง ตอนเช้ามืด หมอกยังลอยอยู่บนน้ำ' }]);
  const step = k => animateCapy(kapi, 0.016, true, k * 12);
  await walk(kapi, [LX + 5, LZ + 0.8], 2400, step);
  await walk(kapi, [PIER4.x0 + 1.8, PIER4.z + 0.25], 1700, step); kapi.rotation.y = -Math.PI / 2 + 0.45;
  shot([PIER4.x0 - 0.7, 1.8, PIER4.z + 4.8], [PIER4.x0 + 1.15, 0.7, PIER4.z]);
  await ui.say([{ who: 'me', text: 'ปู่โมจิ! ฉันคาปี้ จาก Anti-Fraud Org ยายยูซุให้มาบอกว่าทำแกงส้มไว้แล้วนะ', mood: 'happy' },
    { who: 'moji', text: 'โฮ่ ๆ ยายแกนี่ห่วงจริง... เจ้าหน้าที่มาถึงนี่ คงไม่ใช่เรื่องแกงส้มหรอกใช่ไหม', mood: 'happy' },
    { who: 'me', text: 'เรื่องบันนีเลียสน่ะ ปู่รู้จักเธอใช่ไหม', mood: 'think' },
    { who: 'moji', text: 'หนูบันนี... เมื่อก่อนมีคนส่ง SMS มาบอกว่าปู่ต้องจ่ายค่าปรับใบอนุญาตตกปลา ปู่เกือบโอนไปแล้ว', mood: 'worried' },
    { who: 'moji', text: 'หนูบันนีวิ่งมาห้ามทัน แล้วสอนทุกคนในหมู่บ้านว่า ข้อความเตือนที่มาจากเธอจริง จะมีรหัสนี้ลงท้ายเสมอ', mood: 'neutral' },
    { who: 'moji', text: 'รหัส AF-04-17 รหัสพนักงานของเธอ ถ้าไม่มีรหัสนี้ ห้ามเชื่อ', mood: 'think' },
    { who: 'me', text: 'รหัสพนักงาน...! ทุกครั้งที่ใช้รหัสนี้ ระบบของ HQ จะรู้ว่าส่งมาจากที่ไหน!', mood: 'surprised', emo: '!' },
    { who: 'moji', text: 'แต่ช่วงหลังมานี้ ข้อความที่ลงท้ายด้วยรหัสของเธอ แปลกไป... มาจากบริษัทใหม่ของเธอ ชื่อ "บันนีชิลด์ AI"', mood: 'worried' },
    { who: 'moji', text: 'เธอบอกว่าจะให้ AI ช่วยกันคนโดนหลอกให้ได้ทั้งประเทศ... แต่ข้อความหลัง ๆ มันไม่เหมือนหนูบันนีเลย', mood: 'worried' }]);
  kapi.userData.busy = false;
  await ui.wipeIn();
}
// ---- the main game: "AI vs the real text" (27 Nov, v2: made obvious and quick).
// The AI's changed words are already marked in red. The one task is Understand: pick what the REAL text means
// (the right paraphrase), then a one-line takeaway. One wrong option is always the AI's version, as the trap.
const ROUNDS = [
  { src: 'กฎหมาย PDPA (ฉบับย่อ)', lines: ['บริษัทเก็บข้อมูลส่วนตัวของเราได้ เมื่อเรายินยอม และต้องบอกว่าจะเอาไปใช้ทำอะไร', 'เราถอนความยินยอมเมื่อไหร่ก็ได้'],
    ai: [['กด "ยินยอม" ครั้งเดียว '], ['ใช้ได้ทุกเรื่อง', 1], [' และ'], ['ถอนคืนไม่ได้', 1]],
    q: 'ต้นฉบับ (PDPA) หมายความว่าอะไร?', opts: ['เรายินยอมแล้วก็เปลี่ยนใจได้ และบริษัทต้องบอกว่าจะใช้ข้อมูลทำอะไร', 'กดยินยอมครั้งเดียว บริษัทใช้ข้อมูลได้ทุกเรื่อง และถอนไม่ได้', 'บริษัทเก็บข้อมูลได้เลย ไม่ต้องถามเรา'], ok: 0, aiOpt: 1,
    hint: 'อ่านบรรทัดที่ 2 ของต้นฉบับ: "ถอนความยินยอมเมื่อไหร่ก็ได้"',
    take: 'PDPA: ยินยอมแล้วเปลี่ยนใจได้เสมอ และบริษัทต้องบอกว่าจะใช้ข้อมูลทำอะไร',
    story: [{ who: 'me', text: 'ข้อความนี้ลงท้ายด้วย AF-04-17... ระบบ HQ บอกว่าส่งมาจากลานกลางเมือง!', mood: 'think' }] },
  { src: 'คำสัญญาของบันนีชิลด์ เขียนเองโดยบันนีเลียส (2 ปีก่อน)', lines: ['บันนีชิลด์เก็บแค่เบอร์โทรของคุณ เพื่อเตือนภัยมิจฉาชีพเท่านั้น', 'และจะไม่ส่งข้อมูลของคุณให้ใคร'],
    ai: [['บันนีชิลด์เก็บเบอร์โทร'], [' รูปบัตรประชาชน และรายชื่อผู้ติดต่อ', 1], [' ของคุณ และ'], ['ส่งต่อให้พันธมิตรได้', 1]],
    q: 'คำสัญญาจริงของบันนีเลียสคืออะไร?', opts: ['เก็บแค่เบอร์โทร ใช้เตือนภัยอย่างเดียว และไม่ส่งให้ใคร', 'เก็บเบอร์ บัตรประชาชน และรายชื่อผู้ติดต่อ แล้วส่งให้พันธมิตร', 'เก็บทุกอย่างได้ ถ้าเพื่อความปลอดภัยของเรา'], ok: 0, aiOpt: 1,
    hint: 'คำว่า "แค่" และ "เท่านั้น" ในต้นฉบับ บอกว่าเก็บอะไรได้บ้าง',
    take: 'เก็บแค่ที่จำเป็น และใช้ตามที่บอกไว้เท่านั้น',
    story: [{ who: 'me', text: 'ตอนแรกเธอตั้งใจดีจริง ๆ... แต่พอปล่อยให้ AI เขียนแทนโดยไม่ตรวจ มันก็เก็บข้อมูลมากขึ้นเรื่อย ๆ จนกลายเป็นมิจฉาชีพเสียเอง', mood: 'worried' }, { who: 'me', text: 'ประกาศนี้ส่งมาจากร้าน BUNNY FIX ที่ลานกลางเมือง เธออยู่ที่นั่นตอนนี้!', mood: 'surprised', emo: '!' }] },
];
let aiCss = false;
async function aiRound(R, i) {
  window.__g4R = R;   // test hook (read only)
  const t0 = performance.now();
  if (!aiCss) { aiCss = true; const c = document.createElement('style'); c.textContent = `
    #diary .aibox{background:#F1ECFF;border:3px solid #B9A2FF;border-radius:14px;padding:8px 12px;font-size:15px;line-height:1.7;color:#2A1E3C}
    #diary .aibox small{display:block;font-weight:800;color:#7C5CE0;font-size:12px}
    #diary .aibox .tw{background:#FFC9C9;color:#B3262C;font-weight:800;border-radius:4px;padding:0 2px;text-decoration:underline wavy #E8484E}
    #diary .aibox .tag{display:inline-block;margin-left:4px;font:800 10px Mali;background:#E8484E;color:#fff;border-radius:8px;padding:0 6px;vertical-align:2px}
    #diary .dpage .dl{font-size:16px;font-weight:600}
    #diary .take{margin-top:6px;background:#E6F7EC;border:3px solid #6CC58A;border-radius:12px;padding:6px 10px;font:700 14px Sarabun,sans-serif;color:#1F5A33;animation:aiTake .3s ease-out}
    @keyframes aiTake{from{opacity:0;transform:translateY(6px)}}
    #diary .take b{font-family:Mali;color:#2E8A4E}
    #diary .codebar{display:flex;gap:6px;justify-content:center;margin:6px 0}#diary .codebar b{font:800 13px Mali;background:#2A1E3C;color:#7CFFB2;border-radius:8px;padding:2px 10px;min-width:40px;text-align:center}#diary .codebar b.off{color:#5A4E6C}`; document.head.appendChild(c); }
  const miss = { q: 0 };
  const order = R.opts.map((_, k) => k).sort(() => Math.random() - 0.5);
  diaryEl.innerHTML = `<div class="dbook"><div class="dpage"><div class="dhead"><b>ต้นฉบับ ✔</b><span>${esc(R.src)}</span></div>${R.lines.map((t, k) => `<p class="dl" data-k="r${k}">${esc(t)}</p>`).join('')}</div>
    <div class="dside"><div class="codebar">${CODE.map((c, k) => `<b class="${k <= i - 1 ? '' : 'off'}">${k <= i - 1 ? esc(c) : '???'}</b>`).join('')}</div>
    <div class="aibox"><small>🤖 บันนีชิลด์ AI สรุปให้ · ลงท้าย AF-04-17</small>${R.ai.map(([t, tw]) => tw ? `<span class="tw">${esc(t)}</span>` : `<span>${esc(t)}</span>`).join('')}<span class="tag">AI เปลี่ยนความหมาย</span></div>
    <div class="dq"><small>คำถาม</small><h3>${esc(R.q)}</h3></div><div class="dplaces one aiq">${order.map(k => `<button data-x="${k}"><b>${esc(R.opts[k])}</b></button>`).join('')}</div><div class="dhint"></div></div></div>`;
  diaryEl.classList.remove('hidden', 'proof', 'memo', 'mproof'); ui.sfx.pop();
  const hint = t => { const h = diaryEl.querySelector('.dhint'); h.textContent = t; h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); };
  if (i === 0) {
    await tutor({ targets: ['#diary .dpage', '#diary .aibox'], arrow: '#diary .aibox', text: 'ซ้ายคือต้นฉบับที่เชื่อได้ ส่วนกล่องม่วงคือ AI สรุปให้ คำสีแดงคือจุดที่ AI เปลี่ยนความหมาย', pos: 'left' });
    await tutor({ targets: ['#diary .dq', '#diary .aiq'], arrow: '#diary .aiq', text: 'เลือกว่าต้นฉบับหมายความว่าอะไร ตอบจากต้นฉบับ ไม่ใช่จากที่ AI บอก ทำ 2 รอบ ได้รหัสครบ = รู้ว่าเธออยู่ที่ไหน', pos: 'left' });
  }
  hint('อ่านต้นฉบับ แล้วเลือกความหมายที่ตรงกับต้นฉบับ');
  // lots of help: the option that is neither right nor the AI's version is crossed out from the start (the AI trap stays, it is the lesson)
  if (support >= 2) { const w = [...diaryEl.querySelectorAll('.aiq button')].find(x => +x.dataset.x !== R.ok && +x.dataset.x !== R.aiOpt); if (w) { w.disabled = true; w.classList.add('gone'); } }
  for (;;) {
    const b = await pick('.aiq button:not([disabled])');
    if (+b.dataset.x === R.ok) { b.classList.add('good'); b.classList.remove('pulse'); ui.sfx.good(); break; }
    miss.q++; b.classList.add('bad'); b.disabled = true; ui.sfx.bad(); log('miss', { task: 'ai' + (i + 1), pick: +b.dataset.x, ai_trap: +b.dataset.x === R.aiOpt ? 1 : 0 });
    hint(+b.dataset.x === R.aiOpt ? 'นั่นคือสิ่งที่ AI เขียน ไม่ใช่ต้นฉบับ! 💡 Tips: ' + R.hint : '💡 Tips: ' + R.hint);
    if (miss.q + support >= 2) diaryEl.querySelector(`.aiq button[data-x="${R.ok}"]`).classList.add('pulse');
  }
  // the takeaway, then the code piece lights up
  diaryEl.querySelector('.dhint').remove();
  diaryEl.querySelector('.dside').insertAdjacentHTML('beforeend', `<div class="take"><b>📌 จำไว้:</b> ${esc(R.take)}</div>`); diaryEl.querySelector('.take').scrollIntoView({ block: 'nearest' });
  const cb = diaryEl.querySelectorAll('.codebar b')[i]; cb.textContent = CODE[i]; cb.classList.remove('off'); ui.sfx.good();
  adapt('ai' + (i + 1), miss, t0);
  await wait(2600); diaryEl.classList.add('hidden');
  await ui.say(R.story);
  return miss;
}
// ================= the ending (27 Nov, user's storyboard), all cutscene =================
// 1. HQ: Kapi tells Mr. Monkey where she is.  2. They go TOGETHER to BUNNY FIX and find Bunnelius at her screens.
// 3. The police arrest her and drive her off.  4. Cliffhanger: the snow leopard has been watching.
const KX = (x, y, z) => scene.userData.kiosk.localToWorld(new THREE.Vector3(x, y, z));
// the cliffhanger: the snow leopard (the old employee of the month whose photo Kapi's was taped over), a flat 2D cut-out
const LEO_H = 1.9, leo = new THREE.Mesh(new THREE.PlaneGeometry(LEO_H * 311 / 495, LEO_H).translate(0, LEO_H / 2, 0), (() => { const t = new THREE.TextureLoader().load('assets/snowleopard.png'); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, color: '#B9C2D8' }); })());
leo.visible = false; scene.add(leo);
ui.setCast('leo', { name: 'คุณหิมะ', color: '#5A6378', img: () => 'assets/snowleopard.png', side: 'R', pitch: 0.75 });
ui.setCast('police', { name: 'ตำรวจ', color: '#22355E', img: mood => portrait(COP, { side: 'R', mood, key: 'g4_cop', extra: copCap }), side: 'R', pitch: 0.9 });
// police: two officers and a patrol car
const COP = { polo: '#22355E', trim: '#14213D', collar: '#F2F2F2', hideBag: true, hideCrest: true };
function copCap(c) { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.12, 16), T('#14213D')); g.add(top);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), T('#0E1628')); brim.position.set(0, -0.05, 0.1); brim.scale.z = 0.6; g.add(brim);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), T('#F2C94C')); badge.position.set(0, 0.01, 0.17); g.add(badge); hat(c, g, 0.04); }
const cops = [0, 1].map(() => { const c = makeCapy(COP); copCap(c); c.visible = false; scene.add(c); return c; });
const car = new THREE.Group(); car.visible = false; scene.add(car);
const carLights = [];
{ box(2.6, 0.55, 1.2, 0, 0.55, 0, '#F4F6FA', car); box(2.62, 0.14, 1.22, 0, 0.6, 0, '#2A4D9B', car); box(1.4, 0.45, 1.05, -0.15, 1.05, 0, '#F4F6FA', car);
  box(1.3, 0.34, 1.07, -0.15, 1.07, 0, '#5A7AA8', car);   // windows
  [[-0.85, 0.55], [0.85, 0.55], [-0.85, -0.55], [0.85, -0.55]].forEach(([x, z]) => { const w = cyl(0.24, 0.24, 0.16, x, 0.24, z, '#1B1E26', car); w.rotation.x = Math.PI / 2; });
  const sign = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#F4F6FA'; c.fillRect(0, 0, w, h); c.fillStyle = '#2A4D9B'; c.font = '800 40px Mali'; c.textAlign = 'center'; c.fillText('ตำรวจ POLICE', w / 2, 46); });
  [1, -1].forEach(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.3), new THREE.MeshBasicMaterial({ map: sign })); m.position.set(0, 0.62, s * 0.615); if (s < 0) m.rotation.y = Math.PI; car.add(m); });
  [['#FF3B3B', -0.2], ['#3B7BFF', 0.2]].forEach(([c, z]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: c })); b.position.set(-0.15, 1.34, z); car.add(b);
    const l = new THREE.PointLight(c, 0, 7); l.position.set(-0.15, 1.6, z); car.add(l); carLights.push([b, l, c]); });
  car.userData.door = box(0.7, 0.5, 0.05, 0.25, 0.95, 0.56, '#F4F6FA', car); }
let sirenOn = false;
idle.push((dt, t) => { if (!car.visible) return; const on = sirenOn ? Math.floor(t * 6) % 2 : -1; carLights.forEach(([b, l, c], i) => { const lit = on === i; b.material.color.set(lit ? c : '#3A3A44'); l.intensity = lit ? 9 : 0; }); });
idle.push((dt, t) => cops.forEach(c => { if (c.visible && !c.userData.busy) animateCapy(c, dt, false, t); }));

async function talkToBoss() {
  night(true, false); lampN.intensity = 8; memory(false); if (bunFrame) bunFrame.visible = true;
  placeOnly(boss, kapi); boss.userData.busy = true; kapi.userData.busy = false; bandage.visible = false;
  boss.position.set(-8.2, 0, -1.2); boss.rotation.y = 1.3;   // stands clear of the photo wall, so Kapi's taped-on photo shows
  kapi.position.set(-6.6, 0, -0.2); kapi.rotation.y = -2.2;
  shot([-4.3, 2.5, 3.3], [-8.4, 1.45, 0.1]);   /* 3/4 view: the photo wall, the boss and Kapi all in frame (the new Mr. Monkey is bigger) */
  await ui.wipeOut();
  await ui.say([{ text: 'HQ ตอนดึก คาปี้วิ่งกลับมาหาบอส' },
    { who: 'me', text: 'บอส! ข้อความทั้งสองอันที่ลงท้ายด้วย AF-04-17 ส่งมาจากที่เดียวกัน ร้าน BUNNY FIX ที่ลานกลางเมือง!', mood: 'surprised', emo: '!' },
    { who: 'boss', text: 'ร้านซ่อมมือถือเล็ก ๆ ตรงข้ามร้านกาแฟ... เธอซ่อนอยู่ใกล้เราขนาดนั้นเลย', mood: 'think' },
    { who: 'boss', text: 'คราวนี้คาปี้ไม่ต้องไปคนเดียว เราไปด้วยกัน', mood: 'neutral' },
    { who: 'boss', text: 'ผมแจ้งตำรวจไว้แล้ว พวกเขาจะตามไปที่นั่น', mood: 'neutral' },
    { who: 'me', text: 'รับทราบเลยบอส!', mood: 'happy' }]);
  await ui.wipeIn();
}
async function toTheKiosk() {
  night(true, false); marketLamp.intensity = 0; villageLamp.intensity = 0; scene.userData.plazaLamp.intensity = 12; scene.userData.kioskLight.intensity = 5; hemi.intensity = 1.0;
  placeOnly(kapi, boss, evil); kapi.userData.busy = true; boss.userData.busy = true;
  const k = scene.userData.kiosk, ry = k.rotation.y;
  // Bunnelius is inside at her screens, back to the window
  k.add(evil); evil.position.set(0.1, 0.72, -0.35); evil.rotation.set(0, Math.PI, 0); evil.scale.setScalar(0.34); earsDown(evil, 0);
  kapi.position.copy(KX(-6, 0, 7)); boss.position.copy(KX(6.5, 0, 7.5));
  shot(KX(0.2, 2.4, 9.2).toArray(), KX(0.2, 1.1, 2.2).toArray());
  await ui.wipeOut();
  await ui.say([{ text: 'ลานกลางเมือง ตอนตีสอง ร้านกาแฟปิดแล้ว... แต่ร้าน BUNNY FIX ยังมีแสงสีม่วงลอดออกมา' }]);
  const kp = KX(-1.5, 0, 3.3), bp = KX(2.0, 0, 3.6);
  await Promise.all([walk(kapi, [kp.x, kp.z], 2600, t => animateCapy(kapi, 0.016, true, t * 10)), walk(boss, [bp.x, bp.z], 2600, t => animateMonkey(boss, 0.016, t * 8, 0))]);
  kapi.rotation.y = ry + Math.PI; boss.rotation.y = ry + Math.PI - 0.15;
  await ui.say([{ who: 'boss', text: 'ดูในหน้าต่างสิ คาปี้', mood: 'think' }]);
  // peek through the window: the giant avatar on the screen, and a tiny bunny in front of it
  const wp = KX(0.6, 1.3, 2.3), ip = KX(0.0, 1.25, -0.6);
  await pan(KX(0.2, 2.4, 9.2).toArray(), KX(0.2, 1.1, 2.2).toArray(), wp.toArray(), ip.toArray(), 1600);
  for (let i = 0; i < 3; i++) { kioskScreens.forEach(m => m.material.color.set(i % 2 ? '#FFFFFF' : '#C9A8FF')); await wait(160); }
  await ui.say([{ text: 'บนจอใหญ่คือบันนีเลียสตัวยักษ์ที่ทุกคนกลัว... แต่คนที่นั่งคุมจออยู่ ตัวเล็กนิดเดียว' }]);
  await tween(500, t => evil.rotation.y = Math.PI - t * Math.PI);   // she turns round
  await tween(250, t => evil.position.y = 0.72 + Math.sin(t * Math.PI) * 0.08);
  await ui.say([{ who: 'evil', text: 'ใครน่ะ!? ใครมาที่นี่!', mood: 'surprised', emo: '!' }]);
  // she hops out of the door to face them
  scene.attach(evil); evil.rotation.set(0, ry, 0);
  const f = evil.position.clone(), g = KX(0.2, 0, 2.3);
  ui.sfx.whoosh(); await tween(700, t => evil.position.set(f.x + (g.x - f.x) * t, f.y * (1 - t) + Math.sin(t * Math.PI) * 0.5, f.z + (g.z - f.z) * t));
  evil.position.y = 0;
  shot(KX(0.2, 1.9, 7.4).toArray(), KX(0.2, 0.6, 2.3).toArray());
  await ui.say([{ who: 'me', text: 'บันนีเลียส... ฉันชื่อคาปี้ ฉันตามรหัส AF-04-17 ของเธอมาจนถึงที่นี่', mood: 'worried' },
    { who: 'boss', text: 'บันนีเลียส... ไม่ได้เจอกันนานเลยนะ', mood: 'worried' },
    { who: 'evil', text: 'บอส...', mood: 'worried' }]);
  kapi.userData.busy = false; boss.userData.busy = false;
}
async function arrest() {
  await ui.say([{ who: 'me', text: 'บันนีเลียส ฉันรู้แล้วว่าเธอตั้งใจช่วยทุกคนมาตั้งแต่แรก', mood: 'worried' },
    { who: 'evil', text: 'ฉัน... ฉันแค่อยากให้ไม่มีใครโดนหลอกอีก ให้ AI ช่วยแล้วมันเร็วกว่าเยอะ', mood: 'worried' },
    { who: 'me', text: 'แต่เธอไม่ได้อ่านสิ่งที่มันส่งออกไปเลย มันเอารหัสของเธอไปหลอกคน แล้วเก็บข้อมูลทุกคนในหมู่บ้าน', mood: 'think' },
    { who: 'boss', text: 'ตามกฎหมาย PDPA เก็บข้อมูลเกินกว่าที่บอก และส่งต่อโดยที่เจ้าของไม่ยินยอม เป็นความผิด', mood: 'neutral' },
    { who: 'evil', text: '...ฉันรู้ ฉันกลัวที่จะดูมาตลอด', mood: 'worried' }]);
  // the police arrive
  const k = scene.userData.kiosk, cp = KX(-4.4, 0, 3.0);
  car.visible = true; sirenOn = true; car.rotation.y = k.rotation.y; car.position.copy(KX(-18, 0, 3.0));
  shot(KX(-0.8, 2.6, 9.5).toArray(), KX(-1.6, 0.9, 2.8).toArray());
  ui.sfx.whoosh();
  await tween(1800, t => { const e = 1 - (1 - t) ** 2; car.position.lerpVectors(KX(-18, 0, 3.0), cp, e); });
  cops.forEach((c, i) => { c.visible = true; c.userData.busy = true; c.position.copy(KX(-4.1 + i * 0.8, 0, 3.9)); c.rotation.y = k.rotation.y; });
  await Promise.all(cops.map((c, i) => { const p = KX(-0.5 + i * 1.4, 0, 2.7); return walk(c, [p.x, p.z], 1300, t => animateCapy(c, 0.016, true, t * 6)); }));
  cops.forEach(c => { c.rotation.y = k.rotation.y + Math.PI; c.userData.busy = false; });
  await ui.say([{ who: 'police', text: 'คุณบันนีเลียส คุณถูกจับในข้อหาเก็บและใช้ข้อมูลส่วนบุคคลโดยไม่ได้รับความยินยอม และหลอกลวงประชาชน', mood: 'neutral' },
    { text: 'บันนีเลียสยื่นมือออกมาเอง แล้วกดปิดบันนีชิลด์ AI ทุกเครื่อง' }]);
  // the cuffs
  const cuffs = new THREE.Group(); [-0.06, 0.06].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 14), T('#C8CCD4')); r.position.x = x; cuffs.add(r); });
  cuffs.position.set(0, 0.35, 0.18); evil.add(cuffs); ui.sfx.click(); await wait(250); ui.sfx.click();
  await ui.say([{ who: 'evil', text: 'ฝากบอกปู่โมจิด้วยนะ... ว่าข้อความต่อจากนี้ ที่ไม่มีรหัสของฉัน ห้ามเชื่อ', mood: 'worried' }]);
  // walk her to the car, she gets in, the door shuts, the car drives off
  const door = car.localToWorld(new THREE.Vector3(0.25, 0, 0.95));
  await Promise.all([hop(evil, [door.x, door.z], 1800, 7, 0.1), walk(cops[0], [door.x - 0.4, door.z - 0.4], 1800, t => animateCapy(cops[0], 0.016, true, t * 8))]);
  car.userData.door.rotation.y = -1.2; await wait(250);
  await tween(300, t => evil.scale.setScalar(0.34 * (1 - t))); evil.visible = false; evil.scale.setScalar(0.34); evil.remove(cuffs);
  car.userData.door.rotation.y = 0; ui.sfx.hit();
  cops.forEach(c => c.visible = false);
  kapi.rotation.y = boss.rotation.y = k.rotation.y; shot(KX(0.3, 1.8, 6.6).toArray(), KX(0.3, 1.5, 3.4).toArray());
  await ui.say([{ text: 'ประตูรถตำรวจปิดลง ไฟสีแดงกับน้ำเงินกะพริบไปทั่วลานกลางเมือง' },
    { who: 'boss', text: 'ทำได้ดีมาก คาปี้ อ่านทุกอย่างจนเจอความจริง', mood: 'happy' },
    { who: 'me', text: 'เพราะฉันอ่านต้นฉบับไงบอส ไม่ได้เชื่อแค่ที่ AI สรุปให้', mood: 'happy' }]);
  await cliffhanger();
}
// as the car drives off the camera pulls far back... and someone in the dark has been watching the whole time
async function cliffhanger() {
  const k = scene.userData.kiosk, c0 = car.position.clone(), c1 = KX(-20, 0, 3.0), r0 = car.rotation.y;
  const lp = new THREE.Vector3(CX + 15.1, 0, CZ + 9.2); leo.position.copy(lp); leo.visible = true;   // across the street, in the dark by the closed coffee shop
  const p2 = new THREE.Vector3(lp.x - 2.2, 1.55, lp.z + 4.6), p3 = new THREE.Vector3(lp.x - 1.3, 1.6, lp.z + 2.9); leo.lookAt(p2.x, 0, p2.z);
  const p0 = KX(0.3, 1.8, 6.6), l0 = KX(0.3, 1.5, 3.4), p1 = KX(4.5, 7.5, 21), l1 = KX(-2, 0.6, 5);
  await tween(700, t => car.rotation.y = r0 + Math.PI * t);
  await tween(3400, t => { const e = ease(t); car.position.lerpVectors(c0, c1, Math.min(1, t * 1.3) ** 2); camera.position.lerpVectors(p0, p1, e); camera.lookAt(new THREE.Vector3().lerpVectors(l0, l1, e)); });
  car.visible = false; sirenOn = false;
  // the camera swings round to the dark edge of the plaza: a pair of eyes, then the whole leopard
  ui.sfx.suspense();
  const l2 = lp.clone().setY(1.25);
  await tween(1600, t => { const e = ease(t); camera.position.lerpVectors(p1, p2, e); camera.lookAt(new THREE.Vector3().lerpVectors(l1, l2, e)); });
  await tween(1500, t => { camera.position.lerpVectors(p2, p3, ease(t)); camera.lookAt(l2); leo.material.color.setRGB(0.73 + 0.27 * t, 0.76 + 0.24 * t, 0.85 + 0.15 * t); });
  await ui.say([{ who: 'leo', text: 'ฮึ... จับบันนีเลียสได้แล้วสินะ เจ้าคาปิบาร่า', mood: 'neutral' },
    { who: 'leo', text: 'ตำแหน่งพนักงานดีเด่นของฉัน... รูปของฉันที่ถูกแปะทับด้วยหน้าแก... ฉันไม่เคยลืม', mood: 'neutral' },
    { who: 'leo', text: 'ฉลองไปก่อนเถอะ ฉันรู้ข้อมูลส่วนตัวของแกทุกอย่างแล้ว... ถึงตาฉันแก้แค้นบ้างล่ะ', mood: 'neutral' }]);
  ui.sfx.suspense();
  // black screen: to be continued
  const bl = document.createElement('div'); bl.id = 'tbc';
  bl.innerHTML = `<style>#tbc{position:fixed;inset:0;z-index:9;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;opacity:0;transition:opacity 1.2s;color:#F2F2F2;text-align:center;padding:16px}
    #tbc b{font:800 clamp(22px,5vw,40px) Mali,sans-serif;letter-spacing:1px;opacity:0;transition:opacity 1.4s .9s}#tbc span{font:600 clamp(13px,2.6vw,18px) Mali,sans-serif;color:#B48CFF;opacity:0;transition:opacity 1.4s 1.8s}
    #tbc.on,#tbc.on b,#tbc.on span{opacity:1}</style><b>โปรดติดตามตอนต่อไป...</b><span>ระวังข้อมูลส่วนตัวของคุณให้ดี · To be continued... beware of your privacy</span>`;
  document.body.appendChild(bl); void bl.offsetWidth; bl.classList.add('on');
  await wait(5200);
  leo.visible = false;
}

// ---------- the report (same look as Game 3's) ----------
async function showReport() {
  const NAME = { note_gp: 'โน้ตของยาย: ปู่อยู่ที่ไหน', ai1: 'AI รอบ 1: PDPA', ai2: 'AI รอบ 2: คำสัญญาของบันนีชิลด์' };
  const mk = r => r.misses === 0 ? ['ok', 'ถูกตั้งแต่ครั้งแรก'] : r.misses <= 1 ? ['hint', 'ถูกหลังได้คำใบ้'] : ['help', 'ถูกเมื่อบอสช่วย'];
  const R = st.results, clean = R.filter(r => r.first_try).length, ratio = R.length ? clean / R.length : 0, prev = prevRatio('g4');
  saveRatio('g4', ratio);
  const SN = { 0: 'บอกน้อย', 1: 'บอกบ้าง', 2: 'บอกเยอะ' };
  const traps = LOG.events.filter(e => e.ev === 'miss' && e.ai_trap).length;
  const grow = growthHTML({ label: ['งานแรก', 'งานสุดท้าย'], from: R[0] && R[0].first_try ? 1 : 0, to: R.length && R[R.length - 1].first_try ? 1 : 0, ratio, prev, level: LEVEL });
  try { localStorage.setItem('kapi_coach', JSON.stringify({ ...SAVED, support, from: 'g4' })); } catch (e) { }
  log('scene_end', { won: 1, level: LEVEL, first_try: clean, tasks: R.length, support0, support, ai_trap: traps });
  try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); const E = { ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: R }; a.push(E); track(E);; localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-50))); } catch (e) { }
  try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); p.g4 = true; localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { }
  /* 28 Nov: the report book replaces the report modal; tab 5 (all 4 games) opens too */
  const items = R.map(r => { const ai = /^ai(\d)/.exec(r.id), RD = ai ? ROUNDS[+ai[1] - 1] : null, P = PAGES.gp;
    const m = r.misses === 0 ? 'ok' : r.misses <= 2 ? 'retry' : 'miss';
    if (RD) return { ic: '🤖', t: NAME[r.id] ? NAME[r.id].split(': ')[0] : r.id, m, q: RD.q, how: r.misses === 0 ? 'เลือกความหมายของต้นฉบับได้ตั้งแต่ครั้งแรก' : `พลาด ${r.misses} ครั้ง${traps ? ' (มีครั้งที่เลือกข้อที่ AI เขียน)' : ''} แล้วกลับไปอ่านต้นฉบับจนเจอ`, right: RD.opts[RD.ok], tip: RD.take };
    const pl = (P.places.find(x => x[0] === P.ok) || [])[1] || '';
    return { ic: '📝', t: 'โน้ตของยาย', m, q: P.q, how: r.misses === 0 ? 'หาเจอและบอกเหตุผลได้ตั้งแต่ครั้งแรก' : `พลาด ${r.misses} ครั้ง แล้วอ่านโน้ตอีกทีจนเจอ`, right: pl, tip: P.got }; });
  const sg4 = starsFor(items), RB = loadReports(), avg = Math.round((['g1', 'g2', 'g3'].reduce((a, g) => a + (RB[g]?.stars || sg4), 0) + sg4) / 4);
  await saveReport('g4', { items, face: reportFace('g4', sg4), faceAll: reportFace('all', avg), time_s: Math.round((performance.now() - LOG.t0) / 1000) });
  let i = await openReportBook(ui, 'g4', { fresh: true, buttons: [{ t: 'เล่นอีกครั้ง', c: 'ghost' }, { t: 'ดูสรุปทั้ง 4 เกม ▶', c: 'green' }, { t: 'กลับเมนู', c: 'ghost' }] });
  if (i === 1) { await openReportBook(ui, 'all', { fresh: true, buttons: [{ t: 'กลับเมนู', c: 'green' }] }); i = 2; }
  await ui.wipeIn(); location.href = i === 0 ? 'g4.html' : 'index.html';
}
// ---------- start ----------
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
$('#loading').addEventListener('click', async () => {
  $('#loading').remove();
  const J = Q.get('jump');
  // 27 Nov flow: story -> find Grandpa (note on the fridge) -> the pier: her code -> 3 rounds of "AI vs the real text" -> BUNNY FIX -> arrest
  log('start', { level: LEVEL, support });
  if (!J) { await present(); await flashback(); await after(); }
  partEnd('note');
  if (!J || J === 'gp') { night(false); placeOnly(); await ui.wipeOut(); await readPage(PAGES.gp); await ui.wipeIn(); await toThePier(); }
  if (J === 'pier') { await ui.wipeIn(); await toThePier(); }   /* dev jump: straight to Grandpa Moji's pier */
  partEnd('ai');
  if (!J || J === 'gp' || J === 'pier' || J === 'ai') { night(true, false); placeOnly(); await ui.wipeOut(); for (let i = 0; i < ROUNDS.length; i++) await aiRound(ROUNDS[i], i); await ui.wipeIn(); }
  partEnd('ending');
  await talkToBoss();
  await toTheKiosk();
  await arrest();
  partEnd('report');
  await showReport();
});
window.__g4 = { scene, camera, bun, boss, kapi, evil };
