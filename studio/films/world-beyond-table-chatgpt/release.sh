#!/bin/bash
# Assemble once, stream-copy score for derivatives, then check the actual exports.
set -euo pipefail
prefix=out/The-World-Beyond-the-Table-ChatGPT-V3
export OPENBLAS_NUM_THREADS=1
mkdir -p work/v3
python assemble.py native
echo "MASTER assembled"
common=(-v error -xerror -y -nostdin -threads 3 -filter_threads 1 -i "$prefix-Master.mp4" -map 0:v:0 -map 0:a:0 -map_metadata -1 -c:v libx264 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -g 48 -c:a copy -movflags +faststart)
bash drive.sh &
preview=$!
ffmpeg "${common[@]}" -crf 17 -maxrate 24700k -bufsize 32000k -preset veryfast -threads 6 "$prefix.mp4" &
primary=$!
python verify.py "$prefix-Master.mp4" >work/v3/test-master.txt &
mastertest=$!
wait "$preview"
python verify.py --preview "$prefix-Preview.mp4" >work/v3/test-preview.txt &
previewtest=$!
wait "$primary"
echo "UPLOAD encoded"
python verify.py "$prefix.mp4" >work/v3/test-upload.txt
wait "$previewtest"
wait "$mastertest"
cat work/v3/test-{master,preview,upload}.txt
