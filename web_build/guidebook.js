// The guidebook (คู่มือคาปิบาเรียน): one book for the whole adventure. Every word the player collects
// (Game 1 word cards, any dotted word they tap in any game) is compiled here, with the sentence it came from.
// It also keeps the Game 2 weapon manual and the reading strategies for all three PISA processes.
// Stored in localStorage so it carries from game to game; a new adventure (s1, the office) starts a fresh book.
import { bookHTML, esc } from './ui.js';
import { SKILLS, ACT } from './g2battle.js';
import { RULES } from './data.js';
import { icon } from './icons.js';
// which games the player has reached: the one being played now, plus any unlocked by finishing the one before
const CUR = typeof location !== 'undefined' ? (/g3/.test(location.pathname) ? 3 : /g2/.test(location.pathname) ? 2 : 1) : 1;
export function reached(n) { if (n <= CUR) return true; try { const p = JSON.parse(localStorage.getItem('kapi_progress') || '{}'); return n === 2 ? !!p.g1 : n === 3 ? !!p.g2 : true; } catch (e) { return false; } }

const KEY = 'kapi_book';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
const save = b => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } };
export const GAME_NAME = { g1: 'เกม 1', g2: 'เกม 2', g3: 'เกม 3' };

export function resetBook() { save({ words: {} }); }
export function bookWords() { return Object.entries(load().words || {}); }
// add a word; returns true when it is new (so the caller can celebrate)
export function addWord(word, mean, from = '', game = 'g1') {
  const b = load(); b.words = b.words || {};
  if (b.words[word]) return false;
  b.words[word] = { mean, from: String(from).slice(0, 90), game, t: Date.now() }; save(b);
  return true;
}

const TIPS = [
  ['เกม 1 · หาข้อมูลให้เจอ', 'หั่นคำถามเป็นคำสำคัญ · ฟังทีละคน · จดคำพูดให้ตรงทุกคำ พร้อมชื่อคนพูด'],
  ['เกม 2 · เข้าใจความหมาย', 'บอกความหมายด้วยคำของเรา · อ่าน 2 บรรทัดคู่กัน · หาสิ่งที่ไม่ได้เขียนตรง ๆ · สรุปว่าทั้งหมดต้องการอะไร'],
  ['เกม 3 · ตัดสินว่าเชื่อได้ไหม', 'ใครเขียน ตรวจสอบได้ไหม · เขาอยากให้เราทำอะไร · ถ้าสองแหล่งขัดกัน เชื่อเจ้าของข้อมูล · ดูว่าอะไรถูกซ่อนไว้ตัวเล็ก'],
];

