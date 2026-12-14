"""A teaser's sound: the song cut by data/<teaser>.json, with short equal-power crossfades at each cut and a fade out.

usage: python art/teaser_audio.py <teaser>   (run in the video folder; reads media/song.mp3 and data/<teaser>.json,
                                              writes media/<teaser>.mp3). A shot's sound starts at its `aud` song
                                              second, or at `vis` (the picture's) when it has none.
"""
import json, subprocess, sys
import numpy as np

SR, XF = 48000, 0.02   # crossfade seconds at each cut
name = sys.argv[1]
cut = json.load(open(f"data/{name}.json"))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "media/song.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
song = np.frombuffer(raw, np.float32).reshape(-1, 2)

out = np.zeros((int(round(cut["end"] * SR)), 2), np.float32)
shots = cut["shots"]
k = int(XF * SR)
ramp = np.sin(np.linspace(0, np.pi / 2, k))[:, None].astype(np.float32)
for i, s in enumerate(shots):
    a = s["at"]; b = shots[i + 1]["at"] if i + 1 < len(shots) else cut["end"]
    aud = s.get("aud", s["vis"])
    lead = XF if i > 0 else 0.0
    tail = XF if i + 1 < len(shots) else 0.0
    n0, n1 = int(round((a - lead) * SR)), int(round((b + tail) * SR))
    src = int(round((aud - lead) * SR))
    seg = song[src: src + (n1 - n0)].copy()
    if i > 0: seg[:k] *= ramp
    if i + 1 < len(shots): seg[-k:] *= ramp[::-1]
    if i == 0: seg[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR), dtype=np.float32)[:, None]  # no click at the start
    n1 = min(n0 + len(seg), len(out)); out[n0:n1] += seg[: n1 - n0]
f = int(cut["fade_out"] * SR)
out[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "320k", f"media/{name}.mp3"], input=out.tobytes(), check=True)
print(f"media/{name}.mp3: {len(out) / SR:.2f} s, peak {20 * np.log10(np.abs(out).max() + 1e-9):.1f} dBFS")
