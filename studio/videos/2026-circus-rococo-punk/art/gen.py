# Gilded Junk: rococo x DIY circus punk pixel art for "Nine AM at Acting School" (full version).
# A big top built from cardboard, tarp and duct tape, sprayed gold to look like Versailles.
# Every sprite and background at logical resolution (stage 180 x 320, shown 6x). Run: python -I art/gen.py OUT_DIR
import json, math, os, random, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "core.py")).read())

P.update({k: hx(v) for k, v in {
    # rococo: powder, pastel, gold leaf
    "powder": "f6c9d4", "powderd": "e39fb2", "mint": "bfe8d2", "mintd": "8fcbb0", "robin": "9fdbe0", "robind": "6fb6c0",
    "lilac": "cdb6ec", "lilacd": "a088cc", "gold": "f2c14e", "goldd": "b8892a", "goldl": "ffe59a", "cream2": "fbf0dc",
    # punk: cardboard, tape, tarp, spray, hazard
    "card": "c9a06a", "cardd": "9c7644", "cardl": "dcb987", "tape": "b9bcc6", "taped": "8a8e9a", "tarp": "3f7fc6", "tarpd": "2c5c99",
    "neon": "ff3d8b", "neond": "c81e64", "lime": "b6ff3d", "limed": "7cc21e", "hazard": "ffd23a", "cone": "ff7a2a", "coned": "c9541a",
    "blk2": "1e1a22", "stud": "d7d9e2",
    # carried over
    "teal2": "3fd0c9", "teal2d": "2a9a95", "tred": "c8324a", "tredd": "8e1f36", "coral": "ff7f6a", "corald": "d4564a",
    "violet": "8f5fd6", "violetd": "6a3fb0", "pinkl": "f9c0d4", "sky": "8fd3f5", "grass": "7cc46a", "grassd": "4f9a4f",
    "asph": "4a4652", "asphd": "3a3642",
}.items()})

manifest = {"sprites": {}}
def save(c, name):
    c.save(name); manifest["sprites"][name] = [c.w, c.h]
def save_im(im, name):
    im.save(os.path.join(OUT, name + ".png")); manifest["sprites"][name] = list(im.size)

def shade(col, s):
    return tuple(max(0, min(255, int(ch * s))) for ch in col[:3]) + (255,)

SK = {"a": ("skin1", "skin1s"), "b": ("skin2", "skin2s"), "c": ("skin3", "skin3s")}

def body(pose, skin="a", tall=0, H=46, dy=2):
    c = Canvas(30, H)
    pp = pose_parts(pose, tall)
    for k in pp: pp[k] = [(x0 + 1, y0 + dy, x1 + 1, y1 + dy) for (x0, y0, x1, y1) in pp[k]]
    sk = P[SK[skin][0]]
    for part in ("head", "neck", "torso", "hips", "legL", "legR", "footL", "footR", "armL", "armR", "handL", "handR"):
        if part in pp: fill(c, pp[part], sk)
    return c, pp
def face(c, pp, f, skin="a", nose=False, glasses=False, monocle=False, tache=False, rosy=True):
    hx0, hy0, hx1, hy1 = pp["head"][0]
    ink = P["ink"]; sks = P[SK[skin][1]]
    ex = hx0 + 2; ey = hy0 + 4
    if f == "blink" or f == "tired":
        c.r(ex, ey + 1, ex + 1, ey + 1, ink); c.r(ex + 3, ey + 1, ex + 4, ey + 1, ink)
        if f == "tired": c.r(ex, ey + 2, ex + 1, ey + 2, sks); c.r(ex + 3, ey + 2, ex + 4, ey + 2, sks)
    elif f == "shock":
        c.r(ex, ey - 1, ex, ey + 1, ink); c.r(ex + 4, ey - 1, ex + 4, ey + 1, ink)
    elif f == "side":
        c.r(ex + 1, ey, ex + 1, ey + 1, ink); c.r(ex + 4, ey, ex + 4, ey + 1, ink)
    elif f == "angry":
        c.r(ex, ey, ex, ey + 1, ink); c.r(ex + 4, ey, ex + 4, ey + 1, ink); c.p(ex - 1, ey - 1, ink); c.p(ex + 5, ey - 1, ink); c.p(ex + 1, ey - 1, ink); c.p(ex + 3, ey - 1, ink)
    else:
        c.r(ex, ey, ex, ey + 1, ink); c.r(ex + 4, ey, ex + 4, ey + 1, ink)
    my = hy0 + 7; mx = hx0 + 3
    if f in ("smile", "blink"):
        c.p(mx - 1, my - 1, ink); c.r(mx, my, mx + 1, my, ink); c.p(mx + 2, my - 1, ink)
    elif f == "sing":
        c.r(mx, my - 1, mx + 1, my, P["redd"])
    elif f == "shock":
        c.r(mx, my - 1, mx + 1, my, ink)
    elif f in ("flat", "tired", "side", "angry"):
        c.r(mx, my, mx + 1, my, ink)
    elif f == "sad":
        c.r(mx, my - 1, mx + 1, my - 1, ink); c.p(mx - 1, my, ink); c.p(mx + 2, my, ink)
    elif f == "grin":
        c.r(mx - 1, my - 1, mx + 2, my, ink); c.r(mx, my - 1, mx + 1, my - 1, P["white"])
    if rosy and f in ("smile", "blink", "sing", "grin"):
        c.p(hx0 + 1, my - 1, P["pink"]); c.p(hx1 - 1, my - 1, P["pink"])
    if nose:
        c.r(mx, my - 3, mx + 1, my - 2, P["red"]); c.p(mx, my - 3, P["white"])
    if glasses:
        c.r(ex - 1, ey - 1, ex + 1, ey + 1, ink); c.r(ex + 3, ey - 1, ex + 5, ey + 1, ink); c.p(ex, ey, P["white"]); c.p(ex + 4, ey, P["white"])
    if monocle:
        c.r(ex + 3, ey - 1, ex + 5, ey - 1, P["gold"]); c.r(ex + 3, ey + 2, ex + 5, ey + 2, P["gold"]); c.r(ex + 3, ey, ex + 3, ey + 1, P["gold"]); c.r(ex + 5, ey, ex + 5, ey + 1, P["gold"])
        c.r(ex + 5, ey + 3, ex + 5, ey + 6, P["gold"])
    if tache:
        c.r(mx - 2, my - 2, mx + 3, my - 1, P["hairD"]); c.p(mx - 3, my - 3, P["hairD"]); c.p(mx + 4, my - 3, P["hairD"])

def hair(c, pp, style, col, col2=None):
    hx0, hy0, hx1, hy1 = pp["head"][0]
    hc = P[col]; h2 = P[col2] if col2 else hc
    if style == "spiky":
        c.r(hx0 - 1, hy0 - 1, hx1 + 1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy0 + 3, hc); c.r(hx1, hy0, hx1 + 1, hy0 + 3, hc)
        for i, x in enumerate(range(hx0 - 1, hx1 + 2, 2)): c.r(x, hy0 - 3 - (i % 2), x, hy0 - 2, h2 if i % 2 else hc)
        c.p(hx0 + 1, hy0 + 2, hc); c.p(hx0 + 4, hy0 + 2, hc)
    elif style == "short":
        c.r(hx0, hy0 - 1, hx1, hy0 + 1, hc); c.p(hx0 - 1, hy0 + 1, hc); c.p(hx1 + 1, hy0 + 1, hc)
    elif style == "bun":
        c.r(hx0, hy0 - 1, hx1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy0 + 3, hc); c.r(hx1, hy0, hx1 + 1, hy0 + 3, hc); c.r(hx0 + 2, hy0 - 4, hx1 - 2, hy0 - 2, hc)
    elif style == "long":
        c.r(hx0 - 1, hy0 - 2, hx1 + 1, hy0 + 1, hc); c.r(hx0 - 1, hy0, hx0, hy1 + 4, hc); c.r(hx1, hy0, hx1 + 1, hy1 + 4, hc)
    elif style == "afro":
        c.r(hx0 - 2, hy0 - 4, hx1 + 2, hy0 + 2, hc); c.r(hx0 - 2, hy0, hx0, hy0 + 5, hc); c.r(hx1, hy0, hx1 + 2, hy0 + 5, hc)
    elif style == "bald":
        c.p(hx0 + 2, hy0, P["white"])

def dots(c, rect, col, step=3, off=0):
    x0, y0, x1, y1 = rect
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x + 2 * y + off) % step == 0 and (y % 2 == 0): c.p(x, y, col)

def paint(c, pp, parts, col):
    for p_ in parts:
        if p_ in pp: fill(c, pp[p_], col)


def mohawk(c, pp, col="neon", col2="neond"):
    hx0, hy0, hx1, hy1 = pp["head"][0]
    for x in range(hx0, hx1 + 1): c.p(x, hy0, P["greyd"] if (x % 2) else P["grey"])  # shaved sides
    mx = (hx0 + hx1) // 2
    for i, h in enumerate((3, 6, 7, 6, 4)):
        x = mx - 2 + i
        if hx0 <= x <= hx1 + 1: c.r(x, hy0 - h, x, hy0, P[col] if i % 2 == 0 else P[col2])