export function openGuide(ui, tab = 'words') {
  const W = bookWords().sort((a, b) => a[1].t - b[1].t);
  const games = ['g1', 'g2', 'g3'].filter((g, i) => reached(i + 1));
  let left = '', right = '';
  if (tab === 'words') {
    const by = g => W.filter(([, v]) => v.game === g).length;
    left = `<div class="hunt-hd">${icon('words')} คำศัพท์ที่เก็บได้ ${W.length} คำ</div><p class="sub">แตะคำที่มีเส้นประในเกม หรือตอบถูกเพื่อเก็บคำใหม่</p>
      <div class="gb-count">${games.map(g => `<span>${GAME_NAME[g]} <b>${by(g)}</b></span>`).join('')}</div>`;
    right = W.length ? W.map(([w, v]) => `<div class="wcard gb"><div class="w">${esc(w)} <small>${GAME_NAME[v.game] || ''}</small></div><div>${esc(v.mean)}</div>${v.from ? `<div class="src">“${esc(v.from)}”</div>` : ''}</div>`).join('')
      : '<p>ยังไม่มีคำในคู่มือ ลองแตะคำที่มีเส้นประใต้คำดูสิ</p>';
  } else if (tab === 'rules') {
    left = `<div class="hunt-hd">${icon('rules')} กฎกันมิจฉาชีพ</div><p class="sub">สิ่งที่ชาวบ้านบึงคาปี้สอนไว้ในเกม 1</p>`;
    right = RULES.map(([r, who]) => `<div class="gb-tip"><p>${esc(r)}</p><small>— ${esc(who)}</small></div>`).join('');
  } else if (tab === 'weapons' && reached(2)) {
    left = `<div class="hunt-hd">${icon('manual')} คู่มือนักสู้ไวรัส</div><p class="sub">ไวรัสใช้ท่าไหน ให้ใช้อาวุธคู่กัน</p>`;
    right = ['twist', 'shield', 'fog', 'final'].map(t => `<div class="gb-pair"><div><b>${icon(ACT[t].icon)} ${esc(ACT[t].name)}</b><span>${esc(ACT[t].sub)}</span></div><em>➜</em><div><b>${icon(SKILLS[t].icon)} ${esc(SKILLS[t].name)}</b><span>${esc(SKILLS[t].sub.split(': ').pop())}</span></div></div>`).join('');
  } else {
    left = `<div class="hunt-hd">${icon('how')} วิธีอ่านแบบคาปิบาเรียน</div><p class="sub">เคล็ดลับจะเพิ่มขึ้นเมื่อเล่นเกมต่อไป</p>`;
    right = TIPS.filter((_, i) => reached(i + 1)).map(([h, t]) => `<div class="gb-tip"><b>${h}</b><p>${t}</p></div>`).join('');
  }
  // easter egg: after Game 2, someone has doodled an angry bunny in the margin
  if (reached(3)) left += `<svg class="gb-doodle" viewBox="0 0 80 90" fill="none" stroke="#7A5A40" stroke-width="2" stroke-linecap="round"><path d="M28 30C22 10 24 2 29 3s5 16 3 27M50 30c2-11 4-26 9-27s5 7 0 27"/><circle cx="40" cy="48" r="20"/><path d="M30 42l8 3M50 42l-8 3"/><circle cx="34" cy="49" r="2" fill="#7A5A40"/><circle cx="46" cy="49" r="2" fill="#7A5A40"/><path d="M37 58q3 2 6 0M20 55h-9M20 59l-8 3M60 55h9M60 59l8 3"/><text x="40" y="86" font-size="9" text-anchor="middle" fill="#7A5A40" stroke="none">TOOOM?</text></svg>`;
  const tabs = [{ k: 'words', label: icon('words') }, { k: 'rules', label: icon('rules') }, ...(reached(2) ? [{ k: 'weapons', label: icon('manual') }] : []), { k: 'how', label: icon('how') }];
  const M = document.getElementById('modal'); M.classList.add('jr');
  ui.modal(bookHTML({ kicker: 'สมุดคู่มือ', title: 'คาปิบาเรียน', left, right: right + '<div class="sp-btns"><button class="green bk-close">ปิด</button></div>', tabs, tab }), [], (b, close0) => {
    const close = () => { M.classList.remove('jr'); close0(); };
    b.querySelector('.bk-close').onclick = () => { ui.sfx.click(); close(); };
    b.querySelectorAll('.jtabs span').forEach(x => x.onclick = () => { ui.sfx.click(); close(); setTimeout(() => openGuide(ui, x.dataset.t), 0); });
  });
}

// wire the HUD book button of a game
export function guideButton(ui, isLocked = () => false) {
  const b = document.getElementById('bookBtn'); if (!b) return;
  b.style.display = ''; b.innerHTML = `${icon('book')} คู่มือ`;
  b.onclick = () => { if (!isLocked()) { ui.sfx.click(); openGuide(ui); } };
}
// a small "new word" pop that points at the book
export function wordToast(word) {
  const t = document.createElement('div'); t.className = 'gb-toast'; t.innerHTML = `${icon('book')} +1 คำในคู่มือ: <b>${esc(word)}</b>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  const b = document.getElementById('bookBtn'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
