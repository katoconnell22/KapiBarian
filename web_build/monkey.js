// Mr. Monkey, the Anti-Fraud Org boss: a very tall baboon in a navy suit.
// Built from simple low-poly shapes (Lil Gator style). Keeps the sketch's flexed arm.
import * as THREE from 'three';
import { gradTex, monkeyModel } from './world.js';

const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
const FUR = '#9C8F78', MANE = '#B9AE95', FACE = '#F2A7BE', RIDGE = '#E58AA6', SUIT = '#2F6F8F', SHIRT = '#FFFDF6', TIE = '#D9603B', SHOE = '#3B2A20', INK = '#2A1C14';
function mesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);

// the old hand-built baboon (kept as a fallback if the model file fails to load)
function makeOldBaboon() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const fur = M(FUR), mane = M(MANE), face = M(FACE), ridge = M(RIDGE), suit = M(SUIT), shirt = M(SHIRT), tie = M(TIE), shoe = M(SHOE), ink = M(INK), white = M('#FFFFFF');
  // long legs
  [-0.22, 0.22].forEach(x => {
    mesh(new THREE.CylinderGeometry(0.15, 0.13, 1.1, 8), suit, x, 0.62, 0, body);
    const s = mesh(ball(0.17, 1), shoe, x, 0.08, 0.08, body); s.scale.set(1, 0.55, 1.5);
  });
  // torso: suit jacket, shirt V, tie
  const torso = mesh(new THREE.CylinderGeometry(0.5, 0.42, 1.05, 10), suit, 0, 1.68, 0, body);
  const v = mesh(new THREE.ConeGeometry(0.2, 0.55, 3), shirt, 0, 1.98, 0.38, body); v.rotation.x = Math.PI; v.scale.z = 0.3;
  const t1 = mesh(new THREE.ConeGeometry(0.07, 0.5, 4), tie, 0, 1.86, 0.44, body); t1.rotation.x = Math.PI; t1.scale.z = 0.4;
  [-1, 1].forEach(s => mesh(new THREE.CircleGeometry(0.03, 8), M('#FFD27A'), s * 0.12, 1.45 + 0.0, 0.44, body));
  // shoulder mane
  const m1 = mesh(ball(0.55, 1), mane, 0, 2.24, -0.12, body); m1.scale.set(1.2, 0.42, 0.9);
  // tail
  // a smooth S-curled tail (tube along a curve), tucked into the lower back
  const tc = new THREE.CatmullRomCurve3([[0, 1.18, -0.36], [0, 1.0, -0.62], [0, 0.78, -0.82], [0, 0.74, -1.08], [0, 0.92, -1.22], [0, 1.1, -1.12], [0, 1.12, -0.96]].map(v => new THREE.Vector3(...v)));
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tc, 32, 0.055, 8, false), fur); tail.castShadow = true; body.add(tail);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), fur); tip.position.set(0, 1.12, -0.96); body.add(tip);
  // head with long baboon muzzle
  const head = new THREE.Group(); head.position.set(0, 2.74, 0.08); head.scale.setScalar(1.3); body.add(head);
  mesh(ball(0.36, 1), fur, 0, 0, 0, head);
  const tuft = mesh(ball(0.2, 0), mane, 0, 0.3, -0.05, head); tuft.scale.set(1.3, 0.6, 1);
  const muzzle = mesh(ball(0.19, 1), face, 0, -0.13, 0.34, head); muzzle.scale.set(0.95, 0.8, 1.45);
  [-1, 1].forEach(s => { const r = mesh(ball(0.06, 0), ridge, s * 0.07, -0.02, 0.5, head); r.scale.set(0.6, 0.6, 2.2); });
  [-1, 1].forEach(s => mesh(new THREE.CircleGeometry(0.03, 8), ink, s * 0.04, -0.1, 0.665, head));
  const mouth = mesh(new THREE.BoxGeometry(0.16, 0.025, 0.02), ink, 0, -0.24, 0.55, head);
  const brow = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.08), M('#6E6352'), 0, 0.15, 0.31, head); brow.rotation.x = -0.2;
  const eyes = [];
  [-1, 1].forEach(s => {
    const w = mesh(new THREE.CircleGeometry(0.075, 16), white, s * 0.11, 0.06, 0.345, head); w.rotation.y = s * 0.3;
    const p = mesh(new THREE.CircleGeometry(0.04, 12), ink, s * 0.105, 0.055, 0.355, head); p.rotation.y = s * 0.3; eyes.push(p);
  });
  [-1, 1].forEach(s => { const e = mesh(ball(0.08, 1), face, s * 0.34, 0.04, 0, head); e.scale.set(0.5, 1, 0.8); });
  // long arms: left relaxed, right flexing the bicep (from the sketch)
  const armL = new THREE.Group(); armL.position.set(-0.6, 2.05, 0); body.add(armL);
  mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.75, 8), suit, 0, -0.38, 0, armL);
  mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.6, 8), fur, 0, -1.0, 0.03, armL);
  mesh(ball(0.12, 1), face, 0, -1.33, 0.05, armL);
  armL.rotation.z = -0.08;
  const armR = new THREE.Group(); armR.position.set(0.6, 2.05, 0); body.add(armR);
  const up = new THREE.Group(); armR.add(up); up.rotation.z = 1.35;
  mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.5, 8), suit, 0, -0.18, 0, up);
  const bicep = mesh(ball(0.2, 1), suit, 0, -0.38, 0, up); bicep.scale.set(1, 1.3, 1);
  const elbow = new THREE.Group(); elbow.position.set(0, -0.6, 0); up.add(elbow); elbow.rotation.z = 1.85;
  mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.55, 8), fur, 0, -0.28, 0, elbow);
  mesh(ball(0.14, 1), face, 0, -0.6, 0, elbow);
  root.userData = { height: 3.2, head, eyes, bicep, body, mouth, phase: 0, walk: 0, limbs: {} };
  return root;
}

