# Cozy-liminal, indiecraft restyle of the "Nine AM at Acting School" art.
# Reuses the first video's character and prop builders (art/gen.py of the first project) with a warm,
# dusty palette and soft hand-shading, and adds new liminal spaces drawn with ordered dithering.
# Run: python -I art/gen2.py OUT_DIR
import json, math, os, random, sys
from PIL import Image

OUT = sys.argv[1]
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen_base.py")
src = open(SRC).read()
src = src[: src.index("# ---------------------------------------------------------------- backgrounds")]

# 1. the palette: warm paper, dusty pastels, plum-brown ink instead of black
NEWPAL = '''P = {k: hx(v) for k, v in {
    "ink": "2b1b29", "white": "fbf0dc", "cream": "efdcbc", "grey": "a59a9e", "greyd": "776a74",
    "skin1": "f0c4a0", "skin1s": "d49a7c", "skin2": "c48c66", "skin2s": "a06c4e", "skin3": "86583e", "skin3s": "66402e",
    "hairD": "35232f", "hairB": "70432e", "hairG": "c2b8bc", "hairY": "e6c477", "hairR": "c25e3e",
    "red": "d9584e", "redd": "a8404a", "pink": "e8a3a6", "teal": "4f9a8e", "teald": "36706d",
    "must": "e2b55e", "mustd": "b98a3e", "purp": "8a6aa8", "purpd": "65497f", "blk": "3a2f40", "blkl": "524558", "blkd": "2a2230",
    "blue": "6d8fc9", "blued": "4f6a9e", "green": "86b27a", "greend": "5a8a58", "orange": "e6995c",
}.items()}'''
a = src.index("P = {k: hx(v) for k, v in {")
b = src.index("}.items()}", a) + len("}.items()}")
src = src[:a] + NEWPAL + src[b:]

# 2. soft shading before the outline: light from the upper left
SHADE = '''    def outline(s, c=None):
        c = c or P["ink"]
        ink = P["ink"]
        def mix(col, f):
            return tuple(max(0, min(255, int(v * f))) for v in col[:3]) + (255,)
        src_ = [row[:] for row in s.px]
        for y in range(s.h):
            for x in range(s.w):
                col = src_[y][x]
                if col is None or col == ink or col == "OUT": continue
                r_ = x + 1 >= s.w or src_[y][x + 1] is None
                b_ = y + 1 >= s.h or src_[y + 1][x] is None
                l_ = x - 1 < 0 or src_[y][x - 1] is None
                t_ = y - 1 < 0 or src_[y - 1][x] is None
                if r_ or b_: s.px[y][x] = mix(col, 0.82)
                elif l_ or t_: s.px[y][x] = mix(col, 1.08)
'''
src = src.replace('''    def outline(s, c=None):
        c = c or P["ink"]
''', SHADE)
exec(compile(src, "gen_base", "exec"))

