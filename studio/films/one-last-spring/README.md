# One Last Spring

A 24-second procedural 3D study for The World Beyond the Table. A hunter notices a ball. The machine that catches it nearly runs out of stored energy. The ball stops with sixteen scene units between its rim and the final ledge.

## Watch and reproduce

Run commands from studio/films/one-last-spring. Use Node 24 with FFmpeg and ffprobe available. The review render uses Chromium 131 with software WebGL and Playwright. Set CHROME to a compatible executable or install Playwright Chromium as below.

```sh
npm install
npx playwright install chromium
npm test
node pack.cjs One-Last-Spring.html
node film.cjs
node film.cjs One-Last-Spring.mp4
```

Open the packed HTML locally to play the scene once. Reload to replay. The MP4 preserves frames when a machine cannot draw WebGL at 24 fps. The stills command writes test*.jpg. The review resolution is 832 by 468. The scene is authored in stage.js. index.html contains the motion functions. The test samples those functions directly.

## Score a recording

Use an authorized local recording. The optional third argument is a JSON array of pairs. Put recording seconds first and scene seconds second. Leave the endpoints out. For instance, if paw contact should land at 9 seconds and the last spring should fire at 33 seconds on a longer recording, use [[9,6],[33,16.55]]. These are illustrative numbers. Mark the actual attacks and silences by listening before finalizing.

```sh
node film.cjs synced.mp4 recording.wav cues.json
```

Without a cue file the full action scales uniformly to the recording. With a cue file the renderer interpolates smoothly through the selected accents. The source audio runs at its original speed. The last frame always uses the resting pose. For a full-length score expand the course with new sections so fast action stays fast. Duration fitting alone is a blocking aid. The browser cut remains silent.

## Dramatic beats and animation principles

| Seconds | Direction |
|---|---|
| 0–1 | Staging and appeal. An inert striped ball shares the tabletop with a sleepy hunter. |
| 1–2.5 | Secondary action. Ears swivel before the full gaze turns. The pupils widen. |
| 2.5–5.57 | Anticipation and timing. The hips draw back and the tail quiets before the release. |
| 5.57–6.25 | Exaggeration and overlapping action. The spine extends. The hind feet follow the paw strike. |
| 6.25–7.8 | Squash and stretch. The ball deforms with reciprocal transverse scaling to preserve volume. |
| 7.8–11.85 | Arcs. Launches connect distinct mechanisms while bridge planks peel away. |
| 11.85–15 | Solid drawing and design. A low side view reveals the rail thickness and readable silhouette through the loop. |
| 15–18.6 | Pose-to-pose action sets the held compression and release. Procedural falling pieces and rotation supply continuous secondary motion. |
| 18.6–24 | Slow in and slow out. Shrinking rebound arcs become a frictional roll with a zero-speed endpoint. |

The motion is choreographed with parametric arcs, timed constraints and an articulated character. It is not a rigid-body solver. The gate and gear clearances are staged. The two animation workflows of straight-ahead and pose-to-pose are production methods. This code uses planned poses and continuous functions rather than hand-drawn straight-ahead frames.

## Review boundary

The source is independent of the earlier ball workshop. Keep the opening still until paw contact, and preserve the risk of falling from the final ledge. Review the felt cat, low angle, camera speed and near-stall before committing to a long cut. The working title can change. No recording is included.
