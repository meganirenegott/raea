# Using this from a Claude Code cloud session

1. Start a session with **meganirenegott/raea** selected as the repository.
2. Ask Claude to run `studio/studio.sh setup --asr` (about 2 minutes). To skip that next time, save it as the
   environment's setup script: `cd raea/studio && ./studio.sh setup --asr`.
3. Network secrets the environment needs (saved once, injected by the proxy; never typed into chat):
   - `www.googleapis.com`: a Google OAuth token that can create Drive files, for `studio.sh drive`.
   - `api.elevenlabs.io` (header `xi-api-key`), only for `studio.sh lyrics <slug> --el`.
4. Bring the song in by uploading it in chat, or put it in the video's Drive folder and ask Claude to fetch it.
5. Typical ask: "New video for <song>, lyrics attached, style: <words>. Use the studio workflow, iterate on
   stills a few times, finish it, archive it to Drive and push."

Rendering runs on the CPU (Mesa's Vulkan): about 12 minutes for a 4.5-minute song.
