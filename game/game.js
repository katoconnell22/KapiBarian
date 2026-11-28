import * as THREE from 'three';
import { PAL, preload, loadCapy, place, makeCapy, animateCapy, hat, path, steam, signBoard, makeOutline, colliders, animated } from './world.js';
import { SPEECH, QUESTIONS, CARDS, RULES } from './data.js';

// ================= renderer / scene =================
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
const BG = new THREE.Color('#F6E3C4');
scene.background = BG; scene.fog = new THREE.Fog(BG, 38, 70);
const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 140);
camera.layers.enable(1);
const outline = makeOutline(renderer);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); outline.setSize(w, h, renderer.getPixelRatio()); }
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight('#FFF6E6', '#9CC765', 1.6));
const sun = new THREE.DirectionalLight('#FFE6C2', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// ================= load =================
const F = n => `assets/fantasy/${n}.glb`, S = n => `assets/suburban/${n}.glb`, FO = n => `assets/forest/${n}.glb`, FD = n => `assets/food/${n}.glb`;
const LIST = [
  ...['stall-red', 'stall-green', 'stall-bench', 'stall-stool', 'cart', 'lantern', 'fountain-round', 'watermill', 'tree', 'tree-high', 'tree-crooked', 'tree-high-round', 'hedge', 'hedge-large', 'fence', 'rock-large', 'rock-small', 'banner-red', 'banner-green'].map(F),
  ...['building-type-a', 'building-type-c', 'building-type-f', 'building-type-g', 'building-type-k', 'building-type-n', 'building-type-r', 'tree-large', 'planter'].map(S),
  ...['tree', 'tree-high', 'bridge', 'rocks-low', 'rocks-high', 'stones', 'plant', 'patch-grass', 'building-roof', 'flag'].map(FO),
  'assets/car/van.glb',
  ...['orange', 'lemon', 'pumpkin', 'watermelon', 'cabbage', 'fish', 'bread', 'barrel', 'apple', 'ice-cream-cup', 'carrot', 'pear', 'pineapple', 'corn'].map(FD),
];
const ldBar = document.querySelector('#loading .bar i');
await loadCapy();
await preload(LIST, p => ldBar.style.width = (p * 100) + '%');

// ================= build village =================
const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ color: '#A3CB6A', roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
for (let i = 0; i < 40; i++) {
  const r = 1 + rng() * 2.5, a = rng() * 6.28, d = 4 + rng() * 30;
  const p = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshStandardMaterial({ color: rng() > .5 ? '#94BF5C' : '#AED277', roughness: 1 }));
  p.rotation.x = -Math.PI / 2; p.position.set(Math.cos(a) * d, 0.005, Math.sin(a) * d); p.receiveShadow = true; scene.add(p);
}
// paths
path(scene, [[2, 19], [1.2, 13], [0.4, 8], [0, 4]], 2.0);
path(scene, [[0, -3.5], [0.2, -6], [0, -8]], 2.0);
path(scene, [[-6, -7.4], [0, -7.6], [6, -7.4]], 1.6);
path(scene, [[3.4, 1], [6.5, 1.4], [9.5, 1.8]], 1.6);
path(scene, [[-3.4, 1], [-7, 0], [-11, -1.6], [-17, -2], [-19, -1.2]], 1.6);
path(scene, [[0.8, 10], [-3.5, 10.6], [-7, 10.4]], 1.5);
// hot spring
place(scene, F('fountain-round'), { s: [2.6, 1.4, 2.6], col: 2.7 });
const water = new THREE.Mesh(new THREE.CircleGeometry(2.15, 40), new THREE.MeshStandardMaterial({ color: '#7FD3C8', roughness: 0.35, transparent: true, opacity: 0.92 }));
water.rotation.x = -Math.PI / 2; water.position.y = 0.3; scene.add(water);
animated.push(t => { water.material.color.setHSL(0.47, 0.5, 0.66 + Math.sin(t * 1.5) * 0.015); });
steam(scene, 0, 0, 1.8);
[[2.9, -1.6, 0.7], [-2.6, -2.2, 0.8], [-3.1, 1.1, 0.6], [3.1, 1.6, 0.55], [0.4, -3.2, 0.7]].forEach(([x, z, s]) => place(scene, FO('stones'), { x, z, s: s * 1.4, ry: rng() * 6 }));
place(scene, FO('building-roof'), { x: 5.4, z: -3.6, s: 2.6, ry: -0.5, col: 1.6, tex: 'roof' });
signBoard(scene, 'บ่อน้ำร้อนบึงคาปี้', 3.8, 2.3, 3.4, -0.5, 2.6);
const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2, 8), new THREE.MeshStandardMaterial({ color: PAL.caramel }));
signPost.position.set(3.8, 1, 3.38); signPost.castShadow = true; scene.add(signPost); colliders.push({ x: 3.8, z: 3.4, r: 0.4 });
[[-2.6, 4.2], [2.6, 4.6], [-4, -1], [4.2, 0.6]].forEach(([x, z]) => place(scene, F('lantern'), { x, z, s: 1.3, col: 0.3 }));
// market (north)
place(scene, F('stall-red'), { x: -4.2, z: -10.2, s: 2.3, col: 1.4 });
place(scene, F('stall-green'), { x: 0, z: -10.6, s: 2.3, col: 1.4 });
place(scene, F('stall-red'), { x: 4.2, z: -10.2, s: 2.3, col: 1.4, tex: 'yellow' });
const fy = 0.92;
[['watermelon', -4.7, .9], ['pumpkin', -3.7, .9], ['orange', -0.6, 1.6], ['lemon', 0, 1.6], ['orange', 0.5, 1.6], ['apple', 0.2, 1.5], ['cabbage', 3.7, 1], ['carrot', 4.4, 1.3], ['corn', 4.9, 1.3], ['fish', -4.3, 1.1]].forEach(([n, x, s], i) => place(scene, FD(n), { x, z: -10.2 + (i % 2) * 0.25, y: fy, s, ry: rng() * 6, noShadow: true }));
place(scene, FD('barrel'), { x: -6.3, z: -9.4, s: 1.2, col: 0.5 });
place(scene, FD('barrel'), { x: 6.4, z: -9.6, s: 1.1, col: 0.5 });
place(scene, F('cart'), { x: 7.6, z: -7.2, s: 1.6, ry: 0.6, col: 1 });
place(scene, F('banner-red'), { x: -2.2, z: -11.4, s: 2 });
place(scene, F('banner-green'), { x: 2.2, z: -11.4, s: 2 });
signBoard(scene, 'ตลาดเช้า', 0, 3.6, -11.5, 0, 2);
place(scene, F('stall-bench'), { x: -1.8, z: -6.2, s: 2, ry: Math.PI / 2 });
// houses
const H = (n, x, z, ry, tex) => place(scene, S(n), { x, z, ry, s: 3.3, col: 2.3, tex });
H('building-type-f', 13, 2.4, -Math.PI / 2, 'red');
H('building-type-a', 12.5, -6.5, -Math.PI / 2.4, 'orange');
H('building-type-k', 11.5, 10, -Math.PI / 1.6, 'yellow');
H('building-type-c', -8.5, -14.5, 0.3, 'orange');
H('building-type-g', 10, -15, -0.4, 'red');
H('building-type-n', -23, 9, Math.PI / 2, 'yellow');
H('building-type-r', 17, -1, -Math.PI / 2, 'yellow');
place(scene, F('stall-bench'), { x: 10.2, z: 1.2, s: 2, ry: 0 });
place(scene, S('planter'), { x: 9.8, z: 4, s: 3 });
place(scene, F('hedge-large'), { x: 9.2, z: 6.2, s: 2, ry: Math.PI / 2 });
// bank booth (west of entrance)
place(scene, F('stall-green'), { x: -7.5, z: 9.6, s: 2.3, col: 1.4, tex: 'yellow' });
signBoard(scene, 'ธนาคารคาปิไทย', -7.5, 3.4, 8.7, 0, 2.6, '#BFE6E0');
place(scene, FO('flag'), { x: -9.6, z: 10.4, s: 2.2 });
place(scene, F('stall-stool'), { x: -6.2, z: 10.8, s: 2 });
// river + bridge
const river = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 160), new THREE.MeshStandardMaterial({ color: '#5FB4C9', roughness: 0.4 }));
river.rotation.x = -Math.PI / 2; river.position.set(-14, 0.02, 0); river.receiveShadow = true; scene.add(river);
[-16.2, -11.8].forEach(x => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 160), new THREE.MeshStandardMaterial({ color: '#C9A16C', roughness: 1 })); b.rotation.x = -Math.PI / 2; b.position.set(x, 0.025, 0); scene.add(b); });
place(scene, FO('bridge'), { x: -14, z: -2, s: [5.2, 1, 3.6] });
place(scene, F('watermill'), { x: -11.6, z: -12, s: 1.6, ry: Math.PI / 2 });
// bingsu's tree spot (west bank)
place(scene, F('tree-high-round'), { x: -20.5, z: -3.2, s: 1.9, col: 0.7, tex: 'orange' });
place(scene, FO('rocks-low'), { x: -21.5, z: 0.5, s: 1.3, col: 0.7 });
place(scene, F('stall-bench'), { x: -19.2, z: -2.6, s: 2, ry: Math.PI / 2 });
// entrance + van
const van = place(scene, 'assets/car/van.glb', { x: 3.6, z: 18.5, s: 1.25, ry: Math.PI * 0.95, col: 1.6 });
signBoard(scene, 'Anti-Fraud Org', 3.6, 1.95, 17.5, Math.PI * 0.95 + Math.PI, 1.6, '#F4A72C');
// fences / hedges / props
for (let i = 0; i < 6; i++) place(scene, F('fence'), { x: 6.5 + i, z: 6.8, s: 1.6, ry: Math.PI / 2 });
for (let i = 0; i < 5; i++) place(scene, F('hedge'), { x: -4 - i, z: -4.8, s: 2, ry: Math.PI / 2 });
[[6, 12], [-3, 15], [-10, 3], [7, -3], [-6, -11], [14, -10], [-18, 6], [-19, -8]].forEach(([x, z]) => place(scene, FO('plant'), { x, z, s: 2.2, ry: rng() * 6 }));
[[-5, 14], [8, 9], [-9, -6], [5, -14], [15, 6], [-21, 4]].forEach(([x, z]) => place(scene, FO('patch-grass'), { x, z, s: 2, ry: rng() * 6 }));
[[-4.5, 16.5, 1.4], [16, 14, 1.3], [-6, -17, 1.6]].forEach(([x, z, s]) => place(scene, F('rock-large'), { x, z, s, ry: rng() * 6, col: s }));
// trees: village + ring
const TREES = [[F('tree'), 1.3], [F('tree-high'), 1.2], [F('tree-crooked'), 1.3], [F('tree-high-round'), 1.5], [FO('tree'), 1.7], [FO('tree-high'), 1.6], [S('tree-large'), 4]];
const TEX = [undefined, 'orange', 'red', 'yellow', 'orange'];
const tree = (x, z) => { const [p, s] = TREES[Math.floor(rng() * TREES.length)]; place(scene, p, { x, z, s: s * (0.85 + rng() * 0.4), ry: rng() * 6, col: 0.45, tex: TEX[Math.floor(rng() * TEX.length)] }); };
[[-6, 4], [6, -1.5], [-9, -9], [8, -11], [-3, 7], [15, -5], [7, 15], [-12, 14], [14, 17], [-9, 18], [11, 13], [-19, 12], [-23, -6], [-20, -12], [17, 8], [3, -16], [-2, -17], [19, -11]].forEach(([x, z]) => tree(x, z));
for (let i = 0; i < 90; i++) { const a = rng() * Math.PI * 2, d = 27 + rng() * 14; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x + 14) < 3) continue; tree(x, z); }

