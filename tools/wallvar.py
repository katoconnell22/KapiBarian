import sys,colorsys,numpy as np
from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
for cy in range(0,512,128):
  for cx in range(0,512,32):
    blk=a[cy:cy+128,cx:cx+32,:3]/255; m=blk.reshape(-1,3).mean(0); h,l,s=colorsys.rgb_to_hls(*m)
    if (10/360<h<45/360) and s>0.2 and m.sum()>0.1:
      for y in range(128):
        for x in range(32):
          hh,ll,ss=colorsys.rgb_to_hls(*blk[y,x]); a[cy+y,cx+x,:3]=[c*255 for c in colorsys.hls_to_rgb(36/360,min(.94,0.62+ll*0.42),0.55)]
Image.fromarray(a.clip(0,255).astype('uint8')).save(sys.argv[2]); print('ok')
