// The route 70 city bus, shared by the bus cutscene (bus.js) and the village arrival (s2.js), so it looks the same in both.
import * as THREE from 'three';
import { place, gradTex } from './world.js';
export function makeCityBus(scene, WHEEL) {
const MAT = {}; const T = c => MAT[c] || (MAT[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex }));
function box(w, h, d, x, y, z, c, parent, shadow = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? T(c) : c); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
function cyl(rt, rb, h, x, y, z, c, parent, seg = 14) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), T(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const put = (parent, path, o) => { const m = place(scene, path, o); parent.add(m); return m; };
// ---------- the bus ----------
const C = { orange: '#E8762E', orangeHi: '#F4A72C', orangeDk: '#D9603B', cream: '#FBF3E4', stripe: '#4E9C7A', seat: '#2F6F8F', dark: '#3B2A20', frame: '#FFFDF6', metal: '#C9C2B8' };
const bus = new THREE.Group();
const body = new THREE.Group(); bus.add(body);
const L = 9.2, D = 2.4, ZF = D / 2;                     // length, depth; ZF = side facing the camera
const WY0 = 1.9, WY1 = 2.95;                           // window band
const WIN = [-3.3, -1.55, 0.2, 1.95];                  // window centres (x)
const WW = 1.55;
// skirt, stripe, upper body
box(L, 1.3, D, 0, 0.95, 0, C.cream, body);
box(L + 0.02, 0.22, D + 0.02, 0, 1.68, 0, C.stripe, body);
box(L + 0.02, 0.06, D + 0.04, 0, 1.8, 0, C.frame, body);
box(L, 0.4, 0.12, 0, 3.15, ZF - 0.06, C.orange, body);                       // above windows
box(L, 0.4, 0.12, 0, 3.15, -ZF + 0.06, C.orange, body);
box(L, 0.08, D, 0, 1.86, 0, C.orange, body);                                 // sill
box(L + 0.06, 0.18, D + 0.06, 0, 3.42, 0, C.orangeHi, body);                 // roof
box(L - 0.6, 0.14, D - 0.4, -0.2, 3.56, 0, C.orangeDk, body);
box(1.6, 0.26, 1.2, -2.2, 3.72, 0, C.cream, body);                           // aircon hump
box(0.12, WY1 - WY0 + 0.1, D, 0, (WY0 + WY1) / 2, 0, C.orange, new THREE.Group()); // (spare)
// posts between windows on both sides
const posts = [-4.6, ...WIN.map((x, i) => i < WIN.length - 1 ? (x + WIN[i + 1]) / 2 : null).filter(v => v !== null), 2.9];
[-4.6, -4.15, -2.425, -0.675, 1.075, 2.8].forEach(x => [ZF - 0.06, -ZF + 0.06].forEach(z => box(0.18, WY1 - WY0 + 0.16, 0.12, x, (WY0 + WY1) / 2, z, C.orange, body)));
box(0.2, 1.2, D, -4.5, (WY0 + WY1) / 2 + 0.05, 0, C.orange, body);           // rear end
// window frames + glass
const glass = new THREE.MeshToonMaterial({ color: '#CFEFF6', gradientMap: gradTex, transparent: true, opacity: 0.22, depthWrite: false });
const shineT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(30, h); g.lineTo(80, 0); g.lineTo(110, 0); g.lineTo(60, h); g.fill(); g.beginPath(); g.moveTo(90, h); g.lineTo(140, 0); g.lineTo(150, 0); g.lineTo(100, h); g.fill(); });
WIN.forEach(x => {
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(WW, WY1 - WY0), glass); gl.position.set(x, (WY0 + WY1) / 2, ZF + 0.005); gl.renderOrder = 3; body.add(gl);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(WW, WY1 - WY0), new THREE.MeshBasicMaterial({ map: shineT, transparent: true, depthWrite: false })); sh.position.set(x, (WY0 + WY1) / 2, ZF + 0.01); sh.renderOrder = 4; body.add(sh);
  box(WW + 0.08, 0.06, 0.06, x, WY1, ZF + 0.01, C.frame, body, false); box(WW + 0.08, 0.06, 0.06, x, WY0, ZF + 0.01, C.frame, body, false);
  box(WW + 0.02, 0.04, 0.05, x, WY0 + 0.55, ZF + 0.012, C.frame, body, false);   // sliding window rail
});
// interior: back wall, seats, hand straps
box(L - 0.4, 2.0, 0.06, -0.3, 2.3, -ZF + 0.15, '#FFE9D2', body, false);
box(L - 0.4, 0.06, D - 0.2, -0.3, 2.95, 0, '#FFFDF6', body, false);
cyl(0.025, 0.025, L - 1.2, -0.3, 2.85, 0.35, C.metal, body).rotation.z = Math.PI / 2;
WIN.forEach(x => {
  box(0.7, 0.9, 0.16, x - 0.3, 1.95, -0.1, C.seat, body); box(0.7, 0.9, 0.16, x + 0.45, 1.95, -0.1, C.seat, body);
  [-0.4, 0.4].forEach(o => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 14), T('#FFFDF6')); r.position.set(x + o, 2.62, 0.35); body.add(r); cyl(0.012, 0.012, 0.22, x + o, 2.76, 0.35, '#FFFDF6', body); });
});
// front: windshield, door, headlights, bumper
const FX = 4.6;
box(0.22, 1.4, D, FX - 0.11, 0.95, 0, C.cream, body);
box(0.12, 0.22, D, FX - 0.06, 1.68, 0, C.stripe, body);
const ws = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, D - 0.2), new THREE.MeshToonMaterial({ color: '#9FD3E6', gradientMap: gradTex, transparent: true, opacity: 0.6 })); ws.position.set(FX - 0.05, 2.55, 0); ws.rotation.z = -0.08; body.add(ws);
box(0.18, 0.4, D, FX - 0.15, 3.15, 0, C.orange, body);
box(0.08, 0.3, 1.4, FX + 0.01, 3.1, 0, C.dark, body, false);
const routeT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#3B2A20'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE08A'; g.font = '700 34px Mali'; g.textAlign = 'center'; g.fillText('70 บึงคาปี้', w / 2, 44); });
const rs = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.28), new THREE.MeshBasicMaterial({ map: routeT })); rs.position.set(FX + 0.06, 3.1, 0); rs.rotation.y = Math.PI / 2; rs.userData.flipText = true; body.add(rs);
// front door (side, near the front) with windows
const DX = 3.65;
box(1.0, 2.6, 0.06, DX, 1.65, ZF + 0.02, C.frame, body);
[DX - 0.24, DX + 0.24].forEach(x => { const g = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.0), new THREE.MeshToonMaterial({ color: '#BFE6F2', gradientMap: gradTex })); g.position.set(x, 2.4, ZF + 0.06); body.add(g); const g2 = g.clone(); g2.scale.y = 0.7; g2.position.y = 1.35; body.add(g2); });
box(0.04, 2.5, 0.05, DX, 1.65, ZF + 0.07, C.metal, body, false);
// wheel arches + bumpers + lights
[-2.75, 2.35].forEach(x => { const a = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24, 0, Math.PI), T('#6B5A4C')); a.position.set(x, 0.42, ZF + 0.012); body.add(a); });
box(L + 0.2, 0.22, D + 0.1, 0, 0.36, 0, C.metal, body);
box(0.1, 0.22, 0.5, FX + 0.05, 1.0, ZF - 0.35, '#FFE08A', body); box(0.1, 0.22, 0.5, FX + 0.05, 1.0, -ZF + 0.35, '#FFE08A', body);
box(0.1, 0.3, 0.3, -4.62, 1.1, ZF - 0.3, C.orangeDk, body);
// side signs: route board + agency sticker
const sideT = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#2F6F8F'; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); g.fillStyle = '#FFFDF6'; g.font = '700 46px Mali'; g.fillText('สาย 70', 26, 66); g.font = '600 32px Mali'; g.fillText('เมือง · ทางหลวง · บึงคาปี้', 26, 122); });
const side = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.47), new THREE.MeshToonMaterial({ map: sideT, gradientMap: gradTex })); side.position.set(-3.6, 1.15, ZF + 0.015); side.userData.flipText = true; body.add(side);
const dots = canvasTex(512, 32, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,140,128,.7)'; for (let x = 8; x < w; x += 22) { g.beginPath(); g.arc(x, 16, 3, 0, 7); g.fill(); } });
[0.72, 1.5].forEach(y => { const r = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.4, 0.06), new THREE.MeshBasicMaterial({ map: dots, transparent: true })); r.position.set(-0.6, y, ZF + 0.013); body.add(r); });
// wheels (from the car kit)
// each wheel sits in a pivot whose z axis is the axle, so spinning the pivot rolls it forward (no wobble)
const wheels = [-2.75, 2.35].flatMap(x => [ZF - 0.2, -ZF + 0.2].map(z => { const piv = new THREE.Group(); piv.position.set(x, 0.5, z); piv.userData.wheel = true; bus.add(piv); put(piv, WHEEL, { s: 1.65, ry: Math.PI / 2 }); return piv; }));
return { bus, body, wheels, L, D, ZF, WIN };
}
