# Bitmaps for "Fine, I'll Go Outside (Fever Dream)": the things a DOM renderer is slow at or can't do.
#   grain0-3     photocopier speckle (xerox zine)
#   scan         CRT scanlines (tile)
#   melt0-7      the melting checkerboard floor, in perspective, breathing (a loop of 8)
#   sky0-3       an ordered-dither (Bayer) vaporwave sky with drifting cloud banks (a loop of 4, pixelated)
#   marble       pink and teal marble for busts, plinths and columns
#   blocks       tumbling-blocks impossible-cube tessellation
#   paper        photocopied zine paper with fold marks
# Run: python -I art/gen2.py OUT_DIR
import json, os, sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
R = np.random.default_rng(11)
save = lambda a, n: Image.fromarray(a).save(os.path.join(OUT, n + ".png"))

def noise(h, w, scale, seed):
    g = np.random.default_rng(seed)
    gh, gw = h // scale + 2, w // scale + 2
    base = g.random((gh, gw))
    img = Image.fromarray((base * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(img).astype(np.float32) / 255

def fbm(h, w, seed, octaves=5, s0=128):
    out = np.zeros((h, w), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        out += noise(h, w, max(2, s0 >> o), seed + o) * amp; tot += amp; amp *= 0.5
    return out / tot

# grain: hard xerox speckle, transparent
for i in range(4):
    n = R.random((480, 270))
    a = np.where(n > 0.93, 90, np.where(n < 0.03, 70, 0)).astype(np.uint8)
    v = np.where(n > 0.5, 0, 255).astype(np.uint8)
    save(np.stack([v, v, v, a], -1), f"grain{i}")

# scanlines (4 px period)
s = np.zeros((4, 4, 4), np.uint8); s[2:, :, 3] = 60
save(s, "scan")

# melting checker floor in perspective (540 x 700), 8 frames
H, W = 700, 540
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
hor = 0.0
for f in range(8):
    ph = f / 8 * 2 * np.pi
    z = 60.0 / (yy / H + 0.04)                  # depth
    u = (xx - W / 2) / W * z * 0.9
    v = z
    u = u + 1.8 * np.sin(v * 0.25 + ph) + 0.9 * np.sin(u * 0.3 - ph)
    v = v + 2.2 * np.sin(u * 0.22 + ph) + (yy / H) ** 2 * 9 * np.sin(xx / W * 5 + ph)
    c = ((np.floor(u / 3.6) + np.floor(v / 3.6)) % 2).astype(bool)
    a = np.array([255, 79, 216]); b = np.array([26, 10, 46])
    img = np.where(c[..., None], a, b).astype(np.float32)
    fog = np.clip(1 - yy / H * 1.4, 0, 1)[..., None] ** 2
    img = img * (1 - fog) + np.array([120, 240, 255]) * fog
    save(np.clip(img, 0, 255).astype(np.uint8), f"melt{f}")

# Bayer-dithered sky (270 x 480 drawn at 4x), 4 frames
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
h, w = 480, 270
yy, xx = np.mgrid[0:h, 0:w]
th = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
pal = np.array([[255, 106, 213], [255, 170, 120], [255, 230, 160], [160, 240, 255], [70, 160, 255], [40, 30, 120]])[::-1]
cl = fbm(h, w * 2, 5, 5, 64)
for f in range(4):
    g = yy / h
    shift = int(f * w / 2)
    cloud = cl[:, shift:shift + w] if shift + w <= w * 2 else cl[:, :w]
    cloud = np.clip((cloud - 0.52) * 4, 0, 1) * np.clip(1 - g * 1.3, 0, 1)
    lvl = g * (len(pal) - 1)
    i0 = np.floor(lvl).astype(int); fr = lvl - i0
    idx = np.clip(i0 + (fr > th), 0, len(pal) - 1)
    img = pal[idx].astype(np.float32)
    cm = cloud > th
    img[cm] = [255, 250, 255]
    save(img.astype(np.uint8), f"sky{f}")

# marble (360 x 640)
h, w = 640, 360
n = fbm(h, w, 21, 6, 96)
yy, xx = np.mgrid[0:h, 0:w]
vein = np.abs(np.sin((xx * 0.02 + yy * 0.035 + n * 9)))
base = np.array([255, 225, 240]) * 0.92
img = base * (0.85 + 0.15 * n[..., None])
img = img * (1 - (vein < 0.12)[..., None] * 0.35) + (vein < 0.05)[..., None] * np.array([-60, 40, 40])
save(np.clip(img, 0, 255).astype(np.uint8), "marble")

# tumbling blocks (tile 120 x 208): three rhombi per hexagon
tw, th_ = 120, 208
img = np.zeros((th_, tw, 3), np.uint8)
yy, xx = np.mgrid[0:th_, 0:tw].astype(np.float32)
cols = [np.array([255, 79, 216]), np.array([0, 240, 255]), np.array([26, 10, 46])]
def face(x, y):
    # local hex coordinates: top rhombus, left, right
    lx = (x % tw) - tw / 2; ly = (y % (th_ / 2)) - th_ / 4
    return lx, ly
for cy0 in (0, th_ / 2):
    for cx0 in (0, tw / 2):
        pass
s3 = np.sqrt(3)
X = xx / (tw / 2); Y = yy / (th_ / 4)
q = X; r = Y
# a simple cube tiling via cube coordinates
a = np.floor(X + Y / 1.0) ; b = np.floor(X - Y / 1.0); c = np.floor(Y * 1.0)
k = ((a + b + 2 * c) % 3).astype(int)
img = np.stack([cols[0][0] * (k == 0) + cols[1][0] * (k == 1) + cols[2][0] * (k == 2),
                cols[0][1] * (k == 0) + cols[1][1] * (k == 1) + cols[2][1] * (k == 2),
                cols[0][2] * (k == 0) + cols[1][2] * (k == 1) + cols[2][2] * (k == 2)], -1).astype(np.uint8)
save(img, "blocks")

# zine paper (540 x 960)
h, w = 960, 540
n = fbm(h, w, 31, 5, 80)
img = np.array([242, 236, 220]) * (0.92 + 0.1 * n[..., None])
img[:, w // 2 - 2:w // 2 + 2] *= 0.85
img[h // 3 - 1:h // 3 + 1, :] *= 0.9
spk = R.random((h, w)) > 0.996
img[spk] = [40, 30, 40]
save(np.clip(img, 0, 255).astype(np.uint8), "paper")

json.dump({"sprites": {}}, open(os.path.join(OUT, "manifest.json"), "w"))
print("grain, scan, melt0-7, sky0-3, marble, blocks, paper")