# ---------------------------------------------------------------- new props
k2 = dict(k)
k2.update({"H": hx("4a2a1a"), "y": hx("fff2b0"), "Y": hx("f2cf6a"), "e": hx("5a4a52"), "E": hx("3d3038"), "l": hx("cfe8f5"), "q": hx("8ad1a0")})
PROPS2 = {
    # the ghost light: a caged bulb on a tall stand
    "ghostlight": ["..eee..", ".eyyye.", "eyywyye", "eyyyyye", ".eyyye.", "..eee..", "...E...", "...E...", "...E...", "...E...", "...E...",
                   "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "..EEE..", ".E.E.E.", "E..E..E"],
    "ghostlight_off": ["..eee..", ".eEEEe.", "eEEEEEe", "eEEEEEe", ".eEEEe.", "..eee..", "...E...", "...E...", "...E...", "...E...", "...E...",
                       "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "...E...", "..EEE..", ".E.E.E.", "E..E..E"],
    "chair2": ["hhhhhh", "h....h", "hhhhhh", "hHHHHh", "h....h", "h....h", "h....h"],
    "dandelion": ["..w..", ".w.w.", "w.w.w", ".w.w.", "..g.."],
    "paperplane": ["w.....", "www...", "wwwww.", "cwwwww", "cc....",],
    "lamp_street": ["yyyyy", "YyyyY", ".eEe.", "..E..", "..E.."],
    "bus_stop": ["bbbbb", "bwwwb", "bbbbb", "..E..", "..E..", "..E..", "..E..", "..E..", "..E..", "..E..", "..E.."],
    "mug": ["w.w..", ".w.w.", "rrrr.", "rwwrr", "rrrr.", "rrr.."],
    "plant": [".n.n.", "nNnNn", ".nNn.", "..n..", ".hhh.", ".hHh.", ".hhh."],
    "clock_big": ["..eeeee..", ".ewwwwwe.", "ewwwkwwwe", "ewwwkwwwe", "ewkkkwwwe", "ewwwwwwwe", "ewwwwwwwe", ".ewwwwwe.", "..eeeee.."],
    "key": ["Y Y".replace(" ", "."), "YYY", ".Y.", ".YY", ".Y.", ".YY"],
    "window_tile": ["llll", "llll", "llll"],
    "firefly": ["y"],
}
for name, rows in PROPS2.items():
    save(grid(rows, k2), name)

# ---------------------------------------------------------------- dithering helpers
W, H = 180, 320
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def dith(c1, c2, f, x, y):
    """pick between two colours by an ordered-dither threshold"""
    return c2 if f * 16 > BAYER[y % 4][x % 4] + 0.5 else c1
def lerp(c1, c2, f):
    f = max(0.0, min(1.0, f))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * f) for i in range(3)) + (255,)
def ramp_col(stops, f, x, y):
    """a dithered gradient through a list of colours"""
    f = max(0.0, min(0.9999, f)) * (len(stops) - 1)
    i = int(f)
    return dith(stops[i], stops[i + 1], f - i, x, y)
def new_im():
    return Image.new("RGBA", (W, H), (0, 0, 0, 255))
def save_bg(im, name):
    save_im(im, name)
def save_im(im, name):
    im.save(os.path.join(OUT, name + ".png")); manifest["sprites"][name] = list(im.size)
def rect(px, x0, y0, x1, y1, col):
    for y in range(max(0, y0), min(H - 1, y1) + 1):
        for x in range(max(0, x0), min(W - 1, x1) + 1):
            px[x, y] = col
def glow(px, cx, cy, r, col, strength, squash=1.0):
    """a dithered warm pool of light"""
    for y in range(max(0, int(cy - r * squash)), min(H, int(cy + r * squash) + 1)):
        for x in range(max(0, int(cx - r)), min(W, int(cx + r) + 1)):
            d = math.hypot((x - cx) / r, (y - cy) / (r * squash))
            if d < 1:
                f = (1 - d) ** 1.6 * strength
                base = px[x, y]
                px[x, y] = dith(base, lerp(base, col, 0.55), f * 1.6, x, y) if f < 0.6 else lerp(base, col, f * 0.6)

