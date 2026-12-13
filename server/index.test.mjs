import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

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

test("the login screen is public, while status and application assets require owner login", async () => {
  const page = await fetch(`${origin}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("cache-control"), /no-store/);
  assert.match(await page.text(), /Kata sandi pemilik/);

  const response = await fetch(`${origin}/api/status`);
  assert.equal(response.status, 401);

  const asset = await fetch(`${origin}/assets/empire-4d.js`);
  assert.equal(asset.status, 401);
  const hidden = await fetch(`${origin}/.env.example`);
  assert.equal(hidden.status, 401);

  const favicon = await fetch(`${origin}/favicon.ico`);
  assert.equal(favicon.status, 200);
  assert.match(favicon.headers.get("content-type"), /image\/svg\+xml/);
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
  assert.doesNotMatch(cookie, /Max-Age/);
  assert.doesNotMatch(cookie, /Secure/);
  const status = await fetch(`${origin}/api/status`, { headers: { Cookie: cookie.split(";")[0] } });
  const value = await status.json();
  assert.equal(value.authenticated, true);
  assert.equal(value.providers.youtube, false);
  assert.equal(value.providers.tiktok, false);
  assert.equal(value.contentGeneration, false);
  assert.equal(JSON.stringify(value).includes("accessToken"), false);
  const app = await fetch(`${origin}/`, { headers: { Cookie: cookie.split(";")[0] } });
  assert.match(app.headers.get("cache-control"), /no-store/);
  assert.match(await app.text(), /empire-4d\.js/);
  const asset = await fetch(`${origin}/assets/empire-4d.js`, { headers: { Cookie: cookie.split(";")[0] } });
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get("cache-control"), /no-store/);
});

test("content generation explains when the AI provider is not configured", async () => {
  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const response = await fetch(`${origin}/api/content/generate`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ topic: "Ide video", platform: "youtube", format: "short-video", tone: "ramah" }),
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /AI belum dihubungkan/);
});

test("configured content model generates a draft and saves it encrypted", async () => {
  let observedAuthorization = "";
  const provider = createServer(async (request, response) => {
    observedAuthorization = request.headers.authorization;
    let payload = "";
    for await (const chunk of request) payload += chunk;
    const body = JSON.parse(payload);
    assert.equal(body.model, "test-model");
    assert.match(body.messages[1].content, /topik: ide video kebun/);
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            title: "Kebun mini di rumah",
            caption: "Mulai dari satu pot dan rawat dengan sabar.",
            script: "Halo! Ini cara memulai kebun mini.",
            visualBrief: "Tampilkan tanaman pot dekat jendela.",
            hashtags: ["#KebunRumah"],
          }),
        },
      }],
    }));
  });
  await new Promise((resolve) => provider.listen(0, "127.0.0.1", resolve));
  process.env.AI_API_KEY = "test-api-key";
  process.env.AI_API_URL = `http://127.0.0.1:${provider.address().port}/v1/chat/completions`;
  process.env.AI_MODEL = "test-model";

  try {
    const login = await fetch(`${origin}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const generated = await fetch(`${origin}/api/content/generate`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "ide video kebun", platform: "tiktok", format: "short-video", tone: "hangat" }),
    });
    assert.equal(generated.status, 201);
    assert.equal(observedAuthorization, "Bearer test-api-key");
    const { content, report } = await generated.json();
    assert.equal(content.title, "Kebun mini di rumah");
    assert.deepEqual(content.hashtags, ["#KebunRumah"]);
    assert.equal(report.name, "Content Studio AI");
    const saved = await fetch(`${origin}/api/reports`, { headers: { Cookie: cookie } });
    const value = await saved.json();
    assert.equal(value.reports[0].id, report.id);
    const encrypted = readFileSync(`${process.env.DATA_DIR}/reports.enc`, "utf8");
    assert.equal(encrypted.includes("Kebun mini di rumah"), false);
  } finally {
    delete process.env.AI_API_KEY;
    delete process.env.AI_API_URL;
    delete process.env.AI_MODEL;
    await new Promise((resolve, reject) => provider.close((error) => error ? reject(error) : resolve()));
  }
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

test("secretary reports are owner-only and persist in encrypted server storage", async () => {
  const denied = await fetch(`${origin}/api/reports`, { method: "POST" });
  assert.equal(denied.status, 401);

  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const saved = await fetch(`${origin}/api/reports`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Nara", role: "Perencana Konten AI", summary: "Kalender konten mingguan selesai." }),
  });
  assert.equal(saved.status, 201);

  const response = await fetch(`${origin}/api/reports`, { headers: { Cookie: cookie } });
  const { reports } = await response.json();
  assert.ok(reports.some((report) => report.name === "Nara"));
  assert.ok(reports.some((report) => report.summary === "Kalender konten mingguan selesai."));
  const stored = readFileSync(`${process.env.DATA_DIR}/reports.enc`, "utf8");
  assert.equal(stored.includes("Kalender konten mingguan selesai."), false);
});

test("static pages path aliases resolve hashed and first-party assets", async () => {
  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const page = await fetch(`${origin}/ai-empire-4d-web/`, { headers: { Cookie: cookie } });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /empire-4d\.js/);
  const module = await fetch(`${origin}/ai-empire-4d-web/assets/empire-4d.js`, { headers: { Cookie: cookie } });
  assert.equal(module.status, 200);
  assert.match(module.headers.get("content-type"), /javascript/);
  const hidden = await fetch(`${origin}/.env.example`);
  assert.equal(hidden.status, 401);
});

test("private Chrome shortcut route returns the login page and logout expires its session", async () => {
  const loginPage = await fetch(`${origin}/login`);
  assert.equal(loginPage.status, 200);
  assert.match(await loginPage.text(), /Buka kantor/);

  const login = await fetch(`${origin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const logout = await fetch(`${origin}/api/logout`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  const page = await fetch(`${origin}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Kata sandi pemilik/);
});
