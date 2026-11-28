// Bunnybot (the scam robot): shared 3D model for Game 2 (the reveal portrait) and Game 3 (the showdown)
import * as THREE from 'three';
import { PAL, gradTex } from './world.js';
const G = PAL.glitch;
export function makeBunnybot() {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const add = (geo, mat, x, y, z, p = b) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const shell = M('#EDE7F6'), dark = M('#3A2C5C'), pur = M(G), pink = M(PAL.sakura);
  [-0.8, 0.8].forEach(x => { add(new THREE.CylinderGeometry(0.42, 0.5, 1.6, 10), dark, x, 0.8, 0); add(new THREE.BoxGeometry(1.1, 0.4, 1.5), pur, x, 0.2, 0.2); });
  const torso = add(new THREE.CylinderGeometry(1.5, 1.7, 2.4, 12), shell, 0, 2.8, 0);
  add(new THREE.BoxGeometry(1.6, 1.1, 0.2), dark, 0, 2.9, 1.55);
  const core = add(new THREE.CircleGeometry(0.34, 16), new THREE.MeshBasicMaterial({ color: G }), 0, 2.9, 1.66);
  [-1, 1].forEach(s => { const arm = new THREE.Group(); arm.position.set(s * 1.85, 3.6, 0); b.add(arm); add(new THREE.CylinderGeometry(0.32, 0.28, 1.8, 8), pur, 0, -0.8, 0, arm); add(new THREE.SphereGeometry(0.45, 10, 8), dark, 0, -1.8, 0, arm); arm.rotation.z = s * 0.25; b.userData['arm' + s] = arm; });
  const head = new THREE.Group(); head.position.set(0, 4.9, 0); b.add(head);
  const hb = add(new THREE.SphereGeometry(1.25, 16, 12), shell, 0, 0, 0, head); hb.scale.set(1.1, 0.95, 1);
  add(new THREE.BoxGeometry(1.7, 0.6, 0.3), dark, 0, 0.05, 1.08, head);
  const eyes = [-0.42, 0.42].map(x => add(new THREE.CircleGeometry(0.17, 12), new THREE.MeshBasicMaterial({ color: '#FF5C8A' }), x, 0.06, 1.24, head));
  [-0.55, 0.55].forEach((x, i) => { const ear = new THREE.Group(); ear.position.set(x, 0.9, -0.1); head.add(ear); const e = add(new THREE.CapsuleGeometry(0.28, 1.9, 4, 10), shell, 0, 1.15, 0, ear); e.scale.z = 0.6; add(new THREE.CapsuleGeometry(0.15, 1.5, 4, 8), pink, 0, 1.15, 0.12, ear); ear.rotation.z = i ? -0.15 : 0.15; b.userData['ear' + i] = ear; });
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), dark, 0.9, 1.2, -0.3, head); add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: G }), 0.9, 1.65, -0.3, head);
  root.userData = { height: 7.6, body: b, head, eyes, core };
  return root;
}
