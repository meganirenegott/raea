"""Upload a finished video to YouTube as a PRIVATE draft, ready for you to look at and approve.

usage: python youtube_publish.py whoami                 (checks the login: prints the channel's name; uploads nothing)
       python youtube_publish.py watermark IMAGE        (the channel's subscribe button: a small image on every video
                                                          that subscribes on click; square PNG, 150x150 is best, < 1 MB)
       python youtube_publish.py draft videos/<slug>    (upload, or update the draft already made)
       python youtube_publish.py draft videos/<slug> --dry-run   (build everything, send nothing)
       python youtube_publish.py short videos/<slug> <teaser> [--dry-run]   (a teaser as a PRIVATE Short)
       python youtube_publish.py kit videos/<slug>      (files to paste for an upload by hand: out/youtube-manual/)

A Short (`short`): out/<Title>-Teaser-<teaser>-HQ.mp4, Private, with video.json youtube.shorts.<teaser>
{"title", "hook"}: the description is the hook, the same credits, a link to the full video, and hashtags with
#Shorts; captions are the teaser's own lyric lines (from data/teaser-<teaser>.json), and the same disclosure rule
and label apply. YouTube makes any vertical video up to 3 minutes a Short. The Short's "Related video" link to the
full video is set in YouTube Studio (not in the API).

What `draft` sends (run `studio.sh youtube <slug>` first; studio.sh publish does):
- the video: out/<Title>-HQ.mp4 (from video.json "final"), as Private, category Music, not made for kids, and
  YouTube's "altered or synthetic content" label ON whenever video.json youtube.ai_tools names any AI tool.

The studio's disclosure rule (lean towards transparency): video.json "youtube" must hold `credits` (who made the
lyrics, music and visuals, and with what) and `ai_tools` (every AI tool used to make any part, e.g. ["Suno"]; [] if
none). Every tool in ai_tools must be named in the credits, and any AI tool turns the synthetic-content label on.
Publishing refuses until both are filled in.
- the title and tags from video.json "youtube", the description from out/youtube-description.txt;
- the lyric captions out/<slug>.srt as English subtitles;
- into the playlist video.json youtube.playlist (by title; made, public, if the channel has none by that name);
- a 1280x720 thumbnail: video.json youtube.thumbnail (an image in the video folder, e.g. composed key art), or else
  the frame at youtube.thumbnail_at seconds over a blurred fill of itself. It is sent again whenever the image changes.

It is safe to re-run: when video.json already has youtube.video_id, the draft's title, description and tags are
updated (and the synthetic-content answer, keeping its visibility as you set it) and the video is not uploaded again;
captions are sent only if missing.
Nothing is ever made public: you approve it in YouTube Studio by changing Visibility.

Login (see docs/YOUTUBE.md): YOUTUBE_REFRESH_TOKEN, made with your own OAuth client and the scope
https://www.googleapis.com/auth/youtube.force-ssl, traded for a one-hour token by google_auth.py; or a pasted access
token in YOUTUBE_TOKEN, or in a cloud session a network secret for youtube.googleapis.com. The API is called on
youtube.googleapis.com, not www.googleapis.com, so a Drive token saved for www.googleapis.com is never mixed in.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile, urllib.error, urllib.parse, urllib.request, uuid

from google_auth import access_token

API = "https://youtube.googleapis.com/youtube/v3"
UP = "https://youtube.googleapis.com/upload/youtube/v3"
DOC = "docs/YOUTUBE.md"
TOKEN = None


def call(method, url, body=None, headers=None, raw=False):
    h = {"Authorization": f"Bearer {TOKEN}", **(headers or {})}
    data = body if isinstance(body, (bytes, type(None))) else json.dumps(body).encode()
    if data is not None and "Content-Type" not in h:
        h["Content-Type"] = "application/json; charset=UTF-8"
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r if raw else json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        body = e.read().decode()[:600]
        hint = ""
        if e.code == 401:
            hint = f"\nthe login was refused: see 'If it stops working' in {DOC}"
        elif "insufficientPermissions" in body or "ACCESS_TOKEN_SCOPE_INSUFFICIENT" in body:
            hint = "\nthe token lacks the youtube.force-ssl scope: make the refresh token again with that scope"
        elif "quotaExceeded" in body:
            hint = "\nthe API's daily quota is used up; it resets at midnight Pacific time"
        elif "youtubeSignupRequired" in body:
            hint = "\nthis Google account has no YouTube channel yet: create one at youtube.com, then retry"
        sys.exit(f"YouTube {method} {url.split('?')[0]} -> {e.code}: {body}{hint}")


def disclosure(yt):
    """The studio's rule: credits and AI tools stated, every AI tool credited (the label follows ai_tools)."""
    if not yt.get("credits") or "ai_tools" not in yt:
        sys.exit('video.json "youtube" needs "credits" (Lyrics/Music/Visuals and what they were made with) and "ai_tools" '
                 '(every AI tool used, [] if none) before publishing: see the disclosure rule in docs/YOUTUBE.md')
    said = " ".join(yt["credits"].values()).lower()
    missing = [x for x in yt["ai_tools"] if x.lower() not in said]
    if missing:
        sys.exit(f"the credits don't name {', '.join(missing)}: say what each AI tool made, e.g. \"Music: ..., made with {missing[0]}\"")
    if "synthetic" in yt and bool(yt["synthetic"]) != bool(yt["ai_tools"]):
        sys.exit('video.json youtube.synthetic disagrees with ai_tools: drop "synthetic"; the label follows ai_tools')


