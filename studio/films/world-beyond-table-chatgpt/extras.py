"""Release kit. Each still is a full native frame with no overlays."""
from pathlib import Path
import subprocess as sp,zipfile,hashlib,json,shutil
p=Path('out')
base='The-World-Beyond-the-Table-ChatGPT-V3'
folder=Path('work/v3/press')
folder.mkdir(exist_ok=True,parents=True)
master=p/(base+'-Master.mp4')
for f,name in [(4, 'The-swipe'), (99, 'Library'), (299, 'Flytrap'), (404, 'Lily-pond'), (797, 'The-rescue'), (1453, 'Needles'), (1698, 'Puppet-whale'), (1950, 'Dinosaur'), (2147, 'Rocket'), (2274, 'Under-sail'), (3079, 'Silk-mobile')]:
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
