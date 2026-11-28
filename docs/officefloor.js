// The Anti-Fraud Org office floor (Game 1 layout), shared by Game 1, 2 and 3 so the office is always the same place.
// buildOffice(parent, opts): builds into a group at (ox, 0, oz). Colliders get the offset added.
// opts.mess: 0 tidy (Game 1), 1 busy (Game 2: paper stacks, cups), 2 chaos (Game 3).
// opts.kapi: Kapi's portrait taped over the snow leopard in the employee of the month frame (Game 2 on).
import * as THREE from 'three';
import { place, gradTex, colliders as WORLD_COL } from './world.js';
import { eotmFrame } from './eotm.js';

export function buildOffice(parent, { ox = 0, oz = 0, mess = 0, kapi = null, kapiName = '', fish = null, bunny = null, peel = 0, useColliders = true } = {}) {
const scene = new THREE.Group(); scene.position.set(ox, 0, oz); parent.add(scene);
const colliders = { push: c => { if (!useColliders) return; WORLD_COL.push(c.box ? { box: [c.box[0] + ox, c.box[1] + ox, c.box[2] + oz, c.box[3] + oz] } : { ...c, x: c.x + ox, z: c.z + oz }); } };
const FO = n => `assets/forest/${n}.glb`, FD = n => `assets/food/${n}.glb`;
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

// palette (original options, corporate use: cream/white base, teal + river blue accents, small warm pops)
const C = { wall: '#FFE9D2', trim: '#7FCFC4', floor: '#F1D4A3', floorLine: '#E6C38E', carpet: '#BFE8D9', desk: '#FFFDF6', part: '#7FCFC4', partTrim: '#FFFDF6', chair: '#2F6F8F', dark: '#3B2A20', wood: '#C98A55', plantPot: '#F2A7BE' };

const balloons = [];
// ---------- the floor: one bright room, wide aisles, boss office right next to the cubicles ----------
const X0 = -9, X1 = 9, Z0 = -6, Z1 = 6, WH = 3.2;
const under = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), T('#FFF1DC')); under.rotation.x = -Math.PI / 2; under.position.y = -0.02; under.receiveShadow = true; scene.add(under);
solid(X1 - X0, 0.04, Z1 - Z0, 0, 0, 0, C.floor, { shadow: false });
for (let x = X0 + 0.9; x < X1; x += 0.9) solid(0.03, 0.01, Z1 - Z0, x, 0.021, 0, C.floorLine, { shadow: false });
solid(10.5, 0.05, 4.6, 3.4, 0.022, 3.0, C.carpet, { shadow: false });                          // carpet under the pods
solid(5.2, 0.05, 4.6, -5.4, 0.022, 3.0, C.carpet, { shadow: false });
// walls: peach with colourful accent panels; the low camera-side wall stays cream
solid(0.3 + X1 - X0, WH, 0.3, 0, WH / 2, Z0 - 0.15, C.wall, { col: true });
solid(0.3, WH, Z1 - Z0, X0 - 0.15, WH / 2, 0, C.wall, { col: true });
solid(0.3, WH, Z1 - Z0, X1 + 0.15, WH / 2, 0, C.wall, { col: true });
solid(X1 - X0 + 0.6, 0.8, 0.3, 0, 0.4, Z1 + 0.15, '#FFFDF6', { col: true });
solid(X1 - X0 + 0.6, 0.1, 0.34, 0, 0.82, Z1 + 0.15, '#7FCFC4', { shadow: false });
[[0, Z0 + 0.02, X1 - X0, 0], [X0 + 0.02, 0, Z1 - Z0, 1], [X1 - 0.02, 0, Z1 - Z0, 1]].forEach(([x, z, L, r]) => solid(r ? 0.04 : L, 0.45, r ? L : 0.04, x, 0.22, z, '#7FCFC4', { shadow: false }));
[[-1.4, 2.8, '#FFE08A'], [6.6, 4.0, '#BFE6E0']].forEach(([x, w, c]) => solid(w, 2.4, 0.03, x, 1.6, Z0 + 0.02, c, { shadow: false }));
[[-4.5, 3.2, '#F8D3DE'], [3.4, 3.4, '#FFE08A']].forEach(([z, w, c]) => solid(0.03, 2.4, w, X1 - 0.02, 1.6, z, c, { shadow: false }));

