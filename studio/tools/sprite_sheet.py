"""Contact sheet of generated sprites: python sprite_sheet.py media/px [prefix] out.png
Each sprite is scaled up with hard pixels and labelled; backgrounds (bg_*) get bigger cells."""
import glob, os, sys
from PIL import Image, ImageDraw

src, prefix, out = sys.argv[1], sys.argv[2], sys.argv[3]
fs = sorted(f for f in glob.glob(os.path.join(src, "*.png")) if os.path.basename(f).startswith(prefix) and not os.path.basename(f).startswith("grain"))
if not fs:
    sys.exit(f"no sprites starting with '{prefix}' in {src}")
fs = fs[:240]
big = all(os.path.basename(f).startswith("bg_") for f in fs)
cw, ch = (360, 660) if big else (180, 200)
cols = 6 if big else 10
rows = (len(fs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cw, rows * ch), (40, 32, 44))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGBA")
    k = max(1, min((cw - 10) // im.width, (ch - 30) // im.height))
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    x, y = (i % cols) * cw, (i // cols) * ch
    sheet.paste(im, (x + (cw - im.width) // 2, y + 4), im)
    d.text((x + 4, y + ch - 20), os.path.basename(f)[:-4][:28], fill=(250, 230, 200))
sheet.save(out)
print(f"{len(fs)} sprites -> {out}")
