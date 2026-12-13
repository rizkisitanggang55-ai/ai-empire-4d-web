import test, { before, after } from "node:test";
import assert from "node:assert/strict";

process.env.ADMIN_PASSWORD = "test-owner-password-with-length";
process.env.SESSION_SECRET = "test-session-secret-with-at-least-thirty-two-bytes";
process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
process.env.DATA_DIR = `/tmp/ai-empire-test-${process.pid}`;
process.env.NODE_ENV = "test";

const { createApp } = await import("./index.mjs");
const server = createApp();
let origin;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("status exposes provider availability without returning account tokens", async () => {
  const response = await fetch(`${origin}/api/status`);
  const value = await response.json();
  assert.equal(response.status, 200);
  assert.equal(value.authenticated, false);
  assert.equal(value.providers.youtube, false);
  assert.equal(value.providers.tiktok, false);
  assert.equal(value.accounts.youtube.connected, false);
  assert.equal(JSON.stringify(value).includes("accessToken"), false);
});

test("owner session is required before OAuth or publishing", async () => {
  const oauth = await fetch(`${origin}/api/oauth/youtube/start`, { redirect: "manual" });
  assert.equal(oauth.status, 401);
  const publish = await fetch(`${origin}/api/publish/youtube`, {
    method: "POST",
    headers: { "Content-Type": "video/mp4" },
    body: Buffer.from("video"),
  });
  assert.equal(publish.status, 401);
});

test("owner login issues an HttpOnly session cookie", async () => {
  const bad = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "wrong" }),
  });
  assert.equal(bad.status, 401);

  const response = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  const status = await fetch(`${origin}/api/status`, { headers: { Cookie: cookie.split(";")[0] } });
  assert.equal((await status.json()).authenticated, true);
});

test("OAuth start reports missing provider credentials explicitly", async () => {
  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const response = await fetch(`${origin}/api/oauth/tiktok/start`, {
    headers: { Cookie: cookie },
    redirect: "manual",
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /OAuth/);
});

test("configured TikTok OAuth uses authorization code, state, and PKCE", async () => {
  process.env.TIKTOK_CLIENT_KEY = "test-client-key";
  process.env.TIKTOK_CLIENT_SECRET = "test-client-secret";
  process.env.TIKTOK_REDIRECT_URI = "https://example.test/api/oauth/tiktok/callback";
  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const response = await fetch(`${origin}/api/oauth/tiktok/start`, {
    headers: { Cookie: login.headers.get("set-cookie").split(";")[0] },
    redirect: "manual",
  });
  assert.equal(response.status, 302);
  const authorize = new URL(response.headers.get("location"));
  assert.equal(authorize.hostname, "www.tiktok.com");
  assert.equal(authorize.searchParams.get("client_key"), "test-client-key");
  assert.match(authorize.searchParams.get("scope"), /video\.publish/);
  assert.ok(authorize.searchParams.get("state"));
  assert.ok(authorize.searchParams.get("code_challenge"));
  assert.equal(authorize.searchParams.get("code_challenge_method"), "S256");
  delete process.env.TIKTOK_CLIENT_KEY;
  delete process.env.TIKTOK_CLIENT_SECRET;
  delete process.env.TIKTOK_REDIRECT_URI;
});

test("publishing is gated by explicit owner approval and an account connection", async () => {
  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const blocked = await fetch(`${origin}/api/publish/youtube`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "video/mp4" },
    body: Buffer.from("sample"),
  });
  assert.equal(blocked.status, 403);

  const approved = await fetch(`${origin}/api/publish/youtube`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      "Content-Type": "video/mp4",
      "X-AI-Empire-Owner-Approved": "true",
    },
    body: Buffer.from("sample"),
  });
  assert.equal(approved.status, 409);
  assert.match((await approved.json()).error, /belum ditautkan/);
});

test("static pages path aliases resolve hashed and first-party assets", async () => {
  const page = await fetch(`${origin}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /empire-4d\.js/);
  const module = await fetch(`${origin}/ai-empire-4d-web/assets/empire-4d.js`);
  assert.equal(module.status, 200);
  assert.match(module.headers.get("content-type"), /javascript/);
  const hidden = await fetch(`${origin}/.env.example`);
  assert.equal(hidden.status, 404);
});