// ---------- Mr. Monkey, new model (28 Nov, drawn by the team) ----------
// The model is one still mesh set, so the arms and legs are cut off by position and hung on pivot groups:
// arms swing when walking and can be raised (zapper, carrying), legs swing when walking.
const S = 3.2 / 2.24;   // same height as the old Mr. Monkey (3.2), so every scene keeps its framing
const ARM_X = 0.3, ARM_Y0 = 0.15, ARM_Y1 = 1.5, LEG_Y = 0.6;   // the arm and the chest are one surface above about 1.15, so the cut is at 1.5 and a filler hides the gap
function partOf(cx, cy) {
  if ((Math.abs(cx) >= ARM_X || (Math.abs(cx) >= 0.23 && cy < 0.6)) && cy > ARM_Y0 && cy < ARM_Y1) return cx < 0 ? 'armL' : 'armR';   // the inner side of each fist sits a little closer in
  if (cy < LEG_Y && Math.abs(cx) < ARM_X) return cx < 0 ? 'legL' : 'legR';
  return 'rest';
}
let parts = null;   // geometry pieces, cut once and shared by every Mr. Monkey
function cutModel(src) {
  const out = { rest: [], armL: [], armR: [], legL: [], legR: [] }, box = {};
  src.updateMatrixWorld(true);
  src.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); const P = g.attributes.position;
    const I = g.index ? g.index.array : [...Array(P.count).keys()];
    const bins = { rest: [], armL: [], armR: [], legL: [], legR: [] };
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2];
      bins[partOf((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getY(a) + P.getY(b) + P.getY(c)) / 3)].push(a, b, c);
    }
    if (o.material.name === 'fur' && g.attributes.color) { const C = g.attributes.color, avg = [0, 0, 0]; for (let i = 0; i < C.count; i++) { avg[0] += C.getX(i); avg[1] += C.getY(i); avg[2] += C.getZ(i); } out.furColor = o.material.color.clone().multiply(new THREE.Color(avg[0] / C.count, avg[1] / C.count, avg[2] / C.count)); }
    const name = o.material.name, contour = /contour/.test(o.name) || name === 'contour';
    const mat = contour ? new THREE.MeshBasicMaterial({ color: o.material.color, vertexColors: !!g.attributes.color })
      : new THREE.MeshToonMaterial({ color: o.material.color, vertexColors: !!g.attributes.color, gradientMap: gradTex });
    mat.name = name === 'eye' ? 'Eye' : name;   // the portrait renderer finds the eyes by this name
    for (const k in bins) { if (!bins[k].length) continue; const gg = g.clone(); gg.setIndex(bins[k]); gg.computeBoundingBox(); out[k].push({ geo: gg, mat, contour });
      const bb = gg.boundingBox; box[k] = box[k] ? box[k].union(bb) : bb.clone(); }
  });
  // pivots: shoulders at the top of each arm, hips at the top of each leg
  out.pivot = {};
  for (const k of ['armL', 'armR', 'legL', 'legR']) { const b = box[k]; if (!b) continue; out.pivot[k] = new THREE.Vector3(k[0] === 'a' ? Math.sign(b.min.x + b.max.x) * 0.38 : (b.min.x + b.max.x) / 2, k[0] === 'a' ? 1.42 : LEG_Y, k[0] === 'a' ? 0.04 : (b.min.z + b.max.z) / 2); }
  return out;
}
function makeMonkeyAgent() {
  if (!parts) parts = cutModel(monkeyModel());
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const inner = new THREE.Group(); inner.scale.setScalar(S); body.add(inner);
  const mats = new Map(), own = m => mats.get(m) || mats.set(m, m.clone()).get(m);   // own materials per Mr. Monkey (scenes tint the clones purple)
  const add = (list, parent, off) => list.forEach(({ geo, mat }) => { const m = new THREE.Mesh(geo, own(mat)); m.castShadow = true; if (off) m.position.copy(off).negate(); parent.add(m); });
  add(parts.rest, inner);
  { // a fur-coloured core inside the chest: only seen through the gap when an arm is raised
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshToonMaterial({ color: parts.furColor || '#7A6448', gradientMap: gradTex }));
    core.scale.set(0.34, 0.36, 0.2); core.position.set(0, 1.25, 0.02); inner.add(core); }
  const limbs = {};
  for (const k of ['armL', 'armR', 'legL', 'legR']) {
    const pv = parts.pivot[k]; if (!pv) continue;
    // body > [arm group at the shoulder] > up > el > meshes, the shape the scenes already use to raise an arm
    const g = new THREE.Group(); g.position.copy(pv).multiplyScalar(S); body.add(g);
    const up = new THREE.Group(), el = new THREE.Group(); g.add(up); up.add(el); el.scale.setScalar(S);
    add(parts[k], el, pv);
    if (k[0] === 'a') {   // a round shoulder that fills the gap when the arm is raised
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshToonMaterial({ color: parts.furColor || '#7A6448', gradientMap: gradTex }));
      sh.scale.set(0.9, 1.1, 0.9); el.add(sh);
    }
    else { const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.16, 10), new THREE.MeshToonMaterial({ color: parts.furColor || '#7A6448', gradientMap: gradTex })); hp.position.y = 0.02; el.add(hp); }   // fills the hip cut
    limbs[k] = g;
  }
  const head = new THREE.Group(); body.add(head);   // the head is part of the body mesh; kept so old code that sways it still works
  root.userData = { height: 3.2, head, eyes: null, bicep: new THREE.Object3D(), body, mouth: null, phase: 0, walk: 0, limbs, agent: true, armL: limbs.armL, armR: limbs.armR, isBaboon: true };
  return root;
}
export function makeBaboon() { try { if (monkeyModel()) return makeMonkeyAgent(); } catch (e) { console.warn('[kapi] new monkey failed, using the old one', e); } return makeOldBaboon(); }
export const makeMonkey = makeBaboon;