// ================= characters =================
const look = {
  player: {},
  yuzu: { polo: PAL.sakura, trim: '#C96E8C', collar: PAL.cream, scarf: '#F7E3C9', scarfDark: '#E6C9A4', scarfLight: '#FFF3E0', hideBag: true, hideCrest: true, scale: 0.95, fur: '#B97B4F' },
  moji: { polo: PAL.pine, trim: '#2B5636', collar: PAL.cream, scarf: '#C98A55', scarfDark: '#9C6638', scarfLight: '#E0AC7A', hideBag: true, hideCrest: true, fur: '#A5703F' },
  manao: { polo: PAL.meadow, trim: '#5E8E37', collar: PAL.cream, scarf: PAL.maple, scarfDark: '#A9452A', scarfLight: '#EE8A66', hideBag: true, hideCrest: true },
  bingsu: { polo: PAL.teal, trim: '#4E9E94', collar: PAL.cream, scarf: PAL.sakura, scarfDark: '#D9839E', scarfLight: '#FBC8D7', bag: PAL.maple, bagLight: '#EE8A66', bagDark: '#A9452A', hideCrest: true, scale: 0.78 },
  barami: { polo: PAL.river, trim: '#1E4D66', collar: '#FFFFFF', scarf: PAL.yuzu, scarfDark: '#C9831A', scarfLight: '#FFCB6B', hideBag: true, hideCrest: true, scale: 1.05 },
};
const NPC = {
  yuzu: { name: 'ยายยูซุ', at: [0.3, 3.7], ry: 0 },
  moji: { name: 'ปู่โมจิ', at: [10.4, 2.6], ry: -0.4, start: [2.2, 4.8] },
  manao: { name: 'แม่มะนาว', at: [0.4, -8.6], ry: 0 },
  bingsu: { name: 'น้องบิงซู', at: [-18.6, -1.0], ry: 0.6 },
  barami: { name: 'พี่บารมี', at: [-7.5, 11.4], ry: 0.2 },
};
const fruit = (n, s, tint) => { const o = place(scene, FD(n), { s, tint }); scene.remove(o); return o; };
for (const [id, n] of Object.entries(NPC)) {
  const c = makeCapy(look[id]);
  const p = n.start ?? n.at;
  c.position.set(p[0], 0, p[1]); c.rotation.y = n.ry; scene.add(c);
  n.obj = c; n.ry0 = n.ry;
}
hat(NPC.yuzu.obj, fruit('orange', 2.0));
hat(NPC.manao.obj, fruit('lemon', 1.8, '#C8F08A'));
const mochi = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: '#FFF8EC', roughness: 0.9 })); mochi.scale.y = 0.7; mochi.castShadow = true;
hat(NPC.moji.obj, mochi, 0.08);
hat(NPC.bingsu.obj, fruit('ice-cream-cup', 1.2));
const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), new THREE.MeshStandardMaterial({ color: '#7A4A26' })); cane.position.set(0.32, 0.35, 0.12); cane.rotation.z = 0.12; NPC.moji.obj.userData.body.add(cane);
// bathers
[[-0.9, -0.6, 0.6], [1.0, 0.4, -2.4]].forEach(([x, z, ry], i) => {
  const c = makeCapy({ polo: PAL.cream, trim: PAL.cream, collar: PAL.cream, hideBag: true, hideCrest: true, hideScarf: true, scale: 0.62 });
  c.position.set(x, -0.3, z); c.rotation.y = ry; scene.add(c);
  hat(c, fruit('orange', 2.0));
  animated.push((t, dt) => { c.position.y = -0.3 + Math.sin(t * 1.3 + i * 2) * 0.03; animateCapy(c, dt, false, t); });
});
const player = makeCapy(look.player);
player.position.set(2.2, 0, 16.5); player.rotation.y = Math.PI; scene.add(player);

