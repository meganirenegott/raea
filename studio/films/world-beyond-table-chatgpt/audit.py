"""Check physical projection, coverage, chunk joins and verification results."""
from pathlib import Path
import math,json,csv,hashlib,subprocess as sp
from datetime import datetime,timezone
root=Path('work/v3-native')
base='The-World-Beyond-the-Table-ChatGPT-V3'
data=json.loads(Path("work/v3-native-manifest.json").read_text())
assert len(data)==30
metrics=[]
for i,e in enumerate(data):
    p=root/e['file']
    assert p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==e['sha256']
    assert i*120==e['first'] and e['last']==min(119+i*120,3580)
    rows=p.with_suffix('.log').read_text().splitlines()
    assert len(rows)==e['frames']
    for row in rows:
        f,x,y,z,sx,sy,r,n,tri=map(float,row.split())
        assert f==len(metrics)
        assert min(sx,2560-sx,sy,1440-sy)>r
        metrics.append((int(f),n/(r*r*math.pi),n,tri,math.sqrt(x*x+(y-1)**2+z*z)))
assert len(metrics)==3581
assert min(r[1] for r in metrics)>.70
assert all(r[4]==0 for r in metrics[:5]) and len(set(r[4] for r in metrics[3573:]))==1
shots=list(csv.DictReader(open('shots.csv')))
cues=list(csv.reader(open('timing.csv')))[1:]
assert [n for row in shots for n in range(int(row['First']),int(row['Last'])+1)]==list(range(3581))
assert [n for row in cues for n in range(int(row[0]),int(row[1])+1)]==list(range(3581))
assert len(cues)==99 and len(shots)==104
cuts=set(int(r['First']) for r in shots)
first=min(r['started'] for r in data)
end=max(r['started']+r['elapsed_s'] for r in data)
report=dict(frames=len(metrics),shots=len(shots),cues=len(cues),start_utc=datetime.fromtimestamp(first,timezone.utc).isoformat(),end_utc=datetime.fromtimestamp(end,timezone.utc).isoformat(),render_span_seconds=round(end-first,2),
            selected_chunk_seconds=round(sum(r["elapsed_s"] for r in data),2),all_centers_inside_with_radius=True,
            minimum_visible_ball_pixels=int(min(r[2] for r in metrics)),peak_triangles=int(max(r[3] for r in metrics)),
            weakest_disc_ratios=[(f,round(r,4)) for f,r,*_ in sorted(metrics,key=lambda r:r[1])[:8]])
summary=[]
for version in ['','-Master','-Preview']:
    d=json.loads(Path('work',base+version+'-qa.json').read_text())
    assert d['technical_pass'] and d['picture']['decoded_frames']==3581
    assert d['sha256']==hashlib.sha256(Path('out',d['file']).read_bytes()).hexdigest()
    fr=d['picture'].pop('frames')
    region=d['picture'].pop('projected_region',[])
    if region:
        assert len(region)==len(fr)
        d['picture']['projected_region_check']=dict(min_vermilion_fraction=min(t[0] for t in region),
            worst_relative_centroid_offset=max(t[1] for t in region), checked=len(region),
            method='Vermilion mask within projected radius at 240 by 135')
        print('Local mask',d['picture']['projected_region_check'])
        assert min(t[0] for t in region)>.08 and max(t[1] for t in region)<.85
    assert not d['picture']['review_ranges']['blank_or_near_uniform']
    joins=[(i,fr[i][2],i in cuts) for i in range(120,3581,120)]
    d['joins']=joins
    d['biggest_non_cut_changes']=sorted(((i,row[2]) for i,row in enumerate(fr) if i not in cuts),key=lambda p:-p[1])[:10]
    print(d['file'], d['warnings'],sorted(joins,key=lambda v:-v[1])[:4], d['biggest_non_cut_changes'][:6])
    d.pop('audio_windows')
    summary.append(d)
    if version=='':
        # High-contrast lateral travel through the greenhouse can exceed the review trigger.
        # Compare any such transition with adjacent movements in the same shot.
        for i,change,is_cut in joins:
            if is_cut or change<38:continue
            neighborhood=[fr[j][2] for j in range(i-4,i+5) if j!=i and j not in cuts]
            d.setdefault('high_change_joins',[]).append([i,change,neighborhood])
            assert change<=max(neighborhood) and change<1.4*sorted(neighborhood)[len(neighborhood)//2]
            print('Join in rapid movement',i,change,neighborhood)
report['captions']=int(sp.check_output(['ffprobe','-v','error','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0','music-captions.srt']))
assert report['captions']==29
print(json.dumps(report,indent=2))
report['release']=summary
report['chunks']=data
Path('manifest.json').write_text(json.dumps(report,indent=2)+'\n')
