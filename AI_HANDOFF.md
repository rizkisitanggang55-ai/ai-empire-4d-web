# AI Empire 4D — Continuation Handoff

This file is for the next AI/developer continuing the repository. Read it and `README.md` before changing or deploying the app.

## Current state

- Repository: `rizkisitanggang55-ai/ai-empire-4d-web`
- Branch: `main`
- Latest implementation commit: `bdb9e2c` (`Add AI content studio and office activity`)
- The worktree was clean when this handoff was created.
- Node.js 20+; run locally with `npm start`, verify with `npm test`.
- No production credentials are in the repository. Never add keys, passwords, OAuth tokens, or real `.env` files.
- The user explicitly asked not to receive a website URL until the private site is finished and verified. Do not send a public Pages URL.

## Implemented

### Private backend and owner session

- `server/index.mjs` serves the web app and same-origin API.
- `/login` presents the owner password form; all app files and APIs require the owner session.
- Configure `ADMIN_PASSWORD` (minimum 16 characters), `SESSION_SECRET` (minimum 32 bytes), and `TOKEN_ENCRYPTION_KEY` (base64 for exactly 32 random bytes).
- Session cookie is `HttpOnly`, `SameSite=Lax`, session-only, and production `Secure`.
- App/API responses are `no-store`; an old service worker/cache is removed from the login screen.
- Secretary reports and provider connections are stored encrypted in `DATA_DIR`.
- `server/index.test.mjs` covers owner access, report storage, OAuth gates, and publishing approval.

### Content creation

- `assets/empire-4d.js` has the “Studio Produksi Konten AI” form.
- `POST /api/content/generate` calls an HTTPS OpenAI-compatible chat-completions API when configured with `AI_API_KEY`, `AI_API_URL`, and `AI_MODEL`.
- The key stays server-side. Generated title, caption, script, visual brief, and hashtags are stored encrypted in the secretary report archive.
- It generates drafts only: there is no automatic publishing. The owner must review the content and explicitly approve publishing.
- Rate limit: 20 attempted generations per hour per server-observed client IP.
- `AI_API_URL` defaults to an example OpenAI endpoint/model; a real API key and model access must be supplied by the owner.

### Office UI and simulation

- `assets/empire-4d.js` and `assets/empire-4d.css`: interactive building/floor map, Boss suite/lounge, two Secretary rooms, CCTV illustration, side cafeteria with three service staff, rooftop brain graphic and five animated links, reduced-motion and voice settings.
- `assets/report-queue.js`: 20-person role list centered on content creation, cleaners and café staff; sequential reporting; encrypted report archive; detailed vector humanoid; browser Indonesian speech synthesis where supported.
- The reporting queue is a simulation. The 3D scene is still compiled low-poly/procedural content from `assets/index-*.js` and `assets/OfficeScene-*.js`. Visible job labels are adjusted at runtime; the compiled scene itself is not a source project.
- CCTV, door animations, hologram, rooftop brain/cables, and character motion are illustrations—not physical camera feeds, robots, or autonomous workers.

## Blocking production work — do not claim the site is ready until resolved

1. **Disable the existing public GitHub Pages site.** Its deployment workflow was removed, but the previously published Pages site remains configured and public. Removing `.github/workflows/static.yml` stops future workflow deployments; it does not unpublish the old site. The previous API attempt to disable Pages returned 403. The repository owner must disable Pages in repository **Settings → Pages**. Verify the old public deployment is no longer accessible before sharing any site address.
2. **Deploy the backend** from `render.yaml` (or an equivalent HTTPS host) with a persistent disk mounted at `/data`. Configure `ADMIN_PASSWORD`, `SESSION_SECRET`, `TOKEN_ENCRYPTION_KEY`, and `DATA_DIR=/data` in the host’s secret/environment settings.
3. **Configure a real content model**: set server-side `AI_API_KEY`, `AI_API_URL`, and `AI_MODEL`. Verify a draft can be generated, appears in the encrypted secretary archive, and is not published automatically.
4. **Configure social providers if publishing is still required.** Set Google/YouTube and TikTok OAuth keys and exact callback URLs; complete provider review. Verify linking and owner-approved publishing only after credentials exist.
5. **Replace the original compiled 3D app with maintainable source and suitable licensed human models** if lifelike humans and real animation remain a requirement. Do not claim photorealistic characters or autonomous work based on the current vector/low-poly simulations.
6. **Verify the final private login in Chrome and Android-sized view.** Only after HTTPS, owner login, session expiry, app assets, model generation, Pages privacy, and required provider flows are checked may the owner-only `/login` URL be shared.

The current UI was smoke-tested at a 390px viewport. `npm test` last passed 11 tests; rerun tests and browser checks after changes.
