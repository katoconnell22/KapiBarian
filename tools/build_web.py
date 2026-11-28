"""Rebuild web_build/ from game/: copy pages, scripts, css and the JSON-wrapped models (no .glb), swap the importmap to the CDN.
Usage: python3 tools/build_web.py"""
import os, re, shutil
SRC, DST = 'game', 'web_build'
PAGES = ['index.html', 's1.html', 'bus.html', 's2.html', 'g2.html', 'g3.html', 'g4.html']
CDN = '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>'
if os.path.isdir(DST): shutil.rmtree(DST)
os.makedirs(DST)
for f in os.listdir(SRC):
    p = os.path.join(SRC, f)
    if f.endswith('.js') or f.endswith('.css'): shutil.copy(p, DST)
for f in PAGES:
    s = open(os.path.join(SRC, f), encoding='utf-8').read()
    s = re.sub(r'<script type="importmap">.*?</script>', CDN, s)
    open(os.path.join(DST, f), 'w', encoding='utf-8').write(s)
for root, _, files in os.walk(os.path.join(SRC, 'assets')):
    for f in files:
        if f.endswith('.glb'): continue
        rel = os.path.relpath(os.path.join(root, f), SRC)
        os.makedirs(os.path.join(DST, os.path.dirname(rel)), exist_ok=True)
        shutil.copy(os.path.join(SRC, rel), os.path.join(DST, rel))
print('built', DST)
