# Using this from a Claude Code cloud session

1. Start a session on the **raea** environment (pick it in the environment menu) with **meganirenegott/raea**
   selected as the repository. Its setup script runs `studio.sh setup --asr` before Claude starts (about a minute),
   so the studio is ready. On any other environment, ask Claude to run `studio/studio.sh setup --asr` first.
2. Check you are in the fork: `git remote -v` shows `meganirenegott/raea` as `origin`; `studio/studio.sh list`
   shows the videos.
3. Network secrets the environment needs (saved once, injected by the proxy; never typed into chat):
   - Google Drive, for `studio.sh drive`: set up once as in [DRIVE.md](DRIVE.md). That means a Basic network
     secret for `oauth2.googleapis.com` and the `GOOGLE_DRIVE_REFRESH_TOKEN` environment variable.
   - `api.elevenlabs.io` (header `xi-api-key`), only for `studio.sh lyrics <slug> --el`.
4. Bring the song in by uploading it in chat, or put it in the video's Drive folder and ask Claude to fetch it.
5. Typical ask: "New video for <song>, lyrics attached, style: <words>. Use the studio workflow, iterate on
   stills a few times, finish it, archive it to Drive and push."

Rendering runs on the CPU (Mesa's Vulkan): about 12 minutes for a 4.5-minute song.
