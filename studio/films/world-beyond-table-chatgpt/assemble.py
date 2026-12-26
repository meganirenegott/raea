import sys,json,subprocess as sp,hashlib
from pathlib import Path
mode=sys.argv[1]
root=Path('work')/('v3-'+mode)
records=[json.loads(a.read_text()) for a in sorted(root.glob('*.json'))]
prior=0
with (root/'list.txt').open('w') as f:
 for r in records:
  assert r['first']==prior
  prior=r['last']+1
  assert hashlib.sha256((root/r['file']).read_bytes()).hexdigest()==r['sha256']
  print("file '"+r['file']+"'",file=f)
assert prior==3581
prefix='The-World-Beyond-the-Table-ChatGPT-V3'
out=Path('out')/(prefix+('-Master.mp4' if mode=='native' else '-Animatic.mp4'))
sp.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',root/'list.txt','-i','media/The Ball at Rest.m4a','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000','-movflags','+faststart',out],check=True)
Path('work','v3-'+mode+'-manifest.json').write_text(json.dumps(records,indent=2)+'\n')
