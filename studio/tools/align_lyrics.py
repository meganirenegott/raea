"""Turn a lyric sheet + word timestamps into data/lyrics.json (what lib.tsx reads).

usage: python align_lyrics.py data/lyrics.txt work/words.json media/song.song.json data/lyrics.json [data/overrides.json]

lyrics.txt   one sung line per row, with [SECTION] headers: [V1], [PRE], [CH1], [BR], [SPOKEN] ...
words.json   [{"w": "word", "t": seconds}, ...] from asr_words.py (local) or el_align.py (ElevenLabs)
overrides    optional hand fixes for line starts, keyed "SECTION.index" (0-based within the section):
             {"CH1.0": 33.3, "V2.4": 57.8}. Listen, fix the few lines that are off, re-run.
             The whole line shifts when it still ends before the next line; otherwise, or when the
             first word sits more than 1.2 s ahead of the second (ASR stamped it at the start of its
             listening window), only the first word is pinned and the rest stay where the vocals put them.

Each line gets: section, text, start, end, sungEnd, words[{w,t}]. Line starts are matched by
fuzzy word alignment; unmatched words are interpolated; an overridden line keeps its word
spacing and is shifted to the new start.
"""
import difflib, json, os, re, sys

sheet, words_path, song_path, out_path = sys.argv[1:5]
over = json.load(open(sys.argv[5])) if len(sys.argv) > 5 else {}

lines, sec = [], None
for raw in open(sheet):
    raw = raw.strip()
    if not raw:
        continue
    if raw.startswith("["):
        sec = raw.strip("[]").strip()
        continue
    lines.append({"section": sec or "V1", "text": raw})

norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
lw = [(i, norm(w)) for i, l in enumerate(lines) for w in l["text"].split()]
rec = json.load(open(words_path))
rec = [r for r in rec if norm(r["w"])]
duration = json.load(open(song_path)).get("duration") or (rec[-1]["t"] + 3 if rec else 60)

sm = difflib.SequenceMatcher(None, [w for _, w in lw], [norm(r["w"]) for r in rec], autojunk=False)
t = [None] * len(lw)
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op == "equal" or (op == "replace" and a2 - a1 == b2 - b1):
        for k in range(a2 - a1):
            t[a1 + k] = rec[b1 + k]["t"]
    elif op == "replace":
        for k in range(a2 - a1):
            t[a1 + k] = rec[b1 + int(k * (b2 - b1) / (a2 - a1))]["t"]
known = [i for i, x in enumerate(t) if x is not None]
if not known:
    sys.exit("no words matched: check the lyric sheet and the word timestamps")
for i in range(len(t)):
    if t[i] is None:
        p = max([k for k in known if k < i], default=None)
        n = min([k for k in known if k > i], default=None)
        t[i] = t[n] - 0.3 * (n - i) if p is None else t[p] + 0.3 * (i - p) if n is None else t[p] + (t[n] - t[p]) * (i - p) / (n - p)
for i in range(1, len(t)):
    if t[i] < t[i - 1]:
        t[i] = t[i - 1] + 0.05
matched = sum(a2 - a1 for op, a1, a2, _, _ in sm.get_opcodes() if op == "equal")
print(f"matched {matched}/{len(lw)} words exactly", file=sys.stderr)

out, k, count = [], 0, {}
for i, l in enumerate(lines):
    n = len(l["text"].split())
    ws = [{"w": w, "t": round(max(0.0, t[k + j]), 2)} for j, w in enumerate(l["text"].split())]
    k += n
    idx = count.get(l["section"], 0)
    count[l["section"]] = idx + 1
    key = f'{l["section"]}.{idx}'
    if key in over:
        o = over[key]
        d = o - ws[0]["t"]
        nxt = t[k] if k < len(t) else duration  # where the next line's first word sits
        lone = len(ws) > 1 and ws[1]["t"] - ws[0]["t"] > 1.2  # a first word far ahead of the second: ASR stamped it at its window's start
        if not lone and (d <= 0 or ws[-1]["t"] + d < nxt):
            # the whole line was placed early (or late) and still fits: move it all
            ws = [{"w": w["w"], "t": round(w["t"] + d, 2)} for w in ws]
        else:
            # only the first word(s) landed early: pin the start, keep the rest where the vocals put them
            ws[0]["t"] = round(o, 2)
            for j in range(1, len(ws)):
                if ws[j]["t"] <= ws[j - 1]["t"]:
                    ws[j]["t"] = round(ws[j - 1]["t"] + 0.15, 2)
    out.append({**l, "start": ws[0]["t"], "words": ws})
for i in range(1, len(out)):
    if out[i - 1]["words"][-1]["t"] >= out[i]["start"]:
        print(f'warning: line {i - 1} "{out[i - 1]["text"]}" runs past the start of line {i}: check both', file=sys.stderr)
    if out[i]["start"] <= out[i - 1]["start"]:
        print(f'warning: line {i} "{out[i]["text"]}" starts before the line above it: add an override', file=sys.stderr)
# ASR can stamp a word that follows a pause at the start of its listening window or of the pause, a second or more off,
# and a hand override can be off too. With the separated vocals beside words.json, flag a line that starts where nobody
# speaks: no frame in the 0.7 s after its start where the voice band of the vocals stands above the music's.
voc, mix = (os.path.join(os.path.dirname(words_path), f) for f in ("vocals.wav", "song44.wav"))
if os.path.exists(voc) and os.path.exists(mix):
    import wave
    import numpy as np

    def mono(path):
        w = wave.open(path)
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768
        return x.astype(np.float32), w.getframerate()

    v, sr = mono(voc)
    m = mono(mix)[0][: len(v)]
    m = m - v[: len(m)]

    def band(x, t):  # speech-band energy (dB) of a 0.1 s frame
        f = x[max(0, int(t * sr)): int((t + 0.1) * sr)]
        if len(f) < 16:
            return -120.0
        spec = np.abs(np.fft.rfft(f * np.hanning(len(f)))) ** 2
        fr = np.fft.rfftfreq(len(f), 1 / sr)
        return 10 * np.log10(spec[(fr > 300) & (fr < 3400)].sum() + 1e-12)

    voiced = lambda t: band(v, t) > max(15.0, band(m, t) - 3)
    for i, l in enumerate(out):
        s0 = l["start"]
        if not any(voiced(s0 + d) for d in np.arange(0, 0.7, 0.1)):
            on = next((s0 + d for d in np.arange(0.7, 3.0, 0.1) if voiced(s0 + d)), None)
            before = next((s0 - d for d in np.arange(0.1, 2.5, 0.1) if voiced(s0 - d)), None)
            where = f"the voice comes in at {on:.2f}" if on is not None else "no voice for 3 s"
            if before is not None and (on is None or s0 - before < on - s0):
                where = f"the voice is already going at {before:.2f}"
            print(f'warning: line {i} "{l["text"]}" starts at {s0:.2f} where nobody speaks; {where}: check its override', file=sys.stderr)
for i, l in enumerate(out):
    nxt = out[i + 1]["start"] if i + 1 < len(out) else duration
    l["sungEnd"] = round(min(nxt, l["words"][-1]["t"] + 0.45), 2)
    l["end"] = round(min(nxt, l["words"][-1]["t"] + 1.6), 2)
json.dump(out, open(out_path, "w"), indent=1)
for i, l in enumerate(out):
    print(f'{i:3} {l["section"]:6} {l["start"]:7.2f}-{l["end"]:7.2f}  {l["text"]}')
