#!/bin/bash
set -eo pipefail
export OMP_NUM_THREADS=${THREADS:-5}
w=${W:-480}; h=$((w*9/16)); name=$1; shift; cols=${COLS:-3}; rows=$((($#+cols-1)/cols))
work/film "$w" list "$@" 2>"work/$name.log" | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s "${w}x${h}" -i - -vf "tile=${cols}x${rows}" -frames:v 1 "work/$name.png"
