// สายสัมพันธ์ (Confidant-style bonds). Bonds grow from effort, not from speed or perfect scores:
// reading everything, trying again after a mistake, using a hint and then getting it. (Growth mindset.)
// Stored on the device in kapi_conf; every rank up shows a small card and is logged with the reason.
export const CONF = {
  yuzu: { name: 'ยายยูซุ', ic: '🍊' }, moji: { name: 'ปู่โมจิ', ic: '🎣' }, manao: { name: 'แม่มะนาว', ic: '🍋' },
  bingsu: { name: 'น้องบิงซู', ic: '📱' }, barami: { name: 'พี่บารมี', ic: '🏦' }, chai: { name: 'ปู่ชัย', ic: '👴' }, boss: { name: 'Mr. Monkey', ic: '🐒' },
};
const get = () => { try { return JSON.parse(localStorage.getItem('kapi_conf') || '{}'); } catch (e) { return {}; } };
export const rankOf = p => Math.min(10, 1 + Math.floor(((p || 0) + 1) / 2));
export function bonds() { const c = get(); return Object.entries(CONF).map(([id, v]) => ({ id, ...v, pts: c[id] || 0, rank: rankOf(c[id]) })); }
let queue = Promise.resolve();
export function bond(id, reason, img, log) {
  const c = get(); const before = rankOf(c[id]); c[id] = (c[id] || 0) + 1; try { localStorage.setItem('kapi_conf', JSON.stringify(c)); } catch (e) { }
  const after = rankOf(c[id]); log && log('bond', { who: id, reason, rank: after });
  return; // 2026-11-24: bonds cut from the UI (Kat). Effort is still logged for the data export.
  if (after <= before || !CONF[id]) return;
  queue = queue.then(() => new Promise(res => {
    const d = document.createElement('div'); d.id = 'rankup';
    d.innerHTML = `${img ? `<img src="${img}" alt="">` : `<span class="ic">${CONF[id].ic}</span>`}<div><small>สายสัมพันธ์</small><b>${CONF[id].name} · RANK ${after}</b><i>${reason}</i></div><div class="stars">${'★'.repeat(after)}${'☆'.repeat(Math.max(0, 10 - after))}</div>`;
    document.body.appendChild(d); setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.remove(); res(); }, 400); }, 2600);
  }));
}
