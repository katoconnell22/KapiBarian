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
/* 28 Nov redesign: a scrapbook like a cookbook or sticker album. Squared paper, a polaroid of Kapi, a result sticker,
   a strip of counts, big emoji sticker cards with stamps, and a right page that is always full: what went well,
   what to practise, and one thing to try, before any card is tapped. */
function css() {
  if (cssDone) return; cssDone = true;
  const s = document.createElement('style'); s.textContent = `
#rbook{position:fixed;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;padding:max(8px,2vh) max(10px,2vw);background:rgba(42,30,22,.6);font-family:'Mali',sans-serif;color:#3B2A20;animation:rbIn .35s ease-out}
@keyframes rbIn{from{opacity:0;transform:scale(.96)}}
#rbook .rb{position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(100%,1080px);height:min(100%,660px);background:#3F7FB8;border-radius:24px;padding:12px 52px 12px 12px;box-shadow:0 10px 0 rgba(0,0,0,.25)}
#rbook .pg{position:relative;min-height:0;overflow:auto;background-color:#FFF8EC;background-image:linear-gradient(#EFE3CE 1px,transparent 1px),linear-gradient(90deg,#EFE3CE 1px,transparent 1px);background-size:26px 26px;padding:14px 18px;scrollbar-width:thin;display:flex;flex-direction:column}
#rbook .pg.l{border-radius:16px 4px 4px 16px;box-shadow:inset -12px 0 16px -12px rgba(0,0,0,.3)}
#rbook .pg.r{border-radius:4px 16px 16px 4px;box-shadow:inset 12px 0 16px -12px rgba(0,0,0,.3)}
#rbook .tabs{position:absolute;right:6px;top:20px;display:flex;flex-direction:column;gap:6px}
#rbook .tabs button{width:44px;height:58px;padding:0;border-radius:0 14px 14px 0;border:0;box-shadow:2px 2px 0 rgba(0,0,0,.2);color:#fff;background:var(--c);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;position:relative;font:900 17px/1 'Mali'}
#rbook .tabs button i{font-style:normal;font-size:18px;line-height:1.1}
#rbook .tabs button.on{width:50px;margin-left:-6px;outline:3px solid #FFF8EC}
#rbook .tabs button.lock{background:#B8AFA4;color:#EDE6DC}
#rbook .tabs button .nw{position:absolute;left:-34px;top:-8px;font:900 11px 'Mali';background:#FF3D9A;color:#fff;border-radius:8px;padding:2px 7px;transform:rotate(-12deg);white-space:nowrap;animation:rbPop .6s cubic-bezier(.2,1.8,.4,1) both .3s}
@keyframes rbPop{from{transform:scale(0) rotate(-12deg)}}
#rbook .doodle{position:absolute;pointer-events:none;font-size:22px;opacity:.85}
#rbook .hd{display:flex;gap:14px;align-items:center}
#rbook .face{position:relative;flex:none;width:clamp(86px,17vh,128px);aspect-ratio:420/520;background:#fff;border-radius:6px;padding:6px 6px 16px;box-shadow:3px 4px 0 rgba(0,0,0,.15);transform:rotate(-4deg)}
#rbook .face img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:3px;background:#E8F4F1}
#rbook .face .tp{position:absolute;width:48px;height:15px;background:rgba(255,224,138,.85);top:-7px;left:50%;margin-left:-24px;transform:rotate(5deg)}
#rbook .face .em{display:flex;width:100%;height:100%;align-items:center;justify-content:center;font-size:46px;background:#E8F4F1;border-radius:3px}
#rbook h2{margin:0;font:900 clamp(18px,2.5vw,27px)/1.15 'Mali';color:#3B2A20}
#rbook .en{display:block;font:700 clamp(12px,1.35vw,15px) 'Mali';color:#8A6A50;margin-top:2px}
#rbook .skill{display:inline-block;margin-top:6px;font:800 12px 'Mali';color:#fff;background:var(--c);border-radius:9px;padding:2px 10px}
#rbook .rb-stars{display:inline-flex;gap:2px;font-size:clamp(22px,3vw,32px);line-height:1;vertical-align:middle}
#rbook .rb-stars i{font-style:normal;color:#E2D6C2;text-shadow:0 2px 0 rgba(0,0,0,.08)}#rbook .rb-stars i.on{color:#F4B400}
#rbook .verdict{display:inline-block;margin-left:8px;vertical-align:middle;font:900 clamp(13px,1.6vw,17px) 'Mali';color:#fff;background:var(--vc);padding:3px 11px;border-radius:12px;transform:rotate(-4deg);box-shadow:2px 2px 0 rgba(0,0,0,.15)}
#rbook .counts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 4px}
#rbook .counts div{background:#fff;border:2px solid #EADBC2;border-radius:12px;padding:5px 4px;text-align:center;font:700 11.5px/1.2 'Mali';color:#8A6A50}
#rbook .counts b{display:block;font:900 clamp(17px,2.2vw,22px)/1.2 'Mali';color:#3B2A20}
#rbook .sec h4 i,#rbook .hint i{font-style:normal;margin-right:6px}
#rbook .hint{font:700 12.5px 'Mali';color:#8A6A50;margin:8px 0 2px}
#rbook .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(84px,11vw,112px),1fr));gap:10px;margin-top:4px}
#rbook .cd{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:clamp(84px,14vh,108px);padding:10px 5px 8px;border-radius:14px;border:3px solid #EADBC2;background:#fff;font:700 12.5px/1.2 'Sarabun';color:#3B2A20;box-shadow:0 4px 0 #EADBC2;text-align:center;transition:transform .15s}
#rbook .cd:hover{transform:translateY(-2px) rotate(-1deg)}
#rbook .cd .ic{font-size:clamp(28px,4vw,40px);line-height:1.1}
#rbook .cd .mk{position:absolute;top:-10px;right:-8px;font-size:22px;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.12));transform:rotate(10deg)}
#rbook .cd.ok{border-color:#B7DDB9;box-shadow:0 4px 0 #B7DDB9}#rbook .cd.retry{border-color:#F6D49A;box-shadow:0 4px 0 #F6D49A}#rbook .cd.miss{border-color:#F2B7A6;box-shadow:0 4px 0 #F2B7A6;background:#FFF6F2}
#rbook .cd.on{outline:3px solid var(--c);outline-offset:2px;background:#FFF3D6}
#rbook .lockpg{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;color:#8A6A50}
#rbook .lockpg .q{width:120px;height:140px;border-radius:14px;background:#E2D6C2;color:#fff;font:900 68px 'Mali';display:flex;align-items:center;justify-content:center;transform:rotate(-3deg)}
#rbook .lockpg p{font:700 16px 'Mali';margin:0}
#rbook .dt{flex:1;display:flex;flex-direction:column;gap:10px}
#rbook .sec{position:relative;background:#fff;border-radius:14px;padding:9px 12px 10px;box-shadow:0 3px 0 rgba(0,0,0,.06);border:2px solid var(--sc,#EADBC2)}
#rbook .sec h4{margin:0 0 4px;font:900 clamp(14px,1.7vw,17px) 'Mali';color:var(--st,#3B2A20)}
#rbook .sec p,#rbook .sec li{margin:2px 0;font:600 clamp(13.5px,1.6vw,16.5px)/1.4 'Sarabun';color:#3B2A20}
#rbook .sec ul{margin:0;padding:0;list-style:none}
#rbook .sec li{display:flex;gap:7px;align-items:baseline;flex-wrap:wrap}#rbook .sec li span{flex:none}#rbook .sec li .lt{font-weight:800}#rbook .sec li em{font-style:normal;flex:1 1 60%}#rbook .sec li .lt:has(+ em)::after{content:':'}
#rbook .sec.good{--sc:#B7DDB9;--st:#3E8A48;transform:rotate(-.5deg)}
#rbook .sec.next{--sc:#F6D49A;--st:#B9761A;transform:rotate(.4deg)}
#rbook .sec.try{--sc:#BFE0F2;--st:#2F6F8F;background:#F2FAFF}
#rbook .sec .tape{position:absolute;top:-8px;left:18px;width:42px;height:14px;background:rgba(127,207,196,.7);transform:rotate(-6deg)}
#rbook .monkey{display:flex;gap:10px;align-items:flex-end;margin-top:auto}
#rbook .monkey .mo{flex:none;font-size:clamp(34px,5vw,46px);line-height:1}
#rbook .monkey p{position:relative;margin:0;background:#3B2A20;color:#FFF8EC;border-radius:14px 14px 14px 4px;padding:8px 12px;font:700 clamp(13px,1.5vw,15.5px)/1.4 'Mali'}
#rbook .big{display:flex;align-items:center;gap:12px}
#rbook .big .ic{font-size:clamp(40px,6vw,58px);line-height:1}
#rbook .big b{font:900 clamp(16px,2.1vw,21px)/1.25 'Mali'}
#rbook .back{align-self:flex-start;font:800 13px 'Mali';padding:4px 12px;border-radius:12px}
#rbook .btns{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding-top:10px}
#rbook .rsk{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:2px 10px;background:#fff;border:2px solid #EADBC2;border-radius:14px;padding:8px 12px;margin-top:8px}
#rbook .rsk .e{grid-row:1/3;font-size:30px}#rbook .rsk b{font:800 clamp(15px,1.8vw,18px) 'Mali'}#rbook .rsk small{grid-column:2;font:600 12px 'Sarabun';color:#8A6A50}#rbook .rsk .rb-stars{grid-row:1/3;grid-column:3}
#rbook .cert{text-align:center;background:#fff;border:3px double #C9A24A;border-radius:14px;padding:10px;margin-top:4px}
#rbook .cert small{display:block;font:800 12px 'Mali';color:#8A6A50}#rbook .cert b{display:block;font:900 clamp(18px,2.4vw,24px) 'Mali';color:#B9761A}
#rbook .cd .ic{display:flex;align-items:center;justify-content:center;width:clamp(34px,4.4vw,46px);height:clamp(34px,4.4vw,46px);border-radius:50%;color:#fff;font:900 clamp(17px,2.2vw,22px) 'Mali'!important}
#rbook .big .ic{display:flex;flex:none;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;color:#fff;font:900 24px 'Mali'!important}
#rbook .stp{display:inline-flex;flex:none;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;color:#fff;font:900 13px/1 'Mali';border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.2)}
#rbook .stp.ok{background:#4FA65B}#rbook .stp.retry{background:#E99A25}#rbook .stp.miss{background:#D9603B}
#rbook .cd .mk{top:-9px;right:-7px;transform:rotate(8deg)}#rbook .cd .mk .stp{width:26px;height:26px;font-size:15px}
#rbook .monkey .mo{font:900 12px 'Mali'!important;color:#fff;background:#4E8FA8;border-radius:10px;padding:4px 8px;align-self:center}
#rbook .rsk .e{width:12px;height:12px;border-radius:50%;background:#3F7FB8}
#rbook .face img{object-fit:contain!important;object-position:center!important;background:#fff!important}
#rbook .stk{position:absolute;right:14px;top:10px;z-index:2;font:900 13px 'Mali';color:#fff;background:#FF3D9A;border-radius:10px;padding:3px 10px;transform:rotate(8deg);box-shadow:2px 2px 0 rgba(0,0,0,.15);animation:rbPop .6s cubic-bezier(.2,1.8,.4,1) both .5s}
@media (max-height:430px){#rbook .doodle{display:none}#rbook .rb{padding-right:46px}#rbook .pg{padding:8px 12px}#rbook .tabs button{width:38px;height:44px;font-size:14px}#rbook .tabs button i{font-size:14px}#rbook .tabs button.on{width:44px}#rbook .grid{gap:7px}#rbook .cd{min-height:70px;padding:6px 4px}#rbook .counts{margin:6px 0 2px}#rbook .dt{gap:6px}#rbook .sec{padding:6px 10px}#rbook .sec p,#rbook .sec li{font-size:13px}#rbook .btns{padding-top:6px}#rbook .btns button{padding:5px 12px;font-size:14px}#rbook .monkey .mo{font-size:30px}}
@media (max-width:640px) and (orientation:portrait){#rbook .rb{grid-template-columns:1fr;grid-template-rows:auto 1fr}}
#rbstars{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(59,42,32,.55);animation:rsIn .3s}
#rbstars .rs-card{width:min(440px,90vw);text-align:center;background:#FFFDF6;border:5px solid #fff;border-radius:26px;padding:14px 18px 16px;box-shadow:0 0 0 4px var(--c),0 10px 0 rgba(0,0,0,.2);animation:rsPop .45s cubic-bezier(.3,1.6,.5,1)}
#rbstars small{display:inline-block;font:800 12px 'Mali';color:#fff;background:var(--c);border-radius:10px;padding:1px 10px}
#rbstars h2{margin:4px 0 0;font:800 clamp(22px,4vw,30px) 'Mali';color:#3B2A20}
#rbstars .rs-row{display:flex;justify-content:center;gap:10px;margin:6px 0 2px}
#rbstars .rs-row i{font-style:normal;font-size:clamp(46px,11vh,70px);line-height:1;color:#E2D6C2;text-shadow:0 3px 0 rgba(0,0,0,.1)}
#rbstars .rs-row i.on{color:#F4B400;animation:rsStar .5s cubic-bezier(.3,1.8,.5,1) both;animation-delay:var(--d)}
#rbstars .rs-v{display:block;font:900 22px 'Mali'}
#rbstars p{margin:2px 0 10px;font:600 14px/1.4 'Sarabun';color:#6B5546}
@keyframes rsIn{from{opacity:0}}
@keyframes rsPop{from{transform:scale(.8);opacity:0}}
@keyframes rsStar{0%{transform:scale(0) rotate(-40deg);color:#E2D6C2}60%{transform:scale(1.35) rotate(8deg)}100%{transform:scale(1)}}`;
  document.head.appendChild(s);
}
const STAMP = { ok: '<b class="stp ok">✓</b>', retry: '<b class="stp retry">↺</b>', miss: '<b class="stp miss">✗</b>' };
/* 28 Nov: Kat's drawings in the polaroid: plain Kapi for Game 1, the super suit after that */
const PIC = tab => tab === 'g1' ? 'assets/report_kapi.webp' : 'assets/report_kapi_suit.webp';
const VERDICT = s => s >= 3 ? ['เยี่ยมมาก!', '#3E8A48'] : s === 2 ? ['ดีมาก!', '#E0952A'] : ['สู้ ๆ นะ!', '#D9603B'];
const SKILL_EMOJI = { loc: '', und: '', eva: '' };
const NEXT_TIP = { g1: SKILLS[0].next, g2: SKILLS[1].next, g3: SKILLS[2].next, g4: 'อย่าเชื่อแค่ที่ AI สรุปให้ อ่านต้นฉบับเต็ม ๆ แล้วหาบรรทัดที่ AI ตัดออก' };
const doodles = () => '';   /* no emoji doodles */