// ================= state =================
const st = {
  phase: 'loading', round: 1, read: new Set(), readEver: { 1: new Set(), 2: new Set() }, qi: 0, yuzu: 0, lock: true,
  attempts: 0, hint: 0, tapped: new Set(), picks: new Set(), chunkMode: false, cards: [], log: [], qStart: 0, chunkUsed: false, wrongs: [], tutStep: 0,
  focus: null, startTime: performance.now(),
};
const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const IDS = ['moji', 'manao', 'bingsu', 'barami'];
const TAGC = { 'เหตุการณ์': 't-event', 'ข้อมูลสำคัญ': 't-key', 'ความคิดเห็น': 't-opinion', 'คำแนะนำ': 't-advice' };

// ================= labels / prompt =================
const labels = {};
for (const [id, n] of Object.entries(NPC)) {
  const el = document.createElement('div'); el.className = 'nt';
  el.innerHTML = `<div class="mk hidden"></div><div class="name">${n.name}</div>`;
  $('#labels').appendChild(el); labels[id] = el;
}
function updateMarkers() {
  for (const id of Object.keys(NPC)) {
    const mk = labels[id].querySelector('.mk'); let t = '', cls = 'mk';
    if (st.phase === 'explore') {
      if (id === 'yuzu') { if (st.read.size === 4) { t = '!'; cls += ' glow'; } }
      else if (st.read.has(id)) { t = '✓'; cls += ' done'; } else t = '!';
    } else if (st.phase === 'question') {
      const q = QUESTIONS[st.qi];
      if (st.picks.has(id)) { t = String([...st.picks].indexOf(id) + 1); cls += ' pick'; }
      else if (st.hint >= 3 && q.answers.some(a => a[0] === id)) { t = '?'; cls += ' glow'; }
    }
    mk.className = cls + (t ? '' : ' hidden'); mk.textContent = t;
  }
}
const prompt = $('#prompt');
let nearId = null;
prompt.addEventListener('click', () => nearId && talk(nearId));
const v3 = new THREE.Vector3();
function projectLabels() {
  for (const [id, n] of Object.entries(NPC)) {
    v3.copy(n.obj.position); v3.y += n.obj.userData.height + 0.75; v3.project(camera);
    const el = labels[id];
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
    el.style.display = vis ? '' : 'none';
    el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px';
    if (id === nearId && vis) { prompt.style.left = el.style.left; prompt.style.top = (parseFloat(el.style.top) - 54) + 'px'; }
  }
}

