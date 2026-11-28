// Office coworkers: simple low-poly animals in the Lil Gator style (original designs).
import * as THREE from 'three';
import { gradTex } from './world.js';

const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
const INK = '#2A1C14';
function mesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
function eyes(head, y, z, spread, r = 0.07, tilt = 0.3) {
  [-1, 1].forEach(s => {
    const w = mesh(new THREE.CircleGeometry(r, 16), M('#FFFFFF'), s * spread, y, z, head); w.rotation.y = s * tilt;
    const p = mesh(new THREE.CircleGeometry(r * 0.5, 12), M(INK), s * spread * 0.96, y - r * 0.1, z + 0.01, head); p.rotation.y = s * tilt;
  });
}
function legs(body, col, h = 0.28, gap = 0.12) { [-gap, gap].forEach(x => mesh(new THREE.CylinderGeometry(0.06, 0.06, h, 6), M(col), x, h / 2, 0, body)); }
function shirt(body, y, r, col, tie) {
  const s = mesh(new THREE.CylinderGeometry(r * 0.92, r, 0.42, 10), M(col), 0, y, 0, body);
  if (tie) { const t = mesh(new THREE.ConeGeometry(0.045, 0.28, 4), M(tie), 0, y + 0.02, r * 0.95, body); t.rotation.x = Math.PI; t.scale.z = 0.4; }
  return s;
}

