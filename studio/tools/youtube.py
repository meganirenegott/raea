"""YouTube helpers from a video folder: chapters for the description and an .srt of the lyrics.

usage: python youtube.py videos/<slug>   (writes out/chapters.txt and out/<slug>.srt)
"""
import json, os, sys

d = sys.argv[1]
L = json.load(open(os.path.join(d, "data/lyrics.json")))
os.makedirs(os.path.join(d, "out"), exist_ok=True)
NAMES = {"V": "Verse", "CH": "Chorus", "PRE": "Pre-chorus", "BR": "Bridge", "SPOKEN": "Outro", "INTRO": "Intro", "OUTRO": "Outro"}


def name(sec):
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
print(open(os.path.join(d, "out/chapters.txt")).read())