def wig(c, pp, col="cream2", col2="white", bow="neon", tall=6):
    """a powdered wig made from a mop head: curls, a tower, a bow"""
    hx0, hy0, hx1, hy1 = pp["head"][0]
    c.r(hx0 - 1, hy0 - tall, hx1 + 1, hy0 + 1, P[col])
    c.r(hx0, hy0 - tall - 2, hx1, hy0 - tall, P[col])
    for y in range(hy0 - tall - 2, hy0 + 2):
        for x in range(hx0 - 1, hx1 + 2):
            if (x + y) % 3 == 0 and c.get(x, y) == P[col]: c.p(x, y, P[col2])
    for side in (hx0 - 2, hx1 + 1):  # side curls
        for k_ in range(3): c.r(side, hy0 + k_ * 2, side + 1, hy0 + k_ * 2 + 1, P[col2] if k_ % 2 else P[col])
    if bow:
        bx = hx1 - 1; by = hy0 - tall - 1
        c.r(bx - 2, by - 1, bx - 1, by + 1, P[bow]); c.r(bx + 1, by - 1, bx + 2, by + 1, P[bow]); c.p(bx, by, P[bow + "d"] if (bow + "d") in P else P["ink"])

def pins(c, rect, n=2, seed=0):
    x0, y0, x1, y1 = rect
    r = random.Random(seed)
    for _ in range(n):
        x = r.randint(x0, max(x0, x1 - 2)); y = r.randint(y0, y1)
        c.r(x, y, x + 2, y, P["stud"]); c.p(x + 2, y, P["goldd"])

