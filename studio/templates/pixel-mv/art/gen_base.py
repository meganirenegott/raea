# Pixel art for "Nine AM at Acting School": every sprite and background, drawn at logical resolution
# (the stage is 180x320, shown 6x at 1080x1920). Run: python -I art/gen.py OUT_DIR
import json, math, os, random, sys
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

def hx(s):
    s = s.lstrip("#")
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)

P = {k: hx(v) for k, v in {
    "ink": "1b1325", "white": "fff4e6", "cream": "f3e3c3", "grey": "9a95a6", "greyd": "6a6577",
    "skin1": "f2c39b", "skin1s": "d99a74", "skin2": "c98a5e", "skin2s": "a66a44", "skin3": "8a5636", "skin3s": "6a3e26",
    "hairD": "2a1d2e", "hairB": "6b3b25", "hairG": "b8b3c4", "hairY": "e8c060", "hairR": "c4522e",
    "red": "e8504a", "redd": "b13246", "pink": "f08fb0", "teal": "2f8f8a", "teald": "1f6266",
    "must": "e9b44c", "mustd": "c08a2e", "purp": "7b4ea3", "purpd": "57347a", "blk": "2f2838", "blkl": "463d52", "blkd": "1f1a27",
    "blue": "4f7fd9", "blued": "3a5aa8", "green": "6cbf6a", "greend": "3f8a4d", "orange": "f08a3c",
}.items()}

