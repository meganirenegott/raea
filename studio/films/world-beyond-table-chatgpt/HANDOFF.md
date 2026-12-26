# The World Beyond the Table · third cut in progress

25 December 2026. Keep the film private. Only use feature/ball-film-chatgpt in studio/films/world-beyond-table-chatgpt. Never inspect other production work or publish or merge. The second cut remains available at [e7eb85c](https://github.com/meganirenegott/raea/commit/e7eb85cb50e1ea6ba00126fc3f77aa6231cced91) and in the 04 V2 folder. Older documentation and manifests are for V2 until replaced at final verification.

Megan approved the pace but asked for progress through more locations, richer cartoon reactions and the original table at the end. The 3D route now traverses the study, stairs, conservatory, kitchen, music room, sewing loft, laundry, theater, nursery and bath in frames 0–2519. An overhead route back to the original wooden table is in development. Preserve the opening layout exactly. The revised pass has two paw strikes and only one short reversal on the table.

Use [V3](https://drive.google.com/drive/folders/1IXMTxDbWPlVaLXLvSS8C0qBcySHA4t6Y) and the recording in [01 Source](https://drive.google.com/drive/folders/19T2eYfZm-e809yxuN0YA4FN_gmo1Xcs5). Verify The Ball at Rest.m4a against d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. The current motion code still includes the original work/cues.h from cue.py pending replacement of the editorial data. Native chunks are generated in work/v3-native and remain restartable by number. Run the commands below only for this checkpoint. Blocks 21–29 and release QA are outstanding. Keep all changes inside the dedicated branch and directory.

```bash
mkdir -p work media out
python cue.py
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -DGARDEN -DKITCH -DATELIER -DVOYAGE main.cpp -o work/film
JOBS=7 python run.py native {0..20}
```
