# The World Beyond the Table

The third cut of Megan’s independent 3D short. This directory is self-contained except for the private soundtrack. Keep all outputs here, on feature/ball-film-chatgpt. See HANDOFF.md for remote recovery and Publishing.md for credits.

## Rebuild the film

Use Linux with Bash, GNU C++17 and OpenMP, Python 3.12, FFmpeg and ffprobe with libx264 and native AAC. Tested with GCC 14.2, FFmpeg 7.1.6, Python 3.12.16, NumPy 2.3.5 and SciPy 1.17.0. The optional illustrated guide uses ReportLab 4.4.10. The kit tests also use PyMuPDF and Pillow. No GPU, remote rendering, scene downloads, browser or Python 3D engine is needed.

Create work, out and media here and restore the exact supplied recording to media/The Ball at Rest.m4a from the private archive. SHA-256 must be d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. All commands run from this directory.

```bash
mkdir -p work out media
sha256sum 'media/The Ball at Rest.m4a'
bash test.sh
bash make.sh
JOBS=7 python run.py native
bash release.sh
python kinetics.py
bash thumb.sh
python principles.py
python extras.py
python check_kit.py
bash playback.sh
bash final-check.sh
```

The optional guide reads the regular and bold static IBM Plex Sans and bold Playfair Display TTFs beneath FONT_ROOT, with paths listed in principles.py. The default is /usr/share/fonts/truetype/artifacts. To regenerate the music measurements, run python analyse.py --plot with Raea 0.1.17, its beat_this small0 model and matplotlib 3.10.8 installed. The film uses the committed editorial map. Its timings are not recomputed by the detector.

## How to read this edition

Every picture is evaluated independently at 24 fps. The frame range is 0–3580, inclusive. The original recording and duration remain fixed. The edit has 104 shots and 99 principal cues. The final rest begins at frame 3573. All source frames are zero-based.

- music.md and analysis.json describe the score. cues.tsv is the editorial cue list. cue.py builds work/cues.h and timing.csv. The numeric second column gives either an audible landmark or the chosen pose time. The confidence column distinguishes listening and analysis from editorial timing. Most individual contact poses are authored in the corresponding chapter header.
- shots.csv is the complete camera log. The six chapter extracts, in order, are opening.csv, garden.csv, keys.csv, atelier.csv, voyage.csv and arcade.csv. These describe intent. Camera paths are in the C++ scene code.
- film.h joins six stages in a common route coordinate. The ball is modeled at radius one. Each stage has its own origin. The final approach reverses the local axis so the ball reaches the same desk and the same cat. The unfolded route makes direction easy to audit but does not measure the size of the house.
- opening.h, entry.h, stair.h, cat.h, house.h and sets.h cover the study and shared props. garden.h builds the greenhouse. supper.h and banquet.h supply the kitchen and music room. atelier.h and voyage.h cover the workroom, theater, nursery and bath. ascent.h, attic.h and loft.h return to the study by way of the clock and rafters.
- camera.h selects each view. scene.h, render.h and main.cpp implement the CPU rasterizer, shadows, glass, materials and edge treatment. Rubber stays sharp in the short directional shutter. Legacy V2 headers flights, keys, piano, arcade, toys, home and machine, plus test-arcade.cpp and test-contacts.cpp, are outside the V3 build. Use the prior revision if working on the previous cut.
- run.py sends one 2560 × 1440 render to each worker. Each segment has a video, a hash record, and a log of position, projection, ball pixel count and triangle count in work/v3-native. For an optional 240 × 135 pass use the animatic mode of both run.py and assemble.py. To inspect individual poses run the small test below.
- assemble.py checks all hashes and contiguous frame ranges. release.sh assembles the CRF 13 master, encodes its soundtrack once, then produces the 1440p upload and 1080p screening copy. verify.py checks the pictures and audio in all three exports. kinetics.py measures the 3D speed and projected motion separately. The optional --compare flag requires the second cut’s render logs in work/v2-native and its shots.csv in work/v3/baseline.
- final-check.sh compares each native frame with the current 3D path and measures how closely the red silhouette in the upload follows the projection. audit.py verifies visibility, joins and decoded content. It records the release inventory in manifest.json. check_kit.py validates the stills, guide, thumbnail, music captions and identical audio across versions. playback.sh additionally uses ffplay with virtual display and audio devices.

```bash
W=640 COLS=2 bash samples.sh contacts 4 299 804 1453 1698 3573
```

## Recovery

A normal restart skips finished chunks with matching hashes. For a creative change, force every affected chunk to render again. Old chunks are never invalidated on file modification alone. The following example replaces frames 1800–1919, then reassembles. Regenerate derivatives and rerun all checks after any such replacement. Use new destinations for any subsequent edition. The archived outputs are the authoritative bitstreams. Rebuilds may vary with compiler, platform and codec.

```bash
bash test.sh
bash make.sh
REDO=1 JOBS=1 python run.py native 15
bash release.sh
```

For byte-exact recovery from the private Drive archive, place restore.py and the matching .parts.json and .mp4.partNN files together in a new directory. The script refuses to replace an existing film. Run it in that directory.

```bash
python3 restore.py
```

Create fresh transport parts from this production directory with the following command.

```bash
python archive.py out/The-World-Beyond-the-Table-ChatGPT-V3.mp4 out/The-World-Beyond-the-Table-ChatGPT-V3-Master.mp4
```
