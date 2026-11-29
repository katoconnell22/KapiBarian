/**
 * KapiBarian playtest tracker (Google Apps Script).
 * The game POSTs one JSON message when a scene ends (status "done") or when a player leaves a scene halfway
 * (status "quit"). This script writes it into 4 tabs of the spreadsheet it is attached to:
 *   Sessions : one row per scene played (who, which scene, how long, how well, help level, time per part)
 *   Answers  : one row per question or task (first try?, misses, hints, seconds)
 *   Events   : every logged event with its time in seconds from the start of the scene (raw data)
 *   Summary  : live tables per player and per scene (formulas, no script needed)
 * Setup: see tracking/README.md. Run setup() once, then deploy as a Web app.
 */

const SCENES = { s1: 'ฉาก 1 สำนักงาน', g1: 'เกม 1 หาข้อมูล', g2: 'เกม 2 เข้าใจ', g3: 'เกม 3 ประเมิน', g4: 'เกม 4 เข้าใจ' };

const HEAD = {
  Sessions: ['received_at', 'status', 'player_id', 'name', 'class', 'scene', 'scene_name', 'lang', 'device', 'test',
    'started', 'total_min', 'outcome', 'help_level', 'tasks', 'first_try', 'first_try_pct', 'misses', 'hints',
    'support_start', 'support_end', 'parts_sec', 'timeline', 'extra'],
  Answers: ['received_at', 'status', 'player_id', 'name', 'class', 'scene', 'item', 'first_try', 'misses', 'hints', 'time_sec', 'detail'],
  Events: ['received_at', 'player_id', 'name', 'scene', 't_sec', 'event', 'data'],
};

function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEAD).forEach(name => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold').setBackground('#FFE08A');
    sh.setFrozenRows(1);
  });
  const sum = ss.getSheetByName('Summary') || ss.insertSheet('Summary');
  sum.clear();
  sum.getRange('A1').setValue('ต่อผู้เล่น (ฉากที่เล่นจบ ไม่นับรอบทดสอบ)').setFontWeight('bold');
  sum.getRange('A2').setFormula('=IFERROR(QUERY(Sessions!A:X,"select C, D, E, count(F), sum(L), sum(O), sum(P), sum(R), sum(S) where B = \'done\' and J = 0 group by C, D, E label count(F) \'scenes_done\', sum(L) \'minutes\', sum(O) \'tasks\', sum(P) \'first_try\', sum(R) \'misses\', sum(S) \'hints\'", 1), "ยังไม่มีข้อมูล")');
  sum.getRange('L1').setValue('ต่อฉาก').setFontWeight('bold');
  sum.getRange('L2').setFormula('=IFERROR(QUERY(Sessions!A:X,"select F, G, count(F), avg(L), avg(Q), avg(R) where B = \'done\' and J = 0 group by F, G label count(F) \'plays\', avg(L) \'avg_minutes\', avg(Q) \'avg_first_try_pct\', avg(R) \'avg_misses\'", 1), "ยังไม่มีข้อมูล")');
  sum.getRange('L12').setValue('ออกกลางคัน (quit) ต่อฉาก').setFontWeight('bold');
  sum.getRange('L13').setFormula('=IFERROR(QUERY(Sessions!A:X,"select F, count(F), avg(L) where B = \'quit\' and J = 0 group by F label count(F) \'quits\', avg(L) \'avg_minutes_before_quit\'", 1), "ยังไม่มีข้อมูล")');
  sum.getRange('L22').setValue('ข้อที่ยากที่สุด (ถูกตั้งแต่ครั้งแรกน้อยที่สุด)').setFontWeight('bold');
  sum.getRange('L23').setFormula('=IFERROR(QUERY(Answers!A:L,"select F, G, count(G), avg(H), avg(I) where B = \'done\' group by F, G order by avg(H) asc label count(G) \'answers\', avg(H) \'first_try_rate\', avg(I) \'avg_misses\'", 1), "ยังไม่มีข้อมูล")');
}

// a quick check that the Web app is live: open its URL in a browser
function doGet() {
  return ContentService.createTextOutput('KapiBarian tracker is running');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const msg = JSON.parse(e.postData.contents);
    write(msg);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    log_('error', String(err), e && e.postData ? e.postData.contents.slice(0, 500) : '');
    return ContentService.createTextOutput('error: ' + err);
  } finally {
    lock.releaseLock();
  }
}

