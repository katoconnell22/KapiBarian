import sys, colorsys, numpy as np
from PIL import Image
# target palette families (sRGB hex) - purple deliberately absent: villain only
T = {
 'yellow': '#F4B23A', 'orange': '#EC8A3A', 'red': '#D9603B', 'pink': '#F2A7BE',
 'blue': '#3F86A3', 'lightblue': '#BFE6E0', 'teal': '#7FCFC4', 'green': '#8DBF5A',
 'darkgreen': '#3F7A4F', 'brown': '#B8784A', 'skin': '#F3D9B5', 'cream': '#FBF3E4',
 'grey': '#A89C8E', 'dark': '#4A3A30',
}
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
TH={k:colorsys.rgb_to_hls(*hx(v)) for k,v in T.items()}
def family(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r,g,b); d=h*360
    if l>0.93 and s<0.6: return 'cream'
    if s<0.22 or (s<0.35 and 200<d<260):
        return 'dark' if l<0.32 else 'grey'
    if l<0.18: return 'dark'
    if 15<=d<50 and s<0.75 and l>0.72: return 'skin'
    if 12<=d<45 and l<0.5: return 'brown'
    if 15<=d<32 and s<0.6: return 'brown'
    if d<12 or d>=345: return 'red'
    if d<32: return 'orange'
    if d<62: return 'yellow'
    if d<170: return 'darkgreen' if l<0.38 else 'green'
    if d<195: return 'teal'
    if d<245: return 'lightblue' if l>0.72 else 'blue'
    if d<290: return 'blue'          # purple -> river blue
    return 'pink'
def remap(px):
    r,g,b=[c/255 for c in px]
    if r+g+b<0.02: return px
    f=family(r,g,b); th,tl,ts=TH[f]
    h,l,s=colorsys.rgb_to_hls(r,g,b)
    L=l*0.45+tl*0.55; S=s*0.25+ts*0.75
    rr,gg,bb=colorsys.hls_to_rgb(th,L,S)
    return tuple(int(round(c*255)) for c in (rr,gg,bb))

src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA'); a=np.array(im).astype(float)
H,W=a.shape[:2]
for cy in range(0,H,128):
  for cx in range(0,W,32):
    blk=a[cy:cy+128,cx:cx+32,:3]/255
    m=blk.reshape(-1,3).mean(0)
    if m.sum()<0.03: continue
    f=family(*m); th,tl,ts=TH[f]
    mh,ml,ms=colorsys.rgb_to_hls(*m)
    for y in range(blk.shape[0]):
      for x in range(blk.shape[1]):
        h,l,s=colorsys.rgb_to_hls(*blk[y,x])
        L=min(0.97,max(0.05,(ml*0.45+tl*0.55)+(l-ml)*0.8)); S=ms*0.25+ts*0.75
        a[cy+y,cx+x,:3]=[c*255 for c in colorsys.hls_to_rgb(th,L,S)]
Image.fromarray(a.clip(0,255).astype('uint8')).save(dst)
print(dst)
