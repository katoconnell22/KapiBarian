// Static scan: every Thai string literal in the loaded game modules + pages, checked against the English dictionary
// with the same lookup rules the game uses (EXACT, PATTERNS, wrapper peeling, " · " split).
// usage: node scan_i18n.mjs GAME_DIR [--json out.json]
import fs from 'fs';
import path from 'path';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';

const GAME = path.resolve(process.argv[2]);
const outJson = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
// load the real lookup code with LANG forced to en
let src = fs.readFileSync(path.join(GAME, 'i18n.js'), 'utf8');
src = src.replace(/export const LANG = \(\(\) => \{[\s\S]*?\}\)\(\);/, "export const LANG = 'en';").replace("from './i18n_en.js'", `from '${path.join(GAME, 'i18n_en.js')}?v=${Date.now()}'`);
const tmp = path.join('/tmp', 'i18n_node_' + Date.now() + '.mjs'); fs.writeFileSync(tmp, src);
const I = await import(tmp);
const TH = /[฀-๿]/;
const SLOT = '\u0001';

const PAGES = ['index.html', 's1.html', 'bus.html', 's2.html', 'g2.html', 'g3.html', 'g4.html'];
const seen = new Set(); const stack = [...PAGES]; const mods = new Set();
const deps = f => { const s = fs.readFileSync(path.join(GAME, f), 'utf8'); const r = []; for (const m of s.matchAll(/(?:import\s[^'"]*?from\s*|import\s*\(?\s*|src=)['"](\.\/)?([a-z0-9_]+\.js)['"]/gi)) r.push(m[2]); return r; };
while (stack.length) { const f = stack.pop(); for (const d of deps(f)) if (!seen.has(d)) { seen.add(d); stack.push(d); mods.add(d); } }
mods.delete('i18n_en.js'); mods.delete('i18n.js');

const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function segments(s) {
  // split HTML into text nodes + translatable attribute values
  const out = [];
  for (const m of s.matchAll(/\s(?:alt|title|placeholder|aria-label)="([^"]*)"/g)) out.push(m[1]);
  const txt = s.replace(/<[^>]*>/g, '\u0002');
  txt.split('\u0002').forEach(x => out.push(x));
  return out.map(x => decode(x)).filter(x => TH.test(x));
}
function check(seg) {
  const core = seg.trim(); if (!core || !TH.test(core)) return true;
  if (!core.includes(SLOT)) { const r = I.t(core); return !I.missing.has(core) || r !== core; }
  // with slots: try the whole thing with sample values, else each Thai piece on its own
  for (const sample of ['X', '1', 'ยายยูซุ']) { const s2 = core.split(SLOT).join(sample); const before = I.missing.has(s2); const r = I.t(s2); if (r !== s2 && !TH.test(r.replace(/ยายยูซุ/g, ''))) return true; if (!before) I.missing.delete(s2); }
  const pieces = core.split(SLOT).map(x => x.trim()).filter(x => TH.test(x));
  return pieces.every(p => { const r = I.t(p); const ok = r !== p; if (!ok) I.missing.delete(p); return ok; });
}
const report = [];
function add(file, line, kind, text) { report.push({ file, line, kind, text }); }
function scanJS(file, code, lineOff = 0) {
  let ast;
  try { ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowHashBang: true }); }
  catch (e) { console.error('PARSE FAIL', file, e.message); return; }
  walk.full(ast, n => {
    if (n.type === 'Literal' && typeof n.value === 'string' && TH.test(n.value)) {
      for (const sg of segments(n.value)) if (!check(sg)) add(file, n.loc.start.line + lineOff, 'lit', sg.trim());
    } else if (n.type === 'TemplateLiteral') {
      const s = n.quasis.map(q => q.value.cooked ?? q.value.raw).join(SLOT);
      if (!TH.test(s)) return;
      for (const sg of segments(s)) if (!check(sg)) add(file, n.loc.start.line + lineOff, 'tpl', sg.trim().replace(/\u0001/g, '{…}'));
    }
  });
}
for (const f of [...mods].sort()) scanJS(f, fs.readFileSync(path.join(GAME, f), 'utf8'));
for (const p of PAGES) {
  const h = fs.readFileSync(path.join(GAME, p), 'utf8');
  // inline module scripts
  for (const m of h.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)) { const before = h.slice(0, m.index).split('\n').length - 1; if (/importmap/.test(m[0].slice(0, 60))) continue; scanJS(p, m[1], before); }
  const body = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  body.split('\n').forEach((ln, i) => { for (const sg of segments(ln)) if (!check(sg)) add(p, i + 1, 'html', sg.trim()); });
}
// de-dup by text
const byText = new Map();
for (const r of report) { if (!byText.has(r.text)) byText.set(r.text, []); byText.get(r.text).push(`${r.file}:${r.line}`); }
const lines = [...byText.entries()].map(([t, w]) => `${w.slice(0, 3).join(',')}${w.length > 3 ? ' +' + (w.length - 3) : ''}\t${t}`);
console.log(`modules: ${mods.size}, untranslated unique strings: ${byText.size}`);
if (outJson) fs.writeFileSync(outJson, JSON.stringify([...byText.entries()].map(([t, w]) => ({ t, w })), null, 1));
else console.log(lines.join('\n'));
fs.unlinkSync(tmp);
