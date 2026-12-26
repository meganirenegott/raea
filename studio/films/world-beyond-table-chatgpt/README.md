# The World Beyond the Table

The second cut of Megan’s independent 3D short. This directory is self-contained except for the private soundtrack. Keep all outputs here, on feature/ball-film-chatgpt. See HANDOFF.md for remote recovery and Publishing.md for credits.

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

Every picture is evaluated independently at 24 fps. The frame range is 0–3580, inclusive. The original recording and duration remain fixed. There are 74 shots and 52 editorial cues. Additional contacts, including the five isolated keyboard clicks, are keyed directly to the frame clock. The time of the last movement remains frame 3573. A historic constant named REST now marks the clock entrance. The ball is moving at that point.

- music.md and analysis.json describe the recording. cues.tsv is the editable cue list. cue.py builds work/cues.h and timing.csv. shots.csv records camera ranges.
- opening.h and cat.h handle the six strikes. flights.h specifies the kitchen and workshop jumps. keys.h, piano.h, arcade.h and toys.h coordinate the instrumental and mechanical rebounds. film.h connects these to the spiral, collapsing span and loops. home.h carries the ball down the coil and around the table. The stripe is integrated from travel with key orientation anchors.
- house.h, sets.h and machine.h build the rooms and props. camera.h and the sequence helpers specify the lenses. scene.h, render.h and main.cpp implement a CPU rasterizer with depth, shadows, glass, material shading and edge treatment. The short directional shutter excludes rubber.
- run.py sends one 2560 × 1440 render to each worker. Each segment has a video, a hash record, and a log of position, projection, ball pixel count and triangle count in work/v2-native. For an optional 240 × 135 pass use the animatic mode of both run.py and assemble.py. To inspect individual poses run the small test below.
- assemble.py checks all hashes and contiguous frame ranges. release.sh assembles the CRF 13 master, encodes its soundtrack once, then produces the 1440p upload and 1080p screening copy. verify.py checks the pictures and audio in all three exports. kinetics.py measures the 3D speed and projected motion separately. The optional --compare flag requires the first cut’s render logs in work/native and its shot list in work/v1.
- final-check.sh compares each native frame with the current 3D path and measures how closely the red silhouette in the upload follows the projection. audit.py verifies visibility, joins and decoded content. It records the release inventory in manifest.json. check_kit.py validates the stills, guide, thumbnail, music captions and identical audio across versions. playback.sh additionally uses ffplay with virtual display and audio devices.

```bash
W=640 COLS=2 bash samples.sh contacts 4 325 804 1477 2426 3573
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
python archive.py out/The-World-Beyond-the-Table-ChatGPT-V2.mp4 out/The-World-Beyond-the-Table-ChatGPT-V2-Master.mp4
```