class Canvas:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.px = [[None] * w for _ in range(h)]
    def r(s, x0, y0, x1, y1, c):  # inclusive rect
        for y in range(max(0, y0), min(s.h - 1, y1) + 1):
            for x in range(max(0, x0), min(s.w - 1, x1) + 1):
                s.px[y][x] = c
    def p(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.px[y][x] = c
    def get(s, x, y):
        return s.px[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def outline(s, c=None):
        c = c or P["ink"]
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.px[y][x] is None and any(s.get(x + dx, y + dy) not in (None, "OUT") and s.get(x + dx, y + dy) != c
                                              for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: s.px[y][x] = c
    def img(s):
        im = Image.new("RGBA", (s.w, s.h), (0, 0, 0, 0))
        for y in range(s.h):
            for x in range(s.w):
                if s.px[y][x] is not None: im.putpixel((x, y), s.px[y][x])
        return im
    def save(s, name):
        s.img().save(os.path.join(OUT, name + ".png"))

def grid(rows, pal, outline=True):
    """A sprite from strings; each char a key in pal, '.' clear."""
    c = Canvas(len(rows[0]) + 2, len(rows) + 2)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".": c.p(x + 1, y + 1, pal[ch])
    if outline: c.outline()
    return c

# ---------------------------------------------------------------- people
# Poses as part rects on a 26x44 canvas, feet on y=40. Each part: list of (x0,y0,x1,y1).
def pose_parts(pose, tall=0):
    T = tall
    hy = 5 - T  # head top
    P_ = {}
    if pose in ("stand", "walk1", "walk2", "armsup", "point", "shrug", "jump", "hide", "slump", "fingerup"):
        P_["head"] = [(9, hy, 16, hy + 7)]
        P_["neck"] = [(12, hy + 8, 13, hy + 8)]
        ty0 = hy + 9; ty1 = 22
        P_["torso"] = [(9, ty0, 16, ty1)]
        P_["hips"] = [(9, 23, 16, 25)]
        lx = {"walk1": (8, 15), "walk2": (10, 13), "jump": (7, 16)}.get(pose, (9, 14))
        if pose == "jump":
            P_["legL"] = [(8, 26, 10, 31), (7, 32, 9, 37)]
            P_["legR"] = [(15, 26, 17, 31), (16, 32, 18, 37)]
            P_["footL"] = [(5, 38, 9, 38)]; P_["footR"] = [(16, 38, 20, 38)]
        else:
            P_["legL"] = [(lx[0], 26, lx[0] + 2, 38)]
            P_["legR"] = [(lx[1], 26, lx[1] + 2, 38)]
            P_["footL"] = [(lx[0] - 1, 39, lx[0] + 2, 40)]; P_["footR"] = [(lx[1], 39, lx[1] + 3, 40)]
        if pose in ("stand", "hide", "slump"):
            a = 0 if pose != "slump" else 2
            P_["armL"] = [(7, ty0, 8, 22 + a)]; P_["armR"] = [(17, ty0, 18, 22 + a)]
            P_["handL"] = [(7, 23 + a, 8, 24 + a)]; P_["handR"] = [(17, 23 + a, 18, 24 + a)]
            if pose == "hide":  # both hands behind back: arms short
                P_["armL"] = [(7, ty0, 8, 19)]; P_["armR"] = [(17, ty0, 18, 19)]
                P_.pop("handL"); P_.pop("handR")
        elif pose == "walk1":
            P_["armL"] = [(7, ty0, 8, 20), (6, 21, 7, 22)]; P_["handL"] = [(5, 23, 6, 24)]
            P_["armR"] = [(17, ty0, 18, 21), (18, 22, 19, 22)]; P_["handR"] = [(18, 23, 19, 24)]
        elif pose == "walk2":
            P_["armL"] = [(7, ty0, 8, 21), (6, 22, 7, 22)]; P_["handL"] = [(6, 23, 7, 24)]
            P_["armR"] = [(17, ty0, 18, 20), (18, 21, 19, 22)]; P_["handR"] = [(19, 23, 20, 24)]
        elif pose in ("armsup", "jump"):
            P_["armL"] = [(7, ty0, 8, ty0 + 1), (5, hy - 1, 6, ty0 + 1)]; P_["handL"] = [(5, hy - 3, 6, hy - 2)]
            P_["armR"] = [(17, ty0, 18, ty0 + 1), (19, hy - 1, 20, ty0 + 1)]; P_["handR"] = [(19, hy - 3, 20, hy - 2)]
        elif pose == "point":
            P_["armL"] = [(7, ty0, 8, 22)]; P_["handL"] = [(7, 23, 8, 24)]
            P_["armR"] = [(17, ty0, 24, ty0 + 1)]; P_["handR"] = [(25, ty0, 25, ty0 + 1)]
        elif pose == "fingerup":  # one arm straight up, a fist with one finger (the classic)
            P_["armL"] = [(7, ty0, 8, 22)]; P_["handL"] = [(7, 23, 8, 24)]
            P_["armR"] = [(17, ty0, 18, ty0 + 1), (19, hy - 1, 20, ty0 + 1)]; P_["handR"] = [(19, hy - 3, 21, hy - 2), (20, hy - 6, 20, hy - 4)]
        elif pose == "shrug":
            P_["armL"] = [(6, ty0, 8, ty0 + 3), (4, ty0 - 2, 5, ty0 + 3)]; P_["handL"] = [(3, ty0 - 4, 5, ty0 - 3)]
            P_["armR"] = [(17, ty0, 19, ty0 + 3), (20, ty0 - 2, 21, ty0 + 3)]; P_["handR"] = [(20, ty0 - 4, 22, ty0 - 3)]
    elif pose == "sit":  # on the floor, hugging knees, facing right-ish
        P_["head"] = [(8, 17, 15, 24)]
        P_["neck"] = [(11, 25, 12, 25)]
        P_["torso"] = [(8, 26, 14, 35)]
        P_["hips"] = [(8, 36, 15, 39)]
        P_["legL"] = [(15, 27, 18, 38)]
        P_["legR"] = [(16, 28, 18, 38)]
        P_["footL"] = [(17, 39, 21, 40)]; P_["footR"] = [(17, 39, 21, 40)]
        P_["armL"] = [(13, 28, 19, 29)]; P_["armR"] = [(13, 30, 19, 31)]
        P_["handL"] = [(19, 28, 20, 31)]; P_["handR"] = [(19, 28, 20, 31)]
    elif pose == "chair":  # sitting on a chair seen from the front, hands on knees
        P_["head"] = [(9, 13, 16, 20)]
        P_["neck"] = [(12, 21, 13, 21)]
        P_["torso"] = [(9, 22, 16, 29)]
        P_["hips"] = [(8, 30, 17, 32)]
        P_["legL"] = [(8, 33, 10, 38)]; P_["legR"] = [(15, 33, 17, 38)]
        P_["footL"] = [(7, 39, 10, 40)]; P_["footR"] = [(15, 39, 18, 40)]
        P_["armL"] = [(7, 22, 8, 29)]; P_["armR"] = [(17, 22, 18, 29)]
        P_["handL"] = [(7, 30, 8, 31)]; P_["handR"] = [(17, 30, 18, 31)]
    return P_

def fill(c, rects, col):
    for (x0, y0, x1, y1) in rects: c.r(x0, y0, x1, y1, col)

SKINS = {"a": ("skin1", "skin1s"), "b": ("skin2", "skin2s"), "c": ("skin3", "skin3s")}

def person(pose="stand", outfit=4, shoes=True, face="smile", skin="a", hair="mop", hairc="hairD",
           top=None, legs="blk", hat="beret", tall=0, glasses=False, scarf=True, coat="teal", sweater="must",
           clipboard=False, holding=None):
    c = Canvas(28, 44)
    pp = pose_parts(pose, tall)
    sk, sks = P[SKINS[skin][0]], P[SKINS[skin][1]]
    # skin base
    for part in ("head", "neck", "torso", "hips", "legL", "legR", "footL", "footR", "armL", "armR", "handL", "handR"):
        if part in pp: fill(c, pp[part], sk)
    # underwear (layer 0): a white vest and red heart boxers
    fill(c, pp["torso"], P["white"])
    fill(c, pp["hips"], P["red"])
    x0, y0, x1, y1 = pp["hips"][0]
    for x in range(x0 + 1, x1, 3): c.p(x, y0 + 1, P["pink"])
    for leg in ("legL", "legR"):
        lx0, ly0, lx1, ly1 = pp[leg][0]
        c.r(lx0, ly0, lx1, ly0 + 1, P["red"])
    # layer 1: rehearsal blacks (or a coloured top for classmates)
    if outfit >= 1:
        tcol = P[top] if top else P["blk"]
        fill(c, pp["torso"], tcol)
        for a in ("armL", "armR"): fill(c, pp[a], tcol)
        fill(c, pp["hips"], P[legs]); fill(c, pp["legL"], P[legs]); fill(c, pp["legR"], P[legs])
    # layer 2: sweater
    if outfit >= 2 and sweater:
        fill(c, pp["torso"], P[sweater]); fill(c, pp["armL"], P[sweater]); fill(c, pp["armR"], P[sweater])
        x0, y0, x1, y1 = pp["torso"][0]
        c.r(x0, y1, x1, y1, P[sweater + "d"])
        for y in range(y0 + 2, y1 - 1, 3): c.r(x0 + 1, y, x1 - 1, y, P[sweater + "d"])
    # layer 3: long coat and scarf
    if outfit >= 3 and coat:
        x0, y0, x1, y1 = pp["torso"][0]
        fill(c, pp["torso"], P[coat]); fill(c, pp["armL"], P[coat]); fill(c, pp["armR"], P[coat])
        if pose not in ("sit", "chair"):
            c.r(x0 - 1, y1 + 1, x1 + 1, y1 + 9, P[coat])
            c.r((x0 + x1) // 2, y0 + 1, (x0 + x1) // 2, y1 + 9, P[coat + "d"])
            for y in (y0 + 3, y0 + 6, y1 - 1): c.p((x0 + x1) // 2 + 1, y, P["must"])
        if scarf:
            nx0, ny0, nx1, ny1 = pp["neck"][0]
            c.r(x0, ny0, x1, ny1 + 1, P["red"])
            c.r(x1 - 2, ny1 + 2, x1 - 1, ny1 + 8, P["red"]); c.r(x1 - 2, ny1 + 8, x1 - 1, ny1 + 8, P["redd"])
    # hands and feet stay skin; shoes
    for h in ("handL", "handR"):
        if h in pp: fill(c, pp[h], sk)
    if shoes:
        for f in ("footL", "footR"):
            fx0, fy0, fx1, fy1 = pp[f][0]
            c.r(fx0, fy0 - 1, fx1, fy1, P["white"]); c.r(fx0, fy1, fx1, fy1, P["greyd"]); c.p(fx0 + 1, fy0, P["red"])
    # head: hair
    hx0, hy0, hx1, hy1 = pp["head"][0]
    hc = P[hairc]
    if hair == "mop":
        c.r(hx0 - 1, hy0 - 2, hx1 + 1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy0 + 4, hc); c.r(hx1, hy0, hx1 + 1, hy0 + 3, hc)
        for x in range(hx0, hx1 + 1, 2): c.p(x, hy0 + 2, hc)
    elif hair == "bun":
        c.r(hx0, hy0 - 1, hx1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy0 + 3, hc); c.r(hx1, hy0, hx1 + 1, hy0 + 3, hc)
        c.r(hx0 + 2, hy0 - 4, hx1 - 2, hy0 - 2, hc)
    elif hair == "long":
        c.r(hx0 - 1, hy0 - 2, hx1 + 1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy1 + 4, hc); c.r(hx1, hy0, hx1 + 1, hy1 + 4, hc)
    elif hair == "short":
        c.r(hx0, hy0 - 1, hx1, hy0 + 1, hc); c.p(hx0 - 1, hy0 + 1, hc); c.p(hx1 + 1, hy0 + 1, hc)
    elif hair == "afro":
        c.r(hx0 - 2, hy0 - 4, hx1 + 2, hy0 + 2, hc); c.r(hx0 - 2, hy0, hx0, hy0 + 5, hc); c.r(hx1, hy0, hx1 + 2, hy0 + 5, hc)
    elif hair == "bob":
        c.r(hx0 - 1, hy0 - 2, hx1 + 1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy1, hc); c.r(hx1, hy0, hx1 + 1, hy1, hc)
    elif hair == "pony":
        c.r(hx0 - 1, hy0 - 2, hx1 + 1, hy0 + 1, hc); c.r(hx1 + 1, hy0, hx1 + 3, hy0 + 6, hc)
    if outfit >= 4 and hat == "beret":
        c.r(hx0 - 2, hy0 - 4, hx1 + 1, hy0 - 1, P["purp"]); c.r(hx0 - 2, hy0 - 1, hx1 + 1, hy0 - 1, P["purpd"]); c.p(hx0 + 3, hy0 - 5, P["purpd"])
        c.r(hx1 + 1, hy0 - 8, hx1 + 2, hy0 - 6, P["must"]); c.r(hx1 + 2, hy0 - 10, hx1 + 3, hy0 - 8, P["must"]); c.p(hx1, hy0 - 5, P["white"])
    # face
    ex = hx0 + 2; ey = hy0 + 4
    ink = P["ink"]
    if face == "blink":
        c.r(ex, ey + 1, ex + 1, ey + 1, ink); c.r(ex + 3, ey + 1, ex + 4, ey + 1, ink)
    elif face == "tired":
        c.r(ex, ey + 1, ex + 1, ey + 1, ink); c.r(ex + 3, ey + 1, ex + 4, ey + 1, ink)
        c.r(ex, ey + 2, ex + 1, ey + 2, sks); c.r(ex + 3, ey + 2, ex + 4, ey + 2, sks)
    elif face == "shock":
        c.r(ex, ey - 1, ex, ey + 1, ink); c.r(ex + 4, ey - 1, ex + 4, ey + 1, ink)
    elif face == "side":  # looking to the right
        c.r(ex + 1, ey, ex + 1, ey + 1, ink); c.r(ex + 4, ey, ex + 4, ey + 1, ink)
    else:
        c.r(ex, ey, ex, ey + 1, ink); c.r(ex + 4, ey, ex + 4, ey + 1, ink)
    my = hy0 + 7
    mx = hx0 + 3
    if face in ("smile", "blink"):
        c.p(mx - 1, my - 1, ink); c.r(mx, my, mx + 1, my, ink); c.p(mx + 2, my - 1, ink)
        c.p(hx0 + 1, my - 1, P["pink"]); c.p(hx1 - 1, my - 1, P["pink"])
    elif face == "sing":
        c.r(mx, my - 1, mx + 1, my, P["redd"]); c.p(hx0 + 1, my - 1, P["pink"]); c.p(hx1 - 1, my - 1, P["pink"])
    elif face == "shock":
        c.r(mx, my - 1, mx + 1, my, ink)
    elif face in ("flat", "tired", "side"):
        c.r(mx, my, mx + 1, my, ink)
    elif face == "sad":
        c.r(mx, my - 1, mx + 1, my - 1, ink); c.p(mx - 1, my, ink); c.p(mx + 2, my, ink)
    elif face == "grin":
        c.r(mx - 1, my - 1, mx + 2, my, ink); c.r(mx, my - 1, mx + 1, my - 1, P["white"])
    if glasses:
        c.r(ex - 1, ey - 1, ex + 1, ey + 1, ink); c.r(ex + 3, ey - 1, ex + 5, ey + 1, ink)
        c.p(ex, ey, P["white"]); c.p(ex + 4, ey, P["white"]); c.p(ex + 2, ey - 1, ink)
    if clipboard:
        hx0_, hy0_, _, _ = pp.get("handR", [(17, 23, 18, 24)])[0]
        c.r(hx0_ - 2, hy0_ - 6, hx0_ + 3, hy0_ + 1, P["hairB"]); c.r(hx0_ - 1, hy0_ - 5, hx0_ + 2, hy0_, P["white"])
        c.r(hx0_ - 1, hy0_ - 4, hx0_ + 1, hy0_ - 4, P["grey"]); c.r(hx0_ - 1, hy0_ - 2, hx0_ + 2, hy0_ - 2, P["grey"])
    c.outline()
    return c

# the hero: every pose x outfit x face, plus shoes on/off
POSES = ["stand", "walk1", "walk2", "armsup", "point", "shrug", "jump", "hide", "slump", "sit", "fingerup", "chair"]
FACES = ["smile", "blink", "sing", "flat", "sad", "shock", "tired", "grin", "side"]
manifest = {"sprites": {}}
def save(c, name):
    c.save(name); manifest["sprites"][name] = [c.w, c.h]

for pose in POSES:
    for o in range(5):
        for face in FACES:
            for sh in (1, 0):
                save(person(pose, o, bool(sh), face), f"hero_{pose}_{o}{'s' if sh else ''}_{face}")

# the teacher: tall, black turtleneck, grey bun, round glasses, red scarf, clipboard
for pose in ("stand", "point", "shrug", "armsup", "walk1", "walk2", "chair"):
    for face in ("flat", "sad", "smile", "shock", "blink", "sing"):
        save(person(pose, 3, True, face, skin="a", hair="bun", hairc="hairG", tall=2, glasses=True, coat="blk",
                    sweater=None, clipboard=pose in ("stand", "chair", "walk1", "walk2"), hat=None), f"teacher_{pose}_{face}")

# classmates
CLASS = [
    dict(skin="b", hair="afro", hairc="hairD", top="green"),
    dict(skin="a", hair="long", hairc="hairY", top="pink"),
    dict(skin="c", hair="short", hairc="hairD", top="blue"),
    dict(skin="a", hair="bob", hairc="hairR", top="orange"),
    dict(skin="b", hair="pony", hairc="hairB", top="purp"),
    dict(skin="c", hair="bun", hairc="hairD", top="teal"),
]
for i, cm in enumerate(CLASS):
    for pose in ("stand", "armsup", "jump", "sit", "chair", "shrug", "point", "walk1", "walk2", "slump"):
        for face in ("smile", "flat", "sing", "blink", "shock", "tired", "sad"):
            save(person(pose, 1, False, face, hat=None, **cm), f"mate{i}_{pose}_{face}")

# ---------------------------------------------------------------- props
k = {"k": P["ink"], "w": P["white"], "r": P["red"], "R": P["redd"], "m": P["must"], "M": P["mustd"], "t": P["teal"],
     "T": P["teald"], "p": P["purp"], "P": P["purpd"], "g": P["grey"], "G": P["greyd"], "b": P["blue"], "B": P["blued"],
     "n": P["green"], "N": P["greend"], "c": P["cream"], "s": P["skin1"], "S": P["skin1s"], "h": P["hairB"], "o": P["orange"],
     "i": P["pink"], "d": P["blk"], "D": P["blkl"]}
PROPS = {
    "heart": [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
    "star": ["...m...", "...m...", "mmmmmmm", ".mmmmm.", "..mmm..", ".mm.mm.", "m.....m"],
    "coin": [".mmmm.", "mmMMmm", "mMmmmm", "mMmmmm", "mmMMmm", ".mmmm."],
    "note": ["mmmmmmmmmm", "mMMMMMMMmm", "mmmmmmmmmm", "mMMMMMMmmm", "mmmmmmmmmm", "mMMMMmmmmm", "mmmmmmmmmm", "mmmmmmmmmM"],
    "qmark": [".www.", "w...w", "...w.", "..w..", "..w..", ".....", "..w.."],
    "excl": ["ww", "ww", "ww", "ww", "..", "ww"],
    "shoes_hero": ["........", "wwww.wwww", "wrwwwwrww", "GGGGGGGGG"],
    "shoe_a": ["..dd", "dddd", "GGGG"],
    "shoe_b": ["..rr", "rrrr", "GGGG"],
    "shoe_c": ["..bb", "bbbb", "GGGG"],
    "shoe_d": ["..nn", "nnnn", "GGGG"],
    "shoe_e": ["..mm", "mmmm", "GGGG"],
    "shoe_f": ["..ii", "iiii", "GGGG"],
    "beret": [".......m", "......mm", "..P..mm.", ".pppppw.", "ppppppp.", "PPPPPPP."],
    "coat": ["..rr.rr..", ".ttTtTtt.", "tttTtTttt", "tt.tTt.tt", "tt.tTt.tt", "tt.tmt.tt", "...tTt...", "...tTt...", "..ttTtt..", "..ttTtt.."],
    "sweater": ["mm.mm.mm", "mmmmmmmm", "mMMMMMMm", "mmmmmmmm", "mMMMMMMm", "mmmmmmmm", "MMMMMMMM"],
    "blacks": ["dddddd", "dDddDd", "dddddd", "dd..dd", "dd..dd", "dd..dd", "dd..dd"],
    "suitcase": ["..kkk..", "..k.k..", "ooooooo", "oMoooMo", "ooooooo", "oMoooMo", "ooooooo"],
    "suitcase2": ["..kkk..", "..k.k..", "bbbbbbb", "bwbbbwb", "bbbbbbb", "bwbbbwb", "bbbbbbb"],
    "plane": ["......w.....", ".....ww.....", "wwwwwwwwwwbw", ".bbbbbwwwwww", ".....ww.....", "......w....."],
    "cloud": ["....wwww....", "..wwwwwwww..", ".wwwwwwwwwww", "wwwwwwwwwwww", ".cccccccccc."],
    "mask_comedy": [".mmmmmmm.", "mmmmmmmmm", "mkkmmmkkm", "mmmmmmmmm", "mkmmmmmkm", "mmkkkkkmm", ".mmmmmmm.", "..mmmmm.."],
    "mask_tragedy": [".bbbbbbb.", "bbbbbbbbb", "bkkbbbkkb", "bbbbbbbbb", "bbbbbbbbb", "bbkkkkkbb", ".kbbbbbk.", "..bbbbb.."],
    "mask_smile": [".wwwwww.", "wwwwwwww", "wkwwwwkw", "wwwwwwww", "kwwwwwwk", ".kkkkkk.", "..wwww.."],
    "stopwatch": ["...kk...", "..gggg..", ".gwwwwg.", "gwwwkwwg", "gwwwkwwg", "gwwkkwwg", "gwwwwwwg", ".gwwwwg.", "..gggg.."],
    "eraser": ["iiiiiiiiiiii", "iiiiiiiiiiii", "bbbbbbbbbbbb", "BBBBBBBBBBBB", "wwwwwwwwwwww", "wwwwwwwwwwww"],
    "calculator": ["gggggggg", "gnnnnnng", "gNNNNNNg", "gggggggg", "gwgwgwgg", "gggggggg", "gwgwgwgg", "gggggggg", "gwgwgrgg", "gggggggg"],
    "balloon": [".rrrr.", "rrrrrr", "rwrrrr", "rrrrrr", ".rrrr.", "..rr..", "...k..", "..k...", "...k..", "....k."],
    "box": ["mmmmmmmm", "mMMMMMMm", "mMmmmmMm", "mMmmmmMm", "mMMMMMMm", "mmmmmmmm"],
    "tumbleweed": [".hh.hh.", "h.h.h.h", ".hhhhh.", "hh.h.hh", ".hhhhh.", "h.h.h.h", ".hh.hh."],
    "cricket": ["n.....n", ".n...n.", "..nnn..", ".nNnNn.", "n.n.n.n"],
    "trophy": ["mmmmmmm", "m.mmm.m", ".mmmmm.", "..mmm..", "...m...", "..MMM..", ".MMMMM."],
    "diploma": ["cccccccccc", "c........c", "cccccccccc", "....rr....", "....rr....", "...r..r..."],
    "zzz": ["wwww.....", "..w......", ".w.......", "wwww.www.", ".....w...", "....www.."],
    "receipt": ["wwwwwwww", "wgggggww", "wwwwwwww", "wgggwwww", "wwwwwwww", "wggggggw", "wwwwwwww", "wgggwgww", "wwwwwwww", "w.w.w.w."],
    "sticky_r": ["rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrRR"],
    "sticky_y": ["mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmmm", "mmmmmmmmmmMM"],
    "sticky_p": ["iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiii", "iiiiiiiiiiPP"],
    "eye_open": ["....wwwwwww....", "..wwwwwwwwwww..", ".wwwwkkkkkwwww.", "wwwwkkkkkkkwwww", "wwwwkkwkkkkwwww", "wwwwkkkkkkkwwww", ".wwwwkkkkkwwww.", "..wwwwwwwwwww..", "....wwwwwww...."],
    "eye_shut": ["...............", "...............", "...............", "...............", "kkkkkkkkkkkkkkk", ".k..k..k..k..k.", "...............", "...............", "..............."],
    "blob1": ["..pppp..", ".pppppp.", "pwkppwkp", "pppppppp", "pppkkppp", "pppppppp", ".p.pp.p."],
    "blob2": ["........", "..pppp..", ".pwkpwkp", "pppppppp", "pppkkppp", "pppppppp", "pp.pp.pp"],
    "clapper": ["kwkwkwkwkw", "wkwkwkwkwk", "kkkkkkkkkk", "kwwwwwwwwk", "kwwwwwwwwk", "kwwwwwwwwk", "kkkkkkkkkk"],
    "rabbit": [".w...w.", ".w...w.", ".ww.ww.", "wwwwwww", "wkwwwkw", "wwwiwww", ".wwwww."],
    "tophat": ["..kkkk..", "..kkkk..", "..krrk..", "kkkkkkkk"],
    "spark": ["...m...", "..mwm..", ".mwwwm.", "mwwwwwm", ".mwwwm.", "..mwm..", "...m..."],
    "pow": ["m..m..m", ".mmmmm.", "mmrrrmm", ".mrwrm.", "mmrrrmm", ".mmmmm.", "m..m..m"],
    "sweat": [".b.", "bbb", "bbb", ".b."],
    "metronome": ["...k...", "...k...", "..gkg..", "..gkg..", ".ggkgg.", ".ggggg.", "ggggggg", "hhhhhhh"],
    "gear": [".g.g.g.", "ggggggg", ".gGGGg.", "ggG.Ggg", ".gGGGg.", "ggggggg", ".g.g.g."],
    "freebox": ["nnnnnnnn", "nNNNNNNn", "nNnnnnNn", "nNNNNNNn", "nnnnnnnn"],
    "chair": ["dddddd", "d....d", "dddddd", "dddddd", "d....d", "d....d", "d....d"],
    "mosaic": ["sSsS", "SsSs", "sSsS", "SsSs"],
    "hand_red": ["....rr", "...rrr", "rrrrrr", "rrrrr.", "rrrr.."],
}
for name, rows in PROPS.items():
    save(grid(rows, k), name)

# a stamp: a red rubber-stamp rectangle with no words (the words are the page's)
def stamp(w, h, col):
    c = Canvas(w, h)
    c.r(0, 0, w - 1, h - 1, col); c.r(2, 2, w - 3, h - 3, None)
    for x in range(2, w - 2, 5): c.p(x, 1, None)
    return c
save(stamp(40, 14, P["red"]), "stamp_red")

# spotlight cone (drawn translucent in the page)
c = Canvas(60, 200)
for y in range(200):
    half = 6 + int(y * 0.13)
    c.r(30 - half, y, 30 + half, y, P["cream"])
save(c, "spotcone")

# ---------------------------------------------------------------- backgrounds (180 x 320)
W, H = 180, 320
def studio(theme):
    T = {
        "morning": dict(wall="3a2d4f", wall2="2f2442", trim="4a3a60", floor="9a6440", floor2="7d4f33", sky="a9dcf2", sky2="f6d79a", beam=0.18, lamp="f6d79a"),
        "day": dict(wall="3c2f52", wall2="312645", trim="4d3d64", floor="a06a44", floor2="835438", sky="8fd0f2", sky2="c7ecff", beam=0.14, lamp="fff1c0"),
        "afternoon": dict(wall="4a2f4a", wall2="3b243c", trim="5a3a58", floor="a35f3a", floor2="854a2c", sky="f2b26b", sky2="f8d88a", beam=0.2, lamp="ffd08a"),
        "red": dict(wall="3a1424", wall2="2b0e1b", trim="4d1a2e", floor="5a2230", floor2="471a26", sky="3a1c3a", sky2="5a2448", beam=0.0, lamp="ff5a5a"),
        "night": dict(wall="1d2240", wall2="171b33", trim="262c52", floor="34365e", floor2="2a2b4d", sky="141a3a", sky2="2a3366", beam=0.0, lamp="9fb4ff"),
        "dawn": dict(wall="3d3358", wall2="322a49", trim="4e4370", floor="a8724c", floor2="8a5b3c", sky="ffd1a1", sky2="ff9e8a", beam=0.22, lamp="ffe3b0"),
    }[theme]
    t = {k_: hx(v) for k_, v in T.items() if isinstance(v, str)}
    c = Canvas(W, H)
    c.r(0, 0, W - 1, 205, t["wall"])
    for x in range(0, W, 24): c.r(x, 0, x + 11, 205, t["wall2"])  # drapes, in panels
    for x in range(0, W, 24):
        c.r(x + 11, 0, x + 11, 205, t["trim"])
    c.r(0, 30, W - 1, 33, P["ink"])  # lighting truss
    for lx in (30, 90, 150):
        c.r(lx - 5, 34, lx + 5, 42, P["blk"]); c.r(lx - 4, 42, lx + 4, 43, t["lamp"])
    # window on the right
    c.r(118, 88, 166, 156, P["cream"]); c.r(121, 91, 163, 153, t["sky"]); c.r(121, 125, 163, 153, t["sky2"])
    c.r(141, 91, 143, 153, P["cream"]); c.r(121, 121, 163, 123, P["cream"]); c.r(116, 156, 168, 159, P["cream"])
    # door on the left, with a sign
    c.r(10, 120, 44, 205, P["hairB"]); c.r(13, 123, 41, 205, hx("8a4f2c")); c.r(36, 160, 38, 163, P["must"])
    c.r(16, 128, 38, 136, P["cream"])
    # the clock: always nine
    cx, cy, rr = 90, 72, 11
    for y in range(-rr, rr + 1):
        for x in range(-rr, rr + 1):
            d = math.hypot(x, y)
            if d <= rr: c.p(cx + x, cy + y, P["ink"] if d > rr - 1.5 else P["white"])
    c.r(cx, cy - 8, cx, cy, P["ink"]); c.r(cx - 6, cy, cx, cy, P["ink"])
    for a in range(12):
        ang = a * math.pi / 6
        c.p(cx + round(math.sin(ang) * 8.6), cy - round(math.cos(ang) * 8.6), P["greyd"])
    # floor: planks
    c.r(0, 206, W - 1, H - 1, t["floor"])
    for y in range(210, H, 9): c.r(0, y, W - 1, y, t["floor2"])
    rnd = random.Random(theme)
    for y in range(210, H, 9):
        for _ in range(3):
            x = rnd.randrange(0, W); c.r(x, y + 1, x, y + 8, t["floor2"])
    c.r(0, 205, W - 1, 206, P["ink"])
    # tape marks
    for (x, y) in ((40, 238), (140, 238), (90, 262)):
        c.r(x - 3, y, x + 3, y, P["must"]); c.r(x, y - 2, x, y + 2, P["must"])
    im = c.img()
    if t.get("sky") and T["beam"] > 0:  # sun beam from the window onto the floor
        px = im.load()
        for y in range(160, H):
            f = (y - 160) / (H - 160)
            xa = int(120 - 70 * f); xb = int(166 - 30 * f)
            for x in range(max(0, xa), min(W, xb)):
                r_, g_, b_, a_ = px[x, y]
                px[x, y] = (min(255, int(r_ + (255 - r_) * T["beam"])), min(255, int(g_ + (240 - g_) * T["beam"])), min(255, int(b_ + (200 - b_) * T["beam"] * 0.6)), 255)
    return im

def save_im(im, name):
    im.save(os.path.join(OUT, name + ".png")); manifest["sprites"][name] = list(im.size)

for th in ("morning", "day", "afternoon", "red", "night", "dawn"):
    save_im(studio(th), f"bg_studio_{th}")

# the studio with the window open (the coda)
im = studio("dawn")
c = Canvas(W, H)
c.r(141, 91, 163, 153, hx("ffd1a1")); c.r(141, 125, 163, 153, hx("ff9e8a"))
c.r(164, 88, 176, 156, P["cream"])
ov = c.img(); im.alpha_composite(ov); save_im(im, "bg_studio_open")

# exterior: the school on a sunny morning
c = Canvas(W, H)
c.r(0, 0, W - 1, H - 1, hx("9fd8f2"))
for y in range(0, 120): c.r(0, y, W - 1, y, hx("9fd8f2") if y > 60 else hx("8ccdf0"))
c.r(0, 150, W - 1, 205, hx("cfe9c4"))
for (x, y, w) in ((0, 150, 40), (30, 140, 50), (120, 145, 60)): c.r(x, y, x + w, 205, hx("a7d39b"))
# the building
c.r(28, 70, 152, 205, hx("d9b48a")); c.r(28, 70, 152, 76, hx("b88a5e"))
c.r(20, 62, 160, 70, hx("8a4f2c")); c.r(24, 58, 156, 62, hx("a86a3a"))
for x in range(38, 150, 22):
    c.r(x, 84, x + 12, 110, P["cream"]); c.r(x + 2, 86, x + 10, 108, hx("6aa6c8")); c.r(x + 6, 86, x + 6, 108, P["cream"])
c.r(36, 116, 144, 128, hx("7b2f3e")); c.r(38, 118, 142, 126, hx("962f45"))  # sign band
c.r(70, 140, 110, 205, hx("6b3b25")); c.r(74, 144, 106, 205, hx("8a4f2c")); c.r(89, 144, 90, 205, hx("6b3b25"))
for x in range(30, 70, 10): c.r(x, 132, x + 4, 205, P["cream"])
for x in range(112, 152, 10): c.r(x, 132, x + 4, 205, P["cream"])
c.r(60, 200, 120, 205, hx("bfb6a8")); c.r(52, 205, 128, 210, hx("a89e90"))
c.r(0, 206, W - 1, H - 1, hx("c9c1b4"))
for y in range(214, H, 12): c.r(0, y, W - 1, y, hx("b6ad9f"))
for x in range(0, W, 16): c.r(x, 206, x, H - 1, hx("b6ad9f"))
# the sun
for y in range(-9, 10):
    for x in range(-9, 10):
        if x * x + y * y <= 81: c.p(150 + x, 30 + y, hx("ffe08a"))
save_im(c.img(), "bg_exterior")

# hallway: lockers and a notice board, a door at the end (day and night)
def hallway(night):
    c = Canvas(W, H)
    wall = hx("2b3157") if night else hx("d8cfb8"); wall2 = hx("232848") if night else hx("c4b9a0")
    lock = hx("2c4a6e") if night else hx("4f8fb3"); lock2 = hx("223a58") if night else hx("3f7393")
    floor = hx("262a48") if night else hx("a99e88"); floor2 = hx("1e2140") if night else hx("948a74")
    c.r(0, 0, W - 1, 205, wall); c.r(0, 150, W - 1, 205, wall2)
    for x in range(4, W - 4, 18):
        c.r(x, 92, x + 15, 205, lock); c.r(x + 1, 93, x + 14, 205, lock2 if (x // 18) % 2 else lock)
        for y in (100, 104, 108): c.r(x + 4, y, x + 11, y, lock2)
        c.r(x + 12, 140, x + 12, 146, P["grey"])
    c.r(30, 40, 96, 78, hx("8a5a3c")); c.r(32, 42, 94, 76, hx("c9a77a"))
    for (x, y, col) in ((36, 46, "cream"), (58, 48, "pink"), (76, 45, "must"), (40, 60, "white"), (64, 62, "cream")):
        c.r(x, y, x + 14, y + 10, P[col]); c.p(x + 7, y, P["red"])
    c.r(120, 30, 160, 90, hx("6b3b25")); c.r(123, 33, 157, 90, hx("8a4f2c")); c.r(124, 38, 156, 50, P["cream"])
    c.r(0, 206, W - 1, H - 1, floor)
    for y in range(206, H, 14): c.r(0, y, W - 1, y + 6, floor2)
    c.r(0, 205, W - 1, 205, P["ink"])
    lampc = hx("9fb4ff") if night else hx("fff6d8")
    for x in (40, 140): c.r(x - 12, 6, x + 12, 9, lampc)
    return c.img()
save_im(hallway(False), "bg_hall_day")
save_im(hallway(True), "bg_hall_night")

# the void: a dark stage floor for the bridge and the last chorus
c = Canvas(W, H)
c.r(0, 0, W - 1, H - 1, hx("140c1c")); c.r(0, 206, W - 1, H - 1, hx("1e1428"))
for y in range(210, H, 9): c.r(0, y, W - 1, y, hx("181022"))
save_im(c.img(), "bg_void")

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
print(len(manifest["sprites"]), "sprites")