const city = canvasTex(1024, 300, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7FC6E6'); sky.addColorStop(1, '#D9F1F7'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; [[140, 60, 50], [600, 45, 64], [900, 80, 44]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.arc(x + r * 0.6, y + 8, r * 0.5, 0, 7); g.arc(x - r * 0.6, y + 10, r * 0.45, 0, 7); g.fill(); });
  const cols = ['#BFE6E0', '#F2A7BE', '#FFF2DE', '#FFE08A', '#7FCFC4', '#F7C6A0'];
  for (let i = 0; i < 16; i++) { const bw = 50 + (i * 37) % 60, bh = 110 + (i * 53) % 160, x = i * 66 - 20; g.fillStyle = cols[i % cols.length]; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.8)'; for (let yy = h - bh + 12; yy < h - 8; yy += 20) for (let xx = x + 8; xx < x + bw - 10; xx += 16) g.fillRect(xx, yy, 8, 11); }
  g.fillStyle = '#8DBF5A'; g.fillRect(0, h - 14, w, 14);
});
function windowBand(x0, x1) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  decal(w, 1.6, city, cx, 1.95, Z0 + 0.04);
  for (let x = x0; x <= x1 + 0.01; x += w / Math.round(w / 1.6)) solid(0.08, 1.7, 0.08, x, 1.95, Z0 + 0.07, '#FFFFFF', { shadow: false });
  solid(w, 0.1, 0.1, cx, 2.8, Z0 + 0.08, '#FFFFFF', { shadow: false }); solid(w, 0.12, 0.16, cx, 1.1, Z0 + 0.08, '#FFFFFF', { shadow: false });
}
windowBand(-8.6, -3.0);
// roller blinds on each window pane (open by default; Game 3 closes them one by one)
const BLINDS = [];
{
  const slat = canvasTex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = '#E8DCC6'; g.fillRect(0, y, w, 13); g.fillStyle = '#B9A68A'; g.fillRect(0, y + 13, w, 3); } });
  const n = Math.round(5.6 / 1.6), pw = 5.6 / n;
  for (let i = 0; i < n; i++) {
    const cx = -8.6 + pw * (i + 0.5);
    const geo = new THREE.PlaneGeometry(pw - 0.06, 1.62); geo.translate(0, -0.81, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: slat }));
    m.position.set(cx, 2.76, Z0 + 0.14); m.scale.y = 0.03; scene.add(m);
    solid(pw - 0.02, 0.08, 0.08, cx, 2.8, Z0 + 0.15, '#C9B89C', { shadow: false });
    BLINDS.push({ m, x: cx });
  }
}
const closeBlind = (i, ms = 700) => new Promise(r => { const b = BLINDS[i]; if (!b) return r(); const t0 = performance.now(); const go = () => { const k = Math.min(1, (performance.now() - t0) / ms); b.m.scale.y = 0.03 + k * 0.97; if (k < 1) requestAnimationFrame(go); else r(); }; go(); });
const plant = (x, z, s = 2.4) => { place(scene, FO('plant'), { x, z, s }); colliders.push({ x, z, r: 0.35 }); cyl(0.28, 0.22, 0.45, x, 0.22, z, C.plantPot); };

// logo wall + coffee corner (north-east)
const logo = canvasTex(1024, 220, (g, w, h) => {
  g.fillStyle = '#2F6F8F'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 44); g.fill();
  g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(120, h / 2, 64, 0, 7); g.fill(); g.fillStyle = '#F4A72C'; g.beginPath(); g.arc(120, h / 2, 32, 0, 7); g.fill();
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; g.fillRect(120 + Math.cos(a) * 46 - 5, h / 2 + Math.sin(a) * 46 - 5, 10, 10); }
  g.fillStyle = '#FFFDF6'; g.font = '700 96px Mali, sans-serif'; const fs = Math.min(96, 96 * 770 / g.measureText('ANTI-FRAUD .ORG').width); g.font = `700 ${fs}px Mali, sans-serif`; g.textBaseline = 'middle'; g.fillText('ANTI-FRAUD .ORG', 214, h / 2 + 4);
});
const banner = decal(4.4, 0.95, logo, 2.4, 2.2, Z0 + 0.05);
const kpi = canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2F6F8F'; g.font = '700 34px Mali'; g.fillText('คดีที่ช่วยได้ ปีนี้', 24, 50); [60, 90, 120, 170, 210].forEach((v, i) => { g.fillStyle = ['#7FCFC4', '#FFE08A', '#F2A7BE', '#8DBF5A', '#F4A72C'][i]; g.fillRect(40 + i * 90, h - 30 - v, 56, v); }); });
decal(1.6, 0.95, kpi, 6.6, 1.9, Z0 + 0.05);

