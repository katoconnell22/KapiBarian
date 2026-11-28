// Shared tutorial spotlight for every game (the Game 2 look): the screen dims, the things to look at stay lit
// with a pulsing ring and a bouncing finger, a message card explains, and nothing moves on until the player taps.
//   await tutor({ targets: ['#quest .qp', el], arrow: '#quest', text: '...', who: 'Mr. Monkey', img: url })
// targets: CSS selectors (every match is lit) or elements. arrow: the one thing the ring + finger point at.
import { sfx } from './sfx.js';
import { t as tr } from './i18n.js';

let css = false;
function addCss() {
  if (css) return; css = true;
  const c = document.createElement('style'); c.textContent = `
  #tutor{position:fixed;inset:0;z-index:60;cursor:pointer;-webkit-tap-highlight-color:transparent}
  #tutor canvas{position:absolute;inset:0;width:100%;height:100%}
  #tutor .ring{position:fixed;border:4px solid #FFE08A;border-radius:14px;box-shadow:0 0 0 4px rgba(255,224,138,.35);pointer-events:none;animation:ttRing 1s ease-in-out infinite}
  #tutor .arw{position:fixed;transform:translateX(-50%);font-size:30px;filter:drop-shadow(0 2px 0 #05060F);pointer-events:none;animation:ttArw .8s ease-in-out infinite}
  #tutor .msg{position:fixed;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 32px));display:flex;gap:10px;align-items:center;background:#FFF9EE;border:4px solid #fff;border-radius:18px;padding:10px 14px;box-shadow:0 6px 0 rgba(59,42,32,.25);font-family:Mali,sans-serif;color:#3B2A20;animation:ttIn .25s ease-out}
  #tutor .msg.top{top:12px}#tutor .msg.bot{bottom:12px}
  #tutor .msg.left,#tutor .msg.right{top:50%;transform:translateY(-50%);width:min(340px,42vw);animation:none}#tutor .msg.left{left:16px}#tutor .msg.right{left:auto;right:16px}
  #tutor .msg img{width:52px;height:52px;object-fit:cover;object-position:50% 20%;border-radius:12px;background:#BFE6F2;flex:none}
  #tutor .msg small{display:block;font-weight:800;font-size:12px;color:#4EA79C}
  #tutor .msg p{margin:0;font-size:calc(16px*var(--fs,1));line-height:1.5;font-weight:600}
  #tutor .msg i{display:block;text-align:right;font:800 12px Mali,sans-serif;font-style:normal;color:#E0567A;margin-top:2px;animation:ttTap 1s ease-in-out infinite}
  @keyframes ttRing{50%{transform:scale(1.04);box-shadow:0 0 0 10px rgba(255,224,138,0)}}
  @keyframes ttArw{50%{margin-top:-8px}}
  @keyframes ttTap{50%{opacity:.35}}
  @keyframes ttIn{from{opacity:0;transform:translate(-50%,8px)}}`;
  document.head.appendChild(c);
}
const els = t => typeof t === 'string' ? [...document.querySelectorAll(t)] : t ? [t] : [];
const vis = e => { if (!e || !e.isConnected) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };

export function tutor({ targets = [], arrow = null, text = '', who = '', img = '', pos = null } = {}) {
  addCss();
  document.getElementById('tutor')?.remove();
  return new Promise(res => {
    const ov = document.createElement('div'); ov.id = 'tutor';
    ov.innerHTML = `<canvas></canvas>
      <i class="ring"></i><b class="arw">👇</b><div class="msg">${img ? `<img src="${img}" alt="">` : ''}<div>${who ? `<small></small>` : ''}<p></p><i>${tr('แตะเพื่อไปต่อ ▶')}</i></div></div>`;
    ov.querySelector('p').textContent = tr(text); if (who) ov.querySelector('small').textContent = tr(who);
    document.body.appendChild(ov);
    const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), ring = ov.querySelector('.ring'), arw = ov.querySelector('.arw'), msg = ov.querySelector('.msg');
    let on = true;
    const tick = () => {
      if (!on) return;
      // dim the whole screen, then cut a rounded hole around each target
      const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== innerWidth * dpr || cv.height !== innerHeight * dpr) { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.fillStyle = 'rgba(5,6,15,.72)'; g.fillRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = 'destination-out';
      targets.flatMap(els).forEach(e => { const r = vis(e); if (!r) return; g.beginPath(); if (g.roundRect) g.roundRect(r.left - 6, r.top - 6, r.width + 12, r.height + 12, 12); else g.rect(r.left - 6, r.top - 6, r.width + 12, r.height + 12); g.fill(); });
      g.globalCompositeOperation = 'source-over';
      const a = els(arrow)[0], r = vis(a);
      if (r) { ring.style.cssText = `left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px`;
        const up = r.top < 70; arw.textContent = up ? '👆' : '👇'; arw.style.cssText = `left:${r.left + r.width / 2}px;top:${up ? r.bottom + 6 : r.top - 40}px`; ring.hidden = arw.hidden = false; }
      else ring.hidden = arw.hidden = true;
      // the message sits on the half of the screen away from what it points at
      const lit = r || targets.flatMap(els).map(vis).find(Boolean);
      const side = pos === 'left' || pos === 'right' ? pos : (pos ? pos === 'top' : lit ? (lit.top + lit.height / 2) > innerHeight / 2 : false) ? 'top' : 'bot';
      if (msg.dataset.p !== side) { msg.dataset.p = side; msg.className = 'msg ' + side; }
      requestAnimationFrame(tick);
    };
    tick();
    const t0 = Date.now();
    ov.addEventListener('click', e => { e.stopPropagation(); if (Date.now() - t0 < 400) return; sfx.click(); on = false; ov.remove(); res(); });
  });
}
// a run of steps, one tap each
export async function tutorSteps(steps) { for (const s of steps) await tutor(s); }
