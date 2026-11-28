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
    <div class="vbox"><div class="name"></div><button class="auto">Auto</button><div class="box"><div class="txt"></div><div class="arrow"></div></div></div></div>`);
  const P = { L: vn.querySelector('.por.L'), R: vn.querySelector('.por.R') };
  const box = vn.querySelector('.box'), nameEl = vn.querySelector('.name'), txt = vn.querySelector('.txt'), arrow = vn.querySelector('.arrow');
  const cast = {};            // id -> {name, color, img(mood), side, pitch}
  const history = [];
  let queue = [], done = null, typing = null, auto = false, autoT = null;

  function setCast(id, c) { cast[id] = { side: 'R', color: '#E26D8F', pitch: 1, ...c, id }; }
  function showPortrait(side, c, mood, emo) {
    const el = P[side], src = c.img(mood || 'neutral');
    if (el.src !== src) el.src = src;
    el.style.height = c.size ? `calc(88vh * ${c.size})` : '';
    el.alt = c.name; el.dataset.who = c.id;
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
    const c = L.who ? cast[L.who] : null;
    nameEl.textContent = c ? c.name : (L.who || 'ผู้บรรยาย');
    nameEl.style.setProperty('--c', c ? c.color : '#4EA79C');
    P.L.classList.remove('on'); P.R.classList.remove('on');
    // the speaker's portrait is up, so hide their 3D model behind it (no "two monkeys" in the blur)
    unhide3d();
    if (c && c.img) { showPortrait(c.side, c, L.mood, L.emo); if (c.obj && !vn.classList.contains('clear')) { hid3d = c.obj; hid3d.traverse(m => { m.userData._vnMask = m.layers.mask; m.layers.mask = 1 << 30; }); } }
    const text = t(L.text);
    const html = L.html ?? esc(text);
    history.push({ who: nameEl.textContent, html });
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
  }, true);
  let hid3d = null;   // uses layers, not .visible, so scenes that hide the model themselves are not undone
  const unhide3d = () => { if (!hid3d) return; hid3d.traverse(m => { if (m.userData._vnMask !== undefined) { m.layers.mask = m.userData._vnMask; delete m.userData._vnMask; } }); hid3d = null; };
  function say(lines) { return new Promise(res => { queue = lines.slice(); done = res; state.lock = true; vn.classList.remove('hidden'); document.body.classList.add('vn-open'); next(); }); }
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
      <label>ภาษา <span class="langsw"><button class="${LANG === 'th' ? 'on' : 'ghost'}" data-l="th">ไทย</button><button class="${LANG === 'en' ? 'on' : 'ghost'}" data-l="en">English</button></span></label></div>`, [{ t: 'กลับเมนูหลัก', c: 'ghost', keep: true, fn: () => { location.href = 'index.html'; } }, { t: 'เสร็จ', c: 'green' }], b => {
      b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { if (x.dataset.l !== LANG) setLang(x.dataset.l); });
      b.querySelector('#setBig').onchange = e => { settings.big = e.target.checked; saveSettings(); };
      b.querySelector('#setSnd').onchange = e => { settings.sound = e.target.checked; saveSettings(); };
    });
  }
  return { say, modal, toast, quest, wipeIn, wipeOut, dialogOpen, next: advance, setCast, openSettings, sfx };
}

// ---------- touch controls: joystick + action button ----------
export function createControls(onAct, onJump) {
  const joy = document.createElement('div'); joy.id = 'joy'; joy.innerHTML = '<i></i>'; document.body.appendChild(joy);
  const act = document.createElement('button'); act.id = 'act'; act.className = 'off'; act.textContent = 'คุย'; document.body.appendChild(act);
  const jb = document.createElement('button'); jb.id = 'jumpb'; jb.textContent = 'กระโดด'; document.body.appendChild(jb);
  jb.addEventListener('pointerdown', e => { e.stopPropagation(); onJump && onJump(); });
  const knob = joy.querySelector('i'); const v = { x: 0, z: 0 }; let id = null, cx = 0, cy = 0;
  const R = 46;
  joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); e.stopPropagation(); });
  const move = e => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; v.x = dx / R; v.z = dy / R; };
  joy.addEventListener('pointermove', move);
  const end = e => { if (e.pointerId !== id) return; id = null; v.x = v.z = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  act.addEventListener('click', e => { e.stopPropagation(); onAct(); });
  return { v, setAct(label) { if (label) { act.textContent = label; act.classList.remove('off'); } else act.classList.add('off'); }, show(on) { joy.style.display = act.style.display = jb.style.display = on ? '' : 'none'; } };
}