solid(2.0, 0.95, 0.7, 7.8, 0.48, -5.45, '#FFFFFF', { col: true }); solid(2.1, 0.06, 0.8, 7.8, 0.98, -5.45, C.wood);
solid(0.45, 0.6, 0.4, 7.3, 1.3, -5.55, '#F2A7BE'); solid(0.3, 0.2, 0.05, 7.3, 1.35, -5.34, '#7FCFC4', { shadow: false });
place(scene, FD('mug'), { x: 8.1, z: -5.4, y: 1.0, s: 1.4 }); place(scene, FD('cup-coffee'), { x: 8.5, z: -5.45, y: 1.0, s: 1.3 });
plant(-2.2, -5.5); plant(8.5, -3.4, 2.2);

// boss's glass office (north-west)
const BX0 = X0, BX1 = -2.4, BZ0 = Z0, BZ1 = -1.4, DOOR = [-5.0, -2.9];
const BOSS = { x: -5.8, z: -3.3 };
solid(BX1 - BX0, 0.05, BZ1 - BZ0, (BX0 + BX1) / 2, 0.024, (BZ0 + BZ1) / 2, '#F7DDB4', { shadow: false });
solid(4.2, 0.055, 2.4, BOSS.x, 0.03, BOSS.z + 0.1, '#F4A72C', { shadow: false }); solid(3.8, 0.06, 2.0, BOSS.x, 0.032, BOSS.z + 0.1, '#FFE08A', { shadow: false });
function glassWall(x0, z0, x1, z1) {
  const len = Math.hypot(x1 - x0, z1 - z0), horiz = z0 === z1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const g = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.06, 2.9, horiz ? 0.06 : len), glassM); g.position.set(cx, 1.45, cz); scene.add(g);
  colliders.push({ box: horiz ? [x0, x1, z0 - 0.06, z0 + 0.06] : [x0 - 0.06, x0 + 0.06, Math.min(z0, z1), Math.max(z0, z1)] });
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) { const t = i / n; solid(0.08, 2.95, 0.08, x0 + (x1 - x0) * t, 1.47, z0 + (z1 - z0) * t, '#FFFFFF', { shadow: false }); }
  solid(horiz ? len : 0.1, 0.1, horiz ? 0.1 : len, cx, 2.9, cz, '#FFFFFF', { shadow: false });
  solid(horiz ? len : 0.07, 0.22, horiz ? 0.07 : len, cx, 1.35, cz, '#FFE08A', { shadow: false });
}
glassWall(BX1, BZ0, BX1, BZ1);
glassWall(BX0, BZ1, DOOR[0], BZ1); glassWall(DOOR[1], BZ1, BX1, BZ1);
solid(DOOR[1] - DOOR[0], 0.12, 0.12, (DOOR[0] + DOOR[1]) / 2, 2.9, BZ1, '#FFFFFF', { shadow: false });
const plateT = canvasTex(512, 80, (g, w, h) => { g.fillStyle = '#2F6F8F'; g.beginPath(); g.roundRect(0, 0, w, h, 20); g.fill(); g.fillStyle = '#FFE08A'; g.font = '700 40px Mali'; g.textAlign = 'center'; g.fillText('Mr. Monkey · CEO', w / 2, 54); });
const plate = decal(1.8, 0.28, plateT, -6.6, 2.4, BZ1 + 0.05);
const DK = BOSS.z - 1.5;
solid(3.0, 0.12, 1.2, BOSS.x, 1.0, DK, '#C98A55', { col: true }); solid(2.9, 0.9, 0.08, BOSS.x, 0.5, DK + 0.56, '#F4A72C'); solid(0.1, 0.95, 1.1, BOSS.x - 1.45, 0.48, DK, '#E8862E'); solid(0.1, 0.95, 1.1, BOSS.x + 1.45, 0.48, DK, '#E8862E');
[-0.65, 0.65].forEach(o => { solid(0.9, 0.55, 0.05, BOSS.x + o, 1.45, DK - 0.45, C.dark); solid(0.8, 0.45, 0.02, BOSS.x + o, 1.45, DK - 0.42, '#BFE6E0', { shadow: false }); });
place(scene, FD('banana'), { x: BOSS.x + 1.0, z: DK + 0.3, y: 1.06, s: 1.6, ry: 0.6 }); place(scene, FD('cup-coffee'), { x: BOSS.x - 1.2, z: DK + 0.3, y: 1.06, s: 1.4 });
const db = cyl(0.03, 0.03, 0.42, BOSS.x + 0.5, 1.12, DK + 0.4, C.dark); db.rotation.z = Math.PI / 2; [-0.2, 0.2].forEach(o => { const p = cyl(0.09, 0.09, 0.08, BOSS.x + 0.5 + o, 1.12, DK + 0.4, '#D9603B'); p.rotation.z = Math.PI / 2; });
const shelf = (x, z, rot) => { const L = 2.2; solid(rot ? 0.6 : L, 2.6, rot ? L : 0.6, x, 1.3, z, '#FFFDF6', { col: true }); const BOOK = ['#D9603B', '#F4A72C', '#7FCFC4', '#3F7A4F', '#F2A7BE', '#2F6F8F', '#FFE08A']; for (let r = 0; r < 3; r++) { let o = -L / 2 + 0.1, k = r * 3; while (o < L / 2 - 0.25) { const w = 0.1 + ((k * 7) % 5) * 0.025, h = 0.4 + ((k * 3) % 4) * 0.06; solid(rot ? 0.36 : w, h, rot ? w : 0.36, rot ? x + 0.1 : x + o + w / 2, 0.55 + r * 0.75 + h / 2, rot ? z + o + w / 2 : z + 0.1, BOOK[k++ % 7], { shadow: false }); o += w + 0.02; } } };
shelf(X0 + 0.45, -3.4, true);
const cert = (t, c) => canvasTex(256, 200, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFDF6'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#3B2A20'; g.font = '700 25px Mali'; g.textAlign = 'center'; g.fillText(t, w / 2, 80); g.fillStyle = '#F4A72C'; g.beginPath(); g.arc(w / 2, 135, 24, 0, 7); g.fill(); });
decal(2.6, 0.55, logo, BOSS.x, 3.0, Z0 + 0.05);
decal(0.7, 0.55, cert('องค์กรดีเด่น', '#F2A7BE'), X0 + 0.03, 2.4, -5.0, Math.PI / 2);
plant(-8.5, -1.9, 2.2);

