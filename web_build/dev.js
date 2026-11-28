// Developer mode for reviewing the game (hidden from students).
// Turn on: open any page with ?dev=1, or tap the KapiBarian logo on the menu 5 times. Turn off: ?dev=0 or the panel button.
// When on, a small DEV button sits in the bottom-left corner of every page. It lists every scene and jump point,
// and has tools to reset or unlock progress. Jumps are URL params (?jump=...) handled by each scene on start.
// Runs made in dev mode are tagged dev:1 in kapi_logs and left out of the playtest data table.
const $ = s => document.querySelector(s);
export const DEV = (() => {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('dev') === '1') localStorage.setItem('kapi_dev', '1');
    if (q.get('dev') === '0') localStorage.removeItem('kapi_dev');
    return localStorage.getItem('kapi_dev') === '1';
  } catch (e) { return false; }
})();
export const JUMP = new URLSearchParams(location.search).get('jump');

export const JUMPS = [
  { t: 'เมนู', items: [['หน้าเมนู', 'index.html'], ['ข้อมูลเพลย์เทสต์', 'index.html#data']] },
  { t: 'ฉาก 1 · สำนักงาน', items: [['เริ่มฉาก (intro + บัตรเจ้าหน้าที่)', 's1.html'], ['ข้าม intro: คุยกับหัวหน้า', 's1.html?jump=boss'], ['เปิดแล็ปท็อป (อีเมล + เป้าหมายการอ่าน)', 's1.html?jump=pc'], ['ไปลิฟต์ (จบฉาก)', 's1.html?jump=lift']] },
  { t: 'คัตซีน', items: [['รถเมล์สาย 70', 'bus.html']] },
  { t: 'ฉาก 2 + เกม 1 · หมู่บ้าน', items: [['มาถึงหมู่บ้าน (คัตซีน)', 's2.html?arrive=1'], ['เริ่มเกม 1 (ฟังทุกคน)', 's2.html?skip=1'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [`ข้อ ${n}${n === 1 ? ' (สอนหั่นคำถาม)' : n === 9 ? ' (เลือก 2 คน)' : ''}`, `s2.html?jump=q${n}`]), ['คัตซีนข้อความเสียง (จบรอบ 1)', 's2.html?jump=round2'], ['ตอนจบ + ชื่อเสียง', 's2.html?jump=ending'], ['รายงานผลเกม 1', 's2.html?jump=report']] },
  { t: 'เกม 2 · เมือง', items: [['เริ่มเกม 2 (บอสให้ชุดซูเปอร์)', 'g2.html'], ['ข้าม intro: บินในเมือง', 'g2.html?skip=1'], ['ภารกิจยายยูซุ (รูปภาพ)', 'g2.html?jump=TH'], ['ภารกิจยายอ๊บ (ลิงก์)', 'g2.html?jump=LR'], ['ภารกิจยายเต่า (คลิปเสียง)', 'g2.html?jump=EL'], ['ทุกคนขอบคุณ + ชื่อเสียง', 'g2.html?jump=finale'], ['รายงานบอส ขั้น 1 (รวมหลักฐาน)', 'g2.html?jump=b1'], ['รายงานบอส ขั้น 2 (เรียงการ์ด)', 'g2.html?jump=b2'], ['ถูกแฮก (ตัวอย่างเกม 3)', 'g2.html?jump=hack'], ['รายงานผลเกม 2', 'g2.html?jump=report']] },
  { t: 'เกม 3 · ด่านตรวจตัวปลอม', items: [['เริ่มเกม 3 (ไลฟ์บันนีเลียส + ตัวปลอมบุกหมู่บ้าน)', 'g3.html'], ['ด่านตรวจ: ประทับตราตัวปลอม', 'g3.html?jump=cp']] },
  { t: 'เกม 4 · ตามหาบันนีเลียส', items: [['เริ่มเกม 4 (บอสเล่าเรื่อง + ย้อนอดีต)', 'g4.html'], ['ตามหาปู่โมจิ (โน้ตของยาย)', 'g4.html?jump=gp'], ['ท่าน้ำ: ปู่โมจิตกปลา', 'g4.html?jump=pier'], ['AI กับต้นฉบับ (2 รอบ)', 'g4.html?jump=ai'], ['ตอนจบ: คุยกับบอส + จับบันนีเลียส + คุณหิมะ', 'g4.html?jump=kiosk']] },
];

