// Game 2 v4: Phone Dive. One dive into the club's group chat; three phones are three floors (see g2battle.js).
// Real RPG loop: the virus shows its next move (intent) → Kapi picks the skill that counters it → uses it on the
// pinned chat (choose a meaning / tap two lines that go together). Kapi has HP and Focus; the grandma outside has a
// trust bar the virus is trying to win. Wrong answers are lessons: the claim lands, the radio explains, try again.
import { esc } from './ui.js';
import { gloss } from './vocab.js';
import { LANG } from './i18n.js';
import { FLOORS, SKILLS, INTENT, ACT } from './g2battle.js';
import { icon } from './icons.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ABC = 'ABC';

export function createPhoneBattle(o) {
  // o: { ui, st, arena, me(mood), radio(mood), client(hid, mood), log }
  const A = o.arena;
  let root = null;
  const $ = s => root.querySelector(s);
  const S = { hp: 100, focus: 2, skills: [] };
  // adaptive: L1 = WEAK label always on, softer hits, no erase phase unless the player is flying; L3 = labels only after a miss
  const LV = { 1: { dmg: 15, focus: 3, weak: 'always' }, 2: { dmg: 20, focus: 2, weak: 'floor1' }, 3: { dmg: 25, focus: 2, weak: 'miss' } }[o.level || 2];
  let perfect = true;

  // v6 layout: left = the real-looking phone (the reading), right = the fight (what the virus does → pick a skill → answer)
  const AV = ['#F4A72C', '#D9603B', '#8B5CF6', '#3F86A3', '#6BAF5B'];
  const avOf = who => { let h = 0; for (const c of who) h = (h * 31 + c.charCodeAt(0)) % 997; return AV[h % AV.length]; };
  // easter egg: the voice clip's sound wave has two tall peaks shaped like bunny ears
  const WAVE = (() => { const hs = [3, 5, 4, 7, 5, 9, 16, 22, 18, 8, 6, 9, 17, 23, 16, 7, 5, 8, 4, 6, 3, 5, 4, 3]; return `<svg class="wave" viewBox="0 0 ${hs.length * 5} 26">${hs.map((h, i) => `<rect x="${i * 5}" y="${(26 - h) / 2}" width="3" height="${h}" rx="1.5"/>`).join('')}</svg>`; })();
  function build(F, k) {
    root = document.createElement('div'); root.id = 'pb'; root.className = 'p5 v6 mb';
    const line = (l, i) => {
      if (l.sys) return `<div class="ln sys" data-l="${i}" style="--d:${i * 90}ms"><small>${esc(l.who)}</small><span>${gloss(esc(l.t))}</span></div>`;
      const mine = l.who === F.owner;
      return `<div class="ln ${mine ? 'me' : ''} ${l.link ? 'link' : ''}" data-l="${i}" style="--d:${i * 90}ms">${mine ? '' : `<i class="av" style="--c:${avOf(l.who)}">${LANG === 'en' ? '👤' : esc(l.who.replace(/^(ยาย|ลุง|หลาน)/, '').slice(0, 1))}</i>`}<div class="bb">${mine ? '' : `<small>${esc(l.who)}</small>`}${l.pic ? '<div class="pbpic"></div>' : ''}<span>${gloss(esc(l.t))}</span>${l.audio ? WAVE : ''}</div></div>`;
    };
    root.innerHTML = `<div class="pb-vig"></div>
      <div class="pb-fx" id="pbFx"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="pb-chat" id="pbChat"><div class="notch"></div>
        <div class="sbar"><span>09:41</span><span><svg class="sbun" viewBox="0 0 20 20"><ellipse cx="7" cy="5" rx="2" ry="5" fill="#8B5CF6"/><ellipse cx="13" cy="5" rx="2" ry="5" fill="#8B5CF6"/><circle cx="10" cy="13" r="6" fill="#8B5CF6"/><circle cx="8" cy="12" r="1" fill="#fff"/><circle cx="12" cy="12" r="1" fill="#fff"/></svg> 📶 🔋</span></div>
        <div class="hd"><span class="bk">‹</span><i class="gav">👵</i><div><b>ชมรมคาปี้วัยเก๋า</b><span>มือถือของ${esc(F.owner)} · 132 คน</span></div></div>
        <div class="bd">${F.chat.map(line).join('')}</div>
        <div class="ib"><span>พิมพ์ข้อความ...</span><i>➤</i></div>
        <button class="green rd" id="pbRead">อ่านแล้ว พร้อมสู้!</button></div>
      <div class="pb-side">
        <div class="pb-ebar"><div class="nm"><b>${icon(F.icon)} ${esc(F.virus)}</b><span class="fl">ชั้น ${k + 1}/3</span><button class="pb-man" id="pbMan">${icon('manual')} คู่มือ</button></div><div class="hpr"><u>HP</u><div class="pb-ehp"><s id="pbVhp"></s></div></div><em class="num" id="pbVhpN"></em></div>
        <div class="pb-turn" id="pbTurn"><div class="act" id="pbAct"></div><p class="claim" id="pbSay"></p></div>
        <div class="pb-steps" id="pbSteps"><i data-s="0">ดูว่าไวรัสทำอะไร</i><i data-s="1">เลือกท่าที่แก้ได้</i><i data-s="2">อ่านแชทแล้วตอบ</i></div>
        <div class="pb-box"><div class="pb-q" id="pbQ"></div><div class="pb-cmds" id="pbCmds"></div><div class="pb-info" id="pbInfo"></div></div>
        <div class="pb-foot"><div class="pc"><img src="${o.me('happy')}" alt=""><b>${esc(o.st.name || 'คาปี้')}</b><span class="hpr"><u>HP</u><span class="hp"><s id="pbHp"></s></span></span><em class="num" id="pbHpN"></em><span class="fo" id="pbFo"></span></div>
          <div class="pb-radio2" id="pbRadio"><img src="${o.radio('happy')}" alt=""><div class="rt"><b class="who">${esc(o.radioName || 'วิทยุ')}</b><p></p></div></div></div>
      </div>`;
    document.body.appendChild(root);
    /* 28 Nov: the command box grows to fit its text (skill names and descriptions were cut off on big screens);
       --bx follows its real height so the cards above it move up too */
    { const bx = root.querySelector('.pb-box'); if (window.ResizeObserver) new ResizeObserver(() => { if (root && bx.isConnected) root.style.setProperty('--bx', bx.offsetHeight + 'px'); }).observe(bx); }
    $('#pbMan').onclick = () => { o.ui.sfx.click(); manual(); };
  }
  const say = (html, intent = '') => { $('#pbSay').innerHTML = html; $('#pbAct').innerHTML = intent ? `<b>${intent}</b>` : ''; const r = $('#pbTurn'); r.dataset.t = ''; r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); };
  // the virus DOES something you can see; each action has exactly one counter skill
  const act = (type, claim) => {
    const a = ACT[type], r = $('#pbTurn'); r.dataset.t = type;
    $('#pbAct').innerHTML = `<i>${icon(a.icon)}</i><b>${esc(a.name)}</b><span>${esc(a.sub)}</span>`;
    $('#pbSay').innerHTML = `<small>ไวรัสพูดว่า</small>${esc(claim)}`;
    $('#pbFx').className = 'pb-fx on fx-' + type; root.dataset.act = type;
    r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop');
  };
  const clearFx = () => { const f = $('#pbFx'); f.classList.add('clear'); root.dataset.act = ''; setTimeout(() => { if (root) f.className = 'pb-fx'; }, 700); };
  const STEPS = ['ดูว่าไวรัสทำอะไร', 'เลือกท่าที่แก้ได้', 'อ่านแชทแล้วตอบ'];
  const info = html => { const i = $('#pbInfo'); if (i) i.innerHTML = html; };
  /* 29 Nov playtest ("confused in the phone battle"): the 3 steps are big and always visible: dots in the info panel + a badge on the question line */
  let stepN = 0;
  const stepOn = n => { stepN = n; info(`<div class="stp">${[0, 1, 2].map(i => `<i class="${i < n ? 'd' : i === n ? 'on' : ''}">${i + 1}</i>`).join('')}</div><small>ขั้น ${n + 1}/3</small><b>${STEPS[n]}</b>${n === 2 && root.dataset.skill ? `<span>${root.dataset.skill}</span>` : ''}`); const r = $('#pbSteps'); if (r) r.dataset.step = n; const t = $('#pbTurn'); if (t) t.classList.toggle('compact', n > 0); };
  const radio = t => { const r = $('#pbRadio'); r.querySelector('p').textContent = t; r.classList.remove('on'); void r.offsetWidth; r.classList.add('on');
    /* 28 Nov: the chat sits above Mr. Monkey's box however tall his line is (a long line used to cover the last messages) */
    if (!r.dataset.ro && window.ResizeObserver) { r.dataset.ro = 1; new ResizeObserver(() => { if (root) root.style.setProperty('--rh', Math.max(96, r.offsetHeight) + 'px'); }).observe(r); }
    if (o.radioVoice && o.ui.sfx.voice) [0, 110, 230].forEach(d => setTimeout(() => o.ui.sfx.voice(o.radioVoice, 1), d)); };

  // ---- tutorial spotlight: dim everything except the thing to press and the radio message, with a pulsing ring + arrow ----
  let spotOn = null;
  function spot(targets, arrowAt, onTap, opt = {}) {
    spotOff();
    const ov = document.createElement('div'); ov.className = 'pb-spot';
    const mid = 'pbSpotM' + Date.now();
    ov.innerHTML = `<svg><defs><mask id="${mid}"><rect width="100%" height="100%" fill="#fff"/><g fill="#000"></g></mask></defs><rect class="dim" width="100%" height="100%" mask="url(#${mid})"/></svg><i class="ring"></i><b class="arw">👇</b>`;
    root.appendChild(ov); const holes = ov.querySelector('mask g'), ring = ov.querySelector('.ring'), arw = ov.querySelector('.arw');
    const get = t => typeof t === 'string' ? root.querySelector(t) : t;
    const box = (r, pd = 6) => `<rect x="${r.left - pd}" y="${r.top - pd}" width="${r.width + pd * 2}" height="${r.height + pd * 2}" rx="12"/>`;
    const st = { on: true };
    const tick = () => {
      if (!st.on) return;
      let d = '';
      [...targets, '#pbRadio'].forEach(t => { const e = get(t); if (e && e.isConnected) { const r = e.getBoundingClientRect(); if (r.width) d += box(r); } });
      if (holes.innerHTML !== d) holes.innerHTML = d;
      const a = get(arrowAt);
      if (a && a.isConnected) { const r = a.getBoundingClientRect(); ring.style.cssText = `left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px`;
        const up = r.top < 70; arw.textContent = up ? '👆' : '👇'; arw.style.cssText = `left:${r.left + r.width / 2}px;top:${up ? r.bottom + 6 : r.top - 40}px`; ring.hidden = false; arw.hidden = !!opt.noArrow; }
      else ring.hidden = arw.hidden = true;
      requestAnimationFrame(tick);
    };
    tick(); spotOn = { ov, st };
    if (onTap) {   // pause: nothing moves on until the player taps (like most game tutorials)
      ov.classList.add('tap'); const t0 = Date.now();
      const rt = root.querySelector('#pbRadio .rt'); if (rt) { const c = document.createElement('i'); c.className = 'tapc'; c.textContent = 'แตะเพื่อไปต่อ ▶'; rt.appendChild(c); }
      ov.onclick = () => { if (Date.now() - t0 < 400) return; o.ui.sfx.click(); spotOff(); onTap(); };
    }
  }
  const spotTap = (targets, arrowAt) => new Promise(res => spot(targets, arrowAt, res));
  function spotOff() { root && root.querySelectorAll('#pbRadio .tapc').forEach(c => c.remove()); if (spotOn) { spotOn.st.on = false; spotOn.ov.remove(); spotOn = null; } }
  const q = t => { $('#pbQ').innerHTML = t ? `<span>${stepN ? `<em class="stepb">ขั้น ${stepN + 1}/3</em>` : ''}${t}</span>` : ''; };
  const bars = (vhp, trust) => {
    if (vhp !== undefined) $('#pbVhp').style.width = Math.max(0, vhp) + '%';
    $('#pbHp').style.width = Math.max(0, S.hp) + '%'; $('#pbHpN').textContent = `${Math.max(0, S.hp)}/100`;
    if (vhp !== undefined) $('#pbVhpN').textContent = `${Math.max(0, Math.round(vhp))}/100`;
    $('#pbFo').innerHTML = [0, 1, 2].map(i => `<i class="${i < S.focus ? 'on' : ''}"></i>`).join('') + '<u>FOCUS</u>';
  };
  async function banner(kind, big, small = '') {
    try { const S = o.ui.sfx; if (kind === 'miss') S.bad(); else if (kind === 'weak') S.hit(); else if (kind === 'cut') { S.hit(); setTimeout(() => S.good(), 180); } } catch (e) { }   /* 28 Nov: RESIST / HIT / WEAK sounds */
    const c = document.createElement('div');
    if (kind === 'cut') { c.className = 'pb-cut'; c.innerHTML = `<div class="sl"></div><img src="${o.me('happy')}" alt=""><b>${big}</b>${small ? `<i>${esc(small)}</i>` : ''}`; }
    else { c.className = 'pb-pow ' + kind; c.innerHTML = `<b>${big}</b>${small ? `<i>${esc(small)}</i>` : ''}`; }
    root.appendChild(c); await wait(kind === 'cut' ? 1200 : 900); c.remove();
  }

  // which weapon beats which virus move (shown in the villain intro and in the manual)
  const pairRow = (t, seen = true) => `<div class="mrow ${seen ? '' : 'dim'}"><div class="atk"><i>${icon(ACT[t].icon)}</i><b>${esc(ACT[t].name)}</b><span>${esc(ACT[t].sub)}</span></div><em>➜</em><div class="wpn"><i>${icon(SKILLS[t].icon)}</i><b>${esc(SKILLS[t].name)}</b><span>${esc(SKILLS[t].sub.split(': ').pop())}</span></div></div>`;
  // the manual used class "card", which also matched the skewed attack-card style (#pb .card) and squashed it.
  // It now has its own class; its style lives here so Game 2 doesn't need a change in the shared style.css.
  // monster-battle layout (user request 26 Nov): virus panel top-left, Kapi panel bottom-right above a command box
  // with the question on top, a 2x2 grid of choices and a small info panel. Our own colours, not a copy of any game.
  if (!document.getElementById('pbMbCss')) { const css = document.createElement('style'); css.id = 'pbMbCss'; css.textContent = `
#pb.mb{--bx:clamp(132px,36vh,190px)}
#pb.mb .pb-side{display:block}
#pb.mb .pb-ebar{position:absolute;left:0;top:0;width:min(54%,330px);min-width:0;display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;column-gap:8px;row-gap:2px;align-items:center;background:#0E1433;border:3px solid #8B5CF6;border-radius:12px 12px 12px 2px;padding:5px 10px 6px;box-shadow:4px 4px 0 rgba(0,0,0,.4);color:#FFF9EE;transform:none}
#pb.mb .pb-ebar>*{transform:none}
#pb.mb .pb-ebar .nm{grid-column:1/3;display:flex;align-items:center;gap:6px;min-width:0}
#pb.mb .pb-ebar .nm b{font:800 calc(15px*var(--fs,1)) 'Mali';color:#FFF9EE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0}
#pb.mb .pb-ebar .fl{font:800 10px 'Mali';color:#2CE6D2;white-space:nowrap}
#pb.mb .pb-ebar .pb-man{margin-left:auto}
#pb.mb .hpr{display:flex;align-items:center;gap:5px;min-width:0}
#pb.mb .hpr u{text-decoration:none;font:900 10px 'Mali';color:#FFE08A;background:#2A1030;border-radius:4px;padding:0 4px}
#pb.mb .pb-ebar .pb-ehp{position:static;flex:1;height:9px;border:2px solid #05060F;border-radius:6px;background:#3A2A55;overflow:hidden}
#pb.mb .pb-ebar .pb-ehp s{background:linear-gradient(90deg,#FF3D9A,#B48CFF)}
#pb.mb .num,#pb.mb .pc em.num{position:static!important;font:800 11px 'Mali'!important;font-style:normal;color:#FFF9EE!important;-webkit-text-stroke:0!important;text-shadow:none!important;transform:none!important;animation:none!important;text-align:right;white-space:nowrap}
#pb.mb .pb-turn{position:absolute;right:0;top:0;max-width:44%;margin:0}
#pb.mb .pb-steps{display:none}
#pb.mb .pb-foot{position:absolute;left:0;right:0;bottom:calc(var(--bx) + 6px);display:flex;align-items:flex-end;justify-content:space-between;gap:8px}
#pb.mb .pb-foot .pc{order:2;margin-left:auto;width:min(46%,290px);min-width:0;display:grid;grid-template-columns:auto 1fr auto;column-gap:8px;row-gap:2px;align-items:center;background:#0E1433;border:3px solid #2CE6D2;border-radius:12px 12px 2px 12px;padding:4px 10px 5px 6px;box-shadow:4px 4px 0 rgba(0,0,0,.4)}
#pb.mb .pb-foot .pc img{grid-row:1/4;width:34px;height:34px}
#pb.mb .pb-foot .pc b{grid-column:2/4;font:800 calc(13px*var(--fs,1)) 'Mali';color:#FFF9EE}
#pb.mb .pb-foot .pc .hpr{grid-column:2}
#pb.mb .pb-foot .pc .hp{flex:1;height:9px;border:2px solid #05060F;border-radius:6px;background:#1E2A4A}
#pb.mb .pb-foot .pc .hp s{background:linear-gradient(90deg,#2CE6D2,#6BAF5B)}
#pb.mb .pb-foot .pc .num{grid-column:3;grid-row:2}
#pb.mb .pb-foot .pc .fo{grid-column:2/4}
#pb.mb .pb-radio2{position:fixed;left:10px;bottom:8px;width:min(34vw,320px);max-width:none;min-width:0;z-index:6}
#pb.mb{--rh:96px}
#pb.mb .pb-chat{bottom:calc(var(--rh) + 16px)}
#pb.mb .pb-radio2{align-items:flex-start;border-color:#0E1433;box-shadow:3px 3px 0 #2CE6D2}
#pb.mb .pb-radio2 img{width:46px!important;height:46px!important;background:#BFE6E0}
#pb.mb .pb-radio2 .rt{min-width:0}
#pb.mb .pb-radio2 .who{display:block;font:800 13px 'Mali';color:#2F6F8F}
#pb.mb .pb-radio2 p{max-height:none;font:600 calc(17px*var(--fs,1))/1.32 'Sarabun'!important}
#pb .pb-spot{position:fixed;inset:0;z-index:40;pointer-events:none}
#pb .pb-spot svg{position:absolute;inset:0;width:100%;height:100%}
#pb .pb-spot .dim{fill:rgba(5,6,15,.72)}
#pb .pb-vtalk{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;gap:18px;padding:12px;background:rgba(5,6,15,.8);cursor:pointer;animation:pwIn .25s}
#pb .pb-vtalk.out{animation:cutOut .28s forwards}
#pb .vt-bug{position:relative;flex:none;width:150px;height:150px;animation:vtBob 1.6s ease-in-out infinite}
#pb .vt-bug .vt-sp{position:absolute;inset:0;background:var(--c);clip-path:polygon(50% 0,58% 20%,75% 7%,73% 27%,93% 25%,83% 42%,100% 50%,83% 58%,93% 75%,73% 73%,75% 93%,58% 80%,50% 100%,42% 80%,25% 93%,27% 73%,7% 75%,17% 58%,0 50%,17% 42%,7% 25%,27% 27%,25% 7%,42% 20%);filter:drop-shadow(0 0 18px var(--c));animation:vtSpin 6s linear infinite}
#pb .vt-bug .vt-core{position:absolute;inset:22%;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.75),var(--c) 55%,#0E1433 130%);box-shadow:0 0 0 4px #0E1433}
#pb .vt-k1 .vt-sp{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);animation:vtBob 1.2s ease-in-out infinite}
#pb .vt-k1 .vt-core{border-radius:28%;inset:25%}
#pb .vt-k2 .vt-sp{clip-path:none;border-radius:50%;background:transparent;border:6px double var(--c);animation:vtPulse 1s ease-out infinite}
#pb .vt-k2 .vt-core{inset:16%;border-radius:22%}
#pb .vt-crown{position:absolute;left:50%;top:-14px;transform:translateX(-50%) rotate(-8deg);font-size:40px;font-style:normal;z-index:2}
@keyframes vtPulse{0%{transform:scale(.8);opacity:1}100%{transform:scale(1.15);opacity:.3}}
#pb .vt-bug .vt-core b{position:absolute;top:34%;width:22%;height:24%;border-radius:50%;background:#FFF9EE;box-shadow:inset 4px 2px 0 3px #2A1E16}
#pb .vt-bug .vt-core b:first-child{left:20%}#pb .vt-bug .vt-core b:nth-child(2){right:20%}
#pb .vt-bug .vt-core b::before{content:'';position:absolute;top:-30%;left:-10%;width:120%;height:22%;background:#2A1E16;border-radius:3px;transform:rotate(22deg)}
#pb .vt-bug .vt-core b:nth-child(2)::before{transform:rotate(-22deg)}
#pb .vt-bug .vt-core u{position:absolute;left:30%;right:30%;bottom:20%;height:14%;background:#2A1E16;border-radius:0 0 40px 40px}
#pb .vt-bug em{position:absolute;right:-4px;bottom:-4px;width:44px;height:44px;border-radius:50%;background:#0E1433;border:3px solid #F4A72C;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:22px}
#pb .pb-vtalk.say .vt-bug{animation:vtShout .35s ease-out,vtBob 1.6s ease-in-out .35s infinite}
#pb .vt-bub{position:relative;max-width:min(430px,56vw);background:#FFF9EE;color:#0E1433;border:4px solid #0E1433;border-radius:18px;padding:10px 16px 8px;box-shadow:0 0 0 3px #8B5CF6,6px 6px 0 rgba(0,0,0,.45)}
#pb .vt-bub::before{content:'';position:absolute;left:-18px;top:40%;border:10px solid transparent;border-right:14px solid #0E1433}
#pb .vt-bub small{display:block;font:900 13px 'Mali';color:#8B5CF6;letter-spacing:.5px}
#pb .vt-bub p{margin:2px 0 0;font:800 calc(20px*var(--fs,1))/1.35 'Mali'}
#pb .pb-vtalk.say .vt-bub p{animation:actPop .35s cubic-bezier(.2,1.6,.4,1)}
#pb .vt-bub .tapc{display:block;text-align:right;font:800 12px 'Mali';font-style:normal;color:#E0567A;margin-top:4px;animation:pbTapc 1s ease-in-out infinite}
@keyframes vtBob{50%{transform:translateY(-8px)}}
@keyframes vtSpin{to{transform:rotate(360deg)}}
@keyframes vtShout{30%{transform:scale(1.15) rotate(-4deg)}60%{transform:scale(.97) rotate(3deg)}}
@media (max-height:420px){#pb .vt-bug{width:120px;height:120px}}
#pb .pb-spot.tap{pointer-events:auto;cursor:pointer}
#pb .pb-radio2 .tapc{display:block;text-align:right;font:800 12px 'Mali';font-style:normal;color:#E0567A;margin-top:2px;animation:pbTapc 1s ease-in-out infinite}
@keyframes pbTapc{50%{opacity:.35}}
#pb .pb-spot .ring{position:fixed;border:4px solid #FFE08A;border-radius:14px;box-shadow:0 0 0 4px rgba(255,224,138,.35);animation:pbRing 1s ease-in-out infinite}
#pb .pb-spot .arw{position:fixed;transform:translateX(-50%);font-size:30px;filter:drop-shadow(0 2px 0 #05060F);animation:pbArw .8s ease-in-out infinite}
@keyframes pbRing{50%{transform:scale(1.04);box-shadow:0 0 0 10px rgba(255,224,138,0)}}
@keyframes pbArw{50%{margin-top:-8px}}
#pb.mb .pb-box{position:absolute;left:0;right:0;bottom:0;height:var(--bx);display:grid;grid-template-columns:minmax(0,1fr) clamp(92px,22%,170px);grid-template-rows:auto minmax(0,1fr);gap:5px 6px;background:#FFF9EE;border:4px solid #0E1433;border-radius:14px;padding:5px 6px 6px;box-shadow:0 0 0 3px #2CE6D2,5px 6px 0 rgba(0,0,0,.4);color:#0E1433}
#pb.mb .pb-q{grid-column:1/3;margin:0;min-height:0}
#pb.mb .pb-q span{display:block;background:#0E1433;color:#FFF9EE;border-radius:8px;padding:3px 10px;font:700 calc(12.5px*var(--fs,1))/1.35 'Mali';box-shadow:none;transform:none}
#pb.mb .pb-q:empty{display:none}
#pb.mb .pb-cmds{grid-column:1;min-height:0;overflow-y:auto;display:block;position:static;width:auto;height:auto}
#pb.mb .pb-q:empty~.pb-cmds,#pb.mb .pb-q:empty~.pb-info{grid-row:1/3}
#pb.mb .pb-cmds:has(.mvs) .used{display:none}
#pb.mb .sks,#pb.mb .mvs{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:5px;height:100%}
#pb.mb .sk,#pb.mb .mv{min-height:0;margin:0;border-width:2px;border-radius:10px;box-shadow:0 3px 0 #0E1433;border-color:#0E1433;overflow:hidden}
#pb.mb .mv{align-items:center;padding:3px 8px 3px 5px}
#pb.mb .mv span{font:600 calc(12.5px*var(--fs,1))/1.3 'Sarabun';overflow-wrap:anywhere}
#pb.mb .mv u{width:22px;height:22px;font-size:12px;background:#FF3D9A}
#pb.mb .mv.ok{background:#2CE6D2!important}
#pb.mb .mv::before,#pb.mb .mv::after{display:none!important}
#pb.mb .sk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pb.mb .sk .vs{top:2px;right:4px}
#pb.mb .used{display:inline-block;margin:2px 0}
#pb.mb .pb-info{grid-column:2;min-height:0;overflow:hidden;background:#0E1433;color:#FFF9EE;border-radius:10px;padding:4px 8px;display:flex;flex-direction:column;justify-content:center;gap:2px}
#pb.mb .pb-info small{font:800 10px 'Mali';color:#2CE6D2}
#pb.mb .pb-info b{font:800 calc(12px*var(--fs,1))/1.25 'Mali'}
#pb.mb .pb-info span{font:700 11px/1.25 'Mali';color:#FFE08A}
#pb.mb .pb-info:empty{visibility:hidden}
@media (min-height:560px){#pb.mb .mv span{font-size:calc(14px*var(--fs,1))}#pb.mb .pb-q span{font-size:calc(14px*var(--fs,1))}}`; document.head.appendChild(css); }
  if (!document.getElementById('pbManCss')) { const css = document.createElement('style'); css.id = 'pbManCss'; css.textContent = `
#pb .pb-manual .mcard{width:min(640px,94vw);max-height:92vh;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;background:#2A1E16;border:3px solid #F4A72C;border-radius:16px;padding:10px 14px;color:#FFF9EE;text-align:center}
#pb .pb-manual .mcard .mrow{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);margin:6px 0}
#pb .pb-manual .mcard .mrow .atk,#pb .pb-manual .mcard .mrow .wpn{min-width:0;height:100%;box-sizing:border-box}
#pb .pb-manual .mcard .mrow span{grid-column:2;overflow-wrap:anywhere}
#pb .pb-manual .mcard #pbManX{margin-top:6px}`; document.head.appendChild(css); }
  function manual() {
    const m = document.createElement('div'); m.className = 'pb-manual';
    m.innerHTML = `<div class="mcard"><h3>📖 คู่มือนักสู้ไวรัส</h3><p class="sub">ไวรัสใช้ท่าไหน ให้ใช้อาวุธคู่กันทางขวา</p>${['twist', 'shield', 'fog'].map(t => pairRow(t, S.skills.includes(t))).join('')}<button class="green" id="pbManX">กลับไปสู้ต่อ</button></div>`;
    root.appendChild(m); m.querySelector('#pbManX').onclick = () => { o.ui.sfx.click(); m.remove(); };
  }
  // before each fight: meet the villain, see its moves and the weapon that beats each one
  // the virus shows up in front of a dimmed screen and taunts the player, one tap per line
  const VTALK = [
    ['มุฮะฮ่าฮ่า! มีคนกล้าบุกเข้ามาในมือถือของ{owner}ด้วยเหรอ?', 'ข้าคือ {virus}! ข้าชอบเอารูปเก่ามาบอกว่าเป็นของวันนี้', 'คนในกลุ่มแชทเชื่อข้าหมดแล้ว เธอจะหยุดข้าได้เหรอ? ฮิฮิ!'],
    ['ฮึ! ผ่านชั้นแรกมาได้ ก็เก่งอยู่หรอกนะ', 'แต่ข้าคือ {virus}! ลิงก์ของข้ามีคำว่า gov ใคร ๆ ก็กดทั้งนั้น', 'กดเลย กดเลย! เงินจะเข้า... กระเป๋าข้าเอง มุฮะฮ่าฮ่า!'],
    ['หยุดอยู่ตรงนั้นแหละ นักอ่านตัวน้อย!', 'ข้าคือ {virus} ราชาแห่งข่าวปลอมในมือถือเครื่องนี้!', 'เสียงข้าเหมือนรัฐมนตรีเป๊ะ ไม่มีใครจับได้หรอก! มุฮะฮ่าฮ่า!'],
  ];
  function villainTalk(F, k) {
    return new Promise(res => {
      const lines = (F.talk || VTALK[k] || [F.taunt]).map(t => t.replace('{virus}', F.virus).replace('{owner}', F.owner));
      const v = document.createElement('div'); v.className = 'pb-vtalk';
      v.innerHTML = `<div class="vt-bug vt-k${k}" style="--c:${F.color}">${F.boss ? '<i class="vt-crown">👑</i>' : ''}<i class="vt-sp"></i><i class="vt-core"><b></b><b></b><u></u></i><em>${icon(F.icon)}</em></div>
        <div class="vt-bub"><small>${esc(F.virus)}</small><p></p><i class="tapc">แตะเพื่อไปต่อ ▶</i></div>`;
      root.appendChild(v); o.ui.sfx.bad(); root.classList.add('shake'); setTimeout(() => root && root.classList.remove('shake'), 400);
      let i = -1, t0 = 0;
      const next = () => {
        if (Date.now() - t0 < 350) return; t0 = Date.now();
        if (++i >= lines.length) { v.classList.add('out'); setTimeout(() => { v.remove(); res(); }, 280); return; }
        const p = v.querySelector('.vt-bub p'); p.textContent = lines[i]; v.classList.remove('say'); void v.offsetWidth; v.classList.add('say');
        if (o.ui.sfx.voice) [0, 120, 240].forEach(d => setTimeout(() => o.ui.sfx.voice('robot', 1), d));
      };
      v.onclick = () => { o.ui.sfx.click(); next(); }; next();
    });
  }
  async function villainIntro(F, k) {
    await villainTalk(F, k);
    return new Promise(res => {
      const types = [...new Set(F.turns.map(T => T.type))];
      const v = document.createElement('div'); v.className = 'pb-villain';
      v.innerHTML = `<div class="vs"><div class="vbadge" style="--c:${F.color}"><i>${icon(F.icon)}</i></div><div><small>ชั้น ${k + 1}/3 · ศัตรูปรากฏตัว!</small><b>${esc(F.virus)}</b><p>“${esc(F.taunt)}”</p></div></div>
        <h4>ท่าของมัน และอาวุธที่ใช้สู้</h4>${types.map(t => pairRow(t)).join('')}
        <p class="sub">ลืมเมื่อไร กด 📖 คู่มือ ได้ตลอด</p><button class="green" id="pbVgo">รู้แล้ว ลุย!</button>`;
      root.appendChild(v); o.ui.sfx.bad(); root.classList.add('shake'); setTimeout(() => root && root.classList.remove('shake'), 400);
      v.querySelector('#pbVgo').onclick = () => { o.ui.sfx.click(); v.classList.add('out'); setTimeout(() => { v.remove(); res(); }, 300); };
    });
  }
  // big, readable hits both ways: hit stop, slashes, damage numbers, flashes, shakes
  async function fxHit(dmg, crit) {
    const f = document.createElement('div'); f.className = 'pb-hitfx'; f.innerHTML = `<i></i><i></i><i></i><b>-${Math.round(dmg)}</b>${crit ? '<em>CRITICAL!</em>' : ''}`;
    root.appendChild(f); root.classList.add('hitstop'); await wait(140); root.classList.remove('hitstop');
    A.hitV(); o.ui.sfx.good(); root.classList.add('shake'); await wait(650); root.classList.remove('shake'); f.remove();
  }
  async function fxHurt(dmg) {
    const f = document.createElement('div'); f.className = 'pb-hurtfx'; f.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 0 L46 22 L55 30 L44 48 L52 60 L40 100"/><path d="M46 22 L30 30 M55 30 L72 26 M44 48 L26 58 M52 60 L70 70"/></svg><b>-${dmg}</b>`;
    A.hurtMe(); root.appendChild(f); o.ui.sfx.bad(); root.classList.add('shake', 'red', 'big'); $('.pb-foot .pc').classList.add('hurt');
    await wait(700); root.classList.remove('shake', 'red', 'big'); $('.pb-foot .pc').classList.remove('hurt'); f.remove();
  }

  // reading first: the chat thread appears line by line, read at your own pace, then pins to the left
  function reading(F) {
    return new Promise(res => {
      const ch = $('#pbChat'); ch.classList.add('reading');
      say(`ยินดีต้อนรับสู่มือถือของ${esc(F.owner)}... อ่านแชทให้ดีล่ะ ฮิฮิ`);
      radio('อ่านแชทนี้ให้ครบก่อนนะ ข้อความนี้จะอยู่ทางซ้ายตลอดการต่อสู้');
      if (o.demo && F === FLOORS[0]) spot(['#pbChat'], '#pbRead');
      $('#pbRead').onclick = () => { o.ui.sfx.click(); spotOff(); ch.classList.remove('reading'); $('#pbRead').remove(); setTimeout(res, 450); };
    });
  }

  // one turn: intent → skill → use it. Resolves { first_try, wrong } or 'lost'
  function turn(F, T, k, st) {
    return new Promise(res => {
      /* 29 Nov: the spotlight stays on for the whole first floor (not only Kapi's worked example): it dims the rest and rings what to press next. It never blocks a tap. */
      const guide = () => o.demo && F === FLOORS[0] && !r.demo;
      const told = {};
      const guideStep = (key, targets, arrowAt, line) => { if (!guide()) return; spot(targets, arrowAt, null, { noArrow: true }); if (!told[key]) { told[key] = 1; radio(line); } };
      window.__T = T; const r = { q: `${F.hid}-T${k + 1}`, hero: F.hid, type: T.type, first_try: 1, wrong: 0, wrong_skill: 0 };
      const lines = [...root.querySelectorAll('.pb-chat .ln')];
      /* 28 Nov, for the report book: the task, the right answer and Mr. Monkey's line */
      const lineTxt = i => { const b = lines[i] && (lines[i].querySelector('.bb') || lines[i]); return b ? b.innerText.replace(/\s+/g, ' ').trim().slice(0, 90) : ''; };
      r.qt = T.q || ''; r.tip = T.learn || T.hint || '';
      r.right = T.opts ? (T.opts.find(x => x[1] === 1) || [''])[0] : T.pairs ? T.pairs[0].map(lineTxt).filter(Boolean).join(' + ') : '';
      act(T.type, T.claim); stepOn(0); o.ui.sfx.whoosh();
      const clearLines = () => lines.forEach(l => { l.classList.remove('tap', 'sel', 'hint'); l.dataset.n = ''; l.onclick = null; });
      const hurt = async (why) => {
        r.first_try = 0; r.wrong++; if (!r.demo) perfect = false; S.hp -= LV.dmg; bars();
        try { o.ui.sfx.hit(); } catch (e) { }   /* 28 Nov: the virus hits Kapi */
        await fxHurt(LV.dmg);
        radio('💡 ' + why); o.log('g2_wrong', { hero: F.hid, turn: k });
        if (S.hp <= 0) { res('lost'); return true; } return false;
      };
      const win = async () => {
        spotOff(); clearLines(); $('#pbCmds').innerHTML = ''; q('');
        clearFx(); S.focus = Math.min(3, S.focus + (T.type === 'fog' ? 0 : 1)); st.vhp -= 100 / F.turns.length;
        await fxHit(100 / F.turns.length, !!r.first_try);
        if (F.boss && T === F.turns[F.turns.length - 1]) { o.ui.sfx.sting && o.ui.sfx.sting('critical_attack'); } if (F.boss && T === F.turns[F.turns.length - 1]) await banner('cut', 'ALL-OUT ATTACK!', 'จับเสียงปลอมได้แล้ว!');
        else if (T.type === 'shield') { await banner('weak', 'WEAK!', 'โล่แตก! 1 MORE'); }
        else await banner('cut', r.first_try ? 'ALL CLEAR!' : 'HIT!', r.first_try ? 'อ่านเข้าใจตั้งแต่ครั้งแรก!' : 'เข้าใจแล้ว!');
        bars(st.vhp);
        radio('💡 ' + T.learn); await wait(400);
        res(r);
      };
      // ---- choosing a skill (the command wheel) ----
      const wheel = async () => {
        clearLines(); if (!r.demo) await wait(r.wrong_skill ? 0 : 900); stepOn(1); q(`${icon(ACT[T.type].icon)} ` + esc(ACT[T.type].name) + ' เลือกอาวุธที่แก้ท่านี้');
        guideStep('wheel', ['#pbTurn', '.pb-box'], '#pbCmds', 'ขั้น 2: เลือกอาวุธที่แก้ท่านี้ ดูป้ายรูปที่ตรงกับท่าของไวรัส');
        const list = S.skills, show = r.demo || (LV.weak === 'always' && r.wrong_skill >= 1) || r.wrong_skill >= 2;   // the answer is only revealed after real effort
        $('#pbCmds').innerHTML = `<div class="sks">` + list.map((t, i) => { const K = SKILLS[t], noF = t === 'fog' && S.focus < 1, tip = show && t === T.type;
          return `<button class="sk ${tip ? 'weak' : ''}" data-t="${t}" ${noF ? 'disabled' : ''} style="--d:${i * 60}ms"><u>${icon(K.icon)}</u><strong>${esc(K.name)}</strong><span>${esc(K.sub.split(': ').pop())}${t === 'fog' ? ' · ใช้ FOCUS 1' : ''}</span><em class="vs">แก้ ${icon(ACT[t].icon)}</em></button>`; }).join('') + `</div>`;
        $('#pbCmds').querySelectorAll('.sk').forEach(b => b.onclick = async () => {
          o.ui.sfx.click(); const t = b.dataset.t;
          if (t !== T.type) {
            r.wrong_skill++; perfect = false; $('#pbCmds').querySelectorAll('.sk').forEach(x => x.disabled = true);
            await banner('miss', 'RESIST!', 'ท่านี้ไม่ได้ผล');
            radio(`มองหาอาวุธที่มีป้ายรูปเดียวกับท่าของไวรัส หรือกดปุ่มคู่มือ`);
            return wheel();
          }
          if (t === 'fog') { S.focus--; bars(); }
          $('#pbCmds').innerHTML = `<div class="used">${icon(SKILLS[t].icon)} ${esc(SKILLS[t].name)}!</div>`; root.dataset.skill = `${icon(SKILLS[t].icon)} ${esc(SKILLS[t].name)}`;
          if (T.opts) choose(); else connect();
        });
      };
      // ---- choose the meaning (paraphrase / inference / sum up) ----
      const order = T.opts ? shuffle(T.opts.map((_, i) => i)) : [];
      const tried = new Set();
      const choose = () => {
        stepOn(2); q(esc(T.q));
        guideStep('choose', ['#pbChat', '.pb-box'], '#pbQ', 'ขั้น 3: อ่านแชททางซ้าย แล้วเลือกข้อที่ความหมายตรงกับแชท');
        $('#pbCmds').innerHTML = `<div class="used">${icon(SKILLS[T.type].icon)} ${esc(SKILLS[T.type].name)}</div><div class="mvs">` + order.map((m, i) => `<button class="mv" data-m="${m}" ${tried.has(m) ? 'disabled' : ''} style="--d:${i * 70}ms"><u>${ABC[i]}</u><span>${esc(T.opts[m][0])}</span></button>`).join('') + '</div>';
        $('#pbCmds').querySelectorAll('.mv').forEach(b => b.onclick = async () => {
          o.ui.sfx.click(); const m = +b.dataset.m; $('#pbCmds').querySelectorAll('.mv').forEach(x => x.disabled = true);
          if (T.opts[m][1] === 1) { b.classList.add('ok'); await wait(260); return T.pairs ? connect(true) : win(); }
          r.pick = r.pick || T.opts[m][0]; tried.add(m); b.classList.add('no'); if (await hurt(T.opts[m][1] + ' · ' + (T.hint || 'ลองอ่านแชทอีกที'))) return; choose();
        });
      };
      // ---- tap the two lines that only make sense together ----
      const connect = (proof = false) => {
        stepOn(2); q('👆 ' + esc(proof ? T.proofQ : T.q) + ' <b class="cnt">0/2</b>');
        guideStep('connect' + (proof ? 'p' : ''), ['#pbChat', '#pbQ'], '#pbChat', 'ขั้น 3: แตะ 2 บรรทัดในแชททางซ้ายที่ช่วยกันตอบโจทย์');
        if (proof) $('#pbCmds').innerHTML = `<div class="used">✔ ${esc(T.opts.find(x => x[1] === 1)[0])}</div>`;
        root.classList.add('aiming'); const sel = [];
        if (!$('#pbCmds .aimhint')) $('#pbCmds').insertAdjacentHTML('beforeend', '<p class="aimhint">👈 แตะ 2 บรรทัดในแชทให้ตรงกับโจทย์</p>');
        lines.forEach((l, i) => { if (l.classList.contains('erased')) return; l.classList.add('tap'); l.onclick = async () => {
          o.ui.sfx.pop(); const at = sel.indexOf(i); if (at >= 0) { sel.splice(at, 1); l.classList.remove('sel'); } else if (sel.length < 2) { sel.push(i); l.classList.add('sel'); }
          lines.forEach(x => x.dataset.n = ''); sel.forEach((j, n) => lines[j].dataset.n = n + 1);
          $('#pbQ .cnt').textContent = `${sel.length}/2`;
          if (sel.length < 2) return;
          lines.forEach(x => x.onclick = null); await wait(350);
          const ok = T.pairs.some(p => p.includes(sel[0]) && p.includes(sel[1]));
          if (ok) { root.classList.remove('aiming'); sel.forEach(i => lines[i].classList.add('hit')); await wait(300); return win(); }
          sel.forEach(i => lines[i].classList.remove('sel')); root.classList.remove('aiming');
          r.cmiss = (r.cmiss || 0) + 1;
          if (await hurt('สองบรรทัดนี้ยังไม่ได้ช่วยกันตอบ · ' + T.hint)) return;
          if (r.cmiss >= 2) { const l = lines[T.pairs[0][0]]; if (!l.querySelector('.ctag')) l.insertAdjacentHTML('afterbegin', '<em class="ctag">เริ่มจากบรรทัดนี้</em>'); }
          connect(proof);
        }; });
      };
      wheel();
      if (o.demo && k === 0 && F === FLOORS[0]) {   // worked example: Kapi plays the first turn, thinking aloud, then hands over
        r.demo = 1; root.classList.add('demo');
        (async () => {
          q('👀 ดูคาปี้ทำก่อน 1 ตา แล้วตาเธอ');
          radio('ดูก่อนนะ! ไวรัสบิดคำว่า “ไปช้าอด” คาปี้ต้องแปลเป็นคำง่าย ๆ'); await spotTap(['#pbTurn'], '#pbTurn');
          let b; while (!(b = $(`#pbCmds .sk[data-t="${T.type}"]`))) await wait(100);   // a fast tap can arrive before the skill buttons
          radio('ท่าบิดคำ แก้ด้วยท่า “ถอดความ” ดูป้ายรูปที่ตรงกันสิ'); b.classList.add('weak'); await spotTap([b], b); b.click(); await wait(900);
          radio('แล้วกลับไปอ่านบรรทัดในแชท เลือกข้อที่ความหมายเหมือน ไม่ใช่ข้อที่แค่มีคำเหมือน'); await spotTap(['#pbChat', '.pb-box'], '#pbQ');
          const m = [...root.querySelectorAll('#pbCmds .mv')].find(x => T.opts[+x.dataset.m][1] === 1); radio('ข้อนี้แหละ! ความหมายตรงกับที่แชทบอก คาปี้เลือกข้อนี้'); m.classList.add('pick'); await spotTap([m], m);
          root.classList.remove('demo'); m.click();
        })();
      }
    });
  }

  async function floor(F, k) {
    build(F, k); A.setFloor(F, k);
    const st = { vhp: 100 }; bars(100);
    F.unlock.forEach(u => { if (!S.skills.includes(u)) S.skills.push(u); });
    await villainIntro(F, k);
    await reading(F);
    const out = [];
    for (let i = 0; i < F.turns.length; i++) {
      const T = F.turns[i];
      if (T.phase2 && (o.level !== 1 || perfect)) {   // boss phase 2: the virus deletes the doubters' messages (L1 skips it unless the player has been perfect)
        say('“ฮึ่ม! งั้นข้าจะลบคำเตือนทิ้งซะเลย!”', '⚠️ PHASE 2'); root.classList.add('shake'); o.ui.sfx.bad(); await wait(500); root.classList.remove('shake');
        T.erase.forEach(e => { const l = root.querySelectorAll('.pb-chat .ln')[e]; l.classList.add('erased'); l.querySelector('span').textContent = '🗑️ ข้อความนี้ถูกไวรัสลบ'; });
        await wait(1200);
      }
      const t0 = performance.now(); const r = await turn(F, T, i, st);
      if (r === 'lost') return 'lost';
      if (r.demo) { radio('ตาเธอแล้ว! ใช้วิธีเดียวกันนะ: ดูท่าไวรัส เลือกท่าที่แก้ได้ แล้วอ่านแชทตอบ'); await spotTap([], null); continue; }
      out.push({ ...r, floor: k + 1, time_s: Math.round((performance.now() - t0) / 100) / 10 });
    }
    A.die(); $('#pbCmds').innerHTML = ''; q(''); say(`“บี๊บ... ไม่น้า... ${esc(F.virus)}ถูกลบ!”`); o.ui.sfx.good(); await wait(1300);
    return out;
  }

  async function bridge(F, nextF) {
    const b = document.createElement('div'); b.className = 'pb-bridge';
    b.innerHTML = `<div class="path">${[0, 1, 2, 3, 4].map(i => `<i style="--d:${i * 120}ms">💬</i>`).join('')}</div><img src="${o.me('happy')}" alt=""><b>${esc(F.next)}</b><span>วิ่งตามข้อความไปที่มือถือของ${esc(nextF.owner)}...</span>`;
    root.appendChild(b); o.ui.sfx.whoosh(); await wait(2200);
  }
  async function levelUp(nextF) {
    const nw = nextF.unlock.filter(u => !S.skills.includes(u));
    const lv = document.createElement('div'); lv.className = 'pb-lvup';
    lv.innerHTML = `<b>LEVEL UP!</b>${nw.map(u => `<i>ท่าใหม่: ${icon(SKILLS[u].icon)} ${esc(SKILLS[u].name)}</i><small>${esc(SKILLS[u].sub)}</small>`).join('')}`;
    root.appendChild(lv); o.ui.sfx.good(); S.hp = Math.min(100, S.hp + 40); S.focus = Math.max(S.focus, LV.focus); await wait(2200); lv.remove();
  }

  // the whole dive: floors 1 to 3, then the firewall kicks Kapi out
  async function run({ onLose } = {}) {
    const results = [];
    S.hp = 100; S.focus = LV.focus; S.skills = []; perfect = true;
    for (let k = 0; k < FLOORS.length; k++) {
      const F = FLOORS[k];
      const out = await floor(F, k);
      if (out === 'lost') { spotOff(); root.remove(); root = null; if (onLose) await onLose(F); S.hp = 100; k--; continue; }
      results.push(...out); o.log('floor_done', { floor: k + 1, first_try: out.filter(x => x.first_try).length });
      if (k < FLOORS.length - 1) { await levelUp(FLOORS[k + 1]); await bridge(F, FLOORS[k + 1]); }
      root.classList.add('out'); await wait(380); root.remove(); root = null;
    }
    // the source: a locked bunny door and a firewall
    const fw = document.createElement('div'); fw.id = 'pbFire';
    fw.innerHTML = `<div class="door">🔒<b>🐰</b></div><p>ACCESS DENIED · ต้นทางถูกล็อกไว้ด้วยไฟร์วอลล์</p>`;
    document.body.appendChild(fw); A.firewall(); o.ui.sfx.bad(); await wait(2400);
    fw.classList.add('blast'); o.ui.sfx.lose(); await wait(700); fw.remove();
    return results;
  }
  return { run };
}
