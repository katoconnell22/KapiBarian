// Truth trial UI for Game 3: debate (fire evidence at a weak point), sort, omission and compose steps.
// Mistakes cost a heart (ความน่าเชื่อถือ). At zero hearts the player is never kicked out: hearts refill a little and
// ปู่ชัย's hint opens (growth mindset: a mistake is information). Nothing here rewards speed.
import { esc, bookHTML } from './ui.js';
import { t as tr } from './i18n.js';

const $ = (r, s) => r.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const KIND = { debate: 'ดีเบตจับโกหก', sort: 'แยกหลักฐาน', omission: 'หาคำที่หายไป', compose: 'ปิดคดี' };

// parse "plain [weak] [[B:target]]" into parts
function parse(text) {
  const out = []; let last = 0; const re = /\[\[([A-Z]):([^\]]+)\]\]|\[([^\]]+)\]/g; let m;
  while ((m = re.exec(text))) { if (m.index > last) out.push({ s: text.slice(last, m.index) }); out.push(m[1] ? { s: m[2], key: m[1], weak: true } : { s: m[3], weak: true }); last = re.lastIndex; }
  if (last < text.length) out.push({ s: text.slice(last) });
  return out;
}

export function createTrial(ctx) {
  // ctx: { sfx, img: {bot, nel, me, chai}, names: {bot, nel}, log(ev,data), hearts:{n,max}, damage(n), bossHp(), bossMax }
  const root = document.createElement('div'); root.id = 'trial'; root.className = 'hidden'; document.body.appendChild(root);
  let sources = [], streak = 0, cur = null;
  // evidence opens in the same binder book as the other games
  const reader = k => {
    const s0 = sources.find(x => x.k === k) || sources[0]; if (!s0) return;
    root.querySelectorAll('.tr-read').forEach(x => x.remove());
    const p = document.createElement('div'); p.className = 'tr-read';
    const lab = s => s.k === 'R' ? '📄' : s.k === 'X' ? '🤖' : 'หลักฐาน ' + s.k;
    p.innerHTML = bookHTML({ kicker: 'แฟ้มหลักฐาน', title: '🗂️ ' + esc(lab(s0)), left: `<div class="hunt-hd">แตะเพื่อเปิดหลักฐาน</div>${sources.map(s => `<button class="bk-who ${s === s0 ? 'on' : ''}" data-k="${s.k}"><b class="ek">${s.k === 'R' ? '📄' : s.k === 'X' ? '🤖' : s.k}</b>${esc(s.t)}</button>`).join('')}`,
      right: `<b class="mh">${esc(s0.t)}</b><div class="txt">${esc(s0.body)}</div><div class="sp-btns"><button class="green bk-close">ปิด</button></div>`, pola: { emoji: s0.bot ? '🤖' : '🔎', name: lab(s0) }, flip: false });
    root.appendChild(p); p.querySelector('.bk-close').onclick = () => { ctx.sfx.click(); p.remove(); };
    p.querySelectorAll('.bk-who').forEach(b => b.onclick = () => { ctx.sfx.whoosh(); reader(b.dataset.k); });
  };
  function frame(step, caseTitle) {
    root.innerHTML = `<div class="tr-bg"><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><div class="ftr me"><u></u><img src="${(ctx.img.meFull || ctx.img.me)('happy')}" alt=""></div><div class="ftr bot"><u></u><img src="${(ctx.img.botFull || ctx.img.bot)('neutral')}" alt=""></div></div>
      <div class="tr-hd"><span class="tr-kind k-${step.kind}">${KIND[step.kind]}</span><span class="tr-ttl">${esc(caseTitle)} · ${esc(step.title)}</span>
        <span class="tr-hearts"></span><span class="tr-hp"><i></i><b>Bunnybot</b></span>
        <button class="ghost tr-hint">👴 คำใบ้</button><button class="ghost tr-ev">📄 หลักฐาน</button></div>
      <div class="tr-goal"><img src="${ctx.img.chai('think')}" alt=""><span>${esc(step.goal)}</span></div>
      <div class="tr-stage"></div><div class="tr-foot"></div>`;
    root.classList.remove('hidden');
    hearts(); hp();
    $(root, '.tr-ev').onclick = () => { ctx.sfx.click(); reader(sources[0] && sources[0].k); };
  }
  const hearts = () => { const h = $(root, '.tr-hearts'); if (h) h.innerHTML = Array.from({ length: ctx.hearts.max }, (_, i) => `<i class="${i < ctx.hearts.n ? 'on' : ''}">♥</i>`).join(''); };
  const hp = () => { const e = $(root, '.tr-hp i'); if (e) e.style.width = Math.max(0, ctx.bossHp() / ctx.bossMax * 100) + '%'; };
  const say = (html, cls = '') => { const g = $(root, '.tr-goal span'); if (g) { g.innerHTML = html; g.parentElement.className = 'tr-goal ' + cls; } };
  async function loseHeart(res) {
    ctx.hearts.n--; res.misses++; hearts(); ctx.sfx.bad(); root.classList.add('shake'); setTimeout(() => root.classList.remove('shake'), 400);
    if (ctx.hearts.n <= 0) { await wait(600); res.lost = true; ctx.log('case_lost', { step: res.id }); if (cur) cur(res); return 'lost'; }
    return false;
  }
  function hintFlow(step, res) {
    const hb = $(root, '.tr-hint');
    const show = (keep) => { res.hints++; ctx.log('hint', { step: step.id, n: res.hints }); const prev = keep ? $(root, '.tr-goal span').innerHTML + '<br>' : ''; say(`${prev}<b>ปู่ชัย:</b> ${esc(res.hints >= 2 ? step.h2 : step.h1)}`, 'hint'); if (res.hints >= 2) hb.disabled = true; };
    hb.onclick = () => { ctx.sfx.pop(); show(); };
    return { auto: () => { if (res.misses === 2 && res.hints < 1) show(true); else if (res.misses === 3 && res.hints < 2) show(true); }, show };
  }
  async function solved(step, res, extra = '') {
    res.ok = true; res.time_s = Math.round((performance.now() - res.t0) / 100) / 10; res.first_ok = res.misses === 0 && res.hints === 0 ? 1 : 0;
    ctx.sfx.good(); const dmg = res.first_ok ? 26 : res.misses <= 1 ? 20 : 14; res.dmg = dmg; ctx.damage(dmg); hp();
    streak = res.misses === 0 ? streak + 1 : 0;
    const p = document.createElement('div'); p.className = 'tr-break'; p.innerHTML = `<div class="bk">${step.kind === 'debate' ? 'BREAK! 💥' : step.kind === 'compose' ? 'ปิดคดี!' : 'ถูกต้อง!'}</div>${streak >= 2 ? `<div class="combo">x${streak} COMBO 🔥</div>` : ''}`; root.appendChild(p);
    await wait(900); p.remove();
    const c = document.createElement('div'); c.className = 'tr-read'; c.innerHTML = `<div class="paper why"><div class="rh"><b>${res.first_ok ? 'ถูกตั้งแต่ครั้งแรก!' : res.misses ? 'ลองหลายวิธีจนเจอ เก่งมาก!' : 'ทำได้แล้ว!'}</b> <span class="dmg">−${dmg} HP</span></div>${extra}<p>${esc(step.why)}</p><button class="green">ต่อไป</button></div>`;
    root.appendChild(c); await new Promise(r => c.querySelector('button').onclick = () => { ctx.sfx.click(); r(); });
  }
  const newRes = step => ({ id: step.id, kind: step.kind, skill: step.skill, misses: 0, hints: 0, refills: 0, tries: [], t0: performance.now(), ok: false });

  // ---------- debate ----------
  function debate(step, caseTitle) {
    return new Promise(resolve => { cur = resolve;
      frame(step, caseTitle); const res = newRes(step); const H = hintFlow(step, res);
      // English mode: show the translated line, but keep the Thai parts for the logic (bullet keys and miss notes)
      const lines = shuffle(step.lines).map(l => { const o = parse(l.t), d = parse(tr(l.t)); const ow = o.filter(p => p.weak), dw = d.filter(p => p.weak); const ok = ow.length === dw.length; if (ok) dw.forEach((p, i) => { p.key = ow[i].key; p.orig = ow[i].s; }); return { ...l, parts: ok ? d : o }; });
      const stage = $(root, '.tr-stage'), foot = $(root, '.tr-foot');
      let loaded = null, idx = 0, paused = false, timer = null, done = false;
      foot.innerHTML = `<div class="tr-bul">${shuffle(sources).map(s => `<button class="bul ${s.bot ? 'botsrc' : ''}" data-k="${s.k}"><b>${s.k === 'R' ? '📄' : s.k === 'X' ? '🤖' : s.k}</b><span>${esc(s.t)}</span><i data-r="${s.k}">อ่าน</i></button>`).join('')}</div><button class="ghost tr-pause">⏸ หยุด</button>`;
      const steps = () => say(`<b class="stp ${loaded ? 'dn' : 'on'}">① เลือกกระสุนหลักฐานด้านล่าง</b><b class="stp ${loaded ? 'on' : ''}">② แตะคำที่เรืองแสงในคำพูด</b><span class="sub">${esc(step.goal)}</span>`); steps();
      foot.querySelectorAll('.bul').forEach(b => b.onclick = e => {
        if (e.target.dataset.r) { reader(e.target.dataset.r); return; }
        ctx.sfx.click(); loaded = b.dataset.k; foot.querySelectorAll('.bul').forEach(x => x.classList.toggle('on', x === b)); steps();
      });
      const pz = $(root, '.tr-pause'); pz.onclick = () => { paused = !paused; pz.textContent = paused ? '▶ เล่นต่อ' : '⏸ หยุด'; pz.classList.toggle('on', paused); if (!paused) cycle(); else clearTimeout(timer); };
      const show = () => {
        const l = lines[idx % lines.length], side = idx % 2 ? 'R' : 'L';
        stage.innerHTML = `<div class="dl ${side} who-${l.who}"><img src="${ctx.img[l.who]('neutral')}" alt=""><div class="db"><b>${esc(ctx.names[l.who])}</b><p>${l.parts.map((p, i) => p.weak ? `<span class="wp" data-i="${i}">${esc(p.s)}</span>` : esc(p.s)).join('')}</p></div></div>`;
        stage.querySelectorAll('.wp').forEach(w => w.onclick = () => fire(l, l.parts[+w.dataset.i], w));
      };
      const cycle = () => { clearTimeout(timer); if (done || paused) return; show(); timer = setTimeout(() => { idx++; cycle(); }, step.fast ? 3600 : 5200); };
      async function fire(l, part, el) {
        if (done) return;
        if (!loaded) { say('เลือก<b>กระสุนหลักฐาน</b>ด้านล่างก่อน แล้วค่อยแตะคำที่เรืองแสง', 'warn'); ctx.sfx.pop(); return; }
        clearTimeout(timer);
        const shot = document.createElement('div'); shot.className = 'tr-shot'; shot.textContent = loaded; const r = el.getBoundingClientRect(); shot.style.setProperty('--x', (r.left + r.width / 2) + 'px'); shot.style.setProperty('--y', (r.top + r.height / 2) + 'px'); root.appendChild(shot); ctx.sfx.whoosh();
        await wait(380); shot.remove();
        res.tries.push(`${loaded}>${part.s.slice(0, 12)}`);
        const hurt = w => { if (w === 'bot' && ctx.sfx.hit) ctx.sfx.hit(); const f = $(root, '.ftr.' + w); if (f) { f.classList.add('hurt'); setTimeout(() => f.classList.remove('hurt'), 600); } };
        if (part.key && part.key === loaded) { done = true; el.classList.add('hit'); hurt('bot'); ctx.log('step_ok', { step: step.id }); await solved(step, res); resolve(res); return; }
        el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); hurt('me');
        const msg = part.key ? `หลักฐาน ${loaded} ไม่ได้หักล้างข้อนี้ ลองอ่านหลักฐานชิ้นอื่นดู` : (step.miss && step.miss[part.orig || part.s]) || 'ข้อนี้ยังหักล้างด้วยหลักฐานไม่ได้ ลองหาประโยคอื่น';
        const refill = await loseHeart(res); if (refill === 'lost') { try { done = true; clearTimeout(timer); } catch (e) { } return; } say(`<b>${refill ? 'หายใจลึก ๆ ตั้งสติใหม่ (♥ กลับมา 3)' : 'เกือบแล้ว!'}</b> ${esc(msg)}`, 'warn'); H.auto();
        ctx.log('step_miss', { step: step.id, bullet: loaded, at: part.s });
        if (!paused) timer = setTimeout(() => { idx++; cycle(); }, 2600);
      }
      cycle();
    });
  }

  // ---------- sort ----------
  function sort(step, caseTitle) {
    return new Promise(resolve => { cur = resolve;
      frame(step, caseTitle); const res = newRes(step); const H = hintFlow(step, res);
      const items = shuffle(step.items); const pick = {};
      const stage = $(root, '.tr-stage'), foot = $(root, '.tr-foot');
      const render = (marks = {}) => {
        stage.innerHTML = `<div class="sortg">${items.map((it, i) => `<div class="srow ${marks[i] || ''}"><span>${esc(it.t)}</span><div class="bins">${step.bins.map((b, k) => `<button class="${pick[i] === k ? 'on' : 'ghost'}" data-i="${i}" data-b="${k}">${esc(b)}</button>`).join('')}</div></div>`).join('')}</div>`;
        stage.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { ctx.sfx.click(); pick[+b.dataset.i] = +b.dataset.b; render(); });
        foot.innerHTML = `<button class="green tr-go" ${Object.keys(pick).length === items.length ? '' : 'disabled'}>ส่งคำตอบ</button>`;
        $(foot, '.tr-go').onclick = check;
      };
      async function check() {
        const wrong = items.map((it, i) => pick[i] !== it.bin ? i : -1).filter(i => i >= 0);
        res.tries.push(wrong.length);
        if (!wrong.length) { ctx.log('step_ok', { step: step.id }); await solved(step, res, `<ul>${items.map(it => `<li><b>${esc(it.t)}</b> → ${esc(step.bins[it.bin])}<br><span class="sub">${esc(it.why)}</span></li>`).join('')}</ul>`); resolve(res); return; }
        const marks = {}; wrong.forEach(i => marks[i] = 'bad'); render(marks);
        const refill = await loseHeart(res); if (refill === 'lost') { try { done = true; clearTimeout(timer); } catch (e) { } return; } say(`<b>${refill ? 'ตั้งสติแล้วลองใหม่ (♥ กลับมา 3)' : 'ใกล้แล้ว!'}</b> ยังมี ${wrong.length} ข้อที่อยู่ผิดช่อง (ข้อที่มีกรอบแดง)`, 'warn'); H.auto();
        ctx.log('step_miss', { step: step.id, wrong: wrong.length });
      }
      render();
    });
  }

  // ---------- omission ----------
  function omission(step, caseTitle) {
    return new Promise(resolve => { cur = resolve;
      frame(step, caseTitle); const res = newRes(step); const H = hintFlow(step, res);
      const on = new Set(); const stage = $(root, '.tr-stage'), foot = $(root, '.tr-foot');
      const render = () => {
        stage.innerHTML = `<div class="omit"><div class="src3 bot"><b>ข้อความที่ Bunnybot โพสต์</b><div>${esc(step.copy)}</div></div><div class="src3"><b>ประกาศฉบับเต็ม (แตะท่อนที่ถูกตัดทิ้ง)</b><div class="segs">${step.segs.map((s, i) => `<span class="seg ${on.has(i) ? 'on' : ''}" data-i="${i}">${esc(s)}</span>`).join(' ')}</div></div></div>`;
        stage.querySelectorAll('.seg').forEach(s => s.onclick = () => { ctx.sfx.click(); const i = +s.dataset.i; on.has(i) ? on.delete(i) : on.add(i); render(); });
        foot.innerHTML = `<button class="green tr-go" ${on.size ? '' : 'disabled'}>ส่งคำตอบ</button>`; $(foot, '.tr-go').onclick = check;
      };
      async function check() {
        const need = new Set(step.cut), missing = [...need].filter(i => !on.has(i)).length, extra = [...on].filter(i => !need.has(i)).length;
        res.tries.push(`${missing}/${extra}`);
        if (!missing && !extra) { ctx.log('step_ok', { step: step.id }); await solved(step, res); resolve(res); return; }
        const refill = await loseHeart(res); if (refill === 'lost') { try { done = true; clearTimeout(timer); } catch (e) { } return; }
        say(`<b>${refill ? 'ตั้งสติแล้วลองใหม่ (♥ กลับมา 3)' : 'ใกล้แล้ว!'}</b> ${extra ? `มี ${extra} ท่อนที่ Bunnybot ไม่ได้ตัด (มันยังอยู่ในโพสต์) ` : ''}${missing ? `ยังขาดอีก ${missing} ท่อน` : ''}`, 'warn'); H.auto();
        ctx.log('step_miss', { step: step.id, missing, extra });
      }
      render();
    });
  }

  // ---------- compose ----------
  function compose(step, caseTitle) {
    return new Promise(resolve => { cur = resolve;
      frame(step, caseTitle); const res = newRes(step); const H = hintFlow(step, res);
      const deck = shuffle(step.cards.map((c, i) => i)); let slots = [];
      const stage = $(root, '.tr-stage'), foot = $(root, '.tr-foot');
      const render = () => {
        stage.innerHTML = `<div class="comp"><div class="slots">${Array.from({ length: step.slots }, (_, k) => `<div class="slot ${slots[k] !== undefined ? 'full' : ''}" data-s="${k}"><i>${k + 1}</i>${slots[k] !== undefined ? esc(step.cards[slots[k]]) : '<span class="sub">แตะการ์ดด้านล่าง</span>'}</div>`).join('')}</div>
          <div class="deck">${deck.map(i => `<button class="card ${slots.includes(i) ? 'used' : ''}" data-c="${i}">${esc(step.cards[i])}</button>`).join('')}</div></div>`;
        stage.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c; ctx.sfx.pop(); const at = slots.indexOf(i); if (at >= 0) slots.splice(at, 1); else if (slots.length < step.slots) slots.push(i); render(); });
        stage.querySelectorAll('[data-s]').forEach(s => s.onclick = () => { const k = +s.dataset.s; if (slots[k] !== undefined) { slots.splice(k, 1); ctx.sfx.click(); render(); } });
        foot.innerHTML = `<button class="ghost tr-clr">เริ่มใหม่</button><button class="green tr-go" ${slots.length === step.slots ? '' : 'disabled'}>ส่งคำตอบ</button>`;
        $(foot, '.tr-clr').onclick = () => { slots = []; render(); }; $(foot, '.tr-go').onclick = check;
      };
      async function check() {
        res.tries.push(slots.join(''));
        if (slots.join() === step.order.join()) { ctx.log('step_ok', { step: step.id }); await solved(step, res); resolve(res); return; }
        const trap = slots.some(i => !step.order.includes(i));
        const refill = await loseHeart(res); if (refill === 'lost') { try { done = true; clearTimeout(timer); } catch (e) { } return; }
        say(`<b>${refill ? 'ตั้งสติแล้วลองใหม่ (♥ กลับมา 3)' : 'อีกนิดเดียว!'}</b> ${trap ? 'มีการ์ดหลอกปนอยู่ ลองดูว่าใบไหนไม่ได้เกิดขึ้นจริงหรือไม่มีหลักฐาน' : 'การ์ดถูกแล้ว แต่ลำดับยังไม่ถูก'}`, 'warn'); H.auto();
        ctx.log('step_miss', { step: step.id, trap: trap ? 1 : 0 });
      }
      render();
    });
  }

  const RUN = { debate, sort, omission, compose };
  return {
    setSources(s) { sources = s; },
    run(step, caseTitle) { return RUN[step.kind](step, caseTitle); },
    hide() { root.classList.add('hidden'); root.innerHTML = ''; },
  };
}
