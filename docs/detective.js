// Game 3 evidence desk: the close-up where the detective inspects evidence, judges it and lifts a fingerprint.
// Flat "illustrated desk" look (paper on a dark wooden desk, lamp light), our palette.
import { esc } from './ui.js';
import { gloss } from './vocab.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function createDesk({ ui, log, meImg, witnessImg, botImg = null, level = 2 }) {
  // adaptive settings from the previous game: L1 = more support, L3 = less
  const LV = { 1: { focus: 7, glow: 2, needLess: 1 }, 2: { focus: 5, glow: 3, needLess: 0 }, 3: { focus: 4, glow: 4, needLess: 0 } }[level] || { focus: 5, glow: 3, needLess: 0 };
  let demoDone = false;
  let root;
  const $ = s => root.querySelector(s);
  const note = (html, who = 'me') => {
    const n = $('#dkSay'); n.innerHTML = `<img src="${who === 'me' ? meImg('think') : witnessImg()}" alt=""><p>${html}</p>`;
    n.classList.remove('on'); void n.offsetWidth; n.classList.add('on');
  };
  const step = (i, t) => { root.querySelectorAll('.dk-steps i').forEach((x, k) => x.className = k < i ? 'done' : k === i ? 'on' : ''); $('#dkTask').innerHTML = t; };

  function build(C) {
    root = document.createElement('div'); root.id = 'desk';
    root.innerHTML = `<div class="dk-lamp"></div><div class="dk-props"><i class="mug"></i><i class="pen"></i><i class="crumple"></i><i class="crumple c2"></i><i class="clip"></i><i class="stain"></i></div>
      <div class="dk-top"><b>${C.icon} คดี${esc(C.place)}</b><span class="dk-focus" id="dkFocus"></span><div class="dk-steps"><i>🔍 ตรวจ</i><i>⚖️ ตัดสิน</i><i>🖐️ รอยนิ้วมือ</i></div></div>
      <div class="dk-task" id="dkTask"></div>
      <div class="dk-docs ${C.docs.length > 1 ? 'two' : ''}">${C.docs.map((d, di) => `<div class="dk-doc ${d.kind}" style="--r:${di ? 1.6 : -1.4}deg"><h4>${esc(d.title)}</h4>
        ${d.parts.map((p, pi) => `<div class="pt ${p.small ? 'small' : ''} ${p.meta ? 'meta' : ''}" data-d="${di}" data-p="${pi}"><span>${gloss(esc(p.t))}</span></div>`).join('')}</div>`).join('')}</div>
      <div class="dk-book"><h4>📓 สมุดนักสืบ <span id="dkCnt"></span></h4><div id="dkClues"></div></div>
      <div class="dk-say" id="dkSay"></div>
      <div class="dk-judge" id="dkJudge"></div>
      <div class="dk-bot" id="dkBot"></div>`;
    document.body.appendChild(root); ui.sfx.pop();
  }
  let focus = LV.focus, onCold = null;
  const drawFocus = () => { $('#dkFocus').innerHTML = '🔎'.repeat(Math.max(0, focus)) + `<i>${'🔎'.repeat(LV.focus - Math.max(0, focus))}</i><small>สมาธินักสืบ</small>`; };
  // returns true when the case went cold (the caller stops what it was doing)
  const spend = () => { focus--; drawFocus(); if (focus > 0) return false; onCold && onCold(); return true; };
  const part = (di, pi) => root.querySelector(`.pt[data-d="${di}"][data-p="${pi}"]`);

  // 1) inspect: tap what's suspicious
  function inspect(C, r) {
    return new Promise(res => {
      const ids = Object.keys(C.clues), need = Math.max(2, (C.need || ids.length) - LV.needLess), found = new Set(); let streak = 0;
      root.querySelectorAll('.pt').forEach(el => el.classList.remove('circ', 'glow', 'fp')); $('#dkClues').innerHTML = ''; root.classList.remove('judging'); $('#dkJudge').classList.remove('on');
      const cnt = () => { $('#dkCnt').textContent = `${found.size}/${need}`; };
      step(0, `🔍 แตะจุดที่<b>น่าสงสัย</b>ในหลักฐาน หาให้ได้ ${need} จุด`); cnt();
      note(C.docs.length > 1 ? 'ดูสองแหล่งคู่กัน แตะบรรทัดใน SMS ที่ขัดกับประกาศจริง' : 'ค่อย ๆ อ่านทีละบรรทัด ตรงไหนแปลก แตะเลย');
      const onTap = async el => {
        const p = C.docs[+el.dataset.d].parts[+el.dataset.p];
        if (p.clue && !found.has(p.clue)) {
          found.add(p.clue); streak = 0; el.classList.add('circ'); ui.sfx.good();
          if (p.vs) { const o = part(...p.vs); o.classList.add('clash'); setTimeout(() => o.classList.remove('clash'), 2200); }
          $('#dkClues').insertAdjacentHTML('beforeend', `<div class="cl">✔ ${esc(C.clues[p.clue])}</div>`); cnt();
          note(esc(C.clues[p.clue])); log('g3_clue', { c: C.id, clue: p.clue });
          if (found.size >= need) { await wait(900); res(); }
          return;
        }
        if (p.clue) { el.classList.add('circ'); return note(`ใช่ จุดนี้ก็แปลก แต่เป็นเรื่องเดียวกับที่จดไว้แล้ว: ${esc(C.clues[p.clue])} ลองหาจุดอื่น`); }
        r.misses++; streak++; ui.sfx.click(); el.classList.add('nope'); if (spend()) return; setTimeout(() => el.classList.remove('nope'), 600);
        note(p.fp ? 'น่าสนใจ... จดไว้ก่อน ตอนนี้หาจุดที่ทำให้ข้อความนี้<b>น่าสงสัย</b>ก่อนนะ' : 'ไม่มีอะไรแปลก: ' + esc(p.ok));
        if (streak >= LV.glow) { const left = C.docs.flatMap((d, di) => d.parts.map((q, pi) => ({ q, di, pi }))).find(x => x.q.clue && !found.has(x.q.clue)); if (left) { part(left.di, left.pi).classList.add('glow'); r.hints++; } streak = 0; }
      };
      const go = () => root.querySelectorAll('.pt').forEach(el => el.onclick = () => onTap(el));
      if (demoDone) return go();
      // worked example (scaffolding): the detective shows one clue, thinking out loud, then hands over
      demoDone = true; root.classList.add('demo');
      const first = C.docs.flatMap((d, di) => d.parts.map((q, pi) => ({ q, di, pi }))).find(x => x.q.clue);
      const el = part(first.di, first.pi);
      (async () => {
        step(0, '👀 ดูนักสืบทำก่อน 1 จุด แล้วตาเธอ');
        note('ฉันจะอ่านทีละบรรทัด แล้วถามตัวเองว่า “บรรทัดนี้แปลกไหม ถ้าแปลก แปลกเพราะอะไร”'); await wait(2600);
        el.classList.add('glow'); note('บรรทัดนี้แหละ! แปลกเพราะมันไม่ตรงกับสิ่งที่ควรจะเป็น ดูที่ฉันวงไว้นะ'); await wait(2200);
        el.classList.remove('glow'); await onTap(el); await wait(2200);
        root.classList.remove('demo');
        step(0, `🔍 แตะจุดที่<b>น่าสงสัย</b>ในหลักฐาน หาให้ได้ ${need} จุด`); note('ตาเธอแล้ว! ใช้วิธีเดียวกันกับบรรทัดที่เหลือนะ');
        go();
      })();
    });
  }

  // 2) judge: an Evaluate question; wrong answers become hints, not penalties
  // metacognition: how sure am I before I decide? (logged; "not sure" re-opens the notebook first)
  function confidence(r) {
    return new Promise(res => {
      $('#dkJudge').innerHTML = `<div class="jq"><small>⚖️ ก่อนตัดสิน</small><b>ตอนนี้ฉันมั่นใจแค่ไหน</b></div><button class="vd cf" data-c="sure">🙂 มั่นใจ มีหลักฐานแล้ว</button><button class="vd cf" data-c="unsure">🤔 ไม่แน่ใจ ขอทวนก่อน</button><button class="vd cf" data-c="guess">😬 เดาอยู่</button>`;
      $('#dkJudge').classList.add('on');
      $('#dkJudge').querySelectorAll('.cf').forEach(b => b.onclick = async () => {
        const c = b.dataset.c; r.conf = c; ui.sfx.click(); log('g3_conf', { c: r.case, conf: c });
        if (c !== 'sure') {   // reread the notebook before deciding
          root.classList.remove('judging'); $('#dkJudge').classList.remove('on');
          note(c === 'guess' ? 'เดาไม่ใช่หลักฐานนะ ลองอ่านสิ่งที่จดไว้ในสมุดนักสืบ ทีละข้อก่อน' : 'ดีมากที่รู้ตัว ทวนสิ่งที่จดไว้ในสมุดนักสืบก่อน แล้วค่อยตัดสิน');
          $('.dk-book').classList.add('glow'); await wait(3200); $('.dk-book').classList.remove('glow'); root.classList.add('judging');
        }
        res(c);
      });
    });
  }
  // Bunnybot (still unnamed) pushes the wrong answer: a source to evaluate, not to obey
  function taunt(C) {
    if (!C.bot || !botImg) return;
    const b = $('#dkBot'); b.innerHTML = `<img src="${botImg('neutral')}" alt=""><div><small>??? เจาะเข้ามาในระบบ</small><p>${esc(C.bot)}</p></div>`; b.classList.add('on'); ui.sfx.bad();
    setTimeout(() => b.classList.remove('on'), 6000);   // a taunt, then it slips away
  }
  function judge(C, r, J = C.judge, ask = true, n = [1, 1]) {
    return new Promise(async res => {
      root.querySelectorAll('.pt').forEach(el => { el.onclick = null; el.classList.remove('glow'); });
      root.classList.add('judging'); step(1, `⚖️ ตอบคำถามนักสืบ${n[1] > 1 ? ` (${n[0]}/${n[1]})` : ''}`); note('ดูสิ่งที่จดในสมุดนักสืบ แล้วตัดสิน');
      if (ask) { taunt(C); await confidence(r); }
      const order = shuffle(J.opts.map((_, i) => i)), tried = new Set();
      const draw = () => {
        $('#dkJudge').innerHTML = `<div class="jq"><small>⚖️ คำถามนักสืบ${n[1] > 1 ? ` ${n[0]}/${n[1]}` : ''}</small><b>${esc(J.q)}</b></div>` + order.map(i => `<button class="vd ${tried.has(i) ? 'no' : ''}" data-i="${i}" ${tried.has(i) ? 'disabled' : ''}>${esc(J.opts[i][0])}</button>`).join('');
        $('#dkJudge').classList.add('on');
        $('#dkJudge').querySelectorAll('.vd').forEach(b => b.onclick = async () => {
          const o = J.opts[+b.dataset.i];
          if (o[1] === 1) { if (ask && r.conf === 'sure' && !r.judgeWrong) note('มั่นใจ และถูกจริง เพราะมีหลักฐานรองรับ!'); b.classList.add('ok'); ui.sfx.good(); await wait(700); $('#dkJudge').classList.remove('on'); $('#dkJudge').innerHTML = ''; root.classList.remove('judging'); return res(); }
          r.judgeFirst = 0; r.judgeWrong++; tried.add(+b.dataset.i); ui.sfx.bad(); if (spend()) return;
          note((ask && r.conf === 'sure' && r.judgeWrong === 1 ? 'มั่นใจแต่ยังไม่ใช่ ลองอ่านช้าลงอีกนิด · ' : '') + `ยังไม่ใช่นะนักสืบ: ${esc(o[1])}`); draw();
        });
      };
      draw();
    });
  }

  // 3) fingerprint: the detail that matches the case board
  function fingerprint(C, r) {
    return new Promise(res => {
      step(2, `🖐️ ${esc(C.fpQ)}`); note('ลองนึกถึงบอร์ดคดี: เบอร์ 🐰, บัญชีนายสมปอง, และร้านซ่อมมือถือข้างป้ายรถเมล์');
      root.querySelectorAll('.pt').forEach(el => el.onclick = async () => {
        const p = C.docs[+el.dataset.d].parts[+el.dataset.p];
        if (p.fp) {
          root.querySelectorAll('.pt').forEach(x => x.onclick = null);
          el.classList.add('fp'); el.insertAdjacentHTML('beforeend', '<em class="stamp">🖐️</em>'); ui.sfx.pop(); await wait(500); ui.sfx.good();
          note(`<b>${esc(C.fpLabel)}</b> ${esc(C.fpWhy)}`); await wait(2200); return res();
        }
        r.fpWrong++; el.classList.add('nope'); if (spend()) return; setTimeout(() => el.classList.remove('nope'), 600); note('ยังไม่ตรงกับอะไรบนบอร์ดคดี ลองดูตัวเลข ชื่อ หรือสถานที่');
      });
    });
  }

  async function run(C) {
    const r = { case: C.id, misses: 0, hints: 0, judgeFirst: 1, judgeWrong: 0, fpWrong: 0 }; const t0 = performance.now();
    build(C); drawFocus();
    // a cold case restarts from the inspection with fresh focus
    for (; ;) {
      const cold = new Promise(res => { onCold = () => res('cold'); });
      const JS = C.judges || [C.judge, C.judge2].filter(Boolean);
      const ok = await Promise.race([(async () => { await inspect(C, r); for (let j = 0; j < JS.length; j++) await judge(C, r, JS[j], j === 0, [j + 1, JS.length]); $('#dkBot').classList.remove('on'); await fingerprint(C, r); return 'ok'; })(), cold]);
      if (ok === 'ok') break;
      r.cold = (r.cold || 0) + 1; log('g3_cold', { c: C.id });
      const c = document.createElement('div'); c.className = 'dk-closed';
      c.innerHTML = `<div class="card"><span class="st cold">คดีเริ่มเย็นชืด</span><b>🔎 สมาธินักสืบหมดแล้ว</b><p>แตะเดาไปเรื่อย ๆ จะหาหลักฐานไม่เจอ ลองอ่านหลักฐานช้า ๆ ทีละบรรทัดอีกครั้งนะ</p><button class="green">เริ่มตรวจใหม่</button></div>`;
      root.appendChild(c); ui.sfx.lose ? ui.sfx.lose() : ui.sfx.bad();
      await new Promise(r2 => c.querySelector('button').onclick = () => { ui.sfx.click(); r2(); }); c.remove();
      root.querySelectorAll('.pt').forEach(el => { el.onclick = null; el.querySelector('.stamp')?.remove(); });
      focus = LV.focus; drawFocus();
    }
    // case closed card
    const done = document.createElement('div'); done.className = 'dk-closed';
    done.innerHTML = `<div class="card"><span class="st">CASE CLOSED</span><b>${C.icon} คดี${esc(C.place)}</b><p>ได้รอยนิ้วมือ: <b>${esc(C.fpLabel)}</b></p><p class="lr">💡 ${esc(C.learn)}</p><button class="green">เก็บเข้าบอร์ดคดี</button></div>`;
    root.appendChild(done); ui.sfx.good();
    await new Promise(r2 => done.querySelector('button').onclick = () => { ui.sfx.click(); r2(); });
    root.classList.add('out'); await wait(350); root.remove();
    r.time_s = Math.round((performance.now() - t0) / 100) / 10;
    return r;
  }
  return { run };
}
