#!/usr/bin/env python3
"""Verify encoded film copies. Technical failures exit 1. Visual heuristics flag review only."""
import argparse
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import struct
import tempfile
import subprocess as sp

import numpy as np
from scipy import ndimage, signal

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "media" / "The Ball at Rest.m4a"
REF_SHA = "d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1"
FPS, RATE, W, H = 24, 48000, 240, 135
FF = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-err_detect", "explode",
      "-threads", "3", "-filter_threads", "1", "-i"]


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def output(cmd):
    result = sp.run(cmd, capture_output=True)
    if result.returncode or result.stderr:
        raise RuntimeError(f"{cmd[0]} returned {result.returncode}  " +
                           result.stderr.decode(errors="replace")[-1200:])
    return result.stdout


def top_boxes(path):
    """Walk MP4 box headers. Searching the media bytes for 'moov' gives false hits."""
    result = []
    size = path.stat().st_size
    with path.open("rb") as f:
        while f.tell() < size:
            pos = f.tell()
            n, kind = struct.unpack(">I4s", f.read(8))
            if n == 1:
                n, = struct.unpack(">Q", f.read(8))
            elif n == 0:
                n = size-pos
            if pos+n < f.tell() or pos+n > size:
                raise ValueError(f"Invalid MP4 box length at {pos}")
            result.append(kind.decode("ascii", errors="replace"))
            f.seek(pos+n)
    return result


def decode_audio(path):
    raw = output([*FF, path, "-map", "0:a:0", "-ac", "2", "-ar", str(RATE),
                  "-f", "f32le", "pipe:1"])
    return np.frombuffer(raw, "<f4").reshape((-1, 2))


def sync_windows(source, copy):
    """Positive lag means the encoded sound is late relative to the supplied track."""
    results = []
    for t in (0, 12, 31, 57, 79, 96, 115, 127, 143):
        a, b = t*RATE, (t+6)*RATE
        if min(len(source), len(copy)) < b:
            break
        for ch, label in enumerate(("L", "R")):
            x, y = source[a:b, ch].astype(float), copy[a:b, ch].astype(float)
            x -= x.mean()
            y -= y.mean()
            c = signal.correlate(y, x, method="fft")
            zero, limit = len(x)-1, RATE//4
            lag = int(c[zero-limit:zero+limit+1].argmax())-limit
            # Normalise on the actual overlap, excluding the two unmatched edges.
            x, y = x[max(-lag, 0):len(x)-max(lag, 0)], y[max(lag, 0):len(y)-max(-lag, 0)]
            xx, yy = np.sum(x*x), np.sum(y*y)
            coeff = float(c[zero+lag]/max(1.e-20, np.sqrt(xx*yy)))
            gain = float(10*np.log10((yy+1.e-20)/(xx+1.e-20)))
            results.append(dict(start_s=t, channel=label, lag_samples=lag,
                                lag_ms=round(1000*lag/RATE, 4), correlation=round(coeff, 6),
                                gain_dB=round(gain, 3)))
    return results


def ranges(indices, minimum=1, previous=0):
    """Collapse sorted indices to inclusive ranges. Motion deltas span two pictures."""
    out = []
    for f in indices:
        if not out or f > out[-1][1]+1:
            out.append([f-previous, f])
        else:
            out[-1][1] = f
    return [[i,j] for i,j in out if j-i+1 >= minimum]


def inspect_frame(buf, prev):
    rgb = np.frombuffer(buf, "u1").reshape(H,W,3).astype(np.int16)
    r,g,b = rgb.transpose(2,0,1)
    # Match saturated vermilion in light or partial shadow. This is a proxy, not a tracker.
    mask = (r > 75) & (10*r > 19*g+90) & (10*r > 17*b+100)
    labels,n = ndimage.label(mask, structure=np.ones((3,3), dtype=bool))
    area, cx, cy = 0, None, None
    if n:
        counts = np.bincount(labels[mask])
        k = counts.argmax()
        area = int(counts[k])
        ys,xs = np.nonzero(labels == k)
        cx,cy = round(float(xs.mean()),1),round(float(ys.mean()),1)
    luma = ((27*r+92*g+9*b+64) >> 7)
    mean, sigma = float(luma.mean()), float(luma.std())
    # Different colours can have nearly identical luma. Test colour spread as well.
    blank = mean < 3 or mean > 252 or (sigma < 1.25 and max(r.std(),g.std(),b.std()) < 1.25)
    exact, still, delta = False, False, None
    if prev is not None:
        diff = np.abs(rgb-prev)
        delta = float(diff.mean())
        exact = not diff.any()
        still = delta < .08 and np.count_nonzero(diff > 4) < .002 * diff.size
    return rgb, [round(mean,2), round(sigma,2), None if delta is None else round(delta,4),
                 int(mask.sum()), area, cx, cy], (blank, exact, still, area < 6)


