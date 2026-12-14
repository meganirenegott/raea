"""A teaser's sound: the song cut by data/teaser-<name>.json. Each shot plays the song from its `aud` (default `vis`)
second; neighbouring shots overlap by `xf` seconds with an equal-power crossfade (the same dissolve as the pictures),
with a fade in and out.

usage: python tools/teaser_audio.py <name>   (run in the video folder; writes out/teaser-<name>/sound.wav)
"""
import json, subprocess, sys
import numpy as np

name = sys.argv[1]
SR = 48000
cut = json.load(open(f"data/teaser-{name}.json"))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "media/song.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
song = np.frombuffer(raw, np.float32).reshape(-1, 2)

shots, xf, end = cut["shots"], cut["xf"], cut["end"]
h, k = xf / 2, int(round(xf * SR))
out = np.zeros((int(round(end * SR)), 2), np.float32)
ramp = np.sin(np.linspace(0, np.pi / 2, k))[:, None].astype(np.float32)
for i, s in enumerate(shots):
    a = s["at"] - h if i else 0.0
    b = shots[i + 1]["at"] + h if i < len(shots) - 1 else end
    src = s.get("aud", s["vis"]) + (a - s["at"])
    n0, n = int(round(a * SR)), int(round((b - a) * SR))
    seg = song[int(round(src * SR)): int(round(src * SR)) + n].copy()
    if i: seg[:k] *= ramp
    if i < len(shots) - 1: seg[-k:] *= ramp[::-1]
    out[n0: n0 + len(seg)] += seg[: len(out) - n0]
fi, fo = max(int(cut["fade_in"] * SR * .5), int(.01 * SR)), max(int(cut["fade_out"] * SR), int(.01 * SR))  # 10 ms at least: no click
out[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
out[-fo:] *= (np.cos(np.linspace(0, np.pi / 2, fo)) ** 2)[:, None].astype(np.float32)
dst = f"out/teaser-{name}/sound.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", dst], input=out.tobytes(), check=True)
print(f"{dst}: {len(out) / SR:.2f} s, peak {20 * np.log10(np.abs(out).max() + 1e-9):.1f} dBFS")
