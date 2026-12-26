from pathlib import Path
import numpy as np,json
m=json.loads(Path('manifest.json').read_text())
data=np.vstack([np.loadtxt(f) for f in sorted(Path('work/v2-native').glob('*.log'))])
p=Path('work/The-World-Beyond-the-Table-ChatGPT-V2-qa.json')
r=json.loads(p.read_text())
xy=np.array([a[-2:] for a in r['picture']['frames']],dtype=float)
uv=(data[:,4:6]*240/2560)-.5
d=np.linalg.norm(xy-uv,axis=1)
u=d/(data[:,6]*240/2560)
print('Largest red component offset relative to projected radius, quantiles and max',np.nanpercentile(u,[50,95,99,100]))
print('Outside radius or undetected',np.where((u>1)|(~np.isfinite(u)))[0][:80])
print('Nearest frames and offsets in milliseconds for selected accents')
for sec in [60.33,60.53,60.72,60.93,61.12,61.533,77.96,87.913,94.513,101.093,117.498,120.828,127.468,130.79,144.067,146.838,147.26]:
 i=round(sec*24)
 print(sec,i,round((i/24-sec)*1000,2),round(u[i],3))
m['ball_tracking']={'median_error_radii':round(float(np.nanmedian(u)),4),'outside_one_radius_or_missing':np.where((u>1)|(~np.isfinite(u)))[0].tolist(),'method':'Largest vermilion component centroid at 240 by 135 compared to native projection'}
m['motion_evidence']=Path('work/v2/kinetics.txt').read_text().splitlines()
m['geometry']=Path('work/v2/geometry.log').read_text().splitlines()
Path('manifest.json').write_text(json.dumps(m,indent=2)+'\n')
