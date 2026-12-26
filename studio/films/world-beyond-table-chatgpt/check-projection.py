from pathlib import Path
import numpy as np
data=np.loadtxt('work/v3/reference.txt')
q=np.vstack([np.loadtxt(f,ndmin=2) for f in sorted(Path('work/v3-native').glob('*.log')) if f.stat().st_size])
d=np.abs(q[:,:7]-data[q[:,0].astype(int),:7])
print(len(q),'differences in world and image',d.max(axis=0))
idx=np.where(d.max(axis=1)>.05)[0]
print(len(idx),'outside tolerances',q[idx[:12],0])
if len(idx): print(q[idx[0],:7],data[int(q[idx[0],0]),:7])
assert q.shape==(3581,9) and not len(idx)
