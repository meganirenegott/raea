#!/bin/bash
set -eu
mkdir -p work out
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp "${1:-main.cpp}" -o "${2:-work/film}"