// ================= HUD =================
function hud() {
  $('#hud-tr').classList.remove('hidden'); $('#hud-tl').classList.remove('hidden'); $('#ctl').classList.remove('hidden');
  $('#yzn').textContent = st.yuzu;
  const tl = $('#hud-tl');
  if (st.phase === 'explore') {
    $('#prog').textContent = `รอบ ${st.round} · คุยแล้ว ${st.read.size}/4`;
    tl.innerHTML = `<span class="lbl disp">ภารกิจ</span><div class="q">${st.read.size < 4 ? `เดินไปคุยกับทุกคนรอบหมู่บ้านให้ครบ <b>${st.read.size}/4</b> แล้วกลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน` : 'คุยครบแล้ว! กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน'}</div>`;
  } else if (st.phase === 'question') {
    const q = QUESTIONS[st.qi];
    $('#prog').textContent = `ข้อ ${st.qi + 1}/9`;
    let ask = esc(q.ask);
    q.phrases.forEach((p, i) => { ask = ask.replace(`"${esc(p)}"`, `“<span class="qp${st.tapped.has(i) ? ' on' : ''}${st.hint >= 2 ? ' ul' : ''}" data-i="${i}">${esc(p)}</span>”`); });
    let tip = '';
    if (st.hint >= 2) tip = `<div class="tip">คำใบ้: ${esc(q.h2)}</div>`;
    if (st.hint >= 3) tip += `<div class="tip">${q.h3 ? esc(q.h3) : 'ดูคนที่มีเครื่องหมาย ? ส่องแสงอยู่ แล้วเปิดดูท่อนที่ไฮไลต์ไว้'}</div>`;
    const sub = q.pick ? `<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>เลือกแล้ว ${st.picks.size}/2</span>${st.picks.size === 2 ? '<button class="green" id="submitPick">ส่งคำตอบ</button>' : ''}${st.picks.size ? '<button class="ghost" id="clearPick">เลือกใหม่</button>' : ''}</div>` : '';
    tl.innerHTML = `<span class="lbl disp">ยายถาม · ข้อ ${st.qi + 1}</span><div class="q">${ask}</div>${tip}${sub}`;
    tl.querySelectorAll('.qp').forEach(s => s.addEventListener('click', () => { st.tapped.add(+s.dataset.i); s.classList.add('on'); if (st.tutStep === 1) tutorial(2); }));
    const sp = $('#submitPick'); if (sp) sp.onclick = submitPicks;
    const cp = $('#clearPick'); if (cp) cp.onclick = () => { st.picks.clear(); hud(); updateMarkers(); };
  } else { $('#hud-tl').classList.add('hidden'); }
  updateMarkers();
}
function toast(html, ms = 3500) { const t = $('#toast'); t.innerHTML = html; t.classList.remove('hidden'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), ms); }
function tutorial(step) {
  st.tutStep = step; const t = $('#tut');
  if (!step) { t.classList.add('hidden'); return; }
  const r = $('#hud-tl').getBoundingClientRect();
  t.innerHTML = step === 1 ? '<b class="disp">ขั้นที่ 1</b><br>แตะคำในเครื่องหมายคำพูด ให้กลายเป็นสีเหลือง นี่คือคำที่เราต้องตามหา' :
    '<b class="disp">ขั้นที่ 2</b><br>เดินไปคุยกับแต่ละคน เปิด<b>โหมดหั่นท่อน</b> แล้วไล่หาประโยคที่มีคำเหล่านี้<b>ครบทุกคำ</b> เจอแล้วกด <b>ใช่คนนี้!</b>';
  t.style.left = r.left + 'px'; t.style.top = (r.bottom + 16) + 'px'; t.classList.remove('hidden');
}

// ================= dialogue =================
const dlg = $('#dlg');
let dlgQueue = [], dlgDone = null, dlgCustom = false;
function say(lines, done) { dlgQueue = lines.slice(); dlgDone = done; st.lock = true; nextLine(); }
function nextLine() {
  dlgCustom = false;
  if (!dlgQueue.length) { dlg.classList.add('hidden'); st.lock = false; st.focus = null; const d = dlgDone; dlgDone = null; d && d(); return; }
  const L = dlgQueue.shift();
  if (L.fn) { L.fn(); return nextLine(); }
  const who = dlg.querySelector('.who');
  who.textContent = L.who ? (NPC[L.who]?.name ?? L.who) : 'ผู้บรรยาย';
  who.className = 'who' + (L.who ? '' : ' nar') + (L.bad ? ' bad' : '');
  dlg.querySelector('.body').innerHTML = `<div class="${L.bad ? 'glitch' : ''}">${L.html ?? esc(L.text)}</div>`;
  dlg.querySelector('.row').innerHTML = `<span class="sp">แตะ หรือกด E เพื่อไปต่อ</span><button class="ghost" id="dlgNext">ต่อไป</button>`;
  dlg.querySelector('#dlgNext').onclick = e => { e.stopPropagation(); nextLine(); };
  st.focus = L.cam ?? (L.who && NPC[L.who] ? L.who : st.focus);
  dlg.classList.remove('hidden');
}
dlg.addEventListener('click', e => { if (!dlgCustom && e.target.tagName !== 'BUTTON') nextLine(); });

// speech panel (talking to an informant)
function speechHTML(id) {
  const chunks = SPEECH['R' + st.round][id];
  const q = QUESTIONS[st.qi];
  const hintIdx = st.phase === 'question' && st.hint >= 3 ? q.answers.filter(a => a[0] === id).map(a => a[1]) : [];
  if (!st.chunkMode) return `<p style="margin:0">“${esc(chunks.map(c => c.text).join(' '))}”</p>`;
  return chunks.map((c, i) => `<div class="chunk${hintIdx.includes(i) ? ' hint' : ''}"><div class="n">${i + 1}</div><div><span class="tag ${TAGC[c.tag] || ''}">${esc(c.tag)}</span><div>${esc(c.text)}</div></div></div>`).join('');
}
function openSpeech(id) {
  st.lock = true; st.focus = id; dlgCustom = true;
  const who = dlg.querySelector('.who'); who.textContent = NPC[id].name; who.className = 'who';
  const render = () => {
    dlg.querySelector('.body').innerHTML = speechHTML(id);
    const inQ = st.phase === 'question';
    const picked = st.picks.has(id);
    dlg.querySelector('.row').innerHTML =
      `<button class="teal" id="chunkBtn">โหมดหั่นท่อน: ${st.chunkMode ? 'เปิด' : 'ปิด'}</button><span class="sp"></span>` +
      (inQ ? (picked ? `<button class="ghost" id="unpick">ยกเลิกเลือก</button>` : `<button class="green" id="yes">ใช่คนนี้!</button>`) : '') +
      `<button class="ghost" id="close">${inQ ? 'ไม่ใช่ ไปหาคนอื่น' : 'ปิด'}</button>`;
    dlg.querySelector('#chunkBtn').onclick = () => { st.chunkMode = !st.chunkMode; if (st.chunkMode) st.chunkUsed = true; render(); };
    dlg.querySelector('#close').onclick = () => { closeDlg(); };
    const y = dlg.querySelector('#yes'); if (y) y.onclick = () => { closeDlg(); choose(id); };
    const u = dlg.querySelector('#unpick'); if (u) u.onclick = () => { st.picks.delete(id); hud(); render(); };
  };
  render(); dlg.classList.remove('hidden');
}
function closeDlg() { dlg.classList.add('hidden'); st.lock = false; st.focus = null; dlgCustom = false; }

// modal
function modal(html, buttons = [{ t: 'ต่อไป' }], cls = '') {
  return new Promise(res => {
    st.lock = true;
    const m = $('#modal'), b = m.querySelector('.box');
    b.className = 'box paper ' + cls;
    b.innerHTML = html + `<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px">${buttons.map((x, i) => `<button class="${x.c || ''}" data-i="${i}">${x.t}</button>`).join('')}</div>`;
    m.classList.remove('hidden');
    b.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { if (buttons[+btn.dataset.i].keep) { buttons[+btn.dataset.i].fn(b); return; } m.classList.add('hidden'); st.lock = false; res(+btn.dataset.i); });
    setTimeout(() => b.querySelector('[data-i]')?.focus(), 50);
  });
}

