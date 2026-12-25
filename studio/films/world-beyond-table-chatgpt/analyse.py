#!/usr/bin/env python3
"""Measure the supplied instrumental. No conversions are used by the film itself."""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import subprocess as sp

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent
WORK = ROOT / "work" / "raea"
SOURCE = ROOT / "media" / "The Ball at Rest.m4a"
EXPECTED = "d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1"
REPORT = ROOT / "analysis.json"
FPS = 24


def check(d):
    """Prevent a take change, grid jumps, frame rounding errors or a cropped tail."""
    assert d["source"]["sha256"] == EXPECTED
    assert d["source"]["sample_rate_hz"] == 48000
    assert d["source"]["channels"] == 2
    assert d["source"]["decoded_samples_per_channel"] == 7162248
    assert d["source"]["frames_24fps"] == 3581
    assert 148.7 < d["tail"]["below_minus60_s"] < 148.9
    assert d["tail"]["below_minus60_s"] <= d["tail"]["below_minus85_s"] < 149
    assert max(abs(x["frame"] / FPS - x["s"]) for x in d["selected_attacks"]) <= .5 / FPS + 1.e-10
    assert np.all(np.diff([x["s"] for x in d["selected_attacks"]]) > 0)
    assert all(.38 < b < .45 for b in np.diff(d["working_quarters_s"]))
    assert d["working_quarters_s"][::4] == d["working_bars_s"]
    assert all(140 < x["bpm"] < 150 for x in d["tempo_windows"])


