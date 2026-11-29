"""Generic auto-player: opens a page, taps through loading, dialogue, cards, tutorials and battle prompts,
takes screenshots, and (in English mode) records Thai text that is still on screen + window.__i18nMissing.
usage: python3 drive.py URL TAG [--vp 844x390] [--en] [--touch] [--iters 120] [--every 10] [--dt 700] [--bot file.js]
--bot: JS evaluated every iteration before the generic step (return true to skip the generic step)
"""
import asyncio, sys, json, os, re
from playwright.async_api import async_playwright

ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
OUT = os.environ.get('SHOTS', 'shots')

GENERIC = r"""
(() => {
  const vis = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const click = (el, why) => { el.click(); return why; };
  const ld = q('#loading'); if (ld && ld.classList.contains('ready')) return click(ld, 'loading');
  if (ld) return 'wait-loading';
  // spotlights / tutorials that wait for a tap
  const sp = q('.pb-spot.tap'); if (sp) return click(sp, 'spot');
  const tut = q('#tutor'); if (tut) return click(tut, 'tutor');
  const vt = q('.pb-vtalk'); if (vt) return click(vt, 'vtalk');
  for (const id of ['#livestream']) { const e = q(id); if (e && vis(e)) return click(e, 'overlay ' + id); }
  const vg = q('#pbVgo'); if (vg) return click(vg, 'vgo');
  const rd = q('#pbRead'); if (rd && vis(rd)) return click(rd, 'pbRead');
  // dialogue
  const vn = q('#vn'); if (vn && !vn.classList.contains('hidden')) { const b = vn.querySelector('.box'); return click(b, 'vn'); }
  // modal: prefer green / last button
  const m = q('#modal'); if (m && !m.classList.contains('hidden')) {
    const bs = qa('#modal .mbtns button, #modal button.green, #modal #yes, #modal #spClose, #modal #readDone').filter(vis);
    const g = bs.find(b => b.classList.contains('green')) || bs[bs.length - 1]; if (g) return click(g, 'modal:' + g.textContent.trim().slice(0, 20));
    return 'modal-nobtn';
  }
  const rb = q('#rbook'); if (rb) { const b = [...rb.querySelectorAll('button')].filter(vis).pop(); if (b) return click(b, 'rbook'); }
  const be = q('#badend .be-go'); if (be) return click(be, 'badend');
  // any other big green button on top (case board, item cards, overlays)
  const top = qa('button.green, button.go, .green button, button[id$="Go"], button[id$="go"]').filter(b => vis(b) && !b.disabled && !b.closest('#hud-tr,#menuBtn,#leaveAsk')).find(b => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (e === b || b.contains(e)); });
  if (top) return click(top, 'btn:' + top.textContent.trim().slice(0, 20));
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
  return 'idle';
})()
"""

THAI_ON_SCREEN = r"""
(() => {
  const TH = /[฀-๿]/; const out = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (!t || !TH.test(t)) continue; const p = n.parentElement; if (!p) continue; if (/^(SCRIPT|STYLE)$/.test(p.nodeName)) continue;
    const r = p.getBoundingClientRect(); const cs = getComputedStyle(p); if (!r.width || cs.visibility === 'hidden' || cs.display === 'none') continue;
    let e = p, hid = false; while (e && e !== document.body) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) { hid = true; break; } e = e.parentElement; } if (hid) continue;
    out.add(t.slice(0, 160)); }
  for (const el of document.querySelectorAll('[alt],[title],[aria-label],[placeholder]')) for (const a of ['alt','title','aria-label','placeholder']) { const v = el.getAttribute(a); if (v && TH.test(v)) out.add('@' + a + ': ' + v.slice(0, 120)); }
  return [...out];
})()
"""
ENGLISH_IN_THAI = r"""
(() => {
  const out = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (!t) continue; const p = n.parentElement; if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName)) continue;
    const words = t.match(/[A-Za-z]{3,}/g) || []; if (words.length < 2) continue;
    const cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const r = p.getBoundingClientRect(); if (!r.width) continue;
    out.add(t.slice(0, 160)); }
  return [...out];
})()
"""

async def main():
    a = sys.argv[1:]
    url, tag = a[0], a[1]
    def opt(k, d=None): return a[a.index(k) + 1] if k in a else d
    vp = opt('--vp', '844x390'); W, H = map(int, vp.split('x'))
    en = '--en' in a; touch = '--touch' in a
    iters = int(opt('--iters', '120')); every = int(opt('--every', '10')); dt = int(opt('--dt', '700'))
    bot = open(opt('--bot')).read() if opt('--bot') else None
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}), args=ARGS)
        ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=touch, is_mobile=touch)
        await ctx.add_init_script(f"try{{localStorage.setItem('kapi_lang','{'en' if en else 'th'}');localStorage.setItem('kapi_name','Kapi')}}catch(e){{}}")
        if opt('--init'): await ctx.add_init_script(opt('--init'))
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        await pg.goto(url)
        thai, eng, steps = {}, {}, []
        shot_i = 0
        for i in range(iters):
            await pg.wait_for_timeout(dt)
            try:
                skip = await pg.evaluate(bot) if bot else None
                r = skip if skip else await pg.evaluate(GENERIC)
            except Exception as e:
                r = 'ERR ' + str(e)[:80]
            steps.append(r)
            try:
                if en:
                    for t in await pg.evaluate(THAI_ON_SCREEN): thai.setdefault(t, i)
                else:
                    for t in await pg.evaluate(ENGLISH_IN_THAI): eng.setdefault(t, i)
            except Exception: pass
            if every and i % every == 0:
                await pg.screenshot(path=f'{OUT}/{tag}_{shot_i:02d}.png'); shot_i += 1
        await pg.screenshot(path=f'{OUT}/{tag}_end.png')
        missing = await pg.evaluate('window.__i18nMissing ? [...window.__i18nMissing] : []') if en else []
        res = {'steps': steps, 'errors': errs[:30], 'thai_on_screen': thai, 'missing': missing, 'english_in_thai': eng}
        json.dump(res, open(f'{OUT}/res_{tag}.json', 'w'), ensure_ascii=False, indent=1)
        print(tag, 'last steps:', steps[-6:])
        print('errors:', len(errs)); [print('  ', e[:200]) for e in errs[:8]]
        if en: print('thai on screen:', len(thai), 'missing:', len(missing))
        else: print('english in thai mode:', len(eng))
        await b.close()

asyncio.run(main())