def picture_pass(path):
    cmd = [*FF, path, "-map", "0:v:0", "-vf", f"scale={W}:{H}:flags=area,format=rgb24",
           "-fps_mode", "passthrough", "-f", "rawvideo", "pipe:1"]
    prev, rows = None, []
    positions = sorted((ROOT/'work'/'v3-native').glob('[0-9]*.log'))
    coords = np.vstack([np.loadtxt(t) for t in positions]) if positions else None
    local=[]
    blank, exact, still, red = flags = [[], [], [], []]
    with tempfile.TemporaryFile(dir=ROOT/"work") as errors, sp.Popen(cmd, stdout=sp.PIPE, stderr=errors) as p:
        try:
            while True:
                buf = p.stdout.read(W*H*3)
                if not buf:
                    break
                if len(buf) != W*H*3:
                    raise RuntimeError("Incomplete decoded RGB picture")
                prev, metrics, marks = inspect_frame(buf, prev)
                if coords is not None:
                    cx,cy,rad=coords[len(rows),4:7]*W/2560
                    x0,x1=max(0,int(cx-rad-1)),min(W,int(cx+rad+2))
                    y0,y1=max(0,int(cy-rad-1)),min(H,int(cy+rad+2))
                    rc,gc,bc=prev[y0:y1,x0:x1].transpose(2,0,1)
                    yy,xx=np.ogrid[y0:y1,x0:x1]
                    field=((xx+.5-cx)**2+(yy+.5-cy)**2)<=rad**2
                    colored=field&(rc>75)&(10*rc>19*gc+90)&(10*rc>17*bc+100)
                    ii,jj=np.nonzero(colored)
                    offset=np.hypot(jj.mean()+x0+.5-cx,ii.mean()+y0+.5-cy)/rad if len(ii) else 9
                    local.append([round(len(ii)/max(1,int(field.sum())),5),round(float(offset),5)])
                for group, mark in zip(flags, marks):
                    if mark:
                        group.append(len(rows))
                rows.append(metrics)
        finally:
            p.stdout.close()
            p.wait()
        errors.seek(0)
        stderr = errors.read().decode(errors="replace")
        if p.returncode or stderr:
            raise RuntimeError(f"Video decode returned {p.returncode}  "+stderr[-1200:])
    issues = {
        "blank_or_near_uniform": ranges(blank),
        "identical_at_review_size_4plus": ranges(exact, minimum=4, previous=1),
        "low_motion_12plus": ranges(still, minimum=12, previous=1),
        "vermilion_component_under_6px": ranges(red),
    }
    return dict(decoded_frames=len(rows), projected_region=local, review_size=[W,H], identical_pairs=len(exact),
                min_vermilion_component_px=min((r[4] for r in rows), default=0),
                review_ranges=issues,
                largest_changes=sorted(range(1,len(rows)), key=lambda i: -rows[i][2])[:24],
                columns=["mean_Y", "sd_Y", "mean_abs_RGB_change", "red_px", "largest_red_px",
                         "largest_red_center_x", "largest_red_center_y"],
                frames=rows)