export function animateMonkey(m, dt, t, flex = 0) {
  const u = m.userData;
  if (u.agent) {   // new model: breathe, and swing arms and legs while he is moving
    u.body.scale.y = 1 + Math.sin(t * 2) * 0.01;
    const p = m.position, lp = u.lastPos || (u.lastPos = p.clone()), moved = p.distanceTo(lp) > 0.002; lp.copy(p);
    u.walk += ((moved ? 1 : 0) - u.walk) * 0.2; u.phase += moved ? 0.25 : 0;
    const sw = Math.sin(u.phase) * 0.5 * u.walk, L = u.limbs;
    if (L.legL) L.legL.rotation.x = sw; if (L.legR) L.legR.rotation.x = -sw;
    // arms swing too, unless a scene is holding them up (it sets userData.armHold)
    if (!u.armHold) { if (L.armL) L.armL.rotation.x = -sw * 0.8; if (L.armR) L.armR.rotation.x = sw * 0.8; }
    return;
  }
  u.body.scale.y = 1 + Math.sin(t * 2) * 0.01;
  u.head.rotation.z = Math.sin(t * 1.3) * 0.04;
  const pump = 1 + (Math.max(0, Math.sin(t * 3)) * 0.18 + 0.04) * flex;
  u.bicep.scale.set(pump, 1.3 * pump, pump);
}