// ================= talk =================
function talk(id) {
  if (st.lock) return;
  const n = NPC[id];
  if (id === 'yuzu') {
    if (st.phase === 'explore') {
      if (st.read.size < 4) say([{ who: 'yuzu', text: `หลานคาปี้ ไปคุยกับทุกคนให้ครบก่อนนะ ตอนนี้คุยแล้ว ${st.read.size} จาก 4 คน แล้วค่อยกลับมาหายาย` }]);
      else startQuestions();
    } else if (st.phase === 'question') say([{ who: 'yuzu', html: `ยายถามว่า... ${esc(QUESTIONS[st.qi].ask)}` }]);
    return;
  }
  if (st.phase === 'explore') {
    st.chunkMode = st.round === 2 ? st.chunkMode : false;
    openSpeech(id);
    if (!st.read.has(id)) { st.read.add(id); st.readEver[st.round].add(id); hud(); if (st.read.size === 4) toast('คุยครบทุกคนแล้ว! กลับไปหา<b>ยายยูซุ</b>ที่บ่อน้ำร้อน'); }
  } else if (st.phase === 'question') {
    st.chunkMode = true; st.chunkUsed = true;
    openSpeech(id);
  }
}

// ================= questions =================
function startQuestions() {
  st.phase = 'question';
  const first = st.round === 1 ? 0 : 4;
  st.qi = first;
  say([{ who: 'yuzu', text: st.round === 1 ? 'ดีมากหลาน! ทีนี้ยายจะยกคำพูดมาถาม หลานช่วยหาให้หน่อยนะว่าใครพูดคำนั้นตรงทุกคำ แล้วเดินไปหาคนนั้นเลย' : 'เอาล่ะหลาน รอบนี้ทุกคนพูดยาวขึ้น ระวังคำที่คล้ายกันนะ ต้องตรงทุกคำเท่านั้น' }], () => beginQ());
}
function beginQ() {
  const q = QUESTIONS[st.qi];
  Object.assign(st, { attempts: 0, hint: 0, tapped: new Set(), picks: new Set(), qStart: performance.now(), chunkUsed: false, wrongs: [] });
  hud();
  if (q.tutorial) setTimeout(() => tutorial(1), 300);
  toast(`<b class="disp">ยายถาม ข้อ ${st.qi + 1}</b><br>${esc(q.ask)}`, 4500);
}
function logQ(q, correctFirst) {
  st.log.push({ question_id: q.id, first_try_correct: correctFirst ? 1 : 0, attempts: st.attempts + 1, hints_used: Math.max(0, st.hint - 0), time_to_answer_s: Math.round((performance.now() - st.qStart) / 100) / 10, keywords_tapped: st.tapped.size, chunk_mode_used: st.chunkUsed ? 1 : 0, wrong_npcs_chosen: st.wrongs.join('|') });
}
function choose(id) {
  const q = QUESTIONS[st.qi];
  if (q.pick) { if (!st.picks.has(id)) st.picks.add(id); if (st.picks.size > 2) st.picks.delete([...st.picks][0]); hud(); if (st.picks.size < 2) toast('เลือกแล้ว 1 คน หาอีกคนที่พูดประโยคนี้ตรงทุกคำ'); return; }
  if (st.tutStep) tutorial(0);
  if (q.answers.some(a => a[0] === id)) return success(q);
  wrong(q, id);
}
function wrong(q, id) {
  st.wrongs.push(id); st.attempts++;
  st.hint = Math.max(st.hint, Math.min(3, st.attempts + 0));
  if (st.attempts === 1) st.hint = 1;
  const line = q.h1[id] ?? q.h1._;
  say([{ who: id, text: line }], () => {
    hud();
    if (st.hint === 2) toast(`<b class="disp">คำใบ้</b><br>${esc(q.h2)}`, 5000);
    if (st.hint >= 3) toast('ดูคนที่มีเครื่องหมาย <b>?</b> ส่องแสงอยู่ แล้วอ่านท่อนที่ไฮไลต์ไว้', 5000);
  });
}
function submitPicks() {
  const q = QUESTIONS[st.qi]; const ans = new Set(q.answers.map(a => a[0]));
  const picks = [...st.picks]; const right = picks.filter(p => ans.has(p)); const bad = picks.filter(p => !ans.has(p));
  if (right.length === 2) return success(q);
  st.attempts++; st.wrongs.push(...bad); st.hint = Math.min(3, st.attempts === 1 ? 1 : st.attempts);
  bad.forEach(b => st.picks.delete(b));
  const lines = [];
  if (right.length === 1) lines.push({ who: 'yuzu', text: 'ถูกไปครึ่งหนึ่งแล้ว! ยังมีอีกคนที่พูดประโยคนี้ตรงทุกคำ' });
  bad.forEach(b => lines.push({ who: b, text: q.h1[b] ?? q.h1._ }));
  say(lines, () => { hud(); if (st.hint >= 2) toast(`<b class="disp">คำใบ้</b><br>${esc(q.h2)}`, 5000); });
}
async function success(q) {
  const gain = st.attempts === 0 ? 3 : st.attempts === 1 ? 2 : 1;
  logQ(q, st.attempts === 0);
  st.yuzu += gain; hud();
  const sp = SPEECH['R' + q.round];
  const right = q.answers.map(([id, ci]) => {
    let t = esc(sp[id][ci].text);
    q.phrases.forEach(p => { t = t.split(esc(p)).join(`<mark>${esc(p)}</mark>`); });
    return `<div style="margin-bottom:6px"><b>${NPC[id].name} · ท่อน ${ci + 1}</b>${t}</div>`;
  }).join('');
  const left = q.phrases.map(p => `<div style="margin-bottom:6px">“<mark>${esc(p)}</mark>”</div>`).join('');
  const praise = st.attempts === 0 ? (st.tapped.size ? 'หั่นคำถามแล้วเจอคำตรงกันเป๊ะ!' : 'หาเจอตั้งแต่ครั้งแรก ตรงกันทุกคำ!') : 'ลองอีกวิธีแล้วเจอจนได้ เก่งมาก!';
  await modal(`<h2>ตรงกันทุกคำ!</h2><p style="margin:0">${praise} ได้ส้มยูซุ <b>+${gain}</b></p><div class="cmp"><div class="side"><b>ยายถาม</b>${left}</div><div class="side"><b>ในข้อความ</b>${right}</div></div>`, [{ t: 'ต่อไป', c: 'green' }]);
  const newCards = q.cards.filter(c => !st.cards.includes(c));
  if (newCards.length) {
    st.cards.push(...newCards);
    await modal(`<h2>ได้การ์ดคำศัพท์ใหม่!</h2>` + newCards.map(c => `<div class="card"><div class="w">${esc(c)}</div><div>${esc(CARDS[c][0])}</div><div class="src">${esc(CARDS[c][1])}: “${esc(CARDS[c][2])}”</div></div>`).join('') + `<p class="sub">เก็บไว้ใน สมุดคู่มือ แล้ว</p>`);
  }
  st.picks = new Set();
  if (st.qi === 3) return endRound1();
  if (st.qi === 8) return ending();
  st.qi++; beginQ();
}

