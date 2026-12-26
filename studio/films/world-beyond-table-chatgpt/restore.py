"""Put this file with all numbered parts and matching .parts.json. Run python3 restore.py."""
from pathlib import Path
import json,hashlib
for index in sorted(Path(__file__).resolve().parent.glob('The-World-Beyond-the-Table-ChatGPT-V2*.parts.json')):
 r=json.loads(index.read_text())
 assert Path(r['name']).name==r['name'] and r['name'].endswith('.mp4')
 out=index.with_name(r['name'])
 h=hashlib.sha256()
 with out.open('xb') as f:
  for part in r['parts']:
   b=index.with_name(part['name']).read_bytes()
   assert len(b)==part['bytes'] and hashlib.sha256(b).hexdigest()==part['sha256'],part['name']
   h.update(b)
   f.write(b)
 assert out.stat().st_size==r['bytes'] and h.hexdigest()==r['sha256']
 print('Verified',out.name,r['sha256'])
