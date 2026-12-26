#!/bin/bash
set -euo pipefail
export OPENBLAS_NUM_THREADS=1
mkdir -p work/v3
g++ -std=c++17 -O3 -ffast-math -march=native check-projection.cpp -o work/v3/project
work/v3/project >work/v3/reference.txt
python check-projection.py | tee work/v3/geometry.log
python kinetics.py "$@" | tee work/v3/kinetics.txt
python audit.py | tee work/v3/audit.log
python check-tracking.py | tee work/v3/track.log