// ================= story beats =================
async function endRound1() {
  st.phase = 'between'; hud(); updateMarkers();
  const r1 = st.log.filter(l => l.question_id <= 'Q4');
  await modal(`<h2>รอบที่ 1 สำเร็จ!</h2><p>ตอบถูกตั้งแต่ครั้งแรก <b>${r1.filter(l => l.first_try_correct).length}/4</b> ข้อ · ส้มยูซุ <b>${st.yuzu}</b></p>`);
  say([
    { text: 'ติ๊ง! โทรศัพท์ของยายดังขึ้น มีข้อความเสียงในไลน์จาก "ข้าวปั้น" หลานชายที่เรียนอยู่ต่างเมือง', cam: 'yuzu' },
    { who: 'ข้อความเสียง', html: '<i>“ยายจ๋า ข้าวปั้นเองนะ ข้าวปั้นทำกระเป๋าเงินหาย ตอนนี้ต้องใช้เงินด่วน 20,000 บาท ยายช่วยโอนเข้าบัญชีเพื่อนข้าวปั้นชื่อนายสมปองก่อนนะ ห้ามบอกพ่อกับแม่นะยาย เดี๋ยวโดนดุ”</i>', cam: 'yuzu' },
    { text: 'ไม่กี่นาทีต่อมา บัญชีเดิมโทรเข้ามาอีกครั้ง ปู่โมจิรับสาย', cam: 'moji' },
    { who: 'yuzu', text: 'ข้าวปั้นหลานยายนี่นา เสียงเหมือนเป๊ะเลย ยายโอนเลยดีไหม?' },
    { text: 'ช้าก่อน! ทุกคนฟังคลิปเดียวกัน แต่สังเกตเห็นคนละอย่าง', cam: 'yuzu' },
  ], async () => {
    await modal(`<h2>เลเวลอัป! รอบที่ 2: จับโป๊ะเสียงปลอม</h2><p>รอบนี้ทุกคนพูดยาวขึ้น และหลายคนใช้คำคล้ายกัน ต้องหาประโยคที่ตรงกับคำในเครื่องหมายคำพูด<b>ทุกคำ</b> อย่าหยุดแค่เจอคำเดียว</p><p>ไปคุยกับทุกคนอีกรอบ แล้วกลับมาหายายยูซุ</p>`, [{ t: 'ลุยเลย!', c: 'green' }]);
    st.round = 2; st.read = new Set(); st.phase = 'explore'; hud();
  });
}
async function ending() {
  st.phase = 'end'; hud(); updateMarkers();
  say([
    { text: 'ยายยูซุวางสาย แล้วโทรกลับหาข้าวปั้นด้วยเบอร์ที่บันทึกไว้ในเครื่อง ตามที่พี่บารมีแนะนำ', cam: 'yuzu' },
    { who: 'พี่ข้าวปั้น (ตัวจริง)', text: 'ยายครับ? ผมนอนอยู่หอเลย กระเป๋าเงินก็อยู่ครบนะครับ', cam: 'yuzu' },
    { who: 'yuzu', text: 'โอ้โห! งั้นเสียงเมื่อกี้ก็ไม่ใช่หลานยายน่ะสิ!' },
    { who: 'moji', text: 'ถ้าไม่ได้หลานคาปี้ช่วยอ่าน ปู่กับยายคงโดนหลอกไปแล้วแน่ ๆ' },
    { who: 'yuzu', text: 'หลานคาปี้ ยายจะจดทุกอย่างที่หลานไฮไลต์ไว้ลงสมุดเลย คราวหน้ายายจะไม่พลาดอีกแล้ว' },
    { fn: () => { glitch.visible = true; } },
    { who: '???', bad: true, text: 'บี๊บ ๆ ฮิฮิ! เสียดายจัง เกือบได้เงินแล้วเชียว... คราวนี้แกจับได้ แต่คราวหน้า ข้าจะส่งข่าวปลอมไปทั้งเมือง!', cam: 'yuzu' },
    { fn: () => { glitch.visible = false; } },
    { text: 'ข่าวการช่วยเหลือของเราแพร่ไปทั่วหมู่บ้าน ทุกคนสัญญาว่าจะเรียกใช้ Anti-Fraud Org อีก และชื่อเสียงของเราก็ดังไปทั่วประเทศ!', cam: 'yuzu' },
  ], showReport);
}
async function showReport() {
  const ft = st.log.filter(l => l.first_try_correct).length;
  const hints = st.log.reduce((a, l) => a + l.hints_used, 0);
  const r2hints = st.log.filter(l => l.question_id >= 'Q5').reduce((a, l) => a + l.hints_used, 0);
  const tip = r2hints >= 2 ? 'ฝึกหาประโยคที่ตรงกับคำถามทุกคำ อย่าหยุดแค่เจอคำเดียว' : ft >= 8 ? 'สุดยอดนักอ่าน! พร้อมลุยภารกิจต่อไปในเมืองแล้ว' : 'ก่อนเลือกคำตอบ ลองเปิดโหมดหั่นท่อน แล้วเทียบคำทีละคำ';
  const csv = () => { const k = Object.keys(st.log[0]); return [k.join(','), ...st.log.map(r => k.map(x => r[x]).join(','))].join('\n'); };
  await modal(`<h2>ภารกิจสำเร็จ! ปลดล็อกกฎกันโกง 5 ข้อ</h2>
    <ol>${RULES.map(r => `<li>${esc(r[0])} <span class="sub">(จาก${esc(r[1])})</span></li>`).join('')}</ol>
    <h3>รู้ไว้ใช้จริง</h3><ul><li>ตั้งแต่ปี 2566 ธนาคารในประเทศไทยงดส่งลิงก์ทางข้อความสั้นและอีเมล ถ้าเจอข้อความแนบลิงก์ที่อ้างว่ามาจากธนาคาร ให้สงสัยไว้ก่อน</li><li>ถ้าถูกหลอกออนไลน์ โทรสายด่วน 1441 ได้ตลอด 24 ชั่วโมง</li></ul>
    <h3>รายงานพลังการอ่าน</h3>
    <div class="stat"><div>พลังหาข้อมูล<b>${ft}/9</b>ถูกตั้งแต่ครั้งแรก</div><div>ส้มยูซุ<b>${st.yuzu}/27</b></div><div>ใช้คำใบ้<b>${hints}</b>ครั้ง</div><div>คลังคำศัพท์<b>${st.cards.length}/11</b>การ์ด</div></div>
    <p><b>ภารกิจถัดไปของคุณ:</b> ${esc(tip)}</p>
    <p class="sub" id="csvMsg">ข้อมูลการเล่นสำหรับทีม (playtest) คัดลอกเป็น CSV ได้</p>`,
    [{ t: 'คัดลอกข้อมูล CSV', c: 'ghost', keep: true, fn: b => { navigator.clipboard.writeText(csv()).then(() => b.querySelector('#csvMsg').textContent = 'คัดลอกแล้ว').catch(() => { b.querySelector('#csvMsg').innerHTML = `<textarea style="width:100%;height:120px">${csv()}</textarea>`; }); } }, { t: 'เล่นอีกครั้ง', c: 'green' }]);
  location.reload();
}