def srt_time(t):
    ms = int(round(max(t, 0) * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def teaser_srt(d, name):
    """The teaser's own lyric lines on its own clock: each shot shows the lines that start in its window."""
    cut = json.load(open(os.path.join(d, f"data/teaser-{name}.json")))
    L = json.load(open(os.path.join(d, "data/lyrics.json")))
    rows, shots = [], cut["shots"]
    for i, s in enumerate(shots):
        end = shots[i + 1]["at"] if i + 1 < len(shots) else cut["end"]
        lo, hi = s.get("lines") or [s["vis"] - .3, s["vis"] + (end - s["at"])]
        for l in L:
            if lo <= l["start"] <= hi:
                a = l["start"] - s["vis"] + s["at"]
                rows.append((max(a, s["at"]), min(l["end"] - s["vis"] + s["at"], end), l["text"]))
    return "\n".join(f"{i + 1}\n{srt_time(a)} --> {srt_time(b)}\n{txt}\n" for i, (a, b, txt) in enumerate(rows) if b > a)


def short_description(yt, sh, full_link=None):
    """A Short's description: the hook, the credits, a link to the full video, hashtags with #Shorts."""
    credits = "\n".join(f"{k}: {x}" for k, x in yt["credits"].items())
    link = yt.get("url") or full_link
    full = f"\n\nFull video: {link}" if link else ""
    tags = " ".join("#" + h.lstrip("#") for h in ["Shorts", *(yt.get("hashtags") or [])])
    return f"{sh['hook']}\n\n{credits}{full}\n\n{tags}\n".replace("<", "").replace(">", "")


def kit(d):
    """Everything to paste for an upload by hand in YouTube Studio (no API, no quota): out/youtube-manual/, numbered
    in upload order: the full video's title, tags, playlist, description, captions and thumbnail, then each Short's
    title, description and captions. Run `studio.sh youtube <slug>` first (studio.sh publish kit does)."""
    v = json.load(open(os.path.join(d, "video.json")))
    yt = v.get("youtube") or {}
    disclosure(yt)
    k = os.path.join(d, "out", "youtube-manual"); os.makedirs(k, exist_ok=True)
    slug = os.path.basename(os.path.normpath(d))
    shutil.copy(os.path.join(d, "out", "youtube-description.txt"), os.path.join(k, "1-full-video-description.txt"))
    shutil.copy(os.path.join(d, "out", f"{slug}.srt"), os.path.join(k, "1-full-video-captions.srt"))
    if yt.get("thumbnail"):
        shutil.copy(os.path.join(d, yt["thumbnail"]), os.path.join(k, "1-full-video-thumbnail" + os.path.splitext(yt["thumbnail"])[1]))
    pl = f"\n\nPLAYLIST\n{yt['playlist']}\n{yt.get('playlist_description', '')}" if yt.get("playlist") else ""
    open(os.path.join(k, "1-full-video-title-and-tags.txt"), "w").write(
        f"TITLE\n{yt['title']}\n\nTAGS (comma-separated)\n{', '.join(yt.get('tags') or [])}{pl}\n\n"
        f"ALTERED OR SYNTHETIC CONTENT: {'Yes (' + ', '.join(yt['ai_tools']) + ')' if yt['ai_tools'] else 'No'}\n")
    for i, (name, sh) in enumerate((yt.get("shorts") or {}).items(), 2):
        if not os.path.exists(os.path.join(d, "data", f"teaser-{name}.json")) and not os.path.exists(os.path.join(d, "data", f"{name}.json")):
            continue  # an old Short whose teaser is gone
        open(os.path.join(k, f"{i}-short-{name}-title-and-description.txt"), "w").write(
            f"TITLE\n{sh['title']}\n\nDESCRIPTION\n{short_description(yt, sh, 'PASTE THE FULL VIDEO LINK HERE')}")
        open(os.path.join(k, f"{i}-short-{name}-captions.srt"), "w").write(teaser_srt(d, name))
    print(k); print("\n".join(sorted(os.listdir(k))))


def short(d, name, dry):
    global TOKEN
    v = json.load(open(os.path.join(d, "video.json")))
    yt = v.get("youtube") or {}
    disclosure(yt)
    sh = (yt.get("shorts") or {}).get(name) or {}
    if not sh.get("title") or not sh.get("hook"):
        sys.exit(f'video.json youtube.shorts.{name} needs "title" and "hook"')
    hq = os.path.join(d, "out", (v.get("final") or "").replace(".mp4", f"-Teaser-{name}-HQ.mp4"))
    if not os.path.exists(hq):
        sys.exit(f"missing {hq}: finish the teaser first (teaser skill)")
    if len(sh["title"]) > 100:
        sys.exit(f"the title is {len(sh['title'])} characters; YouTube allows 100")
    desc = short_description(yt, sh)
    snippet = {"title": sh["title"], "description": desc, "tags": yt.get("tags") or [], "categoryId": "10",
               "defaultLanguage": "en", "defaultAudioLanguage": "en"}
    status = {"privacyStatus": "private", "selfDeclaredMadeForKids": False, "containsSyntheticMedia": bool(yt["ai_tools"])}
    srt = teaser_srt(d, name)
    if dry:
        print(json.dumps({"would_upload": hq, "snippet": snippet, "status": status}, indent=2, ensure_ascii=False)); print(srt)
        return
    TOKEN = access_token("YOUTUBE_REFRESH_TOKEN", "YOUTUBE_TOKEN", DOC)
    vid = sh.get("video_id")
    if vid:
        cur = call("GET", f"{API}/videos?part=status&id={vid}").get("items") or []
        if not cur:
            sys.exit(f"video.json names the Short {vid}, but YouTube has no such video: remove its video_id to upload anew")
        call("PUT", f"{API}/videos?part=snippet", {"id": vid, "snippet": snippet})
        st = cur[0]["status"]
        keep = {k: st[k] for k in ("privacyStatus", "embeddable", "license", "publicStatsViewable", "publishAt") if k in st}
        call("PUT", f"{API}/videos?part=status", {"id": vid, "status": {**keep, "selfDeclaredMadeForKids": False,
                                                                       "containsSyntheticMedia": status["containsSyntheticMedia"]}})
        print(f"updated the Short {vid}")
    else:
        vid = upload_video(hq, {"snippet": snippet, "status": status})["id"]
        sh.update({"video_id": vid, "status": "private draft", "url": f"https://youtube.com/shorts/{vid}"})
        yt.setdefault("shorts", {})[name] = sh; v["youtube"] = yt
        json.dump(v, open(os.path.join(d, "video.json"), "w"), indent=2)
        print(f"uploaded the Short as a private draft: {vid}")
    caps = call("GET", f"{API}/captions?part=snippet&videoId={vid}").get("items") or []
    if srt and not any(c["snippet"].get("language") == "en" and c["snippet"].get("trackKind") != "asr" for c in caps):
        body, h = multipart({"snippet": {"videoId": vid, "language": "en", "name": "English", "isDraft": False}}, srt.encode(), "application/octet-stream")
        call("POST", f"{UP}/captions?uploadType=multipart&part=snippet", body, h)
        print("captions uploaded")
    print(json.dumps({"video_id": vid, "watch": f"https://youtube.com/shorts/{vid}", "review": f"https://studio.youtube.com/video/{vid}/edit"}))


def channel_id():
    items = call("GET", f"{API}/channels?part=id&mine=true").get("items") or []
    if not items:
        sys.exit("this Google account has no YouTube channel: create one at youtube.com")
    return items[0]["id"]


def watermark(img):
    """The channel's branding watermark, shown on every video for its whole length; clicking it subscribes."""
    if os.path.getsize(img) > 1024 * 1024:
        sys.exit(f"{img} is over YouTube's 1 MB limit for a watermark")
    meta = {"timing": {"type": "offsetFromStart", "offsetMs": 0}, "position": {"type": "corner", "cornerPosition": "topRight"},
            "targetChannelId": channel_id()}
    body, h = multipart(meta, open(img, "rb").read(), "image/png" if img.lower().endswith(".png") else "image/jpeg")
    call("POST", f"{UP}/watermarks/set?channelId={meta['targetChannelId']}", body, h)
    print("subscribe button (watermark) set: it shows on all of the channel's videos")


def playlist(title, vid, desc=""):
    """Put the video in the channel's playlist of that title, making the playlist (public) if there is none."""
    pid, page = None, ""
    while pid is None:
        r = call("GET", f"{API}/playlists?part=snippet&mine=true&maxResults=50{page}")
        pid = next((p["id"] for p in r.get("items", []) if p["snippet"]["title"] == title), None)
        if pid or not r.get("nextPageToken"):
            break
        page = f"&pageToken={r['nextPageToken']}"
    fresh = pid is None
    if fresh:
        pid = call("POST", f"{API}/playlists?part=snippet,status", {"snippet": {"title": title, "description": desc},
                                                                     "status": {"privacyStatus": "public"}})["id"]
        print(f"made the playlist {title!r}")
    # a playlist made a moment ago can't be listed yet, and is empty anyway
    have = [] if fresh else call("GET", f"{API}/playlistItems?part=contentDetails&playlistId={pid}&videoId={vid}").get("items") or []
    if not have:
        call("POST", f"{API}/playlistItems?part=snippet", {"snippet": {"playlistId": pid, "resourceId": {"kind": "youtube#video", "videoId": vid}}})
        print(f"added to the playlist {title!r}")
    return pid


def whoami():
    r = call("GET", f"{API}/channels?part=snippet&mine=true")
    items = r.get("items") or []
    if not items:
        sys.exit("the login works, but this Google account has no YouTube channel: create one at youtube.com")
    print("YouTube login works for the channel:", items[0]["snippet"]["title"])


def thumbnail(video, at, out):
    """A 1280x720 JPEG: the vertical frame centred over a darkened, blurred fill of itself."""
    f = ("[0:v]split[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=30:3,"
         "eq=brightness=-0.12[bg];[b]scale=-2:720[fg];[bg][fg]overlay=(W-w)/2:0")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(at), "-i", video, "-frames:v", "1",
                    "-filter_complex", f, "-q:v", "3", out], check=True)
    if os.path.getsize(out) > 2 * 1024 * 1024:  # YouTube's limit for a thumbnail
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", out, "-q:v", "8", out + ".jpg"], check=True)
        os.replace(out + ".jpg", out)
    return out


