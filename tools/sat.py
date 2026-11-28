import sys,glob,colorsys,numpy as np
from PIL import Image
for f in glob.glob(sys.argv[1]+'/**/Textures/colormap*.png',recursive=True):
  a=np.array(Image.open(f).convert('RGBA')).astype(float)/255
  r,g,b=a[...,0],a[...,1],a[...,2]
  mx=np.max(a[...,:3],axis=2); mn=np.min(a[...,:3],axis=2); l=(mx+mn)/2
  lu=0.299*r+0.587*g+0.114*b
  for c in range(3): a[...,c]=np.clip(lu+(a[...,c]-lu)*1.25,0,1)
  Image.fromarray((a*255).astype('uint8')).save(f)
  print(f)
