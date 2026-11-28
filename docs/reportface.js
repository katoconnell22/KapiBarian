/* Kapi's face for each tab of the report book, rendered from the real 3D model (games only: needs three.js).
   g1 plain Kapi, g2 the super suit, g3 the suit with a phone (Phone Dive), g4 the suit, proud, all: the suit with a medal.
   Mood follows the stars: 3 happy, 2 neutral, 1 worried. */
import * as THREE from 'three';
import { portrait } from './portrait.js';
import { PAL, gradTex } from './world.js';

export const SUIT = { polo: PAL.river, trim: PAL.yuzu, collar: '#FFE08A', scarf: PAL.yuzu, scarfDark: PAL.yuzu2, scarfLight: '#FFCB6B', kapi: true, hero: true };
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex });
function suitUp(c) {
  if (c.userData.hero) return;   /* the suit model already has its cape and star */
  const h = c.userData.height;
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6, 1, 4), new THREE.MeshToonMaterial({ color: PAL.maple, gradientMap: gradTex, side: THREE.DoubleSide }));
  cape.geometry.translate(0, -0.3, 0); cape.position.set(0, h * 0.62, -0.3); cape.rotation.x = 0.25; c.add(cape);
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), toon('#FFE08A')); emblem.position.set(0, h * 0.46, 0.33); c.add(emblem);
}
function phone(c) {
  const h = c.userData.height, g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.03), toon('#3B3F4A')); g.add(b);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.23), new THREE.MeshBasicMaterial({ color: '#7FE0C9' })); s.position.z = 0.017; g.add(s);
  g.position.set(0.3, h * 0.42, 0.3); g.rotation.set(-0.2, -0.3, 0.15); c.add(g);
}
function medal(c) {
  const h = c.userData.height, g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 20), toon('#F4C430')); disc.rotation.x = Math.PI / 2; g.add(disc);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.06, 5), toon('#FFF3B0')); star.position.z = 0.017; g.add(star);
  [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.01), toon(sd < 0 ? '#D9603B' : '#2F6F8F')); r.position.set(sd * 0.04, 0.12, -0.005); r.rotation.z = sd * 0.35; g.add(r); });
  g.position.set(0, h * 0.5, 0.36); c.add(g);
}
const EXTRA = { g1: null, g2: suitUp, g3: c => { suitUp(c); phone(c); }, g4: suitUp, all: c => { suitUp(c); medal(c); } };
export const moodFor = stars => stars >= 3 ? 'happy' : stars === 2 ? 'neutral' : 'worried';
export function reportFace(tab, stars = 3) {
  try {
    return portrait(tab === 'g1' ? { kapi: true } : SUIT, { side: 'L', mood: moodFor(stars), key: 'rb_' + tab, extra: EXTRA[tab] || undefined, full: true });
  } catch (e) { return ''; }
}
