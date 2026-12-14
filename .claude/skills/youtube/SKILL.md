---
name: youtube
description: Put a finished studio music video on YouTube as a private draft for the user to approve: title, credits and AI disclosure, description with chapters and lyrics, captions, a composed 16:9 thumbnail, playlist, then a review checklist (end screen, rights, visibility). Use when the user asks to upload, publish, post or get a video from studio/videos ready for YouTube, or to change a draft that is already up.
---

# YouTube draft for a studio music video

The video must be finished first (`music-video` skill: `out/<Title>-HQ.mp4` exists, or `studio.sh fetch` it back).
Everything goes up as **Private**; making it public is always the user's step. Reference: `studio/docs/YOUTUBE.md`.

## The disclosure rule: lean towards transparency
- `video.json` `"youtube"` holds `credits` (`Lyrics`, `Music`, `Visuals`: who made each and with what, e.g.
  `"Music": "Mimi Maximillion, made with Suno"`, `"Visuals": "Mimi Maximillion, made with code"`) and `ai_tools`
  (every AI tool used for any part: music, voice, lyrics, images; `[]` if none).
- **Ask the user** what made the music, the voice and the lyrics when `NOTES.md` doesn't say. Never guess, never
  leave a tool out. Each AI tool must appear in the credits, and any AI tool turns on YouTube's "altered or synthetic
  content" label. `studio.sh publish` refuses until this holds.
- Claims about how it was made must be exactly true: "no AI-generated images" only when no image was generated.

## 1. Words: `video.json` "youtube" and `youtube.txt`
- `title`: `<Artist> – <Song> (<Style> Music Video)`, under 100 characters.
- `youtube.txt` (the description's top): a one-line hook first (it shows in search), then the idea from `NOTES.md`,
  a short "Look for:" list of the video's best moments, how the visuals were made. The credits are set under the
  hook automatically; chapters, lyrics and `hashtags` (3) follow. YouTube allows 5000 characters, no `<` `>`.
- `chapters`: a title per lyric section (`"MIGRATION": "Migration: the whale with a town on its back"`).
- `tags` (about 10), `playlist` (and `playlist_description`; the channel's series playlist).

## 2. Thumbnail: 16:9, composed, legible on a phone
Regular videos show a 16:9 thumbnail everywhere, phones included, even when the video is 9:16. Compose key art
from the video's own renderer instead of a frame (frames carry lyrics and cut off big subjects): the watercolor
video's `render/hero.js` + `tools/hero.js` is the pattern. Rules: 1280×720 under 2 MB; the title in the video's
typeface, readable at 360 px wide; the main subject whole; the bottom-right corner clear (duration badge). Show the
user a 360 px preview, then set `"thumbnail": "youtube-thumbnail.jpg"`.

## 3. Upload
1. `studio/studio.sh publish whoami`. If it fails, the login: before opening the form, tell the user to get an access
   token in the OAuth Playground (gear → own Client ID/secret; scope
   `https://www.googleapis.com/auth/youtube.force-ssl`; Step 2 → Refresh access token / Exchange; copy `ya29…`),
   because the form covers the chat. Then `request_credential` for `youtube.googleapis.com` (bearer). It lasts an
   hour. (The refresh-token variables in YOUTUBE.md would end this, but have not worked in a session yet.)
2. `studio/studio.sh publish <slug> --dry-run`, then without it. Re-running updates the draft, never re-uploads.
3. Read the draft back (title, credits, captions, playlist, thumbnail) and commit `video.json`.
4. Once per channel: `studio/studio.sh publish watermark <png>` (the subscribe button; `tools/badge.js` pattern).

## 4. Hand over: what only the user can do (in YouTube Studio)
Give the Studio link and this list:
- Watch it; check the chapters on the progress bar and the captions.
- **Show more → Altered or synthetic content**: confirm it matches (the API doesn't report it back).
- **Editor → End screen**: Subscribe + a video or the playlist over the last 5–20 seconds (not in the API).
- **Rights**: if the song is with a distributor, allowlist the channel for Content ID first.
- **Visibility → Public** or Schedule. If locked to Private, the API project hasn't passed YouTube's audit: upload
  the HQ file by hand with `out/youtube-description.txt`, or file the audit form.
- Afterwards set `youtube.status` / `url` in `video.json` and commit; post the teasers as Shorts with
  **Related video** pointing at the full video.
