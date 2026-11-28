// Scene 1: Anti-Fraud Org HQ (very corporate). Start at the cubicle, the boss messages, walk past coworkers
// to the boss's glass office, get the briefing, read the mission email on your own laptop, leave by elevator.
import { resetBook } from './guidebook.js';
import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, colliders, gradTex } from './world.js';
import { makeBaboon, animateMonkey } from './monkey.js';
import { makeCritter, animateCritter } from './critters.js';
import { createUI, createControls, esc } from './ui.js';
import { portrait } from './portrait.js';
import { buildOffice } from './officefloor.js';
import { DEV, JUMP, devPanel, devTag } from './dev.js';
import { track, trackLive } from './tracker.js';

const $ = s => document.querySelector(s);
const st = { lock: true, focus: null, phase: 'loading', name: 'คาปี้', pov: false, flex: false };
try { const n = localStorage.getItem('kapi_name'); if (n) st.name = n; } catch (e) { }
const ui = createUI(st); ui.sfx.preloadMusic(['opening']); ui.sfx.music('loading');   /* 28 Nov: loading-screen music */
const LOG = { scene: 's1', started: new Date().toISOString(), t0: performance.now(), events: [] }; devTag(LOG);
trackLive(() => ({ ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10, results: st.results }));
const log = (ev, data = {}) => LOG.events.push({ ev, t: Math.round(performance.now() - LOG.t0) / 1000, ...data });

// ---------- renderer ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BG = '#FFF1DC'; scene.background = new THREE.Color(BG);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
function applyView() { if (st.pov) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.15, 0, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; applyView(); }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight('#FFFFFF', '#FFE9C8', 2.1));
const sun = new THREE.DirectionalLight('#FFF3DC', 1.8);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// ---------- load ----------
const FO = n => `assets/forest/${n}.glb`, FD = n => `assets/food/${n}.glb`;
await loadCapy();
await preload([FO('plant'), FD('banana'), FD('mug'), FD('cup-coffee')], p => $('#loading .bar i').style.width = (30 + p * 70) + '%');

