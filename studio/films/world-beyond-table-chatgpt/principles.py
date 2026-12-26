"""Illustrate twelve animation principles using actual frames of the archival encode."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
import subprocess as sp,os,sys,zipfile
OUT=Path("out")
PRE="The-World-Beyond-the-Table-ChatGPT-V3"
STILLS=Path("work/v3/stills")
STILLS.mkdir(exist_ok=True,parents=True)
pages=[
("Two swipes and a way out","The cat expects another turn. The chair changes the rules.",[
("Appeal",0,4,"The cream stripe stands out against the red rubber. The cat looks straight at it, giving us a clear line to follow as the paw crosses the table."),
("Anticipation",23,34,"On the return trip, watch the paw. The cat gathers for the second swipe as the stripe rushes back into reach. This time the ball has a clear path to the edge."),
("Follow-through and overlap",84,100,"A row of hardbacks takes the hit. Each book has its own weight and its own moment to tip. The pages keep moving after the ball has gone on ahead.")]),
("A dangerous shortcut","A soft landing, a borrowed spring and a pond with no bridge.",[
("Squash and stretch",70,74,"The seat gives and the rubber spreads on impact. The stripe draws tight again as the ball leaves the cushion. A few frames are enough to feel the difference between upholstery and wood."),
("Staging",730,794,"From above, we can read the loop inside the bowl. The lower angle brings the rocking glass and the handle together. We get to see the solution just before it happens."),
("Arcs",365,404,"The path over the water rises and falls. Broad pads give each leap a destination. The empty water between them makes a miss feel expensive.")]),
("A house that plays along","Listen for five clicks in the sewing room, then follow the change in scale.",[
("Timing",1448,1467,"The five exposed clicks land on five needles. They are only four or five frames apart. The slightly longer wait for the thimble makes its launch feel bigger."),
("Exaggeration",1695,1710,"A little puppet whale has a fountain with enough force to send the ball into the sky. The joke needs a clear view of the whale before the leap."),
("Secondary action",1863,1877,"The toy engine has a rhythm of its own. Its moving parts let us feel how fast the train is going even while our eyes stay on the cream stripe’s path.")]),
("The long way back","The scenery grows to the scale of the ball. At the table it is a toy again.",[
("Straight ahead and pose-to-pose",1820,1844,"Set the large poses first, from the arrival at the castle to the leap out. Then let the pieces react in sequence as the ball passes them. A small delay makes each impact readable."),
("Solid drawing and design",2268,2311,"Keep an eye on the mast, the hull and the waterline. Their changing angles locate the ball on a three-dimensional boat even as the camera follows it toward the bow."),
("Slow in and slow out",3524,3573,"The last kick gives the ball just enough energy to roll back within reach. The distance it travels shrinks until the stripe comes to rest. The cat opens its eyes.")])]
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
