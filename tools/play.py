import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8765/index.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800})
    logs=[]
    pg.on('pageerror',lambda e: logs.append('PAGEERROR: '+str(e)))
    pg.on('console',lambda m: logs.append(m.type+': '+m.text) if m.type=='error' and 'TUNNEL' not in m.text and '404' not in m.text else None)
    await pg.goto(U); await pg.wait_for_timeout(6000)
    await pg.screenshot(path='/home/claude/p01_title.png')
    async def modal_ok(i=-1):
      await pg.wait_for_selector('#modal:not(.hidden)',timeout=8000)
      btns=await pg.query_selector_all('#modal button[data-i]'); await btns[i].click(); await pg.wait_for_timeout(500)
    async def advance(n=30):
      for _ in range(n):
        vis=await pg.evaluate("!document.querySelector('#dlg').classList.contains('hidden') && !!document.querySelector('#dlgNext')")
        if not vis: return
        await pg.keyboard.press('e'); await pg.wait_for_timeout(250)
    await modal_ok()
    await pg.wait_for_timeout(1200); await pg.screenshot(path='/home/claude/p02_intro.png')
    await advance(); await pg.wait_for_timeout(400)
    await modal_ok(); await pg.wait_for_timeout(800)
    # explore round 1
    for i,id in enumerate(['moji','manao','bingsu','barami']):
      await pg.evaluate(f"__game.talk('{id}')"); await pg.wait_for_timeout(1500)
      if id=='moji':
        await pg.screenshot(path='/home/claude/p03_speech.png')
        await pg.click('#chunkBtn'); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/p04_chunks.png')
      await pg.click('#close'); await pg.wait_for_timeout(300)
    await pg.evaluate("__game.talk('yuzu')"); await pg.wait_for_timeout(800); await advance()
    await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/p05_q1.png')
    await pg.click('.qp'); await pg.wait_for_timeout(600)
    # wrong x3
    for w in ['manao','bingsu','barami']:
      await pg.evaluate(f"__game.talk('{w}')"); await pg.wait_for_timeout(1200)
      await pg.click('#yes'); await pg.wait_for_timeout(1200)
      if w=='manao': await pg.screenshot(path='/home/claude/p06_h1.png')
      await advance(); await pg.wait_for_timeout(600)
    await pg.screenshot(path='/home/claude/p07_h3.png')
    await pg.evaluate("__game.talk('moji')"); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/p08_h3speech.png')
    await pg.click('#yes'); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/p09_compare.png')
    await modal_ok()
    # Q2..Q4 correct
    for a in ['manao','bingsu','barami']:
      await pg.evaluate(f"__game.talk('{a}')"); await pg.wait_for_timeout(700); await pg.click('#yes'); await pg.wait_for_timeout(900)
      await modal_ok()
      if await pg.evaluate("!document.querySelector('#modal').classList.contains('hidden')"):
        if a=='manao': await pg.screenshot(path='/home/claude/p10_card.png')
        await modal_ok()
    # round end modal
    await pg.wait_for_timeout(600); await modal_ok(); await pg.wait_for_timeout(500)
    await pg.screenshot(path='/home/claude/p11_cut.png'); await advance(); await modal_ok()
    for id in ['moji','manao','bingsu','barami']:
      await pg.evaluate(f"__game.talk('{id}')"); await pg.wait_for_timeout(500); await pg.click('#close'); await pg.wait_for_timeout(200)
    await pg.evaluate("__game.talk('yuzu')"); await pg.wait_for_timeout(600); await advance(); await pg.wait_for_timeout(800)
    for a in ['bingsu','manao','moji','bingsu']:
      await pg.evaluate(f"__game.talk('{a}')"); await pg.wait_for_timeout(700); await pg.click('#yes'); await pg.wait_for_timeout(900)
      await modal_ok()
      if await pg.evaluate("!document.querySelector('#modal').classList.contains('hidden')"): await modal_ok()
    # Q9: pick bingsu (wrong) + moji then submit
    for a in ['bingsu','moji']:
      await pg.evaluate(f"__game.talk('{a}')"); await pg.wait_for_timeout(700); await pg.click('#yes'); await pg.wait_for_timeout(700)
    await pg.screenshot(path='/home/claude/p12_q9.png')
    await pg.click('#submitPick'); await pg.wait_for_timeout(900); await advance(); await pg.wait_for_timeout(600)
    await pg.evaluate("__game.talk('barami')"); await pg.wait_for_timeout(700); await pg.click('#yes'); await pg.wait_for_timeout(700)
    await pg.click('#submitPick'); await pg.wait_for_timeout(1200); await modal_ok()
    if await pg.evaluate("!document.querySelector('#modal').classList.contains('hidden')"): await modal_ok()
    await pg.wait_for_timeout(800)
    for _ in range(12):
      await pg.keyboard.press('e'); await pg.wait_for_timeout(350)
      if 'บี๊บ' in (await pg.evaluate("document.querySelector('#dlg .body').innerText")): await pg.wait_for_timeout(900); await pg.screenshot(path='/home/claude/p13_glitch.png'); break
    await advance(); await pg.wait_for_timeout(1000)
    await pg.screenshot(path='/home/claude/p14_report.png')
    print(await pg.evaluate("JSON.stringify(__game.st.log)"))
    print('\n'.join(logs)); await b.close()
asyncio.run(main())
