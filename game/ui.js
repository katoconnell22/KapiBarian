// Shared UI for every scene: visual-novel dialogue, modal, toast, quest, wipe, settings, touch controls.
import './boot.js';
import { t, LANG, setLang } from './i18n.js';
import { sfx, unlock, settings, saveSettings } from './sfx.js';
const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null;
const graphemes = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s);
addEventListener('pointerdown', unlock, { capture: true });
addEventListener('keydown', unlock, { capture: true });

/* ---------- input mode (29 Nov playtest: controls were rated 1/5) ----------
   'touch' (phones, tablets): joystick + big talk button, no tap-to-walk.
   'keys' (laptops, desktops): no joystick, walk with WASD / arrow keys, E or a click to talk.
   It starts from the kind of pointer the device has, then follows what the player actually uses
   (a finger on the screen switches to touch, a WASD or arrow key switches to keys). */
const coarse = () => { try { return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches); } catch (e) { return false; } };
export let INPUT = coarse() ? 'touch' : 'keys';
export function setInput(m) {
  INPUT = m;
  const b = document.body; if (!b) return;
  if (b.classList.contains('in-' + m) && !b.classList.contains(m === 'touch' ? 'in-keys' : 'in-touch')) return;
  b.classList.toggle('in-touch', m === 'touch'); b.classList.toggle('in-keys', m === 'keys');
  dispatchEvent(new Event('kapi-input'));
}
if (document.body) setInput(INPUT); else addEventListener('DOMContentLoaded', () => setInput(INPUT));
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && INPUT !== 'touch') setInput('touch'); }, { capture: true, passive: true });
addEventListener('keydown', e => { if (INPUT !== 'keys' && /^(w|a|s|d|arrow(up|down|left|right))$/i.test(e.key)) setInput('keys'); }, true);
/* how to move and talk on this device, in one short line (used by the how-to-play cards and toasts) */
export const walkText = () => INPUT === 'touch' ? 'ลากจอยสติ๊กซ้ายล่างเพื่อเดิน' : 'กด W A S D หรือปุ่มลูกศรเพื่อเดิน';
export const talkText = () => INPUT === 'touch' ? 'เข้าใกล้แล้วกดปุ่มส้มขวาล่างเพื่อคุย' : 'เข้าใกล้แล้วกด E หรือคลิกชื่อเพื่อคุย';
/* A second finger on the screen (while the other thumb holds the joystick) does not make a "click" on most phones,
   so buttons "sometimes didn't work". For a short tap by a non-primary finger, click the button ourselves
   unless the browser already did. */
{
  const downs = new Map();
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !e.isPrimary) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.target, at: performance.now() }); }, true);
  addEventListener('pointercancel', e => downs.delete(e.pointerId), true);
  addEventListener('pointerup', e => {
    const d = downs.get(e.pointerId); downs.delete(e.pointerId); if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.at > 800) return;
    const el = d.t, off = () => !el || !el.isConnected || (el.closest && el.closest('button:disabled'));
    if (off() || el === document.querySelector('canvas')) return;
    let clicked = false; const mark = () => { clicked = true; };
    addEventListener('click', mark, { capture: true, once: true });
    setTimeout(() => { removeEventListener('click', mark, true); if (!clicked && !off()) el.click(); }, 70);
  }, true);
}
/* the orange off-screen arrow must not sit on top of the mission card, the HUD or the mini map (29 Nov: it covered the task text) */
export function clearOfHud(x, y, r = 34) {
  for (const sel of ['#quest:not(.hidden)', '#hud-tr', '#mmap:not(.hidden)', '#menuBtn']) {
    const el = document.querySelector(sel); if (!el) continue; const b = el.getBoundingClientRect(); if (!b.width) continue;
    if (x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r) {
      const down = b.bottom + r + 4, left = b.left - r - 4, right = b.right + r + 4;
      if (sel.startsWith('#quest')) y = down; else if (x > innerWidth / 2) { if (down < innerHeight - r) y = down; else x = left; } else x = right;
    }
  }
  return [x, y];
}
/* tap the person (or door) you are standing next to = talk to them. Tapping the ground no longer walks. */
export function tapTalk(e, camera, near) {
  if (!near || !near.at || !near.act) return false;
  const P = v => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
  const a = P(near.at), b = near.top ? P(near.top()) : a; if (!a || !b) return false;
  const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1;
  const k = Math.max(0, Math.min(1, ((e.clientX - a[0]) * vx + (e.clientY - a[1]) * vy) / L2));
  const d = Math.hypot(e.clientX - (a[0] + vx * k), e.clientY - (a[1] + vy * k));
  if (d > Math.max(60, innerHeight * 0.12)) return false;
  near.act(); return true;
}

