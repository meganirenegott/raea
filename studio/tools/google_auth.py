"""One Google login for the studio's Drive and YouTube tools.

access_token(refresh_env, token_env, doc) returns a bearer token:

1. Refresh token: if the environment variable `refresh_env` is set, trade it for a fresh one-hour access token at
   oauth2.googleapis.com. The OAuth client ID and secret go to Google as HTTP Basic auth: in a Claude cloud session
   they are a network secret for oauth2.googleapis.com that the proxy adds (so no script ever sees the secret); on
   your own machine set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET instead.
2. Otherwise the pasted access token in `token_env`, or a placeholder that a cloud session's proxy replaces with the
   network secret saved for the API's host.

`doc` names the page that explains the setup, for the error messages.
"""
import base64, json, os, sys, urllib.error, urllib.parse, urllib.request

TOKEN_URL = "https://oauth2.googleapis.com/token"


def access_token(refresh_env, token_env, doc):
    refresh = os.environ.get(refresh_env, "").strip()
    if not refresh:
        return os.environ.get(token_env, "placeholder-replaced-by-proxy")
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
                f"the refresh token in {refresh_env} was refused (revoked, mistyped, or made with a different client): make a new one, see {doc}")
        sys.exit(f"Google login failed ({e.code}): {hint}\n{body}")
