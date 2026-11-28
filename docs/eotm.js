// "Employee of the month" frames on the office wall (Game 1, 2, 3).
// From Game 2 on, Kapi's photo is taped crookedly over the snow leopard: a quick, badly done job, so the
// leopard's ears and paw still peek out and the old name is crossed out with a sticky note on top.
import * as THREE from 'three';

const load = src => new Promise(r => { if (!src) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });

export function eotmFrame(scene, { src, name, month, kapi = null, kapiName = '', x, y, z, ry = 0, w = 1.05, peel = 0 }) {
  let PEEL = peel, imgs = [null, null];
  const W = 512, H = 700, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const PX = 70, PY = 132, PW = W - 140, PH = 400;
  const draw = (img, kimg) => {
    c.fillStyle = '#7A4A26'; c.fillRect(0, 0, W, H); c.fillStyle = '#A0673A'; c.fillRect(14, 14, W - 28, H - 28);
    c.fillStyle = '#FFF9EE'; c.fillRect(40, 40, W - 80, H - 80);
    c.fillStyle = '#F4A72C'; c.fillRect(40, 40, W - 80, 74); c.fillStyle = '#FFFDF6'; c.textAlign = 'center'; c.font = '700 40px Mali'; c.fillText('พนักงานดีเด่น', W / 2, 92);
    c.font = '40px serif'; c.fillText('⭐', 92, 96); c.fillText('⭐', W - 92, 96);
    c.fillStyle = '#E8F4F2'; c.fillRect(PX, PY, PW, PH);
    if (img) { const r = Math.min(PW / img.width, PH / img.height), iw = img.width * r, ih = img.height * r; c.drawImage(img, W / 2 - iw / 2, PY + PH - ih, iw, ih); }
    c.strokeStyle = '#E2A93C'; c.lineWidth = 6; c.strokeRect(PX, PY, PW, PH);
    c.fillStyle = '#E2A93C'; c.fillRect(110, 556, W - 220, 92); c.fillStyle = '#3B2A20'; c.font = '700 38px Mali'; c.fillText(name, W / 2, 600); c.font = '600 26px Mali'; c.fillText('ประจำเดือน' + month, W / 2, 636);
    if (kimg) {
      // Kapi's photo, printed on plain paper and taped on crooked
      c.save(); c.translate(W / 2 + 14, PY + 230); c.rotate(-0.16);
      const kw = 250, kh = 270, f = 40 + PEEL * 150;
      c.save(); if (PEEL > 0) { c.beginPath(); c.rect(-400, -400, 800, 800); c.moveTo(kw / 2 - f, -kh / 2 - 30); c.lineTo(kw / 2 + 30, -kh / 2 - 30); c.lineTo(kw / 2 + 30, -kh / 2 + f); c.closePath(); c.clip('evenodd'); }
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-kw / 2 + 8, -kh / 2 + 10, kw, kh);
      c.fillStyle = '#FFFFFF'; c.fillRect(-kw / 2, -kh / 2, kw, kh);
      c.fillStyle = '#FFE9C9'; c.fillRect(-kw / 2 + 10, -kh / 2 + 10, kw - 20, kh - 46);
      const r = Math.min((kw - 20) / kimg.width, (kh - 46) / kimg.height), iw = kimg.width * r, ih = kimg.height * r;
      c.drawImage(kimg, -iw / 2, -kh / 2 + 10 + (kh - 46 - ih), iw, ih);
      c.restore();
      c.fillStyle = '#3B2A20'; c.font = '600 22px Mali'; c.fillText('(ปริ้นท์ด่วน)', 0, kh / 2 - 12);
      if (PEEL > 0) {   // the print is peeling: top-right corner folds down, showing the leopard underneath
        c.fillStyle = '#EDE6D6'; c.beginPath(); c.moveTo(kw / 2 - f, -kh / 2); c.lineTo(kw / 2, -kh / 2 + f); c.lineTo(kw / 2 - f * 0.9, -kh / 2 + f * 0.9); c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(kw / 2 - f, -kh / 2); c.lineTo(kw / 2 - f * 0.9, -kh / 2 + f * 0.9); c.lineTo(kw / 2 - f * 0.8, -kh / 2 + f * 0.95); c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(255,248,200,.75)';   // tape
      [[-kw / 2 + 10, -kh / 2 - 6, 0.5], [kw / 2 - 30, -kh / 2 + 2, -0.6], [-kw / 2 + 4, kh / 2 - 26, -0.4]].forEach(([tx, ty, a]) => { c.save(); c.translate(tx, ty); c.rotate(a); c.fillRect(-34, -11, 68, 22); c.restore(); });
      c.restore();
      // old name crossed out, sticky note with the new one
      c.strokeStyle = '#D9603B'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 588); c.lineTo(362, 592); c.stroke();
      c.save(); c.translate(W - 128, 596); c.rotate(0.12); c.fillStyle = '#FFE08A'; c.fillRect(-70, -40, 140, 80); c.fillStyle = '#3B2A20'; c.font = '700 30px Mali'; c.fillText(kapiName || 'คาปี้', 0, 10); c.restore();
    }
    tex.needsUpdate = true;
  };
  draw(null, null);
  Promise.all([load(src), load(kapi)]).then(([a, b]) => { imgs = [a, b]; draw(a, b); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * H / W), new THREE.MeshBasicMaterial({ map: tex }));
  m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
  m.userData.setPeel = p => { PEEL = p; draw(imgs[0], imgs[1]); };
  return m;
}
