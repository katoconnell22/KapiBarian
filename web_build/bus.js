// Cutscene: on the way to the village. A Thai city bus (orange top, green stripe, cream skirt) rolls through
// a golden afternoon. Plays like a 5 second loading screen, then hands over to Scene 2.
import { makeCityBus } from './busmodel.js';
import * as THREE from 'three';
import { preload, loadCapy, place, makeCapy, animateCapy, gradTex } from './world.js';
import { makeCritter, animateCritter } from './critters.js';
import { createUI } from './ui.js';
import { devPanel } from './dev.js';

const $ = s => document.querySelector(s);
const ui = createUI({ lock: true }); ui.sfx.preloadMusic(['bus']); ui.sfx.music('bus');   /* 28 Nov music */
const DUR = 5.0;
const HOLD = new URLSearchParams(location.search).get('k');   // test hook: freeze the timeline
let name = 'คาปี้'; try { name = localStorage.getItem('kapi_name') || name; } catch (e) { }

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const sky = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8FD0E6'); gr.addColorStop(0.55, '#CFEAE6'); gr.addColorStop(1, '#FFE3B0'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
scene.background = sky;
scene.fog = new THREE.Fog('#FCE7C4', 30, 70);
scene.add(new THREE.HemisphereLight('#FFF6E6', '#F3D9A8', 1.9));
const sun = new THREE.DirectionalLight('#FFD79A', 2.3);
sun.position.set(-8, 14, 10); sun.target.position.set(0, 0, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -10, near: 1, far: 50 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// ---------- load ----------
const FO = n => `assets/forest/${n}.glb`, WHEEL = 'assets/car/wheel-truck.glb';
await loadCapy();
await preload([FO('tree'), FO('tree-high'), FO('plant'), FO('patch-grass'), FO('rocks-low'), WHEEL]);

const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
function box(w, h, d, x, y, z, c, parent, shadow = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? T(c) : c); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
function cyl(rt, rb, h, x, y, z, c, parent, seg = 14) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const put = (parent, path, o) => { const m = place(scene, path, o); parent.add(m); return m; };

// ---------- the bus (shared model) ----------
const { bus, body, wheels, L, D, ZF, WIN } = makeCityBus(scene, WHEEL); scene.add(bus);
// dappled sunlight through the trees, sliding across the bus side
const dapT = canvasTex(1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = (i * 157) % w, y = (i * 61) % h, r = 6 + (i * 13) % 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,240,180,.95)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
});
dapT.wrapS = THREE.RepeatWrapping;
const dap = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.0), new THREE.MeshBasicMaterial({ map: dapT, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })); dap.position.set(0, 1.9, ZF + 0.03); dap.renderOrder = 5; body.add(dap);
const leafT = canvasTex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(63,90,60,.9)'; for (let i = 0; i < 26; i++) { const x = (i * 211) % w, y = (i * 97) % h; g.beginPath(); g.ellipse(x, y, 30 + (i * 7) % 40, 14 + (i * 5) % 18, i, 0, 7); g.fill(); } });
leafT.wrapS = THREE.RepeatWrapping;
const leaf = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.0), new THREE.MeshBasicMaterial({ map: leafT, transparent: true, opacity: 0.1, depthWrite: false })); leaf.position.set(0, 1.9, ZF + 0.025); leaf.renderOrder = 5; body.add(leaf);

// ---------- passengers ----------
const capy = makeCapy({ hideBag: true, kapi: true }); const ch = capy.userData.height;
capy.scale.setScalar(1.7 / ch); capy.position.set(WIN[1] + 0.05, 1.2, 0.25); capy.rotation.y = 0.35; body.add(capy);
const pass = [
  { kind: 'cat', x: WIN[0] + 0.1, ry: 0.6, s: 1.05 },
  { kind: 'owl', x: WIN[2] - 0.1, ry: -0.2, s: 1.05 },
  { kind: 'duck', x: WIN[3] + 0.1, ry: 1.0, s: 1.05 },
].map(p => { const o = makeCritter(p.kind); o.scale.setScalar(p.s); o.position.set(p.x, 1.38, 0.1); o.rotation.y = p.ry; body.add(o); return o; });
// little music notes from the capybara
const noteT = canvasTex(64, 64, (g) => { g.fillStyle = '#FFFDF6'; g.strokeStyle = '#3B2A20'; g.lineWidth = 4; g.font = '700 50px sans-serif'; g.textAlign = 'center'; g.strokeText('♪', 32, 50); g.fillText('♪', 32, 50); });
const notes = [0, 1, 2].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteT, transparent: true, depthWrite: false })); s.scale.setScalar(0.32); s.renderOrder = 6; scene.add(s); s.userData.k = i; return s; });

