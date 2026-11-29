"""Add English lines to game/i18n_en.js. usage: python3 add_i18n.py FILE.json
FILE.json: {"exact": {thai: english}, "patterns": [[thai, english], ...]}
Keys that already exist are skipped (and reported). New entries go at the end of EXACT / PATTERNS under a dated comment."""
import json, sys, re
import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'i18n_en.js')
src = open(P, encoding='utf8').read()
add = json.load(open(sys.argv[1], encoding='utf8'))
tag = add.get('tag', '29 Nov playtest round')

# existing keys (exact): parse the EXACT block with a JS-ish regex on "key": lines
ex_start = src.index('export const EXACT = {')
ex_end = src.index('\n};', ex_start)
exact_block = src[ex_start:ex_end]
pat_start = src.index('export const PATTERNS = [')
pat_end = src.rindex('];')

import subprocess
keys = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{EXACT, PATTERNS}} from '{P}?{len(src)}'; console.log(JSON.stringify({{e: Object.keys(EXACT), p: PATTERNS.map(x => x[0])}}))"], capture_output=True, text=True, check=True).stdout)
have_e, have_p = set(keys['e']), set(keys['p'])

def js(s): return json.dumps(s, ensure_ascii=False)
new_e = [(k, v) for k, v in add.get('exact', {}).items() if k not in have_e]
skip_e = [k for k in add.get('exact', {}) if k in have_e]
new_p = [(k, v) for k, v in add.get('patterns', []) if k not in have_p]
skip_p = [k for k, v in add.get('patterns', []) if k in have_p]
for k, v in new_e + new_p:
    assert re.search('[฀-๿]', k), ('no thai in key', k)
    assert not re.search('[฀-๿]', v), ('thai left in english', k, v)
if new_e:
    block = '\n  /* ' + tag + ' */\n' + ''.join(f'  {js(k)}: {js(v)},\n' for k, v in new_e)
    src = src[:ex_end] + ('' if src[:ex_end].rstrip().endswith(',') else ',') + block.rstrip(',\n') + src[ex_end:]
if new_p:
    pat_end = src.rindex('];')
    body = src[:pat_end].rstrip()
    block = ',\n/* ' + tag + ' */\n' + ',\n'.join(f'[{js(k)}, {js(v)}]' for k, v in new_p) + '\n'
    src = body + block + src[pat_end:]
open(P, 'w', encoding='utf8').write(src)
print(f'added exact {len(new_e)}, patterns {len(new_p)}; skipped existing exact {len(skip_e)}, patterns {len(skip_p)}')
for k in skip_e: print('  exists:', k[:80])
for k in skip_p: print('  exists(p):', k[:80])
