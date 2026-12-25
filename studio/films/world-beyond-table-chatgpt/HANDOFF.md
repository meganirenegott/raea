# The World Beyond the Table · delivered film

25 December 2026 · private · no publication or merge

## State

Complete through final render, internal review, repairs, playback, delivery encodes and release kit. All 32 shots, 44 cues and 3,581 native images are complete. Inclusive frames 0–3580 correspond to 30 verified segments numbered 0–29. No pending frame ranges, shots or production work. Preserve the clean image and keep credits separate for a blind comparison. Do not inspect another production.

The branch is feature/ball-film-chatgpt in meganirenegott/raea. Remain inside [studio/films/world-beyond-table-chatgpt](https://github.com/meganirenegott/raea/tree/feature/ball-film-chatgpt/studio/films/world-beyond-table-chatgpt). Fixed reference acb6985dde1c1828184cce6ca1443b905f0d4707, prepared branch 895fd923c6bb2292bea0d0736a9871cc40e3c7a1. The last verified build, tests and manifest are in [d6003a5d31d0422d191b0db603eb78d6adda23e9](https://github.com/meganirenegott/raea/commit/d6003a5d31d0422d191b0db603eb78d6adda23e9). The next commit updates this handoff only. Verify the branch tip before future edits. Never force or reset.

## Private archive

- [01 Source](https://drive.google.com/drive/folders/19T2eYfZm-e809yxuN0YA4FN_gmo1Xcs5) holds the supplied The Ball at Rest.m4a. SHA-256 d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. Use the complete 149.2135-second decode. No other track or Foley.
- [02 Production](https://drive.google.com/drive/folders/1ldzh5iIr7haUE5slzNzis2pZS-iZE4os) holds the animatic, earlier checkpoint, master in five parts and source ZIP with verification logs. The staging pass predates final corrections.
- [03 Release](https://drive.google.com/drive/folders/1tQh_BFU2ehjlXVySR1YWLKf25OU6Q4IW) holds the three upload parts, [single-file 1080p screening copy](https://drive.google.com/file/d/146c6GICrjp5kjGD3nbhfDPuZgH0bnGfa/view), [540p preview](https://drive.google.com/file/d/1ntl_kMvMdY-o8lZeRxHHRnArgZIf5aUV/view), captions, stills, thumbnail, illustrated guide, publishing notes and quality review. The single-file master and upload are also attached to the delivery conversation.

## Screen or restore

Use the screening link for immediate viewing. For exact file recovery put the matching .parts.json, all .mp4.partNN files and restore.py in a fresh folder. Run the commands there. The output will be the upload or the master depending on which set is present.

```bash
python3 restore.py
sha256sum *.mp4
```

Upload SHA-256 is 3e046435fb0de0e4709dfb4a489642ccf557dd82bdd7a4647cb5ff75a479ff12. Master SHA-256 is 7643ceaddcd4eeeec2acc7dac20dcfddbca192f095f5888061be3f5c8a163b96. Both reconstructions matched byte for byte. No rerender is needed.

To reproduce, restore the recording under media/ in this directory and use the full command sequence in README.md. The render used GCC 14.2 with OpenMP, Python 3.12.16 and FFmpeg 7.1.6. Raea 0.1.17 was used for analysis. The committed cue map is sufficient for production. To recheck an existing upload inside out/ with the reference recording present, run the following.

```bash
python verify.py out/The-World-Beyond-the-Table-ChatGPT.mp4
```

## Decisions and evidence

NOTES.md explains the continuous miniature house, false reach, lever reversals and final return. The full staging pass led to changes at the table edge, glass, keyboard, horn, bridge, pendulum and press. Three renderer builds supplied the selected segments during these repairs. The version identifiers are in manifest.json. Comparing 33 selected pictures from earlier builds with the final source at 320 × 180 yielded a maximum channel difference of one code value. Rebuilds are visually reproducible, with no guarantee of identical bytes across machines.

All four copies passed full decode and timing validation. The upload played at ten positions in FFplay. The trajectory, cat and selected clearance tests passed. See Quality.md for limits on collision simulation, fine detail, squash timing and internal review. The guide covers all twelve animation principles. No known blocking defect remains. Confirm music permissions and artist attribution before any future public release. No release action is authorized.
