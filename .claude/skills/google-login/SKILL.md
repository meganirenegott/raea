---
name: google-login
description: Get the user a fresh one-hour Google token for Drive uploads and YouTube publishing, with direct links. Use whenever `drive.py whoami` or `studio.sh publish whoami` fails, before `studio.sh drive` or `studio.sh publish`, or when the user asks how to make a Google, Drive, YouTube or OAuth Playground token.
---

# A fresh Google token (Drive and YouTube)

Studio uploads log in with a one-hour access token that the user makes in Google's OAuth Playground, and that the
cloud proxy adds to requests. Drive is called on `www.googleapis.com` and YouTube on `youtube.googleapis.com`, so each
host gets its own network secret. One token made with both scopes works for both.

## 1. Check first
```bash
studio/.tools/venv/bin/python studio/tools/drive.py whoami   # Drive
studio/studio.sh publish whoami                              # YouTube
```
If both pass, stop here. If only one fails, give only that link.

## 2. Give the user this message, before any form
The user also keeps these steps as a page: https://claude.ai/artifact/Nr7KYtRiCDxyNEGfzuVQM4 ("Google token, every hour").
Link it first, then the message. For an upload by hand in YouTube Studio, which uses no API quota, the page is
https://claude.ai/artifact/PrSabgbbmqxNBjMi6BjeJB ("YouTube upload by hand"), with `studio.sh publish kit <slug>`.
The form covers the chat, so the user must have the steps first. Copy the message below as it is.

> **Your Google token (about 1 minute)**
>
> 1. Open the link:
>    - **Drive and YouTube together** (one token for both):
>      https://developers.google.com/oauthplayground/#step1&scopes=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fdrive.file%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fyoutube.force-ssl&useDefaultOauthCred=unchecked
>    - Drive only:
>      https://developers.google.com/oauthplayground/#step1&scopes=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fdrive.file&useDefaultOauthCred=unchecked
>    - YouTube only:
>      https://developers.google.com/oauthplayground/#step1&scopes=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fyoutube.force-ssl&useDefaultOauthCred=unchecked
> 2. Click the **gear** (top right). Tick **Use your own OAuth credentials** and paste your Client ID and Client secret.
>    They're in Google Cloud Console → Clients: https://console.cloud.google.com/auth/clients
> 3. Check that the scope box under "Input your own scopes" holds the scope or scopes above. If it's empty, paste
>    them from the link, separated by a space.
> 4. Click **Authorize APIs** and sign in with the account that owns the YouTube channel. At "Google hasn't verified
>    this app", click **Advanced → Go to Music Video Studio**, then **Allow**.
> 5. Step 2: click **Exchange authorization code for tokens**. Copy the whole **Access token**: it starts with
>    `ya29.`, without "Bearer".
> 6. Paste it into the secure form or forms that open next. Paste the same token into both. Never paste it in the chat.

## 3. Open the forms
Call `request_credential` once per failing host:
- `www.googleapis.com`, display name "Google Drive access token", type `bearer`.
- `youtube.googleapis.com`, display name "YouTube access token", type `bearer`.

Then run the `whoami` checks again. If one still fails, wait a minute and retry once: the proxy takes a moment to
pick a new secret up.

## If it goes wrong
- **"redirect_uri_mismatch":** the client in Cloud Console needs `https://developers.google.com/oauthplayground` under
  Authorized redirect URIs.
- **A second "AI Music Videos" folder appears in Drive:** `drive.file` sees only the files its own client made. Use the
  same Client ID every time, and move strays into the original folder by hand.
- **The token stops working:** it lasts one hour. Make a new one with the same link.
- Setting up a refresh token so this needs no token each time: `studio/docs/DRIVE.md` and `studio/docs/YOUTUBE.md`.
