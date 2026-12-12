# The Party Is Over: generated art.
#   liquid/f%05d.jpg  the generative liquid ground, 10 fps, 540x960 (shown at 2x, cross-faded)
#   grain0-3.png      film grain
#   manifest.json     what was made
# The ground is domain-warped flow (sums of rotated sines, warped twice) mapped through a palette with
# ink contour lines. Its palette, scale, kaleidoscopic fold, breath and flow speed follow the KEYS below,
# which are timed to the lyrics, and the song's loudness swells the warp.
# Run: python -I art/gen2.py OUT_DIR [first_second last_second]
import json, math, os, sys, time
import numpy as np
from PIL import Image

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, W, H = 10, 540, 960
DUR = json.load(open(os.path.join(HERE, "media/song.song.json")))["duration"]
N = int(math.ceil(DUR * FPS)) + 2

# ------------------------------------------------------------------ palettes: dark -> bright, then the ink line colour
def hx(s): return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255
PAL = {
    "party":  (["0a0418", "2a0a3c", "6a1458", "0e5a6a", "f0a050"], "8ff6ff"),
    "deep":   (["020812", "04202e", "07404c", "137a78", "7fe0c8"], "6fe6ff"),
    "release":(["070414", "1a0c30", "0d4552", "a04878", "f2b0c8"], "ffd0e8"),
    "breath": (["080418", "1e0c46", "45237a", "8a54b8", "f6d08a"], "ffe4a0"),
    "linger": (["0c0410", "34102e", "6e1e4a", "1a6a6a", "f0c890"], "ffb0a0"),
    "home":   (["100604", "301608", "6a3410", "b8742a", "ffe0a0"], "ffe8b8"),
    "clean":  (["020e0c", "06302a", "0e5a4e", "3aa088", "d8fff0"], "b8fff0"),
    "solo":   (["02040e", "081a3a", "123a6a", "3a6ab0", "f6d68a"], "ffd88a"),
    "needs":  (["0c0216", "3a0844", "8a1060", "0a7488", "ffe25a"], "7ffcff"),
    "cosmic": (["020108", "0c0830", "2e1460", "8a3a8a", "ffcc66"], "ffd27a"),
    "forth":  (["040812", "0c2440", "2a4a7a", "c06a6a", "ffd0a0"], "ffe0c0"),
    "house":  (["5e6a5c", "7c8876", "98a290", "b4bca8", "d8dcc8"], "e8ecd8"),
    "end":    (["010206", "030c18", "08202e", "164050", "6ab0b0"], "7fd0d0"),
}
PALS = {k: (np.stack([hx(c) for c in v[0]]), hx(v[1])) for k, v in PAL.items()}

