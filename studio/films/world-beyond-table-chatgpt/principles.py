"""Illustrate twelve animation principles using actual frames of the archival encode."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
import subprocess as sp,os,sys,zipfile
OUT=Path("out")
PRE="The-World-Beyond-the-Table-ChatGPT"
STILLS=Path("work/stills")
STILLS.mkdir(exist_ok=True,parents=True)
pages=[
("The cat decides","Read the changes in the cat while the stripe holds perfectly still.",[
("Appeal",48,75,"A dark face, two bright eyes and a bell frame a single question. The cat tilts its head toward the stripe. The ball needs no face of its own to answer that look."),
("Anticipation",165,219,"The paw reaches just far enough to suggest a swipe. Pulling it back buys a second wait. Once the cat lowers its chest, even a small shift in the hindquarters feels dangerous."),
("Exaggeration",312,325,"The body compresses almost to the table. The foreleg then stretches across the gap in a fraction of a second. The absurd effort makes the tiny object feel important.")]),
("One impact, two stories","Follow the red ball once. Then watch the objects behind it.",[
("Squash and stretch",363,368,"At the first landing the vermilion sphere spreads into a disc. Its two other axes expand as its height contracts, so the same amount of rubber seems to spring back up."),
("Staging",650,794,"The glass has the high ground on the left. The ball turns in a shallow bowl on the right. The diagonal between them is the spoon handle. You can trace the rescue before either object makes contact."),
("Follow-through and overlap",804,811,"The glass drives the handle down. The bowl swings up, the drawer slips and the glass rocks as the ball takes off. The objects recover at different rates, so the launch leaves a visible consequence.")]),
("The house keeps time","A quick trigger can start a movement that lasts for an entire musical phrase.",[
("Secondary action",1110,1126,"The keys dip under the stripe while felt hammers swing down just behind it. The small vertical motion makes the keyboard feel playable and keeps the larger near miss easy to follow."),
("Timing",1438,1483,"An emphatic hit gives way to five dry clicks. The camera locks and the last key sinks. The launch waits for the bass to return at about 61.54 seconds, so the gap feels longer than it is."),
("Arcs",1574,1766,"The ball traces a narrowing spiral inside the horn. As the camera rises, the lip becomes a circle and the path tightens against it. The brass throat slowly becomes the only possible exit.")]),
("An escape and an echo","Look for the same mechanical idea at two different scales.",[
("Straight ahead and pose-to-pose",1990,2078,"The cat’s reach was built around chosen poses. Here each plank gets its own release from the ball’s passing time. Consequences accumulate in sequence, leaving fewer and fewer places to land."),
("Solid drawing and design",2778,2825,"The workshop is a giant version of the spoon. A brass axle separates the cushion from the weight. When the beam tips, the same rigid shape has to work in depth as well as in silhouette."),
("Slow in and slow out",3380,3573,"The last tracking move eases to a stop. The stripe turns through a smaller and smaller angle, overshoots slightly and settles. The final eight pictures leave room to notice the cat’s eyes.")])]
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
