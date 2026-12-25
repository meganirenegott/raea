"""Release kit. Each still is a full native frame with no overlays."""
from pathlib import Path
import subprocess as sp,zipfile,hashlib,json,shutil
p=Path('out')
base='The-World-Beyond-the-Table-ChatGPT'
folder=Path('work/press')
folder.mkdir(exist_ok=True,parents=True)
master=p/(base+'-Master.mp4')
for f,name in [(73,'The-decision'),(322,'Spring'),(789,'The-rescue'),(942,'Skipping-porcelain'),(1138,'The-piano'),(1653,'The-horn'),(2020,'Crossing'),(2188,'One-turn'),(2802,'The-press'),(3020,'Flyover'),(3492,'Return')]:
    out=folder/(f'{f:04}-'+name+'.png')
    sp.run(['ffmpeg','-v','error','-nostdin','-y','-threads','2','-filter_threads','1','-ss',f'{f/24:.7f}','-i',master,'-frames:v','1','-threads','1',out],check=True)
    assert sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height','-of','csv=p=0',out]).strip()==b'1920,1080'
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
