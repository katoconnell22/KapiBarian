import sys,glob
from pygltflib import GLTF2, BufferFormat
for root in sys.argv[1:]:
  for f in glob.glob(root+'/**/*.glb',recursive=True):
    g=GLTF2().load(f); g.convert_buffers(BufferFormat.DATAURI)
    out=f[:-4]+'.json'; g.save_json(out)
print('done')
