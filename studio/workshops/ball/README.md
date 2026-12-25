# The World Beyond the Table

A silent 12 second study for review. Open index.html directly in a current desktop browser. No uploads, local server or build needed. Use local audio to audition a section. The alignment button sets the audio start so the first floor strike coincides with the entered time in the recording. Leave 12 seconds available. The offline renderer always produces a silent default cut.

Play at quarter speed to check the swat at frame 54 and first landing at frame 101. Click red ticks for later contacts. Turn Follow camera off for an overview. The cream stripe rotates with travel. Flight uses constant gravity and decaying restitution, with area-preserving squash and a rolling drag approximation. This is stylized 2D motion. The lateral velocity is unchanged through impacts. The final outdoor roll continues beyond the cut.

## Reproduce

Use Node 24, Playwright, Chromium and FFmpeg with libx264. From this folder, with Playwright available to Node and its browser installed, run

    node test.cjs
    node render.cjs
    node render.cjs review.mp4
    ffprobe -v error -show_streams review.mp4

For a system browser set CHROME to its executable path. To set up from an empty folder install Playwright with npm install --no-save playwright and run npx playwright install chromium. Keep dependencies, generated stills and video out of version control. Expect 288 frames at 24 fps, 1280 by 720. The review environment used Playwright and headless Chromium 131. Raea 0.1.17 was checked independently using a silent WAV with song --srt none, which correctly returned no tempo. No native Raea render is required.

## Next cut

Review stillness, contact, weight and pacing. Choose the instrumental master before placing the crisis and orchestral reveal. Keep timing editable. For the full video map the actual recording, then stage the threshold hesitation and widen the outdoor view. The ChatGPT workflow is backed up under studio/docs/chatgpt/music-video.
