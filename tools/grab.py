import asyncio,base64,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1600,'height':900}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(sys.argv[1]); await pg.wait_for_function('window.__png',timeout=60000)
    d=await pg.evaluate('window.__png'); open(sys.argv[2],'wb').write(base64.b64decode(d.split(',')[1])); print('saved',errs); await b.close()
asyncio.run(main())