# ---------------------------------------------------------------- the rehearsal studio, restyled
STUDIO = {
    "morning": dict(wall=("8a6e86", "6e5670"), wains=("7a5a5e", "5e4448"), floor=("b98260", "9a6a4e", "7e5440"), sky=("cfe6f0", "f6dcb0"), beam="fff0c8", beamk=0.35, lamp="fff0c8"),
    "day": dict(wall=("8f7a8c", "736074"), wains=("7f6262", "634a4c"), floor=("c08a62", "a3704f", "865a40"), sky=("b6dff2", "e6f4ff"), beam="fffbe6", beamk=0.3, lamp="fffbe6"),
    "afternoon": dict(wall=("9a6e74", "7a5460"), wains=("84564e", "66403e"), floor=("c47f52", "a46642", "844f34"), sky=("f6c27e", "ffdca0"), beam="ffd59a", beamk=0.45, lamp="ffd59a"),
    "red": dict(wall=("6a2834", "4e1c28"), wains=("5a2028", "40161e"), floor=("7a3036", "60242a", "4a1c22"), sky=("3a1c34", "5a2440"), beam="ff8a7a", beamk=0.0, lamp="ff7a6a"),
    "night": dict(wall=("3a3c66", "2c2e52"), wains=("33335a", "262848"), floor=("4a4a72", "3a3a60", "2c2c4e"), sky=("1e2448", "34407a"), beam="a8c0ff", beamk=0.22, lamp="ffd59a"),
    "dawn": dict(wall=("8a7496", "6e5c80"), wains=("7a6276", "5e4a5e"), floor=("b98a6e", "9a705a", "7e5a48"), sky=("ffcfae", "ffa99a"), beam="ffe2c4", beamk=0.4, lamp="ffe2c4"),
}
def studio(theme, open_window=False):
    T = STUDIO[theme]
    hxs = lambda t_: tuple(hx(v) for v in t_)
    wall, wains, floor, sky = hxs(T["wall"]), hxs(T["wains"]), hxs(T["floor"]), hxs(T["sky"])
    im = new_im(); px = im.load()
    ink = P["ink"]
    for y in range(H):
        for x in range(W):
            if y < 150:  # wall: soft vertical gradient, darker at the top
                px[x, y] = ramp_col([wall[1], wall[0]], y / 150, x, y)
            elif y < 205:  # wainscot
                px[x, y] = wains[0] if (x % 20) not in (0, 19) else wains[1]
            else:  # floor planks, getting lighter toward the front
                f = (y - 205) / (H - 205)
                px[x, y] = ramp_col([floor[2], floor[1], floor[0]], f, x, y)
    rect(px, 0, 150, W - 1, 151, wains[1]); rect(px, 0, 204, W - 1, 205, ink)
    rnd = random.Random(theme)
    for y in range(210, H, 10):
        for x in range(W): px[x, y] = lerp(px[x, y], ink, 0.25)
        for _ in range(3):
            x = rnd.randrange(W)
            for yy in range(y + 1, min(H, y + 10)): px[x, yy] = lerp(px[x, yy], ink, 0.2)
    # two tall arched windows on the right half
    for wx in (104, 142):
        for y in range(64, 150):
            for x in range(wx - 15, wx + 16):
                top = 64 + 15 - math.sqrt(max(0, 15 * 15 - (x - wx) ** 2))
                if y < top: continue
                inner = (abs(x - wx) <= 13) and y >= top + 2 and y < 147
                if not inner:
                    px[x, y] = P["cream"]
                else:
                    if open_window and wx == 142:
                        px[x, y] = ramp_col([hx("ffe9c2"), hx("ffd6a8"), hx("ffb59a")], (y - 64) / 86, x, y)
                    else:
                        px[x, y] = ramp_col([sky[1], sky[0]], (y - 64) / 86, x, y)
                    if x == wx or y in (100, 124): px[x, y] = P["cream"]
        rect(px, wx - 17, 148, wx + 17, 151, P["cream"])
        # radiator under the window
        rect(px, wx - 12, 168, wx + 12, 186, hx("d8c8b4"))
        for x in range(wx - 11, wx + 12, 3): rect(px, x, 169, x, 185, hx("b8a690"))
    if open_window:  # the right window swung open: the sash leans out, real sky behind
        rect(px, 155, 70, 162, 147, P["cream"])
    # a corkboard with notes, and the clock: always nine
    rect(px, 14, 70, 58, 104, hx("8a5a3c")); rect(px, 16, 72, 56, 102, hx("c9a272"))
    for (x, y, col) in ((19, 75, "cream"), (33, 77, "pink"), (45, 74, "must"), (22, 88, "white"), (38, 90, "cream")):
        rect(px, x, y, x + 9, y + 8, P[col]); px[x + 4, y] = P["red"]
    cx, cy, rr = 70, 40, 9
    for y in range(-rr, rr + 1):
        for x in range(-rr, rr + 1):
            d = math.hypot(x, y)
            if d <= rr: px[cx + x, cy + y] = ink if d > rr - 1.4 else P["white"]
    for yy in range(cy - 6, cy + 1): px[cx, yy] = ink
    for xx in range(cx - 5, cx + 1): px[xx, cy] = ink
    # a plant on the radiator, string lights along the top
    for i in range(0, W, 9):
        y = 18 + int(4 * math.sin(i * 0.35))
        px[i, y] = hx(T["lamp"]); px[i, y + 1] = lerp(hx(T["lamp"]), ink, 0.4)
        if i + 9 < W:
            for xx in range(i, i + 9): px[xx, 18 + int(4 * math.sin(xx * 0.35)) - 1] = lerp(wall[1], ink, 0.5)
    # sun shafts from the windows across the wall and floor, dithered
    if T["beamk"] > 0:
        bc = hx(T["beam"])
        for y in range(100, H):
            for x in range(W):
                # two parallelogram shafts slanting down-left
                for wx in (104, 142):
                    sx = wx - (y - 100) * 0.55
                    d = abs(x - sx)
                    if d < 12:
                        f = T["beamk"] * (1 - d / 12) * (1 - (y - 100) / (H - 100) * 0.6)
                        px[x, y] = dith(px[x, y], lerp(px[x, y], bc, 0.5), f * 2.2, x, y)
    # tape marks on the floor
    for (x, y) in ((40, 240), (140, 240), (90, 266)):
        for d in range(-3, 4): px[x + d, y] = P["must"]; px[x, y + d] = P["must"]
    return im

