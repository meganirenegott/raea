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

