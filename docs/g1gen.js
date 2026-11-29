// Game 1 replay questions, generated from the villagers' own words (PISA Locate: find the exact wording).
// Rules kept from the authored questions:
//   * the quoted phrase is copied word for word from one chunk of one villager's speech
//   * it appears in that villager's speech only (unique answer), so a careful reader can always find it
//   * Round 2 prefers phrases where another villager shares a word (a near miss), so skimming is not enough
// Hints follow the same ladder as the authored questions: h1 from the wrong villager, h2 a strategy, h3 the reveal.
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
export const canGenerate = !!seg;
const STOP = new Set(['ใช้', 'เอ', 'ทั้ง', 'ไว้', 'ก่อน', 'เอง', 'ตัว', 'หนึ่ง', 'เข้า', 'รับ', 'ครับ', 'ค่ะ', 'คะ', 'นะ', 'ที่', 'และ', 'ก็', 'ว่า', 'ไม่', 'ให้', 'มี', 'เป็น', 'ของ', 'ได้', 'จะ', 'แล้ว', 'กับ', 'ใน', 'จาก', 'เขา', 'หนู', 'ปู่', 'แม่', 'ผม', 'ยาย', 'คน', 'นี้', 'นั้น', 'ไป', 'มา', 'เลย', 'ด้วย', 'อยู่', 'แต่', 'เพราะ', 'ถ้า', 'หรือ', 'ทุก', 'กัน', 'เรา', 'ตอน']);
const BAD_EDGE = new Set(['คือ', 'ข้าง', 'สั้น', 'ที่', 'และ', 'ก็', 'ว่า', 'ให้', 'จะ', 'แต่', 'หรือ', 'กับ', 'ของ', 'ใน', 'ถ้า', 'เพราะ', 'แล้ว', 'ไม่', 'เป็น', 'ได้', 'มี']);
// names and compounds the word breaker tends to split (ข้าว|ปั้น): keep them whole so a phrase never cuts them
const KEEP = ['ข้าวปั้น', 'ข้าวตู', 'คาปิไทย', 'โอทีพี', 'เอทีเอ็ม', 'ที่อยู่เว็บ', 'เว็บไซต์', 'อินเทอร์เน็ต', 'มิจฉาชีพ', 'เอไอ', 'สมปอง', 'ทางการ', 'ช่องทาง', 'ครอบครัว', 'โทรศัพท์', 'แหล่งที่มา', 'ส่วนตัว', 'ข้อมูลส่วนตัว', 'ลำโพง', 'หอพัก', 'บ่ายสามโมง', 'เจ้าหน้าที่', 'ต่างประเทศ', 'นามสกุล', 'รหัสลับ', 'โซเชียล', 'ยืนยันตัวตน'];
function words(s) {
  let W = Array.from(seg.segment(s)).filter(x => x.isWordLike).map(x => ({ w: x.segment, i: x.index, e: x.index + x.segment.length }));
  KEEP.forEach(k => { let at = s.indexOf(k); while (at >= 0) { const end = at + k.length; const inside = W.filter(x => x.e > at && x.i < end); if (inside.length > 1) { const m = { w: s.slice(inside[0].i, Math.max(...inside.map(x => x.e))), i: inside[0].i, e: Math.max(...inside.map(x => x.e)) }; W = [...W.filter(x => !inside.includes(x)), m].sort((p, q) => p.i - q.i); } at = s.indexOf(k, end); } });
  return W;
}
const pick = (a, r) => a[Math.floor(r() * a.length)];
function rng(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// Candidate phrases follow Thai clause boundaries (spaces), so a phrase never cuts a word in half:
// a whole clause if it is a good length, otherwise a run of words that starts or ends at the clause edge.
const BAD_START = new Set(['เลย', 'นะ', 'ครับ', 'ค่ะ', 'ด้วย', 'แล้ว', 'อยู่', 'ไว้', 'มา', 'ไป', 'กัน', 'ๆ']);
function candidates(text, nMin, nMax) {
  const out = [], seen = new Set();
  const add = (p, full) => { p = p.trim(); if (seen.has(p) || /["“”'‘’!?,.()]/.test(p) || p.length < 12 || p.length > 40) return; const ws = words(p).map(x => x.w); if (ws.length < nMin || BAD_START.has(ws[0]) || BAD_EDGE.has(ws[0]) || BAD_EDGE.has(ws[ws.length - 1])) return; seen.add(p); out.push({ p, ws, full }); };
  text.split(/\s+/).forEach(cl => {
    const W = words(cl); if (!W.length) return;
    if (W.length >= nMin && W.length <= nMax + 2) add(cl, true);
    for (let n = nMin; n <= Math.min(nMax, W.length - 1); n++) add(cl.slice(0, W[n - 1].e), false);   // clause openings only: they read naturally
  });
  return out;
}

export function generateRound(SPEECH, round, ids, count, names, seed = Date.now()) {
  if (!seg) return null;
  const r = rng(seed), sp = SPEECH['R' + round];
  const full = Object.fromEntries(ids.map(id => [id, sp[id].map(c => c.text).join(' ')]));
  const wordSet = Object.fromEntries(ids.map(id => [id, new Set(words(full[id]).map(x => x.w))]));
  const pool = [];
  ids.forEach(id => sp[id].forEach((c, ci) => candidates(c.text, round === 1 ? 2 : 3, round === 1 ? 6 : 8).forEach(cand => {
    if (ids.some(o => o !== id && full[o].includes(cand.p))) return;                  // must be unique to this villager
    if (full[id].split(cand.p).length > 2) return;                                     // and appear once
    /* 29 Nov playtest: the phrase must hold at least one word nobody else says (e.g. not "บนเว็บไซต์ทางการ", where only "บน" differs from น้องบิงซู) */
    if (!cand.ws.some(w => w.length > 2 && !STOP.has(w) && ids.every(o => o === id || !wordSet[o].has(w)))) return;
    const near = {};
    ids.forEach(o => { if (o === id) return; const w = cand.ws.find(x => x.length > 2 && !STOP.has(x) && wordSet[o].has(x)); if (w) near[o] = w; });
    pool.push({ id, ci, ...cand, near, tag: c.tag });
  })));
  const qs = [], usedChunk = new Set(), usedWho = {};
  for (let k = 0; k < count && pool.length; k++) {
    // spread answers across villagers and chunks; Round 2 favours near misses
    let opts = pool.filter(c => !usedChunk.has(c.id + c.ci) && (usedWho[c.id] || 0) < Math.ceil(count / ids.length));
    if (round === 2) { const nm = opts.filter(c => Object.keys(c.near).length); if (nm.length) opts = nm; }
    if (!opts.length) opts = pool.filter(c => !usedChunk.has(c.id + c.ci));
    if (!opts.length) break;
    const fulls = opts.filter(c => c.full); const c = pick(fulls.length && r() < 0.7 ? fulls : opts, r); usedChunk.add(c.id + c.ci); usedWho[c.id] = (usedWho[c.id] || 0) + 1;
    const ask = pick([`ใครเป็นคนพูดว่า "${c.p}"?`, `ยายจำได้ว่ามีคนพูดว่า "${c.p}" ใครนะ?`, `ใครบอกยายว่า "${c.p}"?`, `คำว่า "${c.p}" เป็นคำพูดของใคร?`], r);
    const h1 = { _: 'ไม่ใช่ฉันนะ ลองหาคนที่พูดคำนี้ครบทุกคำดูสิ' };
    Object.entries(c.near).forEach(([o, w]) => { h1[o] = `ฉันพูดคำว่า '${w}' ก็จริง แต่ไม่ได้พูดว่า "${c.p}" ครบทุกคำนะ`; });
    qs.push({
      id: `R${round}-${k + 1}`, gen: 1, round, ask, phrases: [c.p], answers: [[c.id, c.ci]], h1,
      near: Object.fromEntries(Object.entries(c.near)),
      h2: `หาคำว่า '${c.ws.slice(0, 2).join('')}' ให้เจอก่อน แล้วอ่านต่อให้ครบทุกคำ`,
      h3: `${names[c.id]} พูดว่า "${c.p}" ตรงกันทุกคำเลย`, cards: [],
    });
  }
  return qs.length === count ? qs : null;
}