// notebook
$('#bookBtn').onclick = () => openBook('speech');
function openBook(tab) {
  const tabs = `<div class="tabs"><button data-t="speech" class="${tab === 'speech' ? 'on' : ''}">คำพูดของทุกคน</button><button data-t="cards" class="${tab === 'cards' ? 'on' : ''}">การ์ดคำศัพท์ (${st.cards.length})</button><button data-t="how" class="${tab === 'how' ? 'on' : ''}">วิธีหาคำตอบ</button></div>`;
  let body = '';
  if (tab === 'speech') {
    const ids = IDS.filter(i => st.readEver[st.round].has(i));
    body = ids.length ? ids.map(id => `<h3>${NPC[id].name}</h3>` + SPEECH['R' + st.round][id].map((c, i) => `<div class="chunk"><div class="n">${i + 1}</div><div><span class="tag ${TAGC[c.tag]}">${esc(c.tag)}</span><div>${esc(c.text)}</div></div></div>`).join('')).join('') : '<p>ยังไม่ได้คุยกับใครในรอบนี้ ลองเดินไปคุยกับคนในหมู่บ้านดูสิ</p>';
  } else if (tab === 'cards') {
    body = st.cards.length ? st.cards.map(c => `<div class="card"><div class="w">${esc(c)}</div><div>${esc(CARDS[c][0])}</div><div class="src">${esc(CARDS[c][1])}: “${esc(CARDS[c][2])}”</div></div>`).join('') : '<p>ตอบคำถามให้ถูกเพื่อเก็บการ์ดคำศัพท์</p>';
  } else {
    body = `<ol><li><b>หั่นคำถาม:</b> แตะคำในเครื่องหมายคำพูดให้เป็นสีเหลือง</li><li><b>หั่นข้อความ:</b> เปิดโหมดหั่นท่อน แล้วอ่านทีละท่อน</li><li><b>เทียบให้ครบทุกคำ:</b> เจอคำเดียวยังไม่พอ ต้องตรงกันทั้งวลี</li></ol><p>ป้ายท่อน: <span class="tag t-event">เหตุการณ์</span> <span class="tag t-key">ข้อมูลสำคัญ</span> <span class="tag t-opinion">ความคิดเห็น</span> <span class="tag t-advice">คำแนะนำ</span></p>`;
  }
  modal(`<h2>สมุดคู่มือคาปิบาเรียน</h2>${tabs}${body}`, [{ t: 'ปิด' }]);
  setTimeout(() => document.querySelectorAll('#modal .tabs button').forEach(b => b.onclick = () => { $('#modal').classList.add('hidden'); st.lock = false; openBook(b.dataset.t); }), 0);
}

// glitch blob for the ending tease
const glitch = new THREE.Group();
for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshBasicMaterial({ color: i % 3 ? PAL.glitch : '#C4B0FF' })); b.position.set((rng() - .5) * 1.2, 2.4 + (rng() - .5) * 1.2, (rng() - .5) * 0.6); glitch.add(b); }
glitch.position.set(0.3, 0, 4.6); glitch.visible = false; scene.add(glitch);
animated.push(t => { if (glitch.visible) glitch.children.forEach((b, i) => { b.position.x += Math.sin(t * 30 + i) * 0.02; b.visible = Math.sin(t * 25 + i * 3) > -0.6; }); });

// ================= input / movement =================
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['e', ' ', 'enter'].includes(e.key.toLowerCase())) {
    if (!dlg.classList.contains('hidden') && !dlgCustom) { nextLine(); e.preventDefault(); }
    else if (!st.lock && nearId) { talk(nearId); e.preventDefault(); }
  }
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
let target = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => {
  if (st.lock) { if (!dlg.classList.contains('hidden') && !dlgCustom) nextLine(); return; }
  ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
  // tap an NPC directly
  for (const [id, n] of Object.entries(NPC)) { if (ray.intersectObject(n.obj, true).length) { const d = n.obj.position.distanceTo(player.position); if (d < 3.2) { talk(id); return; } target = n.obj.position.clone(); return; } }
  const hit = ray.intersectObject(ground)[0]; if (hit) target = hit.point.clone();
});
function blocked(x, z) {
  if (x * x + z * z > 31 * 31) return true;
  if (x > -16.2 && x < -11.8 && !(z > -3.3 && z < -0.7)) return true;
  for (const c of colliders) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + 0.35) ** 2) return true; }
  for (const n of Object.values(NPC)) { const p = n.obj.position; const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz < 0.55) return true; }
  return false;
}
const SPEED = 5.5;
function movePlayer(dt) {
  let dx = 0, dz = 0;
  if (!st.lock) {
    if (keys['w'] || keys['arrowup']) dz -= 1; if (keys['s'] || keys['arrowdown']) dz += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1; if (keys['d'] || keys['arrowright']) dx += 1;
    if (dx || dz) target = null;
    else if (target) { const tx = target.x - player.position.x, tz = target.z - player.position.z, d = Math.hypot(tx, tz); if (d < 0.25) target = null; else { dx = tx / d; dz = tz / d; } }
  } else target = null;
  const len = Math.hypot(dx, dz); let moving = false;
  if (len > 0) {
    dx /= len; dz /= len; const sx = dx * SPEED * dt, sz = dz * SPEED * dt, p = player.position;
    if (!blocked(p.x + sx, p.z + sz)) { p.x += sx; p.z += sz; moving = true; }
    else if (!blocked(p.x + sx, p.z)) { p.x += sx; moving = true; }
    else if (!blocked(p.x, p.z + sz)) { p.z += sz; moving = true; }
    else target = null;
    const want = Math.atan2(dx, dz); let d = want - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, dt * 12);
  }
  player.position.y = (player.position.x > -16.6 && player.position.x < -11.4 && player.position.z > -3.4 && player.position.z < -0.6) ? 0.32 : 0;
  return moving;
}
// moji walks home after the intro
let mojiWalk = null;
function updateNPCs(dt, t) {
  let best = null, bd = 2.6;
  for (const [id, n] of Object.entries(NPC)) {
    const o = n.obj; let moving = false;
    if (id === 'moji' && mojiWalk) {
      const tx = n.at[0] - o.position.x, tz = n.at[1] - o.position.z, d = Math.hypot(tx, tz);
      if (d < 0.1) { mojiWalk = null; } else { o.position.x += tx / d * Math.min(d, 3.2 * dt); o.position.z += tz / d * Math.min(d, 3.2 * dt); o.rotation.y = Math.atan2(tx, tz); moving = true; }
    }
    const d = o.position.distanceTo(player.position);
    if (!moving) { let want = n.ry0; if (d < 4.5 && st.phase !== 'loading') want = Math.atan2(player.position.x - o.position.x, player.position.z - o.position.z); let dd = want - o.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); o.rotation.y += dd * Math.min(1, dt * 5); }
    animateCapy(o, dt, moving, t);
    if (d < bd && !st.lock) { bd = d; best = id; }
  }
  nearId = best;
  if (best && ['explore', 'question'].includes(st.phase)) { prompt.textContent = `คุยกับ${NPC[best].name} (E)`; prompt.classList.remove('hidden'); prompt.className = 'paper'; }
  else prompt.classList.add('hidden');
}