const css = `#devBtn{position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:60;padding:3px 9px;font:700 11px Mali,sans-serif;border-radius:10px;background:#8B5CF6;color:#fff;border:2px solid #fff;opacity:.85;box-shadow:none}
#devPanel{position:fixed;inset:0;z-index:61;background:rgba(40,16,80,.45);display:flex;align-items:center;justify-content:center;padding:8px}
#devPanel .bx{background:#FFFDF6;border-radius:16px;width:min(720px,100%);max-height:calc(100vh - 16px);overflow:auto;padding:10px 14px;font-family:Sarabun,sans-serif;font-size:13px;color:#3B2A20}
#devPanel h2{font:700 17px Mali,sans-serif;margin:0 0 4px;color:#8B5CF6}#devPanel h3{font:700 13px Mali,sans-serif;margin:8px 0 3px;color:#2F6F8F}
#devPanel .g{display:flex;flex-wrap:wrap;gap:4px}#devPanel a,#devPanel button{font:600 12px Sarabun,sans-serif;padding:3px 9px;border-radius:9px;background:#F0E0C4;color:#3B2A20;text-decoration:none;border:0;cursor:pointer;box-shadow:none}
#devPanel a.here{background:#FFE08A}#devPanel .tools button{background:#E8F4F1}#devPanel .tools button.warn{background:#F4C2B2}#devPanel .x{float:right;background:#8B5CF6;color:#fff}`;

export function devPanel(extra = []) {
  if (!DEV || $('#devBtn')) return;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const b = document.createElement('button'); b.id = 'devBtn'; b.textContent = 'DEV'; document.body.appendChild(b);
  const here = location.pathname.split('/').pop() + location.search;
  b.onclick = e => {
    e.stopPropagation();
    const p = document.createElement('div'); p.id = 'devPanel';
    p.innerHTML = `<div class="bx"><button class="x">ปิด</button><h2>โหมดนักพัฒนา</h2><p>กดเพื่อกระโดดไปฉากไหนก็ได้ ปุ่ม "ข้าม" ในบทพูดใช้ข้ามบทสนทนาได้ รอบที่เล่นในโหมดนี้จะไม่นับในข้อมูลเพลย์เทสต์</p>
      ${extra.length ? `<h3>ในฉากนี้</h3><div class="g tools">${extra.map((x, i) => `<button data-e="${i}">${x[0]}</button>`).join('')}</div>` : ''}
      ${JUMPS.map(g => `<h3>${g.t}</h3><div class="g">${g.items.map(([t, u]) => `<a href="${u}" class="${u === here ? 'here' : ''}">${t}</a>`).join('')}</div>`).join('')}
      <h3>ความคืบหน้า</h3><div class="g tools"><button data-t="unlock">ปลดล็อกทุกฉาก</button><button data-t="reset" class="warn">ล้างความคืบหน้า (เริ่มใหม่)</button><button data-t="logs" class="warn">ล้างข้อมูลเพลย์เทสต์</button><button data-t="off" class="warn">ปิดโหมดนักพัฒนา</button></div></div>`;
    document.body.appendChild(p);
    const close = () => p.remove();
    p.querySelector('.x').onclick = close; p.onclick = e2 => { if (e2.target === p) close(); };
    p.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { close(); extra[+x.dataset.e][1](); });
    p.querySelectorAll('[data-t]').forEach(x => x.onclick = () => {
      const t = x.dataset.t;
      try {
        if (t === 'unlock') localStorage.setItem('kapi_progress', JSON.stringify({ s1: true, bus: true, s2: true, g1: true, g2: true, g3: true, g4: true }));
        if (t === 'reset') localStorage.removeItem('kapi_progress');
        if (t === 'logs') { if (!confirmTap(x)) return; localStorage.removeItem('kapi_logs'); }
        if (t === 'off') { localStorage.removeItem('kapi_dev'); location.href = 'index.html'; return; }
      } catch (e) { }
      x.textContent = '✓ ' + x.textContent;
    });
  };
}
// two taps to confirm a destructive tool (no browser dialogs)
function confirmTap(x) { if (x.dataset.ok) return true; x.dataset.ok = 1; x.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return false; }
export function devTag(log) { if (DEV) log.dev = 1; }
