# The World Beyond the Table · third cut

## Private screening report · 25 December 2026

The first impact lands at frame 4, about 0.17 seconds into the recording. The center changes position on every successive frame until frame 3573 at 2:28.875. The closing hold spans eight frames. The picture runs 149.2083 seconds. The music runs 149.2135 seconds.

| Copy | Dimensions | Video rate | Size | Intended use |
|---|---|---|---|---|
| Upload | 2560 × 1440 | 22.57 Mb/s | 426.78 MB | For YouTube |
| Master | 2560 × 1440 | 35.80 Mb/s | 673.44 MB | First-generation H.264 at CRF 13 |
| Preview | 1920 × 1080 | 4.57 Mb/s | 91.01 MB | Single-file private screening |

All three files use progressive H.264 at 24 frames per second in a 16:9 fast-start MP4. They carry SDR Rec.709 video at limited range with 4:2:0 sampling and 48 kHz stereo AAC-LC. The recording was encoded once. The AAC payload matches in all three copies. The supplied take remains archived separately.

## Speed and music

The ball travels 2,197 diameters against 2,203 in V2. From the first hit to the stop it averages 14.78 diameters per second. The median is 14.50 and the peak is 35.65. In V2 the corresponding figures were 14.82, 14.87 and 28.98. The new chase includes 3,396 forward steps in the first 3,454 moving intervals, compared with 1,702 over the same span in V2. This measures the x coordinate of the unfolded route through the sets. The last approach reverses the study axis to come home. The camera follows more closely now. Within shots, the ball travels an average of 2.69 apparent diameters per second on screen, down from 5.71. On the high rail the surroundings carry much of the sense of speed.

The 104 camera shots cover 99 principal cues. Two strikes clear the table in just over two seconds. The bowl is the one sustained trap. The glass tips the handle at 0:33.50. Five needle beats at frames 1448, 1453, 1457, 1462 and 1467 line up with the dry ticks at 1:00.33 through 1:01.12. The thimble launches on frame 1477. A piston sends the ball into the rafters on the downbeat at 1:57.50. The ball lands on the opening table at 2:25.42.

## Checks and corrections

- Early staging showed the mobile and books masking the ball. The final clearance pass also corrected the framing at the cat. An independent camera check found a framing-rate discrepancy on 19 frames above the clock. The saved camera instructions now reproduce the two rates seen on screen. The landing was checked frame by frame.
- The motion tests cover all 3,581 poses, including stripe axis and volume under compression. The cat test samples 214 poses with two contacts at frames 4 and 34. At eleven return poses all 29,196 triangles in the desk assembly matched the opening, including vertex positions, material types and colors. The ball clears the bells on its landing and final roll.
- All projected centers and radii remain in frame. The smallest visible area was 8,803 rubber pixels. The minimum ratio to an estimated circular disc was 0.764 at frame 144. Squash and partial obstruction affect this measure. The camera comparison differed by less than 0.01 pixels. Pixel tracking in the delivery copy was also compared with projection. The largest red patch differed by more than one radius or was absent on 483 frames. Color alone can select a prop. The second test looks for vermilion inside the predicted disc on all 3,581 upload frames. The minimum colored fraction is 48%.
- All 30 native segments passed range and SHA-256 checks. All 29 joins were checked. The wheel-to-pond crossing triggered a high-change warning at frame 360. Eight consecutive frames showed uninterrupted movement with comparable changes on either side of the join. Each output decoded completely with regular presentation times and no blank frames.
- The soundtrack is Megan’s complete supplied take. The two channels were compared with the recording at nine positions in six-second windows. The largest measured timing offset was zero samples. Minimum correlation was 0.999842. Maximum level difference was 0.019 dB.
- Playback used FFplay with virtual audio and display devices for ten 4.45-second excerpts of the upload. Visual review used contact sheets and spot checks. No external audience test or YouTube transcode was performed.
- The companion checks cover a 1440 × 810 thumbnail, eleven native stills and their archive, 29 optional English music captions, publishing notes and four illustrated pages with 24 examples. The two large files were reconstructed locally from the archive parts and compared byte for byte.

## Production record

The V3 working directory was created at 17:17 Pacific. The interval through assembly, technical export checks and generation of the review sheets was 37.7 minutes. It excludes further review and archiving. The selected render segments spanned 21.77 minutes with overlapping workers. Their individual times total 7,726.2 worker-seconds. Packaging and technical export checks took 567 seconds including concurrent work.

The workspace had nine logical AMD EPYC CPUs, 9.7 GiB of memory and no hardware GPU. A custom C++17 renderer built six connected stages containing 15 scenic areas and 76 counted original asset families, including both principals and the reused designs from earlier edits. The scene peaked at 160,084 triangles. Raea 0.1.17 informed analysis of the original recording. Python and FFmpeg handled the timeline, assembly and verification.

The 1440p master is compressed. Motion is choreographed for the score with selected physical contact tests. The panning filter excludes the ball, which makes the stripe readable. Fast jumps can look staccato at 24 fps and very fine lines can shimmer. The preview has a lower data rate. Use the full-resolution files to judge detail. Keep the film private until the blind screening. The publishing notes record the supplied attribution and release permissions to confirm.

## File integrity

- The-World-Beyond-the-Table-ChatGPT-V3.mp4
  
  `a8a06d4f449320ea844cbca70eadabe9dcffece60528947b2d1387228896ca91`
- The-World-Beyond-the-Table-ChatGPT-V3-Master.mp4
  
  `5d1b2652470585865f19d2d9ba917515c3c7a3aa20a7aed7d783cfe246f61a02`
- The-World-Beyond-the-Table-ChatGPT-V3-Preview.mp4
  
  `304cabf313963f6fb069ce231a525087244d697522cb6af08529ed2854f3130d`
