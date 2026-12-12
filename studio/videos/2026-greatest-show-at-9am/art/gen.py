# Circus pixel art for "Nine AM at Acting School" (full version): every sprite and background at logical
# resolution (stage 180 x 320, shown 6x). Run: python -I art/gen.py OUT_DIR
import json, math, os, random, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "core.py")).read())

P.update({k: hx(v) for k, v in {
    "teal2": "3fd0c9", "teal2d": "2a9a95", "gold": "f2c14e", "goldd": "b8892a", "cream2": "f6e7c8", "canvas": "e9d9b8",
    "tred": "c8324a", "tredd": "8e1f36", "sand": "e2b36e", "sandd": "c4934f", "coral": "d97757", "corald": "a9533a",
    "leop": "e89a3c", "leopd": "7a4a1a", "pinkl": "f9c0d4", "violet": "8f5fd6", "violetd": "6a3fb0", "sky": "8fd3f5",
    "grass": "7cc46a", "grassd": "4f9a4f", "night": "1c2147", "nightd": "141834",
}.items()})

manifest = {"sprites": {}}
def save(c, name):
    c.save(name); manifest["sprites"][name] = [c.w, c.h]
def save_im(im, name):
    im.save(os.path.join(OUT, name + ".png")); manifest["sprites"][name] = list(im.size)

SK = {"a": ("skin1", "skin1s"), "b": ("skin2", "skin2s"), "c": ("skin3", "skin3s")}

def body(pose, skin="a", tall=0):
    c = Canvas(30, 46)
    pp = pose_parts(pose, tall)
    # shift everything 1 right, 2 down for room (hats, shoes)
    for k in pp: pp[k] = [(x0 + 1, y0 + 2, x1 + 1, y1 + 2) for (x0, y0, x1, y1) in pp[k]]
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

