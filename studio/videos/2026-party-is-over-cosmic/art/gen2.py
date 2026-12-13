# The Party Is Over (Cosmic Tide): generated art.
#   liquid/f%05d.jpg  the ground: a retro-psychedelic oil-on-water field opening onto deep space, 10 fps, 540x960
#   grain0-3.png      film grain
#   manifest.json     what was made
# The field is domain-warped flow (sums of rotated sines, warped twice), posterized into hard 70s colour bands,
# each band shaded like a glossy ribbon, with dark ink seams between bands. Where a second, slower field dips
# (and towards the top: the sky), the bands part onto a star field and a nebula, so sea and space dissolve.
# Palette, scale, kaleidoscope fold, concentric rings, breath, space and flow follow the KEYS below (timed to the
# lyrics), and the song's loudness swells the warp.
# Run: python -I art/gen2.py OUT_DIR [first_second last_second]
import json, math, os, sys, time
import numpy as np
from PIL import Image

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, W, H = 10, 540, 960
DUR = json.load(open(os.path.join(HERE, "media/song.song.json")))["duration"]
N = int(math.ceil(DUR * FPS)) + 2

# ------------------------------------------------------------------ palettes: six bands dark -> light, the seam ink, the nebula tint
def hx(s): return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255
PAL = {
    "party":   (["2b0f45", "7a1e6c", "e8317a", "ff7a1a", "ffc93c", "fff0c8"], "16061f", "ff5ab0"),
    "deep":    (["0b1640", "123a6b", "19707a", "19b3a6", "8fe3c8", "f4f0d0"], "050a1c", "4ad8ff"),
    "release": (["1c0f3a", "4a1d6e", "9a3f9a", "e8789a", "ffc0a0", "fff0dc"], "0d0720", "ff8ad0"),
    "breath":  (["180c3c", "3a1f7a", "7a3fc0", "c88aff", "ffd38a", "fff4e0"], "0b0520", "c88aff"),
    "linger":  (["2a0b2e", "6a1446", "c2335a", "ff8a4a", "ffd36a", "fff2d0"], "14041a", "ff6a8a"),
    "home":    (["3a1606", "7a3410", "c2641a", "f0a03a", "ffd88a", "fff3dc"], "1a0a02", "ffb05a"),
    "clean":   (["07302e", "0e5a52", "1f9a86", "7fd8c0", "d8f6e6", "fffbea"], "02140f", "7fffe0"),
    "solo":    (["100a3a", "2a2a8a", "5a3fd0", "ff5ab0", "ffd23a", "f8fff0"], "07041c", "8a6aff"),
    "needs":   (["1a0230", "5a0a7a", "ff2fa0", "00d8c8", "d8ff3a", "fffbe0"], "0c0118", "00ffe0"),
    "cosmic":  (["05041a", "1a1050", "4a1e8a", "a03ab0", "ff8a5a", "ffe0a0"], "03020e", "b05aff"),
    "forth":   (["0d1a3a", "1f4a7a", "3a8ab0", "f08a6a", "ffd08a", "fff4e0"], "060c1c", "6ac8ff"),
    "house":   (["4e524e", "5e625d", "6e726b", "7e8279", "8e9187", "9ea095"], "3a3d3a", "9ea095"),
    "end":     (["03040e", "071028", "0d1c40", "1a2c5a", "2a4070", "3a5486"], "010208", "3a5ab0"),
}
PALS = {k: (np.stack([hx(c) for c in v[0]]), hx(v[1]), hx(v[2])) for k, v in PAL.items()}
NB = 6