function write(msg) {
  const ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName('Sessions')) setup();
  const E = msg.entry || {}, now = new Date(), ev = E.events || [], R = E.results || [];
  const end = ev.filter(x => x.ev === 'scene_end').pop() || {};
  const items = R.map(r => item_(E.scene, r));
  const firstTry = items.filter(r => r.first_try === 1).length;
  const coach = end.coach || {};
  const supportStart = pick_(end.support0, coach.support0, ev.filter(x => x.ev === 'start').map(x => x.support)[0]);
  const supportEnd = pick_(end.support, coach.support);
  const parts = {};
  ev.filter(x => x.ev === 'part').forEach(x => parts[x.part] = x.s);
  const extra = Object.assign({}, end); delete extra.ev; delete extra.t; delete extra.coach;
  if (coach.caseLog) extra.cases = coach.caseLog.map(c => `${c.name}: tries ${c.tries}, q ${c.q}, ev ${c.ev}`).join(' | ');

  ss.getSheetByName('Sessions').appendRow([
    now, msg.status || 'done', msg.player_id || '', E.name || '', class_(msg), E.scene || '', SCENES[E.scene] || '',
    msg.lang || '', msg.device || '', msg.test ? 1 : 0,
    E.started || '', round_((E.total_s || 0) / 60, 2), end.won === 0 ? 'lost' : msg.status === 'quit' ? 'quit' : 'done',
    pick_(end.level, end.help, ''), items.length, firstTry, items.length ? round_(firstTry / items.length * 100, 0) : '',
    items.reduce((a, r) => a + (r.misses || 0), 0), items.reduce((a, r) => a + (r.hints || 0), 0),
    pick_(supportStart, ''), pick_(supportEnd, ''),
    Object.keys(parts).length ? JSON.stringify(parts) : timeline_(ev, true),
    timeline_(ev, false), JSON.stringify(extra).slice(0, 4000),
  ]);

  const ans = ss.getSheetByName('Answers');
  const rows = items.map(r => [now, msg.status || 'done', msg.player_id || '', E.name || '', class_(msg), E.scene || '',
    r.id, r.first_try, r.misses, r.hints, r.time, JSON.stringify(r.raw).slice(0, 2000)]);
  if (rows.length) ans.getRange(ans.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);

  const evs = ss.getSheetByName('Events');
  const erows = ev.map(x => { const d = Object.assign({}, x); delete d.ev; delete d.t; return [now, msg.player_id || '', E.name || '', E.scene || '', x.t, x.ev, JSON.stringify(d).slice(0, 1000)]; });
  if (erows.length) evs.getRange(evs.getLastRow() + 1, 1, erows.length, erows[0].length).setValues(erows);
}

// every game stores its results a little differently: turn each one into the same shape
function item_(scene, r) {
  const id = r.q || r.case || r.id || (r.page != null ? 'page ' + r.page : '') || '';
  // 29 Nov: always a number. Game 1 used to send "wrong" as the names it picked ("barami"), which became "barami0".
  let misses = r.misses != null ? num_(r.misses)
    : r.attempts != null ? Math.max(0, (+r.attempts || 0) - 1)
    : r.wrong != null ? num_(r.wrong) + num_(r.wrong_skill)
    : 0;
  if (scene === 'g3' && r.tries > 1) misses += r.tries - 1;   // a wrong stamp (the case restarts) counts too
  const first = r.first_try != null ? (r.first_try ? 1 : 0) : misses === 0 ? 1 : 0;
  return { id: String(id), first_try: scene === 'g3' ? (misses === 0 ? 1 : 0) : first, misses, hints: r.hints || r.help || 0, time: r.time_s != null ? r.time_s : '', raw: r };
}

// for scenes without "part" events: the first time each kind of event happened, e.g. "q_start 12.3 · board_start 80.1"
function timeline_(ev, firstOnly) {
  const seen = {}, out = [];
  ev.forEach(x => { if (firstOnly && seen[x.ev]) return; seen[x.ev] = 1; out.push(`${x.ev} ${x.t}`); });
  return out.join(' · ').slice(0, firstOnly ? 1000 : 4000);
}

// a count from whatever a game sent: a number, "a|b" (one per name), or { part: n } (added up)
function num_(v) {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'object') return sum_(v);
  const n = Number(v); if (!isNaN(n)) return n;
  return String(v).split('|').filter(String).length;
}
function pick_() { for (let i = 0; i < arguments.length; i++) if (arguments[i] !== undefined && arguments[i] !== null) return arguments[i]; return ''; }
function sum_(o) { return Object.keys(o).reduce((a, k) => a + (+o[k] || 0), 0); }
// the class code: from the message, else from the entry (older game versions), else blank
function class_(msg) { return msg.class || (msg.entry && msg.entry.class) || ''; }
function round_(x, d) { const p = Math.pow(10, d); return Math.round(x * p) / p; }
function log_(kind, a, b) {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('Errors') || ss.insertSheet('Errors');
  sh.appendRow([new Date(), kind, a, b]);
}

// try it from the editor: Run > testWrite, then look at the tabs
function testWrite() {
  write({ status: 'done', player_id: 'test', class: 'TEST', lang: 'th', device: 'editor', test: 1, entry: {
    scene: 'g1', name: 'ทดสอบ', started: new Date().toISOString(), total_s: 600,
    events: [{ ev: 'start', t: 0 }, { ev: 'scene_end', t: 600, level: 2, board: 'mid' }],
    results: [{ q: 'Q2', round: 1, first_try: 0, attempts: 2, misses: 1, wrong_who: 'barami', hints: 1, time_s: 50 }, { q: 'B4', round: 2, first_try: 1, attempts: 1, misses: 0, hints: 0, time_s: 30 }] } });
  write({ status: 'done', player_id: 'test', class: 'TEST', lang: 'th', device: 'editor', test: 1, entry: {
    scene: 'g4', name: 'ทดสอบ', started: new Date().toISOString(), total_s: 300,
    events: [{ ev: 'start', t: 0, support: 1 }, { ev: 'part', t: 120, part: 'story', s: 120 }, { ev: 'scene_end', t: 300, won: 1, level: 2, support0: 1, support: 0 }],
    results: [{ id: 'note_gp', misses: 0, first_try: 1, time_s: 40 }, { id: 'ai1', misses: 1, first_try: 0, time_s: 25 }] } });
}