for th in STUDIO:
    save_bg(studio(th), f"bg_studio_{th}")
save_bg(studio("dawn", open_window=True), "bg_studio_open")

# ---------------------------------------------------------------- the hallway: one-point perspective, the liminal heart of it
def hallway(theme):
    th = {
        "day": dict(wall=hx("d9ccb2"), wall2=hx("c4b59a"), lock=hx("6f9fb8"), lock2=hx("5a87a0"), door=hx("9a6a48"), floor1=hx("c8bda6"), floor2=hx("a89c86"), ceil=hx("e6ddca"), panel=hx("fffbea"), fog=hx("f4ead2"), fogk=0.55, end=hx("efe4cc")),
        "night": dict(wall=hx("3e4470"), wall2=hx("343a62"), lock=hx("344a72"), lock2=hx("2a3c60"), door=hx("4a3a4e"), floor1=hx("3a3e66"), floor2=hx("2e3258"), ceil=hx("2a2e50"), panel=hx("b8c8ff"), fog=hx("1c2040"), fogk=0.7, end=hx("232848")),
        "dream": dict(wall=hx("e6c6c8"), wall2=hx("d6b0b8"), lock=hx("b8a6d6"), lock2=hx("a08ec4"), door=hx("c48a8a"), floor1=hx("f0d8c8"), floor2=hx("d8b8b0"), ceil=hx("f6e2d8"), panel=hx("fff6e6"), fog=hx("fff0e0"), fogk=0.85, end=hx("fff6ea")),
    }[theme]
    im = new_im(); px = im.load()
    VX, VY = 90, 140
    FLOOR, CEIL, HALF, ZEND = 160.0, -50.0, 120.0, 14.0 if theme != "dream" else 60.0
    for y in range(H):
        for x in range(W):
            dx, dy = x - VX + 0.5, y - VY + 0.5
            cands = []
            if dy > 0: cands.append((FLOOR / dy, "floor"))
            if dy < 0: cands.append((CEIL / dy, "ceil"))
            if dx != 0: cands.append((HALF / abs(dx), "wall"))
            Z, kind = min(cands)
            if Z > ZEND: Z, kind = ZEND, "end"
            X, Y = dx * Z, dy * Z
            col = th["wall"]
            if kind == "floor":
                tile = (int(math.floor(Z * 1.2)) + int(math.floor(X / 40 + 100))) % 2
                col = th["floor1"] if tile else th["floor2"]
                # lights reflected on the polished floor
                if abs(X) < 34 and (Z % 3.0) < 0.9: col = lerp(col, th["panel"], 0.35)
            elif kind == "ceil":
                col = th["ceil"]
                if abs(X) < 30 and (Z % 3.0) < 0.9: col = th["panel"]
                elif abs(X) < 34 and (Z % 3.0) < 1.1: col = lerp(th["ceil"], th["panel"], 0.5)
            elif kind == "wall":
                seg = Z % 4.0
                col = th["wall"] if Y < 40 else th["wall2"]
                if 0.4 < seg < 1.6 and Y > 25:  # a classroom door
                    col = th["door"]
                    if 0.7 < seg < 1.3 and 45 < Y < 80: col = lerp(th["panel"], th["door"], 0.35)  # its little window
                    if seg < 0.5 or seg > 1.5 or Y < 30: col = lerp(th["door"], P["ink"], 0.4)
                elif 2.0 < seg < 3.8 and Y > 50:  # lockers
                    col = th["lock"] if int(seg * 5) % 2 else th["lock2"]
                    if 62 < Y < 66 or 70 < Y < 74: col = lerp(col, P["ink"], 0.3)
                if abs(Y - 160) < 3: col = lerp(col, P["ink"], 0.4)  # baseboard
            elif kind == "end":
                col = th["end"]
                if abs(X) < 34 and 30 < Y < 160: col = th["door"] if theme != "dream" else th["panel"]  # the door at the end
                if theme != "dream" and abs(X) < 20 and -22 < Y < -8: col = hx("5ed49a")  # EXIT
            # atmospheric perspective: everything far away dissolves into the haze
            f = min(1.0, (Z / ZEND) ** 0.9 * th["fogk"])
            px[x, y] = dith(col, lerp(col, th["fog"], f), f * 1.4, x, y) if f < 0.7 else lerp(col, th["fog"], f)
    # characters stand at y ~ 217; a darker strip where floor meets the near walls
    return im

