// Game 3 battle, following the team docs ("Game 3: Content" and "Game Flow & Screen-by-Screen Specification").
// One question = one battle turn in the sky fight:
//   Bunnybot makes a claim -> player reads the evidence -> picks an answer and a weapon -> fires.
//   Logic Sniper (and every weapon in Challenge mode) needs a proof step: tap the sentence in the evidence that supports the answer.
//   Correct: damage (Blaster 40 / Sniper 60 / Shield 25 + halves the next hit), x1.5 / x2 streak, halved if a hint was used.
//   Wrong: lose 15 HP, Bunnybot keeps its claim, Grandpa Chai asks a guiding question. A second miss shows the answer with
//   the evidence and moves on (the doc: never force guessing the same item until it is right).
// Questions, options, hints and lines come word for word from g3data.js (transcribed from the doc).
import { esc, bookHTML } from './ui.js';
import { t as tr, LANG } from './i18n.js';
import { RULES, WEAPONS, MODE_LINES } from './g3data.js';

const $ = (r, s) => r.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const ABC = 'ABCD';
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// evidence split into tappable clauses (Thai uses spaces between clauses); English keeps the whole card as one unit
const clauses = s => LANG === 'en' ? [tr(s.body)] : s.body.split(/\s+/).filter(Boolean);
const srcLabel = s => s.k === 'R' ? '📄 รายงาน' : s.k === 'X' ? '🤖 คำอ้าง' : 'หลักฐาน ' + s.k;

