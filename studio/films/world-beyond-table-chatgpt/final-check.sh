#!/bin/bash
set -euo pipefail
export OPENBLAS_NUM_THREADS=1
mkdir -p work/v2
g++ -std=c++17 -O3 -ffast-math -march=native check-projection.cpp -o work/v2/project
work/v2/project >work/v2/reference.txt
python check-projection.py | tee work/v2/geometry.log
python kinetics.py "$@" | tee work/v2/kinetics.txt
python audit.py | tee work/v2/audit.log
python check-tracking.py | tee work/v2/track.log