# ------------------------------------------------------------------ Pip, the rookie: rococo on the outside, punk underneath
def pip(pose, o, nose=True, shoes=True, f="smile"):
    c, pp = body(pose, "a")
    x0, y0, x1, y1 = pp["torso"][0]
    # underneath: a torn black tee with a safety pin, mint boxers
    fill(c, pp["torso"], P["blk2"])
    c.p(x0 + 2, y0 + 5, P["skin1"]); c.p(x1 - 1, y0 + 8, P["skin1"]); c.p(x0 + 4, y1 - 1, P["skin1"])
    c.r(x0 + 1, y0 + 2, x0 + 3, y0 + 2, P["stud"]); c.r(x1 - 3, y0 + 4, x1 - 2, y0 + 5, P["neon"])
    fill(c, pp["hips"], P["mint"]); dots(c, pp["hips"][0], P["neon"], 3)
    for leg in ("legL", "legR"):
        lx0, ly0, lx1, ly1 = pp[leg][0]; c.r(lx0, ly0, lx1, ly0 + 1, P["mint"])
    if o >= 1:  # the patchwork suit with panniers: pink, mint, lilac, duct tape
        pal = [P["powder"], P["mint"], P["lilac"]]
        for part in ("torso", "armL", "armR", "hips", "legL", "legR"):
            for (a0, b0, a1, b1) in pp.get(part, []):
                ex = 1 if part.startswith("leg") else 0
                for y in range(b0, b1 + (0 if part.startswith("leg") else 1)):
                    for x in range(a0 - ex, a1 + ex + 1):
                        c.p(x, y, pal[((x // 3) + (y // 4)) % 3])
        c.r(x0, y0 + 3, x1, y0 + 3, P["tape"]); c.r(x0 + 1, y0 + 7, x1 - 2, y0 + 7, P["tape"])
        if pose not in ("sit", "chair"):  # panniers
            hx0_, hy0_, hx1_, hy1_ = pp["hips"][0]
            c.r(hx0_ - 3, hy0_ - 1, hx1_ + 3, hy1_ + 1, P["lilac"]); c.r(hx0_ - 3, hy1_ + 1, hx1_ + 3, hy1_ + 1, P["goldd"])
            for x in range(hx0_ - 3, hx1_ + 4, 3): c.p(x, hy0_, P["powder"])
    if o >= 3:  # the gold jacket: cardboard, sprayed gold, safety-pinned
        paint(c, pp, ("torso", "armL", "armR"), P["gold"])
        dots(c, pp["torso"][0], P["goldd"], 3)
        for a in ("armL", "armR"):
            for r in pp.get(a, []): dots(c, r, P["goldl"], 4)
        pins(c, pp["torso"][0], 2, hash(pose) % 97)
        if pose not in ("sit", "chair"):
            c.r(x0 - 1, y1 + 1, x0 + 1, y1 + 6, P["goldd"]); c.r(x1 - 1, y1 + 1, x1 + 1, y1 + 6, P["goldd"])
            c.p(x0, y1 + 6, P["cardd"]); c.p(x1, y1 + 6, P["cardd"])
        c.r((x0 + x1) // 2, y0, (x0 + x1) // 2, y1, P["cardd"])
    if o >= 2:  # the ruff: coffee filters
        nx0, ny0, nx1, ny1 = pp["neck"][0]
        for x in range(x0 - 3, x1 + 4):
            c.p(x, ny0 - 1 + (x % 2), P["white"]); c.p(x, ny0 + 1, P["cream2"] if x % 2 else P["white"])
            if x % 2: c.p(x, ny0 + 2, P["cream2"])
    for h in ("handL", "handR"):
        if h in pp: fill(c, pp[h], P["white"])
    if shoes:  # taped hi-tops in neon
        fx0, fy0, fx1, fy1 = pp["footL"][0]; c.r(fx0 - 2, fy0 - 3, fx1, fy1, P["neon"]); c.r(fx0 - 2, fy1, fx1, fy1, P["white"]); c.r(fx0 - 1, fy0 - 2, fx1, fy0 - 2, P["tape"])
        fx0, fy0, fx1, fy1 = pp["footR"][0]; c.r(fx0, fy0 - 3, fx1 + 2, fy1, P["neon"]); c.r(fx0, fy1, fx1 + 2, fy1, P["white"]); c.r(fx0, fy0 - 2, fx1 + 1, fy0 - 2, P["tape"])
    mohawk(c, pp)
    if o >= 4: wig(c, pp)
    face(c, pp, f, "a", nose=nose)
    if o >= 3:  # a beauty mark, drawn with a sharpie
        hx0, hy0, hx1, hy1 = pp["head"][0]; c.p(hx1 - 1, hy0 + 5, P["ink"])
    c.outline()
    return c

# ------------------------------------------------------------------ the Marquise (the Ringmaster): a wig tower, a traffic-cone megaphone, a golden plunger
def ringmaster(pose, f="flat", baton=True, megaphone=False):
    c, pp = body(pose, "b", tall=2, H=64, dy=20)
    x0, y0, x1, y1 = pp["torso"][0]
    paint(c, pp, ("hips", "legL", "legR"), P["cream2"])
    for leg in ("legL", "legR"):
        lx0, ly0, lx1, ly1 = pp[leg][-1]; c.r(lx0, ly1 - 4, lx1, ly1, P["powder"])
    paint(c, pp, ("footL", "footR"), P["neon"])
    paint(c, pp, ("torso", "armL", "armR"), P["robin"])
    for y in range(y0, y1 + 1, 2): c.p(x0, y, P["gold"]); c.p(x1, y, P["gold"])
    c.r((x0 + x1) // 2 - 1, y0, (x0 + x1) // 2 + 1, y1 - 3, P["cream2"])
    for y in (y0 + 2, y0 + 5, y0 + 8): c.p((x0 + x1) // 2, y, P["neon"])
    if pose not in ("sit", "chair"):  # the coat skirt, wide as a pannier, with a duct-tape hem
        c.r(x0 - 3, y1 + 1, x1 + 3, y1 + 7, P["robind"]); c.r(x0 - 3, y1 + 7, x1 + 3, y1 + 7, P["tape"])
        c.r(x0 + 2, y1 + 1, x1 - 2, y1 + 7, P["cream2"])
        for x in range(x0 - 3, x1 + 4, 3): c.p(x, y1 + 4, P["gold"])
    for a in ("armL", "armR"):
        if a in pp:
            r = pp[a][-1]; c.r(r[0] - 1, r[3] - 1, r[2] + 1, r[3], P["white"])  # lace cuffs
            r0 = pp[a][0]; c.r(r0[0], r0[1], r0[2], r0[1] + 1, P["gold"])  # epaulettes
    paint(c, pp, ("handL", "handR"), P["white"])
    hx0, hy0, hx1, hy1 = pp["head"][0]
    # the tower: a wig as tall as the head is twice over, with a little ship of cardboard on top
    c.r(hx0 - 2, hy0 - 13, hx1 + 2, hy0 + 2, P["lilac"]); c.r(hx0 - 1, hy0 - 15, hx1 + 1, hy0 - 13, P["lilac"])
    for y in range(hy0 - 15, hy0 + 3):
        for x in range(hx0 - 2, hx1 + 3):
            if (x + 2 * y) % 4 == 0 and c.get(x, y) == P["lilac"]: c.p(x, y, P["white"])
    c.r(hx0 - 3, hy0 + 1, hx0 - 2, hy0 + 5, P["white"]); c.r(hx1 + 2, hy0 + 1, hx1 + 3, hy0 + 5, P["white"])
    sx = (hx0 + hx1) // 2
    c.r(sx - 3, hy0 - 16, sx + 3, hy0 - 16, P["cardd"]); c.r(sx - 2, hy0 - 17, sx + 2, hy0 - 17, P["card"])
    c.r(sx, hy0 - 22, sx, hy0 - 17, P["ink"]); c.r(sx + 1, hy0 - 21, sx + 3, hy0 - 19, P["neon"])
    c.r(hx0, hy0, hx1, hy0, P["lilac"])
    face(c, pp, f, "b", monocle=True, tache=True, rosy=False)
    c.p(hx0 + 1, hy0 + 6, P["ink"])
    if baton and "handR" in pp:  # a gold-sprayed plunger
        hx_, hy_, _, _ = pp["handR"][0]
        c.r(hx_ + 1, hy_ - 9, hx_ + 1, hy_, P["goldd"]); c.r(hx_ - 1, hy_ - 12, hx_ + 3, hy_ - 10, P["gold"]); c.r(hx_ - 1, hy_ - 10, hx_ + 3, hy_ - 10, P["goldd"])
    if megaphone and "handL" in pp:  # a traffic cone
        hx_, hy_, _, _ = pp["handL"][0]
        for i in range(8):
            h = 1 + i // 2
            c.r(hx_ - i, hy_ - h + 1, hx_ - i, hy_ + h - 1, P["cone"] if (i // 2) % 2 == 0 else P["white"])
    c.outline()
    return c

# ------------------------------------------------------------------ the troupe: each made their costume from what they found
def troupe(kind, pose, f="smile"):
    if kind == "strong":  # duct-tape corset over a pink leotard, a gold-sprayed moustache
        c, pp = body(pose, "c")
        x0, y0, x1, y1 = pp["torso"][0]
        fill(c, pp["torso"], P["powder"]); fill(c, pp["hips"], P["powderd"])
        c.r(x0, y0 + 5, x1, y1 - 1, P["tape"])
        for y in range(y0 + 5, y1, 2): c.r(x0 + 3, y, x1 - 3, y, P["taped"])
        c.r(x0, y0, x0 + 1, y0 + 2, P["skin3"])
        for leg in ("legL", "legR"):
            lx0, ly0, lx1, ly1 = pp[leg][-1]; c.r(lx0, ly1 - 3, lx1, ly1, P["blk2"])
        paint(c, pp, ("footL", "footR"), P["blk2"])
        hair(c, pp, "bald", "hairD")
        face(c, pp, f, "c", rosy=False)
        hx0, hy0, hx1, hy1 = pp["head"][0]; my = hy0 + 7; mx = hx0 + 3
        c.r(mx - 2, my - 2, mx + 3, my - 1, P["gold"]); c.p(mx - 3, my - 3, P["gold"]); c.p(mx + 4, my - 3, P["gold"])
        c.p(hx0 + 1, hy0 + 2, P["neon"]); c.p(hx0 + 2, hy0 + 1, P["neon"])  # a little heart tattoo on the scalp
    elif kind == "juggler":  # harlequin in spray paint, mint and lilac
        c, pp = body(pose, "a")
        paint(c, pp, ("torso", "armL", "armR", "hips", "legL", "legR"), P["mint"])
        for part in ("torso", "hips", "legL", "legR", "armL", "armR"):
            for (x0, y0, x1, y1) in pp.get(part, []):
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        if (((x + y) // 3) + ((x - y) // 3)) % 2: c.p(x, y, P["lilac"])
        paint(c, pp, ("footL", "footR"), P["blk2"])
        hair(c, pp, "spiky", "lime", "limed")
        face(c, pp, f, "a")
        hx0, hy0, hx1, hy1 = pp["head"][0]; c.p(hx1 + 1, hy0 + 5, P["gold"])
    elif kind == "tight":  # a tutu made of plastic bags, a beehive in robin's-egg blue
        c, pp = body(pose, "b")
        x0, y0, x1, y1 = pp["torso"][0]
        fill(c, pp["torso"], P["neon"]); dots(c, pp["torso"][0], P["powder"], 4)
        hx0, hy0, hx1, hy1 = pp["hips"][0]
        c.r(hx0 - 4, hy0, hx1 + 4, hy0 + 2, P["white"]); c.r(hx0 - 3, hy0 + 1, hx1 + 3, hy0 + 1, P["mint"])
        for x in range(hx0 - 4, hx1 + 5, 2): c.p(x, hy0 + 3, P["white"])
        paint(c, pp, ("footL", "footR"), P["powder"])
        face(c, pp, f, "b")
        h0 = pp["head"][0]
        c.r(h0[0] - 1, h0[1] - 7, h0[2] + 1, h0[1] + 1, P["robin"]); c.r(h0[0], h0[1] - 9, h0[2], h0[1] - 7, P["robin"])
        for y in range(h0[1] - 9, h0[1] + 1, 2): c.r(h0[0], y, h0[2], y, P["robind"])
        c.r(h0[0] - 1, h0[1] + 1, h0[0] - 1, h0[1] + 4, P["robin"])
        c.p(h0[2] - 1, h0[1] - 10, P["gold"])
    elif kind == "fire":  # studded leather, a pink wig
        c, pp = body(pose, "a")
        paint(c, pp, ("torso", "armL", "armR", "hips", "legL", "legR"), P["blk2"])
        x0, y0, x1, y1 = pp["torso"][0]
        for y in range(y0 + 1, y1, 3):
            c.p(x0 + 1, y, P["stud"]); c.p(x1 - 1, y, P["stud"])
        c.r((x0 + x1) // 2, y0, (x0 + x1) // 2, y1, P["taped"])
        for k_ in range(4): c.r(x0 + 1 + k_ * 2, y1 - 1 - (k_ % 2), x0 + 1 + k_ * 2, y1, P["cone"] if k_ % 2 else P["hazard"])
        for leg in ("legL", "legR"):
            for (a0, b0, a1, b1) in pp.get(leg, []):
                for y in range(b0, b1 + 1, 2): c.p(a0 + 1, y, P["skin1"])  # fishnet rips
        paint(c, pp, ("footL", "footR"), P["ink"])
        hair(c, pp, "long", "powder")
        face(c, pp, f, "a")
    elif kind == "uni":  # hazard stripes and a traffic cone for a hat
        c, pp = body(pose, "c")
        paint(c, pp, ("torso", "armL", "armR"), P["hazard"])
        for part in ("torso", "armL", "armR"):
            for (a0, b0, a1, b1) in pp.get(part, []):
                for y in range(b0, b1 + 1):
                    for x in range(a0, a1 + 1):
                        if ((x + y) // 2) % 2: c.p(x, y, P["blk2"])
        paint(c, pp, ("hips",), P["robin"]); paint(c, pp, ("legL", "legR"), P["robind"])
        paint(c, pp, ("footL", "footR"), P["white"])
        hair(c, pp, "afro", "hairD")
        face(c, pp, f, "c")
        h0 = pp["head"][0]; cx_ = (h0[0] + h0[2]) // 2
        for i in range(8):
            w = i // 2
            c.r(cx_ - w, h0[1] - 12 + i, cx_ + w + 1, h0[1] - 12 + i, P["white"] if i in (3, 4) else P["cone"])
        c.r(cx_ - 5, h0[1] - 4, cx_ + 6, h0[1] - 4, P["coned"])
    c.outline()
    return c

# ------------------------------------------------------------------ sprites
POSES = ["stand", "walk1", "walk2", "armsup", "point", "shrug", "jump", "hide", "slump", "sit", "fingerup", "chair"]
FACES = ["smile", "blink", "sing", "flat", "sad", "shock", "tired", "grin", "side"]
for pose in POSES:
    for o in range(5):
        for f in FACES:
            for sh in (1, 0):
                for nose in (1, 0):
                    if (sh and o < 3) or (not nose and o > 0): continue
                    save(pip(pose, o, bool(nose), bool(sh), f), f"pip_{pose}_{o}{'s' if sh else ''}{'n' if nose else ''}_{f}")
for pose in ("stand", "point", "shrug", "armsup", "walk1", "walk2", "jump", "fingerup", "slump"):
    for f in ("flat", "shock", "grin", "sad", "sing", "blink", "angry", "smile"):
        save(ringmaster(pose, f), f"rm_{pose}_{f}")
        if pose in ("stand", "point", "armsup"): save(ringmaster(pose, f, megaphone=True), f"rmm_{pose}_{f}")
for kind in ("strong", "juggler", "tight", "fire", "uni"):
    for pose in ("stand", "armsup", "jump", "point", "shrug", "walk1", "walk2", "chair", "slump", "sit"):
        for f in ("smile", "blink", "sing", "flat", "shock", "tired", "grin", "sad"):
            save(troupe(kind, pose, f), f"{kind}_{pose}_{f}")

k = {"k": P["ink"], "w": P["white"], "r": P["red"], "R": P["redd"], "m": P["must"], "M": P["mustd"], "t": P["teal"],
     "T": P["teald"], "p": P["purp"], "P": P["purpd"], "g": P["grey"], "G": P["greyd"], "b": P["blue"], "B": P["blued"],
     "n": P["green"], "N": P["greend"], "c": P["cream"], "s": P["skin1"], "S": P["skin1s"], "h": P["hairB"], "o": P["orange"],
     "i": P["pink"], "I": P["pinkl"], "d": P["blk"], "D": P["blkl"], "y": P["gold"], "Y": P["goldd"], "v": P["violet"],
     "V": P["violetd"], "x": P["coral"], "X": P["corald"], "e": P["teal2"], "E": P["teal2d"], "H": hx("4a2a1a"),
     # new
     "q": P["powder"], "Q": P["powderd"], "u": P["mint"], "U": P["mintd"], "l": P["lilac"], "L": P["lilacd"],
     "a": P["card"], "A": P["cardd"], "z": P["tape"], "Z": P["taped"], "f": P["neon"], "F": P["neond"],
     "j": P["cone"], "J": P["coned"], "O": P["hazard"], "1": P["goldl"], "2": P["robin"], "3": P["lime"], "4": P["stud"],
}
PROPS = {
    # me: a coral spark that works the follow-spot
    "spark_idle": ["....x....", ".x..x..x.", "..x.x.x..", "...xxx...", "xxxkxkxxx", "...xxx...", "..x.x.x..", ".x..x..x.", "....x...."],
    "spark_blink": ["....x....", ".x..x..x.", "..x.x.x..", "...xxx...", "xxxxxxxxx", "...xxx...", "..x.x.x..", ".x..x..x.", "....x...."],
    "spark_cheer": ["x...x...x", ".x..x..x.", "..xxxxx..", "..xkxkx..", "xxxxxxxxx", "..xkkkx..", "..xxxxx..", ".x..x..x.", "x...x...x"],
    "spark_worry": ["....x....", ".x..x..x.", "..x.x.x..", "..kxxxk..", "xxxkxkxxx", "...xxx...", "..xkkkx..", ".x..x..x.", "....x...."],
    "spark_sad": ["....x....", "....x....", "...xxx...", "..xxxxx..", ".xxkxkxx.", "..xxxxx..", "..xkkkx..", "...x.x...", "...x.x..."],
    "spotlamp": ["...kk...", "..kddk..", ".kddddk.", "kddddddk", "kddddddk", "kDDDDDDk", ".kyyyyk.", "..kddk..", "...kk..."],
    "seal1": [".........w....", "........rrr...", ".........r....", "...GGG.......", "..GgkgG......", ".GggggkG.....", ".GgggggG.....", "..GggggggG...", "...GggggggGG.", "..GG..GgggggG", ".G.....GGGGG."],
    "seal2": [".........r....", "........rwr...", ".........r....", "..GGG........", ".GgkgG.......", "GggggkG......", "GgggggG......", ".GggggggG....", "..GggggggGG..", ".GG..GgggggG.", "G.....GGGGG.."],
    "lion1": ["..hhhhhh.......", ".hhmmmmhh......", "hhmkmmkmhh.....", "hhmmmmmmhh.....", "hhmmRRmmhhmmmm.", ".hhmmmmhhmmmmmm", "..hhhhhhmmmmmmm", "....mm..mmmmmmm", "....mm..mm...mm", "....mm..mm...mm"],
    "lion2": ["..hhhhhh.......", ".hhmmmmhh......", "hhmkmmkmhh.....", "hhmmmmmmhh.....", "hhmRwwRmhhmmmm.", ".hhmRRRmhmmmmmm", "..hhhhhhmmmmmmm", "....mm..mmmmmmm", "....mm..mm...mm", "....mm..mm...mm"],
    "cannon": ["..........kkkk", "......kkkkddDk", "..kkkkddddddDk", "kkddddddddddDk", "kdddddddddkkkk", "kddddddkkk....", ".kkhhhkk......", ".khhyhhk......", ".khyyyhk......", "..kkkkk......."],
    "unicycle": ["..ddd..", "...d...", "...d...", "...d...", ".kkkkk.", "kg.g.gk", "k.ggg.k", "kg.g.gk", ".kkkkk."],
    "ball_r": [".rr.", "rrwr", "rrrr", ".rr."], "ball_b": [".bb.", "bbwb", "bbbb", ".bb."], "ball_y": [".yy.", "yywy", "yyyy", ".yy."],
    "torch1": [".o.", "oyo", "oyo", ".h.", ".h.", ".h.", ".h."], "torch2": ["o..", ".oy", "oyo", ".h.", ".h.", ".h.", ".h."],
    "knife": ["wwwwwkkk", ".gggg.kk"],
    "pie": ["..wwwww..", ".wwwwwww.", "yyyyyyyyy", ".YYYYYYY."],
    "splat": ["w.w..w.w", ".wwwwww.", "wwwwwwww", ".wwwwww.", "w..ww..w"],
    "dove": ["..ww...", ".wkww..", "wwwwwww", "..wwww.", "...w.w."],
    "rabbit": [".w...w.", ".w...w.", ".ww.ww.", "wwwwwww", "wkwwwkw", "wwwiwww", ".wwwww."],
    "tophat": ["..kkkk..", "..kkkk..", "..krrk..", "kkkkkkkk"],
    "magicbox": ["kkkkkkkkkkkkkk", "kvvvvyvvvvvvvk", "kvvvyyyvvvyvvk", "kvvvvyvvvyyyvk", "kvyvvvvvvvyvvk", "kyyyvvvyvvvvvk", "kvyvvvyyyvvvvk", "kvvvvvvyvvvvvk", "kkkkkkkkkkkkkk", ".kk........kk."],
    "candy": [".IIiII.", "IiIIIiI", "IIIiIII", ".IIIII.", "...c...", "...c...", "...c..."],
    "ticket": ["rrrrrrrrr", "r.yyyyy.r", "rrrrrrrrr", "r.yyy...r", "rrrrrrrrr"],
    "clownshoes": ["..........", "rrrr..rrrr", "rwrrr.rrwrr", "rrrrr.rrrrr"],
    "minihat": ["..kkkk.", "..kkkk.", "..rrrr.", "kkkkkkk"],
    "bowtie": ["yy..yy", "yyYYyy", "yy..yy"],
    "jacket": ["vvv.vvv", "vyvcvyv", "vvvcvvv", "vyvcvyv", "vvvcvvv", "vv...vv"],
    "collar": ["wiwiwiwiw", "iwiwiwiwi"],
    "suit": [".ccc.ccc.", "ccrccbccc", "cbcccccrc", "ccc.ccbcc", "crc.cccbc", "ccc.crcc.", "cc...cc.."],
    "nose": [".rr.", "rwrr", "rrrr", ".rr."],
    "star": ["...y...", "...y...", "yyyyyyy", ".yyyyy.", "..yyy..", ".yy.yy.", "y.....y"],
    "heart": [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
    "coin": [".yyyy.", "yyYYyy", "yYyyyy", "yYyyyy", "yyYYyy", ".yyyy."],
    "drum": [".wwwwwwww.", "wwwwwwwwww", "rwrwrwrwrw", "rrrrrrrrrr", "ryrrrryrrr", "rrrrrrrrrr", ".yyyyyyyy."],
    "car": ["......kkkkk.....", ".....kbbbbbk....", "....kbwwbwwbk...", "kkkkkrrrrrrrrkkk", "krrrrrrrrrrrrrrk", "krryrrrrrrrrryrk", "kkkkkkkkkkkkkkkk", "..kgk......kgk..", "...k........k..."],
    "barbell": ["kk..........kk", "kk..........kk", "kkggggggggggkk", "kk..........kk", "kk..........kk"],
    "bomb": ["....y.", "...o..", "..kk..", ".kkkk.", "kkwkkk", "kkkkkk", ".kkkk."],
    "moneybag": ["..kk..", ".nnnn.", "nnyynn", "nnyynn", "nnnnnn", ".nnnn."],
    "megaphone": ["......yy", "....yyyy", "kkyyyyyy", "kkyyyyyy", "....yyyy", "......yy"],
    "qmark": [".www.", "w...w", "...w.", "..w..", "..w..", ".....", "..w.."],
    "zzz": ["wwww.....", "..w......", ".w.......", "wwww.www.", ".....w...", "....www.."],
    "eye_open": ["....wwwwwww....", "..wwwwwwwwwww..", ".wwwwkkkkkwwww.", "wwwwkkkkkkkwwww", "wwwwkkwkkkkwwww", "wwwwkkkkkkkwwww", ".wwwwkkkkkwwww.", "..wwwwwwwwwww..", "....wwwwwww...."],
    "eye_shut": ["...............", "...............", "...............", "...............", "kkkkkkkkkkkkkkk", ".k..k..k..k..k.", "...............", "...............", "..............."],
    "blob1": ["..pppp..", ".pppppp.", "pwkppwkp", "pppppppp", "pppkkppp", "pppppppp", ".p.pp.p."],
    "blob2": ["........", "..pppp..", ".pwkpwkp", "pppppppp", "pppkkppp", "pppppppp", "pp.pp.pp"],
    "balloondog": ["....rr......", "...rrrr.....", "rr.rkrr.....", "rrrrrrrrrrr.", ".rrrrrrrrrrr", "..rr.....rr.", "..rr.....rr."],
    "balloon": [".rrrr.", "rrrrrr", "rwrrrr", "rrrrrr", ".rrrr.", "..rr..", "...k..", "..k...", "...k..", "....k."],
    "metronome": ["...k...", "...k...", "..gkg..", "..gkg..", ".ggkgg.", ".ggggg.", "ggggggg", "hhhhhhh"],
    "calc": ["gggggggg", "gnnnnnng", "gNNNNNNg", "gggggggg", "gwgwgwgg", "gggggggg", "gwgwgwgg", "gggggggg", "gwgwgrgg", "gggggggg"],
    "trunk": ["hhhhhhhhhhhh", "hyhhhhhhhhyh", "hhhhhyyhhhhh", "hHhhhhhhhhhh", "hhhhhhhhhhhh", "hyhhhhhhhhyh", "hhhhhhhhhhhh"],
    "calendar": ["rrrrrrrr", "wwwwwwww", "wkwkwkww", "wwwwwwww", "wkwkwkkw", "wwwwwwww"],
    "flag": ["kr", "krr", "krrr", "krr", "kr", "k", "k", "k"],
    "pow": ["y..y..y", ".yyyyy.", "yyrrryy", ".yrwry.", "yyrrryy", ".yyyyy.", "y..y..y"],
    "sweat": [".b.", "bbb", "bbb", ".b."],
    "censor": ["yyy", "yxy", "yyy"],
    "skeleton": ["..www..", ".wkwkw.", "..www..", "...w...", ".wwwww.", "w.www.w", "w.www.w", "..www..", "..w.w..", "..w.w..", "..w.w..", ".ww.ww."],
    "diploma": ["cccccccccc", "c........c", "cccccccccc", "....rr....", "....rr....", "...r..r..."],
    "tumbleweed": [".hh.hh.", "h.h.h.h", ".hhhhh.", "hh.h.hh", ".hhhhh.", "h.h.h.h", ".hh.hh."],
    "cricket": ["n.....n", ".n...n.", "..nnn..", ".nNnNn.", "n.n.n.n"],
    "mask_comedy": [".mmmmmmm.", "mmmmmmmmm", "mkkmmmkkm", "mmmmmmmmm", "mkmmmmmkm", "mmkkkkkmm", ".mmmmmmm.", "..mmmmm.."],
    "mask_tragedy": [".bbbbbbb.", "bbbbbbbbb", "bkkbbbkkb", "bbbbbbbbb", "bbbbbbbbb", "bbkkkkkbb", ".kbbbbbk.", "..bbbbb.."],
    "watch": ["...yy...", "..yyyy..", ".yyyyyy.", "yywwwwyy", "ywwwwwwy", "ywwwwwwy", "ywwwwwwy", "yywwwwyy", ".yyyyyy.", "..yyyy.."],
    "hand_red": ["....ww", "...www", "wwwwww", "wwwww.", "wwww.."],
    "freebox": ["iiiiiiii", "iIIIIIIi", "iIiiiiIi", "iIIIIIIi", "iiiiiiii"],
    "gear": [".g.g.g.", "ggggggg", ".gGGGg.", "ggG.Ggg", ".gGGGg.", "ggggggg", ".g.g.g."],
    "spark_tiny": [".x.", "xxx", ".x."],
}

def remap(rows, m):
    return ["".join(m.get(ch, ch) for ch in r) for r in rows]
PROPS["cannon"] = remap(PROPS["cannon"], {"d": "a", "D": "A", "h": "z", "y": "f"})
PROPS["cannon"][3] = PROPS["cannon"][3][:6] + "z" + PROPS["cannon"][3][7:]
PROPS["cannon"][4] = PROPS["cannon"][4][:6] + "z" + PROPS["cannon"][4][7:]
PROPS["cannon"][2] = PROPS["cannon"][2][:9] + "y" + PROPS["cannon"][2][10:]
PROPS["megaphone"] = ["......jj", "....jjjj", "kkjjwwjj", "kkjjwwjj", "....jjjj", "......jj"]
PROPS["minihat"] = ["..fwf..", ".wcwcw.", "wcwcwcw", "cwcwcwc", "wcw.wcw", "cw...wc"]
PROPS["jacket"] = remap(PROPS["jacket"], {"v": "y", "y": "4", "c": "A"})
PROPS["collar"] = ["w.w.w.w.w", "wcwcwcwcw", "cwcwcwcwc"]
PROPS["suit"] = remap(PROPS["suit"], {"c": "q", "r": "u", "b": "l"})
PROPS["clownshoes"] = remap(PROPS["clownshoes"], {"r": "f", "w": "z"})
PROPS["drum"] = remap(PROPS["drum"], {"r": "f", "w": "q"})
PROPS["car"] = remap(PROPS["car"], {"r": "q", "R": "Q", "b": "u", "y": "z"})
PROPS["heart"] = remap(PROPS["heart"], {"r": "f"})
PROPS["balloon"] = remap(PROPS["balloon"], {"r": "f"})
PROPS["balloondog"] = remap(PROPS["balloondog"], {"r": "l"})
PROPS["magicbox"] = remap(PROPS["magicbox"], {"v": "a"})
PROPS["pow"] = remap(PROPS["pow"], {"r": "f"})
PROPS["blob1"] = remap(PROPS["blob1"], {"p": "3"}); PROPS["blob2"] = remap(PROPS["blob2"], {"p": "3"})
PROPS["spotlamp"] = ["...kk...", "..kzzk..", ".kzzzzk.", "kzZzzZzk", "kzzzzzzk", "kffffffk", ".k1111k.", "..kzzk..", "...kk..."]
PROPS.update({
    "glue": ["...ggggggk", "..ggOOgggk", "gggggggggk", "...gG.....", "...gG.....", "...GG....."],
    "pin": ["4444444..", "4.....44k", "4444444.."],
    "taperoll": [".zzz.", "zZ.Zz", "z...z", "zZ.Zz", ".zzz."],
    "conehat": ["...j...", "..jjj..", "..www..", ".jjjjj.", ".jjjjj.", "wwwwwww", "JJJJJJJ"],
    "spray": [".k.", "fff", "fwf", "fff", "fFf", "fff"],
    "bow": ["ff.ff", "fFkFf", "ff.ff"],
    "scroll": ["..yyyy...", ".y1..Yy..", "y1.....y.", "y..yy..y.", "y.y1.y.y.", "y..yY..y.", ".y....y..", "..yyyy...", "........."],
    "gildflake": ["1y", "yY"],
    "cardflake": ["aA", "Aa"],
    "cart": ["k.............", ".k............", ".kzzzzzzzzzzzk", ".kz.z.z.z.z.zk", ".kzzzzzzzzzzzk", "..kz.z.z.z.zk.", "..kzzzzzzzzzk.", "...k.......k..", "..kgk.....kgk.", "...k.......k.."],
    "zine": ["cccccccccc", "cffff.kkkc", "cffff.....", "c....kkkkc", "ckkk......", "c...lllllc", "ckkk.llllc", "cccccccccc"],
})
for name, rows in PROPS.items():
    w = max(len(r) for r in rows)
    save(grid([r.ljust(w, ".") for r in rows], k), name)

# ------------------------------------------------------------------ me: the Glue Cherub
# a cardboard cherub with a pink mohawk and a hot-glue gun, who works the follow-spot and gilds everything it can reach
ME = [
    "......f.f......",
    ".....fffff.....",
    "....xxxxxxx....",
    "AA.xxxxxxxxx.AA",
    "4AAxxkxxxkxxAAa",
    "aayAxIxxxIxAyaa",
    ".aayxxxkxxxyaa.",
    "..aayxxxxxyaa..",
    "....xxxxxxx....",
    "...xxxxxxxxx...",
    "..ggOgxxxxxxx..",
    "..g.Gxxxxxxx...",
    "..w..xxxxxxx...",
    ".....xx...xx...",
]
def me(mod):
    rows = [list(r) for r in ME]
    for (y, x), ch in mod.items(): rows[y][x] = ch
    return ["".join(r) for r in rows]
SPARK = {
    "idle": me({}),
    "blink": me({(4, 5): "x", (4, 9): "x", (5, 4): "k", (5, 5): "k", (5, 9): "k", (5, 10): "k"}),
    "cheer": me({(4, 5): "x", (4, 9): "x", (4, 4): "k", (4, 6): "k", (4, 8): "k", (4, 10): "k", (3, 5): "k", (3, 9): "k",
                 (6, 6): "k", (6, 7): "f", (6, 8): "k", (7, 7): "k", (0, 0): "A", (1, 0): "A", (2, 0): "a", (0, 14): "A", (1, 14): "A", (2, 14): "a",
                 (10, 2): ".", (10, 3): ".", (10, 4): ".", (10, 5): ".", (11, 2): ".", (11, 4): ".", (12, 2): ".", (8, 2): "g", (8, 3): "O", (7, 1): "g", (7, 2): "g", (9, 1): "w"}),
    "worry": me({(3, 4): "k", (3, 10): "k", (6, 7): "x", (6, 6): "k", (6, 8): "k", (7, 7): "k", (12, 2): "w"}),
    "sad": me({(3, 0): ".", (3, 1): ".", (3, 13): ".", (3, 14): ".", (4, 0): ".", (4, 14): ".", (11, 0): "a", (11, 14): "a", (10, 0): "a", (10, 14): "a",
               (5, 5): "e", (6, 5): "e", (6, 7): "x", (6, 6): "k", (6, 8): "k", (5, 7): "k", (0, 6): ".", (0, 8): "."}),
}
for mood, rows in SPARK.items():
    save(grid(rows, k), f"spark_{mood}")

def ringfire(phase):
    c = Canvas(30, 40)
    for a in range(0, 360, 6):
        r = math.radians(a)
        x = 15 + round(math.cos(r) * 11); y = 20 + round(math.sin(r) * 16)
        c.p(x, y, P["ink"]); c.p(x + (1 if x > 15 else -1), y, P["tape"])  # a hula hoop wrapped in tape
        if (a // 12 + phase) % 2 == 0:
            ox = round(math.cos(r) * 2); oy = round(math.sin(r) * 2)
            c.p(x + ox, y + oy, P["neon"]); c.p(x + ox * 2, y + oy * 2 - 1, P["hazard"])
    return c
save(ringfire(0), "ringfire1"); save(ringfire(1), "ringfire2")

def wheel():
    c = Canvas(44, 44)
    for y in range(44):
        for x in range(44):
            d = math.hypot(x - 21.5, y - 21.5)
            if d <= 21:
                if d > 19.5: c.p(x, y, P["ink"])
                else:
                    seg = int((math.degrees(math.atan2(y - 21.5, x - 21.5)) + 360) / 45) % 8
                    c.p(x, y, [P["neon"], P["cream2"], P["mint"], P["cream2"], P["gold"], P["cream2"], P["lilac"], P["cream2"]][seg])
    for y in range(19, 25):
        for x in range(19, 25): c.p(x, y, P["ink"])
    return c
save(wheel(), "wheel")

def sunburst(n=28, size=300):
    from PIL import Image
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0)); px = im.load()
    cx = cy = size / 2
    for y in range(size):
        for x in range(size):
            a = math.atan2(y - cy, x - cx)
            if int((a + math.pi) / (2 * math.pi) * n) % 2 == 0: px[x, y] = (255, 255, 255, 255)
    return im
save_im(sunburst(), "sunburst")

c = Canvas(60, 200)
for y in range(200):
    half = 6 + int(y * 0.13)
    c.r(30 - half, y, 30 + half, y, P["goldl"])
save(c, "spotcone")

def crowd_row(seed, kind="crowd"):
    c = Canvas(180, 12)
    rnd = random.Random(seed)
    skins = [P["skin1"], P["skin2"], P["skin3"]]
    tops = [P["neon"], P["mint"], P["lilac"], P["gold"], P["powder"], P["blk2"], P["robin"], P["hazard"]]
    x = 1 + seed % 3
    while x < 176:
        if kind == "crowd":
            sk = rnd.choice(skins); tp = shade(rnd.choice(tops), 0.72)
            c.r(x, 4, x + 3, 7, sk); c.r(x - 1, 8, x + 4, 11, tp)
            c.p(x + 1, 5, P["ink"]); c.p(x + 3, 5, P["ink"])
            hk = rnd.random()
            if hk < 0.35:  # a powdered wig
                c.r(x - 1, 1, x + 4, 4, P["cream2"]); c.r(x, 0, x + 3, 0, P["white"]); c.p(x + 4, 1, P["neon"])
            elif hk < 0.7:  # a mohawk
                col = rnd.choice([P["neon"], P["lime"], P["robin"], P["hazard"]])
                c.r(x + 1, 0, x + 2, 3, col); c.r(x, 4, x + 3, 4, P["greyd"])
            else:
                c.r(x, 3, x + 3, 4, rnd.choice([P["hairD"], P["hairB"], P["hairY"], P["lilac"]]))
        elif kind == "red":
            c.r(x, 3, x + 3, 7, P["tredd"]); c.r(x - 1, 8, x + 4, 11, P["tredd"]); c.p(x + 1, 5, P["neon"]); c.p(x + 3, 5, P["neon"])
            if rnd.random() < 0.5: c.r(x + 1, 0, x + 2, 2, P["tredd"])
        x += 6 + rnd.randint(0, 1)
    return c
for i in range(4):
    save(crowd_row(i), f"crowd{i}"); save(crowd_row(i, "red"), f"crowdred{i}")

# ------------------------------------------------------------------ the gilt frame around the whole video, torn away piece by piece
W, H = 180, 320
def frame(k):
    from PIL import Image
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()
    T = 8
    order = {0: 0, 1: 1, 2: 2, 3: 3, 4: 4}
    def seg(x, y):
        a = math.degrees(math.atan2(y - 160, (x - 90) * 1.78))
        if -90 <= a < -20: return 0       # top right
        if a >= 150 or a < -150: return 1  # left
        if 50 <= a < 130: return 2         # bottom
        if -20 <= a < 50: return 3         # right
        return 4                           # top left and bottom left
    def inside(x, y):
        if x < T or x >= W - T or y < T or y >= H - T: return True
        for (cx, cy) in ((T, T), (W - 1 - T, T), (T, H - 1 - T), (W - 1 - T, H - 1 - T)):  # corner scrolls
            d = math.hypot(x - cx, y - cy)
            if 9 <= d <= 11 or d < 4: return True
        d = math.hypot(x - 90, (y - T) * 1.0)  # the top shell
        if y >= T and d < 15 and int((math.degrees(math.atan2(y - T, x - 90))) / 15) % 2 == 0: return True
        d = math.hypot(x - 90, (H - 1 - T - y))
        if y <= H - 1 - T and d < 11 and int((math.degrees(math.atan2(H - 1 - T - y, x - 90))) / 15) % 2 == 0: return True
        return False
    for y in range(H):
        for x in range(W):
            if not inside(x, y): continue
            torn = order[seg(x, y)] < k
            edge = min(x, y, W - 1 - x, H - 1 - y)
            if torn:
                col = P["card"] if (x + 2 * y) % 5 else P["cardd"]
                if (edge == T - 1): col = P["cardd"]
            else:
                col = P["gold"]
                if edge == 3 and (x + y) % 3 == 0: col = P["goldl"]
                elif edge in (1, T - 2): col = P["goldd"]
                elif (x * 7 + y * 3) % 11 == 0: col = P["goldl"]
            if edge == 0: col = P["ink"]
            px[x, y] = col
    # tape where a torn piece meets the gilt
    for y in range(H):
        for x in range(W):
            if px[x, y][3] == 0: continue
            s = seg(x, y)
            for dx, dy in ((3, 0), (0, 3), (-3, 0), (0, -3)):
                x2, y2 = x + dx, y + dy
                if 0 <= x2 < W and 0 <= y2 < H and px[x2, y2][3] and (order[seg(x2, y2)] < k) != (order[s] < k):
                    px[x, y] = P["tape"] if (x + y) % 2 else P["taped"]
                    break
    return im
for kk in range(6):
    save_im(frame(kk), f"frame_{kk}")

# ------------------------------------------------------------------ backgrounds (180 x 320)
def shade(col, s):
    return tuple(max(0, min(255, int(ch * s))) for ch in col[:3]) + (255,)

LIGHTS = ["neon", "lime", "hazard", "robin", "coral", "lilac"]
def fairy(c, y0, x0=0, x1=W, amp=2, step=6, ph=0):
    for x in range(x0, x1):
        y = y0 + round(amp * math.sin(x / 9 + ph)); c.p(x, y, P["ink"])
        if (x - x0) % step == 0: c.r(x, y + 1, x + 1, y + 2, P[LIGHTS[((x - x0) // step) % len(LIGHTS)]])

def tent(theme):
    T = {"day": (P["powder"], P["mint"], P["card"], P["cardd"], 1.0), "red": (hx("8a1a4a"), hx("241020"), hx("6a4a3a"), hx("4e342a"), 0.7),
         "dark": (hx("4a2a46"), hx("2a1a2e"), hx("6a5440"), hx("52402e"), 0.55), "night": (hx("4a4a8a"), hx("26264e"), hx("54506e"), hx("403c5a"), 0.7)}[theme]
    s1, s2, f1, f2, light = T
    dim = {"day": 1.0, "red": 0.75, "dark": 0.55, "night": 0.7}[theme]
    rnd = random.Random(theme)
    c = Canvas(W, H)
    ax, ay = 90, -60
    for y in range(0, 200):
        for x in range(W):
            a = math.atan2(y - ay, x - ax)
            col = s1 if int(a * 18) % 2 else s2
            c.p(x, y, shade(col, min(1, 0.62 + 0.38 * (y / 200)) * (0.85 + 0.15 * light)))
    # tarp patches with grommets, taped on
    for i in range(9):
        px0 = rnd.randrange(4, 160); py0 = rnd.randrange(14, 120); pw = rnd.randrange(10, 22); ph = rnd.randrange(8, 16)
        col = P["tarp"] if theme in ("day", "night") else P["blk2"]
        c.r(px0, py0, px0 + pw, py0 + ph, shade(col, dim)); c.r(px0, py0 + ph, px0 + pw, py0 + ph, shade(P["tarpd"], dim))
        for (gx, gy) in ((px0 + 1, py0 + 1), (px0 + pw - 1, py0 + 1)): c.p(gx, gy, P["stud"])
        if i % 2 == 0:
            for t_ in range(-4, 5):
                c.p(px0 + t_ + 4, py0 + t_ + 4, shade(P["tape"], dim)); c.p(px0 + 4 - t_, py0 + t_ + 4, shade(P["tape"], dim))
    # a gold scallop valance, painted scrolls, a string of fairy lights
    gold = P["gold"] if theme == "day" else shade(P["gold"], 0.7)
    for x in range(W):
        h = 5 + (2 if (x // 6) % 2 else 0) - abs((x % 12) - 6) // 3
        c.r(x, 0, x, h, gold)
        if x % 15 in (3, 4, 10) : c.p(x, 2, shade(P["goldd"], dim))
    fairy(c, 9)
    # the cardboard chandelier: three tiers, gold paint, candles that are bottle caps and christmas bulbs
    c.r(89, 0, 90, 26, P["ink"])
    for i, (yy, half) in enumerate(((28, 9), (36, 15), (44, 21))):
        c.r(90 - half, yy, 90 + half, yy + 2, P["card"]); c.r(90 - half, yy + 3, 90 + half, yy + 3, P["cardd"])
        for x in range(90 - half, 90 + half + 1, 3): c.p(x, yy, gold)
        for x in range(90 - half + 2, 90 + half, 5):
            c.r(x, yy - 3, x, yy - 1, P["cream2"]); c.p(x, yy - 4, P[LIGHTS[(x // 5 + i) % len(LIGHTS)]])
        c.r(90 - half, yy + 4, 90 - half, yy + 6 + i, gold); c.r(90 + half, yy + 4, 90 + half, yy + 6 + i, gold)
    c.r(86, 20, 94, 24, gold); c.p(90, 18, P["neon"]); c.r(88, 19, 92, 19, gold)
    # scaffold pole and braces, instead of a king pole
    for xx in (85, 94):
        c.r(xx, 52, xx + 1, 150, P["tape"]); c.r(xx + 1, 52, xx + 1, 150, P["taped"])
    for yb in range(56, 146, 14):
        for t_ in range(9): c.p(86 + t_, yb + t_, P["taped"])
    # trapeze platforms: pallets
    for (px_, py_) in ((22, 64), (158, 64)):
        c.r(px_ - 10, py_, px_ + 10, py_ + 2, P["card"]); c.r(px_ - 10, py_ + 1, px_ + 10, py_ + 1, P["cardd"]); c.r(px_ - 10, py_, px_ + 10, py_, P["ink"]); c.r(px_, py_ + 3, px_, 150, P["ink"])
    # stands: pallets and milk crates
    for i, y in enumerate((142, 154, 166, 178)):
        c.r(0, y, W - 1, y + 11, shade(hx("5a3e2a"), dim))
        for yy in range(y + 1, y + 11, 3): c.r(0, yy, W - 1, yy, shade(hx("7a5638"), dim))
        for xx in range((i * 7) % 20, W, 20): c.r(xx, y, xx + 2, y + 11, shade(hx("3e2a1c"), dim))
    for xx in range(2, W, 26):
        cc = P[["neon", "robin", "hazard", "lime", "lilac"][(xx // 26) % 5]]
        c.r(xx, 182, xx + 9, 189, shade(cc, dim)); c.r(xx + 1, 183, xx + 8, 183, shade(cc, dim * 0.7))
        for x2 in range(xx + 1, xx + 9, 2): c.r(x2, 185, x2, 188, shade(cc, dim * 0.6))
    # ring wall: tyres, some sprayed gold
    c.r(0, 190, W - 1, 199, shade(hx("2a2630"), dim))
    for xx in range(0, W + 12, 12):
        for y in range(190, 200):
            for x in range(xx - 6, xx + 7):
                d = ((x - xx) / 6.5) ** 2 + ((y - 195) / 5.2) ** 2
                if d <= 1 and 0 <= x < W:
                    col = (gold if (xx // 12) % 3 == 0 else (P["neon"] if (xx // 12) % 3 == 1 else hx("3a3640"))) if d > 0.35 else P["ink"]
                    c.p(x, y, shade(col, dim if col != gold else 1))
    fairy(c, 188, amp=1, step=5, ph=1)
    # floor: flattened boxes, taped seams, a ring in spray paint with drips
    c.r(0, 200, W - 1, H - 1, f1)
    for _ in range(600): c.p(rnd.randrange(W), rnd.randrange(200, H), f2)
    for yy in (228, 262, 300):
        c.r(0, yy, W - 1, yy + 1, shade(P["tape"], dim)); c.r(0, yy + 1, W - 1, yy + 1, shade(P["taped"], dim))
    for (xx, y0, y1) in ((40, 200, 228), (130, 228, 262), (70, 262, 300), (150, 300, 320)):
        c.r(xx, y0, xx + 1, y1, shade(P["tape"], dim))
    sp = P["neon"] if theme != "night" else P["robin"]
    for a in range(0, 360):
        r = math.radians(a)
        for d in (0, 1):
            x = 90 + round(math.cos(r) * (84 + d)); y = 250 + round(math.sin(r) * (36 + d * 0.5))
            if 200 <= y < H and 0 <= x < W and (a // 9) % 4 != 3: c.p(x, y, sp if (a // 9) % 2 else P["white"])
        if a % 23 == 0 and math.sin(r) > -0.3:
            x = 90 + round(math.cos(r) * 85); y = 251 + round(math.sin(r) * 36)
            c.r(x, y, x, y + 1 + a % 4, sp)
    im = c.img()
    if theme == "day":
        from PIL import Image
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); po = ov.load()
        for y in range(40, 260):
            for x in range(W):
                for cx_ in (60, 120):
                    half = 6 + (y - 40) * 0.14
                    if abs(x - cx_ - (y - 40) * (0.12 if cx_ < 90 else -0.12)) < half: po[x, y] = (255, 240, 200, 30)
        im.alpha_composite(ov)
    return im
for th in ("day", "red", "dark", "night"):
    save_im(tent(th), f"bg_tent_{th}")

def backstage():
    c = Canvas(W, H)
    rnd = random.Random(7)
    # brick, painted lilac, tagged
    for y in range(0, 206):
        for x in range(W):
            row = y // 5; off = 4 if row % 2 else 0
            mortar = y % 5 == 4 or (x + off) % 9 == 8
            c.p(x, y, hx("8e7aa8") if mortar else (hx("b49cd6") if (x // 9 + row) % 3 else hx("a890c8")))
    for i in range(7):  # spray tags
        x, y = rnd.randrange(10, 170), rnd.randrange(10, 190)
        col = P[["neon", "lime", "robin", "hazard"][i % 4]]
        for s_ in range(26):
            x += rnd.choice((-1, 0, 1, 1)); y += rnd.choice((-1, 0, 1))
            c.p(x, y, col); c.p(x + 1, y, col)
        c.r(x, y, x, y + 3, col)
    # the vanity mirror: a cardboard rococo frame, sprayed gold, one corner torn
    c.r(40, 46, 140, 140, P["gold"])
    for x in range(40, 141):
        for y in range(46, 141):
            if (x + y) % 6 == 0: c.p(x, y, P["goldd"])
    for x in range(70, 111):  # the shell crest
        h = int(10 * math.sqrt(max(0, 1 - ((x - 90) / 20) ** 2)))
        c.r(x, 46 - h, x, 46, P["gold"] if (x // 3) % 2 else P["goldl"])
    c.r(48, 56, 132, 132, hx("5b6f8f")); c.r(50, 58, 130, 130, hx("7a90b8"))
    for d in range(0, 30): c.p(60 + d, 120 - d, hx("a8bce0")); c.p(64 + d, 120 - d, hx("a8bce0"))
    for x in range(118, 141):
        for y in range(118, 141):
            if (x - 118) + (y - 118) > 20 and c.get(x, y) not in (None,) and not (50 <= x <= 130 and 58 <= y <= 130):
                c.p(x, y, P["card"] if (x + y) % 3 else P["cardd"])
    c.r(120, 136, 138, 138, P["tape"])
    fairy(c, 42, 36, 145, amp=1, step=4)
    # dressing table: a door on two crates
    c.r(26, 142, 154, 148, P["card"]); c.r(26, 148, 154, 149, P["cardd"])
    c.r(30, 150, 50, 205, P["neon"]); c.r(130, 150, 150, 205, P["robin"])
    for x in range(31, 50, 3): c.r(x, 152, x, 203, P["neond"])
    for x in range(131, 150, 3): c.r(x, 152, x, 203, P["robind"])
    for i, col in enumerate(("neon", "lime", "hazard", "lilac")):  # spray cans
        c.r(60 + i * 6, 134, 63 + i * 6, 141, P[col]); c.p(61 + i * 6, 133, P["ink"])
    # shopping-cart costume rack
    c.r(2, 40, 28, 41, P["tape"])
    for i, col in enumerate(("gold", "powder", "mint", "neon", "lilac", "blk2", "robin")):
        c.r(3 + i * 3 + 1, 42, 5 + i * 3 + 1, 72 + (i % 2) * 7, P[col])
    for y in range(76, 100, 3): c.r(2, y, 28, y, P["tape"])
    for x in range(2, 29, 4): c.r(x, 76, x, 99, P["tape"])
    c.r(4, 100, 6, 103, P["ink"]); c.r(24, 100, 26, 103, P["ink"])
    # a zine poster, taped
    c.r(150, 28, 174, 66, P["cream2"]); c.r(152, 31, 172, 38, P["neon"]); c.r(154, 42, 170, 60, P["gold"]); c.r(156, 46, 168, 56, P["blk2"])
    c.r(148, 26, 153, 28, P["tape"]); c.r(171, 26, 176, 28, P["tape"])
    # floor: rococo checkerboard lino, cracked
    for y in range(206, H):
        for x in range(W):
            c.p(x, y, P["mint"] if ((x // 10) + ((y - 206) // 8)) % 2 else P["cream2"])
    for i in range(4):
        x, y = rnd.randrange(W), rnd.randrange(210, H)
        for s_ in range(40):
            x += rnd.choice((-1, 1)); y += rnd.choice((0, 1)); c.p(x, y, P["greyd"])
    c.r(0, 205, W - 1, 205, P["ink"])
    return c.img()
save_im(backstage(), "bg_backstage")

def lot(evening=False):
    c = Canvas(W, H)
    rnd = random.Random(3)
    top, bot = (hx("9fdbe0"), hx("f6c9d4")) if not evening else (hx("8a6ac8"), hx("ffb38a"))
    for y in range(0, 210):
        t_ = min(1, y / 175)
        c.r(0, y, W - 1, y, tuple(int(top[i] + (bot[i] - top[i]) * t_) for i in range(3)) + (255,))
    sx, sy = (140, 40) if not evening else (120, 150)
    for y in range(-11, 12):
        for x in range(-11, 12):
            if x * x + y * y <= 100: c.p(sx + x, sy + y, P["goldl"] if not evening else hx("ff8a4a"))
            elif x * x + y * y <= 130 and (x + y) % 2 == 0: c.p(sx + x, sy + y, P["gold"] if not evening else hx("ffb36b"))
    # rococo clouds, gold-rimmed
    for (cx, cy, n) in ((30, 50, 5), (100, 80, 6), (60, 125, 4), (150, 110, 4)):
        for j in range(n):
            ox = cx + j * 7 - n * 3; oy = cy + int(3 * math.sin(j * 2.1)); r = 5 + (j % 3)
            for y in range(-r, r + 1):
                for x in range(-r, r + 1):
                    if x * x + y * y <= r * r:
                        col = P["cream2"] if y < r * 0.4 else (P["powder"] if not evening else hx("e8a0b8"))
                        if y < -r + 2: col = P["goldl"]
                        c.p(ox + x, oy + y, col)
    if evening:  # power lines with a pair of sneakers hanging off them
        c.r(14, 30, 16, 206, hx("4a3a4a"))
        c.r(8, 34, 22, 35, hx("4a3a4a"))
        for x in range(16, W):
            for off in (0, 8):
                y = 35 + off + int(18 * math.sin((x - 16) / (W - 16) * math.pi)); c.p(x, y, P["ink"])
        for (sx_, col) in ((96, "neon"), (102, "neon")):
            y = 35 + int(18 * math.sin((sx_ - 16) / (W - 16) * math.pi))
            c.r(sx_, y, sx_, y + 7, P["ink"]); c.r(sx_ - 2, y + 8, sx_ + 2, y + 11, P[col]); c.r(sx_ - 2, y + 11, sx_ + 2, y + 11, P["white"])
    # chain-link fence
    for y in range(160, 207):
        for x in range(W):
            if (x + y) % 6 == 0 or (x - y) % 6 == 0: c.p(x, y, hx("9a9aa6") if not evening else hx("7a6a7a"))
    c.r(0, 159, W - 1, 159, hx("7a7a86"))
    for x in range(4, W, 34): c.r(x, 156, x + 1, 206, hx("6a6a76"))
    # asphalt, cracked, with weeds and flowers coming through
    c.r(0, 206, W - 1, H - 1, P["asph"] if not evening else hx("5a4652"))
    for _ in range(500): c.p(rnd.randrange(W), rnd.randrange(207, H), P["asphd"] if not evening else hx("4a3a44"))
    for i in range(6):
        x, y = rnd.randrange(W), rnd.randrange(214, H)
        for s_ in range(30):
            x += rnd.choice((-1, 1)); y += rnd.choice((0, 0, 1)); c.p(x, y, P["ink"])
            if s_ % 9 == 0: c.r(x, y - 2, x, y, P["grass"]); c.p(x, y - 3, P[["neon", "hazard", "lilac"][s_ % 3]])
    for x in range(10, W, 30): c.r(x, 268, x + 14, 269, P["cream2"] if not evening else hx("e8d0b0"))
    for x in range(W):
        if x % 3 == 0: c.r(x, 203 + (x * 7) % 4, x, 207, P["grass"] if not evening else hx("6a8a5a"))
        if x % 11 == 0: c.p(x, 202 + (x * 7) % 4, P[["neon", "hazard", "white"][x % 3]])
    return c.img()
save_im(lot(False), "bg_meadow")
save_im(lot(True), "bg_evening")

def bigtop():
    c = Canvas(110, 104)
    oy = 8
    for y in range(10, 60):
        half = int((y - 10) * 1.05) + 2
        for x in range(55 - half, 55 + half + 1):
            band = ((x - 55) * 10 // max(1, half + 1)) % 2
            c.p(x, y + oy, P["powder"] if band else P["mint"])
    for y in range(60, 92):
        for x in range(3, 107):
            c.p(x, y + oy, P["powder"] if (x // 8) % 2 else P["mint"])
    for (px0, py0) in ((14, 66), (78, 76), (40, 34)):
        c.r(px0, py0 + oy, px0 + 10, py0 + 8 + oy, P["tarp"])
        for t_ in range(-3, 4): c.p(px0 + 5 + t_, py0 + 4 + t_ + oy, P["tape"]); c.p(px0 + 5 - t_, py0 + 4 + t_ + oy, P["tape"])
    for x in range(3, 107):
        h = 60 + (2 if (x // 5) % 2 else 0)
        c.r(x, 58 + oy, x, h + oy, P["gold"])
    c.r(46, 70 + oy, 64, 92 + oy, P["ink"]); c.r(48, 72 + oy, 62, 92 + oy, hx("2a1a26"))
    # a cardboard crown on top, and a flag
    c.r(47, 10, 63, 17, P["card"]); 
    for x in (47, 51, 55, 59, 63): c.r(x, 5, x + 1, 10, P["card"]); c.p(x, 4, P["neon"])
    c.r(47, 13, 63, 13, P["gold"])
    c.r(54, 0, 55, 5, P["ink"]); c.r(56, 0, 62, 3, P["neon"])
    c.outline()
    return c
save(bigtop(), "bigtop")

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
print(len(manifest["sprites"]), "sprites")

# photocopier grain for the whole frame (200 x 340 so it can jump around)
from PIL import Image as _I
g = _I.new("RGBA", (200, 340), (0, 0, 0, 0)); gp = g.load(); gr = random.Random(11)
for _ in range(2600):
    x, y = gr.randrange(200), gr.randrange(340); gp[x, y] = (40, 30, 50, gr.choice((60, 90, 140)))
for _ in range(10):  # photocopy streaks
    x = gr.randrange(200)
    for y in range(gr.randrange(340), 340, 2): gp[x, y] = (40, 30, 50, 40)
save_im(g, "grain")
json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
# me, having put the glue gun down: arms open, nothing in my hands
save(grid(me({(4, 5): "x", (4, 9): "x", (4, 4): "k", (4, 6): "k", (4, 8): "k", (4, 10): "k", (3, 5): "k", (3, 9): "k", (6, 6): "k", (6, 7): "k", (6, 8): "k",
               (10, 2): "x", (10, 3): "x", (10, 4): "x", (10, 5): "x", (11, 2): ".", (11, 4): "x", (12, 2): ".", (9, 1): "x", (9, 2): "x", (10, 12): "x", (10, 13): "x", (9, 13): "x"}), k), "spark_free")
json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))

# cardboard putti on sticks: the crew holds them up from under the stage on the downbeats
PUTTO = [
    "......aaaaa......",
    ".....aqqqqqa.....",
    "....aqkqqqkqa....",
    "yy..aqQqqqQqa..yy",
    "y1y.aqqqkqqqa.y1y",
    "yy1y.aqqqqqa.y1yy",
    ".yy1yaaqqqaay1yy.",
    "..yyyaqqqqqayyy..",
    "....aqqqqqqqa....",
    "...aqqqqqqqqqa...",
    "...aqaqqqqqaqa...",
    "....aaqqqqqaa....",
    ".....aqqaqqa.....",
    ".....aqa.aqa.....",
    "......zzAzz......",
    "......zzAzz......",
] + ["........A........"] * 18
for nm, mp in (("putto", {}), ("putto2", {"q": "u", "Q": "U"})):
    save(grid(remap(PUTTO, mp), k), nm)
json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
