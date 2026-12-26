"""Measure the centre path, and separately its projected motion inside each shot."""
from pathlib import Path
import numpy as np
import csv,sys
def run(root,shots,title):
 d=np.vstack([np.loadtxt(f,ndmin=2) for f in sorted(Path(root).glob('[0-9]*.log'))])
 assert np.array_equal(d[:,0],np.arange(3581))
 cuts=np.array([int(r['First']) for r in csv.DictReader(open(shots))])
 world=np.linalg.norm(np.diff(d[:,1:4],axis=0),axis=1)*12
 screen=np.linalg.norm(np.diff(d[:,4:6],axis=0),axis=1)*24/(d[1:,6]+d[:-1,6])
 screen[cuts[1:]-1]=np.nan
 print(title,'distance in diameters',round(world.sum()/24,3),'mean, median and peak per second, projected mean and median excluding cuts')
 changes=d[5:3459,1]-d[4:3458,1]
 print('Forward steps before final drop',sum(changes>0),'of',len(changes),'with negative x steps',sum(changes<0))
 if title=='V3':assert (changes>0).mean()>.95
 for a,b in [(0,3580),(4,3573),(4,240),(240,680),(680,808),(808,1200),(1200,1800),(1800,2520),(2520,2820),(2820,2900),(2900,3059),(3059,3378),(3378,3573)]:
  x,y=world[a:b],screen[a:b];print(a,b,*(round(float(u),3) for u in (x.mean(),np.median(x),x.max(),np.nanmean(y),np.nanmedian(y))))
 if title=='V3':
  assert np.min(world[4:3573])>0 and not world[:4].any() and not world[3573:].any()
  assert np.median(world[4:3573])>13 and world.max()>25
  print('No stopped intervals from f4 to f3573. Smallest displacement in diameters',round(world[4:3573].min()/24,5))
 return world,screen
w,s=run('work/v3-native','shots.csv','V3')
if '--compare' in sys.argv:
 x,y=run('work/v2-native','work/v3/baseline/shots.csv','V2')
 print('Ratios of total distance, median projected speed and mean projected speed',*(round(z,3) for z in [w.sum()/x.sum(),np.nanmedian(s)/np.nanmedian(y),np.nanmean(s)/np.nanmean(y)]))