// Bad ending: a short comic of what happens if the scam wins, then the round starts again.
// panels: [[emoji, caption], ...]
// Shared binder book (same look in all three games): left page index, right page content, tabs, polaroid, Kapi's paws.
export const PAWS = '<div class="paws"><i class="pw l"><s></s></i><i class="pw r"><s></s></i></div>';
export function bookHTML({ kicker = '', title = '', sub = '', left = '', right = '', pola = null, tabs = [], tab = null, flip = true }) {
  const P = pola ? `<div class="pola">${pola.img ? `<img src="${pola.img}" alt="">` : `<span class="pe">${pola.emoji || '📄'}</span>`}<b>${pola.name || ''}</b>${pola.quote ? `<i>“${esc(pola.quote)}”</i>` : ''}</div>` : '';
  return `<div class="bk-wrap"><div class="book"><div class="pg l"><div class="strap"></div><div class="ttl">${kicker ? `<span class="sub">${kicker}</span>` : ''}<h2>${title}</h2>${sub ? `<span class="sub">${sub}</span>` : ''}</div>${left}</div><div class="rings"></div>
    <div class="pg r ${flip ? 'open' : ''} ${pola ? '' : 'nopola'}">${P}${right}</div>${tabs.length ? `<div class="jtabs">${tabs.map(t => `<span data-t="${t.k}" class="${t.k === tab ? 'on' : ''}">${t.label}</span>`).join('')}</div>` : ''}</div>${PAWS}</div>`;
}
// sad mood for the in-game bad ending cutscenes: grey, dim world with rain
export function gloom(on) { document.body.classList.toggle('gloom', !!on); }
export function badEnd(title, panels, retry = 'ลองรอบนี้ใหม่') {
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'badend';
    d.innerHTML = `<div class="be-ttl">${title}</div><div class="be-row">${panels.map(([e, c], i) => `<div class="be-p" style="--d:${0.25 + i * 0.7}s"><span>${e}</span><p>${c}</p></div>`).join('')}</div><button class="green be-go" style="--d:${0.4 + panels.length * 0.7}s">${retry}</button>`;
    document.body.appendChild(d); sfx.lose();
    d.querySelector('.be-go').onclick = () => { sfx.click(); d.remove(); res(); };
  });
}
const HUD_ICON = { bookBtn: '📒', setBtn: '⚙️' };
function decorateHud() { Object.entries(HUD_ICON).forEach(([id, ic]) => { const b = document.getElementById(id); if (b && !b.dataset.deco) { b.dataset.deco = 1; b.innerHTML = `<i>${ic}</i><span>${b.innerHTML}</span>`; } }); }
export function createUI(state) {
  decorateHud();
  // ---------- shell elements ----------
  const add = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; document.body.appendChild(el); return el; };
  const rot = add(`<div id="rotate"><div class="ph"></div><p class="title">หมุนโทรศัพท์เป็นแนวนอน</p><p class="sub">เกมนี้เล่นแนวนอนนะ</p></div>`);
  const wipe = add(`<div id="wipe"></div>`);
  /* menu button on every game page (not the start screen): asks first, then goes back to index.html */
  if (!document.getElementById('menu')) {
    document.body.classList.add('hasMenu');
    const mb = add(`<button id="menuBtn" aria-label="เมนู"><i>☰</i><span>เมนู</span></button>`);
    mb.onclick = () => {
      if (document.getElementById('leaveAsk')) return; sfx.click();
      const a = add(`<div id="leaveAsk"><div class="box paper"><h2>ออกจากเกม?</h2><p class="sub">ถ้าออกตอนนี้ ด่านนี้ต้องเริ่มใหม่</p><div class="row"><button class="ghost" data-k="0">เล่นต่อ</button><button class="green" data-k="1">ออกไปเมนู</button></div></div></div>`);
      a.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === undefined && e.target !== a) return; sfx.click(); a.remove(); if (k === '1') { wipe.classList.remove('open'); setTimeout(() => { location.href = 'index.html'; }, 650); } };
    };
  }
  // ---------- visual novel ----------
  const vn = add(`<div id="vn" class="hidden"><div class="dim"></div><img class="por L hide" alt=""><img class="por R hide" alt=""><div class="band"></div>
    <div class="top"><button class="hist">ประวัติ</button><button class="skip">ข้าม</button></div>
    <div class="vbox"><div class="name"></div><button class="vback" aria-label="ย้อนกลับ">◀ ย้อน</button><button class="auto">Auto</button><div class="box"><div class="txt"></div><div class="arrow"></div></div></div></div>`);
  const P = { L: vn.querySelector('.por.L'), R: vn.querySelector('.por.R') };
  const box = vn.querySelector('.box'), nameEl = vn.querySelector('.name'), txt = vn.querySelector('.txt'), arrow = vn.querySelector('.arrow');
  const cast = {};            // id -> {name, color, img(mood), side, pitch}
  const history = [];
  let queue = [], done = null, typing = null, auto = false, autoT = null;
  let shown = [];   /* lines already shown in this conversation, so "◀ ย้อน" can step back (29 Nov: Ben skipped lines by accident) */
  const backBtn = vn.querySelector('.vback');
  const updBack = () => { backBtn.disabled = shown.length < 2 && history.length < 2; };

  function setCast(id, c) { cast[id] = { side: 'R', color: '#E26D8F', pitch: 1, ...c, id }; }
  function showPortrait(side, c, mood, emo) {
    const el = P[side], src = c.img(mood || 'neutral');
    if (el.src !== src) el.src = src;
    el.style.height = c.size ? `calc(88vh * ${c.size})` : '';
    el.alt = t(c.name); el.dataset.who = c.id;
    el.classList.remove('hide', 'happy', 'surprised', 'worried', 'think'); void el.offsetWidth;
    el.classList.add('on'); if (mood) el.classList.add(mood);
    vn.querySelectorAll('.emo').forEach(e => e.remove());
    if (emo) { const e = document.createElement('div'); e.className = 'emo'; e.textContent = emo; const r = el.getBoundingClientRect(); e.style.left = (r.left + r.width * (side === 'L' ? 0.72 : 0.2)) + 'px'; e.style.top = (r.top + r.height * 0.06) + 'px'; vn.appendChild(e); sfx.pop(); }
  }
  function finishTyping() { if (typing) { clearInterval(typing.iv); txt.innerHTML = typing.html; typing = null; arrow.style.visibility = 'visible'; scheduleAuto(); return true; } return false; }
  function scheduleAuto() { clearTimeout(autoT); if (auto) autoT = setTimeout(next, 1400 + txt.textContent.length * 35); }
  function next() {
    clearTimeout(autoT);
    if (!queue.length) { close(); return; }
    const L = queue.shift();
    if (L.fn) { L.fn(); return next(); }
    shown.push(L);
    const c = L.who ? cast[L.who] : null;
    nameEl.textContent = c ? c.name : (L.who || 'ผู้บรรยาย');
    nameEl.style.setProperty('--c', c ? c.color : '#4EA79C');
    P.L.classList.remove('on'); P.R.classList.remove('on');
    // the speaker's portrait is up, so hide their 3D model behind it (no "two monkeys" in the blur)
    unhide3d();
    if (c && c.img) { showPortrait(c.side, c, L.mood, L.emo); if (c.obj && !vn.classList.contains('clear')) { hid3d = c.obj; hid3d.traverse(m => { m.userData._vnMask = m.layers.mask; m.layers.mask = 1 << 30; }); } }
    const text = t(L.text);
    const html = L.html ?? esc(text);
    history.push({ who: nameEl.textContent, html }); updBack();
    if (L.cam !== undefined) state.focus = L.cam;
    arrow.style.visibility = 'hidden';
    if (L.html) { txt.innerHTML = html; arrow.style.visibility = 'visible'; scheduleAuto(); return; }
    const g = graphemes(text); let i = 0; txt.textContent = ''; const pitch = c ? c.pitch : 0.8;
    typing = { html, iv: setInterval(() => { i += 2; txt.textContent = g.slice(0, i).join(''); if (i % 4 === 0) sfx.voice(c ? (c.voice || ({ boss: 'monkey', bot: 'robot', nel: 'bunny' })[c.id] || 'capy') : 'narr', pitch); if (i >= g.length) finishTyping(); }, 26) };
  }
  function close() {
    unhide3d();
    clearTimeout(autoT); vn.classList.add('hidden'); document.body.classList.remove('vn-open');
    Object.values(P).forEach(p => { p.classList.add('hide'); p.dataset.who = ''; });
    vn.querySelectorAll('.emo').forEach(e => e.remove());
    state.lock = false; state.focus = null; const d = done; done = null; d && d();
  }
  function advance() { sfx.click(); if (!finishTyping()) next(); }
  // step back one line: put the current line and the one before it back at the front of the queue
  function back() {
    if (shown.length < 2) { if (history.length >= 2) vn.querySelector('.hist').click(); return; }   /* a one-line cutscene: show the history instead */
    sfx.click(); clearTimeout(autoT);
    if (typing) { clearInterval(typing.iv); typing = null; }
    const cur = shown.pop(), prev = shown.pop(); history.pop(); history.pop();
    queue.unshift(prev, cur); next();
  }
  backBtn.addEventListener('click', e => { e.stopPropagation(); back(); });
  box.addEventListener('click', advance);
  vn.querySelector('.dim').addEventListener('click', advance);
  vn.querySelector('.band').addEventListener('click', advance);
  vn.querySelector('.auto').onclick = e => { auto = !auto; e.currentTarget.classList.toggle('on', auto); if (auto && !typing) scheduleAuto(); };
  vn.querySelector('.skip').onclick = () => { finishTyping(); queue.filter(l => l.fn).forEach(l => l.fn()); queue = []; close(); };
  vn.querySelector('.hist').onclick = () => {
    clearTimeout(autoT);
    const m = $('#modal'), b = m.querySelector('.box');
    b.innerHTML = `<h2>ประวัติบทสนทนา</h2>${history.slice(-40).map(h => `<p><b>${esc(h.who)}:</b> ${h.html}</p>`).join('')}<div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="green" id="hClose">กลับ</button></div>`;
    m.classList.remove('hidden'); b.querySelector('#hClose').onclick = () => m.classList.add('hidden');
  };
  addEventListener('keydown', e => {
    if (vn.classList.contains('hidden') || !$('#modal').classList.contains('hidden')) return;
    if (['e', ' ', 'enter'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); advance(); }
    else if (e.key === 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); back(); }
  }, true);
  let hid3d = null;   // uses layers, not .visible, so scenes that hide the model themselves are not undone
  const unhide3d = () => { if (!hid3d) return; hid3d.traverse(m => { if (m.userData._vnMask !== undefined) { m.layers.mask = m.userData._vnMask; delete m.userData._vnMask; } }); hid3d = null; };
  function say(lines) { return new Promise(res => { queue = lines.slice(); shown = []; updBack(); done = res; state.lock = true; vn.classList.remove('hidden'); document.body.classList.add('vn-open'); next(); }); }
  const dialogOpen = () => !vn.classList.contains('hidden');

  // ---------- modal ----------
  function modal(html, buttons = [{ t: 'ต่อไป' }], onOpen) {
    return new Promise(res => {
      state.lock = true; sfx.pop();
      const m = $('#modal'), b = m.querySelector('.box');
      b.innerHTML = html + (buttons.length ? `<div class="mbtns" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px">${buttons.map((x, i) => `<button class="${x.c || ''}" data-i="${i}">${x.t}</button>`).join('')}</div>` : '');
      m.classList.remove('hidden');
      const close = v => { sfx.click(); m.classList.add('hidden'); state.lock = false; res(v); };
      b.querySelectorAll('.mbtns [data-i]').forEach(btn => btn.onclick = () => { const B = buttons[+btn.dataset.i]; if (B.keep) { B.fn(b, close); return; } close(+btn.dataset.i); });
      onOpen && onOpen(b, close);
    });
  }
  function toast(html, ms = 3500) { const t = $('#toast'); t.innerHTML = html; t.classList.remove('hidden'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), ms); }
  // round 7: bigger mission card with the asker's face; it pops and chimes when the task changes so players notice it
  let qKey = '';
  function quest(label, html) {
    const q = $('#quest'); if (!label) { q.classList.add('hidden'); qKey = ''; return; }
    const face = quest.face ? `<img class="qface" src="${quest.face}" alt="">` : '';
    q.classList.toggle('hasface', !!face);
    q.innerHTML = `${face}<span class="lbl">${label}</span><button class="qtog" aria-label="ย่อ/ขยาย">${quest.mini ? '▼' : '▲'}</button><div class="qbody">${html}</div>`; q.classList.remove('hidden');
    const key = label + '|' + String(html).replace(/<[^>]+>/g, '').slice(0, 40);
    if (label + '' !== quest.lastLabel) quest.mini = false;   // a new task opens up again so it is not missed
    quest.lastLabel = label + '';
    q.classList.toggle('mini', !!quest.mini); q.querySelector('.qtog').textContent = quest.mini ? '▼' : '▲';
    q.querySelector('.qtog').onclick = e => { e.stopPropagation(); quest.mini = !quest.mini; q.classList.toggle('mini', quest.mini); e.currentTarget.textContent = quest.mini ? '▼' : '▲'; sfx.click(); };
    if (key !== qKey) { const first = !qKey; qKey = key; q.classList.remove('bump'); void q.offsetWidth; q.classList.add('bump'); if (!first || label) sfx.pop(); }
  }
  // circle wipe: wipeIn() covers, wipeOut() reveals
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function wipeIn() { sfx.whoosh(); wipe.classList.remove('open'); await wait(720); }
  async function wipeOut() { wipe.classList.add('open'); await wait(720); }
  function openSettings() {
    return modal(`<h2>ตั้งค่า</h2><div class="settings">
      <label>ขนาดตัวอักษรใหญ่ <input type="checkbox" id="setBig" ${settings.big ? 'checked' : ''}></label>
      <label>เสียง <input type="checkbox" id="setSnd" ${settings.sound ? 'checked' : ''}></label>
      <label>ภาษา <span class="langsw"><button class="${LANG === 'th' ? 'on' : 'ghost'}" data-l="th">ไทย</button><button class="${LANG === 'en' ? 'on' : 'ghost'}" data-l="en">English</button></span></label></div>`, [...(howToCard ? [{ t: '📖 วิธีเล่น', c: 'teal', keep: true, fn: (b, close) => { close(); setTimeout(() => howTo(howToCard), 60); } }] : []), { t: 'กลับเมนูหลัก', c: 'ghost', keep: true, fn: () => { location.href = 'index.html'; } }, { t: 'เสร็จ', c: 'green' }], b => {
      b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { if (x.dataset.l !== LANG) setLang(x.dataset.l); });
      b.querySelector('#setBig').onchange = e => { settings.big = e.target.checked; saveSettings(); };
      b.querySelector('#setSnd').onchange = e => { settings.sound = e.target.checked; saveSettings(); };
    });
  }
  /* ---------- how to play (29 Nov: every game opens with one simple card) ----------
     card: { game: 'เกม 1', title, goal, steps: [[icon, bold, small], ...], note, walk: true }
     walk: true adds the move + talk row for this device (joystick on phones, WASD on laptops). */
  let howToCard = null;
  function howTo(card) {
    howToCard = card;
    const steps = [...(card.walk ? [[INPUT === 'touch' ? '🕹️' : '⌨️', walkText(), talkText()]] : []), ...card.steps];
    return modal(`<div class="howto"><div class="ht-kick">วิธีเล่น${card.game ? ' · ' + card.game : ''}</div><h2>${card.title}</h2>${card.goal ? `<div class="ht-goal"><span>🎯</span><b>${card.goal}</b></div>` : ''}
      <ol class="ht-steps">${steps.map(([ic, b, sm], i) => `<li style="--d:${i * 90}ms"><span class="ic">${ic}</span><div><b>${b}</b>${sm ? `<small>${sm}</small>` : ''}</div></li>`).join('')}</ol>${card.note ? `<p class="ht-note">${card.note}</p>` : ''}</div>`,
      [{ t: card.go || 'เข้าใจแล้ว เริ่มเลย!', c: 'green' }], b => b.closest('#modal').classList.add('howtom'))
      .then(v => { document.getElementById('modal').classList.remove('howtom'); return v; });
  }
  return { say, modal, toast, quest, wipeIn, wipeOut, dialogOpen, next: advance, setCast, openSettings, sfx, howTo };
}

