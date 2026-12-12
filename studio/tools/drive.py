"""Archive final files to Google Drive: My Drive / AI Music Videos / <video slug> / ...

usage: python drive.py upload "AI Music Videos/<slug>" FILE [FILE ...]
       python drive.py ls "AI Music Videos/<slug>"

Uses the Drive v3 REST API on www.googleapis.com with an OAuth token that may create files
(scope drive.file or drive). The token comes from GOOGLE_DRIVE_TOKEN; in a Claude cloud session
it is saved as a network secret for www.googleapis.com and the proxy adds it.
Folders are created when missing. A file whose name and size already match is skipped, so
re-running is safe. Prints one JSON line per file with its Drive id and link.
"""
import json, os, sys, urllib.parse, urllib.request

API = "https://www.googleapis.com/drive/v3/files"
UP = "https://www.googleapis.com/upload/drive/v3/files"
TOKEN = os.environ.get("GOOGLE_DRIVE_TOKEN", "placeholder-replaced-by-proxy")
FOLDER = "application/vnd.google-apps.folder"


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
