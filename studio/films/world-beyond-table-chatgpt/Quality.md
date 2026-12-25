# The World Beyond the Table

## Final quality review · 25 December 2026

**Ready for private screening and upload.** The film runs 2 min 29.213 s. All 3,581 frames were rendered in 3D at 1920 × 1080, with 32 shots, 44 score cues and no screen text. The only sound is Megan’s complete supplied take of *The Ball at Rest*. It was transcoded once for MP4 compatibility. The original recording is archived separately.

| Copy | Dimensions | Average video rate | File size | Use |
|---|---|---|---|---|
| Upload | 1920 × 1080 | 12.36 Mb/s | 236.30 MB | Unsuffixed MP4 for YouTube |
| Master | 1920 × 1080 | 22.44 Mb/s | 424.40 MB | First-generation H.264, CRF 12 |
| Preview | 960 × 540 | 1.49 Mb/s | 33.56 MB | Quick playback |
| Screening | 1920 × 1080 | 4.53 Mb/s | 90.26 MB | Private single-file Drive copy |

All four exports use progressive H.264 High, 24 frames per second, 16:9, limited-range SDR Rec.709, 4:2:0 sampling and fast-start MP4. Audio is 48 kHz stereo AAC-LC at about 306 kb/s.

## What changed after review

The cat now holds back before the decisive reach. The revised first bounce clears the tabletop. The glass slides before it falls so the viewer can see the spoon handle underneath it. Shorter black keys and a delayed last key let the ball leave cleanly. A new camera position looks into the horn throat. A head-on view separates the approaching ball from the falling bridge. The pendulum misses before it returns, and the moving gears above the cushion are visible earlier.

## Checks on the finished film

- **Motion.** The trajectory and volume tests cover all 3,581 frames. The cat mesh test sampled 954 poses. Paw contact is at frame 325, with the ball moving away at 326. It settles at 3573 for the final eight frames. Tests also covered the table edge, piano clearances, stripe orientation, horn exit, pendulum contact and selected curve joins.
- **Framing.** All projected centers and radii stay on screen. Render logs show at least 3,871 visible ball pixels per native frame. The smallest ratio to the projected circular area was 0.780 at the horn outlet. This is a visibility estimate because the ball deforms. The rings cross in front of the ball briefly.
- **Continuity.** All 30 render segments passed SHA-256 and range checks. All 29 joins were checked for jumps. The shot and cue lists each cover frame 0 through 3580 exactly once. All four files decoded completely with regular timestamps and no blank or extended frozen frames. The master has one identical pair at review size during the closing hold.
- **Sync.** The source decodes to 149.2135 s. Picture spans 149.2083 s. Both channels were compared with the source at nine positions from the opening through 149 s. In these six-second windows the peak correlation lag was zero samples, minimum correlation was 0.999842 and maximum level difference was 0.019 dB. All four AAC payloads have the same SHA-256.
- **Playback.** FFplay ran ten 4.45-second excerpts of the actual upload using virtual audio and display devices. Internal review included moving passages with and without music, small-screen sequences across the cut, samples around the impacts and a closer check of the horn, bridge, flyover, home bounce and last look. No outside audience or YouTube transcode was tested.
- **Companions.** The kit checks covered the 1440 × 810 thumbnail, 11 full-resolution stills and their ZIP, 29 non-overlapping music captions, the publishing copy and all four pages of the guide, including its 24 frame examples. Both large MP4s were reconstructed locally from their transport parts and compared byte for byte. The Drive copies of the parts were checked against local sizes and MD5s.

## Production record and limits

Work from the first local directive copy to the three primary export checks took about 39 minutes, from 15:10:57 to 15:49:58 Pacific. This excludes prior preparation, the extra Drive encode and final archiving. The native render spanned 851.19 seconds with concurrent jobs and selective rerenders. The 30 selected segment times total 4,715.58 worker-seconds. Packaging and verification of the three main copies took another 419 seconds. These intervals overlap other work.

The workspace had nine logical AMD EPYC CPUs, 9.7 GiB of memory and no hardware GPU. A custom C++17 rasterizer built four connected rooms with 30 original model families, including the two principals. The scene peaked at 159,951 triangles. Raea 0.1.17 informed score analysis. Python and FFmpeg handled timing, assembly and verification. The source archive includes logs and the release manifest.

The master is compressed native HD. Full 4K and lossless archival frames were outside the practical render and storage budget. Edge filtering, soft shadows and a short panning blur are screen-space or sampled approximations. Fine lines can shimmer in motion. The elastic choreography is authored to the score with selected collision tests. The first bounce on the way home holds its squash briefly into lift-off. No claim is made that every prop was rigid-body simulated.

Keep the film private for the blind comparison. Music rights and public artist credit were not independently established. The publishing notes keep attribution separate from the image.