// ---------- controls: joystick + talk button on touch screens, keys on laptops ----------
export function createControls(onAct, onJump) {
  const joy = document.createElement('div'); joy.id = 'joy'; joy.innerHTML = '<i></i>'; document.body.appendChild(joy);
  const act = document.createElement('button'); act.id = 'act'; act.className = 'off'; act.innerHTML = '<span class="ai">💬</span><b>คุย</b><small>E</small>'; document.body.appendChild(act);
  const jb = document.createElement('button'); jb.id = 'jumpb'; jb.textContent = 'กระโดด'; document.body.appendChild(jb);
  /* laptops: a small key legend instead of the joystick */
  const keys = document.createElement('div'); keys.id = 'keyhelp'; keys.innerHTML = '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> เดิน</span><span><kbd>E</kbd> คุย</span><span><kbd>Space</kbd> กระโดด</span>'; document.body.appendChild(keys);
  /* pointerdown, not click: a click is lost when another finger is on the joystick */
  jb.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); onJump && onJump(); });
  const knob = joy.querySelector('i'); const v = { x: 0, z: 0 }; let id = null, cx = 0, cy = 0;
  const R = 46;
  joy.addEventListener('pointerdown', e => { id = e.pointerId; try { joy.setPointerCapture(id); } catch (er) { } const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); e.stopPropagation(); });
  const move = e => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; v.x = dx / R; v.z = dy / R; };
  joy.addEventListener('pointermove', move);
  const end = e => { if (e.pointerId !== id) return; id = null; v.x = v.z = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end); joy.addEventListener('lostpointercapture', end);
  let actT = 0;
  const fire = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (act.classList.contains('off') || performance.now() - actT < 400) return; actT = performance.now(); onAct(); };
  act.addEventListener('pointerdown', fire);
  act.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) fire(e); });   /* keyboard / screen reader press */
  /* a dialogue or card opening under the thumb lets go of the joystick, so Kapi doesn't keep walking afterwards */
  new MutationObserver(() => { if (document.body.classList.contains('vn-open') || !document.getElementById('modal')?.classList.contains('hidden')) { v.x = v.z = 0; knob.style.transform = ''; } })
    .observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: false });
  let shown = true;
  const apply = () => { const t = INPUT === 'touch'; joy.style.display = jb.style.display = shown && t ? '' : 'none'; act.style.display = shown ? '' : 'none'; keys.style.display = shown && !t ? '' : 'none'; if (!t) { v.x = v.z = 0; knob.style.transform = ''; } };
  addEventListener('kapi-input', apply);
  return { v, setAct(label) { if (label) { act.querySelector('b').textContent = label; act.classList.remove('off'); } else act.classList.add('off'); }, show(on) { shown = !!on; apply(); } };
}
