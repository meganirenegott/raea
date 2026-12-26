"""Illustrate twelve animation principles using actual frames of the archival encode."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
import subprocess as sp,os,sys,zipfile
OUT=Path("out")
PRE="The-World-Beyond-the-Table-ChatGPT-V2"
STILLS=Path("work/v2/stills")
STILLS.mkdir(exist_ok=True,parents=True)
pages=[
("The sixth swipe","The ball comes back five times. Watch how the cat gets ready for the next return.",[
("Appeal",0,4,"The bright band and the cat’s eyes sit along the same diagonal. Four frames are enough to put the paw within reach. The face belongs to the cat, but our attention goes to the ball."),
("Anticipation",79,84,"Follow the incoming stripe past the nearest bell. The paw has to load before the ball arrives. Their meeting sends the ball along a different side of the triangle."),
("Exaggeration",320,325,"The cat reaches across the gap in the last few frames. All that effort for a tiny rubber ball makes the sixth swipe funny. This time there is no answering bell.")]),
("A kitchen in motion","Follow the ball once. Then watch the objects behind it.",[
("Squash and stretch",345,348,"The roller flattens the ball on contact. Its sides spread to keep its volume constant, then draw back together on the way up. The next landing is just ten frames away."),
("Staging",694,794,"From above, the bowl gives the ball a circular path. From the side, the glass and the handle line up. The change of view lets us see the rescue coming."),
("Follow-through and overlap",804,811,"The glass drives the handle down. The bowl rises, the drawer slips and the glass rocks as the ball takes off. Each object finishes moving at a different time.")]),
("The house keeps time","Listen for the five clicks in the gap before the horn.",[
("Secondary action",1110,1126,"The keys dip under the stripe while felt hammers chase it. Their smaller movements tell us which notes the ball has just played."),
("Timing",1448,1477,"Five clicks divide the last sprint into short hops. The longer phrase starts again at about 61.54 seconds. That is the moment the ball is free to leave the keyboard."),
("Arcs",1574,1766,"Inside the horn the stripe keeps its pace while the radius contracts. Each revolution takes less time. As the view tips over the lip, the brass throat becomes the only way out.")]),
("An escape and an echo","Watch a kitchen trick return at the scale of a workshop.",[
("Straight ahead and pose-to-pose",1959,2078,"The cat’s reaches rely on selected poses. Each slat of the bridge instead gets a release time as the ball passes. The consequences accumulate behind the stripe, one plank at a time."),
("Solid drawing and design",2818,2824,"The workshop is a giant version of the spoon. A brass axle separates the cushion from the weight. As the beam tips, its two ends must stay connected in perspective."),
("Slow in and slow out",3524,3573,"The last soft kick brings the ball off its spiral. Its remaining travel shrinks with each frame until the stripe comes home. The final eight pictures give the eye time to catch up.")])]
def tc(f):return f"{f//1440:02}:{f//24%60:02}:{f%24:02}"
def export(frames):
  for f in frames:
    out=STILLS/f"{f:04}.jpg"
    sp.run(['ffmpeg','-y','-nostdin','-threads','1','-filter_threads','1','-v','error','-ss',f'{f/24:.7f}','-i',OUT/(PRE+'-Master.mp4'),'-map','0:v:0','-frames:v','1','-vf','scale=800:450:flags=lanczos','-q:v','2',out],check=True)
    assert out.stat().st_size>4000
fontroot=Path(os.getenv('FONT_ROOT','/usr/share/fonts/truetype/artifacts'))
for code,path in [('D','playfair-display/PlayfairDisplay_700Bold.ttf'),('R','ibm-plex-sans/IBMPlexSans_400Regular.ttf'),('B','ibm-plex-sans/IBMPlexSans_700Bold.ttf')]:
 pdfmetrics.registerFont(TTFont(code,str(fontroot/path)))
frames=[f for _,_,items in pages for _,a,b,_ in items for f in (a,b)]
assert len(frames)==len(set(frames))==24
if '--test' not in sys.argv:export(frames)
d=canvas.Canvas('work/design.pdf' if '--test' in sys.argv else str(OUT/(PRE+'-Principles.pdf')),pagesize=(864,589))
d.setTitle('The World Beyond the Table  |  Twelve principles of animation')
d.setAuthor('The World Beyond the Table')
ink='#153539';rust='#B53319';muted='#365758';sand='#F9F3E6';rule='#CBBFAA'
def text(x,y,string,font='R',size=12,color=ink):
 d.setFont(font,size);d.setFillColor(HexColor(color));d.drawString(x,589-y,string)
def line(y):
 d.setLineWidth(.7);d.setStrokeColor(HexColor(rule));d.line(34,589-y,830,589-y)
for ix,(title,sub,items) in enumerate(pages):
 d.setFillColor(HexColor(sand));d.rect(0,0,864,589,fill=1,stroke=0)
 d.setFillColor(HexColor(rust));d.circle(40,559,5.5,fill=1,stroke=0)
 text(55,33,'THE WORLD BEYOND THE TABLE     /     TWELVE PRINCIPLES OF ANIMATION','B',10,muted)
 text(779,33,f'0{ix+1}   /   04','B',11,rust)
 text(33,75,title,'D',32)
 text(35,99,sub,'R',13,muted)
 for j,(name,a,b,blurb) in enumerate(items):
  y=117+j*143
  line(y)
  for k,f in enumerate((a,b)):
    x=34+190*k
    d.drawImage(str('work/candidates.jpg' if '--test' in sys.argv else STILLS/f'{f:04}.jpg'),x,589-y-115.5,width=184,height=103.5)
    text(x,y+130,tc(f),'B',10.2,muted)
    text(x+120,y+130,f'Frame {f}','R',10.2,muted)
  text(427,y+34,f'{3*ix+j+1:02}','B',14,rust);text(458,y+34,name,'D',18)
  assert pdfmetrics.stringWidth(name,'D',18)<372
  lines=[];s=''
  for word in blurb.split():
    test=(s+' '+word).strip()
    if pdfmetrics.stringWidth(test,'R',13)>397:lines.append(s);s=word
    else:s=test
  lines.append(s);assert len(lines)<=5
  for n,l in enumerate(lines):text(427,y+57+n*16.6,l,'R',13)
 line(547)
 text(34,569,'Each pair shows two frames from the finished film.','R',10.5,muted)
 text(533,569,'Minutes  /  seconds  /  frames     •     24 frames per second','B',10.3,muted)
 d.showPage()
d.save()