def verify(path, source, preview):
    checks, warnings = {}, []
    report = dict(file=path.name, scope="preview" if preview else "delivery",
                  checks=checks, warnings=warnings, reference_sha256=REF_SHA)
    duration = len(source)/RATE
    frames = round(duration*FPS)
    try:
        report["sha256"] = sha(path)
        meta = json.loads(output(["ffprobe", "-v", "error", "-show_streams",
                                  "-show_format", "-of", "json", path]))
        fmt, streams = meta["format"], meta["streams"]
        report["bytes"] = int(fmt["size"])
        report["duration_s"] = float(fmt["duration"])
        report["source_s"] = duration
        boxes = report["mp4_boxes"] = top_boxes(path)
        checks["mp4"] = ("mp4" in fmt["format_name"].split(",") and "ftyp" in boxes
                         and fmt.get("tags",{}).get("major_brand","").strip() != "qt")
        checks["faststart"] = "moov" in boxes and "mdat" in boxes and boxes.index("moov") < boxes.index("mdat")
        checks["duration"] = abs(report["duration_s"]-duration) <= 1/FPS
        checks["one_picture_one_sound"] = sorted(s.get("codec_type","") for s in streams) == ["audio","video"]
        v = next((s for s in streams if s["codec_type"] == "video"), {})
        a = next((s for s in streams if s["codec_type"] == "audio"), {})
        keys = ("codec_name profile width height sample_aspect_ratio display_aspect_ratio pix_fmt "
                "field_order r_frame_rate avg_frame_rate time_base color_space color_transfer "
                "color_primaries color_range channels channel_layout sample_rate start_time duration "
                "nb_frames bit_rate").split()
        report["streams"] = [{k:s[k] for k in keys if k in s} for s in (v,a)]
        checks["stream_durations"] = all(abs(float(s.get("duration",-1))-duration) <= 1/FPS for s in (v,a))
        checks["starts_at_zero"] = all(abs(float(s.get("start_time",-1))) < .001 for s in (v,a))
        w,h = v.get("width",0),v.get("height",0)
        checks["landscape_16_9"] = (w > 0 and 9*w == 16*h and v.get("sample_aspect_ratio","1:1") == "1:1"
                                    and all(d.get("rotation",0) == 0 for d in v.get("side_data_list",[])))
        if not preview:
            checks["minimum_1080p"] = w >= 1920 and h >= 1080
        checks["h264_420"] = v.get("codec_name") == "h264" and v.get("pix_fmt") == "yuv420p"
        checks["progressive"] = v.get("field_order") == "progressive"
        checks["rec709"] = all(v.get(k) == "bt709" for k in ("color_primaries","color_space","color_transfer"))
        checks["24fps"] = all(v.get(k) == "24/1" for k in ("r_frame_rate","avg_frame_rate"))
        checks["ffprobe_frame_count"] = int(v.get("nb_frames",0)) == frames
        checks["48k_stereo_aac_lc"] = (a.get("codec_name") == "aac" and a.get("profile") == "LC"
                                      and a.get("sample_rate") == str(RATE) and a.get("channels") == 2
                                      and a.get("channel_layout") == "stereo")
        if v:
            pts = json.loads(output(["ffprobe","-v","error","-select_streams","v:0","-show_entries",
                                     "packet=pts","-of","json",path]))["packets"]
            # Packets with B pictures are in decode order. Sort by presentation time.
            stamps = sorted(int(x["pts"]) for x in pts)
            tb = Fraction(v["time_base"])
            checks["all_presentation_times"] = (len(stamps) == frames and
                all(stamp*tb == Fraction(i,FPS) for i,stamp in enumerate(stamps)))
            pic = report["picture"] = picture_pass(path)
            checks["full_video_decode"] = pic["decoded_frames"] == frames
            for key, spans in pic["review_ranges"].items():
                if spans:
                    warnings.append(f"{key} at {len(spans)} interval(s), first {spans[:4]}")
        if a:
            samples = decode_audio(path)
            report["decoded_audio_s"] = len(samples)/RATE
            checks["full_audio_decode"] = abs(len(samples)-len(source)) <= RATE/FPS
            sync = report["audio_windows"] = sync_windows(source,samples)
            checks["all_audio_windows"] = len(sync) == 18
            if checks["all_audio_windows"]:
                peak = report["max_abs_lag_ms"] = max(abs(s["lag_ms"]) for s in sync)
                corr = report["min_correlation"] = min(s["correlation"] for s in sync)
                gain = report["max_abs_gain_dB"] = max(abs(s["gain_dB"]) for s in sync)
                checks["sync_half_frame"] = peak <= 500/FPS
                checks["score_similarity"] = corr >= .95 and gain < .5
                if peak > 2 or corr < .98 or gain > .2:
                    warnings.append("Inspect channel offsets, correlation and gain in audio_windows")
    except (OSError, RuntimeError, ValueError, KeyError, struct.error) as e:
        report["error"] = str(e)
        checks["complete_analysis"] = False
    report["technical_pass"] = bool(checks) and all(checks.values())
    return report


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("files", nargs="+", type=Path)
    p.add_argument("--preview", action="store_true", help="Permit an explicitly designated sub-1080p preview")
    p.add_argument("--report-dir", type=Path, default=ROOT/"work")
    args = p.parse_args()
    (ROOT / "work").mkdir(exist_ok=True)
    args.report_dir.mkdir(parents=True,exist_ok=True)
    if sha(SOURCE) != REF_SHA:
        p.error("Wrong source audio")
    source = decode_audio(SOURCE)
    if len(source) != 7162248:
        p.error(f"Unexpected reference decode of {len(source)} samples per channel")
    success = True
    for path in args.files:
        report = verify(path,source,args.preview)
        destination = args.report_dir / f"{path.stem}-qa.json"
        destination.write_text(json.dumps(report,allow_nan=False,separators=(",",":"))+"\n")
        passed = report["technical_pass"]
        print(("PASS" if passed else "FAIL"), path.name, "→", destination, flush=True)
        print("Frames", report.get("picture",{}).get("decoded_frames"),
              "max lag (ms)", report.get("max_abs_lag_ms"),
              "minimum channel correlation", report.get("min_correlation"))
        for failure, verdict in report["checks"].items():
            if not verdict:
                print("  FAILED",failure)
        if "error" in report:
            print("  ERROR",report["error"])
        for warning in report["warnings"]:
            print("  REVIEW",warning)
        success &= passed
    return 0 if success else 1


if __name__ == "__main__":
    raise SystemExit(main())
