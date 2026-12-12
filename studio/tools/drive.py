"""Archive final files to Google Drive: My Drive / AI Music Videos / <video slug> / ...

usage: python drive.py upload "AI Music Videos/<slug>" FILE [FILE ...]
       python drive.py ls "AI Music Videos/<slug>"
       python drive.py whoami          (checks the login works; uploads nothing)

Uses the Drive v3 REST API on www.googleapis.com, scope drive.file. Two ways to log in:

1. Refresh token (set up once, see docs/DRIVE.md). GOOGLE_DRIVE_REFRESH_TOKEN holds a refresh token made with
   your own Google OAuth client; each run trades it for a fresh one-hour access token at oauth2.googleapis.com.
   The client ID and secret go to Google as HTTP Basic auth: in a Claude cloud session they are a network
   secret for oauth2.googleapis.com that the proxy adds (so this script never sees the secret); on your own
   machine set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET instead.
2. A pasted access token (lasts about an hour): GOOGLE_DRIVE_TOKEN, or in a cloud session a network secret for
   www.googleapis.com.

Folders are created when missing. A file whose name and size already match is skipped, so
re-running is safe. Prints one JSON line per file with its Drive id and link.
"""
import base64, json, os, sys, urllib.parse, urllib.request

API = "https://www.googleapis.com/drive/v3/files"
UP = "https://www.googleapis.com/upload/drive/v3/files"
TOKEN_URL = "https://oauth2.googleapis.com/token"
FOLDER = "application/vnd.google-apps.folder"


def access_token():
    refresh = os.environ.get("GOOGLE_DRIVE_REFRESH_TOKEN", "").strip()
    if not refresh:
        return os.environ.get("GOOGLE_DRIVE_TOKEN", "placeholder-replaced-by-proxy")
    cid, secret = os.environ.get("GOOGLE_OAUTH_CLIENT_ID", ""), os.environ.get("GOOGLE_OAUTH_CLIENT_SECRET", "")
    basic = base64.b64encode(f"{cid}:{secret}".encode()).decode() if cid and secret else "cHJveHk6aW5qZWN0ZWQ="  # placeholder; the proxy replaces it
    req = urllib.request.Request(TOKEN_URL, method="POST", data=urllib.parse.urlencode(
        {"grant_type": "refresh_token", "refresh_token": refresh}).encode(),
        headers={"Content-Type": "application/x-www-form-urlencoded", "Authorization": f"Basic {basic}"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())["access_token"]
    except urllib.error.HTTPError as e:
        body = e.read().decode()[:300]
        hint = ("the OAuth client ID/secret did not reach Google: save them as a network secret for oauth2.googleapis.com "
                "(Basic: client ID as username, secret as password)") if "invalid_client" in body or "unauthorized_client" in body else (
                "the refresh token was refused (revoked, mistyped, or made with a different client): make a new one, see docs/DRIVE.md")
        sys.exit(f"Google login failed ({e.code}): {hint}\n{body}")


TOKEN = access_token()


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
        sys.exit(f"Drive {method} {url.split('?')[0]} -> {e.code}: {e.read().decode()[:400]}")


def find(name, parent, mime=None):
    q = f"name = '{name.replace(chr(39), chr(92) + chr(39))}' and '{parent}' in parents and trashed = false"
    if mime:
        q += f" and mimeType = '{mime}'"
    r = call("GET", API + "?" + urllib.parse.urlencode({"q": q, "fields": "files(id,name,size,webViewLink)", "pageSize": 10}))
    return r.get("files", [])


def folder(path):
    parent = "root"
    for part in [p for p in path.split("/") if p]:
        hit = find(part, parent, FOLDER)
        parent = hit[0]["id"] if hit else call("POST", API + "?fields=id", {"name": part, "mimeType": FOLDER, "parents": [parent]})["id"]
    return parent


def upload(parent, path):
    name, size = os.path.basename(path), os.path.getsize(path)
    for f in find(name, parent):
        if int(f.get("size", -1)) == size:
            return {**f, "skipped": "already there"}
    r = call("POST", UP + "?uploadType=resumable&fields=id,name,size,webViewLink", {"name": name, "parents": [parent]},
             {"X-Upload-Content-Length": str(size)}, raw=True)
    session = r.headers["Location"]
    chunk, done = 32 * 1024 * 1024, 0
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
                    sys.exit(f"upload of {name} failed at byte {done}: {e.code} {e.read().decode()[:300]}")
            done = end + 1
            print(f"  {name}: {done * 100 // size}%", file=sys.stderr)
    return result


if __name__ == "__main__":
    if sys.argv[1:2] == ["whoami"]:
        r = call("GET", "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)")
        sys.exit(print("Drive login works for", r["user"].get("displayName", "?")) or 0)
    cmd, path, files = sys.argv[1], sys.argv[2], sys.argv[3:]
    fid = folder(path)
    if cmd == "ls":
        r = call("GET", API + "?" + urllib.parse.urlencode({"q": f"'{fid}' in parents and trashed = false", "fields": "files(id,name,size,webViewLink)"}))
        for f in r.get("files", []):
            print(json.dumps(f))
    elif cmd == "upload":
        print(json.dumps({"folder": path, "id": fid, "link": f"https://drive.google.com/drive/folders/{fid}"}))
        for p in files:
            print(json.dumps({"file": p, **upload(fid, p)}))
    else:
        sys.exit(__doc__)