# ------------------------------------------------------------------ the story keys: (time, {param: value}); values ease between keys
# zoom: feature size; warp: fold depth; flow: speed; kale: kaleidoscope (0..1); sect: sectors; rings: concentric
# rings (0..1); breath: radial scale; bright; seams: ink seam strength; space: how much opens onto space (0..1);
# sky: how far space reaches down from the top (0..1)
KEYS = [
    (0.0,   dict(pal="end", zoom=1.0, warp=0.7, flow=0.25, kale=0, sect=8, rings=0, breath=1.0, bright=0.6, seams=0.5, space=0.95, sky=1.0)),
    (3.0,   dict(pal="end", space=0.95, sky=1.0)),
    (7.0,   dict(pal="party", bright=1.0, seams=1.0, warp=1.0, space=0.25, sky=0.35)),
    (21.0,  dict(pal="party", zoom=1.0, flow=0.4)),
    (24.0,  dict(flow=0.03, warp=0.9, bright=0.85)),             # "And now..." the held breath
    (31.6,  dict(pal="party", flow=0.03)),
    (33.0,  dict(pal="deep", flow=0.4, bright=1.0, zoom=1.1, space=0.35)),   # "go home." the deep opens
    (43.0,  dict(pal="deep", warp=1.3, flow=0.45, space=0.45, sky=0.5)),
    (64.5,  dict(zoom=1.15, space=0.4)),
    (67.0,  dict(zoom=0.5, flow=0.3, space=0.7, sky=0.7)),       # "The ocean is vast": tiny bands, deep space
    (72.0,  dict(zoom=0.6, space=0.5)),
    (79.0,  dict(pal="release", zoom=1.0, warp=1.1, space=0.3, sky=0.4)),
    (92.0,  dict(rings=0.0)),
    (93.5,  dict(rings=0.75)),                                    # "free to leave": the portal rings
    (98.0,  dict(pal="release", rings=0.5)),
    (102.0, dict(pal="breath", rings=0.0, kale=0.0, flow=0.35)),
    (106.0, dict(kale=1.0, sect=8, rings=0.5, breath=1.0, seams=1.0, space=0.15)),
    (108.6, dict(breath=0.6)),                                    # breathe in: everything expands
    (110.8, dict(breath=0.6)),
    (113.0, dict(breath=1.25)),                                   # breathe out
    (116.0, dict(kale=1.0, breath=1.0, rings=0.3)),
    (119.5, dict(kale=0.0, rings=0.0, pal="breath")),
    (123.0, dict(pal="linger", warp=1.2, space=0.25)),
    (142.0, dict(pal="linger")),
    (145.0, dict(pal="home", warp=0.9, flow=0.3, zoom=1.3, space=0.15, sky=0.3)),
    (160.0, dict(pal="home")),
    (164.0, dict(pal="clean", warp=1.0, flow=0.5, zoom=1.0, space=0.25)),
    (183.0, dict(pal="clean", kale=0.0, rings=0.0)),
    (186.0, dict(pal="solo", kale=0.6, sect=6, rings=0.6, flow=0.9, warp=1.5, space=0.35)),   # the trip
    (191.0, dict(kale=0.9, sect=10, rings=0.3)),
    (195.5, dict(kale=0.9, sect=10)),
    (197.6, dict(pal="needs", kale=0.0, rings=0.0, flow=0.8, warp=1.5, zoom=0.9, bright=1.0, space=0.2)),
    (217.0, dict(pal="needs", flow=0.7)),
    (220.5, dict(pal="cosmic", warp=1.8, flow=0.45, zoom=1.4, space=0.7, sky=0.8)),
    (226.2, dict(kale=0.0)),
    (228.5, dict(kale=0.7, sect=12)),                             # the universe's eye
    (230.5, dict(kale=0.0, rings=0.0)),
    (233.0, dict(rings=0.55)),                                    # the keyhole's rings
    (239.0, dict(rings=0.0)),
    (241.0, dict(pal="cosmic")),
    (244.0, dict(pal="forth", warp=1.1, flow=0.45, zoom=1.1, space=0.45, sky=0.6)),
    (256.0, dict(pal="forth", flow=0.35)),
    (259.4, dict(pal="house", flow=0.0, warp=0.25, seams=0.35, bright=1.0, space=0.0, sky=0.0, kale=0, rings=0)),   # "Seriously."
    (266.5, dict(pal="house", flow=0.0)),
    (267.4, dict(pal="cosmic", flow=0.8, warp=1.7, seams=1.0, bright=1.0, kale=0.45, sect=10, rings=0.35, space=0.22, sky=0.2)),
    (276.0, dict(pal="solo", kale=0.2)),
    (283.0, dict(pal="deep", kale=0.0, rings=0.0, flow=0.4, space=0.7, sky=0.8)),
    (291.0, dict(pal="end", bright=0.55, flow=0.2, space=0.95, sky=1.0)),
    (DUR,   dict(pal="end", bright=0.3, flow=0.1)),
]
NUM = ["zoom", "warp", "flow", "kale", "sect", "rings", "breath", "bright", "seams", "space", "sky"]
def smooth(x): return x * x * (3 - 2 * x)
def state_at(t):
    st = {}
    for p in NUM + ["pal"]:
        prev = next_ = None
        for kt, kv in KEYS:
            if p in kv:
                if kt <= t: prev = (kt, kv[p])
                elif next_ is None: next_ = (kt, kv[p])
        if prev is None: prev = next_
        if next_ is None: next_ = prev
        k = 0 if next_[0] == prev[0] else smooth(min(1, max(0, (t - prev[0]) / (next_[0] - prev[0]))))
        st[p] = (prev[1], next_[1], k) if p == "pal" else prev[1] + (next_[1] - prev[1]) * k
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