def upload_video(path, meta):
    size = os.path.getsize(path)
    r = call("POST", f"{UP}/videos?uploadType=resumable&part=snippet,status", meta,
             {"X-Upload-Content-Length": str(size), "X-Upload-Content-Type": "video/mp4"}, raw=True)
    session, done, chunk, result = r.headers["Location"], 0, 32 * 1024 * 1024, None
    with open(path, "rb") as fh:
        while done < size:
            buf = fh.read(chunk)
            end = done + len(buf) - 1
            req = urllib.request.Request(session, data=buf, method="PUT", headers={
                "Content-Range": f"bytes {done}-{end}/{size}", "Authorization": f"Bearer {TOKEN}"})
            try:
                with urllib.request.urlopen(req, timeout=900) as resp:
                    result = json.loads(resp.read())
            except urllib.error.HTTPError as e:
                if e.code != 308:
                    sys.exit(f"video upload failed at byte {done}: {e.code} {e.read().decode()[:400]}")
            done = end + 1
            print(f"  video: {done * 100 // size}%", file=sys.stderr)
    return result


def multipart(meta, payload, ctype):
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n"
            f"--{b}\r\nContent-Type: {ctype}\r\n\r\n").encode() + payload + f"\r\n--{b}--\r\n".encode()
    return body, {"Content-Type": f"multipart/related; boundary={b}"}


