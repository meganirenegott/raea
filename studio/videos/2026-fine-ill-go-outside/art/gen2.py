# Textures for "Fine, I'll Go Outside". The world itself is drawn live in SVG and CSS (lib.tsx, cast.tsx);
# this only bakes the bitmaps a browser-ish renderer is slow at: film grain, a halftone screen, glitter.
# Run: python -I art/gen2.py OUT_DIR
import json, os, sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
g = np.random.default_rng(7)

# grain0-3: light photocopy grain, two frames each
for i in range(4):
    n = g.normal(0, 1, (480, 270))
    a = np.clip(np.abs(n) * 16, 0, 50).astype(np.uint8)
    v = np.where(n > 0, 255, 0).astype(np.uint8)
    Image.fromarray(np.stack([v, v, v, a], -1), "RGBA").save(os.path.join(OUT, f"grain{i}.png"))

# halftone: a screen of dots for comic/meme panels (tile 64 px)
y, x = np.mgrid[0:64, 0:64]
d = np.hypot((x % 16) - 8, (y % 16) - 8)
a = np.where(d < 4.5, 255, 0).astype(np.uint8)
Image.fromarray(np.stack([np.zeros_like(a)] * 3 + [a], -1), "RGBA").save(os.path.join(OUT, "halftone.png"))

# glitter: sparse sparkles on transparent (tile 270 x 480, drawn at 4x)
gl = np.zeros((480, 270, 4), np.uint8)
for _ in range(260):
    px, py = g.integers(0, 270), g.integers(0, 480)
    c = [(255, 255, 255), (255, 230, 120), (255, 140, 230), (140, 255, 255)][g.integers(0, 4)]
    gl[py, px] = (*c, 255)
    if g.random() < 0.3:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= px + dx < 270 and 0 <= py + dy < 480:
                gl[py + dy, px + dx] = (*c, 150)
Image.fromarray(gl, "RGBA").save(os.path.join(OUT, "glitter.png"))

json.dump({"sprites": {}}, open(os.path.join(OUT, "manifest.json"), "w"))
print("grain0-3, halftone, glitter")
