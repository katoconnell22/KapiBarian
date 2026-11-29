(() => {
  // Per-page autoplay for the translation sweep. Returns a string when it acted, null to let the generic step run.
  // MIX: one wrong answer per task first (to show hints and coach lines), then the right one.
  const B = window.__bot || (window.__bot = { wrongDone: {}, opened: {}, t: 0, read: {} });
  const MIX = !window.__botRight, LOSE = !!window.__botLose;
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const vis = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const once = k => { if (!MIX || B.wrongDone[k]) return false; B.wrongDone[k] = 1; return true; };
  const page = location.pathname.split('/').pop();
  if (q('#loading') || q('#tutor') || q('.pb-spot.tap') || q('.pb-vtalk')) return null;
  if (q('#rbstars button')) { q('#rbstars button').click(); return 'stars'; }
  const vnOpen = q('#vn') && !q('#vn').classList.contains('hidden');
  const modalOpen = q('#modal') && !q('#modal').classList.contains('hidden');

  // ---------- Scene 1 (office) ----------
  if (page.startsWith('s1')) {
    const S = window.__s1; if (!S) return null;
    if (q('#pcui')) {
      const b = q('#readDone') || q('#next') || q('#dl') || q('#off');
      const o = qa('#pcui .opts button:not([disabled])');
      if (o.length) { const w = o.find(x => x.dataset.o !== '1'); if (w && once('goal')) { w.click(); return 'pc:wrong'; } const r = o.find(x => x.dataset.o === '1'); if (r) { r.click(); return 'pc:right'; } }
      if (q('#back') && B.wrongDone.goal && !B.backed) { B.backed = 1; q('#back').click(); return 'pc:back'; }
      if (b) { b.click(); return 'pc:' + b.id; }
      return 'pc:wait';
    }
    if (vnOpen || modalOpen || S.st.lock) return null;
    const ph = S.st.phase;
    if (ph === 'explore') { if (!B.crew) { B.crew = 1; S.POI.crew0 && S.POI.crew0.act(); return 's1:crew'; } S.POI.boss.act(); return 's1:boss'; }
    if (ph === 'back') { S.POI.pc.act(); return 's1:pc'; }
    if (ph === 'leave') { S.POI.lift.act(); return 's1:lift'; }
    return null;
  }

  // ---------- Game 1 (village) ----------
  if (page.startsWith('s2')) {
    const S = window.__s2; if (!S) return null; const st = S.st;
    const IDS = ['manao', 'bingsu', 'barami'];
    // speech panel open
    if (modalOpen && q('#modal .speech')) {
      if (q('#chunkBtn') && !B.chunked) { B.chunked = 1; q('#chunkBtn').click(); return 'speech:chunk'; }
      const y = q('#yes'); if (y) { y.click(); return 'speech:yes'; }
      const u = q('#unpick'); if (u) { q('#spClose').click(); return 'speech:close'; }
      q('#spClose').click(); return 'speech:close';
    }
    if (modalOpen && q('.mboard')) {
      // matching card: fill each row (one wrong row on the first send in MIX), then send
      const sel = (id) => qa('.mboard .stkr').find(x => x.dataset.id === id);
      const QS = S.QS;
      const empty = qa('.mboard .slot:not(.on):not([disabled])')[0];
      if (empty) {
        const qid = empty.dataset.q, Q = QS.find(x => x.id === qid), ans = [...new Set(Q.answers.map(a => a[0]))];
        const k = +empty.dataset.k; let id = ans[k] || ans[0];
        if (once('board-' + qid) && qid === QS[3].id) id = IDS.find(x => !ans.includes(x));
        const s = sel(id); if (!s.classList.contains('on')) { s.click(); return 'board:sticker ' + id; }
        empty.click(); return 'board:slot ' + qid;
      }
      const send = q('#mbSend'); if (send && !send.disabled) { send.click(); return 'board:send'; }
      return 'board:wait';
    }
    if (vnOpen || modalOpen || st.lock) return null;
    if (st.phase === 'explore') {
      const id = IDS.find(x => !st.read.has(x));
      if (id) { S.talk(id); return 'g1:listen ' + id; }
      S.talk('yuzu'); return 'g1:yuzu';
    }
    if (st.phase === 'return') { S.talk('yuzu'); return 'g1:return'; }
    if (st.phase === 'board') { S.talk('yuzu'); return 'g1:board'; }
    if (st.phase === 'question') {
      const Q = S.QS[st.qi];
      if (Q.tutorial && !st.tapped.size) { const p = q('#quest .qp'); if (p) { p.click(); return 'g1:tap'; } }
      const ans = [...new Set(Q.answers.map(a => a[0]))];
      if (LOSE || once('q-' + Q.id)) { const ws = IDS.filter(x => !ans.includes(x)); const w = ws[(B.t++) % ws.length]; S.talk(w); return 'g1:wrong ' + w; }
      const nxt = ans.find(x => !st.picks.has(x));
      if (nxt) { S.talk(nxt); return 'g1:pick ' + nxt; }
      const sp = q('#submitPicks'); if (sp) { sp.click(); return 'g1:submit'; }
    }
    return null;
  }

  // ---------- Game 2 (city + phone dive) ----------
  if (page.startsWith('g2')) {
    // the battle
    if (q('#pb')) {
      const T = window.__T;
      if (q('#pbVgo')) return null; if (q('#pbRead')) return null;
      const sk = qa('#pbCmds .sk:not([disabled])');
      if (sk.length && T) { const w = sk.find(x => x.dataset.t !== T.type); if (w && once('sk-' + T.q + T.claim)) { w.click(); return 'pb:wrong skill'; } const r = sk.find(x => x.dataset.t === T.type); if (r) { r.click(); return 'pb:skill'; } }
      const mv = qa('#pbCmds .mv:not([disabled])');
      if (mv.length && T && T.opts) { const ok = T.opts.findIndex(o => o[1] === 1); const w = mv.find(x => +x.dataset.m !== ok); if (w && (LOSE || once('mv-' + T.q))) { w.click(); return 'pb:wrong move'; } const r = mv.find(x => +x.dataset.m === ok); if (r) { r.click(); return 'pb:move'; } }
      if (q('#pb.aiming') && T && T.pairs) { const L = qa('.pb-chat .ln'); const [a, b] = T.pairs[0]; const sel = L.filter(x => x.classList.contains('sel')).length; const t = sel ? L[b] : L[a]; if (t && t.onclick) { t.click(); return 'pb:line'; } }
      const mx = q('#pbManX'); if (mx) { mx.click(); return 'pb:manual-x'; }
      return null;
    }
    // manual / word hunt and other modals are handled by the generic step; walk to the person
    const S = window.__g2; if (!S) return null;
    if (vnOpen || modalOpen || S.st.lock) return null;
    if (S.st.phase === 'explore') { const id = Object.keys(S.POI).find(k => k !== 'boss'); S.POI[id].act(); return 'g2:act ' + id; }
    return null;
  }

  // ---------- Game 3 (the checkpoint booth) ----------
  if (page.startsWith('g3')) {
    const d = q('#booth'); const C = window.__cpC;
    if (d && !d.classList.contains('hidden') && C && !vnOpen && !modalOpen) {
      if (d.classList.contains('montage') || d.classList.contains('blackout')) return null;
      if (d.classList.contains('pick-line')) {
        const cols = qa('.zoom .evc'); if (cols.length < 2) return 'g3:wait cols';
        const [x, y] = (once('ev-' + C.id) ? [C.pairs[0][0], qa('.zoom .evc')[1].querySelector('.ln:not([data-k="' + C.pairs[0][1] + '"])')?.dataset.k] : C.pairs[0]);
        const a = cols[0].querySelector(`.ln[data-k="${x}"]`), b = cols[1].querySelector(`.ln[data-k="${y}"]`);
        if (a && !a.classList.contains('sel')) { a.click(); return 'g3:ev left'; }
        if (b) { b.click(); return 'g3:ev right'; }
        return 'g3:ev wait';
      }
      if (d.classList.contains('pick-q')) {
        const bs = qa('.why2 .why-q button:not([disabled])'); const w = bs.find(x => +x.dataset.i !== C.question.ok);
        if (w && once('q-' + C.id)) { w.click(); return 'g3:q wrong'; }
        const r = bs.find(x => +x.dataset.i === C.question.ok); if (r) { r.click(); return 'g3:q right'; } return null;
      }
      if (d.classList.contains('pick-face')) { const z = LOSE && once('face-' + C.id) ? (C.clone === 'A' ? 'B' : 'A') : C.clone; const b = q(`.badge[data-z="${z}"]`); if (b) { b.click(); return 'g3:stamp ' + z; } }
      const chz = q('.chz button'); if (chz) { chz.click(); return 'g3:think'; }
      const zoomOpen = q('.zoom') && !q('.zoom').classList.contains('hidden');
      const key = C.id + ':' + (window.__bot.caseTry || 0);
      B.read[key] = B.read[key] || [];
      if (zoomOpen) { B.t++; if (B.t % 4 === 0) { const sub = q('.bw-sub'); sub && sub.click(); } if (B.t % 8 === 0) { const x = q('.zx'); if (x) { x.click(); return 'g3:close doc'; } } return 'g3:reading'; }
      const next = ['A', 'B', 'file'].find(k => !B.read[key].includes(k));
      if (next) { B.read[key].push(next); const el = next === 'file' ? q('.bw-file') : q(`.badge[data-z="${next}"]`); if (el) { el.click(); return 'g3:open ' + next; } }
      const st = q('.bw-clone'); if (st && !st.classList.contains('off')) { st.click(); B.stampT = (B.stampT || 0) + 1; if (B.stampT > 6) { window.__bot.caseTry = (window.__bot.caseTry || 0) + 1; B.stampT = 0; } return 'g3:stamp tool'; }
      return 'g3:idle';
    }
    return null;
  }

  // ---------- Game 4 (diary) ----------
  if (page.startsWith('g4')) {
    const dy = q('#diary'); if (!dy || dy.classList.contains('hidden') || vnOpen || modalOpen) return null;
    const R = window.__g4R, P = window.__g4P;
    const ai = qa('#diary .aiq button:not([disabled])');
    if (ai.length && R) { const w = ai.find(x => +x.dataset.x === R.aiOpt) || ai.find(x => +x.dataset.x !== R.ok); if (w && once('ai-' + R.q)) { w.click(); return 'g4:ai wrong'; } const r = ai.find(x => +x.dataset.x === R.ok); if (r) { r.click(); return 'g4:ai right'; } }
    if (!P) return null;
    if (dy.classList.contains('proof')) {
      const need = Array.isArray(P.need[0]) ? P.need[0] : P.need;
      const go = q('#diary .dgo');
      if (once('proof-' + P.q)) { const l = q(`#diary .dpage .dl:not([data-k="${need[0]}"]):not([data-k="${need[1]}"])`); if (l) { l.click(); B.wrongLine = l; return 'g4:wrong line'; } }
      if (B.wrongLine && B.wrongLine.classList.contains('sel') && go && !go.disabled && !B.sentWrong) { B.sentWrong = 1; go.click(); return 'g4:send wrong'; }
      if (B.wrongLine && B.wrongLine.classList.contains('sel')) { B.wrongLine.click(); return 'g4:unsel'; }
      const nx = need.find(k => !q(`#diary .dl[data-k="${k}"]`).classList.contains('sel') && !q(`#diary .dl[data-k="${k}"]`).classList.contains('good'));
      if (nx) { q(`#diary .dl[data-k="${nx}"]`).click(); return 'g4:line ' + nx; }
      if (go && !go.disabled) { go.click(); return 'g4:confirm'; }
      const ex = qa('#diary .dplaces button:not([disabled])'); if (ex.length && P.extra) { const r = ex.find(x => +x.dataset.x === P.extra.ok) || ex[0]; r.click(); return 'g4:extra'; }
      return 'g4:proof wait';
    }
    const pl = qa('#diary .dplaces button[data-p]:not([disabled])');
    if (pl.length) { const w = pl.find(x => x.dataset.p !== P.ok); if (w && once('place-' + P.q)) { w.click(); return 'g4:place wrong'; } const r = pl.find(x => x.dataset.p === P.ok); if (r) { r.click(); return 'g4:place right'; } }
    return null;
  }
  return null;
})()