// cubicle pods (two, with wide aisles)
const notes = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7FCFC4'; g.fillRect(0, 0, w, h); [['#FFE08A', 60, 70, -0.08, 'อย่าลืม!'], ['#FFFDF6', 200, 90, 0.05, 'รหัสผ่าน ห้ามบอกใคร'], ['#F2A7BE', 360, 70, 0.07, 'ประชุม 10 โมง'], ['#BFE6E0', 120, 190, 0.04, ''], ['#FFFDF6', 300, 190, -0.06, '']].forEach(([c, x, y, r, t]) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = c; g.fillRect(-60, -45, 120, 90); g.fillStyle = '#3B2A20'; g.font = '700 16px Mali'; g.textAlign = 'center'; g.fillText(t, 0, 0); g.fillStyle = '#D9603B'; g.beginPath(); g.arc(0, -36, 6, 0, 7); g.fill(); g.restore(); }); g.fillStyle = '#2F6F8F'; g.fillRect(400, 140, 90, 100); g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(445, 180, 22, 0, 7); g.fill(); });
const CHAIRS = ['#F2A7BE', '#FFE08A', '#8DBF5A', '#7FCFC4']; let chairN = 0;
function pod(cx, cz, opts = {}) {
  const ph = 1.3, back = cz - 0.55;
  solid(4.1, ph, 0.08, cx, ph / 2, back, C.part, { col: true }); solid(4.15, 0.06, 0.12, cx, ph, back, C.partTrim, { shadow: false });
  [cx - 2.03, cx, cx + 2.03].forEach(x => { solid(0.08, ph, 1.0, x, ph / 2, cz - 0.05, C.part, { col: true }); solid(0.12, 0.06, 1.05, x, ph, cz - 0.05, C.partTrim, { shadow: false }); });
  if (opts.notes) decal(1.6, 0.8, notes, cx + opts.notes, 0.95, back + 0.05);
  [-1, 1].forEach(s => {
    const dx = cx + s * 1.0;
    solid(1.8, 0.06, 0.8, dx, 0.78, cz - 0.1, C.desk, { col: true }); solid(0.06, 0.76, 0.7, dx - 0.85, 0.38, cz - 0.1, '#E9DFCF'); solid(0.06, 0.76, 0.7, dx + 0.85, 0.38, cz - 0.1, '#E9DFCF');
    if (opts.mine === s) return;
    solid(0.75, 0.46, 0.04, dx, 1.12, cz - 0.38, C.dark); solid(0.67, 0.38, 0.02, dx, 1.12, cz - 0.355, s < 0 ? '#BFE6E0' : '#FFE08A', { shadow: false }); solid(0.06, 0.2, 0.06, dx, 0.9, cz - 0.4, C.dark);
    solid(0.5, 0.02, 0.18, dx, 0.82, cz - 0.05, '#FFFFFF', { shadow: false });
    place(scene, FD('mug'), { x: dx + 0.55, z: cz - 0.05, y: 0.81, s: 1.2 });
    const cc = CHAIRS[(chairN++) % CHAIRS.length];
    if (opts.noChair !== s) { solid(0.55, 0.1, 0.55, dx, 0.48, cz + 0.55, cc); solid(0.55, 0.55, 0.1, dx, 0.8, cz + 0.8, cc); cyl(0.04, 0.04, 0.4, dx, 0.22, cz + 0.55, C.dark); colliders.push({ x: dx, z: cz + 0.6, r: 0.3 }); }
  });
}
const POD = { x: 4.8, z: 2.4 };
pod(POD.x, POD.z, { notes: 1, mine: 1, noChair: -1 });
pod(-5.4, 2.4, { notes: -1 });
// printer (east wall), elevator (west wall), plants in corners only, posters
solid(0.8, 0.9, 1.1, X1 - 0.45, 0.45, -0.6, '#FFFFFF', { col: true }); solid(0.7, 0.12, 1.0, X1 - 0.45, 0.96, -0.6, '#F8D3DE'); solid(0.4, 0.02, 0.6, X1 - 0.45, 1.03, -0.6, '#FFFDF6');
plant(8.5, 5.5, 2.4); plant(-8.5, 5.5, 2.4); plant(1.0, 5.6, 2.0);
solid(0.12, 2.6, 2.2, X0 + 0.06, 1.3, 3.6, '#FFE08A'); solid(0.14, 2.5, 0.05, X0 + 0.08, 1.25, 3.6, '#F4A72C', { shadow: false });
solid(0.14, 0.1, 2.4, X0 + 0.08, 2.65, 3.6, '#F4A72C', { shadow: false });
const elT = canvasTex(256, 80, (g, w, h) => { g.fillStyle = '#2F6F8F'; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); g.fillStyle = '#FFE08A'; g.font = '700 40px Mali'; g.textAlign = 'center'; g.fillText('ลิฟต์ ↓', w / 2, 54); });
decal(0.9, 0.28, elT, X0 + 0.16, 2.95, 3.6, Math.PI / 2);
[['รู้ทัน ไม่โดนหลอก!', '#7FCFC4'], ['อ่านให้ละเอียด ก่อนเชื่อ', '#F2A7BE']].forEach(([t, c], i) => { const tx = canvasTex(300, 400, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#2F6F8F'; g.font = '700 40px Mali'; g.textAlign = 'center'; t.split(' ').forEach((ln, j) => g.fillText(ln, w / 2, 140 + j * 60)); g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(w / 2, 320, 40, 0, 7); g.fill(); }); decal(1.0, 1.33, tx, X1 - 0.05, 1.8, -4.5 + i * 7.9, -Math.PI / 2); });

// ---------- cheerful touches ----------
function bunting(x0, z0, x1, z1, y = 2.85, sag = 0.35) {
  const n = Math.max(6, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.45)), cols = ['#F4A72C', '#F2A7BE', '#7FCFC4', '#8DBF5A', '#FFE08A'];
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * sag, z0 + (z1 - z0) * t)); }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#FFFDF6' })));
  const ang = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i < n; i++) { const p = pts[i].clone().lerp(pts[i + 1], 0.5); const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 3), T(cols[i % cols.length])); f.rotation.set(Math.PI, ang + Math.PI / 2, 0); f.scale.z = 0.25; f.position.set(p.x, p.y - 0.18, p.z); scene.add(f); }
}
bunting(-2.2, 0.0, 8.8, 0.0, 3.0, 0.3); bunting(0.0, -5.8, 8.8, -1.6, 3.0, 0.3);
const welcome = canvasTex(1024, 180, (g, w, h) => { g.fillStyle = '#FFE08A'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#F4A72C'; g.stroke(); g.fillStyle = '#2F6F8F'; g.font = '700 74px Mali, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ยินดีต้อนรับ เจ้าหน้าที่ใหม่!', w / 2, h / 2 + 4); });
decal(3.6, 0.63, welcome, POD.x, 2.15, POD.z - 0.5);
[[POD.x - 2.0, POD.z - 0.55], [POD.x + 2.0, POD.z - 0.55]].forEach(([x, z]) => solid(0.05, 0.9, 0.05, x, 1.75, z, '#FFFDF6', { shadow: false }));
[['#F2A7BE', 0, 0], ['#FFE08A', 0.28, 0.12], ['#7FCFC4', -0.22, 0.18]].forEach(([c, dx, dz], i) => {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), T(c)); b.scale.y = 1.15; b.position.set(POD.x + 2.0 + dx, 2.25 + i * 0.12, POD.z - 0.2 + dz); b.castShadow = true; scene.add(b); b.userData.base = b.position.y;
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), T('#FFFDF6')); str.position.set(POD.x + 2.0 + dx * 0.4, 1.55, POD.z - 0.2 + dz * 0.4); scene.add(str);
  balloons.push(b);
});
[[-1.0, 0.6, '#F2A7BE', 1.1], [2.0, -3.6, '#FFE08A', 1.0], [-5.4, 4.9, '#BFE6E0', 0.9]].forEach(([x, z, c, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), T(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); m.receiveShadow = true; scene.add(m); const m2 = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r * 0.8, 32), T('#FFFDF6')); m2.rotation.x = -Math.PI / 2; m2.position.set(x, 0.055, z); scene.add(m2); });
const beamM = new THREE.MeshBasicMaterial({ color: '#FFF4C8', transparent: true, opacity: 0.4, depthWrite: false });
[-7.8, -6.2, -4.6].forEach(x => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), beamM); b.rotation.x = -Math.PI / 2; b.rotation.z = 0.35; b.position.set(x, 0.07, -4.3); scene.add(b); });
const frameArt = (c1, c2) => canvasTex(200, 160, (g, w, h) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h); g.fillStyle = c1; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = c2; g.beginPath(); g.arc(w * 0.38, h * 0.55, 30, 0, 7); g.fill(); g.fillStyle = '#FFFDF6'; g.beginPath(); g.moveTo(w * 0.5, h * 0.8); g.lineTo(w * 0.72, h * 0.35); g.lineTo(w * 0.86, h * 0.8); g.fill(); });
decal(0.8, 0.64, frameArt('#7FCFC4', '#FFE08A'), X0 + 0.03, 2.2, 5.0, Math.PI / 2);
decal(0.8, 0.64, frameArt('#F2A7BE', '#FFFDF6'), X1 - 0.03, 2.2, 1.6, -Math.PI / 2);
decal(0.8, 0.64, frameArt('#FFE08A', '#F2A7BE'), -0.4, 2.2, Z0 + 0.05);