for th in ("day", "night", "dream"):
    save_bg(hallway(th), f"bg_hall_{th}")

# ---------------------------------------------------------------- the empty stage and its ghost light
def stage(theme):
    th = {
        "ghost": dict(back=("1c1420", "2a1e2c"), floor=("3a2a30", "2a1e26"), pool=hx("ffd59a"), poolk=0.85),
        "red": dict(back=("2a0e18", "40141e"), floor=("4a1a22", "33121a"), pool=hx("ff6a5a"), poolk=0.9),
        "dawn": dict(back=("3a2c48", "54405e"), floor=("6a5058", "4e3a44"), pool=hx("ffe2c4"), poolk=0.7),
    }[theme]
    im = new_im(); px = im.load()
    back, floor = [hx(c) for c in th["back"]], [hx(c) for c in th["floor"]]
    for y in range(H):
        for x in range(W):
            if y < 205:
                col = ramp_col([back[0], back[1]], y / 205, x, y)
                if (x // 12) % 2 == 0: col = lerp(col, P["ink"], 0.18)  # curtain folds
                px[x, y] = col
            else:
                px[x, y] = ramp_col([floor[1], floor[0]], (y - 205) / (H - 205), x, y)
    for y in range(210, H, 12):
        for x in range(W): px[x, y] = lerp(px[x, y], P["ink"], 0.3)
    rect(px, 0, 204, W - 1, 205, P["ink"])
    glow(px, 90, 222, 70, th["pool"], th["poolk"], squash=0.35)
    glow(px, 90, 150, 60, th["pool"], th["poolk"] * 0.35)
    return im
for th in ("ghost", "red", "dawn"):
    save_bg(stage(th), f"bg_stage_{th}")

# ---------------------------------------------------------------- outside: the school, the field, the road home
def exterior():
    im = new_im(); px = im.load()
    sky = [hx("f6dcc0"), hx("c9e2ec"), hx("9fcde8")]
    for y in range(H):
        for x in range(W):
            px[x, y] = ramp_col(sky[::-1], y / 160, x, y) if y < 160 else hx("b7c9a0")
    rnd = random.Random(3)
    for (cx, cy, r) in ((40, 40, 14), (60, 44, 10), (140, 30, 12), (158, 36, 9)):
        glow(px, cx, cy, r * 1.6, hx("fffaf0"), 0.9, squash=0.45)
    for x in range(W):
        h = 150 + int(6 * math.sin(x * 0.07) + 3 * math.sin(x * 0.19))
        for y in range(h, 205): px[x, y] = dith(hx("9fbf88"), hx("87ab76"), (y - h) / 50, x, y)
    # the school: warm brick, white windows, a door
    rect(px, 30, 70, 150, 205, hx("c98e70")); rect(px, 30, 70, 150, 75, hx("a8705a"))
    rect(px, 22, 62, 158, 69, hx("7a4a3c")); rect(px, 26, 58, 154, 61, hx("94604a"))
    for x in range(40, 148, 22):
        for y0 in (84, 128):
            rect(px, x, y0, x + 12, y0 + 24, P["cream"]); rect(px, x + 2, y0 + 2, x + 10, y0 + 22, hx("8fb8d0"))
            rect(px, x + 6, y0 + 2, x + 6, y0 + 22, P["cream"])
            for yy in range(y0 + 2, y0 + 12): px[x + 3, yy] = hx("cfe6f2")
    rect(px, 36, 114, 144, 124, hx("6a3a44")); rect(px, 38, 116, 142, 122, hx("86465a"))
    rect(px, 74, 158, 106, 205, hx("5a3428")); rect(px, 77, 161, 103, 205, hx("7a4a34")); rect(px, 89, 161, 90, 205, hx("5a3428"))
    rect(px, 60, 200, 120, 205, hx("cfc4b4"))
    # trees either side with soft shadows
    for (tx, ty, r) in ((14, 150, 18), (166, 146, 20)):
        for y in range(ty - r, ty + r):
            for x in range(tx - r, tx + r):
                if 0 <= x < W and 0 <= y < H and math.hypot(x - tx, (y - ty) * 1.2) < r:
                    px[x, y] = dith(hx("6a9a64"), hx("84b478"), (ty - y + r) / (2 * r), x, y)
        rect(px, tx - 2, ty + r - 4, tx + 2, 205, hx("6a4a3a"))
    for y in range(206, H):
        for x in range(W):
            px[x, y] = dith(hx("cfc6b4"), hx("bdb3a0"), (y - 206) / 114, x, y)
            if (x % 18 == 0) or ((y - 206) % 14 == 0): px[x, y] = lerp(px[x, y], P["ink"], 0.12)
    # long morning shadows
    for y in range(206, H):
        for x in range(W):
            if (x + (y - 206) * 0.8) % 46 < 10: px[x, y] = lerp(px[x, y], hx("8a7a8a"), 0.25)
    return im
save_bg(exterior(), "bg_exterior")

def field(theme):
    th = {
        "gold": dict(sky=[hx("ffd7a8"), hx("ffc49a"), hx("f2a6a0"), hx("b8a6d0")], sun=hx("fff4d0"), grass=[hx("d8b86a"), hx("b89a52"), hx("8f7a44")], hill=hx("c9a868")),
        "noon": dict(sky=[hx("fff2dc"), hx("cfe8f4"), hx("a8d4ee"), hx("8cc4ea")], sun=hx("ffffff"), grass=[hx("a8c87a"), hx("8cb066"), hx("6e9452")], hill=hx("9cbf7c")),
    }[theme]
    im = new_im(); px = im.load()
    for y in range(H):
        for x in range(W):
            px[x, y] = ramp_col(th["sky"], 1 - y / 190, x, y) if y < 190 else th["grass"][0]
    glow(px, 130, 150, 50, th["sun"], 1.0)
    for y in range(-8, 9):
        for x in range(-8, 9):
            if x * x + y * y <= 64: px[130 + x, 150 + y] = th["sun"]
    for (cx, cy, r) in ((40, 60, 22), (70, 70, 14), (150, 50, 18)):
        glow(px, cx, cy, r * 1.5, hx("fff6ea"), 0.85, squash=0.4)
    for x in range(W):
        h = 168 + int(8 * math.sin(x * 0.05 + 1) + 4 * math.sin(x * 0.13))
        for y in range(h, 200): px[x, y] = dith(th["hill"], th["grass"][1], (y - h) / 30, x, y)
    # the school, small, far away on the hill, one window open and glowing
    rect(px, 20, 156, 52, 178, hx("b07a62")); rect(px, 18, 152, 54, 156, hx("7a4a3c"))
    for x in range(23, 50, 7): rect(px, x, 160, x + 3, 165, hx("8fb8d0"))
    rect(px, 44, 160, 47, 165, hx("fff0c0"))
    # telephone poles and wires: the most liminal thing outside
    for (x, top) in ((96, 120), (176, 108)):
        rect(px, x, top, x + 1, 200, hx("5a4040")); rect(px, x - 5, top + 3, x + 6, top + 4, hx("5a4040"))
    for (x0, y0, x1, y1) in ((96, 124, 176, 112), (90, 125, 0, 135), (96, 127, 176, 115)):
        for i in range(0, 101):
            f = i / 100
            xx = int(x0 + (x1 - x0) * f); yy = int(y0 + (y1 - y0) * f + math.sin(f * math.pi) * 5)
            if 0 <= xx < W: px[xx, yy] = hx("5a4040")
    for y in range(200, H):
        for x in range(W):
            f = (y - 200) / 120
            px[x, y] = ramp_col(th["grass"], 1 - f, x, y)
    rnd = random.Random(7)
    for _ in range(900):  # tall grass blades
        x = rnd.randrange(W); y = rnd.randrange(196, H); hgt = rnd.randrange(2, 6)
        for k_ in range(hgt):
            if y - k_ >= 0: px[x, y - k_] = th["grass"][2] if k_ == 0 else th["grass"][rnd.randrange(2)]
    return im
save_bg(field("gold"), "bg_field_gold")
save_bg(field("noon"), "bg_field_noon")

def street():
    im = new_im(); px = im.load()
    sky = [hx("f2b08a"), hx("c98a9a"), hx("7a6a9a"), hx("3e3c6a")]
    for y in range(H):
        for x in range(W):
            px[x, y] = ramp_col(sky, 1 - y / 200, x, y) if y < 200 else hx("4a4258")
    # houses with warm lit windows
    rnd = random.Random(11)
    x = -4
    while x < W:
        w = rnd.randrange(30, 44); h = rnd.randrange(46, 70)
        top = 200 - h
        body = hx(rnd.choice(["5a4a66", "4e4060", "604a5e", "54486a"]))
        rect(px, x, top, x + w, 200, body)
        for r_ in range(10):  # roof
            rect(px, x - 2 + r_, top - 10 + r_, x + w + 2 - r_, top - 10 + r_, lerp(body, P["ink"], 0.3))
        for wx in range(x + 5, x + w - 6, 11):
            for wy in (top + 8, top + 28):
                lit = rnd.random() < 0.6
                rect(px, wx, wy, wx + 6, wy + 8, hx("ffd98a") if lit else hx("3a3450"))
                if lit: glow(px, wx + 3, wy + 4, 9, hx("ffd98a"), 0.35)
        x += w + rnd.randrange(4, 10)
    # pavement and road
    for y in range(200, H):
        for x in range(W):
            if y < 214: px[x, y] = dith(hx("8a7a86"), hx("766874"), (y - 200) / 14, x, y)
            else: px[x, y] = dith(hx("4a4258"), hx("3a3448"), (y - 214) / 106, x, y)
    for x in range(0, W, 24): rect(px, x, 262, x + 12, 263, hx("d8c8a0"))
    return im
save_bg(street(), "bg_street")

# ---------------------------------------------------------------- grain and light textures (used translucent over everything)
for i in range(4):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gp = g.load()
    rnd = random.Random(100 + i)
    for _ in range(2600):
        x = rnd.randrange(W); y = rnd.randrange(H)
        gp[x, y] = (255, 244, 220, rnd.randrange(16, 40)) if rnd.random() < 0.5 else (43, 27, 41, rnd.randrange(20, 46))
    save_im(g, f"grain{i}")

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
print(len(manifest["sprites"]), "sprites")