// ---------- builders ----------
const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
// solid(): box mesh + optional collider (axis aligned)
function solid(w, h, d, x, y, z, c, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? T(c) : c);
  m.position.set(x, y, z); m.castShadow = opts.shadow !== false; m.receiveShadow = true; (opts.parent || scene).add(m);
  if (opts.col) colliders.push({ box: [x - w / 2, x + w / 2, z - d / 2, z + d / 2] });
  return m;
}
const cyl = (rt, rb, h, x, y, z, c, seg = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const go = () => { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; go(); document.fonts && document.fonts.ready.then(go); return t; }
const decal = (w, h, tex, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, gradientMap: gradTex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
const glassM = new THREE.MeshToonMaterial({ color: '#CDEFF0', gradientMap: gradTex, transparent: true, opacity: 0.42 });

// the office floor itself lives in officefloor.js (shared with Game 2 and 3)
const OFFICE = buildOffice(scene, { mess: 0, fish: portrait({ kapi: true }, { side: 'R', mood: 'happy', build: () => makeCritter('fish'), key: 'eotm_fish' }) });
const { X0, X1, Z0, Z1, POD, BOSS, DOOR, BX0, BX1, BZ0, BZ1, balloons } = OFFICE;
// ---------- characters ----------
const ME = { x: POD.x + 1.0, z: POD.z + 1.4 };
const player = makeCapy({ kapi: true }); player.position.set(ME.x, 0, ME.z); player.rotation.y = Math.PI; scene.add(player);
player.userData.vy = 0;
const boss = makeBaboon(); boss.position.set(BOSS.x, 0, BOSS.z); scene.add(boss); colliders.push({ x: BOSS.x, z: BOSS.z, r: 0.6 });
const CREW = [
  { kind: 'fish', name: 'พี่ปลาทู', tip: 'อ่านให้จบทั้งประโยคก่อนตัดสินนะ หัวข้ออย่างเดียวหลอกได้', at: [POD.x - 1.0, POD.z + 0.45], ry: Math.PI, line: 'ขนาดปลาอย่างผม ยังต้องอ่านอีเมลให้ละเอียดเลย!' },
  { kind: 'cat', name: 'พี่เหมียว', tip: 'ได้ข่าวว่าหมู่บ้านริมบึงโดนโทรหลอกหนักมาก ระวังด้วยนะ', at: [-5.4, 4.2], ry: 2.6, line: 'ฮัลโหล... ค่ะ ๆ เดี๋ยวตรวจสอบเบอร์ให้ก่อนนะคะ' },
  { kind: 'duck', name: 'พี่ก๊าบ', tip: 'คำว่า "ด่วน" หรือ "ภายในวันนี้" คือสัญญาณเตือน จำไว้ ก๊าบ!', at: [X1 - 1.4, 0.6], ry: -1.6, line: 'ปริ้นเตอร์ติดอีกแล้ว ก๊าบ!' },
  { kind: 'frog', name: 'พี่อ๊บ', tip: 'หัวหน้าชอบให้หาหลักฐานก่อนสรุปเสมอ อ๊บ!', at: [6.6, -4.7], ry: -0.4, line: 'กาแฟแก้วที่สามแล้ว อ๊บ!' },
];
CREW.forEach(c => { const o = makeCritter(c.kind); o.position.set(c.at[0], 0, c.at[1]); o.rotation.y = c.ry; scene.add(o); c.obj = o; c.ry0 = c.ry; colliders.push({ x: c.at[0], z: c.at[1], r: 0.38 }); });

// laptop on my desk (pink, from the reference) + paws for first-person
const AD = { x: ME.x, z: POD.z + 0.1, y: 0.81 };
const lap = new THREE.Group(); lap.position.set(AD.x, AD.y, AD.z - 0.05); scene.add(lap);
solid(0.9, 0.04, 0.6, 0, 0.02, 0, '#F7C6D3', { parent: lap });
const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.012, 0.05), T('#FFF5EC'), 60); let ki = 0; const mx = new THREE.Matrix4();
for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) { mx.setPosition(-0.36 + c * 0.065, 0.045, -0.02 + r * 0.06); keys.setMatrixAt(ki++, mx); } lap.add(keys);
const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.29); lid.rotation.x = -0.22; lap.add(lid);
solid(0.9, 0.58, 0.035, 0, 0.29, 0, '#F7C6D3', { parent: lid }); solid(0.82, 0.5, 0.01, 0, 0.3, 0.02, '#2F6F8F', { parent: lid, shadow: false });
const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.44), new THREE.MeshBasicMaterial({ color: '#FFFDF6' })); scr.position.set(0, 0.3, 0.027); lid.add(scr);
place(scene, FD('mug'), { x: AD.x + 0.62, z: AD.z, y: AD.y, s: 1.3 });
// round 7: a lived-in desk for the opening close-up (desk phone, folders, pencil cup, sticky notes, highlighter, tiny capy figure)
const deskPhone = new THREE.Group(); deskPhone.position.set(AD.x - 0.66, AD.y, AD.z - 0.1); deskPhone.rotation.y = 0.35; scene.add(deskPhone);
solid(0.3, 0.07, 0.22, 0, 0.035, 0, '#3E4A4E', { parent: deskPhone }); solid(0.3, 0.05, 0.08, 0, 0.1, -0.06, '#2E383B', { parent: deskPhone });
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) solid(0.04, 0.012, 0.03, -0.05 + c * 0.05, 0.075, 0.02 + r * 0.04, '#DDE5E6', { parent: deskPhone, shadow: false });
const ringLight = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF5A4E' })); ringLight.position.set(0.11, 0.08, 0.06); deskPhone.add(ringLight);
[['#D9603B', 0], ['#2F6F8F', 0.075], ['#8DBF5A', 0.15], ['#F4A72C', 0.225]].forEach(([c, dx]) => solid(0.06, 0.34, 0.26, AD.x + 0.25 + dx, AD.y + 0.17, AD.z - 0.33, c));
cyl(0.05, 0.045, 0.12, AD.x - 0.4, AD.y + 0.06, AD.z - 0.3, '#F4C542'); ['#D9603B', '#2F6F8F', '#3B2A20'].forEach((c, i) => cyl(0.008, 0.008, 0.2, AD.x - 0.42 + i * 0.02, AD.y + 0.16, AD.z - 0.3, c, 6));
solid(0.11, 0.02, 0.03, AD.x - 0.25, AD.y + 0.01, AD.z + 0.22, '#FFE34A'); solid(0.2, 0.012, 0.26, AD.x + 0.62, AD.y + 0.006, AD.z + 0.2, '#FFFDF6');
[['#FFE08A', -0.55, 1.05], ['#F2A7BE', -0.33, 1.12], ['#7FCFC4', -0.12, 1.02], ['#BFE6E0', 0.1, 1.1], ['#FFB38A', 0.32, 1.04]].forEach(([c, dx, y], i) => { const n = solid(0.16, 0.16, 0.01, AD.x + dx, y, POD.z - 0.5, c, { shadow: false }); n.rotation.z = (i % 2 ? 0.08 : -0.06); });
const fig = makeCapy({ kapi: true }); fig.scale.setScalar(0.12); fig.position.set(AD.x + 0.5, AD.y, AD.z - 0.28); fig.rotation.y = -0.4; scene.add(fig);
const deskTicks = []; let ringing = false; deskTicks.push(t => { ringLight.visible = ringing ? Math.sin(t * 18) > 0 : false; deskPhone.position.y = AD.y + (ringing ? Math.abs(Math.sin(t * 40)) * 0.012 : 0); });
const paws = new THREE.Group(); paws.visible = false; scene.add(paws);
[-1, 1].forEach(s => {
  const p = new THREE.Group(); p.position.set(AD.x + s * 0.18, AD.y + 0.1, AD.z + 0.12); paws.add(p);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.55, 6, 10), T('#D59A66')); arm.rotation.x = Math.PI / 2 - 0.35; arm.position.set(s * 0.03, 0.09, 0.32); p.add(arm);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), T('#E0A874')); hand.scale.set(1, 0.55, 1.1); p.add(hand);
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), T('#C78656')); t.position.set((i - 1) * 0.045, -0.01, -0.09); p.add(t); }
  p.userData.s = s;
});

// ---------- points of interest ----------
const POI = {
  boss: { at: boss.position, label: 'Mr. Monkey', act: talkBoss, top: () => new THREE.Vector3(boss.position.x, 3.9, boss.position.z), btn: 'คุย', r: 2.2 },
  pc: { at: new THREE.Vector3(AD.x, 0, AD.z + 1.0), label: 'แล็ปท็อปของฉัน', act: openComputer, top: () => new THREE.Vector3(AD.x, 1.8, AD.z), btn: 'ใช้', r: 1.4 },
  lift: { at: new THREE.Vector3(X0 + 0.7, 0, 3.6), label: 'ลิฟต์', act: leave, top: () => new THREE.Vector3(X0 + 0.2, 3.3, 3.6), btn: 'ลง', r: 1.6 },
};
CREW.forEach((c, i) => POI['crew' + i] = { at: c.obj.position, label: c.name, act: () => bubble(c, true), top: () => new THREE.Vector3(c.obj.position.x, c.obj.userData.height + 0.6, c.obj.position.z), btn: 'ทัก', r: 1.6, crew: c });
for (const p of Object.values(POI)) { const el = document.createElement('div'); el.className = 'nt'; el.innerHTML = `<div class="mk hidden">!</div><div class="name">${p.label}</div>`; $('#labels').appendChild(el); p.el = el; p.mk = el.querySelector('.mk'); }
const mark = (k, on) => POI[k].mk.classList.toggle('hidden', !on);
// ambient speech bubbles from coworkers
function bubble(c, force) {
  // one greeting, then (when you stop to talk) one tip or story bit. No endless repeat chatter.
  if (c.done || (!force && c.said)) return; c.said = 1;
  const show = (txt, ms) => { const b = document.createElement('div'); b.className = 'bub'; b.textContent = txt; $('#labels').appendChild(b); c.bub = b; ui.sfx.voice('capy', 1.3); clearTimeout(c.bt); c.bt = setTimeout(() => { b.remove(); if (c.bub === b) c.bub = null; }, ms); };
  if (!force) return show(c.line, 3200);
  c.done = 1; for (const k in POI) if (POI[k].crew === c) delete POI[k];
  show(c.line, 2600); setTimeout(() => show('💡 ' + c.tip, 5200), 2700);
  log('crew_hi', { who: c.kind });
}