// ---------- the world rolling past ----------
const SPEED = 9;
const rollers = [];                                      // {obj, span}
function roller(obj, span) { scene.add(obj); rollers.push({ obj, span }); return obj; }
const WRAP = 60;
// road, kerb, pavement
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), T('#9CCB6A')); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -40); ground.receiveShadow = true; scene.add(ground);
box(400, 0.04, 5.6, 0, 0, 1.4, '#A39A90', scene, false).receiveShadow = true;
box(400, 0.18, 0.3, 0, 0.09, -1.5, '#E9DCC4', scene, false);
box(400, 0.16, 2.6, 0, 0.08, -2.9, '#EADCC2', scene, false);
box(400, 0.18, 0.3, 0, 0.09, 4.3, '#E9DCC4', scene, false);
box(400, 0.14, 2.0, 0, 0.07, 5.4, '#EADCC2', scene, false);
for (let i = 0; i < 12; i++) roller(box(2.2, 0.02, 0.18, 0, 0.03, 2.7, '#FFFDF6', new THREE.Group(), false), 0).position.x = -WRAP + i * 10;
// green pedestrian railing in the foreground (like the reference)
for (let i = 0; i < 30; i++) {
  const g = new THREE.Group();
  [0.9, 0.45].forEach(y => box(3.6, 0.1, 0.08, 0, y, 0, '#3F7A4F', g)); box(3.6, 0.05, 0.1, 0, 0.97, 0, '#5BAE8A', g, false);
  for (let k = 0; k < 6; k++) box(0.07, 0.9, 0.07, -1.6 + k * 0.64, 0.45, 0, '#3F7A4F', g);
  box(0.16, 1.05, 0.16, -1.8, 0.52, 0, '#3F7A4F', g);
  g.position.set(-WRAP + i * 4.0, 0, 5.0); roller(g, 0);
}
// trees, bushes and Thai utility poles with sagging wires behind the bus
for (let i = 0; i < 18; i++) {
  const g = new THREE.Group(), kind = i % 3;
  const t = put(g, kind === 1 ? FO('tree-high') : FO('tree'), { s: kind === 1 ? 3.2 : 3.6 + (i % 2) * 0.6, ry: i });
  if (i % 2 === 0) put(g, FO('plant'), { x: 1.6, z: 0.8, s: 2.2 });
  g.position.set(-WRAP + i * (120 / 18), 0, -4.4 - (i % 3) * 1.2); roller(g, 0);
}
for (let i = 0; i < 12; i++) {
  const g = new THREE.Group();
  cyl(0.1, 0.13, 7, 0, 3.5, 0, '#CFC6BA', g); box(1.6, 0.1, 0.1, 0, 6.3, 0, '#B9B0A4', g); box(1.1, 0.1, 0.1, 0, 5.8, 0, '#B9B0A4', g);
  cyl(0.16, 0.16, 0.35, 0.3, 5.5, 0.1, '#8C8378', g);
  const SP = 10;
  [[-0.75, 6.35, 0.5], [0, 6.35, 0.7], [0.75, 6.35, 0.55], [-0.5, 5.85, 0.9], [0.5, 5.85, 0.8]].forEach(([dx, y, sag]) => {
    const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(new THREE.Vector3(dx + t * SP, y - Math.sin(t * Math.PI) * sag, 0)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5E554C' })));
  });
  g.position.set(-WRAP + i * 10, 0, -2.6); roller(g, 0);
}
// distant hills with pastel trees and the odd building fading into the countryside
for (let i = 0; i < 12; i++) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.SphereGeometry(7 + (i % 3) * 2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), T(['#B9DE8E', '#A8D488', '#C6E5A0'][i % 3])); h.scale.y = 0.45; g.add(h);
  if (i % 3 === 0) { box(2.2, 3 + (i % 2) * 2, 2, 3, 1.5, 3, ['#FFE9D2', '#F8D3DE', '#BFE6E0'][i % 3], g); }
  g.position.set(-WRAP + i * 10, 0, -22 - (i % 2) * 6); roller(g, 0);
}
// big tree canopy hanging into the top right of the frame (static, frames the shot)
const canopy = new THREE.Group(); scene.add(canopy);
[[0, 0, 1.2], [1.1, 0.3, 1.0], [-0.9, 0.4, 0.9], [0.4, 0.9, 1.0], [1.6, -0.5, 0.8]].forEach(([x, y, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(['#3F7A4F', '#4E8C5A', '#5E9E62'][Math.abs(Math.round(x * 3)) % 3])); b.position.set(x, y, 0); b.castShadow = true; canopy.add(b); });
canopy.position.set(4.6, 4.2, 7.5); canopy.scale.setScalar(0.9);

