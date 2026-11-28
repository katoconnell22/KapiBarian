/* The report book (สมุดรายงาน): one book for the whole adventure, replacing the end-of-game reports.
   A new numbered tab opens each time a game is finished; tab 5 (overall) opens after Game 4.
   Left page: Kapi's face for that game, the game name in Thai and English, stars, and a grid of small cards (one per task).
   Right page: the tapped card big (the task, how it went, the right answer, one tip from Mr. Monkey), or the overall results.
   Each game saves its own page with saveReport(); the book reads them from localStorage, so the start screen can open it too.
   No three.js here (the start screen has none): faces are rendered in the games (reportface.js) and saved as small pictures. */
import { esc } from './ui.js';
import { LANG } from './i18n.js';

const KEY = 'kapi_report';
export const GAMES = [
  { id: 'g1', n: 1, th: 'เกม 1 · ใบแจ้งเหตุของยาย', en: "Game 1 · Grandma's Report", skill: 'หาข้อมูล', ic: '🔎', color: '#F4A72C' },
  { id: 'g2', n: 2, th: 'เกม 2 · Phone Dive', en: 'Game 2 · Phone Dive', skill: 'เข้าใจ', ic: '📱', color: '#2CB5A6' },
  { id: 'g3', n: 3, th: 'เกม 3 · ด่านตรวจตัวปลอม', en: 'Game 3 · The Doppelganger Checkpoint', skill: 'ประเมินและสะท้อนคิด', ic: '👥', color: '#8B5CF6' },
  { id: 'g4', n: 4, th: 'เกม 4 · ตามหาบันนีเลียส', en: 'Game 4 · Finding Bunnelius', skill: 'เข้าใจ', ic: '📔', color: '#D9603B' },
];
/* the three PISA reading processes, and which games train each one */
const SKILLS = [
  { k: 'loc', th: 'หาข้อมูล', en: 'Find information', games: ['g1'], best: 'หาข้อมูลที่ถามได้ตรงจุด ไม่หลงไปกับคำที่แค่คล้ายกัน', next: 'หั่นคำถามเป็นคำสำคัญ แล้วหาประโยคที่มีคำนั้นครบทุกคำ' },
  { k: 'und', th: 'เข้าใจ', en: 'Understand', games: ['g2', 'g4'], best: 'บอกความหมายด้วยคำของตัวเองได้ และไม่เชื่อแค่ที่ AI สรุปให้', next: 'อ่านสองบรรทัดคู่กัน แล้วถามตัวเองว่าจริง ๆ แปลว่าอะไร' },
  { k: 'eva', th: 'ประเมินและสะท้อนคิด', en: 'Evaluate and reflect', games: ['g3'], best: 'ดูออกว่าอะไรเชื่อได้ อะไรเป็นของปลอม', next: 'ถามก่อนเชื่อเสมอ: ใครเขียน ตรวจสอบได้ไหม และเขาอยากให้เราทำอะไร' },
];
const MARK = { ok: ['✓', 'ถูกตั้งแต่ครั้งแรก'], retry: ['↺', 'ถูกหลังได้ความช่วยเหลือ'], miss: ['✗', 'ยังพลาดอยู่'] };

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
export function loadReports() { return get(KEY, '{}'); }
/* stars from how many tasks went right first time */
export function starsFor(items) { if (!items || !items.length) return 1; const ok = items.filter(x => x.m === 'ok').length / items.length; return ok >= 0.8 ? 3 : ok >= 0.5 ? 2 : 1; }
/* shrink the face picture so five of them fit easily in localStorage */
function shrink(url, w = 220) {
  return new Promise(res => {
    if (!url || !/^data:/.test(url)) return res(url || '');
    const im = new Image(); im.onload = () => { try { const h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); res(c.toDataURL('image/webp', 0.85)); } catch (e) { res(url); } }; im.onerror = () => res(url); im.src = url;
  });
}
/* entry: { items: [{ ic, t, m: 'ok'|'retry'|'miss', q, how, right, tip }], face, faceAll, time_s } */
export async function saveReport(gid, entry) {
  const all = loadReports();
  const e = { ...entry, stars: entry.stars || starsFor(entry.items), t: Date.now() };
  e.face = await shrink(e.face); if (e.faceAll) e.faceAll = await shrink(e.faceAll);
  all[gid] = e;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (er) { try { all[gid].face = ''; localStorage.setItem(KEY, JSON.stringify(all)); } catch (e2) { } }
  return e;
}
const stars = (n, max = 3) => `<span class="rb-stars">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;
const fmtTime = s => { const m = Math.round((s || 0) / 60); return m < 60 ? `${m} นาที` : `${Math.floor(m / 60)} ชั่วโมง ${m % 60} นาที`; };
const wordsCount = () => { const b = get('kapi_book', '{}'); return Object.keys(b.words || {}).length; };

let cssDone = false;
function css() {
  if (cssDone) return; cssDone = true;
  const s = document.createElement('style'); s.textContent = `