// ---------- input ----------
let near = null, target = null;
const jump = () => { if (!st.lock && !st.pov && player.position.y <= 0.001) { player.userData.vy = 5.2; ui.sfx.pop(); } };
const ctl = createControls(() => near && !st.lock && near.act(), jump); ctl.show(false);
const keysDown = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keysDown[k] = true; if (k === 'e' && !st.lock && near) { e.preventDefault(); near.act(); } if (k === ' ' ) { e.preventDefault(); jump(); } });
addEventListener('keyup', e => keysDown[e.key.toLowerCase()] = false);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerdown', e => {
  if (st.lock || st.pov) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
  const p = new THREE.Vector3(); if (ray.ray.intersectPlane(floorPlane, p)) target = p;
});
$('#prompt').onclick = () => near && !st.lock && near.act();
const PR = 0.42;  // body + big head radius so the face never enters walls
const blocked = (x, z) => {
  if (x < X0 + PR || x > X1 - PR || z < Z0 + PR || z > Z1 - PR) return true;
  return colliders.some(c => c.box ? (x > c.box[0] - PR && x < c.box[1] + PR && z > c.box[2] - PR && z < c.box[3] + PR) : ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + PR) ** 2));
};
let stepT = 0;
function move(dt) {
  let dx = 0, dz = 0;
  if (!st.lock && !st.pov) {
    if (keysDown.w || keysDown.arrowup) dz--; if (keysDown.s || keysDown.arrowdown) dz++; if (keysDown.a || keysDown.arrowleft) dx--; if (keysDown.d || keysDown.arrowright) dx++;
    dx += ctl.v.x; dz += ctl.v.z;
    if (Math.hypot(dx, dz) > 0.15) target = null; else { dx = dz = 0; if (target) { const tx = target.x - player.position.x, tz = target.z - player.position.z, d = Math.hypot(tx, tz); if (d < 0.2) target = null; else { dx = tx / d; dz = tz / d; } } }
  } else target = null;
  // jump physics
  const u = player.userData; u.vy -= 15 * dt; player.position.y = Math.max(0, player.position.y + u.vy * dt); if (player.position.y === 0) u.vy = Math.max(0, u.vy);
  const L = Math.hypot(dx, dz); if (!L) return false;
  const k = Math.min(1, L); dx /= L; dz /= L;
  const p = player.position, sp = 4.4 * dt * k; let moved = false;
  if (!blocked(p.x + dx * sp, p.z + dz * sp)) { p.x += dx * sp; p.z += dz * sp; moved = true; }
  else if (!blocked(p.x + dx * sp, p.z)) { p.x += dx * sp; moved = true; }
  else if (!blocked(p.x, p.z + dz * sp)) { p.z += dz * sp; moved = true; } else target = null;
  let d = Math.atan2(dx, dz) - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, dt * 12);
  if (moved && p.y === 0 && (stepT += dt) > 0.27) { stepT = 0; ui.sfx.step(); }
  return moved && p.y === 0;
}

// ---------- camera ----------
let camShot = null; const lookCur = new THREE.Vector3(); const camT = new THREE.Vector3().copy(player.position);
const shot = (pos, look, speed = 2.2) => { camShot = { pos, look, speed }; };
function updateCam(dt) {
  let pos, look, sp = 3;
  if (camShot) { pos = camShot.pos; look = camShot.look; sp = camShot.speed; }
  else if (st.focus === 'boss') { pos = new THREE.Vector3(BOSS.x + 1.4, 3.6, BOSS.z + 5.2); look = new THREE.Vector3(BOSS.x, 2.0, BOSS.z - 0.2); }
  else { camT.lerp(player.position, Math.min(1, dt * 4)); pos = new THREE.Vector3(camT.x * 0.85, 7.6, camT.z * 0.85 + 7.4); look = new THREE.Vector3(camT.x * 0.85, 0.6, camT.z * 0.85 - 0.6); }
  const k = Math.min(1, dt * sp); camera.position.lerp(pos, k); lookCur.lerp(look, k); camera.lookAt(lookCur);
  sun.position.set(camT.x + 8, 16, camT.z + 10); sun.target.position.copy(camT);
}

// ---------- labels / proximity ----------
const v = new THREE.Vector3();
function project() {
  let best = null, bd = 9;
  const free = ['explore', 'back', 'leave'].includes(st.phase) && !st.pov;
  for (const p of Object.values(POI)) {
    v.copy(p.top()).project(camera);
    const vis = v.z < 1 && free && !st.lock && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    p.el.style.display = vis ? '' : 'none';
    p.el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; p.el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
    const d = Math.hypot(p.at.x - player.position.x, p.at.z - player.position.z);
    if (p.crew) { if (d < 2.6 && free) bubble(p.crew); if (p.crew.bub) { p.crew.bub.style.left = p.el.style.left; p.crew.bub.style.top = parseFloat(p.el.style.top) - 26 + 'px'; p.crew.bub.style.display = vis ? '' : 'none'; } }
    if (d < p.r && d < bd && !st.lock && free) { bd = d; best = p; }
  }
  near = best; ctl.setAct(best ? best.btn : null);
  const pr = $('#prompt');
  if (best && !best.crew) { pr.textContent = `${best.label} (E)`; pr.classList.remove('hidden'); pr.style.left = best.el.style.left; pr.style.top = parseFloat(best.el.style.top) - 30 + 'px'; } else pr.classList.add('hidden');
}

