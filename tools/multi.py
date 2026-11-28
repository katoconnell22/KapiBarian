import asyncio,sys,json
from playwright.async_api import async_playwright
url=sys.argv[1]; steps=json.load(open(sys.argv[2]))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    import os
    pg=await b.new_page(viewport={'width':int(os.environ.get('VW',1280)),'height':int(os.environ.get('VH',800))})
    logs=[]
    pg.on('console',lambda m: logs.append(m.type+': '+m.text) if 'TUNNEL' not in m.text and '404' not in m.text else None)
    pg.on('pageerror',lambda e: logs.append('PAGEERROR: '+str(e)))
    await pg.goto(url); await pg.wait_for_timeout(6000)
    for s in steps:
      if 'js' in s:
        r=await pg.evaluate(s['js'])
        if r is not None: logs.append('EVAL: '+str(r)[:400])
      if 'click' in s: await pg.click(s['click'])
      if 'key' in s: await pg.keyboard.press(s['key'])
      await pg.wait_for_timeout(s.get('wait',1500))
      if 'shot' in s: await pg.screenshot(path=s['shot'])
    print('\n'.join(logs)[:4000]); await b.close()
asyncio.run(main())
