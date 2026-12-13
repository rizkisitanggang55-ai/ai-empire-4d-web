# AI Empire 4D

Responsive owner center and virtual office. The protected backend hosts the site and API, stores secretary report entries encrypted, and supports owner-approved YouTube/TikTok publishing after provider OAuth is configured.

For the next AI/developer, see [AI_HANDOFF.md](./AI_HANDOFF.md) for current implementation details, production blockers, and continuation steps.

## Public preview

The GitHub Pages preview is a public, static demonstration of the office interface. It does not provide owner login, persistent reports, AI-generated content, or social-account connections and publishing. Those features require the protected Node backend and private credentials described below. Do not enter passwords, API keys, or social credentials on the public preview.

## Private owner access

**Use the Node backend for the private site. GitHub Pages serves static files and cannot enforce this password gate; do not use its public URL for private access.** The server presents a password screen at `/login`, and all other pages, assets, and APIs require the owner session. Responses are marked private/no-store, the session cookie expires when the browser session ends, and old offline caches are removed on the login screen. If a Pages deployment already exists, disable it under repository **Settings → Pages**; removing its workflow does not delete the previously published site.

Requires Node.js 20 or newer. Copy `.env.example` to `.env`, generate a 32-byte encryption key and a long random session secret, and set a unique `ADMIN_PASSWORD` of at least 16 characters:

```sh
openssl rand -base64 32
openssl rand -hex 32
```

Set these values in the production host's environment; do not commit `.env`. The same-origin server hosts the static app and `/api` endpoints. Use HTTPS and a persistent volume at `DATA_DIR`; account tokens and secretary notes are encrypted at rest using `TOKEN_ENCRYPTION_KEY`.

After deploying the backend, open its `/login` URL in Chrome. On Android, use Chrome's menu to **Add to Home screen** or bookmark that URL to create a private shortcut. The backend host must be deployed before an actual address can be shared.

Configure OAuth applications in Google Cloud and TikTok for Developers. Add the exact callback URLs `https://YOUR-DOMAIN/api/oauth/youtube/callback` and `https://YOUR-DOMAIN/api/oauth/tiktok/callback` to the corresponding provider consoles, then set the client ID/key and secret in the server environment. Enable YouTube Data API v3 and request the YouTube upload scope. Request TikTok Login Kit plus Content Posting API scopes (`user.info.basic`, `video.publish`, `video.upload`) and complete any platform review needed for public posting.

To enable the content-draft form, set `AI_API_KEY`, `AI_API_URL` (an HTTPS OpenAI-compatible chat-completions endpoint), and `AI_MODEL` on the backend. The default model name is a configuration example and requires a valid key and model access. The service makes one model request per draft, limited to 20 successful/attempted requests per hour per server-observed client address. Never put the key in browser code or this repository. Generated drafts are encrypted in the secretary's report store and still require human review.

The app never asks for platform passwords, PINs, or OTPs. Owner login uses `ADMIN_PASSWORD`; provider tokens and secretary report notes stay on the backend. Publishing requires an authenticated owner, a connected account, a video file, and the explicit publish action. TikTok and YouTube may restrict publishing until the provider application is reviewed or approved.

## Office layout and AI behavior

The floor view now illustrates a side cafeteria with three service AIs, a separate Boss suite and lounge on floor 2, two separate Secretary rooms (the second has a CCTV wall), and a rooftop brain symbol linked by five animated visual cables. The three-dot menu offers reduced motion, a cafeteria shortcut, and secure logout. An optional backend AI model can create requested content drafts when configured; it does not operate the virtual employees autonomously or publish without owner approval. Characters, room doors, CCTV, brain/cables, and the sequential report workflow are **visual simulations**, not lifelike autonomous agents. This project cannot create a physical AI processor or guarantee zero mistakes. Model output may be wrong and must be reviewed.

Run the API and security checks with `npm test`.