// ---------- guide arrows: bouncing 3D arrow over the goal + edge arrow when it is off screen ----------
const arrow = new THREE.Group(); scene.add(arrow);
const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), T('#F4A72C')); cone.rotation.x = Math.PI; arrow.add(cone);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 6, 24), T('#F4A72C')); ring.rotation.x = Math.PI / 2; scene.add(ring);
const edge = document.createElement('div'); edge.id = 'edge'; edge.innerHTML = '<span>➜</span>'; document.body.appendChild(edge);
const GOAL = { explore: 'boss', back: 'pc', leave: 'lift' };
function updateGuide(t) {
  const g = !st.lock && !st.pov && POI[GOAL[st.phase]];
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
// boss speech bubble: a puffy burst in the game colours, with a tail redrawn every frame to point at the boss's head
function puffPath(cx, cy, rx, ry) {
  const N = 18; let d = '';
  for (let i = 0; i <= N; i++) {
    const a0 = (i - 0.5) / N * Math.PI * 2, a1 = i / N * Math.PI * 2, k = i % 2 ? 1.16 : 1.0;
    const x = cx + Math.cos(a0) * rx, y = cy + Math.sin(a0) * ry, qx = cx + Math.cos(a1) * rx * k * 1.04, qy = cy + Math.sin(a1) * ry * k * 1.04;
    d += i === 0 ? `M${x.toFixed(1)},${y.toFixed(1)}` : ` Q${qx.toFixed(1)},${qy.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d + 'Z';
}
function burst(text, from = () => boss.position.clone().add(new THREE.Vector3(0, 3.5, 0.2))) {
  return new Promise(res => {
    st.lock = true; ui.sfx.pop(); ui.sfx.good();
    const wrap = document.createElement('div'); wrap.className = 'burst';
    wrap.innerHTML = `<svg width="100%" height="100%"><g class="st"><path class="tl"/><path class="bd"/></g><g class="fl"><path class="tl"/><path class="bd"/></g><g class="sp"></g></svg><div class="who">Mr. Monkey</div><div class="bt">${esc(text)}</div><div class="hint">แตะเพื่อไปต่อ</div>`;
    document.body.appendChild(wrap);
    const bt = wrap.querySelector('.bt'), who = wrap.querySelector('.who'), hint = wrap.querySelector('.hint'), sp = wrap.querySelector('.sp');
    let t0 = performance.now();
    const draw = () => {
      if (!wrap.isConnected) return;
      const W = innerWidth, H = innerHeight, p = from().project(camera);
      const hx = (p.x + 1) / 2 * W, hy = (1 - p.y) / 2 * H;
      const rx = Math.min(170, W * 0.2), ry = Math.min(88, H * 0.2);
      let bx = hx + rx + 50, by = hy - ry - 40;
      if (bx + rx * 1.2 > W - 10) bx = hx - rx - 50;
      bx = Math.min(W - rx * 1.2 - 8, Math.max(rx * 1.2 + 8, bx)); by = Math.min(H - ry * 1.2 - 30, Math.max(ry * 1.25 + 34, by));
      const sc = Math.min(1, (performance.now() - t0) / 250), e = 1 - Math.pow(1 - sc, 3) * Math.cos(sc * 4);
      const R = (v, c) => c + (v - c) * e;
      const body = puffPath(bx, by, rx * e, ry * e);
      // tail: from the bubble towards the head
      const dx = hx - bx, dy = hy - by, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, base = 26;
      const sx = bx + dx / L * rx * 0.55, sy = by + dy / L * ry * 0.55, tipx = R(hx - dx / L * 14, bx), tipy = R(hy - dy / L * 14, by);
      const tail = `M${sx + nx * base},${sy + ny * base} Q${(sx + tipx) / 2 + nx * 8},${(sy + tipy) / 2 + ny * 8} ${tipx},${tipy} Q${(sx + tipx) / 2 - nx * 2},${(sy + tipy) / 2 - ny * 2} ${sx - nx * base * 0.6},${sy - ny * base * 0.6}Z`;
      wrap.querySelectorAll('.tl').forEach(el => el.setAttribute('d', tail)); wrap.querySelectorAll('.bd').forEach(el => el.setAttribute('d', body));
      sp.innerHTML = [[-1.25, -0.9], [1.28, -0.75], [1.2, 0.95]].map(([kx, ky], i) => `<text x="${bx + rx * kx}" y="${by + ry * ky}" class="spark" style="animation-delay:${i * 0.2}s">${i === 1 ? '!' : '✦'}</text>`).join('');
      Object.assign(bt.style, { left: (bx - rx * 0.78) + 'px', top: (by - ry * 0.62) + 'px', width: rx * 1.56 + 'px', height: ry * 1.24 + 'px', opacity: sc });
      Object.assign(who.style, { left: (bx - rx * 0.55) + 'px', top: (by - ry * 1.18 - 6) + 'px', opacity: sc });
      Object.assign(hint.style, { left: (bx - 60) + 'px', top: (by + ry * 1.15 + 6) + 'px' });
      requestAnimationFrame(draw);
    };
    draw();
    setTimeout(() => { const done = () => { wrap.remove(); removeEventListener('pointerdown', done, true); removeEventListener('keydown', done, true); st.lock = false; res(); }; addEventListener('pointerdown', done, true); addEventListener('keydown', done, true); }, 700);
  });
}

// ---------- loop ----------
const clock = new THREE.Clock(); let typing = 0;
(function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  const moving = move(dt);
  animateCapy(player, dt, moving, t); ui.sfx.walking(dt, moving);   /* 28 Nov footsteps */
  const air = player.position.y > 0.01; player.userData.body.scale.y *= air ? 1.06 : 1;
  animateMonkey(boss, dt, t, st.flex ? 1 : 0.2);
  if (st.focus === 'boss' || Math.hypot(player.position.x - boss.position.x, player.position.z - boss.position.z) < 6) { const want = Math.atan2(player.position.x - boss.position.x, player.position.z - boss.position.z); let dd = want - boss.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); boss.rotation.y += dd * Math.min(1, dt * 3); }
  CREW.forEach(c => { animateCritter(c.obj, dt, t); const d = Math.hypot(player.position.x - c.obj.position.x, player.position.z - c.obj.position.z); const want = d < 3 ? Math.atan2(player.position.x - c.obj.position.x, player.position.z - c.obj.position.z) : c.ry0; let dd = want - c.obj.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); c.obj.rotation.y += dd * Math.min(1, dt * 4); });
  balloons.forEach((b, i) => { b.position.y = b.userData.base + Math.sin(t * 1.5 + i) * 0.06; });
  deskTicks.forEach(f => f(t));
  typing = Math.max(0, typing - dt);
  paws.children.forEach(p => { p.position.y = AD.y + 0.1 + (typing > 0 ? Math.max(0, Math.sin(t * 22 + p.userData.s * 1.6)) * 0.03 : 0); });
  updateCam(dt); updateGuide(t); if (window.__camO) { camera.position.set(...window.__camO[0]); camera.lookAt(...window.__camO[1]); } renderer.render(scene, camera); project();
  if (st.pov) placeScreen();
  requestAnimationFrame(loop);
})();

// ---------- cast ----------
const meImg = mood => portrait({ kapi: true }, { side: 'L', mood });
const bossImg = mood => portrait({ kapi: true }, { side: 'R', mood, build: makeBaboon, key: 'baboon' });
const setMe = () => ui.setCast('me', { name: st.name, color: '#3F86A3', img: meImg, side: 'L', pitch: 1.25, size: 0.68 });
setMe(); ui.setCast('boss', { name: 'Mr. Monkey', color: '#4E8FA8', img: bossImg, side: 'R', pitch: 0.62 });
['neutral', 'happy', 'think', 'surprised', 'worried'].forEach(m => { meImg(m); bossImg(m); });

// ---------- chat panel (message from the boss) ----------
const chat = document.createElement('div'); chat.id = 'chat'; chat.innerHTML = `<div class="ch"><span>แชท · Mr. Monkey</span><span>●</span></div><div class="msgs"></div><div class="reply"></div>`; document.body.appendChild(chat);
const chatMsg = (txt, out) => { const m = document.createElement('div'); m.className = 'm ' + (out ? 'out' : 'in'); m.innerHTML = `${esc(txt)}<small>${new Date().toTimeString().slice(0, 5)}</small>`; chat.querySelector('.msgs').appendChild(m); ui.sfx[out ? 'click' : 'pop'](); };
function chatFlow(msgs, reply) {
  return new Promise(res => {
    chat.querySelector('.msgs').innerHTML = ''; chat.querySelector('.reply').innerHTML = ''; chat.classList.add('show');
    msgs.forEach((m, i) => setTimeout(() => chatMsg(m), 400 + i * 900));
    setTimeout(() => {
      const b = document.createElement('button'); b.className = 'green'; b.textContent = reply; chat.querySelector('.reply').appendChild(b);
      b.onclick = () => { b.remove(); chatMsg(reply, true); setTimeout(() => { chat.classList.remove('show'); res(); }, 1100); };
    }, 400 + msgs.length * 900);
  });
}

// ---------- story ----------
async function talkBoss() {
  if (st.phase === 'explore') return briefing();
  st.flex = true;
  await ui.say([{ who: 'boss', text: st.phase === 'leave' ? 'ไปได้เลย! ลิฟต์อยู่ทางซ้ายสุด ชาวบ้านรอเราอยู่ ฮึบ!' : 'อีเมลอยู่ในแล็ปท็อปที่โต๊ะของคุณนะ กลับไปอ่านให้ละเอียด', mood: 'happy', cam: 'boss' }]);
  st.flex = false;
}
async function briefing() {
  st.phase = 'brief'; mark('boss', false); ui.quest(null); log('boss_reached');
  st.flex = true;
  await ui.say([
    { who: 'boss', text: 'อ้า มาแล้วเหรอ เจ้าหน้าที่ใหม่! ผมคือ Mr. Monkey หัวหน้าของ Anti-Fraud Org', mood: 'happy', emo: '!', cam: 'boss' },
    { who: 'me', text: `สวัสดีหัวหน้า! ฉันชื่อ${st.name} พร้อมลุยแล้ว!`, mood: 'happy' },
    { fn: () => { st.flex = false; } },
    { who: 'boss', text: 'ดี! แต่งานของเราไม่ได้ใช้แค่กล้ามนะ... ต้องใช้สมองกับการอ่านด้วย', mood: 'think' },
    { who: 'boss', text: 'ภารกิจแรกของคุณอยู่ในอีเมล ผมส่งไปที่แล็ปท็อปบนโต๊ะของคุณแล้ว กลับไปอ่านให้ละเอียดเลย', emo: '!' },
    { who: 'me', text: 'รับทราบ!', mood: 'surprised' },
  ]);
  st.phase = 'back'; ctl.show(true);
  ui.quest('ภารกิจ', 'ตามลูกศรกลับไปที่<b>โต๊ะของฉัน</b> แล้วเปิดแล็ปท็อป');
  mark('pc', true);
}

const TASKS = [
  { t: 'อ่านอีเมลภารกิจ', d: 'อ่านแฟ้มภารกิจจากหัวหน้าให้จบ', p: 0 },
  { t: 'ตั้งเป้าหมายการอ่าน', d: 'ภารกิจนี้ เราต้องอ่านเพื่ออะไร?', p: 0 },
  { t: 'รับสมุดคู่มือ', d: 'ดาวน์โหลดสมุดคู่มือคาปิบาเรียน', p: 0 },
  { t: 'ออกเดินทาง', d: 'ไปหมู่บ้านบึงคาปี้', p: 0 },
];
const NEWS = `<div class="news"><div class="mast">คาปี้รายวัน</div><div class="date"><span>ฉบับเช้า</span><span>ราคา 5 บาท</span></div>
  <div class="hd">สายลวงระบาด! ชาวบึงคาปี้รับโทรศัพท์ปริศนาเพียบ</div>
  <p>ช่วงสัปดาห์ที่ผ่านมา ผู้สูงอายุในหมู่บ้านบึงคาปี้หลายคนได้รับโทรศัพท์จากคนที่อ้างว่าเป็นเจ้าหน้าที่ธนาคาร บางคนถูกขอรหัสผ่านและข้อมูลส่วนตัว</p>
  <p>ผู้ใหญ่บ้านฝากเตือนว่า อย่าเพิ่งเชื่อ ให้ตรวจสอบก่อนทุกครั้ง</p></div>`;
const GUIDE = `<div class="steps"><div><b>1. หั่นคำถาม</b>แตะคำในเครื่องหมายคำพูด</div><div><b>2. อ่านทีละท่อน</b>เปิดโหมดหั่นท่อน</div><div><b>3. เทียบให้ครบทุกคำ</b>เจอคำเดียวยังไม่พอ ต้องตรงกันทั้งวลี</div></div>
  <p>ป้ายท่อน: <span class="tag t-event">เหตุการณ์</span> <span class="tag t-key">ข้อมูลสำคัญ</span> <span class="tag t-opinion">ความคิดเห็น</span> <span class="tag t-advice">คำแนะนำ</span></p>`;

let pcui = null, screenEl = null;
const corners = [[-0.4, 0.24], [0.4, 0.24], [-0.4, -0.24], [0.4, -0.24]].map(([x, y]) => new THREE.Vector3(x, y, 0));
function placeScreen() {
  if (!screenEl) return;
  scr.updateMatrixWorld(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  corners.forEach(c => { const p = c.clone().applyMatrix4(scr.matrixWorld).project(camera); const x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  y1 += (y1 - y0) * 0.24;
  Object.assign(screenEl.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
}
const todoHTML = () => TASKS.map(k => `<div class="task"><div class="hd"><span class="ck">${k.p >= 1 ? '✓' : ''}</span>${k.t}</div><div class="bd"><span>${k.d}</span><span class="chip"><b>${Math.round(k.p * 100)}</b>/100</span></div></div>`).join('');
async function openComputer() {
  if (st.phase === 'leave') { ui.say([{ who: 'me', text: 'อ่านครบแล้ว ได้เวลาออกเดินทาง!', mood: 'happy' }]); return; }
  if (st.phase === 'explore') { ui.say([{ who: 'me', text: 'หัวหน้าเรียกอยู่ ไปห้องหัวหน้าก่อนดีกว่า', mood: 'think' }]); return; }
  st.lock = true; mark('pc', false); ui.quest(null); ctl.show(false); log('pc_open');
  await ui.wipeIn();
  st.pov = true; applyView(); paws.visible = true; player.visible = false;
  shot(new THREE.Vector3(AD.x, AD.y + 0.6, AD.z + 0.78), new THREE.Vector3(AD.x, AD.y + 0.3, AD.z - 0.3), 60);
  pcui = document.createElement('div'); pcui.id = 'pcui';
  pcui.innerHTML = `<div class="todo"><h2>TO DO</h2><div class="tabs"><div class="on">ภารกิจ</div><div>พิเศษ</div></div><div class="list"></div>
     <div class="dock"><button data-d="id">บัตร</button><button data-d="todo" class="on">งาน<span class="badge">4</span></button><button data-d="book">คู่มือ</button><button data-d="set">ตั้งค่า</button></div></div>
     <div class="screen"></div><div class="meter"><span class="lb">อ่านแล้ว</span><div class="bar"><i></i></div></div>`;
  document.body.appendChild(pcui);
  screenEl = pcui.querySelector('.screen'); const list = pcui.querySelector('.list'), meter = pcui.querySelector('.meter i'), badge = pcui.querySelector('.badge');
  const draw = () => { list.innerHTML = todoHTML(); badge.textContent = TASKS.filter(k => k.p < 1).length; };
  draw();
  pcui.querySelectorAll('.dock button').forEach(b => b.onclick = () => {
    ui.sfx.click();
    if (b.dataset.d === 'book') { if (TASKS[2].p >= 1) ui.modal(`<h2>สมุดคู่มือคาปิบาเรียน</h2>${GUIDE}`, [{ t: 'ปิด', c: 'green' }]); else ui.toast('ยังไม่ได้ดาวน์โหลดสมุดคู่มือ'); }
    if (b.dataset.d === 'id') ui.modal(`<h2>บัตรเจ้าหน้าที่</h2><div class="idcard"><div class="ph"><img src="${meImg('happy')}" alt=""></div><div><div class="f">ชื่อ</div><div class="v">${esc(st.name)}</div><div class="f">ตำแหน่ง</div><div class="v">เจ้าหน้าที่ภาคสนาม (นักอ่านรู้ทัน)</div></div></div>`, [{ t: 'ปิด' }]);
    if (b.dataset.d === 'set') ui.openSettings();
  });
  await ui.wipeOut();
  const win = screenEl; const tEmail = performance.now(); let scrollMax = 0;
  const kick = () => { typing = 0.35; };
  function page1(back) {
    win.onscroll = null;
    win.innerHTML = `<div class="mail"><div class="from">จาก: Mr. Monkey (หัวหน้า) · ถึง: ${esc(st.name)}</div><b>เรื่อง: แฟ้มภารกิจ #001 หมู่บ้านบึงคาปี้</b></div>
      <dl class="file">
        <dt>สถานที่</dt><dd class="line">หมู่บ้านบึงคาปี้</dd>
        <dt>ข้อมูลหมู่บ้าน</dt><dd class="line">ผู้อยู่อาศัยกว่า 70% เป็นผู้สูงอายุ</dd>
        <dt>ปัญหา</dt><dd class="line">ช่วงนี้มีสายโทรศัพท์แปลก ๆ และข้อความหลอกลวงเข้ามาในหมู่บ้านบ่อย ๆ (ดูข่าวแนบ)</dd>
        <dt>ภารกิจ</dt><dd class="line">ให้ความรู้เรื่องข้อมูลส่วนตัว เสริมความปลอดภัย และสอนให้ทุกคนรู้ทันการโกง</dd>
        <dt>วิธีทำงาน</dt><dd class="line" id="keyline">ชาวบ้านแต่ละคนรู้ข้อมูลกันคนละชิ้น เราต้องเดินไปคุยกับทุกคน อ่านให้ละเอียด แล้วหาให้ได้ว่าใครพูดอะไร โดยคำต้องตรงกันทุกคำ</dd>
      </dl>${NEWS}<div style="display:flex;justify-content:flex-end"><button class="green" id="readDone">${back ? 'กลับไปตอบคำถาม' : 'อ่านจบแล้ว'}</button></div>`;
    const upd = () => { kick(); const max = win.scrollHeight - win.clientHeight; const f = max <= 4 ? 1 : Math.min(1, win.scrollTop / max); scrollMax = Math.max(scrollMax, f); if (!back) { TASKS[0].p = Math.max(TASKS[0].p, f); draw(); } meter.style.width = Math.round(scrollMax * 100) + '%'; };
    win.scrollTop = 0; win.onscroll = upd; upd();
    if (back) { const k = win.querySelector('#keyline'); k.classList.add('hint'); setTimeout(() => k.scrollIntoView({ block: 'center' }), 50); }
    win.querySelector('#readDone').onclick = () => { ui.sfx.click(); if (!back) { TASKS[0].p = 1; draw(); log('email_done', { read_s: Math.round((performance.now() - tEmail) / 100) / 10, scroll_max: Math.round(scrollMax * 100) }); } page2(); };
  }
  let tries = 0; const wrongs = [];
  function page2() {
    win.onscroll = null; win.scrollTop = 0; kick();
    win.innerHTML = `<h3>ตั้งเป้าหมายการอ่านของฉัน</h3><p style="margin:0">ภารกิจนี้ เราต้องอ่านเพื่ออะไร? คำตอบอยู่ในอีเมลของหัวหน้า</p>
      <div class="opts"><button data-o="0">อ่านให้เร็วที่สุด จะได้ทำภารกิจเสร็จไว ๆ</button><button data-o="1">หาให้ได้ว่าใครพูดอะไร โดยคำต้องตรงกันทุกคำ</button><button data-o="2">จำทุกอย่างที่ทุกคนพูดให้ได้หมด</button></div>
      <div class="fb hidden"></div><div style="display:flex;justify-content:space-between;margin-top:8px"><button class="ghost" id="back">กลับไปดูอีเมล</button><span id="slot"></span></div>`;
    const fb = win.querySelector('.fb');
    win.querySelector('#back').onclick = () => { ui.sfx.click(); page1(true); };
    win.querySelectorAll('.opts button').forEach(btn => btn.onclick = () => {
      tries++; kick();
      if (btn.dataset.o === '1') {
        ui.sfx.good(); btn.classList.add('ok'); win.querySelectorAll('.opts button').forEach(x => x.disabled = true);
        fb.innerHTML = '<b>ใช่เลย!</b> หัวข้อ "วิธีทำงาน" เขียนไว้ว่า <mark>หาให้ได้ว่าใครพูดอะไร โดยคำต้องตรงกันทุกคำ</mark> นี่คือเป้าหมายการอ่านของเรา';
        fb.classList.remove('hidden'); TASKS[1].p = 1; draw(); log('goal_done', { attempts: tries, wrong: wrongs.join('|') });
        win.querySelector('#slot').outerHTML = '<button class="green" id="next">ต่อไป</button>';
        win.querySelector('#next').onclick = () => { ui.sfx.click(); page3(); };
      } else {
        ui.sfx.bad(); btn.classList.add('no'); btn.disabled = true; wrongs.push(btn.dataset.o); TASKS[1].p = Math.min(0.66, tries / 3); draw();
        fb.innerHTML = tries === 1 ? 'ยังไม่ใช่ ลองกด <b>กลับไปดูอีเมล</b> แล้วอ่านหัวข้อ "วิธีทำงาน" อีกครั้ง' : 'กลับไปดูอีเมล บรรทัดที่ไฮไลต์ไว้คือคำตอบนะ';
        fb.classList.remove('hidden');
      }
    });
  }
  function page3() {
    kick();
    win.innerHTML = `<h3>ไฟล์แนบ: สมุดคู่มือคาปิบาเรียน</h3><p style="margin:0">วิธีหาข้อมูลให้ตรงทุกคำ 3 ขั้น ใช้ได้ทุกภารกิจ</p>${GUIDE}
      <div style="display:flex;justify-content:flex-end"><button class="green" id="dl">ดาวน์โหลดใส่กระเป๋า</button></div>`;
    win.querySelector('#dl').onclick = async () => {
      ui.sfx.click();
      for (let i = 1; i <= 10; i++) { TASKS[2].p = i / 10; draw(); kick(); await new Promise(r => setTimeout(r, 70)); }
      ui.sfx.good(); log('guide_done');
      win.innerHTML = `<h3>เรียบร้อย!</h3><p>เหลืออีก 1 อย่าง: <b>ออกเดินทางไปหมู่บ้านบึงคาปี้</b></p><div style="display:flex;justify-content:flex-end"><button class="green" id="off">ปิดแล็ปท็อป</button></div>`;
      win.querySelector('#off').onclick = finish;
    };
  }
  async function finish() {
    ui.sfx.click(); await ui.wipeIn();
    pcui.remove(); pcui = screenEl = null; st.pov = false; applyView(); paws.visible = false; player.visible = true; camShot = null;
    player.position.set(ME.x, 0, ME.z); player.rotation.y = 0;
    await ui.wipeOut();
    await ui.say([{ who: 'me', text: 'เข้าใจแล้ว! เราต้องไปคุยกับชาวบ้าน แล้วหาให้ได้ว่าใครพูดอะไร แบบตรงกันทุกคำ', mood: 'think', emo: '!' }]);
    shot(new THREE.Vector3(BOSS.x + 4.4, 5.6, BOSS.z + 7.9), new THREE.Vector3(BOSS.x + 2.4, 1.4, BOSS.z + 0.5), 2.0);
    await new Promise(r => setTimeout(r, 1200));
    await burst('อ่านครบแล้วใช่ไหม? เยี่ยม! ไปที่ลิฟต์ได้เลย ฮึบ!');
    camShot = null;
    st.phase = 'leave'; $('#hud-tr').classList.remove('hidden');
    ui.quest('ภารกิจ', 'ตามลูกศรไปที่<b>ลิฟต์</b> แล้วออกเดินทาง'); ctl.show(true); mark('lift', true);
  }
  page1(false);
}
async function leave() {
  if (st.phase !== 'leave') { await ui.say([{ who: 'me', text: st.phase === 'explore' ? 'หัวหน้าเรียกอยู่ ต้องไปห้องหัวหน้าก่อน!' : 'ยังไม่ได้อ่านอีเมลภารกิจในแล็ปท็อปเลย', mood: 'worried', emo: '?' }]); return; }
  st.lock = true; st.phase = 'end'; mark('lift', false); ui.quest(null); ctl.show(false); TASKS[3].p = 1;
  await ui.say([{ who: 'me', text: 'หมู่บ้านบึงคาปี้ รอก่อนนะ!', mood: 'happy' }]);
  st.lock = true; log('scene_end'); saveLog(); saveProgress();
  await ui.wipeIn();
  location.href = 'bus.html';
}
function saveLog() { try { const a = JSON.parse(localStorage.getItem('kapi_logs') || '[]'); const E = { ...LOG, name: st.name, total_s: Math.round((performance.now() - LOG.t0) / 100) / 10 }; a.push(E); track(E);; localStorage.setItem('kapi_logs', JSON.stringify(a.slice(-50))); } catch (e) { } }
function saveProgress() { try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); p.s1 = true; localStorage.setItem('kapi_progress', JSON.stringify(p)); } catch (e) { } }
$('#bookBtn').style.display = 'none';   // the guidebook opens once the first game starts
resetBook();
$('#bookBtn').onclick = () => { if (!st.lock) ui.modal(`<h2>สมุดคู่มือคาปิบาเรียน</h2>${GUIDE}`, [{ t: 'ปิด', c: 'green' }]); };
$('#setBtn').onclick = () => { if (!st.lock) ui.openSettings(); };

async function intro() {
  st.phase = 'intro';
  // round 7: open on a close-up of Kapi's desk, the phone rings with a new case
  camera.position.set(AD.x + 1.0, AD.y + 1.05, AD.z + 1.45); lookCur.set(AD.x - 0.15, AD.y + 0.2, AD.z - 0.25); camera.lookAt(lookCur);
  shot(new THREE.Vector3(AD.x + 0.8, AD.y + 0.9, AD.z + 1.25), new THREE.Vector3(AD.x - 0.25, AD.y + 0.18, AD.z - 0.25), 0.5);
  await ui.wipeOut();
  ringing = true; ui.sfx.ringing(true); const rg = null;
  $('#vn').classList.add('clear'); await ui.say([{ text: 'กริ๊งงง! โทรศัพท์บนโต๊ะดังไม่หยุด... เคสใหม่เข้ามาอีกแล้ว' }]); $('#vn').classList.remove('clear');
  ui.sfx.ringing(false); ringing = false;
  shot(new THREE.Vector3(2.4, 2.4, -0.7), new THREE.Vector3(2.4, 2.2, Z0), 2.4);
  await new Promise(r => setTimeout(r, 900));
  await ui.say([{ text: 'Anti-Fraud Org องค์กรที่ช่วยเสริมความปลอดภัย ป้องกันการโกง และสอนทุกคนให้รู้ทันกลลวง' }]);
  shot(new THREE.Vector3(ME.x - 1.0, 4.2, ME.z + 4.4), new THREE.Vector3(ME.x, 0.9, ME.z - 0.6), 1.3);
  await new Promise(r => setTimeout(r, 2400));
  await ui.say([{ text: 'และนี่คือเรา... เจ้าหน้าที่คาปิบาร่าคนใหม่ล่าสุดของ Anti-Fraud Org!' }]);
  await ui.modal(`<h2>บัตรเจ้าหน้าที่</h2><div class="idcard"><div class="ph"><img src="${meImg('happy')}" alt="ภาพเจ้าหน้าที่คาปิบาร่า"></div><div>
      <div class="f">ชื่อเจ้าหน้าที่</div><input id="nm" maxlength="14" value="${esc(st.name)}" aria-label="ชื่อเจ้าหน้าที่">
      <div class="f" style="margin-top:6px">ตำแหน่ง</div><div class="v">เจ้าหน้าที่ภาคสนาม (นักอ่านรู้ทัน)</div>
      <div class="f">อุปกรณ์</div><div class="v">ปากกาไฮไลต์วิเศษ</div></div></div>`,
    [{ t: 'ยืนยันตัวตน', c: 'green', keep: true, fn: (b, close) => { const val = b.querySelector('#nm').value.trim(); st.name = val || 'คาปี้'; try { localStorage.setItem('kapi_name', st.name); } catch (e) { } close(); } }]);
  setMe(); log('id_done');
  st.lock = true;
  shot(new THREE.Vector3(BOSS.x + 4.4, 5.6, BOSS.z + 7.9), new THREE.Vector3(BOSS.x + 2.4, 1.4, BOSS.z + 0.5), 2.0);
  await new Promise(r => setTimeout(r, 1500));
  await burst('เจ้าหน้าที่ใหม่! เข้ามาที่ห้องผมหน่อย มีภารกิจด่วน!');
  await ui.say([{ who: 'me', text: 'หัวหน้าเรียกแล้ว! ไปเลย', mood: 'surprised', emo: '!' }]);
  camShot = null; st.lock = false; st.phase = 'explore'; ctl.show(true); $('#hud-tr').classList.remove('hidden');
  ui.quest('ภารกิจ', 'ตามลูกศรไปที่<b>ห้องหัวหน้า</b> ทักทายเพื่อนร่วมงานระหว่างทางได้นะ');
  mark('boss', true);
}
try { ui.quest.face = bossImg('happy'); } catch (e) { }
window.__s1 = { st, POI, player, ui, boss, LOG, CREW, camera, scene, THREE };

// ---------- start: loading screen waits for a tap (also unlocks sound) ----------
$('#loading .bar i').style.width = '100%';
$('#ldtxt').textContent = 'แตะเพื่อเริ่ม';
$('#loading').classList.add('ready');
// developer jumps (?jump=boss | pc | lift)
async function devJump(j) {
  st.lock = false; $('#hud-tr').classList.remove('hidden');
  if (j === 'boss') { st.phase = 'explore'; player.position.set(BOSS.x + 1.6, 0, BOSS.z + 2.2); await ui.wipeOut(); return briefing(); }
  if (j === 'pc') { st.phase = 'back'; await ui.wipeOut(); return openComputer(); }
  if (j === 'lift') { st.phase = 'leave'; await ui.wipeOut(); return leave(); }
  intro();
}
devPanel();
$('#loading').addEventListener('click', () => { $('#loading').remove(); ui.sfx.music('opening'); JUMP ? devJump(JUMP) : intro(); }, { once: true });
