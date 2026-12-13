"""A teaser's sound: the song cut by data/<teaser>.json, with short equal-power crossfades at each cut and a fade out.

usage: python art/teaser_audio.py [teaser]   (run in the video folder; reads media/song.mp3, writes media/<teaser>.mp3;
                                              teaser defaults to "teaser")
"""
import json, subprocess, sys
import numpy as np

SR, XF = 48000, 0.03   # crossfade seconds at each cut
name = sys.argv[1] if len(sys.argv) > 1 else "teaser"
cut = json.load(open(f"data/{name}.json"))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "media/song.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
song = np.frombuffer(raw, np.float32).reshape(-1, 2)

out = np.zeros((int(cut["end"] * SR), 2), np.float32)
shots = cut["shots"]
for i, s in enumerate(shots):
    a = s["at"]
    if i > 0 and abs((s["aud"] - s["at"]) - (shots[i - 1]["aud"] - shots[i - 1]["at"])) < 1e-6:
        continue  # same sound as the shot before (a picture-only cut): already written
    j = i + 1  # extend through following picture-only cuts
    while j < len(shots) and abs((shots[j]["aud"] - shots[j]["at"]) - (s["aud"] - s["at"])) < 1e-6:
        j += 1
    b = shots[j]["at"] if j < len(shots) else cut["end"]
    lead = XF if i > 0 else 0.0
    n0, n1 = int((a - lead) * SR), int((b + XF) * SR) if j < len(shots) else int(b * SR)
    src = int((s["aud"] - lead) * SR)
    seg = song[src: src + (n1 - n0)].copy()
    k = int(XF * SR)
    ramp = np.sin(np.linspace(0, np.pi / 2, k))[:, None].astype(np.float32)
    if i > 0: seg[:k] *= ramp
    if j < len(shots): seg[-k:] *= ramp[::-1]
    if i == 0: seg[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR), dtype=np.float32)[:, None]  # no click at the start
    out[n0: n0 + len(seg)] += seg
f = int(cut["fade_out"] * SR)
out[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "320k", f"media/{name}.mp3"], input=out.tobytes(), check=True)
print(f"media/{name}.mp3: {len(out) / SR:.2f} s, peak {20 * np.log10(np.abs(out).max() + 1e-9):.1f} dBFS")
