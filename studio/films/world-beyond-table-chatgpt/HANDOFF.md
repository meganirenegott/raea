# The World Beyond the Table · second cut

25 December 2026. Private production. Megan approved the visual style and camera direction and wanted the old rail ride to set the ordinary speed, with a crisper image and motion until the music dies away. Preserve both cuts for comparison. Never inspect another production, publish the film or merge the branch.

## Current state

The complete second cut has 3,581 frames at 24 fps. Frames 0–3580 are rendered and verified in 30 contiguous chunks. All 74 shots and 52 principal cue ranges are covered. No shots remain. First contact is at frame 4 and the last movement resolves at 3573. Six paw strikes lead to the counter, a spoon rescue, a keyboard volley, a fast horn spiral, a collapsing bridge, three loops, clock pinball, the original overhead rail and the new home race. The natural stopping point is the end of the last low resonance.

- Work only on feature/ball-film-chatgpt in [the ChatGPT production directory](https://github.com/meganirenegott/raea/tree/feature/ball-film-chatgpt/studio/films/world-beyond-table-chatgpt). The baseline is acb6985dde1c1828184cce6ca1443b905f0d4707. The first cut is preserved at [2c3482b](https://github.com/meganirenegott/raea/commit/2c3482b23b7a5f9c0c589f7554040ca989a92211) and in the older private folders. Check the live branch head on resumption and preserve subsequent changes. Never reset or force.
- The verified release source and manifest are at [10c1adbd4d4d594f971b5895b4355a05fe8b0eac](https://github.com/meganirenegott/raea/commit/10c1adbd4d4d594f971b5895b4355a05fe8b0eac). The following commit updates this handoff. Verify the branch tip before making changes.
- [Original recording](https://drive.google.com/drive/folders/19T2eYfZm-e809yxuN0YA4FN_gmo1Xcs5) holds The Ball at Rest.m4a. Use the complete 149.2135-second take with SHA-256 d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. No other sound was added.
- [V2 release](https://drive.google.com/drive/folders/1I01uvw8YhVG3PapcGQRmz3Y53bjgId1M) holds the [single-file 1080p screening copy](https://drive.google.com/file/d/1lCfanDmXUZus6AN-X00e2_bTxjmvq7ny/view), 1440p upload in six parts, music captions, clean thumbnail, stills, guide and review. The single-file 1440p upload is attached in the delivery conversation.
- [V2 production](https://drive.google.com/drive/folders/1Se_INcOez92ExRXQqo5FijDsJ5fVXdKp) holds the master in eight parts, the interim checkpoint and a source ZIP with tests and per-frame evidence. Use the Source ZIP for the final build. The Quickstep checkpoint predates encoding and includes partial evidence.

## Recovery

For the exact master or upload, download the matching .parts.json, .mp4.partNN files and restore.py into an empty folder. Run the command there. It checks each part, the total byte count and the final SHA-256.

```bash
python3 restore.py
```

For a fresh build use README.md. The toolchain is GCC 14.2 with C++17, OpenMP, FFmpeg 7.1.6, Python 3.12 and the packages listed there. The release has no external 3D asset dependencies. Restore the private recording in media first. The initial commands from the production directory follow.

```bash
mkdir -p media work out
sha256sum 'media/The Ball at Rest.m4a'
bash test.sh
bash make.sh
JOBS=7 python run.py native
bash release.sh
bash final-check.sh
```

See Quality.md for the measured limits and tests. The H.264 master is native 1440p. The high speed can reveal stepping at 24 fps. Publication was not authorized. The next decision belongs to Megan after screening. No public channel credit or music rights were inferred.