# ------------------------------------------------------------------ fields
rng = np.random.default_rng(11)
def waves(n, f0):
    ang = rng.uniform(0, 2 * np.pi, n)
    fr = f0 * (1.83 ** np.arange(n)) * rng.uniform(0.85, 1.15, n)
    amp = 0.62 ** np.arange(n)
    ph = rng.uniform(0, 2 * np.pi, n)
    sp = rng.uniform(0.4, 1.2, n) * rng.choice([-1, 1], n)
    return [(np.cos(a) * f, np.sin(a) * f, am, p, s) for a, f, am, p, s in zip(ang, fr, amp, ph, sp)]
WQ = [waves(5, 1.0), waves(5, 0.9)]
WR = [waves(5, 1.2), waves(5, 1.1)]
WV = waves(6, 1.3)
WS = waves(4, 1.5)      # the slow field that parts the bands onto space
WN = waves(5, 1.6)      # nebula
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
YN = ys / H                                                       # 0 top .. 1 bottom

# stars: a fixed sky that drifts slowly upward with the flow, each with its own twinkle
NS = 1100
SX = rng.uniform(0, W, NS); SY = rng.uniform(0, H * 2, NS)
SB = rng.uniform(0.25, 1.0, NS) ** 2.2; STW = rng.uniform(0.5, 2.5, NS); SPH = rng.uniform(0, 6.28, NS)
SCOL = np.stack([np.ones(NS), rng.uniform(0.75, 1, NS), rng.uniform(0.6, 1, NS)], 1)
def starfield(t, ph):
    img = np.zeros((H, W, 3), np.float32)
    y = np.mod(SY - ph * 22, H * 2) - H * 0.5
    x = SX + np.sin(ph * 0.3 + SPH) * 3
    b = SB * (0.6 + 0.4 * np.sin(t * STW + SPH))
    ok = (x >= 1) & (x < W - 1) & (y >= 1) & (y < H - 1)
    xi, yi, bb, cc = x[ok].astype(int), y[ok].astype(int), b[ok], SCOL[ok]
    for dx, dy, w in ((0, 0, 1.0), (1, 0, 0.35), (-1, 0, 0.35), (0, 1, 0.35), (0, -1, 0.35)):
        np.add.at(img, (yi + dy, xi + dx), (bb * w)[:, None] * cc)
    big = bb > 0.55                                              # the brightest get a small cross
    for d in (2, 3):
        for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d)):
            np.add.at(img, (np.clip(yi[big] + dy, 0, H - 1), np.clip(xi[big] + dx, 0, W - 1)), (bb[big] * 0.18 / d)[:, None] * cc[big])
    return img

