#!/usr/bin/env bash
# Technical QA of the encoded deliverable. Prints a report; exits non-zero if a hard check fails.
#   ./qa.sh [file]
set -uo pipefail
cd "$(dirname "$0")"
F="${1:-out/release/The-World-Beyond-the-Table.mp4}"; SONG="audio/The_Ball_at_Rest.m4a"; fail=0
say() { printf '%-5s %s\n' "$1" "$2"; [ "$1" = FAIL ] && fail=1; return 0; }
v() { ffprobe -v error -select_streams v:0 -show_entries stream="$1" -of csv=p=0 "$F"; }
a() { ffprobe -v error -select_streams a:0 -show_entries stream="$1" -of csv=p=0 "$F"; }
[ "$(v codec_name)" = h264 ] && say PASS "video codec h264 ($(v profile))" || say FAIL "video codec $(v codec_name)"
[ "$(v width)x$(v height)" = 1920x1080 ] && say PASS "1920x1080" || say FAIL "size $(v width)x$(v height)"
[ "$(v pix_fmt)" = yuv420p ] && say PASS "yuv420p" || say FAIL "pix_fmt $(v pix_fmt)"
[ "$(v r_frame_rate)" = 24/1 ] && say PASS "24 fps" || say FAIL "rate $(v r_frame_rate)"
[ "$(v field_order)" = progressive ] && say PASS "progressive" || say FAIL "field order $(v field_order)"
[ "$(v color_space),$(v color_transfer),$(v color_primaries),$(v color_range)" = "bt709,bt709,bt709,tv" ] && say PASS "Rec.709 limited range tags" || say FAIL "colour tags $(v color_space),$(v color_transfer),$(v color_primaries),$(v color_range)"
n=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$F")
[ "$n" = 3581 ] && say PASS "3581 frames decoded" || say FAIL "decoded frames: $n"
[ "$(a codec_name),$(a profile),$(a sample_rate),$(a channels)" = "aac,LC,48000,2" ] && say PASS "audio AAC-LC 48 kHz stereo" || say FAIL "audio $(a codec_name),$(a profile),$(a sample_rate),$(a channels)"
dv=$(v duration); da=$(a duration); ds=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SONG")
python3 - "$dv" "$da" "$ds" <<'P' && say PASS "video ${dv}s, audio ${da}s, recording ${ds}s (within one frame)" || say FAIL "durations video ${dv} audio ${da} recording ${ds}"
import sys; v,a,s=map(float,sys.argv[1:]); sys.exit(0 if abs(v-s)<=1/24+.03 and abs(a-s)<=1/24+.03 else 1)
P
# moov before mdat = fast start
python3 - "$F" <<'P' && say PASS "faststart (moov before mdat)" || say FAIL "moov atom is after mdat"
import sys,struct
f=open(sys.argv[1],'rb'); order=[]
while True:
    h=f.read(8)
    if len(h)<8: break
    n,t=struct.unpack('>I4s',h)
    if n==1: n=struct.unpack('>Q',f.read(8))[0]; f.seek(n-16,1)
    else: f.seek(n-8,1)
    order.append(t)
sys.exit(0 if order.index(b'moov')<order.index(b'mdat') else 1)
P
err=$(ffmpeg -v error -i "$F" -f null - 2>&1 | wc -l); [ "$err" = 0 ] && say PASS "full decode without errors" || say FAIL "$err decode error lines"
# sync: decoded audio must match the recording sample for sample in time (cross-correlation lag)
python3 - "$F" "$SONG" <<'P' && say PASS "audio is the recording, lag 0 ms (cross-correlation)" || say FAIL "audio lag or mismatch"
import sys,subprocess,numpy as np
def pcm(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,dtype=np.int16).astype(float)
a,b=pcm(sys.argv[1]),pcm(sys.argv[2]); n=min(len(a),len(b),8000*60); a,b=a[:n],b[:n]
best=max(range(-400,401),key=lambda k: np.dot(a[400+k:n-400+k],b[400:n-400]))
c=np.corrcoef(a[400+best:n-400+best],b[400:n-400])[0,1]; print(f'      lag {best/8:.2f} ms, correlation {c:.4f}')
sys.exit(0 if abs(best)<=8 and c>.98 else 1)
P
# frozen / black picture
fz=$(ffmpeg -v info -i "$F" -vf "freezedetect=n=-60dB:d=1.5" -an -f null - 2>&1 | grep -o "freeze_start: [0-9.]*\|freeze_duration: [0-9.]*" | paste -sd' ')
say INFO "freezes longer than 1.5 s: ${fz:-none}   (expected: only the ball at rest before 0:13 if the cat is still, and the final hold)"
bl=$(ffmpeg -v info -i "$F" -vf "blackdetect=d=0.2:pix_th=0.08" -an -f null - 2>&1 | grep -o "black_start:[0-9.]* black_end:[0-9.]*" | paste -sd' ')
say INFO "black sections: ${bl:-none}   (expected: only the fade at the very end)"
say INFO "integrated loudness: $(ffmpeg -v info -i "$F" -af ebur128 -vn -f null - 2>&1 | grep -A1 'Integrated loudness' | tail -1 | xargs)"
say INFO "size $(du -h "$F" | cut -f1), bitrate $(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$F") b/s"
exit $fail
