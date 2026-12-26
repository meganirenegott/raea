# The World Beyond the Table · second cut

## Private screening report · 25 December 2026

The first impact lands at frame 4, about 0.17 seconds into the recording. The center changes position on every successive frame until frame 3573 at 2:28.875. The closing hold spans eight frames. The picture runs 149.2083 seconds. The music runs 149.2135 seconds.

| Copy | Dimensions | Video rate | Size | Intended use |
|---|---|---|---|---|
| Upload | 2560 × 1440 | 26.54 Mb/s | 500.86 MB | For YouTube |
| Master | 2560 × 1440 | 36.36 Mb/s | 683.99 MB | First-generation H.264 at CRF 13 |
| Preview | 1920 × 1080 | 4.57 Mb/s | 91.11 MB | Single-file private screening |

All three files use progressive H.264 at 24 frames per second in a 16:9 fast-start MP4. They carry SDR Rec.709 video at limited range with 4:2:0 sampling and 48 kHz stereo AAC-LC. The recording was encoded once. The AAC payload matches in all three copies. The supplied take remains archived separately.

## Speed and music

The original rail chase from 2:00.83 to 2:07.46 averaged 15.98 ball widths per second. The median between first impact and rest in the new cut is 14.9, with a peak of 28.98. The ball covers 2,203 widths, up from 417. Within shots, its average projected travel is 5.69 apparent widths per second, up from 0.55. That measure excludes jumps caused by cuts and divides by the ball’s apparent diameter at each step. The rail chase stays close to the center by design, with the room moving behind it.

There are 74 camera shots and 52 principal score cues. The cat strikes six times. The five clicks from 1:00.33 to 1:01.12 fall on keyboard frames 1448, 1453, 1457, 1462 and 1467. The spring releases on frame 1477. The clock gives the quiet phrase at 1:41.09 a series of quick ricochets. A falling weight launches the return on the 1:57.50 hit. Most of the slowing is reserved for the last spiral.

## Checks and corrections

- The first trajectory review exposed a small discontinuity at the bridge. The revised chute meets its first plank. Camera, guard and exit clearances were adjusted during staging. Selected close crops were inspected at native size for sharpness and edge breakup.
- Movement, stripe orientation and volume were checked on all 3,581 poses. The cat test sampled 954 poses. Additional checks covered the keyboard, striker clearances, kitchen and clock, including 39 button contacts. All projected centers and their radii stay inside the frame. The smallest visible area was 4,531 rubber pixels. The lowest ratio to the estimated projected disc was 0.739 at frame 3084. Partial rail occlusion and squash affect that estimate.
- All 30 native segments passed range and SHA-256 checks. Positions and projected radii from their logs agree with a fresh evaluation of the final animation within 0.03 pixels in the image. All 29 joins were checked. In the upload, the centroid of the largest vermilion region stayed within one projected radius of the ball in all 3,581 frames at 240 × 135 review size. Every output decoded completely with regular presentation timestamps and no blank frames.
- The soundtrack is Megan’s complete supplied take. The two channels were compared with the recording at nine positions in six-second windows. The largest measured timing offset was zero samples. Minimum correlation was 0.999842. Maximum level difference was 0.019 dB.
- Playback used FFplay with virtual audio and display devices for ten 4.45-second excerpts of the upload. Visual review used contact sheets and spot checks. No external audience test or YouTube transcode was performed.
- The companion checks cover a 1440 × 810 thumbnail, eleven native stills and their archive, 29 optional English music captions, publishing notes and four illustrated pages with 24 examples. The two large files were reconstructed locally from the archive parts and compared byte for byte.

## Production record

The V2 working directory was created at 16:20 Pacific. The interval through assembly, technical export checks and generation of the review sheets was 40.8 minutes. It excludes further review and archiving. The selected render segments spanned 27.26 minutes with overlapping workers. Their individual times total 9,477.4 worker-seconds. Packaging and technical export checks took 374 seconds including concurrent work.

The workspace had nine logical AMD EPYC CPUs, 9.7 GiB of memory and no hardware GPU. A custom C++17 renderer built four connected rooms with 34 original model families including the two principals. The scene peaked at 183,519 triangles. Raea 0.1.17 informed analysis of the original recording. Python and FFmpeg handled the timeline, assembly and verification.

The 1440p master is compressed. Motion is choreographed for the score with selected physical contact tests. The panning filter excludes the ball, which makes the stripe readable. Fast reversals can look staccato at 24 fps and very fine lines can shimmer. The preview has a lower data rate. Use the full-resolution files to judge detail. Keep the film private until the blind screening. The publishing notes record the supplied attribution and release permissions to confirm.

## File integrity

- The-World-Beyond-the-Table-ChatGPT-V2.mp4
  
  `66f57b933d761b8972c66bebf1bdad9b4d5a6cb60cf8647ec74e5feab3b34756`
- The-World-Beyond-the-Table-ChatGPT-V2-Master.mp4
  
  `091856654f8d41d1f743e732634158f81fd251ceb3326a5455596b33ce2bd398`
- The-World-Beyond-the-Table-ChatGPT-V2-Preview.mp4
  
  `804e420777f06413c066b8e34f6467d87ee6b9fac1fbbba0eff268978ae71d57`