# ------------------------------------------------------------------ the story keys: (time, {param: value}); values ease between keys
# zoom: feature size (bigger = larger blobs); warp: fold depth; flow: speed; kale: kaleidoscope (0..1);
# sect: kaleido sectors; breath: radial scale; bright; lines: contour strength; dens: contour count
KEYS = [
    (0.0,   dict(pal="end", zoom=1.0, warp=0.6, flow=0.25, kale=0, sect=8, breath=1.0, bright=0.25, lines=0.2, dens=7)),
    (4.0,   dict(pal="party", bright=0.75, lines=0.55, warp=1.0)),
    (21.0,  dict(pal="party", zoom=1.0, flow=0.35)),
    (24.0,  dict(flow=0.04, warp=0.9, bright=0.6)),              # "And now..." the room holds its breath
    (31.6,  dict(pal="party", flow=0.04)),
    (33.0,  dict(pal="deep", flow=0.35, bright=0.8, zoom=1.15)),  # "go home." the deep opens
    (43.0,  dict(pal="deep", warp=1.3, flow=0.45, lines=0.7)),
    (64.5,  dict(zoom=1.2)),
    (66.5,  dict(zoom=0.55, dens=11, flow=0.3)),                  # "The ocean is vast": the pattern shrinks, vast
    (72.0,  dict(zoom=0.6)),
    (79.0,  dict(pal="release", zoom=1.0, dens=7, warp=1.1)),
    (98.0,  dict(pal="release")),
    (102.0, dict(pal="breath", kale=0.0, flow=0.35)),
    (106.0, dict(kale=1.0, sect=8, breath=1.0, lines=0.85, dens=8)),
    (108.6, dict(breath=0.62)),                                  # breathe in: expand
    (110.8, dict(breath=0.62)),
    (113.0, dict(breath=1.2)),                                   # breathe out
    (116.0, dict(kale=1.0, breath=1.0)),
    (119.5, dict(kale=0.0, pal="breath")),
    (123.0, dict(pal="linger", lines=0.6, dens=7, warp=1.2)),
    (142.0, dict(pal="linger")),
    (145.0, dict(pal="home", warp=0.9, flow=0.3, zoom=1.3)),
    (160.0, dict(pal="home")),
    (164.0, dict(pal="clean", warp=1.0, flow=0.5, zoom=1.0, lines=0.7)),
    (183.0, dict(pal="clean", kale=0.0)),
    (186.0, dict(pal="solo", kale=0.85, sect=6, flow=0.6, warp=1.4, lines=0.9, dens=9)),
    (195.5, dict(kale=0.85, sect=6)),
    (197.6, dict(pal="needs", kale=0.0, flow=0.8, warp=1.5, zoom=0.9, lines=0.8, bright=0.85)),
    (217.0, dict(pal="needs", flow=0.7)),
    (220.5, dict(pal="cosmic", warp=1.8, flow=0.45, zoom=1.4, lines=0.5, dens=6)),
    (226.2, dict(kale=0.0)),
    (228.5, dict(kale=0.7, sect=12)),                            # the universe's eye
    (230.5, dict(kale=0.0)),
    (241.0, dict(pal="cosmic")),
    (244.0, dict(pal="forth", warp=1.1, flow=0.4, zoom=1.1, lines=0.6, dens=7)),
    (256.0, dict(pal="forth", flow=0.3)),
    (258.4, dict(pal="house", flow=0.0, warp=0.2, lines=0.15, bright=1.0)),   # "Seriously." houselights
    (266.4, dict(pal="house", flow=0.0)),
    (267.4, dict(pal="cosmic", flow=0.7, warp=1.6, lines=0.7, bright=0.9, kale=0.4, sect=10)),
    (282.0, dict(pal="deep", kale=0.0, flow=0.4)),
    (291.0, dict(pal="end", bright=0.35, flow=0.2)),
    (DUR,   dict(pal="end", bright=0.1, flow=0.1)),
]
NUM = ["zoom", "warp", "flow", "kale", "sect", "breath", "bright", "lines", "dens"]
def smooth(x): return x * x * (3 - 2 * x)
def state_at(t):
    # each param eases between the last key that set it and the next key that sets it
    st = {}
    for p in NUM + ["pal"]:
        prev = next_ = None
        for kt, kv in KEYS:
            if p in kv:
                if kt <= t: prev = (kt, kv[p])
                elif next_ is None: next_ = (kt, kv[p])
        if prev is None: prev = next_
        if next_ is None or p == "pal" and False: next_ = prev
        if p == "pal":
            a, b = prev[1], next_[1]
            k = 0 if next_[0] == prev[0] else smooth(min(1, max(0, (t - prev[0]) / (next_[0] - prev[0]))))
            st["pal"] = (a, b, k)
        else:
            k = 0 if next_[0] == prev[0] else smooth(min(1, max(0, (t - prev[0]) / (next_[0] - prev[0]))))
            st[p] = prev[1] + (next_[1] - prev[1]) * k
    return st

# ------------------------------------------------------------------ the song's loudness, smoothed: swells the warp
def loudness():
    import soundfile as sf
    p = os.path.join(HERE, "work/song44.wav")
    if not os.path.exists(p):
        return np.zeros(N)
    x, sr = sf.read(p); x = x.mean(1) if x.ndim > 1 else x
    hop = sr // FPS
    n = len(x) // hop
    r = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1))
    r = np.convolve(r, np.ones(15) / 15, "same")
    r = (r - np.percentile(r, 10)) / (np.percentile(r, 95) - np.percentile(r, 10) + 1e-9)
    out = np.zeros(N); out[: min(N, n)] = np.clip(r[:N], 0, 1.2)
    return out

# ------------------------------------------------------------------ the field
rng = np.random.default_rng(7)
def waves(n, f0):
    ang = rng.uniform(0, 2 * np.pi, n)
    fr = f0 * (1.83 ** np.arange(n)) * rng.uniform(0.85, 1.15, n)
    amp = 0.62 ** np.arange(n)
    ph = rng.uniform(0, 2 * np.pi, n)
    sp = rng.uniform(0.4, 1.2, n) * rng.choice([-1, 1], n)
    return [(np.cos(a) * f, np.sin(a) * f, am, p, s) for a, f, am, p, s in zip(ang, fr, amp, ph, sp)]
WQ = [waves(5, 1.1), waves(5, 1.0)]
WR = [waves(5, 1.3), waves(5, 1.2)]
WV = waves(6, 1.6)
def fbm(x, y, ws, ph):
    v = 0
    for fx, fy, am, p, s in ws:
        v = v + am * np.sin(fx * x + fy * y + p + s * ph)
    return v * 0.5

ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
U = (xs - W * 0.5) / H * 3.2
V = (ys - H * 0.45) / H * 3.2
R0 = np.sqrt(U * U + V * V)
A0 = np.arctan2(V, U)

