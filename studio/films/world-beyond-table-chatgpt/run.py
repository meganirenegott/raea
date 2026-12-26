"""Restartable contiguous render chunks. Source frames are 0 based, end exclusive."""
import os,sys,subprocess as sp,time,hashlib,json,concurrent.futures as cf
from pathlib import Path
mode=sys.argv[1]
w=240 if mode=='animatic' else 2560
h=w*9//16
base=Path('work')/('v3-'+mode)
base.mkdir(exist_ok=True)
exe=Path(os.getenv('FILM','work/film'))
def sha(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
rev=sha(exe)
def process(bounds):
 a,b=bounds
 name=f'{a:04d}-{b:04d}'
 video=base/(name+'.mp4')
 record=base/(name+'.json')
 tmp=base/(name+'.temp.mp4')
 log=base/(name+'.log')
 if record.exists() and video.exists() and not os.getenv('REDO'):
  r=json.loads(record.read_text())
  if r['sha256']==sha(video):return
 start=time.time()
 print('rendering',name,flush=True)
 with log.open('wb') as lf:
  videoPipe=sp.Popen([str(exe),str(w),str(a),str(b)],env={**os.environ,'OMP_NUM_THREADS':'1'},stdout=sp.PIPE,stderr=lf)
  ff=['ffmpeg','-nostdin','-v','error','-y','-threads','1','-filter_threads','1','-f','rawvideo','-framerate','24','-pix_fmt','rgb24','-s',f'{w}x{h}','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-c:v','libx264','-preset','veryfast' if w>240 else 'ultrafast','-crf','13' if w>240 else '16','-threads','1','-g','48','-bf','2','-movflags','+faststart',str(tmp)]
  sp.run(ff,stdin=videoPipe.stdout,check=True)
  assert videoPipe.wait()==0
 frames=int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(tmp)]))
 assert frames==b-a and len(log.read_text().splitlines())==frames
 tmp.replace(video)
 data=dict(first=a,last=b-1,frames=frames,elapsed_s=round(time.time()-start,3),started=start,executable=rev,sha256=sha(video),file=video.name)
 record.write_text(json.dumps(data,indent=2)+'\n')
 print('finished',name,data['elapsed_s'],flush=True)
ranges=[(i,min(i+120,3581)) for i in range(0,3581,120)]
if len(sys.argv)>2:ranges=[ranges[int(j)] for j in sys.argv[2:]]
with cf.ThreadPoolExecutor(int(os.getenv('JOBS','6'))) as pool:list(pool.map(process,ranges))
