// Thai / English switch (English is for demos). All game text is written in Thai; in English mode this module
// swaps Thai text for its English version at the moment it reaches the screen:
//   * t(s) for dialogue (the typewriter needs the final text up front)
//   * a MutationObserver for everything else added to the page (modals, HUD, labels)
//   * a patch on canvas fillText/strokeText/measureText for 3D signs drawn as textures
// Translations live in i18n_en.js: EXACT (whole strings) and PATTERNS (strings with {0}, {1} slots for names and numbers).
// Anything without a translation simply stays in Thai, so a missing line never breaks the game.
import { EXACT, PATTERNS } from './i18n_en.js';

/* ?lang=en or ?lang=th on any link sets the language (and remembers it), as HANDOFF_ITERATION.md describes (29 Nov: it was documented but not built) */
export const LANG = (() => { try { const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lang'); if (q === 'en' || q === 'th') localStorage.setItem('kapi_lang', q); return localStorage.getItem('kapi_lang') === 'en' ? 'en' : 'th'; } catch (e) { return 'th'; } })();
export function setLang(l) { try { localStorage.setItem('kapi_lang', l); } catch (e) { } location.reload(); }
const TH = /[฀-๿]/;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PAT = PATTERNS.map(([th, en]) => {
  const parts = th.split(/\{(\d)\}/); let re = '^', order = [];
  parts.forEach((p, i) => { if (i % 2) { re += '([\\s\\S]+?)'; order.push(+p); } else re += esc(p); });
  return { re: new RegExp(re + '$'), order, en, lit: th.replace(/\{\d\}/g, '').length };
}).sort((a, b) => b.lit - a.lit);   // most specific first, so short catch-alls like "{0}!" never win over a full sentence
const seen = new Map();
function look(core) {   // exact, then patterns (slot values are translated too)
  let out = EXACT[core];
  if (out === undefined) for (const p of PAT) { const m = p.re.exec(core); if (m) { out = p.en.replace(/\{(\d)\}/g, (_, k) => t(m[p.order.indexOf(+k) + 1])); break; } }
  return out;
}
function find(core) {
  let out = look(core); if (out !== undefined) return out;
  // wrappers around a known string (emoji, quotes, brackets, play icons): peel up to 4 characters from each end
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
    if (!i && !j) continue; const mid = core.slice(i, core.length - j); if (!mid.trim() || !TH.test(mid)) continue;
    const head = core.slice(0, i), tail = core.slice(core.length - j); if (/[\u0E00-\u0E7F]/.test(head + tail)) continue;
    const r = look(mid.trim()); if (r !== undefined) return head + r + tail;
  }
  if (core.includes(' · ')) { const parts = core.split(' · '); const tp = parts.map(x => TH.test(x) ? (find(x.trim()) ?? x) : x); if (tp.some((p, i) => p !== parts[i])) return tp.join(' · '); }
  return undefined;
}
export function t(s) {
  if (LANG !== 'en' || s == null) return s;
  s = String(s); if (!TH.test(s)) return s;
  if (seen.has(s)) return seen.get(s);
  const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim();
  let out = find(core);
  if (out === undefined) { missing.add(core); out = core; }
  out = lead + out + tail; seen.set(s, out); return out;
}
export const missing = new Set();
if (typeof window !== 'undefined') window.__i18nMissing = missing;

if (LANG === 'en' && typeof document !== 'undefined') {
  document.documentElement.lang = 'en';
  const fix = n => {
    if (n.nodeType === 3) { if (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) return; if (TH.test(n.nodeValue)) { let v = t(n.nodeValue); if (v !== n.nodeValue) { if (n.previousSibling && /^[A-Za-z0-9]/.test(v)) v = ' ' + v; if (n.nextSibling && /[A-Za-z0-9,]$/.test(v)) v += ' '; n.nodeValue = v; } } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return;
    const attrs = el => { for (const a of ['alt', 'title', 'placeholder', 'aria-label']) { const v = el.getAttribute?.(a); if (v && TH.test(v)) el.setAttribute(a, t(v)); } };
    attrs(n); n.querySelectorAll?.('[alt],[title],[placeholder],[aria-label]').forEach(attrs);   /* 29 Nov: attributes inside new content too (tooltips, image alt text) */
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x; const list = []; while ((x = w.nextNode())) list.push(x); list.forEach(fix);
  };
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }))
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', () => fix(document.body));
  if (document.body) fix(document.body);
  if (document.title) document.title = t(document.title);
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['fillText', 'strokeText', 'measureText']) { const o = P[k]; P[k] = function (s, ...r) { return o.call(this, t(s), ...r); }; }
}