# ------------------------------------------------------------------ Pip, the rookie clown
def pip(pose, o, nose=True, shoes=True, f="smile"):
    c, pp = body(pose, "a")
    x0, y0, x1, y1 = pp["torso"][0]
    # underwear: striped vest, polka boxers
    fill(c, pp["torso"], P["white"])
    for y in range(y0 + 1, y1 + 1, 2): c.r(x0, y, x1, y, P["red"])
    fill(c, pp["hips"], P["blue"]); dots(c, pp["hips"][0], P["white"], 3)
    for leg in ("legL", "legR"):
        lx0, ly0, lx1, ly1 = pp[leg][0]; c.r(lx0, ly0, lx1, ly0 + 1, P["blue"])
    if o >= 1:  # the polka-dot clown suit, baggy
        cols = P["cream2"]
        paint(c, pp, ("torso", "armL", "armR", "hips"), cols)
        for leg in ("legL", "legR"):
            for (lx0, ly0, lx1, ly1) in pp[leg]:
                c.r(lx0 - 1, ly0, lx1 + 1, ly1 - 1, cols)
        for part in ("torso", "armL", "armR", "hips", "legL", "legR"):
            if part in pp:
                for r in pp[part]:
                    x0_, y0_, x1_, y1_ = r
                    dots(c, (x0_ - 1, y0_, x1_ + 1, y1_), P["red"], 4, 0); dots(c, (x0_ - 1, y0_, x1_ + 1, y1_), P["blue"], 4, 2)
        # pompoms
        c.r((x0 + x1) // 2, y0 + 2, (x0 + x1) // 2 + 1, y0 + 3, P["red"]); c.r((x0 + x1) // 2, y0 + 6, (x0 + x1) // 2 + 1, y0 + 7, P["gold"])
    if o >= 3:  # the spangled jacket with tails
        paint(c, pp, ("torso", "armL", "armR"), P["violet"])
        dots(c, pp["torso"][0], P["gold"], 3)
        for a in ("armL", "armR"):
            for r in pp[a]: dots(c, r, P["gold"], 4)
        if pose not in ("sit", "chair"):
            c.r(x0 - 1, y1 + 1, x0 + 1, y1 + 6, P["violetd"]); c.r(x1 - 1, y1 + 1, x1 + 1, y1 + 6, P["violetd"])
        c.r((x0 + x1) // 2, y0, (x0 + x1) // 2 + 1, y1, P["cream2"])
    if o >= 2:  # the ruffle collar
        nx0, ny0, nx1, ny1 = pp["neck"][0]
        for x in range(x0 - 2, x1 + 3):
            c.p(x, ny0, P["white"]); c.p(x, ny0 + 1, P["pink"] if x % 2 else P["white"])
    for h in ("handL", "handR"):
        if h in pp: fill(c, pp[h], P["white"])  # clown gloves
    if shoes:
        fx0, fy0, fx1, fy1 = pp["footL"][0]; c.r(fx0 - 3, fy0 - 1, fx1, fy1, P["red"]); c.p(fx0 - 2, fy0 - 1, P["white"])
        fx0, fy0, fx1, fy1 = pp["footR"][0]; c.r(fx0, fy0 - 1, fx1 + 3, fy1, P["red"]); c.p(fx1 + 2, fy0 - 1, P["white"])
    hair(c, pp, "spiky", "teal2", "teal2d")
    if o >= 4:  # mini top hat, tilted, and a huge bow tie
        hx0, hy0, hx1, hy1 = pp["head"][0]
        c.r(hx0 + 3, hy0 - 8, hx1 + 1, hy0 - 3, P["ink"]); c.r(hx0 + 3, hy0 - 4, hx1 + 1, hy0 - 4, P["red"]); c.r(hx0 + 1, hy0 - 2, hx1 + 3, hy0 - 2, P["ink"])
        nx0, ny0, nx1, ny1 = pp["neck"][0]
        c.r(nx0 - 3, ny0, nx0 - 1, ny0 + 2, P["gold"]); c.r(nx1 + 1, ny0, nx1 + 3, ny0 + 2, P["gold"]); c.r(nx0, ny0 + 1, nx1, ny0 + 1, P["goldd"])
    face(c, pp, f, "a", nose=nose)
    c.outline()
    return c

# ------------------------------------------------------------------ the Ringmaster
def ringmaster(pose, f="flat", baton=True, megaphone=False):
    c, pp = body(pose, "b", tall=2)
    x0, y0, x1, y1 = pp["torso"][0]
    paint(c, pp, ("hips", "legL", "legR"), P["white"])
    for leg in ("legL", "legR"):
        lx0, ly0, lx1, ly1 = pp[leg][-1]; c.r(lx0, ly1 - 4, lx1, ly1, P["ink"])
    paint(c, pp, ("footL", "footR"), P["ink"])
    paint(c, pp, ("torso", "armL", "armR"), P["tred"])
    c.r((x0 + x1) // 2 - 1, y0, (x0 + x1) // 2 + 1, y1 - 3, P["white"])
    for y in (y0 + 2, y0 + 5, y0 + 8): c.p(x0 + 1, y, P["gold"]); c.p(x1 - 1, y, P["gold"])
    if pose not in ("sit", "chair"):
        c.r(x0 - 1, y1 + 1, x0 + 1, y1 + 10, P["tredd"]); c.r(x1 - 1, y1 + 1, x1 + 1, y1 + 10, P["tredd"])
    for a in ("armL", "armR"):
        if a in pp:
            r = pp[a][-1]; c.r(r[0], r[1], r[2], r[1], P["gold"])
    paint(c, pp, ("handL", "handR"), P["white"])
    hair(c, pp, "short", "hairD")
    hx0, hy0, hx1, hy1 = pp["head"][0]
    c.r(hx0 - 0, hy0 - 9, hx1, hy0 - 2, P["ink"]); c.r(hx0, hy0 - 4, hx1, hy0 - 3, P["gold"]); c.r(hx0 - 2, hy0 - 2, hx1 + 2, hy0 - 1, P["ink"])
    face(c, pp, f, "b", monocle=True, tache=True, rosy=False)
    if baton and "handR" in pp:
        hx_, hy_, _, _ = pp["handR"][0]
        c.r(hx_ + 1, hy_ - 9, hx_ + 1, hy_, P["ink"]); c.r(hx_ + 1, hy_ - 11, hx_ + 1, hy_ - 10, P["white"])
    if megaphone and "handL" in pp:
        hx_, hy_, _, _ = pp["handL"][0]
        c.r(hx_ - 6, hy_ - 2, hx_, hy_ + 1, P["gold"]); c.r(hx_ - 8, hy_ - 3, hx_ - 6, hy_ + 2, P["gold"])
    c.outline()
    return c

# ------------------------------------------------------------------ the troupe
def troupe(kind, pose, f="smile"):
    if kind == "strong":
        c, pp = body(pose, "c")
        x0, y0, x1, y1 = pp["torso"][0]
        fill(c, pp["torso"], P["leop"]); fill(c, pp["hips"], P["leop"])
        dots(c, pp["torso"][0], P["leopd"], 3); dots(c, pp["hips"][0], P["leopd"], 3)
        c.r(x0, y0, x0 + 1, y0 + 2, P["skin3"])
        for leg in ("legL", "legR"):
            lx0, ly0, lx1, ly1 = pp[leg][-1]; c.r(lx0, ly1 - 3, lx1, ly1, P["hairB"])
        paint(c, pp, ("footL", "footR"), P["hairB"])
        hair(c, pp, "bald", "hairD"); face(c, pp, f, "c", tache=True, rosy=False)
    elif kind == "juggler":
        c, pp = body(pose, "a")
        paint(c, pp, ("torso", "armL", "armR", "hips", "legL", "legR"), P["green"])
        for part in ("torso", "hips", "legL", "legR", "armL", "armR"):
            for (x0, y0, x1, y1) in pp.get(part, []):
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        if ((x // 2) + (y // 2)) % 2: c.p(x, y, P["violet"])
        paint(c, pp, ("footL", "footR"), P["violetd"])
        hair(c, pp, "short", "hairR")
        hx0, hy0, hx1, hy1 = pp["head"][0]
        c.r(hx0 - 1, hy0 - 3, hx0 + 3, hy0, P["green"]); c.r(hx1 - 3, hy0 - 3, hx1 + 1, hy0, P["violet"])
        c.p(hx0 - 2, hy0 - 3, P["gold"]); c.p(hx1 + 2, hy0 - 3, P["gold"])
        face(c, pp, f, "a")
    elif kind == "tight":
        c, pp = body(pose, "b")
        x0, y0, x1, y1 = pp["torso"][0]
        fill(c, pp["torso"], P["pink"]); dots(c, pp["torso"][0], P["white"], 4)
        hx0, hy0, hx1, hy1 = pp["hips"][0]
        c.r(hx0 - 3, hy0, hx1 + 3, hy0 + 1, P["pinkl"]); c.r(hx0 - 2, hy0 + 2, hx1 + 2, hy0 + 2, P["pink"])
        paint(c, pp, ("footL", "footR"), P["pink"])
        hair(c, pp, "bun", "hairD"); face(c, pp, f, "b")
    elif kind == "fire":
        c, pp = body(pose, "a")
        paint(c, pp, ("torso", "hips", "legL", "legR"), P["blk"])
        x0, y0, x1, y1 = pp["torso"][0]
        for k_ in range(4): c.r(x0 + 1 + k_ * 2, y1 - 2 - (k_ % 2) * 2, x0 + 1 + k_ * 2, y1, P["orange"] if k_ % 2 else P["red"])
        paint(c, pp, ("footL", "footR"), P["ink"])
        hair(c, pp, "long", "hairR"); face(c, pp, f, "a")
    elif kind == "uni":
        c, pp = body(pose, "c")
        x0, y0, x1, y1 = pp["torso"][0]
        paint(c, pp, ("torso", "armL", "armR"), P["white"])
        for part in ("torso", "armL", "armR"):
            for (a0, b0, a1, b1) in pp.get(part, []):
                for y in range(b0, b1 + 1, 2): c.r(a0, y, a1, y, P["blue"])
        paint(c, pp, ("hips",), P["red"])
        paint(c, pp, ("footL", "footR"), P["blued"])
        hair(c, pp, "afro", "hairD"); face(c, pp, f, "c")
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
                    if (sh and o < 3) or (not nose and o > 0): continue  # shoes come off before the jacket; the nose is last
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
     "V": P["violetd"], "x": P["coral"], "X": P["corald"], "e": P["teal2"], "E": P["teal2d"], "l": P["leop"], "L": P["leopd"], "H": hx("4a2a1a")}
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
for name, rows in PROPS.items():
    save(grid(rows, k), name)

def ringfire(phase):
    c = Canvas(30, 40)
    for a in range(0, 360, 6):
        r = math.radians(a)
        x = 15 + round(math.cos(r) * 11); y = 20 + round(math.sin(r) * 16)
        c.p(x, y, P["ink"]); c.p(x + (1 if x > 15 else -1), y, P["grey"])
        if (a // 12 + phase) % 2 == 0:
            ox = round(math.cos(r) * 2); oy = round(math.sin(r) * 2)
            c.p(x + ox, y + oy, P["orange"]); c.p(x + ox * 2, y + oy * 2 - 1, P["gold"])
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
                    c.p(x, y, [P["red"], P["cream2"], P["blue"], P["cream2"], P["gold"], P["cream2"], P["green"], P["cream2"]][seg])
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

def crowd_row(seed, kind="crowd"):
    c = Canvas(180, 9)
    rnd = random.Random(seed)
    skins = [P["skin1"], P["skin2"], P["skin3"]]
    hairs = [P["hairD"], P["hairB"], P["hairY"], P["hairR"], P["hairG"], P["teal2"]]
    tops = [P["red"], P["blue"], P["green"], P["gold"], P["pink"], P["violet"], P["orange"], P["white"]]
    x = 1 + seed % 3
    while x < 176:
        if kind == "crowd":
            sk = rnd.choice(skins); hr = rnd.choice(hairs); tp = rnd.choice(tops)
            c.r(x, 1, x + 3, 4, sk); c.r(x, 0, x + 3, 1, hr); c.r(x - 1, 5, x + 4, 8, tp)
            c.p(x + 1, 2, P["ink"]); c.p(x + 3, 2, P["ink"])
        elif kind == "red":
            c.r(x, 0, x + 3, 4, P["tredd"]); c.r(x - 1, 5, x + 4, 8, P["tredd"]); c.p(x + 1, 2, P["red"]); c.p(x + 3, 2, P["red"])
        x += 6 + rnd.randint(0, 1)
    return c
for i in range(4):
    save(crowd_row(i), f"crowd{i}"); save(crowd_row(i, "red"), f"crowdred{i}")

# ------------------------------------------------------------------ backgrounds (180 x 320)
W, H = 180, 320
def tent(theme):
    T = {"day": ("c8324a", "f6e7c8", "e2b36e", "c4934f", 1.0), "red": ("6e1426", "3a0c18", "6a2a2a", "4e1c1c", 0.7),
         "dark": ("3a2030", "2a1a26", "4a3a30", "3a2c24", 0.55), "night": ("2a2f66", "1c2147", "39406e", "2c3260", 0.7)}[theme]
    s1, s2, f1, f2, light = (hx(T[0]), hx(T[1]), hx(T[2]), hx(T[3]), T[4])
    c = Canvas(W, H)
    ax, ay = 90, -60
    for y in range(0, 200):
        for x in range(W):
            a = math.atan2(y - ay, x - ax)
            band = int(a * 18) % 2
            col = s1 if band else s2
            shade = min(1, 0.55 + 0.45 * (y / 200)) * (0.85 + 0.15 * light)
            c.p(x, y, tuple(int(ch * shade) for ch in col[:3]) + (255,))
    # scalloped valance
    for x in range(W):
        h = 4 + (2 if (x // 6) % 2 else 0) - abs((x % 12) - 6) // 3
        c.r(x, 0, x, h, P["gold"] if theme == "day" else hx("8a6a2a"))
    # the centre pole and rigging, trapeze platforms
    c.r(88, 0, 91, 150, P["ink"]); c.r(89, 0, 90, 150, hx("6a6577"))
    for (px_, py_) in ((22, 64), (158, 64)):
        c.r(px_ - 10, py_, px_ + 10, py_ + 2, hx("8a5a3c")); c.r(px_ - 10, py_, px_ + 10, py_, P["ink"]); c.r(px_, py_ + 3, px_, 150, P["ink"])
    for x2 in (10, 40, 140, 170): c.r(min(90, x2), 0, min(90, x2), 0, P["ink"])
    # stands: four tiers
    for i, y in enumerate((142, 154, 166, 178)):
        c.r(0, y, W - 1, y + 11, hx("3a2a38") if theme != "night" else hx("23284f"))
        c.r(0, y + 10, W - 1, y + 11, hx("5a4050") if theme != "night" else hx("323a6a"))
    # ring wall
    c.r(0, 190, W - 1, 199, P["tred"] if theme == "day" else s1); c.r(0, 190, W - 1, 190, P["gold"]); c.r(0, 199, W - 1, 199, P["ink"])
    for x in range(6, W, 14):
        c.p(x, 193, P["gold"]); c.r(x - 1, 194, x + 1, 194, P["gold"]); c.p(x, 195, P["gold"])
    # sawdust floor and the ring
    c.r(0, 200, W - 1, H - 1, f1)
    rnd = random.Random(theme)
    for _ in range(500):
        c.p(rnd.randrange(W), rnd.randrange(200, H), f2)
    for a in range(0, 360):
        r = math.radians(a)
        for d in (0, 1, 2):
            x = 90 + round(math.cos(r) * (84 + d)); y = 250 + round(math.sin(r) * (36 + d * 0.5))
            if 200 <= y < H and 0 <= x < W: c.p(x, y, (P["white"] if (a // 15) % 2 else P["tred"]) if d < 2 else P["ink"])
    im = c.img()
    if theme == "day":
        from PIL import Image
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); po = ov.load()
        for y in range(40, 260):
            for x in range(W):
                for cx_ in (60, 120):
                    half = 6 + (y - 40) * 0.14
                    if abs(x - cx_ - (y - 40) * (0.12 if cx_ < 90 else -0.12)) < half:
                        po[x, y] = (255, 246, 210, 30)
        im.alpha_composite(ov)
    return im
for th in ("day", "red", "dark", "night"):
    save_im(tent(th), f"bg_tent_{th}")

def backstage():
    c = Canvas(W, H)
    c.r(0, 0, W - 1, 205, hx("3b2a44"))
    for x in range(0, W, 10): c.r(x, 0, x, 205, hx("33243c"))
    # vanity mirror with bulbs
    c.r(44, 54, 136, 136, hx("8a5a3c")); c.r(48, 58, 132, 132, hx("5b6f8f")); c.r(50, 60, 130, 130, hx("6b80a3"))
    for x in range(48, 134, 9): c.r(x, 54, x + 2, 56, P["gold"]); c.r(x, 134, x + 2, 136, P["gold"])
    for y in range(62, 132, 9): c.r(44, y, 46, y + 2, P["gold"]); c.r(134, y, 136, y + 2, P["gold"])
    c.r(30, 136, 150, 146, hx("6b3b25")); c.r(30, 146, 34, 205, hx("4a2a1a")); c.r(146, 146, 150, 205, hx("4a2a1a"))
    # costume rack
    c.r(4, 40, 26, 41, P["grey"])
    for i, col in enumerate(("tred", "violet", "gold", "teal2", "pink", "green")):
        c.r(5 + i * 3, 42, 7 + i * 3, 74 + (i % 2) * 6, P[col])
    c.r(5, 41, 5, 205, P["greyd"]); c.r(25, 41, 25, 205, P["greyd"])
    # a poster
    c.r(150, 30, 174, 66, P["cream2"]); c.r(152, 32, 172, 40, P["tred"]); c.r(156, 44, 168, 60, P["gold"])
    c.r(0, 206, W - 1, H - 1, hx("5a3a2a"))
    for y in range(210, H, 9): c.r(0, y, W - 1, y, hx("4a2e22"))
    c.r(0, 205, W - 1, 205, P["ink"])
    return c.img()
save_im(backstage(), "bg_backstage")

def outside(evening=False):
    c = Canvas(W, H)
    for y in range(0, 210):
        t_ = y / 210
        if evening: col = (int(255 - 40 * t_), int(170 + 40 * t_), int(140 + 20 * t_), 255)
        else: col = (int(143 + 60 * t_), int(211 + 30 * t_), int(245), 255)
        c.r(0, y, W - 1, y, col)
    # sun
    for y in range(-10, 11):
        for x in range(-10, 11):
            if x * x + y * y <= 100: c.p(140 + x, (80 if evening else 40) + y, hx("ffe08a") if not evening else hx("ffb36b"))
    # hills
    for x in range(W):
        h1 = 170 + int(10 * math.sin(x / 22.0)); h2 = 185 + int(8 * math.sin(x / 15.0 + 2))
        c.r(x, h1, x, H - 1, hx("8fd07c") if not evening else hx("c98a6a")); c.r(x, h2, x, H - 1, P["grass"] if not evening else hx("a8705a"))
    c.r(0, 206, W - 1, H - 1, P["grassd"] if not evening else hx("8a5a4a"))
    for _ in range(300):
        r = random.Random(_); c.p(r.randrange(W), r.randrange(210, H), P["grass"] if not evening else hx("9a6a52"))
    return c.img()
save_im(outside(False), "bg_meadow")
save_im(outside(True), "bg_evening")

# the big top seen from outside: a separate sprite so it can lift off
def bigtop():
    c = Canvas(110, 96)
    for y in range(10, 60):
        half = int((y - 10) * 1.05) + 2
        for x in range(55 - half, 55 + half + 1):
            band = ((x - 55) * 10 // max(1, half + 1)) % 2
            c.p(x, y, P["tred"] if band else P["cream2"])
    for y in range(60, 92):
        for x in range(3, 107):
            c.p(x, y, P["tred"] if (x // 8) % 2 else P["cream2"])
    for x in range(3, 107):
        h = 60 + (2 if (x // 5) % 2 else 0)
        c.r(x, 58, x, h, P["gold"])
    c.r(46, 70, 64, 92, P["ink"]); c.r(48, 72, 62, 92, hx("2a1a26"))
    c.r(54, 0, 55, 10, P["ink"]); c.r(56, 0, 62, 4, P["red"])
    c.outline()
    return c
save(bigtop(), "bigtop")

# spotlight cone (drawn translucent in the page)
c = Canvas(60, 200)
for y in range(200):
    half = 6 + int(y * 0.13)
    c.r(30 - half, y, 30 + half, y, P["cream"])
save(c, "spotcone")

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"))
print(len(manifest["sprites"]), "sprites")