// ---------- camera + timeline ----------
camera.position.set(0.4, 2.3, 16.5); const look = new THREE.Vector3(0.4, 1.75, 0);
const TIPS = [`เจ้าหน้าที่${name} กำลังนั่งรถเมล์สาย 70 ไปหมู่บ้าน`, 'เคล็ดลับ: เกมแรก ต้องหาว่าใครพูดอะไร โดยคำต้องตรงกันทุกคำ', 'เคล็ดลับ: อ่านคำถามก่อน แล้วค่อยกลับไปหาคำในข้อความ'];
let tipI = -1; const tipEl = $('#tip'), barI = $('#trip .road i'), barB = $('#trip .road b'), pct = $('#trip .pct');
let started = false, t0 = 0, ended = false, last = performance.now();
const clock = { t: 0 };
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock.t += dt; const t = clock.t;
  const k = HOLD !== null ? +HOLD : started ? Math.min(1, (now - t0) / 1000 / DUR) : 0;
  rollers.forEach(r => { r.obj.position.x -= SPEED * dt; if (r.obj.position.x < -WRAP) r.obj.position.x += WRAP * 2; });
  wheels.forEach(w => w.rotation.z -= SPEED / 0.5 * dt);
  // bus bounce and sway; tiny bump every so often
  const bump = Math.max(0, Math.sin(t * 2.3)) ** 24 * 0.06;
  body.position.y = Math.sin(t * 11) * 0.012 + bump; body.rotation.z = Math.sin(t * 1.7) * 0.006 - bump * 0.08;
  bus.position.x = -0.6 + Math.sin(t * 0.5) * 0.25;
  dapT.offset.x = (t * 0.22) % 1; leafT.offset.x = (t * 0.17) % 1;
  // passengers
  animateCapy(capy, dt, false, t);
  const L2 = capy.userData.limbs;
  const look2 = k > 0.25 && k < 0.7 ? 1 : 0;
  capy.rotation.y += ((look2 ? 0.05 : 0.6) - capy.rotation.y) * Math.min(1, dt * 4);
  if (L2.armR) L2.armR.rotation.z = k > 0.42 && k < 0.7 ? -2.4 + Math.sin(t * 14) * 0.35 : L2.armR.rotation.z * 0.85;
  pass.forEach(p => animateCritter(p, dt, t));
  const cp = new THREE.Vector3(); capy.getWorldPosition(cp);
  notes.forEach(n => { const q = ((t * 0.6 + n.userData.k / 3) % 1); n.position.set(cp.x + 0.5 + q * 0.6, cp.y + 1.4 + q * 0.9, cp.z + 1.1); n.material.opacity = Math.sin(q * Math.PI) * (k > 0.1 ? 1 : 0); });
  // slow push in
  camera.position.x = 0.4 + k * 0.6; camera.position.z = 16.5 - k * 1.4; look.x = 0.4 + k * 0.6;
  camera.lookAt(look);
  // loading bar
  barI.style.width = (k * 100) + '%'; barB.style.left = (k * 100) + '%'; pct.textContent = Math.round(k * 100) + '%';
  const ti = Math.min(TIPS.length - 1, Math.floor(k * TIPS.length)); if (started && ti !== tipI) { tipI = ti; tipEl.textContent = TIPS[ti]; }
  if (started && k >= 1 && !ended) finish();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function finish() {
  if (ended) return; ended = true; window.__dur = (performance.now() - t0) / 1000;
  try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); p.bus = true; localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { }
  await ui.wipeIn();
  $('#trip').style.display = 'none'; $('#skipb').style.display = 'none';
  location.href = 's2.html?arrive=1';
}
$('#skipb').onclick = () => finish();
devPanel();

// start: reveal with the wipe, then run the 5 second ride
$('#boot').remove();
await ui.wipeOut();
started = true; t0 = performance.now();
$('#trip .cap').classList.add('in');
window.__bus = { scene, camera, capy, bus };
