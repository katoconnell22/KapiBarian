// Adaptive learning across games: each game saves how well the player did (share right on the first try),
// the next game reads it and sets how much support to give. ?lv=1|2|3 forces a level for testing.
const KEY = 'kapi_level';
const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
export const LVNAME = { 1: 'ช่วยเยอะ', 2: 'ปกติ', 3: 'ท้าทาย' };
export const toLevel = r => r == null ? 2 : r < 0.5 ? 1 : r >= 0.8 ? 3 : 2;
// level for a game, from the most recent earlier game that has a result
export function levelFrom(...games) {
  const f = +new URLSearchParams(location.search).get('lv'); if (f >= 1 && f <= 3) return f;
  const o = get(); for (const g of games) if (o[g] != null) return toLevel(o[g]); return 2;
}
// the player's previous result for this game (before this play is saved), for "growth over time"
export const prevRatio = g => { const v = get()['prev_' + g]; return v == null ? null : v; };
export function saveRatio(g, r) {
  try { const o = get(); if (o[g] != null) o['prev_' + g] = o[g]; o[g] = Math.round(r * 100) / 100; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { }
}
// small HTML block: within this game (start → end) and against the last play
export function growthHTML({ label, from, to, ratio, prev, level }) {
  const pct = x => Math.round(x * 100) + '%';
  const arrow = (a, b) => b > a ? '📈' : b < a ? '📉' : '➡️';
  return `<h3>การเติบโตของฉัน</h3><div class="grow">
    <div><small>${label[0]}</small><b>${pct(from)}</b></div><i>${arrow(from, to)}</i><div><small>${label[1]}</small><b>${pct(to)}</b></div>
    ${prev != null ? `<div class="vs"><small>เทียบกับครั้งก่อน</small><b>${pct(prev)} → ${pct(ratio)}</b> ${arrow(prev, ratio)}</div>` : ''}
  </div>${level ? `<p class="sub">ระดับการช่วยเหลือในเกมนี้: ${LVNAME[level]} (ปรับตามผลเกมก่อนหน้า)</p>` : ''}`;
}