// ================= camera =================
const camT = new THREE.Vector3(), camOff = new THREE.Vector3(0, 9.5, 11);
let camIntro = null;
function updateCamera(dt) {
  let tgt = player.position, off = camOff;
  if (st.focus && NPC[st.focus]) { tgt = v3.copy(NPC[st.focus].obj.position).lerp(player.position, 0.35); off = new THREE.Vector3(0, 6.5, 8.5); }
  if (camIntro) { tgt = camIntro.t; off = camIntro.o; }
  camT.lerp(tgt, Math.min(1, dt * 3));
  const want = camT.clone().add(off);
  camera.position.lerp(want, Math.min(1, dt * 2.5));
  camera.lookAt(camT.x, camT.y + 0.8, camT.z);
  sun.position.set(camT.x + 14, 24, camT.z + 9); sun.target.position.copy(camT);
}

// ================= loop =================
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  const moving = movePlayer(dt);
  animateCapy(player, dt, moving, t);
  updateNPCs(dt, t);
  animated.forEach(f => f(t, dt));
  updateCamera(dt);
  outline.render(scene, camera);
  projectLabels();
  requestAnimationFrame(loop);
}
camT.copy(player.position); camera.position.copy(player.position).add(camOff); camera.lookAt(player.position);
loop();
$('#loading').remove();
window.__game = { st, NPC, player, talk, choose, say, nextLine, success, QUESTIONS, camera, modal, closeDlg, submitPicks };

// ================= intro =================
const skipIntro = location.hash === '#skip';
async function intro() {
  st.phase = 'intro';
  await modal(`<p class="sub" style="margin:0">เกมที่ 1 · หาข้อมูล (Locate)</p><p class="title">ใครพูดอะไร? ไขปริศนาสายลวง</p>
    <p>เราคือคาปิบาร่าจาก <b>Anti-Fraud Org</b> องค์กรที่ช่วยเสริมความปลอดภัย ป้องกันการโกง และสอนทุกคนให้รู้ทันกลลวง</p>
    <p>ภารกิจแรกของเรา: ไปที่<b>หมู่บ้านบึงคาปี้</b> ที่ผู้อยู่อาศัยกว่า 70% เป็นผู้สูงอายุ เพื่อช่วยให้ทุกคนรู้ทันมิจฉาชีพ</p>`, [{ t: 'เริ่มภารกิจ', c: 'green' }]);
  camIntro = { t: new THREE.Vector3(0, 0, 2), o: new THREE.Vector3(6, 9, 11) };
  const yz = NPC.yuzu.obj.userData.body.children.find(c => c !== NPC.yuzu.obj.userData.inner);
  say([
    { text: 'ทุกเย็น ครอบครัวคาปี้จะมาแช่บ่อน้ำร้อน พร้อมวางส้มยูซุบนหัวตามธรรมเนียม แต่เย็นนี้... ไม่ชิลเลยสักนิด' },
    { fn: () => { camIntro = null; st.focus = 'moji'; } },
    { who: 'moji', text: 'แย่แล้ว ๆ! มีคนโทรมาบอกว่าบัญชีของยายมีปัญหา!' },
    { fn: () => { if (yz) { yz.position.y -= 1.0; yz.position.x += 0.4; yz.rotation.z = 1.4; } } },
    { who: 'yuzu', text: 'ห๊ะ! บัญชียายเหรอ (ส้มยูซุกลิ้งตกจากหัว ตุ๋ง!)' },
    { text: 'ทุกคนในหมู่บ้านรู้ข้อมูลกันคนละชิ้น แต่ยายยูซุขี้ลืมสุด ๆ จำไม่ได้ว่าใครพูดอะไร', cam: 'yuzu' },
    { fn: () => { if (yz) { yz.position.y += 1.0; yz.position.x -= 0.4; yz.rotation.z = 0; } } },
    { who: 'yuzu', text: 'หลานคาปี้ มาช่วยยายหน่อยนะ ยายฟังมาเยอะจนหัวหมุนไปหมดแล้ว' },
    { text: 'คุณคือคาปิบาเรียน เจ้าหน้าที่จาก Anti-Fraud Org อาวุธของคุณคือปากกาไฮไลต์วิเศษ และสมุดคู่มือคาปิบาเรียน' },
    { fn: () => { mojiWalk = true; } },
  ], async () => {
    await modal(`<h2>ภารกิจ</h2><p>อ่านสิ่งที่แต่ละคนพูด ยายจะยกคำพูดมาถาม ให้หาว่าใครพูดคำนั้น<b>ตรงทุกคำ</b> แล้วเดินไปหาคนนั้นเพื่อตอบ ไขปริศนาให้ได้ก่อนเบอร์ลึกลับจะโทรมาอีกรอบ!</p><p class="sub">เดิน: WASD / ปุ่มลูกศร หรือแตะพื้น · คุย: เดินเข้าใกล้แล้วกด E หรือแตะป้าย</p>`, [{ t: 'ไปกันเลย!', c: 'green' }]);
    st.phase = 'explore'; hud();
  });
}
if (skipIntro) { NPC.moji.obj.position.set(...[NPC.moji.at[0], 0, NPC.moji.at[1]]); player.position.set(1.5, 0, 7); st.phase = 'explore'; st.lock = false; hud(); }
else intro();
