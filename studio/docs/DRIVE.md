# Optional: Google Drive uploads without a new token every time

_Not in use: you chose the one-hour token. This is here in case that changes._

`studio.sh drive` can log in by itself with a **refresh token** made from your own Google OAuth app. You set this up
once, which takes about 15 minutes. After that, every upload gets its own one-hour access token automatically.

**Why this is safe enough:**
- The scope is `drive.file`, so the app can only see and change files it created itself.
- The client secret is a network secret. The cloud proxy adds it to requests to Google's login server, so neither
  Claude nor the scripts ever see it.
- You can revoke access at any time at <https://myaccount.google.com/permissions>.

The old way still works. A pasted access token in `GOOGLE_DRIVE_TOKEN`, or a network secret for
`www.googleapis.com`, is used whenever `GOOGLE_DRIVE_REFRESH_TOKEN` is not set.

## 1. Make the Google app (Google Cloud Console)
1. Go to <https://console.cloud.google.com/> and create a project, for example `music-video-studio`.
2. Open **APIs & Services → Library**, search for **Google Drive API**, and click **Enable**.
3. Open **Google Auth Platform** (called "OAuth consent screen" in older menus) and click **Get started**:
   - App name: `Music Video Studio`. User support email: you.
   - Audience: **External**. Contact email: you. Then create it.
4. Open **Audience** and click **Publish app**, so it says **In production**.
   - This matters: in "Testing", Google expires refresh tokens after 7 days.
   - `drive.file` is a non-sensitive scope, so Google does not need to review the app.
5. Open **Clients**, then **Create client**:
   - Application type: **Web application**.
   - Authorized redirect URIs: add `https://developers.google.com/oauthplayground`.
   - Click **Create**, and keep the window with the **Client ID** and **Client secret** open. Never paste them
     into chat.

## 2. Get the refresh token (OAuth Playground)
1. Open <https://developers.google.com/oauthplayground>.
2. Click the gear icon at the top right, tick **Use your own OAuth credentials**, and paste your Client ID and
   Client secret.
3. Step 1: in "Input your own scopes", type `https://www.googleapis.com/auth/drive.file`, then click **Authorize APIs**.
   - Sign in and allow access.
   - Google will warn "Google hasn't verified this app". It's your own app, so click **Advanced**, then
     **Go to Music Video Studio**.
4. Step 2: click **Exchange authorization code for tokens**. Copy the whole **Refresh token**. It starts with `1//`.
   - Tokens made with your own credentials do not expire after 24 hours, unlike the Playground's default client.

## 3. Save them on the raea environment
- **Client ID and secret:** ask Claude to open the secure form for `oauth2.googleapis.com` and pick
  **Basic**. The username is the Client ID and the password is the Client secret.
  - To do it yourself instead: open the environment menu, then **Edit → Network secrets**. Add host
    `oauth2.googleapis.com`, type Basic.
- **Refresh token:** open the environment menu, then **Edit → Environment variables**. Add
  `GOOGLE_DRIVE_REFRESH_TOKEN=<the refresh token>`.
  - Environment variables are stored in plain text in your personal environment's settings. That's why the
    client secret, which is needed to use the token, is kept separately as a network secret.
  - New sessions pick up the variable. A running session needs a restart.
- **Check it:** ask Claude to run `studio/.tools/venv/bin/python studio/tools/drive.py whoami`.

## 4. Once: move the old folders
`drive.file` access belongs to each app. The new app can't see the "AI Music Videos" folder the Playground made, so
its first upload creates a new "AI Music Videos". In Drive, move the old video folders into the new one by hand.
The links in each `video.json` keep working.

## If it stops working
- **"Google login failed … invalid_client":** the Client ID or secret network secret is missing or wrong.
- **"… refresh token was refused":** the token was revoked, mistyped, or made with a different client. Redo
  step 2 and update the variable.
- **Uploads fail with 401 on an environment that also has an old `www.googleapis.com` token secret:** the proxy
  replaces the fresh token with the old one. Remove that secret.
