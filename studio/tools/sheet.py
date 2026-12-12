import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
labels = sys.argv[3].split(",") if len(sys.argv) > 3 else []
fs = sorted(glob.glob(d + "/frame-*.png"))
cols = 5; W, H = 324, 576
rows = (len(fs) + cols - 1) // cols
s = Image.new("RGB", (cols * (W + 4), rows * (H + 4)), "white")
dr = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((W, H))
    x, y = (i % cols) * (W + 4), (i // cols) * (H + 4)
    s.paste(im, (x, y))
    if i < len(labels): dr.rectangle((x, y, x + 60, y + 18), fill="black"); dr.text((x + 3, y + 3), labels[i], fill="yellow")
s.save(out)
