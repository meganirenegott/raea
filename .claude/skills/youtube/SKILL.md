---
name: youtube
description: Put a finished studio music video on YouTube as a private draft for the user to approve: title, credits and AI disclosure, description with chapters and lyrics, captions, a composed 16:9 thumbnail, playlist, then a review checklist (end screen, rights, visibility). Use when the user asks to upload, publish, post or get a video from studio/videos ready for YouTube, or to change a draft that is already up.
---

# YouTube draft for a studio music video

The video must be finished first (`music-video` skill: `out/<Title>-HQ.mp4` exists, or `studio.sh fetch` it back).
**It must end with an outro for the end screen** (about 15 s after the last lyric, with open space for the Subscribe
and video boxes): YouTube can't swap a video's file, so adding one later means a new upload, a new link and the end
screen, Shorts links and playlist redone. Template videos have it built in (`EndPlate`, `video.json` `"outro"`;
`studio.sh finish` warns without it). Videos with their own renderer copy the watercolor video's `render/outro.js` +
`tools/outro.sh` (renders the outro and appends it to the finished master without re-encoding the song).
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
video's `render/hero.js` + `tools/hero.js` is the pattern. Render stills with `window.CRISP = 1` (the shader's
`uCrisp`: no ripple, tight edges, a clean title edge; the video keeps 0), or the still looks out of focus. Rules: 1280×720 under 2 MB; the title in the video's
typeface, readable at 360 px wide; the main subject whole; the bottom-right corner clear (duration badge). Show the
user a 360 px preview, then set `"thumbnail": "youtube-thumbnail.jpg"`.

## 3. Upload
1. `studio/studio.sh publish whoami`. If it fails, the login: before opening the form, tell the user to get an access
   token in the OAuth Playground (gear → own Client ID/secret; scope
   `https://www.googleapis.com/auth/youtube.force-ssl`; Step 2 → Refresh access token / Exchange; copy `ya29…`),
   because the form covers the chat. Then `request_credential` for `youtube.googleapis.com` (bearer). It lasts an
   hour. (The refresh-token variables in YOUTUBE.md would end this, but have not worked in a session yet.)
2. `studio/studio.sh publish <slug> --dry-run`, then without it. Re-running updates the draft, never re-uploads.
   **Quota:** 10,000 units a day, an upload costs 1,600 (about 6 a day; captions, thumbnails and updates take more).
   Upload the full video and its Shorts once, after the outro and thumbnail are settled. On `quotaExceeded`, wait
   for midnight Pacific time.
   To replace a draft with a new file: move `youtube.video_id` into `youtube.replaced_drafts` and drop `url`,
   `status`, `thumbnail_sent`, publish again, re-run each `SHORT=<name>` publish (their "Full video" link follows
   `youtube.url`), then delete the old draft only when the user confirms.
3. Read the draft back (title, credits, captions, playlist, thumbnail) and commit `video.json`.
4. Once per channel: `studio/studio.sh publish watermark <png>` (the subscribe button; `tools/badge.js` pattern).
   It shows only in the desktop web player of public videos, never in Studio's preview, the phone app or Shorts.
5. Once per channel: a banner (2048×1152; name inside the middle 1235×338) and a profile picture (800×800, one bold
   subject readable at 98 px): `tools/brand.js` pattern. The user uploads both in Studio → Customization → Branding
   (the API can't set a picture, and setting a banner rewrites all branding settings).

## 4. Hand over: what only the user can do (in YouTube Studio)
Give the Studio link and this list:
- Watch it; check the chapters on the progress bar and the captions.
- **Details → Altered content** (below Audience, or under Show more): Yes when `ai_tools` is not empty (the API
  doesn't report it back). YouTube strictly asks only for realistic content; Yes is our transparency rule.
- **Editor → End screen**: Subscribe + a video or the playlist over the outro, in its open space (not in the API).
- **Details → Show more → Comments**: on, "Hold potentially inappropriate for review" (Settings → Upload defaults
  makes it the default). After publishing: pin a comment.
- **Rights**: if the song is with a distributor, allowlist the channel for Content ID first.
- **Visibility → Public** or Schedule. If locked to Private, the API project hasn't passed YouTube's audit: upload
  the HQ file by hand with `out/youtube-description.txt`, or file the audit form.
- Afterwards set `youtube.status` / `url` in `video.json` and commit; post the teasers as Shorts with
  **Related video** pointing at the full video.
- To review it as a viewer, ask the user for screenshots from a private window (watch page with the description
  open, the end screen, the channel page, a phone): this environment can't open youtube.com, only the API.
