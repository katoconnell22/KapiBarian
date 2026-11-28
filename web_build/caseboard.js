// Cork case board (Game 2 briefing and the forward chain; Game 3 reuses it for the detective case).
// items: { id, x, y (percent of the board), r (deg), kind: 'ph' | 'note' | 'msg' | 'num', cls, html, d (delay s) }
// strings: [idA, idB, isNew] red string between two pinned items.
import { esc } from './ui.js';

export function photo({ img = '', icon = '?', name = '', sub = '', cls = '' }) {
  return { kind: 'ph', cls, html: `<div class="im" ${img ? `style="background-image:url(${img})"` : ''}>${img ? '' : esc(icon)}</div><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}` };
}

export function showBoard(ui, { title = '', items = [], strings = [], caption = '', btn = 'ต่อไป', cls = '' } = {}) {
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'board'; if (cls) d.className = cls;
    // a lived-in board: faded map, old clippings, numbered stickies, coffee rings, scraps (decor only, behind the evidence)
    const decor = `<div class="dc map"><i></i><i></i><i></i><em>#</em></div>
      <div class="dc news"><b>มิจฉาชีพระบาด!</b><i></i><i></i><i></i><u></u></div>
      <div class="dc scrap s1"><i></i><i></i><i></i></div><div class="dc scrap s2"><i></i><i></i></div>
      <div class="dc ring r1"></div><div class="dc ring r2"></div>
      ${[[6, 70, 2], [48, 88, 5], [93, 12, 7], [30, 4, 4], [88, 78, 8]].map(([x, y, n], i) => `<div class="dc stk" style="left:${x}%;top:${y}%;--r:${(i % 2 ? 7 : -6) + i}deg">${n}</div>`).join('')}
      <div class="dc scrib">?!</div>`;
    const tilt = k => [-4, 3, -2, 5, -5, 2, 4, -3][k % 8];
    d.innerHTML = `<div class="cork">${decor}<div class="ttl">📌 ${esc(title)}</div><svg class="str"></svg>
      ${items.map((it, k) => `<div class="it ${it.kind} ${it.cls || ''} ${it.kind === 'ph' || it.kind === 'msg' ? (k % 2 ? 'tape' : '') : ''}" data-id="${it.id}" style="left:${it.x}%;top:${it.y}%;--r:${it.r || tilt(k)}deg;--d:${it.d ?? k * 0.08}s">${it.html}</div>`).join('')}
      ${caption ? `<div class="cap">${caption}</div>` : ''}<button class="green go">${esc(btn)}</button></div>`;
    document.body.appendChild(d); ui.sfx.pop();
    const cork = d.querySelector('.cork'), svg = d.querySelector('svg');
    const draw = () => {
      const W = cork.clientWidth, H = cork.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // layout positions (offsetLeft/Top ignore the pin-drop animation transforms)
      const pin = el => [el.offsetLeft, el.offsetTop - el.offsetHeight / 2 + 2];
      svg.innerHTML = strings.map(([a, b, nw]) => {
        const A = d.querySelector(`[data-id="${a}"]`), B = d.querySelector(`[data-id="${b}"]`); if (!A || !B) return '';
        const [x1, y1] = pin(A), [x2, y2] = pin(B);
        // strings sag under gravity, with a soft shadow on the cork
        const qx = (x1 + x2) / 2, qy = Math.max(y1, y2) + 18 + Math.abs(x1 - x2) * 0.12;
        return `<path class="sh" d="M${x1 + 3} ${y1 + 4} Q${qx + 3} ${qy + 6} ${x2 + 3} ${y2 + 4}"/><path class="${nw ? 'new' : ''}" d="M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}"/>`;
      }).join('');
    };
    draw(); setTimeout(draw, 300);
    d.querySelector('.go').onclick = () => { ui.sfx.click(); d.remove(); res(); };
  });
}
