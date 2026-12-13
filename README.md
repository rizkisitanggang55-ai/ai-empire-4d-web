# AI Empire 4D

Responsive owner center and 3D virtual office. The 4D Control panel includes an exploded nine-level building map, the sequential secretary report simulation, OAuth account connections, and owner-approved video publishing controls.

## Run the website and API

Requires Node.js 20 or newer. Copy `.env.example` to `.env`, generate a 32-byte encryption key and a long random session secret, and set a unique owner password:

```sh
openssl rand -base64 32
openssl rand -hex 32
```

Export the values from `.env` into the process environment, then run `npm start`. The server hosts the static app and same-origin `/api` endpoints. For production, terminate HTTPS at the hosting provider and mount a persistent volume at `DATA_DIR`; OAuth refresh tokens are encrypted at rest using `TOKEN_ENCRYPTION_KEY`.

Configure OAuth applications in Google Cloud and TikTok for Developers. Add the exact callback URLs `https://YOUR-DOMAIN/api/oauth/youtube/callback` and `https://YOUR-DOMAIN/api/oauth/tiktok/callback` to the corresponding provider consoles, then set the client ID/key and secret in the server environment. Enable YouTube Data API v3 and request the YouTube upload scope. Request TikTok Login Kit plus Content Posting API scopes (`user.info.basic`, `video.publish`, `video.upload`) and complete any platform review needed for public posting.

The app never asks for platform passwords, PINs, or OTPs. Owner login uses `ADMIN_PASSWORD`; provider tokens stay on the backend. Publishing requires an authenticated owner, a connected account, a video file, and the explicit publish action. TikTok and YouTube may restrict publishing until the provider application is reviewed or approved.

## Static GitHub Pages

GitHub Pages can serve the Android-friendly interface and 4D floor visual, but it cannot run the OAuth callback or store publishing tokens. Account linking and direct publishing become active only after the backend is deployed with provider credentials and a persistent encrypted data volume. Do not put OAuth client secrets or access tokens in this repository or browser code.

Run the API and security checks with `npm test`.