export function createBattle(ctx) {
  // ctx: { st, sfx, img: {me, bot, chai, meFull, botFull}, log, onBossHit(dmg) }
  const st = ctx.st;
  const root = document.createElement('div'); root.id = 'trial'; root.className = 'hidden b3'; document.body.appendChild(root);
  const mult = () => st.streak >= 3 ? 2 : st.streak === 2 ? 1.5 : 1;
  const mode = () => { if (st.recent.length < 3) return 'normal'; const r = st.recent.slice(-3), ok = r.filter(x => x.ok).length; if (ok <= 1) return 'support'; if (ok === 3 && r.every(x => !x.hint)) return 'challenge'; return 'normal'; };
  const bar = (v, max, cls, lab) => `<span class="b3hp ${cls}"><b>${lab}</b><span class="hpb ${cls}"><i style="width:${Math.max(0, v / max * 100)}%"></i><span>${Math.max(0, Math.round(v))}</span></span></span>`;
  const hurt = w => { const f = $(root, '.ftr.' + w); if (f) { f.classList.add('hurt'); setTimeout(() => f.classList.remove('hurt'), 600); } };
  const pop = (txt, cls) => { const d = document.createElement('div'); d.className = 'dmgpop ' + cls; d.textContent = txt; root.appendChild(d); setTimeout(() => d.remove(), 1200); };

  // evidence binder (read any time; in proof mode the clauses become tappable)
  function evidence(sources, { proof = null, sel = null, marks = [] } = {}) {
    return new Promise(res => {
      document.querySelectorAll('.tr-read.b3ev').forEach(x => x.remove());
      // when no battle is on screen (mission start, guidebook) the binder floats over the 3D world
      const host = root.classList.contains('hidden') ? document.body : root;
      const p = document.createElement('div'); p.className = 'tr-read b3ev' + (host === root ? '' : ' float'); host.appendChild(p);
      let cur = sources.find(s => s.k === sel) || sources[0];
      const draw = () => {
        const body = proof ? clauses(cur).map((c, i) => `<button class="clz" data-c="${i}">${esc(c)}</button>`).join(' ')
          : `<div class="txt">${marks.length ? marks.reduce((t, m) => t.split(esc(tr(m))).join(`<mark>${esc(tr(m))}</mark>`), esc(tr(cur.body))) : esc(cur.body)}</div>`;
        p.innerHTML = bookHTML({ kicker: proof ? '🎯 Logic Sniper' : 'แฟ้มหลักฐาน', title: proof ? 'แตะประโยคที่ยืนยันคำตอบ' : '🗂️ ' + esc(srcLabel(cur)),
          left: `<div class="hunt-hd">${proof ? 'เลือกหลักฐาน แล้วแตะประโยค' : 'แตะเพื่อเปิดหลักฐาน'}</div>${sources.map(s => `<button class="bk-who ${s === cur ? 'on' : ''}" data-k="${s.k}"><b class="ek">${s.k === 'R' ? '📄' : s.k === 'X' ? '🤖' : s.k}</b>${esc(s.t)}</button>`).join('')}`,
          right: `<b class="mh">${esc(cur.t)}</b>${body}${proof ? '' : '<div class="sp-btns"><button class="green bk-close">อ่านแล้ว</button></div>'}`, pola: { emoji: cur.bot ? '🤖' : '🔎', name: srcLabel(cur) }, flip: false });
        p.querySelectorAll('.bk-who').forEach(b => b.onclick = () => { ctx.sfx.whoosh(); cur = sources.find(s => s.k === b.dataset.k); draw(); });
        const cl = p.querySelector('.bk-close'); if (cl) cl.onclick = () => { ctx.sfx.click(); p.remove(); res(null); };
        p.querySelectorAll('.clz').forEach(b => b.onclick = () => { ctx.sfx.click(); const text = clauses(cur)[+b.dataset.c]; p.remove(); res({ k: cur.k, text }); });
      };
      draw();
    });
  }
  const proofOk = (q, pick) => pick && pick.k === q.ev && (LANG === 'en' || !q.mark || q.mark.some(m => pick.text.includes(m) || m.includes(pick.text)));

  function frame(m, q) {
    root.innerHTML = `<div class="tr-bg"><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><div class="ftr me"><u></u><img src="${(ctx.img.meFull || ctx.img.me)('happy')}" alt=""></div><div class="ftr bot"><u></u><img src="${(ctx.img.botFull || ctx.img.bot)('neutral')}" alt=""></div></div>
      <div class="tr-hd"><span class="tr-kind k-debate">${esc(m.icon || '⚡')} ${esc(m.th)}</span><span class="tr-ttl">${q.id} · ${esc(q.title)}</span><span class="b3bars"></span>
        <button class="ghost tr-hint">👴 คำใบ้</button><button class="ghost tr-ev">📄 หลักฐาน</button></div>
      <div class="tr-goal"><img src="${ctx.img.chai('think')}" alt=""><span></span></div>
      <div class="tr-stage"><div class="b3col"><div class="dl R who-bot b3claim"><div class="db"><b>Bunnybot</b><p></p></div></div><div class="b3q"></div></div></div>
      <div class="tr-foot"><div class="wpns">${WEAPONS.map(w => `<button class="wpn ghost" data-w="${w.k}"><b>${w.icon}</b><span>${w.name}<i>${esc(w.th)}</i></span></button>`).join('')}</div><button class="green fire" disabled>ยิง! 💥</button></div>`;
    root.classList.remove('hidden');
  }
  const bars = () => { const b = $(root, '.b3bars'); if (b) b.innerHTML = `${bar(st.hp, RULES.hp, 'me', '♥')}${bar(st.bossHp, RULES.bossHp, 'bot', '🤖')}${st.streak >= 2 ? `<span class="b3stk">🔥×${mult()}</span>` : ''}${st.shield ? '<span class="b3stk sh">🛡️</span>' : ''}`; };
  const claim = t => { const p = $(root, '.b3claim p'); if (p) { p.textContent = t; const d = $(root, '.b3claim'); d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; } };
  const steps = (n, proof) => { const g = $(root, '.tr-goal span'); if (g) g.innerHTML = `<b class="stp ${n === 1 ? 'on' : 'dn'}">① ตอบ</b><b class="stp ${n === 2 ? 'on' : n > 2 ? 'dn' : ''}">② เลือกอาวุธ</b>${proof ? `<b class="stp ${n === 3 ? 'on' : ''}">③ หาหลักฐาน</b>` : ''}<b class="stp ${n === 4 ? 'on' : ''}">💥 ยิง!</b>`; };

  // one question; resolves { row } or { lost: true }
  function run(m, q, sources, { final = false } = {}) {
    return new Promise(resolve => {
      frame(m, q); bars();
      const md = mode(); const t0 = performance.now();
      const res = { questionId: q.id, missionId: m.id, skill: q.skill, mode: md, selectedOption: null, attempts: 0, hintsUsed: 0, weapon: '', proofCorrect: '', correct: false, dmg: 0, hp_lost: 0 };
      const perm = shuffle(q.opts.map((_, i) => i));
      let pick = -1, wpn = '', hintN = 0, chai = md === 'support' ? q.h1 : '', wrong = new Set(), busy = false;
      const needProof = () => wpn === 'sniper' || md === 'challenge';
      claim(q.taunt + (md === 'challenge' ? ' ' + MODE_LINES.challenge : ''));
      const draw = () => {
        bars(); steps(pick < 0 ? 1 : !wpn ? 2 : 4, needProof());
        $(root, '.b3q').innerHTML = `<p class="qq">${esc(q.q)}</p>${chai ? `<div class="chai"><img src="${ctx.img.chai('think')}" alt=""><div><b>ปู่ชัย:</b> “${esc(chai)}”</div></div>` : ''}
          <div class="opts">${perm.map((oi, k) => `<button class="opt ${oi === pick ? 'on' : ''} ${wrong.has(oi) ? 'no' : ''}" data-o="${oi}" ${wrong.has(oi) ? 'disabled' : ''}><b>${ABC[k]}</b><span>${esc(q.opts[oi])}</span></button>`).join('')}</div>`;
        root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (busy) return; ctx.sfx.click(); pick = +b.dataset.o; draw(); });
        root.querySelectorAll('.wpn').forEach(b => { b.classList.toggle('on', b.dataset.w === wpn); b.onclick = () => { if (busy) return; ctx.sfx.pop(); wpn = b.dataset.w; draw(); }; });
        const f = $(root, '.fire'); f.disabled = pick < 0 || !wpn || busy; f.onclick = fire;
        const hb = $(root, '.tr-hint'); const tok = final ? st.tokens : 9; hb.textContent = `👴 คำใบ้${final ? ` (${tok})` : ''}`; hb.disabled = hintN >= 2 || tok <= 0 || busy;
        hb.onclick = () => { if (final && st.tokens <= 0) return; ctx.sfx.pop(); hintN++; res.hintsUsed++; if (final) st.tokens--; chai = hintN === 1 && md !== 'support' ? q.h1 : q.h2; ctx.log('hint', { q: q.id, n: hintN }); draw(); };
        $(root, '.tr-ev').onclick = () => { ctx.sfx.click(); evidence(sources); };
      };
      const finish = row => { root.classList.add('hidden'); resolve(row); };
      const feedback = async (good, title) => {
        busy = true; draw();
        const c = document.createElement('div'); c.className = 'tr-read';
        const src = sources.find(s => s.k === q.ev);
        const ev = src ? `<div class="cmp-i"><b>${esc(srcLabel(src))} · ${esc(src.t)}</b><br>${(q.mark || []).reduce((t, mk) => t.split(esc(tr(mk))).join(`<mark>${esc(tr(mk))}</mark>`), esc(tr(src.body)))}</div>` : '';
        c.innerHTML = `<div class="paper why b3fb ${good ? 'good' : 'bad'}"><div class="rh"><b>${title}</b>${res.dmg ? ` <span class="dmg">−${res.dmg} HP</span>` : ''}</div><p><b>คำตอบ:</b> ${esc(q.opts[q.ok])}</p><p>${esc(q.why)}</p>${ev}<button class="green">ต่อไป</button></div>`;
        root.appendChild(c); await new Promise(r => c.querySelector('button').onclick = () => { ctx.sfx.click(); c.remove(); r(); });
        res.time_s = Math.round((performance.now() - t0) / 100) / 10; res.firstAttemptCorrect = res.correct && res.attempts === 1 && res.proofCorrect !== 0 ? 1 : 0;
        st.recent.push({ ok: !!res.firstAttemptCorrect, hint: res.hintsUsed > 0 });
        finish({ ...res, first_ok: res.firstAttemptCorrect });
      };
      async function fire() {
        if (busy || pick < 0 || !wpn) return; busy = true; draw();
        res.attempts++; if (res.selectedOption === null) res.selectedOption = ABC[perm.indexOf(pick)]; res.weapon = wpn;
        if (pick !== q.ok) {
          // wrong: HP loss (shield halves it once), streak resets, Bunnybot keeps the claim, ปู่ชัย asks a guiding question
          const lost = st.shield ? RULES.wrong / 2 : RULES.wrong; st.shield = false; st.hp = Math.max(0, st.hp - lost); res.hp_lost += lost; st.streak = 0;
          ctx.sfx.bad(); hurt('me'); pop('−' + lost, 'me'); root.classList.add('shake'); setTimeout(() => root.classList.remove('shake'), 400);
          ctx.log('q_wrong', { q: q.id, pick, hp: st.hp }); wrong.add(pick); pick = -1;
          claim(q.taunt); bars();
          if (st.hp <= 0) { await wait(900); res.time_s = Math.round((performance.now() - t0) / 100) / 10; return finish({ ...res, lost: true, first_ok: 0 }); }
          if (res.attempts >= 2) { chai = q.h2; await wait(500); return feedback(false, 'ยังไม่ถูก ดูเฉลยจากหลักฐานกัน'); }
          chai = hintN ? q.h2 : q.h1; busy = false; return draw();
        }
        res.correct = true;
        if (needProof()) {
          steps(3, true);
          const p = await evidence(sources, { proof: true, sel: q.ev });
          res.proofCorrect = proofOk(q, p) ? 1 : 0;
          if (!res.proofCorrect) { st.streak = 0; ctx.sfx.bad(); ctx.log('proof_miss', { q: q.id, at: p && p.text }); return feedback(false, 'ตอบถูก แต่หลักฐานยังไม่ใช่ ยิงไม่โดน'); }
        }
        if (!res.hintsUsed && res.attempts === 1) st.streak++; else st.streak = 0;
        const base = wpn === 'sniper' ? RULES.sniper : wpn === 'shield' ? RULES.shield : RULES.blaster;
        res.dmg = Math.round(base * (res.hintsUsed ? 0.5 : mult()));
        if (wpn === 'shield') st.shield = true;
        steps(4, needProof());
        const shot = document.createElement('div'); shot.className = 'b3shot w-' + wpn; shot.textContent = WEAPONS.find(w => w.k === wpn).icon; root.appendChild(shot); ctx.sfx.whoosh();
        await wait(420); shot.remove(); ctx.sfx.hit && ctx.sfx.hit(); hurt('bot'); pop('−' + res.dmg, 'bot'); ctx.onBossHit(res.dmg); bars();
        claim(q.hit + (st.streak === 3 && !res.hintsUsed ? ' ' + MODE_LINES.streak3 : ''));
        if (st.streak >= 2) { const s = document.createElement('div'); s.className = 'tr-break'; s.innerHTML = `<div class="combo">x${mult()} STREAK 🔥</div>`; root.appendChild(s); setTimeout(() => s.remove(), 900); }
        await wait(1100); ctx.sfx.good();
        feedback(true, res.attempts === 1 && !res.hintsUsed ? 'ถูกตั้งแต่ครั้งแรก!' : 'ถูกต้อง! ลองหลายทางจนเจอ');
      }
      draw();
    });
  }
  return { run, evidence, hide: () => root.classList.add('hidden') };
}
