import asyncio,sys
from playwright.async_api import async_playwright
url=sys.argv[1]; out=sys.argv[2]; js=sys.argv[3] if len(sys.argv)>3 else ''; w=int(sys.argv[4]) if len(sys.argv)>4 else 1280; h=int(sys.argv[5]) if len(sys.argv)>5 else 800
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h})
    logs=[]
    pg.on('console',lambda m: logs.append(m.type+': '+m.text))
    pg.on('pageerror',lambda e: logs.append('PAGEERROR: '+str(e)))
    await pg.goto(url)
    await pg.wait_for_timeout(6000)
    if js:
      for step in js.split('||'):
        r=await pg.evaluate(step); await pg.wait_for_timeout(1800)
        if r is not None: logs.append('EVAL: '+str(r)[:300])
    await pg.screenshot(path=out)
    print('\n'.join(l for l in logs if 'GPU stall' not in l)[:3000])
    await b.close()
asyncio.run(main())
