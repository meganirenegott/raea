"""Split into private transport parts, then verify via restore.py before uploading."""
from pathlib import Path
import hashlib,json,sys
for arg in sys.argv[1:]:
 p=Path(arg)
 r=dict(name=p.name,bytes=p.stat().st_size,parts=[])
 with p.open('rb') as f:
  h=hashlib.sha256()
  while block:=f.read(86*1024**2):
   out=p.with_name(p.name+'.part%02d'%(len(r['parts'])+1))
   out.write_bytes(block)
   h.update(block)
   r["parts"].append(dict(name=out.name,bytes=len(block),sha256=hashlib.sha256(block).hexdigest()))
 r['sha256']=h.hexdigest()
 p.with_suffix(".parts.json").write_text(json.dumps(r,indent=2)+'\n')
