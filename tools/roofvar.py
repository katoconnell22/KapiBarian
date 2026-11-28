import sys,colorsys,numpy as np
from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
for cy in range(0,512,128):
  for cx in range(0,512,32):
    blk=a[cy:cy+128,cx:cx+32,:3]/255; m=blk.reshape(-1,3).mean(0); h,l,s=colorsys.rgb_to_hls(*m)
    if 0.5<h<0.62 and s>0.25:
      for y in range(128):
        for x in range(32):
          hh,ll,ss=colorsys.rgb_to_hls(*blk[y,x]); a[cy+y,cx+x,:3]=[c*255 for c in colorsys.hls_to_rgb(12/360,min(.85,ll*1.05),0.62)]
Image.fromarray(a.clip(0,255).astype('uint8')).save(sys.argv[2])
