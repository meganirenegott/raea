# The World Beyond the Table

An independent, score-led 3D short. This directory is self-contained except for the private soundtrack. Keep all outputs here, on feature/ball-film-chatgpt. See HANDOFF.md for remote recovery and Publishing.md for credits.

## Rebuild the film

Use Linux with Bash, GNU C++17 and OpenMP, Python 3.12, FFmpeg and ffprobe with libx264 and native AAC. Tested with GCC 14.2, FFmpeg 7.1.6, Python 3.12.16, NumPy 2.3.5 and SciPy 1.17.0. The optional illustrated guide uses ReportLab 4.4.10. No GPU, remote rendering, scene downloads, browser or Python 3D engine is needed.

Create work, out and media here and restore the exact supplied recording to media/The Ball at Rest.m4a from the private archive. SHA-256 must be d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. All commands run from this directory.

```bash
mkdir -p work out media
sha256sum 'media/The Ball at Rest.m4a'
python analyse.py --check
python cue.py
for t in test test-cat test-contacts
do
  g++ -std=c++17 -O2 "$t.cpp" -o "work/$t" && "work/$t" || exit 1
done
bash make.sh
JOBS=7 python run.py native
bash release.sh
bash thumb.sh
python principles.py
python audit.py
python extras.py
```

The optional guide reads the regular and bold static IBM Plex Sans and bold Playfair Display TTFs beneath FONT_ROOT, with paths listed in principles.py. The default is /usr/share/fonts/truetype/artifacts. To regenerate the music measurements, run python analyse.py --plot with Raea 0.1.17, its beat_this small0 model and matplotlib 3.10.8 installed. The film uses the committed editorial map. Its timings are not recomputed by the detector.

## How the parts fit

- music.md and analysis.json document the supplied take. cues.tsv and timing.csv cover the 44 score events. shots.csv lists every inclusive camera range. Each timestamp is relative to the first audible sample. Frame numbering starts at zero.
- cue.py compiles the event times to work/cues.h. film.h supplies the dynamics, poses, inertial rotation and unit-volume deformation. cat.h builds the articulated cat. house.h, sets.h and machine.h build the room shell, props and moving assemblies. camera.h defines the shot changes.
- scene.h and render.h implement the software 3D renderer. main.cpp evaluates each frame on an absolute clock, rasterizes the mesh, writes RGB24 and logs position, projected radius, visible ball pixels and triangle count. Rebuilding a late chunk does not require rendering the beginning first.
- run.py dispatches chunks with one rendering thread per worker. Each native frame is rendered at 1920 by 1080. An optional 320 by 180 motion check is available with python run.py animatic and python assemble.py animatic. To inspect selected frames use W=640 COLS=2 bash samples.sh contacts 324 325 804 807.
- assemble.py checks hashes and contiguous ranges. release.sh joins the verified images, encodes the complete supplied score once and reuses the AAC packets across the other two encodes. verify.py fully decodes the copies and tests timestamps, picture, technical parameters and synchronization. audit.py writes the compact manifest and checks camera visibility. extras.py packages the release materials.
- The caption track is optional. Leave it separate for viewers who prefer an unobstructed screen.

## Restart safely

Rerun the native command after interruption. Completed chunks are reused by media checksum. A source change does not invalidate them automatically. Force affected chunks with REDO=1 JOBS=4 python run.py native 6 7 or set REDO=1 for the full film. Invalidate all later sections after any angular history or timing change. The original 30 chunks are indexed 0 through 29. Each contains 120 frames except the last 101. Allow at least 3 GB of free disk space. A different CPU, compiler, math library or codec version can change individual pixels and output hashes. The archived movie is the reference for comparison.

## Verify or recover a release

The master is the first-generation native render. Use the unsuffixed MP4 for upload. Preview is a smaller 540p copy. The optional single-file Screening copy in Drive fits below the transfer limit and is for viewing. To regenerate that copy and repeat the playback and kit checks from the production directory, run the following after the regular build.

```bash
bash drive.sh
bash playback.sh
python check_kit.py
```

The extra playback check uses FFplay with virtual audio and display devices. The optional kit check uses Pillow 13.0.0 and PyMuPDF 1.26.6. The kit includes 11 film stills, the separate thumbnail and a four-page illustrated PDF. manifest.json records the parameters and checksums for the three main encodes. Use Quality.md to interpret it. The private source archive includes individual verification logs in evidence/.

The Drive transfer limit required splitting two large files for transport. For a local recovery, place restore.py, the matching .parts.json index and all matching .mp4.partNN files together in a fresh directory. From that directory, run the command below. It checks the size and SHA-256 of each part and the joined MP4 and refuses to overwrite the destination. The release has three parts and the master has five. The single-file downloads in ChatGPT need no assembly.

```bash
python3 restore.py
```

To make fresh transport parts after rebuilding the film, run the following in the production directory.

```bash
python archive.py out/The-World-Beyond-the-Table-ChatGPT.mp4 out/The-World-Beyond-the-Table-ChatGPT-Master.mp4
```