def levels(stereo):
    def bins(samples):
        blocks = stereo[:len(stereo)//samples*samples].reshape(-1, samples, 2)
        return 10*np.log10(np.mean(blocks**2, axis=(1, 2)) + 1.e-12)
    rms = bins(480)
    tail = {}
    for threshold in (60, 85):
        tail[f"below_minus{threshold}_s"] = float((np.flatnonzero(rms > -threshold)[-1]+1)/100)
    log = sp.run(["ffmpeg", "-nostats", "-i", SOURCE, "-af", "ebur128=peak=true",
                  "-f", "null", "-"], capture_output=True, check=True, text=True).stderr
    summary = log.rsplit("Summary:", 1)[1]
    def value(field):
        return float(re.search(field+r":\s+([-\d.]+)", summary)[1])
    return tail, {"integrated_LUFS": value("I"), "true_peak_dBTP": value("Peak"),
                  "LRA_LU": value("LRA"), "LRA_low_LUFS": value("LRA low"),
                  "LRA_high_LUFS": value("LRA high")}, bins(4800)


def accents(stereo):
    # A local positive change in log-magnitude is generally earlier than bass peak.
    mono = signal.resample_poly(stereo.mean(axis=1), 1, 4)
    windows = np.lib.stride_tricks.sliding_window_view(mono, 480)[::60]
    mag = np.abs(np.fft.rfft(windows * np.hanning(480), axis=1))
    def flux(band):
        log = np.log1p(2 * band)
        return np.maximum(0, log[3:] - log[:-3]).sum(axis=1)
    traces = [flux(mag), flux(mag[:, :6]), flux(mag[:, 80:])]
    # Centre of a 40 ms window minus half the 15 ms difference, on the later frame.
    ts = .0275 + .005*np.arange(len(traces[0]))
    candidates = []
    for curve in traces:
        peaks = signal.find_peaks(curve, height=np.percentile(curve, 90), distance=27)[0]
        candidates.append(ts[peaks].round(4).tolist())
    # Selected on listening. Tight feature search, never tempo-quantise a transient.
    landmarks = {
        "full": [.14, .36, .57, .79, 1.42, 1.82, 2.24, 2.66, 3.50, 6.84, 8.52, 9.36,
                 10.18, 11.84, 12.67, 13.30, 13.51, 13.93, 15.59, 16.83, 20.15, 21.82,
                 23.48, 25.15, 26.82, 30.16, 33.49, 36.82, 38.49, 40.15, 42.63, 43.47,
                 46.76, 50.06, 53.36, 53.98, 54.60, 55.01, 55.62, 56.65, 57.06, 57.47,
                 57.88, 58.28, 58.69, 59.10, 59.51, 59.92, 60.33, 60.53, 60.72, 60.93,
                 61.12, 61.53, 67.71, 67.91, 68.12, 74.72, 78.02, 81.31, 82.96, 84.61,
                 86.26, 87.91, 88.53, 89.16, 89.77, 90.39, 91.21, 92.45, 94.51,
                 97.80, 101.09, 105.62, 107.67, 110.96, 114.25, 117.50, 117.91, 118.12,
                 118.31, 118.72, 119.15, 119.57, 120, 120.42, 120.83, 121.25, 122.08,
                 123.74, 124.57, 125.81, 127.06, 127.47, 129.12, 130.78, 132.44, 134.10,
                 135.76, 137.42, 139.08, 140.75, 142.01, 142.42, 142.85, 143.28, 143.69],
        "low": [4.14, 7.50, 144.07, 146.84, 147.26]
    }
    attacks = []
    for i, (band, anchors) in enumerate(landmarks.items()):
        for a in anchors:
            t = min(candidates[i], key=lambda t: abs(t-a))
            assert abs(t-a) < .035, (a, t)
            attacks.append(dict(s=t, frame=round(t * FPS), band=band))
    return sorted(attacks, key=lambda e: e["s"]), candidates[2]


def regularize(raea):
    # The first apparent 0.999 downbeat is only two pulses from 0.167.
    # The detector also follows half-time between 88 and 117.5 s.
    down = [raea["beats"][0]] + [t for t in raea["downbeats"] if 1.6 < t < 145]
    bars = [down[0]]
    for t in down[1:]:
        if t - bars[-1] > 3:
            bars.append(round((bars[-1] + t)/2, 4))
        bars.append(t)
    quarters = [round(a + (b-a)*q/4, 4) for a, b in zip(bars, bars[1:]) for q in range(4)]
    indices = [min(range(len(bars)), key=lambda i: abs(bars[i]-t))
               for t in [0, 13.5, 40.2, 56.7, 61.56, 87.94, 101.1, 117.5, 140.76, 144.1]]
    windows = [dict(start_s=bars[a], end_s=bars[b], bars=b-a,
                    bpm=round(240*(b-a)/(bars[b]-bars[a]), 2)) for a,b in zip(indices,indices[1:])]
    return {"working_bars_s": bars, "working_quarters_s": quarters + [bars[-1]],
            "tempo_windows": windows}


def plot(d, rms):
    # Optional CPU plot for internal review. No dependency on display or GPU.
    os.environ["MPLCONFIGDIR"] = str(WORK / "mpl")
    import matplotlib as mpl
    mpl.use("Agg")
    import matplotlib.pyplot as plt
    fig, axes = plt.subplots(3, figsize=(15, 7), layout="constrained")
    ts = np.arange(len(rms)) / 10
    for ax, lo, hi in zip(axes, (0, 50, 100), (50, 100, 150)):
        ax.fill_between(ts, -65, rms, color="#39747b")
        for t in d["working_bars_s"]:
            if lo < t < hi:
                ax.axvline(t, color="#0a3b4b", alpha=.2)
        for e in d["selected_attacks"]:
            if lo < e["s"] < hi:
                ax.axvline(e["s"], color="#d0752d", ymax=.2, lw=1.3)
        ax.set(xlim=(lo,hi), ylim=(-65,-5), xticks=np.arange(lo,hi+1,2), ylabel="dBFS")
    axes[0].set_title("The Ball at Rest    /    stereo RMS • 100 ms      |      grey bar lines      |      amber attacks", loc="left")
    axes[-1].set_xlabel("Seconds from the start of the recording")
    fig.savefig(WORK / "song-map.png", dpi=125)
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plot", action="store_true")
    parser.add_argument("--check", action="store_true", help="Only validate the committed measurements")
    args = parser.parse_args()
    if args.check:
        check(json.loads(REPORT.read_text()))
        print("Checked analysis.json")
        return
    WORK.mkdir(parents=True, exist_ok=True)
    sha = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    assert sha == EXPECTED, "Wrong soundtrack"
    stream = json.loads(sp.check_output(["ffprobe", "-v", "error", "-select_streams", "a:0",
                                    "-show_streams", "-of", "json", SOURCE]))["streams"][0]
    pcm = sp.check_output(["ffmpeg", "-v", "error", "-i", SOURCE, "-map", "0:a:0", "-f", "f32le", "-"])
    stereo = np.frombuffer(pcm, "<f").reshape(-1, 2)
    duration = len(stereo)/48000
    version = sp.check_output(["raea", "--version"], text=True).strip()
    sp.run(["raea", "song", SOURCE, "-o", "music.song.json", "--srt", "none"],
           cwd=WORK, check=True)
    song = json.loads((WORK / "music.song.json").read_text())
    assert abs(duration-song["duration"]) < .001
    tail, loudness, rms = levels(stereo)
    attacks, high = accents(stereo)
    d = {
        "source": dict(filename=SOURCE.name, sha256=sha, codec=stream["codec_name"],
                       sample_rate_hz=int(stream["sample_rate"]), channels=stream["channels"],
                       stream_s=float(stream["duration"]), decoded_samples_per_channel=len(stereo),
                       decoded_s=duration, frames_24fps=round(FPS*duration)),
        "tail": tail, "loudness": loudness,
        "raea": {"version": version, **{k:song[k] for k in ("model","tempo","beatsPerBar","beats","downbeats")}},
        **regularize(song), "selected_attacks": attacks, "high_frequency_peaks_s": high,
        "rms_dbfs_100ms_complete_bins": rms.round(1).astype(float).round(1).tolist()
    }
    check(d)
    REPORT.write_text(json.dumps(d, indent=2)+"\n")
    assert json.loads(REPORT.read_text()) == d
    if args.plot:
        plot(d, rms)
    print(d["tail"], d["loudness"], d["tempo_windows"])


if __name__ == "__main__":
    main()
