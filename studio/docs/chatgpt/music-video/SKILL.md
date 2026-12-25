---
name: music-video
description: Create or revise Megan's music videos, instrumental shorts, beat-synced animations, lyric videos and teasers with the meganirenegott/raea studio. Use for song mapping, storyboards, motion tests, review cuts, rendering, mastering or archiving.
---

# Music Video Studio

## Resume and scope

Inspect meganirenegott/raea via GitHub. Check the requested ref, AGENTS.md, studio/README.md, studio/docs/WORKFLOW.md, studio/studio.sh and the closest example's NOTES.md and timeline. Read .claude/skills/music-video/reference.md for prior creative lessons. Find the ball prototype under studio/workshops/ball on feature/instrumental-ball-workshop if absent on main. Keep old projects intact. Use an isolated branch for edits. Respect the requested review stage and existing handoff.

Use the user's recording or an authorized project source in Drive / AI Music Videos / the exact project folder. Check the matching version and duration with ffprobe. Never substitute another take. Without audio, proceed with a silent timing study, flag provisional timing and request the chosen mix for sync. Keep audio and masters out of Git.

## Build the edit

Write NOTES.md before scenes. Record title, credits as known, one-sentence premise, emotional turning point, persistent visual state, aspect, fps, art constraints and planned review. Preserve approved art and words. Give each section a job. Repeat a motif with changes, respect rests, reserve scale and contrast for the reveal.

Run studio/studio.sh help and inspect setup requirements. Use studio.sh setup from studio for the pinned Raea environment when needed. Probe executables and render a real test. If native rendering is unavailable, use deterministic Canvas frames via Playwright and FFmpeg as in the watercolor project. Report the actual renderer. Never assume a successful version check proves rendering.

- Instrumental: use a dedicated folder and timeline. For studio projects put the working MP3 at media/song.mp3 and run ./studio.sh beats SLUG from studio. Avoid prep, speech models and lyric fields. Check media/song.song.json and work/song-map.png against the recording. Create editable cues with seconds, frame, event, action and confidence. Distinguish musical accents from physical contacts. Preserve plausible gravity by retiming launch or staging. Test silence and changing tempo. Offer a visual playhead, frame step and optional motion guides.
- Lyrics: for new pixel videos use ./studio.sh new SLUG "Title", configure video.json and put the supplied sectioned words in data/lyrics.txt. Use setup --asr for local alignment and prep SLUG for beats, lyrics and pixel art. Check lines after rests and section boundaries. Correct offsets in data/overrides.json, rerun lyrics and inspect results. Adapt edit.tsx and lib.tsx to the story. Review text contrast, safe areas, word highlights and reading time. Preserve existing custom renderers for restyles.
- Teasers: select the exact in/out frames, restore scene state at the cut, check the matching audio trim and end beat. Use EDIT=teaser only for projects supporting that composition.

## Verify and deliver

Start with assertions for timing and continuity. Review stills around important contacts and one short moving cut before expensive rendering. For Raea use stills SLUG SECONDS..., render SLUG and strip SLUG SECOND from studio. For custom projects use their documented commands. Check frame count, resolution, fps, duration and expected audio streams with ffprobe, decode the result, inspect representative frames and verify sync against actual cues. Distinguish silent reviews from synced masters. Keep guides out of the final export.

For requested masters inspect finish settings, confirm credits, check loudness and preserve the source mix. Use youtube for chapter and caption preparation only where appropriate. Archive in the intended Drive folder when requested and verify uploads. Publish or share externally only on explicit authorization. Checkpoint requested code changes to GitHub, verify the remote revision and leave a short handoff with commands, evidence, limitations and next review decision.
