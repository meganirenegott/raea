"""Release kit. Each still is a full native frame with no overlays."""
from pathlib import Path
import subprocess as sp,zipfile,hashlib,json,shutil
p=Path('out')
base='The-World-Beyond-the-Table-ChatGPT-V2'
folder=Path('work/v2/press')
folder.mkdir(exist_ok=True,parents=True)
master=p/(base+'-Master.mp4')
for f,name in [(4, 'First-strike'), (104, 'Double-cross'), (385, 'Pinball'), (798, 'The-rescue'), (906, 'China'), (1147, 'The-piano'), (1648, 'The-horn'), (1959, 'No-turning-back'), (2176, 'Orbit'), (2571, 'Against-the-clock'), (3040, 'Flyover')]:
    out=folder/(f'{f:04}-'+name+'.png')
    sp.run(['ffmpeg','-v','error','-nostdin','-y','-threads','2','-filter_threads','1','-ss',f'{f/24:.7f}','-i',master,'-frames:v','1','-threads','1',out],check=True)
    assert sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height','-of','csv=p=0',out]).strip()==b'2560,1440'
    assert out.stat().st_size>30000
stills=sorted(folder.glob('*.png'))
assert len(stills)==11
press=p/(base+'-Stills.zip')
with zipfile.ZipFile(press,'w',compression=zipfile.ZIP_STORED) as z:
    for f in stills:z.write(f,f.name)
with zipfile.ZipFile(press) as z:assert z.testzip()==None and len(z.namelist())==11
for f,suffix in [('music-captions.srt','-English.srt'),('Publishing.md','-Publishing.md')]:
    new=p/(base+suffix)
    if not new.exists():shutil.copyfile(f,new)
    assert new.read_bytes()==Path(f).read_bytes()
