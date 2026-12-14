"""YouTube helpers from a video folder: chapters, an .srt of the lyrics, and the whole description.

usage: python youtube.py videos/<slug>   (writes out/chapters.txt, out/<slug>.srt and out/youtube-description.txt)

Chapters start at each lyric section (data/lyrics.json). video.json "youtube.chapters" can title them by section code
({"MIGRATION": "Migration: the whale with a town on its back"}); otherwise the code is the title. The description is
youtube.txt from the video folder (the hand-written top: the idea, what to look for) with video.json "youtube.credits"
({"Lyrics": "...", "Music": "..., made with Suno", "Visuals": "..., made with code"}) set under its first paragraph,
then the chapters, then the lyrics, then video.json "youtube.hashtags".
"""
import json, os, sys

d = sys.argv[1]
L = json.load(open(os.path.join(d, "data/lyrics.json")))
YT = json.load(open(os.path.join(d, "video.json"))).get("youtube") or {}
TITLES = YT.get("chapters") or {}
os.makedirs(os.path.join(d, "out"), exist_ok=True)
NAMES = {"V": "Verse", "CH": "Chorus", "PRE": "Pre-chorus", "BR": "Bridge", "SPOKEN": "Outro", "INTRO": "Intro", "OUTRO": "Outro"}


def name(sec):
    if sec in TITLES:
        return TITLES[sec]
    for k in sorted(NAMES, key=len, reverse=True):
        if sec.startswith(k):
            n = sec[len(k):]
            if n.isdigit() or not n:  # a code plus a number (V2, BR); a word that only starts like one (BREATH) is a name
                return f"{NAMES[k]} {n}".strip()
    return sec.replace("_", " ").title()


def mmss(t):
    return f"{int(t // 60)}:{int(t % 60):02d}"


chapters, prev, last = [("0:00", name(L[0]["section"]) if L and L[0]["start"] < 10 else "Intro")], L[0]["section"] if L and L[0]["start"] < 10 else None, 0.0
for l in L:
    if l["section"] != prev and l["start"] - last >= 10:  # YouTube wants chapters at least 10 s long
        chapters.append((mmss(l["start"]), name(l["section"])))
        last = l["start"]
    prev = l["section"]
if len(chapters) > 1 and chapters[1][0] == "0:00":
    chapters.pop(0)
open(os.path.join(d, "out/chapters.txt"), "w").write("\n".join(f"{a} {b}" for a, b in chapters) + "\n")


def ts(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


srt = [f"{i + 1}\n{ts(l['start'])} --> {ts(l['end'])}\n{l['text']}\n" for i, l in enumerate(L)]
open(os.path.join(d, f"out/{os.path.basename(os.path.normpath(d))}.srt"), "w").write("\n".join(srt))

parts = []
top = open(os.path.join(d, "youtube.txt")).read().strip() if os.path.exists(os.path.join(d, "youtube.txt")) else ""
credits = "\n".join(f"{k}: {v}" for k, v in (YT.get("credits") or {}).items())
if top or credits:
    first, _, rest = top.partition("\n\n")
    parts.append("\n\n".join(x for x in (first, credits, rest) if x))
parts.append("CHAPTERS\n" + "\n".join(f"{a} {b}" for a, b in chapters))
lyrics, prev = [], None
for l in L:
    if prev is not None and l["section"] != prev:
        lyrics.append("")
    lyrics.append(l["text"])
    prev = l["section"]
parts.append("LYRICS\n" + "\n".join(lyrics))
if YT.get("hashtags"):
    parts.append(" ".join("#" + h.lstrip("#") for h in YT["hashtags"]))
desc = "\n\n".join(parts) + "\n"
for bad in "<>":  # YouTube refuses a description with angle brackets
    desc = desc.replace(bad, "")
if len(desc) > 5000:
    sys.exit(f"the description is {len(desc)} characters; YouTube allows 5000: shorten youtube.txt")
open(os.path.join(d, "out/youtube-description.txt"), "w").write(desc)
print(open(os.path.join(d, "out/chapters.txt")).read())
