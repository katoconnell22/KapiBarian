import sys,colorsys,numpy as np
from PIL import Image
src,dst,target=sys.argv[1],sys.argv[2],sys.argv[3]
th={'orange':(28/360,0.78),'red':(12/360,0.68),'yellow':(40/360,0.85)}[target]
a=np.array(Image.open(src).convert('RGBA')).astype(float)
H,W=a.shape[:2]
for cy in range(0,H,128):
  for cx in range(0,W,32):
    blk=a[cy:cy+128,cx:cx+32,:3]/255; m=blk.reshape(-1,3).mean(0)
    h,l,s=colorsys.rgb_to_hls(*m)
    if 70/360<h<170/360 and s>0.2:
      for y in range(blk.shape[0]):
        for x in range(blk.shape[1]):
          hh,ll,ss=colorsys.rgb_to_hls(*blk[y,x])
          a[cy+y,cx+x,:3]=[c*255 for c in colorsys.hls_to_rgb(th[0],min(.9,ll*1.02),th[1])]
Image.fromarray(a.clip(0,255).astype('uint8')).save(dst); print(dst)
