#!/bin/bash
set -eu
mkdir -p work
python analyse.py --check
python cue.py
for name in test test-cat test-contacts test-arcade
do
 g++ -std=c++17 -O2 "$name.cpp" -o "work/$name"
 stdbuf -oL "work/$name"
done