def frame(t, ph, st, loud):
    z = st["zoom"]; br = st["breath"]
    n = max(3, int(round(st["sect"])))
    seg = 2 * np.pi / n
    a = np.mod(A0 + ph * 0.05, seg); a = np.abs(a - seg / 2)
    r = R0 * br
    kx, ky = r * np.cos(a), r * np.sin(a)
    k = st["kale"]
    x = (U * br * (1 - k) + kx * k) / z
    y = (V * br * (1 - k) + ky * k) / z - ph * 0.08
    w = st["warp"] * (0.85 + 0.35 * loud)
    qx = fbm(x, y, WQ[0], ph); qy = fbm(x + 5.2, y + 1.3, WQ[1], ph * 0.8)
    rx = fbm(x + 1.6 * w * qx + 1.7, y + 1.6 * w * qy + 9.2, WR[0], ph * 1.3)
    ry = fbm(x + 1.6 * w * qx + 8.3, y + 1.6 * w * qy + 2.8, WR[1], ph * 1.1)
    v = fbm(x + 2.2 * w * rx, y + 2.2 * w * ry, WV, ph * 0.6)
    v = 0.5 + 0.5 * np.tanh(v * 1.3)
    # concentric rings, warped by the same flow: the portal, the breath
    rg = st["rings"]
    if rg > 0.001:
        ring = 0.5 + 0.5 * np.sin(R0 * br * 9.0 / z - ph * 2.2 + 1.2 * rx)
        v = v * (1 - rg) + ring * rg
    # posterize into bands, each shaded like a glossy ribbon
    g = v * NB * 0.999
    bi = np.clip(g.astype(np.int32), 0, NB - 1)
    f = g - np.floor(g)
    def pal(name):
        cols, ink, neb = PALS[name]
        return cols[bi], ink, neb
    pa, pb, pk = st["pal"]
    ca, ia, na = pal(pa)
    if pk > 0.001 and pb != pa:
        cb, ib, nbc = pal(pb); col = ca * (1 - pk) + cb * pk; ink = ia * (1 - pk) + ib * pk; neb = na * (1 - pk) + nbc * pk
    else:
        col, ink, neb = ca, ia, na
    sheen = 0.82 + 0.3 * np.sin(np.pi * f) ** 0.7 + 0.1 * np.clip(1 - f / 0.12, 0, 1)
    col = col * sheen[..., None]
    # dark ink seams of even width where bands meet
    gy, gx = np.gradient(g)
    gm = np.sqrt(gx * gx + gy * gy) + 1e-4
    dist = np.abs(g - np.round(g)) / gm
    seam = np.clip(1.6 - dist, 0, 1) * st["seams"]
    col = col * (1 - seam[..., None]) + ink[None, None, :] * seam[..., None]
    # where the slow field dips, or near the top (the sky), the bands part onto space
    s = fbm(U / z * 0.8, V / z * 0.8 - ph * 0.05, WS, ph * 0.4)
    s = s + (1 - YN) * 1.6 * st["sky"] - 0.8 * st["sky"]
    thr = 1.0 - 1.6 * st["space"]
    on = min(1.0, st["space"] / 0.08)                             # no space at all when space is 0
    m = np.clip((s - thr) / 0.06, 0, 1) * on                       # 1 = space
    edge = np.clip(1 - np.abs(s - thr) / 0.035, 0, 1) * on         # a bright rim where the bands part
    nb = 0.5 + 0.5 * np.tanh(fbm(U * 1.2, V * 1.2 + ph * 0.03, WN, ph * 0.3) * 1.6)
    spc = (neb[None, None, :] * (nb ** 1.6)[..., None] * 0.85 + np.array([0.02, 0.012, 0.05]))
    spc = spc + starfield(t, ph)
    col = col * (1 - m[..., None]) + spc * m[..., None]
    col = col + edge[..., None] * neb[None, None, :] * 0.6
    vig = np.clip(1.15 - 0.45 * (R0 / 1.9) ** 2, 0.35, 1)
    col = col * (st["bright"] * vig)[..., None]
    return np.clip(col * 255, 0, 255).astype(np.uint8)

def grain(out):
    g = np.random.default_rng(3)
    for i in range(4):
        n = g.normal(0, 1, (480, 270))
        a = np.clip(np.abs(n) * 18, 0, 60).astype(np.uint8)
        v = np.where(n > 0, 255, 0).astype(np.uint8)
        Image.fromarray(np.stack([v, v, v, a], -1), "RGBA").save(os.path.join(out, f"grain{i}.png"))

if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "liquid"), exist_ok=True)
    grain(OUT)
    t0s = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
    t1s = float(sys.argv[3]) if len(sys.argv) > 3 else DUR + 0.2
    loud = loudness()
    ph = 0.0; phs = []
    for i in range(N):
        st = state_at(i / FPS); ph += st["flow"] / FPS; phs.append(ph)
    clock = time.time(); made = 0
    for i in range(N):
        t = i / FPS
        if t < t0s - 0.1 or t > t1s + 0.1: continue
        Image.fromarray(frame(t, phs[i], state_at(t), loud[min(i, len(loud) - 1)])).save(os.path.join(OUT, f"liquid/f{i:05d}.jpg"), quality=88)
        made += 1
    json.dump({"liquid": {"fps": FPS, "w": W, "h": H, "frames": N}, "sprites": {}}, open(os.path.join(OUT, "manifest.json"), "w"))
    print(f"{made} liquid frames in {time.time() - clock:.0f}s")