const KINDS = {
  fish(body) {   // teal fish in a shirt, tie and round glasses
    legs(body, '#2F6F8F', 0.3, 0.1);
    shirt(body, 0.5, 0.3, '#FFFDF6', '#2F6F8F');
    const head = new THREE.Group(); head.position.set(0, 1.0, 0); body.add(head);
    const b = mesh(ball(0.36, 1), M('#7FCFC4'), 0, 0, 0, head); b.scale.set(0.85, 1.05, 1.1);
    const belly = mesh(ball(0.26, 1), M('#BFE6E0'), 0, -0.08, 0.15, head); belly.scale.set(0.8, 0.9, 0.8);
    const tail = mesh(new THREE.ConeGeometry(0.2, 0.32, 4), M('#4E9E94'), 0, 0.05, -0.45, head); tail.rotation.x = -Math.PI / 2;
    const fin = mesh(new THREE.ConeGeometry(0.12, 0.3, 3), M('#4E9E94'), 0, 0.42, -0.05, head); fin.rotation.x = -0.4;
    [-1, 1].forEach(s => { const f = mesh(new THREE.ConeGeometry(0.08, 0.22, 3), M('#4E9E94'), s * 0.32, -0.1, 0, head); f.rotation.z = s * 1.9; });
    eyes(head, 0.08, 0.36, 0.13, 0.09);
    [-1, 1].forEach(s => { const g = mesh(new THREE.TorusGeometry(0.1, 0.015, 6, 16), M(INK), s * 0.13, 0.07, 0.39, head); g.rotation.y = s * 0.3; });
    mesh(new THREE.TorusGeometry(0.04, 0.015, 6, 12), M(INK), 0, -0.13, 0.38, head);
    head.scale.setScalar(0.86); head.position.y = 1.08;
    // water-filled bubble helmet (our own take: round bowl, collar, little bubbles)
    const water = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), new THREE.MeshToonMaterial({ color: '#9FDDF0', gradientMap: gradTex, transparent: true, opacity: 0.38, depthWrite: false }));
    water.position.set(0, 1.08, 0); water.renderOrder = 2; body.add(water);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75 })); shine.scale.set(0.6, 1.4, 0.3); shine.position.set(-0.26, 1.32, 0.38); body.add(shine);
    const collar = mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 20), M('#F4A72C'), 0, 0.66, 0, body); collar.rotation.x = Math.PI / 2;
    const rim = mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 16), M('#F4A72C'), 0, 1.58, 0, body); rim.rotation.x = Math.PI / 2;
    const bubbles = [0, 1, 2].map(i => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035 + i * 0.01, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.8 })); b.position.set(0.16 - i * 0.12, 0.8, 0.2); b.userData.k = i; body.add(b); return b; });
    body.userData.bubbles = bubbles;
    return 1.65;
  },
  duck(body) {
    legs(body, '#F4A72C', 0.22, 0.1);
    const b = mesh(ball(0.34, 1), M('#FFFDF6'), 0, 0.5, 0, body); b.scale.set(1, 1.05, 1.1);
    shirt(body, 0.48, 0.33, '#7FCFC4');
    const head = new THREE.Group(); head.position.set(0, 0.98, 0.02); body.add(head);
    mesh(ball(0.24, 1), M('#FFFDF6'), 0, 0, 0, head);
    const beak = mesh(ball(0.1, 0), M('#F4A72C'), 0, -0.04, 0.24, head); beak.scale.set(1.4, 0.45, 1.3);
    eyes(head, 0.06, 0.2, 0.1, 0.055);
    [-1, 1].forEach(s => { const w = mesh(ball(0.12, 0), M('#F3E7D0'), s * 0.34, 0.55, 0, body); w.scale.set(0.5, 1, 1.2); });
    return 1.25;
  },
  cat(body) {
    legs(body, '#6E6258', 0.28, 0.1);
    shirt(body, 0.52, 0.28, '#F2A7BE');
    const head = new THREE.Group(); head.position.set(0, 0.98, 0); body.add(head);
    const h = mesh(ball(0.3, 1), M('#C9BFB4'), 0, 0, 0, head); h.scale.set(1.1, 0.95, 1);
    [-1, 1].forEach(s => { const e = mesh(new THREE.ConeGeometry(0.1, 0.18, 4), M('#C9BFB4'), s * 0.18, 0.28, 0, head); e.rotation.z = -s * 0.25; });
    const mz = mesh(ball(0.12, 1), M('#FFF6EA'), 0, -0.08, 0.24, head); mz.scale.set(1.3, 0.8, 0.8);
    mesh(ball(0.035, 0), M('#E58AA6'), 0, -0.02, 0.33, head);
    eyes(head, 0.06, 0.27, 0.12, 0.06);
    const tail = mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 12, Math.PI), M('#C9BFB4'), 0, 0.45, -0.3, body); tail.rotation.y = Math.PI / 2;
    // phone held to the ear
    const ph = mesh(new THREE.BoxGeometry(0.05, 0.18, 0.1), M('#2F6F8F'), 0.3, 1.0, 0.05, body);
    return 1.3;
  },
  turtle(body) {
    legs(body, '#A9CF85', 0.24, 0.12);
    const shell = mesh(ball(0.38, 1), M('#3F7A4F'), 0, 0.6, -0.12, body); shell.scale.set(1, 1.05, 0.75);
    [0, 1, 2].forEach(i => { const p = mesh(new THREE.CircleGeometry(0.1, 6), M('#5FA05A'), (i - 1) * 0.18, 0.62 + (i % 2) * 0.12, -0.41, body); p.rotation.y = Math.PI; });
    const belly = mesh(ball(0.3, 1), M('#F3E7B5'), 0, 0.55, 0.06, body); belly.scale.set(0.9, 1, 0.6);
    const head = new THREE.Group(); head.position.set(0, 1.08, 0.05); body.add(head);
    mesh(ball(0.22, 1), M('#A9CF85'), 0, 0, 0, head);
    eyes(head, 0.05, 0.19, 0.09, 0.055);
    mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), M('#F2A7BE'), 0.32, 0.72, 0.18, body);
    return 1.35;
  },
  owl(body) {
    legs(body, '#F4A72C', 0.2, 0.1);
    const b = mesh(ball(0.38, 1), M('#C98A55'), 0, 0.62, 0, body); b.scale.set(1, 1.25, 0.95);
    const belly = mesh(ball(0.28, 1), M('#F3E2C4'), 0, 0.55, 0.14, body); belly.scale.set(0.9, 1.15, 0.7);
    const head = new THREE.Group(); head.position.set(0, 1.12, 0); body.add(head);
    mesh(ball(0.3, 1), M('#C98A55'), 0, 0, 0, head);
    [-1, 1].forEach(s => { const t = mesh(new THREE.ConeGeometry(0.07, 0.18, 4), M('#9C6638'), s * 0.2, 0.28, 0, head); t.rotation.z = -s * 0.4; });
    [-1, 1].forEach(s => { const d = mesh(new THREE.CircleGeometry(0.12, 16), M('#F3E2C4'), s * 0.12, 0.03, 0.27, head); d.rotation.y = s * 0.3; });
    eyes(head, 0.03, 0.29, 0.12, 0.08);
    const beak = mesh(new THREE.ConeGeometry(0.04, 0.1, 4), M('#F4A72C'), 0, -0.08, 0.3, head); beak.rotation.x = Math.PI;
    mesh(new THREE.BoxGeometry(0.26, 0.34, 0.03), M('#FFFDF6'), 0.2, 0.62, 0.36, body);
    return 1.45;
  },
  frog(body) {
    legs(body, '#5FA05A', 0.26, 0.12);
    shirt(body, 0.5, 0.3, '#FFE08A', '#2F6F8F');
    const head = new THREE.Group(); head.position.set(0, 0.92, 0); body.add(head);
    const h = mesh(ball(0.3, 1), M('#8DBF5A'), 0, 0, 0, head); h.scale.set(1.25, 0.8, 1);
    [-1, 1].forEach(s => mesh(ball(0.12, 1), M('#8DBF5A'), s * 0.17, 0.2, 0.08, head));
    [-1, 1].forEach(s => { const w = mesh(new THREE.CircleGeometry(0.075, 16), M('#FFFFFF'), s * 0.17, 0.22, 0.2, head); const p = mesh(new THREE.CircleGeometry(0.038, 12), M(INK), s * 0.17, 0.21, 0.21, head); });
    mesh(new THREE.TorusGeometry(0.12, 0.012, 4, 16, Math.PI), M(INK), 0, -0.02, 0.29, head).rotation.z = Math.PI;
    mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 10), M('#FFFDF6'), 0.32, 0.62, 0.15, body);
    return 1.25;
  },
};

export function makeCritter(kind) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const h = KINDS[kind](body);
  root.userData = { height: h, body, kind, phase: Math.random() * 6 };
  return root;
}
export function animateCritter(c, dt, t) {
  const u = c.userData;
  u.body.position.y = Math.abs(Math.sin(t * 2 + u.phase)) * 0.03;
  u.body.rotation.z = Math.sin(t * 1.5 + u.phase) * 0.03;
  (u.body.userData.bubbles || []).forEach(b => { const k = ((t * 0.5 + b.userData.k * 0.33) % 1); b.position.y = 0.78 + k * 0.7; b.position.x = 0.16 - b.userData.k * 0.12 + Math.sin(t * 3 + b.userData.k) * 0.03; b.material.opacity = 0.8 * Math.sin(k * Math.PI); });
}