#rbook{position:fixed;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;padding:max(8px,2vh) max(10px,2vw);background:rgba(42,30,22,.55);font-family:'Mali',sans-serif;color:#3B2A20;animation:rbIn .35s ease-out}
@keyframes rbIn{from{opacity:0;transform:scale(.96)}}
#rbook .rb{position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(100%,1040px);height:min(100%,640px);background:#8A5A36;border-radius:22px;padding:10px 46px 10px 10px;box-shadow:0 10px 0 rgba(0,0,0,.25)}
#rbook .pg{position:relative;min-height:0;overflow:auto;background:#FFF9EE repeating-linear-gradient(#FFF9EE 0 29px,#EADFCB 29px 30px);padding:14px 18px;scrollbar-width:thin}
#rbook .pg.l{border-radius:14px 4px 4px 14px;box-shadow:inset -10px 0 14px -10px rgba(0,0,0,.25)}
#rbook .pg.r{border-radius:4px 14px 14px 4px;box-shadow:inset 10px 0 14px -10px rgba(0,0,0,.25);display:flex;flex-direction:column}
#rbook .tabs{position:absolute;right:4px;top:22px;display:flex;flex-direction:column;gap:6px}
#rbook .tabs button{width:40px;height:52px;padding:0;border-radius:0 12px 12px 0;border:0;box-shadow:2px 2px 0 rgba(0,0,0,.2);font:900 20px 'Mali';color:#fff;background:var(--c);display:flex;align-items:center;justify-content:center;position:relative}
#rbook .tabs button.on{width:46px;margin-left:-6px;outline:3px solid #FFF9EE}
#rbook .tabs button.lock{background:#B8AFA4;color:#E9E2D8}
#rbook .tabs button .nw{position:absolute;left:-30px;top:-8px;font:900 11px 'Mali';background:#FF3D9A;color:#fff;border-radius:8px;padding:1px 6px;transform:rotate(-12deg);white-space:nowrap;animation:rbPop .6s cubic-bezier(.2,1.8,.4,1) both .3s}
@keyframes rbPop{from{transform:scale(0) rotate(-12deg)}}
#rbook .x{position:absolute;right:6px;bottom:8px;width:36px;height:36px;padding:0;border-radius:50%;font:900 18px 'Mali'}
#rbook .hd{display:flex;gap:12px;align-items:center}
#rbook .face{position:relative;flex:none;width:clamp(78px,15vh,118px);aspect-ratio:420/520;background:#FFFFFF;border-radius:6px;padding:5px 5px 14px;box-shadow:2px 3px 0 rgba(0,0,0,.15);transform:rotate(-3deg)}
#rbook .face img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:3px;background:#E8F4F1}
#rbook .face .tp{position:absolute;width:44px;height:14px;background:rgba(255,224,138,.8);top:-6px;left:50%;margin-left:-22px;transform:rotate(4deg)}
#rbook .face .em{display:flex;width:100%;height:100%;align-items:center;justify-content:center;font-size:42px;background:#E8F4F1;border-radius:3px}
#rbook h2{margin:0;font:900 clamp(18px,2.6vw,28px)/1.15 'Mali';color:#3B2A20}
#rbook .en{display:block;font:700 clamp(12px,1.4vw,16px) 'Mali';color:#8A6A50;margin-top:2px}
#rbook .skill{display:inline-block;margin-top:5px;font:800 12px 'Mali';color:#fff;background:var(--c);border-radius:9px;padding:1px 9px}
#rbook .rb-stars{display:inline-flex;gap:2px;font-size:clamp(22px,3vw,32px);line-height:1}
#rbook .rb-stars i{font-style:normal;color:#E2D6C2;text-shadow:0 2px 0 rgba(0,0,0,.08)}#rbook .rb-stars i.on{color:#F4B400}
#rbook .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(70px,10vw,96px),1fr));gap:8px;margin-top:10px}
#rbook .cd{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 6px;border-radius:12px;border:3px solid #E8D9BE;background:#FFFDF6;font:700 12px/1.2 'Sarabun';color:#3B2A20;box-shadow:0 3px 0 #E8D9BE;text-align:center}
#rbook .cd .ic{font-size:clamp(22px,3vw,30px);line-height:1.1}
#rbook .cd .mk{position:absolute;top:-8px;right:-6px;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 14px 'Mali';color:#fff;border:2px solid #fff}
#rbook .cd.ok .mk{background:#4FA65B}#rbook .cd.retry .mk{background:#F4A72C}#rbook .cd.miss .mk{background:#D9603B}
#rbook .cd.on{border-color:var(--c);box-shadow:0 3px 0 var(--c);background:#FFF3D6}
#rbook .legend{margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;font:600 12px 'Sarabun';color:#8A6A50}
#rbook .lockpg{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#8A6A50}
#rbook .lockpg .q{width:110px;height:130px;border-radius:12px;background:#E2D6C2;color:#fff;font:900 64px 'Mali';display:flex;align-items:center;justify-content:center}
#rbook .lockpg p{font:700 16px 'Mali';margin:0}
#rbook .dt{flex:1;display:flex;flex-direction:column;gap:9px}
#rbook .dt .big{display:flex;align-items:center;gap:10px}
#rbook .dt .big .ic{font-size:clamp(34px,5vw,52px)}
#rbook .dt .big b{font:900 clamp(16px,2.2vw,22px)/1.2 'Mali'}
#rbook .row{background:#FFFDF6;border:2px dashed #E8D9BE;border-radius:12px;padding:7px 11px}
#rbook .row small{display:block;font:800 12px 'Mali';color:#8A6A50}
#rbook .row p{margin:2px 0 0;font:600 clamp(14px,1.7vw,18px)/1.4 'Sarabun'}
#rbook .row.how.ok{border-color:#9FD3A6}#rbook .row.how.retry{border-color:#F4C778}#rbook .row.how.miss{border-color:#F0A890}
#rbook .tip{display:flex;gap:9px;align-items:flex-start;background:#E8F4F1;border-radius:12px;padding:8px 11px;transform:rotate(-.6deg)}
#rbook .tip .mo{flex:none;font-size:28px}
#rbook .tip p{margin:0;font:600 clamp(14px,1.7vw,18px)/1.4 'Sarabun'}#rbook .tip b{display:block;font:800 12px 'Mali';color:#2F6F8F}
#rbook .btns{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:auto;padding-top:10px}
#rbook .rsk{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 10px;padding:7px 0;border-bottom:2px dashed #E8D9BE}
#rbook .rsk b{font:800 clamp(15px,1.8vw,19px) 'Mali'}#rbook .rsk small{grid-column:1;font:600 12px 'Sarabun';color:#8A6A50}#rbook .rsk .rb-stars{grid-row:1/3;grid-column:2}
#rbook .sum{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
#rbook .sum div{background:#FFFDF6;border-radius:12px;border:2px solid #E8D9BE;padding:6px 10px;text-align:center;font:700 12px 'Mali';color:#8A6A50}#rbook .sum b{display:block;font:900 20px 'Mali';color:#3B2A20}
#rbook .stk{position:absolute;right:14px;top:10px;font:900 13px 'Mali';color:#fff;background:#FF3D9A;border-radius:10px;padding:3px 10px;transform:rotate(8deg);box-shadow:2px 2px 0 rgba(0,0,0,.15);animation:rbPop .6s cubic-bezier(.2,1.8,.4,1) both .5s}
@media (max-height:430px){#rbook .rb{padding-right:40px}#rbook .pg{padding:8px 12px}#rbook .tabs button{width:34px;height:40px;font-size:16px}#rbook .tabs button.on{width:40px}#rbook .grid{gap:6px;margin-top:6px}#rbook .row{padding:4px 9px}#rbook .dt{gap:6px}#rbook .row p,#rbook .tip p{font-size:13.5px}#rbook .sum b{font-size:16px}#rbook .tip .mo{font-size:22px}#rbook .btns{padding-top:6px}#rbook .btns button{padding:5px 12px;font-size:14px}}
@media (max-width:640px) and (orientation:portrait){#rbook .rb{grid-template-columns:1fr;grid-template-rows:auto 1fr}}`;
  document.head.appendChild(s);
}

/* tab: 'g1'..'g4' or 'all'. opts.buttons: [{ t, c }] shown on the right page; resolves with the button index (or -1 when closed).
   opts.fresh: the tab was just unlocked (shows a "new tab!" sticker). */
export function openReportBook(ui, tab = null, { buttons = null, fresh = false } = {}) {
  css();
  const R = loadReports(), done = id => !!R[id], allDone = GAMES.every(g => done(g.id));
  if (!tab) tab = [...GAMES].reverse().find(g => done(g.id))?.id || 'g1';
  if (tab === 'all' && !allDone) tab = 'g4';
  let sel = 0;
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'rbook'; document.body.appendChild(d);
    const btns = buttons || [{ t: 'ปิดสมุด', c: 'green' }];
    const close = v => { try { ui && ui.sfx && ui.sfx.click(); } catch (e) { } d.remove(); res(v); };
    const draw = () => {
      const G = GAMES.find(g => g.id === tab), E = R[tab];
      const tabsHTML = [...GAMES.map(g => ({ k: g.id, n: g.n, c: g.color, on: done(g.id) })), { k: 'all', n: 5, c: '#3B2A20', on: allDone }]
        .map(t => `<button data-t="${t.k}" style="--c:${t.c}" class="${t.k === tab ? 'on' : ''} ${t.on ? '' : 'lock'}" ${t.on ? '' : 'aria-disabled="true"'}>${t.on ? t.n : '?'}${fresh && t.k === tab ? '<span class="nw">แท็บใหม่!</span>' : ''}</button>`).join('');
      let L = '', Rt = '';
      if (tab === 'all') {
        const A = SKILLS.map(S => { const st = S.games.map(g => R[g]?.stars || 1); return { ...S, s: Math.round(st.reduce((a, b) => a + b, 0) / st.length) }; });
        const best = [...A].sort((a, b) => b.s - a.s)[0], low = [...A].sort((a, b) => a.s - b.s)[0];
        const time = GAMES.reduce((a, g) => a + (R[g.id]?.time_s || 0), 0);
        const face = R.g4?.faceAll || R.g4?.face || '';
        L = `<div class="hd" style="--c:#3B2A20"><div class="face"><i class="tp"></i>${face ? `<img src="${face}" alt="">` : '<span class="em">🏅</span>'}</div>
          <div><h2>สรุปทั้ง 4 เกม</h2><span class="en">${LANG === 'en' ? '' : 'All 4 games'}</span><span class="skill" style="--c:#3B2A20">นักอ่านรู้ทัน</span></div></div>
          ${A.map(S => `<div class="rsk"><b>${esc(S.th)}</b><small>${LANG === 'en' ? '' : esc(S.en) + ' · '}${S.games.map(g => 'เกม ' + g.slice(1)).join(' + ')}</small>${stars(S.s)}</div>`).join('')}`;
        Rt = `<div class="dt"><div class="row how ok"><small>เก่งที่สุดเรื่อง</small><p><b>${esc(best.th)}</b>: ${esc(best.best)}</p></div>
          <div class="row how retry"><small>ฝึกต่อเรื่อง</small><p><b>${esc(low.th)}</b>: ${esc(low.next)}</p></div>
          <div class="sum"><div>เวลาที่เล่นทั้งหมด<b>${fmtTime(time)}</b></div><div>คำศัพท์ที่เก็บได้<b>${wordsCount()} คำ</b></div></div>
          <div class="tip"><span class="mo">🐵</span><p><b>Mr. Monkey</b>อ่านให้ครบ ถามก่อนเชื่อ แล้วเราจะไม่โดนหลอกง่าย ๆ</p></div></div>`;
      } else if (!E) {
        L = `<div class="lockpg"><div class="q">?</div><p>${esc(G.th)}</p></div>`;
        Rt = `<div class="lockpg"><p>${tab === 'g1' ? 'เล่นเกม 1 ให้จบเพื่อเปิดหน้าแรก' : `เล่น${esc(G.th.split(' · ')[0])}ให้จบเพื่อเปิดหน้านี้`}</p></div>`;
      } else {
        const it = E.items || [], cur = it[sel];
        L = `<div class="hd" style="--c:${G.color}"><div class="face"><i class="tp"></i>${E.face ? `<img src="${E.face}" alt="">` : `<span class="em">${G.ic}</span>`}</div>
          <div><h2>${esc(G.th)}</h2>${LANG === 'en' ? '' : `<span class="en">${esc(G.en)}</span>`}<span class="skill" style="--c:${G.color}">${esc(G.skill)}</span><div>${stars(E.stars)}</div></div></div>
          <div class="grid" style="--c:${G.color}">${it.map((x, i) => `<button class="cd ${x.m} ${i === sel ? 'on' : ''}" data-i="${i}"><span class="mk">${MARK[x.m][0]}</span><span class="ic">${x.ic || G.ic}</span><span>${esc(x.t)}</span></button>`).join('')}</div>
          <div class="legend"><span>✓ ถูกตั้งแต่ครั้งแรก</span><span>↺ ถูกหลังได้ความช่วยเหลือ</span><span>✗ ยังพลาดอยู่</span></div>`;
        Rt = cur ? `<div class="dt"><div class="big"><span class="ic">${cur.ic || G.ic}</span><b>${esc(cur.q || cur.t)}</b></div>
          <div class="row how ${cur.m}"><small>เราทำได้แบบนี้</small><p>${MARK[cur.m][0]} ${esc(cur.how || MARK[cur.m][1])}</p></div>
          ${cur.right ? `<div class="row"><small>คำตอบที่ถูก</small><p>${esc(cur.right)}</p></div>` : ''}
          ${cur.tip ? `<div class="tip"><span class="mo">🐵</span><p><b>Mr. Monkey</b>${esc(cur.tip)}</p></div>` : ''}</div>` : '<div class="dt"></div>';
      }
      d.innerHTML = `<div class="rb"><div class="pg l">${L}</div><div class="pg r">${fresh && tab !== 'all' && E ? '<span class="stk">แท็บใหม่!</span>' : ''}${Rt}
        <div class="btns">${btns.map((b, i) => `<button class="${b.c || 'ghost'}" data-b="${i}">${b.t}</button>`).join('')}</div></div><div class="tabs">${tabsHTML}</div></div>`;
      d.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { if (b.classList.contains('lock')) { try { ui.sfx.bad(); } catch (e) { } return; } try { ui.sfx.pop(); } catch (e) { } tab = b.dataset.t; sel = 0; fresh = false; draw(); });
      d.querySelectorAll('.cd[data-i]').forEach(b => b.onclick = () => { try { ui.sfx.click(); } catch (e) { } sel = +b.dataset.i; draw(); });
      d.querySelectorAll('[data-b]').forEach(b => b.onclick = () => close(+b.dataset.b));
    };
    draw();
  });
}
