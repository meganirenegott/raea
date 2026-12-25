import csv
from pathlib import Path
data=list(csv.DictReader(open('cues.tsv'),delimiter='|'))
frames=[round(float(d['second'])*24) for d in data]
assert frames==sorted(set(frames)) and frames[0]==0 and frames[-1]==3573
assert len(set(d['name'] for d in data))==len(frames)
Path('work/cues.h').write_text(''.join('constexpr float %s=%d/24.f;\n'%(d['name'],f) for d,f in zip(data,frames)))
with open('timing.csv','w',newline='') as out:
 w=csv.writer(out)
 w.writerow(['Start frame','Last frame',*data[0]])
 for i,d in enumerate(data):w.writerow([frames[i],(frames+[3581])[i+1]-1,*d.values()])
