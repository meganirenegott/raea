# The World Beyond the Table · second cut in progress

25 December 2026 · keep private. Use only feature/ball-film-chatgpt under studio/films/world-beyond-table-chatgpt. Confirm the branch head before every write. Never inspect parallel work or publish. The first cut remains intact in commit 2c3482b23b7a5f9c0c589f7554040ca989a92211 and the existing private 01–03 folders.

Megan approved the style and camera direction and asked for much more speed with a crisp picture. Her reference for regular travel is the fast return on the old overhead rails. Use the uncut The Ball at Rest.m4a from [01 Source](https://drive.google.com/drive/folders/19T2eYfZm-e809yxuN0YA4FN_gmo1Xcs5). Verify SHA-256 d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1.

In V2 the first paw contact is f4, the last soft movement resolves at f3573. New desk bells, pastry ricochets, piano volleys, fast spiral, collapsing hairpins, linked loops, clock pinball and home race. Shorter panning blur, much less noise, native 2560 by 1440 at 24 fps. Same full 3581 frames and intended closing hold. The three revised runs through the kitchen, keys and clock replace the slowest sections.

Rendering in work/v2-native. The reference logs use the original 24 fps clock. Staging tests, full 3D path tests and contact tests have passed. Use the corrected build for block 15 and all later unfinished runs. The previous version of block 15 had a tiny jump on entry to the bridge. The earlier cut and working material are available via Git history and private archives. V2 files are in [04 V2](https://drive.google.com/drive/folders/1L99l0zUNatwa4pN6sxIkHIOlA0QHe9ff). The .json records contain the expected video hash for each finished chunk. A fresh checkout needs all 30 chunks. This checkpoint includes V2 release tools. The top-level manifest and quality report refer to V1 until final verification.
 
```bash
mkdir -p work out media
bash test.sh
bash make.sh
JOBS=7 python run.py native
```
