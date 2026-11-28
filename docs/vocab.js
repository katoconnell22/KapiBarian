// Vocabulary in context: tricky words in any reading text are dotted-underlined; tapping one shows what it means
// in that sentence (a small bubble, the reading stays on screen). Thai only: in English mode the text is translated
// whole, so words are left unwrapped.
import { LANG } from './i18n.js';
import { addWord, wordToast } from './guidebook.js';
const GAME = /g3/.test(location.pathname) ? 'g3' : /g2/.test(location.pathname) ? 'g2' : 'g1';

export const GLOSS = {
  'อายัด': 'สั่งห้ามถอนหรือโอนเงินออกจากบัญชีชั่วคราว',
  'ระงับ': 'สั่งหยุดใช้ชั่วคราว',
  'รหัสโอทีพี': 'รหัสผ่านใช้ครั้งเดียว ส่งมาทางข้อความ ห้ามบอกใคร',
  'โอทีพี': 'รหัสผ่านใช้ครั้งเดียว ส่งมาทางข้อความ ห้ามบอกใคร',
  'ข้อมูลส่วนตัว': 'ข้อมูลที่บอกได้ว่าเป็นเรา เช่น เลขบัตรประชาชน เลขบัญชี',
  'เว็บไซต์ทางการ': 'เว็บที่องค์กรนั้นเป็นเจ้าของจริง',
  'ที่อยู่เว็บ': 'ชื่อเว็บที่อยู่บนแถบด้านบน เช่น kapithai.co.th',
  'ช่องทางทางการ': 'เบอร์ เว็บ หรือแอปที่องค์กรประกาศเองว่าเป็นของจริง',
  'นโยบาย': 'กฎที่องค์กรตั้งไว้ว่าจะทำหรือไม่ทำอะไร',
  'มิจฉาชีพ': 'คนที่หลอกลวงเพื่อเอาเงินหรือข้อมูลของเรา',
  'ถุงยังชีพ': 'ถุงของใช้จำเป็น เช่น ข้าว น้ำ แจกให้คนที่เดือดร้อน',
  'ลงทะเบียน': 'กรอกข้อมูลเพื่อสมัครรับสิทธิ์',
  'สิทธิ์': 'สิ่งที่เรามีโอกาสได้รับตามกฎ',
  'เอไอ': 'ปัญญาประดิษฐ์ โปรแกรมที่ทำงานคล้ายคิดเองได้',
  'คำถอดเสียง': 'คำพูดในคลิปที่เขียนออกมาเป็นตัวหนังสือ',
  'สาธารณะ': 'ใครก็เข้าไปดูได้',
  'ใบอนุญาต': 'เอกสารที่รับรองว่าทำอาชีพนั้นได้จริง',
  'ผลตอบแทน': 'เงินที่ได้กลับมาจากการลงทุน',
  'รับประกัน': 'สัญญาว่าจะเป็นแบบนั้นแน่นอน',
  'ความเสี่ยง': 'โอกาสที่จะเสียเงินหรือเกิดเรื่องไม่ดี',
  'ยืนยันตัวตน': 'พิสูจน์ว่าเป็นคนนั้นจริง ๆ',
  'จุดบริการ': 'ที่ที่ไปติดต่อขอรับบริการ',
  'ประกาศ': 'ข้อความแจ้งให้ทุกคนรู้ จากผู้ที่มีหน้าที่',
};
const KEYS = Object.keys(GLOSS).sort((a, b) => b.length - a.length);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE = new RegExp(KEYS.map(escRe).join('|'), 'g');

// wrap words in already-escaped HTML text (call on plain text runs, not on tags)
export function gloss(html) {
  if (LANG === 'en') return html;
  return html.replace(/(<[^>]*>)|([^<]+)/g, (m, tag, txt) => tag || txt.replace(RE, w => `<span class="gw" data-w="${w}">${w}</span>`));
}

let tip = null;
if (typeof document !== 'undefined') {
  // capture phase: a word tap never counts as tapping the line it sits in
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('.gw');
    if (tip && (!g || tip.dataset.w !== g.dataset.w)) { tip.remove(); tip = null; }
    if (!g) return;
    e.stopPropagation(); e.preventDefault();
    if (tip) { tip.remove(); tip = null; return; }
    const r = g.getBoundingClientRect();
    tip = document.createElement('div'); tip.className = 'gtip'; tip.dataset.w = g.dataset.w;
    tip.innerHTML = `<b>${g.dataset.w}</b> = ${GLOSS[g.dataset.w]}`;
    document.body.appendChild(tip);
    const w = tip.offsetWidth; tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top > 70 ? r.top - tip.offsetHeight - 6 : r.bottom + 6) + 'px';
    try { (window.__vocabLog || (() => { }))(g.dataset.w); } catch (_) { }
    const line = (g.closest('.pt,.ln,.para,.sp-line,div') || g).textContent.replace(/\s+/g, ' ').trim();
    if (addWord(g.dataset.w, GLOSS[g.dataset.w], line, GAME)) wordToast(g.dataset.w);
    setTimeout(() => { if (tip && tip.dataset.w === g.dataset.w) { tip.remove(); tip = null; } }, 5000);
  }, true);
}