/* tab: 'g1'..'g4' or 'all'. opts.buttons: [{ t, c }] shown on the right page; resolves with the button index (or -1 when closed).
   opts.fresh: the tab was just unlocked (shows a "new tab!" sticker). */
/* 29 Nov playtest: every game ends on a big 1 to 3 star card before the book opens (same stars() as the book) */
export function starReveal(ui, gid) {
  const G = GAMES.find(g => g.id === gid), E = loadReports()[gid]; if (!G || !E) return Promise.resolve();
  css();
  const n = E.stars || 1, [vw, vc] = VERDICT(n), it = E.items || [], ok = it.filter(x => x.m === 'ok').length;
  const why = n >= 3 ? 'เก่งมาก! อ่านแบบนี้ต่อไปนะ' : n === 2 ? 'ดีมากแล้ว อีกนิดเดียวก็ได้ 3 ดาว' : 'ผ่านด่านแล้ว! รอบหน้าลองอ่านให้ชัวร์ก่อนตอบ';
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'rbstars';
    d.innerHTML = `<div class="rs-card" style="--c:${G.color}"><small>${esc(LANG === 'en' ? G.en : G.th)}</small><h2>ภารกิจสำเร็จ!</h2>
      <div class="rs-row">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}" style="--d:${0.35 + i * 0.35}s">★</i>`).join('')}</div>
      <b class="rs-v" style="color:${vc}">${vw}</b><p>${it.length ? `ถูกตั้งแต่ครั้งแรก ${ok} จาก ${it.length} ข้อ<br>` : ''}${why}</p>
      <button class="green">ดูสมุดรายงาน 📒</button></div>`;
    document.body.appendChild(d);
    try { ui && ui.sfx && ui.sfx.win && ui.sfx.win(); } catch (e) { }
    [0, 1, 2].forEach(i => { if (i < n) setTimeout(() => { try { ui.sfx.pop(); } catch (e) { } }, 350 + i * 350); });
    d.querySelector('button').onclick = () => { try { ui.sfx.click(); } catch (e) { } d.remove(); res(); };
  });
}
export async function openReportBook(ui, tab = null, { buttons = null, fresh = false } = {}) {
  css();
  if (fresh && tab && tab !== 'all') await starReveal(ui, tab);
  const R = loadReports(), done = id => !!R[id], allDone = GAMES.every(g => done(g.id));
  if (!tab) tab = [...GAMES].reverse().find(g => done(g.id))?.id || 'g1';
  if (tab === 'all' && !allDone) tab = 'g4';
  let sel = -1;   /* -1: the summary page; a number: that card */
  return new Promise(res => {
    const d = document.createElement('div'); d.id = 'rbook'; document.body.appendChild(d);
    try { fresh ? ui.sfx.win() : ui.sfx.pop(); } catch (e) { }   /* 28 Nov: a happy sound when the book opens */
    const btns = buttons || [{ t: 'ปิดสมุด', c: 'green' }];
    const close = v => { try { ui && ui.sfx && ui.sfx.click(); } catch (e) { } d.remove(); res(v); };
    const draw = () => {
      const G = GAMES.find(g => g.id === tab), E = R[tab];
      const tabsHTML = [...GAMES.map(g => ({ k: g.id, n: g.n, c: g.color, ic: g.ic, on: done(g.id) })), { k: 'all', n: 5, c: '#3B2A20', ic: '🏅', on: allDone }]
        .map(t => `<button data-t="${t.k}" style="--c:${t.c}" class="${t.k === tab ? 'on' : ''} ${t.on ? '' : 'lock'}" ${t.on ? '' : 'aria-disabled="true"'}>${t.on ? t.n : '?'}${fresh && t.k === tab ? '<span class="nw">แท็บใหม่!</span>' : ''}</button>`).join('');
      let L = '', Rt = '';
      if (tab === 'all') {
        const A = SKILLS.map(S => { const st = S.games.map(g => R[g]?.stars || 1); return { ...S, s: Math.round(st.reduce((a, b) => a + b, 0) / st.length) }; });
        const best = [...A].sort((a, b) => b.s - a.s)[0], low = [...A].sort((a, b) => a.s - b.s)[0];
        const time = GAMES.reduce((a, g) => a + (R[g.id]?.time_s || 0), 0), total = GAMES.reduce((a, g) => a + (R[g.id]?.items || []).length, 0), first = GAMES.reduce((a, g) => a + (R[g.id]?.items || []).filter(x => x.m === 'ok').length, 0);
        const face = R.g4?.faceAll || R.g4?.face || '', name = (() => { try { return localStorage.getItem('kapi_name') || 'คาปี้'; } catch (e) { return 'คาปี้'; } })();
        L = `<div class="hd" style="--c:#3B2A20"><div class="face"><i class="tp"></i><img src="${PIC('all')}" alt=""></div>
          <div><h2>สรุปทั้ง 4 เกม</h2>${LANG === 'en' ? '' : '<span class="en">All 4 games</span>'}<span class="skill" style="--c:#3B2A20">นักอ่านรู้ทัน</span></div></div>
          <div class="counts"><div><b>${fmtTime(time)}</b>เวลา</div><div><b>${total}</b>ข้อทั้งหมด</div><div><b>${first}</b>ถูกตั้งแต่แรก</div><div><b>${wordsCount()}</b>คำศัพท์</div></div>
          ${A.map(S => `<div class="rsk"><span class="e"></span><b>${esc(S.th)}</b><small>${LANG === 'en' ? '' : esc(S.en) + ' · '}${S.games.map(g => 'เกม ' + g.slice(1)).join(' + ')}</small>${stars(S.s)}</div>`).join('')}${doodles(5)}`;
        Rt = `<div class="dt"><div class="cert"><small>ใบประกาศนักอ่านรู้ทัน</small><b>${esc(name)}</b><small>อ่านจบทั้ง 4 ภารกิจของ Anti-Fraud Org</small></div>
          <div class="sec good"><i class="tape"></i><h4>เก่งที่สุดเรื่อง</h4><p><b>${esc(best.th)}</b>: ${esc(best.best)}</p></div>
          <div class="sec next"><h4>ฝึกต่ออีกนิด</h4><p><b>${esc(low.th)}</b>: ${esc(low.next)}</p></div>
          <div class="monkey"><span class="mo">Mr. Monkey</span><p>อ่านให้ครบ ถามก่อนเชื่อ แล้วเราจะไม่โดนหลอกง่าย ๆ</p></div></div>`;
      } else if (!E) {
        L = `<div class="lockpg"><div class="q">?</div><p>${esc(G.th)}</p></div>`;
        Rt = `<div class="lockpg"><p>${tab === 'g1' ? 'เล่นเกม 1 ให้จบเพื่อเปิดหน้าแรก' : `เล่น${esc(G.th.split(' · ')[0])}ให้จบเพื่อเปิดหน้านี้`}</p></div>`;
      } else {
        const it = E.items || [], cur = sel >= 0 ? it[sel] : null, n = k => it.filter(x => x.m === k).length, [vw, vc] = VERDICT(E.stars);
        L = `<div class="hd" style="--c:${G.color}"><div class="face"><i class="tp"></i><img src="${PIC(tab)}" alt=""></div>
          <div><h2>${esc(LANG === 'en' ? G.en : G.th)}</h2>${LANG === 'en' ? '' : `<span class="en">${esc(G.en)}</span>`}<span class="skill" style="--c:${G.color}">${esc(G.skill)}</span><div style="margin-top:4px">${stars(E.stars)}<span class="verdict" style="--vc:${vc}">${vw}</span></div></div></div>
          <div class="counts"><div><b>${n('ok')}</b>ถูกตั้งแต่แรก</div><div><b>${n('retry')}</b>ได้คำใบ้</div><div><b>${n('miss')}</b>ยังพลาด</div><div><b>${fmtTime(E.time_s)}</b>เวลา</div></div>
          <p class="hint">แตะการ์ดเพื่อดูแต่ละข้อ</p>
          <div class="grid" style="--c:${G.color}">${it.map((x, i) => `<button class="cd ${x.m} ${i === sel ? 'on' : ''}" data-i="${i}"><span class="mk">${STAMP[x.m]}</span><span class="ic" style="background:${G.color}">${i + 1}</span><span>${esc(x.t)}</span></button>`).join('')}</div>${doodles(G.n)}`;
        if (cur) Rt = `<div class="dt"><button class="ghost back">← กลับไปหน้าสรุป</button><div class="big"><span class="ic" style="background:${G.color}">${sel + 1}</span><b>${esc(cur.q || cur.t)}</b></div>
          <div class="sec ${cur.m === 'ok' ? 'good' : 'next'}"><h4>เราทำได้แบบนี้</h4><p>${esc(cur.how || MARK[cur.m][1])}</p></div>
          ${cur.right ? `<div class="sec try"><h4>คำตอบที่ถูก</h4><p>${esc(cur.right)}</p></div>` : ''}
          ${cur.tip ? `<div class="monkey"><span class="mo">Mr. Monkey</span><p>${esc(cur.tip)}</p></div>` : ''}</div>`;
        else {
          const good = it.filter(x => x.m === 'ok').slice(0, 3), bad = it.filter(x => x.m !== 'ok').slice(0, 3);
          const tip = E.rule || NEXT_TIP[tab];
          Rt = `<div class="dt"><div class="sec good"><i class="tape"></i><h4>เก่งเรื่องนี้</h4>${good.length ? `<ul>${good.map(x => `<li><b class="stp ok">✓</b><span class="lt">${esc(x.t)}</span><em>ถูกตั้งแต่ครั้งแรก</em></li>`).join('')}</ul>` : '<p>ยังไม่มีข้อที่ถูกตั้งแต่ครั้งแรก ไม่เป็นไรเลย รอบหน้าลองใหม่นะ</p>'}</div>
            <div class="sec next"><h4>ฝึกต่ออีกนิด</h4>${bad.length ? `<ul>${bad.map(x => `<li>${STAMP[x.m]}<span class="lt">${esc(x.t)}</span>${x.tip ? `<em>${esc(x.tip)}</em>` : ''}</li>`).join('')}</ul>` : '<p>ถูกทุกข้อตั้งแต่ครั้งแรก! เกมนี้ไม่มีอะไรต้องฝึกเพิ่ม</p>'}</div>
            <div class="sec try"><h4>ลองทำแบบนี้</h4><p>${esc(tip)}</p></div>
            <div class="monkey"><span class="mo">Mr. Monkey</span><p>${E.stars >= 3 ? 'เก่งมาก! อ่านแบบนี้ต่อไปนะ' : E.stars === 2 ? 'ดีมากแล้ว อีกนิดเดียวก็ได้ 3 ดาว' : 'ไม่เป็นไร ทุกครั้งที่พลาดคือการได้ฝึก ลองอีกรอบนะ'}</p></div></div>`;
        }
      }
      d.innerHTML = `<div class="rb"><div class="pg l">${L}</div><div class="pg r">${Rt}
        <div class="btns">${btns.map((b, i) => `<button class="${b.c || 'ghost'}" data-b="${i}">${b.t}</button>`).join('')}</div></div><div class="tabs">${tabsHTML}</div></div>`;
      d.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { if (b.classList.contains('lock')) { try { ui.sfx.bad(); } catch (e) { } return; } try { ui.sfx.good ? ui.sfx.good() : ui.sfx.pop(); } catch (e) { } tab = b.dataset.t; sel = -1; fresh = false; draw(); });
      d.querySelectorAll('.cd[data-i]').forEach(b => b.onclick = () => { try { ui.sfx.click(); } catch (e) { } sel = +b.dataset.i === sel ? -1 : +b.dataset.i; draw(); });
      const bk = d.querySelector('.back'); if (bk) bk.onclick = () => { try { ui.sfx.click(); } catch (e) { } sel = -1; draw(); };
      d.querySelectorAll('[data-b]').forEach(b => b.onclick = () => close(+b.dataset.b));
    };
    draw();
  });
}
