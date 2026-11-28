import sys,glob,base64,json
for root in sys.argv[1:]:
  for f in glob.glob(root+'/**/*.glb',recursive=True):
    json.dump({'glb':base64.b64encode(open(f,'rb').read()).decode()},open(f[:-4]+'.json','w'))
print('ok')
