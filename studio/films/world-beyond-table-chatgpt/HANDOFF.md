# The World Beyond the Table · Through the House

25 December 2026, Pacific time. Third cut completed and privately delivered. Keep creator identification off the picture, preview imagery and thumbnail. Keep the music and all screening copies private. Publication and merging are outside the authorized scope.

## Where to resume

Work only on feature/ball-film-chatgpt inside [this film directory](https://github.com/meganirenegott/raea/tree/feature/ball-film-chatgpt/studio/films/world-beyond-table-chatgpt). Verify the live branch and preserve subsequent changes. Never reset, force push or inspect other productions.

- Common reference at acb6985dde1c1828184cce6ca1443b905f0d4707. The [first cut](https://github.com/meganirenegott/raea/commit/2c3482b23b7a5f9c0c589f7554040ca989a92211) and [second cut](https://github.com/meganirenegott/raea/commit/e7eb85cb50e1ea6ba00126fc3f77aa6231cced91) are preserved.
- The 105-second V3 development checkpoint is 6fa5456f95c58ca93fb52400ae79f9a4e5af1e32. The complete third-cut scene and edit are in 93d7dc15620b29591d5d75c6d2b0946a3ce78ed1. The [validated release source and report](https://github.com/meganirenegott/raea/commit/37b25987a27ccd3586e3290d03bc78e27c1edf5d) precede this handoff.
- Restore the 149.2135-second take from [01 Source](https://drive.google.com/drive/folders/19T2eYfZm-e809yxuN0YA4FN_gmo1Xcs5) as media/The Ball at Rest.m4a. Its SHA-256 is d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1. There are no other audio sources.
- [V3 Release](https://drive.google.com/drive/folders/1jEg24r5uVJ2Th8ks-pHNsKR6u6TiLbKy) contains the [1080p preview](https://drive.google.com/file/d/1r014p7y-Fffw9vsOZV4yRXjHRKtv0cEz/view), 1440p upload in five parts, clean thumbnail, captions, publishing copy, illustrated guide, stills and report. The full single-file 1440p upload is attached in the delivery chat.
- [Production and master](https://drive.google.com/drive/folders/1pvcBbTZab05D1yRuKWsVMP1kJQbf8sX6) contains the eight-part master, a source ZIP with per-frame evidence, and an earlier Expedition checkpoint. Use the Source ZIP for recovery. Expedition predates final animation and QA.

## What is locked

Megan wanted the pace of the second cut with much more travel, physical comedy and an unchanged home table. The ball escapes two swipes, crosses the conservatory and pond, escapes the kitchen bowl, plays the instruments, dodges needles, flies from the puppet whale to the nursery, sails through a bath and uses the clock to get back above the study. The overhead pass, paper glider and swinging picture frame get it home. Keep the cups, bells and books where they started. The last movement resolves at 2:28.875, with eight pictures for the rest.

All 3,581 frames, 104 camera shots and 99 principal cue ranges are covered. All 30 native pieces have hashes and frame records. The first-generation 1440p master and both derivatives passed technical checks. See Quality.md for caveats, NOTES.md for set and prop counts, and README.md for rerender commands. The next creative decision is Megan’s after viewing. Preserve the existing masters if she requests another revision.

## Exact recovery

In a fresh empty directory put restore.py, the matching .parts.json and all matching .mp4.partNN files from the same folder. The script checks each part and the complete movie. It refuses to overwrite a file. An installed Python 3 is sufficient.

```bash
python3 restore.py
```

| Copy | Bytes | SHA-256 |
|---|---:|---|
| The-World-Beyond-the-Table-ChatGPT-V3.mp4 | 426,781,787 | a8a06d4f449320ea844cbca70eadabe9dcffece60528947b2d1387228896ca91 |
| The-World-Beyond-the-Table-ChatGPT-V3-Master.mp4 | 673,441,721 | 5d1b2652470585865f19d2d9ba917515c3c7a3aa20a7aed7d783cfe246f61a02 |
| The-World-Beyond-the-Table-ChatGPT-V3-Preview.mp4 | 91,008,024 | 304cabf313963f6fb069ce231a525087244d697522cb6af08529ed2854f3130d |
