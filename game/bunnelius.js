// Bunnelius: the villain behind Bunnybot. A real-looking rabbit (white with brown patches, long brown ears),
// sitting upright like the reference photo, with a streamer's headset and a villain's purple cape.
import * as THREE from 'three';
import { PAL, gradTex } from './world.js';

export function makeBunnelius({ cape = true, headset = true, innocent = false } = {}) {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const M = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
  const add = (geo, mat, x, y, z, p = b) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const white = M('#F7F2EA'), brown = M('#8A6248'), dark = M('#5A3E2E'), pink = M('#F2A7BE'), ink = new THREE.MeshBasicMaterial({ color: '#1A1210' }), purple = M(PAL.glitch || '#8B5CF6');
  // body: a soft pear, sitting up
  const body = add(new THREE.SphereGeometry(0.62, 22, 16), white, 0, 0.62, 0); body.scale.set(1, 1.08, 0.95);
  const patch = add(new THREE.SphereGeometry(0.4, 16, 12), brown, -0.34, 0.86, -0.1); patch.scale.set(0.8, 1.1, 0.9);
  add(new THREE.SphereGeometry(0.3, 14, 10), brown, 0.3, 0.5, -0.32);
  // feet and front paws
  [-0.28, 0.28].forEach(x => { const f = add(new THREE.SphereGeometry(0.2, 12, 8), white, x, 0.1, 0.36); f.scale.set(0.8, 0.5, 1.5); });
  [-0.2, 0.2].forEach(x => { const p = add(new THREE.SphereGeometry(0.12, 10, 8), white, x, 0.5, 0.5); p.scale.set(1, 1.3, 1); });
  add(new THREE.SphereGeometry(0.16, 10, 8), white, 0, 0.42, -0.6);   // tail
  // head
  const head = new THREE.Group(); head.position.set(0, 1.42, 0.08); b.add(head);
  const hd = add(new THREE.SphereGeometry(0.46, 22, 16), white, 0, 0, 0, head); hd.scale.set(1.02, 0.95, 1);
  add(new THREE.SphereGeometry(0.3, 14, 10), brown, -0.22, 0.12, -0.08, head).scale.set(1, 1.1, 1.1);   // brown cap over one eye, like the photo
  add(new THREE.SphereGeometry(0.22, 14, 10), white, 0, -0.14, 0.34, head).scale.set(1.25, 0.8, 0.9);   // muzzle
  add(new THREE.SphereGeometry(0.05, 10, 8), pink, 0, -0.06, 0.52, head);   // nose
  const eyes = [-0.22, 0.22].map(x => { const e = add(new THREE.SphereGeometry(0.075, 12, 10), ink, x, 0.06, 0.38, head); add(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), x - 0.02, 0.09, 0.45, head); return e; });
  // smug villain brows
  if (!innocent) [-1, 1].forEach(s => { const br = add(new THREE.BoxGeometry(0.15, 0.025, 0.02), ink, s * 0.22, 0.17, 0.41, head); br.rotation.z = s * 0.35; });
  // whiskers
  [-1, 1].forEach(s => [0, 1].forEach(k => { const w = add(new THREE.CylinderGeometry(0.004, 0.004, 0.36, 4), ink, s * 0.26, -0.12 - k * 0.05, 0.42, head); w.rotation.z = Math.PI / 2 + s * (0.12 - k * 0.2); }));
  // long ears (brown outside, pink inside), a little apart
  const ears = [-1, 1].map(s => {
    const ear = new THREE.Group(); ear.position.set(s * 0.17, 0.36, -0.04); ear.rotation.z = -s * 0.16; head.add(ear);
    add(new THREE.CapsuleGeometry(0.11, 0.62, 4, 10), brown, 0, 0.4, 0, ear).scale.set(1.15, 1, 0.55);
    add(new THREE.CapsuleGeometry(0.065, 0.5, 4, 8), pink, 0, 0.42, 0.05, ear).scale.set(1.1, 1, 0.4);
    return ear;
  });
  if (headset) {   // he is live-streaming
    add(new THREE.TorusGeometry(0.47, 0.025, 6, 24, Math.PI), dark, 0, 0.02, -0.05, head);   // ear to ear, over the top
    [-1, 1].forEach(s => add(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12), dark, s * 0.47, 0.0, 0, head).rotation.z = Math.PI / 2);
    const mic = add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), dark, 0.36, -0.18, 0.24, head); mic.rotation.set(0.9, 0, 0.6);
    add(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#D93A34' }), 0.22, -0.3, 0.38, head);
  }
  if (cape) {
    const c = add(new THREE.CylinderGeometry(0.42, 0.82, 1.1, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9), purple, 0, 0.72, -0.05); c.material = c.material.clone(); c.material.side = THREE.DoubleSide;
    const collar = add(new THREE.TorusGeometry(0.4, 0.06, 6, 18, Math.PI), purple, 0, 1.12, 0); collar.rotation.x = Math.PI / 2; collar.rotation.z = Math.PI;
    add(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFE08A' }), 0, 1.1, 0.42);
  }
  root.userData = { height: 2.4, body: b, head, eyes, ears };
  return root;
}
// a little idle: ears twitch, head bobs (call each frame)
export function animateBunnelius(o, t) {
  const u = o.userData; if (!u.head) return;
  u.head.rotation.z = Math.sin(t * 1.3) * 0.05; u.ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 3 + i) * 0.08; });
}