def draft(d, dry):
    global TOKEN
    v = json.load(open(os.path.join(d, "video.json")))
    yt = v.get("youtube") or {}
    slug = os.path.basename(os.path.normpath(d))
    final = v.get("final") or ""
    hq = os.path.join(d, "out", final.replace(".mp4", "-HQ.mp4"))
    desc_path, srt = os.path.join(d, "out/youtube-description.txt"), os.path.join(d, "out", f"{slug}.srt")
    for p in (hq, desc_path, srt):
        if not os.path.exists(p):
            sys.exit(f"missing {p}: run studio.sh finish (or fetch) and studio.sh youtube first")
    disclosure(yt)
    title = yt.get("title") or v.get("title") or slug
    if len(title) > 100:
        sys.exit(f"the title is {len(title)} characters; YouTube allows 100")
    snippet = {"title": title, "description": open(desc_path).read(), "tags": yt.get("tags") or [],
               "categoryId": "10", "defaultLanguage": "en", "defaultAudioLanguage": "en"}
    status = {"privacyStatus": "private", "selfDeclaredMadeForKids": False, "containsSyntheticMedia": bool(yt["ai_tools"])}
    if yt.get("thumbnail"):
        thumb = os.path.join(d, yt["thumbnail"])
        if not os.path.exists(thumb):
            sys.exit(f"missing the thumbnail {thumb} named in video.json")
        if os.path.getsize(thumb) > 2 * 1024 * 1024:
            sys.exit(f"{thumb} is over YouTube's 2 MB limit for thumbnails")
    else:
        thumb = thumbnail(hq, yt.get("thumbnail_at", 0), os.path.join(d, "out/youtube-thumbnail.jpg"))
    thumb_sha = hashlib.sha1(open(thumb, "rb").read()).hexdigest()
    if dry:
        print(json.dumps({"would_upload": hq, "snippet": {**snippet, "description": f"({len(snippet['description'])} characters)"},
                          "status": status, "captions": srt, "thumbnail": thumb,
                          "existing_draft": yt.get("video_id")}, indent=2))
        return
    TOKEN = access_token("YOUTUBE_REFRESH_TOKEN", "YOUTUBE_TOKEN", DOC)
    vid = yt.get("video_id")
    if vid:
        cur = call("GET", f"{API}/videos?part=status&id={vid}").get("items") or []
        if not cur:
            sys.exit(f"video.json names the draft {vid}, but YouTube has no such video on this channel: "
                     "remove youtube.video_id to upload a new draft")
        call("PUT", f"{API}/videos?part=snippet", {"id": vid, "snippet": snippet})
        st = cur[0]["status"]  # a status update must restate the fields it keeps; visibility stays as you set it
        keep = {k: st[k] for k in ("privacyStatus", "embeddable", "license", "publicStatsViewable", "publishAt") if k in st}
        call("PUT", f"{API}/videos?part=status", {"id": vid, "status": {**keep, "selfDeclaredMadeForKids": False,
                                                                       "containsSyntheticMedia": status["containsSyntheticMedia"]}})
        print(f"updated the title, description, tags and synthetic-content answer of {vid}")
    else:
        r = upload_video(hq, {"snippet": snippet, "status": status})
        vid = r["id"]
        yt.update({"video_id": vid, "status": "private draft", "url": f"https://youtu.be/{vid}"})
        v["youtube"] = yt
        json.dump(v, open(os.path.join(d, "video.json"), "w"), indent=2)  # saved at once, so a re-run never uploads twice
        print(f"uploaded as a private draft: {vid}")
    if yt.get("playlist"):
        pid = playlist(yt["playlist"], vid, yt.get("playlist_description", ""))
        if yt.get("playlist_id") != pid:
            yt["playlist_id"] = pid
            v["youtube"] = yt
            json.dump(v, open(os.path.join(d, "video.json"), "w"), indent=2)
    caps = call("GET", f"{API}/captions?part=snippet&videoId={vid}").get("items") or []
    if not any(c["snippet"].get("language") == "en" and c["snippet"].get("trackKind") != "asr" for c in caps):
        body, h = multipart({"snippet": {"videoId": vid, "language": "en", "name": "English", "isDraft": False}},
                            open(srt, "rb").read(), "application/octet-stream")
        call("POST", f"{UP}/captions?uploadType=multipart&part=snippet", body, h)
        print("captions uploaded")
    if yt.get("thumbnail_sent") != thumb_sha:
        try:
            call("POST", f"{UP}/thumbnails/set?videoId={vid}", open(thumb, "rb").read(), {"Content-Type": "image/jpeg"})
            yt["thumbnail_sent"] = thumb_sha
            yt.pop("thumbnail_set", None)
            v["youtube"] = yt
            json.dump(v, open(os.path.join(d, "video.json"), "w"), indent=2)
            print("thumbnail set")
        except SystemExit as e:  # custom thumbnails need a phone-verified channel; the draft is fine without one
            print(f"thumbnail not set (verify the channel at youtube.com/verify, then re-run): {e}", file=sys.stderr)
    print(json.dumps({"video_id": vid, "watch": f"https://youtu.be/{vid}",
                      "review": f"https://studio.youtube.com/video/{vid}/edit"}))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["whoami"]:
        TOKEN = access_token("YOUTUBE_REFRESH_TOKEN", "YOUTUBE_TOKEN", DOC)
        whoami()
    elif a[:1] == ["watermark"] and len(a) == 2:
        TOKEN = access_token("YOUTUBE_REFRESH_TOKEN", "YOUTUBE_TOKEN", DOC)
        watermark(a[1])
    elif a[:1] == ["short"] and len(a) >= 3:
        short(a[1], a[2], "--dry-run" in a)
    elif a[:1] == ["kit"] and len(a) == 2:
        kit(a[1])
    elif a[:1] == ["draft"] and len(a) >= 2:
        draft(a[1], "--dry-run" in a)
    else:
        sys.exit(__doc__)