def frame(t, ph, st, loud):
    z = st["zoom"]
    br = st["breath"]
    # kaleidoscope fold, blended with the plain plane
    n = max(3, int(round(st["sect"])))
    seg = 2 * np.pi / n
    a = np.mod(A0 + ph * 0.05, seg); a = np.abs(a - seg / 2)
    r = R0 * br
    kx, ky = r * np.cos(a), r * np.sin(a)
    k = st["kale"]
    x = (U * br * (1 - k) + kx * k) / z
    y = (V * br * (1 - k) + ky * k) / z - ph * 0.08     # a slow rise, like marine snow in reverse
    w = st["warp"] * (0.85 + 0.35 * loud)
    qx = fbm(x, y, WQ[0], ph); qy = fbm(x + 5.2, y + 1.3, WQ[1], ph * 0.8)
    rx = fbm(x + 1.6 * w * qx + 1.7, y + 1.6 * w * qy + 9.2, WR[0], ph * 1.3)
    ry = fbm(x + 1.6 * w * qx + 8.3, y + 1.6 * w * qy + 2.8, WR[1], ph * 1.1)
    v = fbm(x + 2.2 * w * rx, y + 2.2 * w * ry, WV, ph * 0.6)
    v = 0.5 + 0.5 * np.tanh(v * 1.4)                       # 0..1
    # colour
    def pal(name):
        cols, line = PALS[name]
        pos = np.clip(v * 0.999 * (len(cols) - 1), 0, len(cols) - 1.001)
        i = pos.astype(np.int32); f = (pos - i)[..., None]
        f = f * f * (3 - 2 * f)
        return cols[i] * (1 - f) + cols[i + 1] * f, line
    pa, pb, pk = st["pal"]
    ca, la = pal(pa)
    if pk > 0.001 and pb != pa:
        cb, lb = pal(pb); col = ca * (1 - pk) + cb * pk; line = la * (1 - pk) + lb * pk
    else:
        col, line = ca, la
    # a second, slower tone from rx: deep pools and bright veins
    tone = 0.5 + 0.5 * np.tanh(rx * 1.2)
    col = col * (0.55 + 0.6 * tone[..., None])
    # contour ink lines of even width
    d = st["dens"]
    g = v * d
    gy, gx = np.gradient(g)
    gm = np.sqrt(gx * gx + gy * gy) + 1e-4
    dist = np.abs(g - np.round(g)) / gm                     # pixels to the nearest contour
    ln = np.clip(1.3 - dist, 0, 1) ** 1.5 * st["lines"]
    halo = np.exp(-dist / 5.0) * 0.25 * st["lines"]
    col = col + (ln + halo)[..., None] * line[None, None, :] * 0.72
    # vignette into the deep
    vig = np.clip(1.15 - 0.55 * (R0 / 1.9) ** 2, 0.25, 1)
    col = col * (0.74 * st["bright"] * vig)[..., None]
    return np.clip(col * 255, 0, 255).astype(np.uint8)

def grain(out):
    g = np.random.default_rng(3)
    for i in range(4):
        n = g.normal(0, 1, (480, 270))
        a = np.clip(np.abs(n) * 18, 0, 60).astype(np.uint8)
        v = np.where(n > 0, 255, 0).astype(np.uint8)
        img = np.stack([v, v, v, a], -1)
        Image.fromarray(img, "RGBA").save(os.path.join(out, f"grain{i}.png"))

if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "liquid"), exist_ok=True)
    grain(OUT)
    t0s = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
    t1s = float(sys.argv[3]) if len(sys.argv) > 3 else DUR + 0.2
    loud = loudness()
    ph = 0.0; phs = []
    for i in range(N):                                     # integrate the speed so changes never jump
        st = state_at(i / FPS); ph += st["flow"] / FPS; phs.append(ph)
    clock = time.time(); made = 0
    for i in range(N):
        t = i / FPS
        if t < t0s - 0.1 or t > t1s + 0.1: continue
        st = state_at(t)
        Image.fromarray(frame(t, phs[i], st, loud[min(i, len(loud) - 1)])).save(os.path.join(OUT, f"liquid/f{i:05d}.jpg"), quality=88)
        made += 1
    json.dump({"liquid": {"fps": FPS, "w": W, "h": H, "frames": N}, "sprites": {}}, open(os.path.join(OUT, "manifest.json"), "w"))
    print(f"{made} liquid frames in {time.time() - clock:.0f}s")
