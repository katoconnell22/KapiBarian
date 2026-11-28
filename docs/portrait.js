// Renders bust portraits of the 3D characters for the visual-novel dialogue,
// then draws expression swaps (eyes, brows, sweat) on top in 2D.
import * as THREE from 'three';
import { makeCapy } from './world.js';
let R = null;
const W = 420, H = 520;
const cache = new Map();

function eyeSpots(obj) {
  obj.updateMatrixWorld(true);
  if (obj.userData.eyes && !obj.userData.inner) return obj.userData.eyes.map(e => ({ p: e.getWorldPosition(new THREE.Vector3()), r: 0.07 }));
  const pts = [];
  obj.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.name === 'Eye') { const a = o.geometry.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) pts.push(v.fromBufferAttribute(a, i).clone().applyMatrix4(o.matrixWorld)); } });
  if (!pts.length) return [];
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  return [pts.filter(p => p.x < cx), pts.filter(p => p.x >= cx)].filter(g => g.length).map(g => {
    const c = g.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / g.length);
    return { p: c, r: Math.max(...g.map(p => p.distanceTo(c))) };
  });
}

function overlay(ctx, spots, mood, monkey = false) {
  if (!mood || mood === 'neutral') return;
  const ink = '#2A1C14';
  // sample skin colour above the eye nearest the camera (largest), use it for both eyes
  const near = spots.reduce((a, b) => (b.r > a.r ? b : a), spots[0] || { x: 0, y: 0, r: 1 });
  const px = ctx.getImageData(Math.round(near.x), Math.round(near.y - near.r * 2.2), 1, 1).data;
  const fur = `rgb(${px[0]},${px[1]},${px[2]})`;
  spots.forEach((s, i) => {
    const { x, y, r } = s, side = i === 0 ? -1 : 1;
    ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, r * 0.45);
    if (mood === 'happy') {
      ctx.fillStyle = fur; ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + r * 0.45, r * 0.9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (mood === 'think') {
      ctx.fillStyle = fur; ctx.fillRect(x - r * 1.3, y - r * 1.4, r * 2.6, r * 1.35);
      ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.05); ctx.lineTo(x + r, y - r * 0.05); ctx.stroke();
    } else if (mood === 'surprised') {
      if (monkey) {   /* 28 Nov: Mr. Monkey keeps his own eyes; only his brows jump up in a high arch */
        ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, r * 0.32);
        ctx.beginPath(); ctx.arc(x, y - r * 0.9, r * 1.15, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else {
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x, y, r * 1.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.4, y - r * 0.45, r * 0.38, 0, 7); ctx.fill();
      }
    } else if (mood === 'worried') {
      ctx.beginPath(); ctx.moveTo(x - r * 1.1, y - r * (side < 0 ? 1.7 : 2.4)); ctx.lineTo(x + r * 1.1, y - r * (side < 0 ? 2.4 : 1.7)); ctx.stroke();
    }
  });
  if (mood === 'worried' && spots.length) {
    const s = spots[spots.length - 1], x = s.x + s.r * 5, y = s.y - s.r * 3;
    ctx.fillStyle = '#8FD3F0'; ctx.strokeStyle = '#3F86A3'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + 14, y, x, y + 10); ctx.quadraticCurveTo(x - 14, y, x, y - 22); ctx.fill(); ctx.stroke();
  }
}

// opts: side 'L'|'R', mood, build (fn returning an Object3D), extra(obj)
export function portrait(look, { side = 'L', mood = 'neutral', build, extra, key, full = false } = {}) {
  const ck = (key || JSON.stringify(look)) + side + mood + (full ? 'F' : '');
  if (cache.has(ck)) return cache.get(ck);
  if (!R) { R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H); }
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight('#FFFFFF', '#E9C99A', 1.9));
  const dl = new THREE.DirectionalLight('#FFF6E6', 1.8); dl.position.set(side === 'L' ? 3 : -3, 5, 5); s.add(dl);
  const c = build ? build() : makeCapy(look); s.add(c);
  if (extra) extra(c);
  c.rotation.y = side === 'L' ? 0.3 : -0.3;
  const h = c.userData.height;
  const cam = new THREE.PerspectiveCamera(26, W / H, 0.05, 50);
  const far = h > 2.5 ? 2.25 : 2.55; if (full) { cam.position.set(0, h * 0.6, h * 3.05); cam.lookAt(0, h * 0.5, 0); } else { cam.position.set(0, h * 0.74, h * far); cam.lookAt(0, h * (h > 2.5 ? 0.68 : 0.56), 0); }
  R.render(s, cam);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(R.domElement, 0, 0);
  const spots = eyeSpots(c).map(e => {
    const a = e.p.clone().project(cam), b = e.p.clone().add(new THREE.Vector3(e.r, 0, 0)).project(cam);
    return { x: (a.x + 1) / 2 * W, y: (1 - a.y) / 2 * H, r: Math.max(5, Math.abs(b.x - a.x) / 2 * W) };
  });
  overlay(ctx, spots, mood, !!(c.userData && c.userData.agent));
  const url = cv.toDataURL('image/png');
  cache.set(ck, url);
  return url;
}
