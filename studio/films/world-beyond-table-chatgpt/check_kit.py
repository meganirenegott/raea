"""Read back the release kit. Run after extras.py and the optional guide."""
import re
import subprocess as sp
import zipfile
from pathlib import Path

import fitz
from PIL import Image

prefix = 'The-World-Beyond-the-Table-ChatGPT-V3'
press = sorted(Path('work/v3/press').glob('*.png'))
assert len(press) == 11
thumb = Path('out',prefix+'-Thumbnail.png')
assert thumb.stat().st_size < 2_000_000
for f in press + [thumb]:
    with Image.open(f) as im:
        assert im.size == ((1440,810) if f == thumb else (2560,1440))
        im.verify()
with zipfile.ZipFile(Path('out',prefix+'-Stills.zip')) as package:
    assert sorted(package.namelist()) == [f.name for f in press]
    assert all(package.read(f.name) == f.read_bytes() for f in press)
print('11 full-size stills, ZIP and thumbnail passed')

with fitz.open(Path('out',prefix+'-Principles.pdf')) as doc:
    assert len(doc) == 4
    for i,page in enumerate(doc):
        text = page.get_text()
        assert text.count('Frame ') == len(page.get_images()) == 6
        assert all(term in text for term in ['Minutes','TWELVE PRINCIPLES','second'])
        for x,y,r,b,*_ in page.get_text('blocks'):
            assert x>10 and y>5 and r<858 and b<589
        page.get_pixmap(matrix=fitz.Matrix(.8,.8)).save('work/v3/book-%s.png'%i)
print('4 pages and 24 timecoded images passed')

def timestamp(text):
    h,m,s,ms = [int(i) for i in re.split('[:,]',text)]
    return ((h*60+m)*60+s)*1000+ms

captions = Path('out',prefix+'-English.srt').read_text()
assert captions == Path('music-captions.srt').read_text()
cues = captions.strip().split('\n\n')
assert len(cues) == 29
last = 0
for n, block in enumerate(cues,1):
    index,timing,*lines = block.splitlines()
    start,end = map(timestamp,timing.split(' --> '))
    assert last <= start < end <= 149213 and int(index)==n and 1<=len(lines)<=2
    last = end
assert Path('out',prefix+'-Publishing.md').read_bytes() == Path('Publishing.md').read_bytes()
print('29 non-overlapping captions and publishing copy passed')

audio = set()
for suffix in ['','-Master','-Preview','-Screening']:
    mp4 = Path('out',prefix+suffix+'.mp4')
    if not mp4.exists() and suffix=='-Screening':
        continue
    audio.add(sp.check_output(['ffmpeg','-v','error','-i',mp4,'-map','0:a',
                               '-c','copy','-f','hash','-hash','sha256','-']))
assert len(audio)==1
print('Shared AAC media hash', audio.pop().decode().strip())