// employee of the month, on the west wall on the way to the lift
const EOTM = {};
setTimeout(() => {
  EOTM.kapi = eotmFrame(scene, { src: 'assets/eotm_leopard.jpg', name: 'คุณหิมะ', month: 'ตุลาคม', kapi, kapiName, x: X0 + 0.06, y: 2.0, z: 0.05, ry: Math.PI / 2, w: 0.82, peel });
  if (fish) {
    EOTM.fish = eotmFrame(scene, { src: fish, name: 'คุณปลาทู', month: 'พฤศจิกายน', x: X0 + 0.08, y: 2.0, z: 1.3, ry: Math.PI / 2, w: 0.82 });
    if (mess >= 2) {
      EOTM.fish.rotation.z = -0.17; EOTM.fish.position.y = 1.94;   // knocked crooked...
      if (bunny) {   // ...and behind it, a cute, innocent-looking bunny photo peeks out
        const bt = new THREE.TextureLoader().load(bunny); bt.colorSpace = THREE.SRGBColorSpace;
        const pc = canvasTex(256, 300, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#FBE3EC'; g.fillRect(14, 14, w - 28, h - 70); g.fillStyle = '#D98AA8'; g.font = '700 26px Mali'; g.textAlign = 'center'; g.fillText('♡ bunny ♡', w / 2, h - 22); });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.72), new THREE.MeshBasicMaterial({ map: pc })); back.position.set(X0 + 0.055, 1.78, 1.68); back.rotation.set(0, Math.PI / 2, 0.22); scene.add(back);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.56), new THREE.MeshBasicMaterial({ map: bt, transparent: true })); face.position.set(X0 + 0.058, 1.83, 1.68); face.rotation.set(0, Math.PI / 2, 0.22); scene.add(face);
      }
    }
  }
}, 150);
// lift doors that can slide open
const dl = solid(0.06, 2.4, 1.0, X0 + 0.15, 1.2, 3.1, '#E6DED2', { shadow: false }), dr = solid(0.06, 2.4, 1.0, X0 + 0.15, 1.2, 4.1, '#E6DED2', { shadow: false });
const liftOpen = on => { let k = 0; const go = () => { k = Math.min(1, k + 0.05); const o = on ? k : 1 - k; dl.position.z = 3.1 - o * 0.95; dr.position.z = 4.1 + o * 0.95; if (k < 1) requestAnimationFrame(go); }; go(); };
// a standing case board inside the boss's office (Game 2 and 3 briefings)
const board = new THREE.Group(); board.position.set(-3.3, 0, -3.0); board.rotation.y = -Math.PI * 0.35; scene.add(board);
solid(1.9, 1.25, 0.08, 0, 1.55, 0, '#7A4A26', { parent: board }); 
const cork = canvasTex(512, 340, (g, w, h) => { g.fillStyle = '#B97B47'; g.fillRect(0, 0, w, h); [[90, 90, '#fff'], [250, 70, '#FFE08A'], [410, 100, '#fff'], [170, 240, '#F9C3D5'], [360, 250, '#fff']].forEach(([x, y, c], k) => { g.save(); g.translate(x, y); g.rotate((k % 2 ? 1 : -1) * 0.08); g.fillStyle = c; g.fillRect(-55, -45, 110, 90); g.fillStyle = '#D93A34'; g.beginPath(); g.arc(0, -42, 7, 0, 7); g.fill(); g.restore(); }); g.strokeStyle = '#C8302C'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 50); g.quadraticCurveTo(170, 140, 250, 30); g.quadraticCurveTo(330, 140, 410, 60); g.moveTo(250, 30); g.quadraticCurveTo(210, 170, 170, 200); g.stroke(); });
const cm = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.13), new THREE.MeshBasicMaterial({ map: cork })); cm.position.set(0, 1.55, 0.045); board.add(cm);
[-0.8, 0.8].forEach(x => solid(0.07, 1.0, 0.07, x, 0.5, 0, '#5A3F2C', { parent: board }));
colliders.push({ x: -3.3, z: -3.0, r: 0.6 });
// mess: the office gets busier each game
if (mess >= 1) {
  const paper = (x, z, n = 4, y = 0.82) => { for (let i = 0; i < n; i++) { const p = solid(0.32, 0.03, 0.42, x + (i % 2) * 0.02, y + i * 0.03, z, i % 3 ? '#FFFDF6' : '#F2E8D4', { shadow: false }); p.rotation.y = (i * 0.37) % 0.5 - 0.25; } };
  paper(POD.x - 1.5, POD.z - 0.1, 6); paper(-6.2, 2.3, 5); paper(BOSS.x - 0.9, BOSS.z - 1.45, 7, 1.07);
  [[POD.x - 0.6, POD.z - 0.05], [-4.6, 2.3], [BOSS.x + 0.3, BOSS.z - 1.4]].forEach(([x, z]) => place(scene, FD('cup-coffee'), { x, z, y: x === BOSS.x + 0.3 ? 1.06 : 0.81, s: 1.2 }));
  [[-2.0, 1.2], [1.6, -1.0], [-4.6, -2.0], [3.2, 0.6]].forEach(([x, z], i) => { const p = solid(0.3, 0.01, 0.4, x, 0.03, z, '#FFFDF6', { shadow: false }); p.rotation.y = i * 0.9; });
}
if (mess >= 2) {
  [[-1.2, -4.8], [0.4, 4.6], [-7.6, -0.6]].forEach(([x, z]) => { solid(0.6, 0.45, 0.5, x, 0.23, z, '#C9A06A'); solid(0.62, 0.04, 0.2, x, 0.47, z - 0.17, '#B88A52', { shadow: false }); });
  for (let i = 0; i < 14; i++) { const p = solid(0.3, 0.01, 0.4, -7 + (i * 1.13) % 14, 0.03, -4.5 + (i * 0.77) % 9, i % 2 ? '#FFFDF6' : '#F9C3D5', { shadow: false }); p.rotation.y = i * 1.3; }
  // crumpled paper balls everywhere
  const crM = T('#FFFDF6'); for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + (i % 3) * 0.02, 0), crM); b.position.set(-8 + (i * 2.37) % 16.5, 0.08, -5 + (i * 1.91) % 10.4); b.rotation.set(i, i * 2, i * 3); b.castShadow = true; scene.add(b); }
  // streamers coming down: loose strands hanging from the ceiling, flags on the floor
  const fcol = ['#F4A72C', '#F2A7BE', '#7FCFC4', '#8DBF5A'];
  [[1.2, 0.0], [4.6, 0.0], [6.8, -2.6]].forEach(([x, z], k) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(x + i * 0.06, 3.0 - i * 0.28, z + Math.sin(i) * 0.05));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#FFFDF6' })));
    pts.slice(1).forEach((p, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 3), T(fcol[(i + k) % 4])); f.rotation.set(Math.PI, 0.3 * i, 0.4); f.scale.z = 0.25; f.position.copy(p); scene.add(f); }); });
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 3), T(fcol[i % 4])); f.rotation.set(-Math.PI / 2, 0, i * 1.7); f.scale.z = 0.25; f.position.set(-1 + (i * 1.3) % 9.5, 0.04, -1.2 + (i * 0.9) % 3); scene.add(f); }
  // bunny paw prints across the floor, up to the case board
  const pawT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#6B4A35'; g.beginPath(); g.ellipse(64, 80, 22, 30, 0, 0, 7); g.fill(); [[38, 40], [56, 30], [74, 30], [92, 40]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }); });
  const pawM = new THREE.MeshBasicMaterial({ map: pawT, transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), pawM); m.rotation.x = -Math.PI / 2; m.rotation.z = -2.4; m.position.set(2.5 - i * 0.48 + (i % 2) * 0.1, 0.045, 1.8 - i * 0.38 + (i % 2 ? 0.15 : 0)); scene.add(m); }
  [[-0.5, 1.75], [0.45, 1.35], [0.1, 1.95]].forEach(([x, y], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), pawM); m.position.set(x, y, 0.05); m.rotation.z = 0.4 * i; board.add(m); });
  // a half-eaten carrot on Kapi's desk (he never brought one)
  { const g = new THREE.Group(); g.position.set(POD.x + 1.62, 0.84, POD.z + 0.15); g.rotation.y = 0.6; scene.add(g);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 10), T('#F28C28')); c.rotation.z = Math.PI / 2; c.position.x = 0.02; g.add(c);
    const bite = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 10), T('#FFD9B0')); bite.rotation.z = Math.PI / 2; bite.position.x = -0.08; g.add(bite);
    [0.3, -0.3, 0].forEach(a => { const l = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.1, 5), T('#6FB043')); l.rotation.z = -Math.PI / 2 + a; l.position.x = 0.15; g.add(l); }); }
  // a security camera in the corner, red light blinking: someone is watching
  { const g = new THREE.Group(); g.position.set(X1 - 0.25, 2.85, -5.6); g.rotation.y = -Math.PI * 0.75; scene.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), T('#E6E2DA')); b.rotation.x = 0.35; g.add(b);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), T('#2A1E16')); lens.rotation.x = Math.PI / 2 + 0.35; lens.position.set(0, -0.05, 0.18); g.add(lens);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF3B30' })); red.position.set(0.07, 0.02, 0.16); g.add(red);
    setInterval(() => { red.visible = !red.visible; }, 700); }
  // the boss's nameplate knocked crooked, with a sticky note: TOOOM + a paw print
  plate.rotation.z = 0.16; plate.position.y = 2.33;
  { const nt = canvasTex(160, 160, (g, w, h) => { g.fillStyle = '#FFE08A'; g.fillRect(0, 0, w, h); g.fillStyle = '#2A1E16'; g.font = '900 38px Mali'; g.textAlign = 'center'; g.fillText('TOOOM', w / 2, 62); g.fillStyle = '#6B4A35'; g.beginPath(); g.ellipse(80, 118, 16, 21, 0, 0, 7); g.fill(); [[60, 92], [73, 85], [87, 85], [100, 92]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); });
    const n = decal(0.3, 0.3, nt, -5.55, 2.12, BZ1 + 0.06); n.rotation.z = -0.2; }
  // one balloon has gone flat... and it has bunny ears
  { const b = balloons[0]; b.scale.set(1.1, 0.6, 1.0); b.position.y -= 0.6; b.userData.base = b.position.y;
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), T('#F2A7BE')); e.scale.set(0.8, 3.0, 0.6); e.position.set(sd * 0.1, 0.3, 0); e.rotation.z = -sd * 0.25; b.add(e); }); }
  // the office plant has been nibbled: leaves on the floor
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 6), T('#5E9E48')); l.rotation.x = -Math.PI / 2; l.scale.y = 1.8; l.position.set(-8.5 + Math.cos(i * 1.1) * 0.6, 0.04, -1.9 + Math.sin(i * 1.1) * 0.6); scene.add(l); }
}
return { EOTM, blinds: BLINDS, closeBlind, group: scene, X0, X1, Z0, Z1, POD, BOSS, DOOR, BX0, BX1, BZ0, BZ1, balloons, liftOpen, board, LIFT: { x: X0 + 0.7, z: 3.6 } };
}
