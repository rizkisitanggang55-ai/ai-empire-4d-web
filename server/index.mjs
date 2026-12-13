import { createServer } from "node:http";
import { createHash, createHmac, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, chmodSync } from "node:fs";
import { basename, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const dataDir = resolve(process.env.DATA_DIR || resolve(root, ".data"));
const tokenFile = resolve(dataDir, "connections.enc");
const reportFile = resolve(dataDir, "reports.enc");
const maxUploadBytes = 64 * 1024 * 1024;
const sessionCookie = "ai_empire_session";
const oauthStates = new Map();
const loginAttempts = new Map();
const contentAttempts = new Map();
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

function configuration() {
  const encryptionKey = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY || "", "base64");
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) {
    throw new Error("ADMIN_PASSWORD must contain at least 16 characters.");
  }
  if (!process.env.SESSION_SECRET || Buffer.byteLength(process.env.SESSION_SECRET) < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  if (encryptionKey.length !== 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be base64 for exactly 32 random bytes.");
  }
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  return encryptionKey;
}

function encrypt(value) {
  const key = configuration();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return JSON.stringify({
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  });
}

function decrypt(data) {
  const key = configuration();
  const sealed = JSON.parse(data);
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
  decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
  return JSON.parse(Buffer.concat([
    decipher.update(Buffer.from(sealed.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8"));
}

function readConnections() {
  if (!existsSync(tokenFile)) return {};
  return decrypt(readFileSync(tokenFile, "utf8"));
}

function saveConnections(connections) {
  const temporary = `${tokenFile}.${process.pid}.tmp`;
  writeFileSync(temporary, encrypt(connections), { mode: 0o600 });
  chmodSync(temporary, 0o600);
  renameSync(temporary, tokenFile);
}

function readReports() {
  if (!existsSync(reportFile)) return [];
  const reports = decrypt(readFileSync(reportFile, "utf8"));
  if (!Array.isArray(reports)) throw new Error("Penyimpanan laporan tidak valid.");
  return reports;
}

function saveReports(reports) {
  const temporary = `${reportFile}.${process.pid}.tmp`;
  writeFileSync(temporary, encrypt(reports), { mode: 0o600 });
  chmodSync(temporary, 0o600);
  renameSync(temporary, reportFile);
}

function json(response, status, value, headers = {}) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(JSON.stringify(value));
}

function cookieValue(request, name) {
  const cookie = request.headers.cookie || "";
  const pair = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return pair ? pair.slice(name.length + 1) : "";
}

function sign(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", process.env.SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

function verifySession(request) {
  try {
    const [encoded, signature] = cookieValue(request, sessionCookie).split(".");
    if (!encoded || !signature) return false;
    const expected = createHmac("sha256", process.env.SESSION_SECRET).update(encoded).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return payload.owner === true && payload.expiresAt > Date.now();
  } catch {
    return false;
  }
}

function requireOwner(request, response) {
  if (verifySession(request)) return true;
  json(response, 401, { error: "Masuk sebagai pemilik terlebih dahulu." });
  return false;
}

function loginPage() {
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#07110e">
    <meta name="robots" content="noindex, nofollow">
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2307110e'/%3E%3Ctext x='32' y='42' text-anchor='middle' fill='%23b6ff45' font-size='29' font-family='Arial' font-weight='700'%3E4D%3C/text%3E%3C/svg%3E">
    <title>Masuk · AI Empire 4D</title>
    <style>
      *{box-sizing:border-box}body{display:grid;min-height:100vh;margin:0;padding:20px;place-items:center;background:radial-gradient(ellipse at 75% 0,#16322a 0,#07110e 55%);color:#e7f2e9;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
      main{width:min(420px,100%);border:1px solid #294434;border-radius:20px;padding:clamp(22px,6vw,36px);background:#0b1712;box-shadow:0 24px 80px #0008}
      .mark{display:grid;width:50px;height:50px;place-items:center;border:1px solid #699f41;border-radius:15px;background:#112318;color:#b6ff45;font-weight:900}
      h1{margin:20px 0 5px;font-size:26px;letter-spacing:-.04em}p{color:#9bac9e;font-size:13px}
      label{display:grid;gap:8px;margin-top:24px;color:#c7d7ca;font-size:12px;font-weight:700}
      input,button{width:100%;min-height:48px;border-radius:10px;font:inherit}
      input{border:1px solid #2b4233;padding:10px 12px;background:#07110d;color:#e7f2e9}
      button{margin-top:12px;border:1px solid #80b94b;background:linear-gradient(135deg,#b6ff45,#7dca39);color:#12200e;font-size:13px;font-weight:800;cursor:pointer}
      button:disabled{opacity:.6;cursor:wait}#message{min-height:22px;margin-top:12px;color:#ffb6a7;font-size:12px}
      @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
    </style>
  </head>
  <body>
    <main>
      <div class="mark" aria-hidden="true">4D</div>
      <h1>AI Empire</h1>
      <p>Ruang kerja pribadi. Masuk dengan kata sandi pemilik untuk membuka kantor.</p>
      <form id="login">
        <label for="password">Kata sandi pemilik
          <input id="password" name="password" type="password" autocomplete="current-password" minlength="16" required autofocus>
        </label>
        <button type="submit" disabled>Buka kantor</button>
        <div id="message" role="status" aria-live="polite"></div>
      </form>
    </main>
    <script>
      const loginButton = document.querySelector("#login button");
      const message = document.querySelector("#message");
      async function clearPreviousOfflineCopy() {
        if ("serviceWorker" in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations.map((registration) => registration.unregister()));
        }
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter((key) => key.startsWith("ai-empire-4d-shell-")).map((key) => caches.delete(key)));
        }
      }
      clearPreviousOfflineCopy().then(() => {
        loginButton.disabled = false;
      }).catch((error) => {
        message.textContent = "Gagal menghapus salinan offline lama. Muat ulang halaman sebelum masuk.";
        console.error("Private-site cache cleanup failed:", error);
      });
      document.querySelector("#login").addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button");
        button.disabled = true;
        message.textContent = "Memeriksa kata sandi…";
        try {
          const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ password: new FormData(form).get("password") }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Tidak dapat masuk.");
          window.location.assign(result.redirect || "/");
        } catch (error) {
          message.textContent = error.message;
          button.disabled = false;
        }
      });
    </script>
  </body>
</html>`;
}

function getProvider(provider) {
  if (provider === "youtube") {
    return {
      name: "YouTube",
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URI,
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      scopes: ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"],
    };
  }
  if (provider === "tiktok") {
    return {
      name: "TikTok",
      clientId: process.env.TIKTOK_CLIENT_KEY,
      clientSecret: process.env.TIKTOK_CLIENT_SECRET,
      redirectUri: process.env.TIKTOK_REDIRECT_URI,
      authorizeUrl: "https://www.tiktok.com/v2/auth/authorize/",
      tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
      scopes: ["user.info.basic", "video.publish", "video.upload"],
    };
  }
  return null;
}

function configuredProviders() {
  return {
    youtube: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REDIRECT_URI),
    tiktok: Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET && process.env.TIKTOK_REDIRECT_URI),
  };
}

function contentModelConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

async function providerJson(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
  const body = await response.text();
  let value;
  try {
    value = body ? JSON.parse(body) : {};
  } catch {
    throw new Error("Penyedia mengirim respons yang tidak dapat dibaca.");
  }
  if (!response.ok || (value.error?.code && value.error.code !== "ok")) {
    const detail = value.error_description || value.error?.message || value.message || value.error?.code || value.error || `HTTP ${response.status}`;
    throw new Error(`Permintaan ke penyedia gagal: ${String(detail).slice(0, 300)}`);
  }
  return { response, value };
}

async function tokenRequest(provider, form) {
  const { value } = await providerJson(provider.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form),
  });
  if (!value.access_token) throw new Error("Penyedia tidak mengembalikan access token.");
  return value;
}

async function connectedIdentity(provider, token) {
  if (provider === "youtube") {
    const { value } = await providerJson("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const channel = value.items?.[0];
    if (!channel) throw new Error("Tidak ada channel YouTube pada akun yang dipilih.");
    return { id: channel.id, name: channel.snippet?.title || "YouTube" };
  }
  const { value } = await providerJson("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name", {
    headers: { Authorization: `Bearer ${token}` },
  });
  const user = value.data?.user;
  if (!user) throw new Error("TikTok tidak mengembalikan profil akun.");
  return { id: user.open_id, name: user.display_name || "TikTok" };
}

async function refreshAccessToken(providerName, connection) {
  if (connection.expiresAt > Date.now() + 60_000) return connection.accessToken;
  const provider = getProvider(providerName);
  if (!connection.refreshToken) throw new Error(`Token ${provider.name} kedaluwarsa. Tautkan ulang akun.`);
  const form = providerName === "youtube"
    ? {
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        refresh_token: connection.refreshToken,
        grant_type: "refresh_token",
      }
    : {
        client_key: provider.clientId,
        client_secret: provider.clientSecret,
        refresh_token: connection.refreshToken,
        grant_type: "refresh_token",
      };
  const refreshed = await tokenRequest(provider, form);
  connection.accessToken = refreshed.access_token;
  connection.expiresAt = Date.now() + (Number(refreshed.expires_in) || 3600) * 1000;
  if (refreshed.refresh_token) connection.refreshToken = refreshed.refresh_token;
  const connections = readConnections();
  connections[providerName] = connection;
  saveConnections(connections);
  return connection.accessToken;
}

function safeRedirectPath() {
  const path = process.env.PUBLIC_BASE_PATH || "/";
  return path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

function cleanText(value, maxLength) {
  const text = String(value || "").trim();
  if (text.length > maxLength) {
    throw Object.assign(new Error(`Teks melebihi batas ${maxLength} karakter.`), { status: 400 });
  }
  return text;
}

function contentProviderUrl() {
  const rawUrl = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error("AI_API_URL harus berupa URL yang valid."), { status: 503 });
  }
  if (url.username || url.password || url.hash) {
    throw Object.assign(new Error("AI_API_URL tidak boleh berisi kredensial atau fragmen."), { status: 503 });
  }
  const localTestHost = process.env.NODE_ENV === "test"
    && ["127.0.0.1", "::1", "localhost"].includes(url.hostname);
  if (url.protocol !== "https:" && !localTestHost) {
    throw Object.assign(new Error("AI_API_URL harus menggunakan HTTPS."), { status: 503 });
  }
  return url;
}

async function generateContent(body) {
  if (!contentModelConfigured()) {
    throw Object.assign(new Error("AI belum dihubungkan. Atur AI_API_KEY dan AI_MODEL pada server."), { status: 503 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw Object.assign(new Error("Permintaan draf konten tidak valid."), { status: 400 });
  }
  const topic = cleanText(body.topic, 1000);
  const platform = cleanText(body.platform, 24);
  const format = cleanText(body.format, 40);
  const tone = cleanText(body.tone, 80);
  if (!topic) throw Object.assign(new Error("Topik konten wajib diisi."), { status: 400 });
  if (!["youtube", "tiktok", "instagram", "blog"].includes(platform)) {
    throw Object.assign(new Error("Pilih platform konten yang tersedia."), { status: 400 });
  }
  if (!["short-video", "long-video", "carousel", "article"].includes(format)) {
    throw Object.assign(new Error("Pilih format konten yang tersedia."), { status: 400 });
  }
  if (!tone) throw Object.assign(new Error("Gaya bahasa wajib diisi."), { status: 400 });

  const response = await fetch(contentProviderUrl(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      temperature: 0.6,
      max_tokens: 1400,
      messages: [
        {
          role: "system",
          content: "Kamu adalah studio produksi konten. Buat materi baru dan original berbahasa Indonesia. Jangan menyalin atau melanjutkan karya berhak cipta, dan jangan meniru gaya kreator tertentu. Jangan mengarang fakta, statistik, kutipan, atau sumber. Berikan hasil sebagai JSON valid saja dengan kunci title, caption, script, visualBrief, hashtags (array string). Naskah harus cocok dengan format; untuk article gunakan naskah artikel, bukan dialog. Hindari klaim pasti atau nasihat berisiko tanpa sumber.",
        },
        {
          role: "user",
          content: `Buat konten untuk topik: ${topic}\nPlatform: ${platform}\nFormat: ${format}\nGaya bahasa: ${tone}\nJangan menerbitkan atau menghubungi platform mana pun.`,
        },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("AI content provider failed:", response.status);
    throw Object.assign(new Error("Penyedia AI gagal membuat konten. Periksa konfigurasi dan kuota API."), { status: 502 });
  }
  const raw = result?.choices?.[0]?.message?.content;
  if (typeof raw !== "string" || !raw.trim()) {
    throw Object.assign(new Error("Penyedia AI tidak mengembalikan konten yang dapat dibaca."), { status: 502 });
  }
  let content;
  try {
    content = JSON.parse(raw);
  } catch {
    throw Object.assign(new Error("Penyedia AI mengembalikan format konten yang tidak valid."), { status: 502 });
  }
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    throw Object.assign(new Error("Penyedia AI mengembalikan struktur konten yang tidak valid."), { status: 502 });
  }
  const hashtags = Array.isArray(content.hashtags)
    ? content.hashtags.slice(0, 12).map((tag) => cleanText(tag, 60)).filter(Boolean)
    : [];
  const generated = {
    title: cleanText(content.title, 150),
    caption: cleanText(content.caption, 2000),
    script: cleanText(content.script, 5000),
    visualBrief: cleanText(content.visualBrief, 1000),
    hashtags,
  };
  if (!generated.title || !generated.script) {
    throw Object.assign(new Error("Hasil AI tidak memiliki judul atau naskah."), { status: 502 });
  }
  return { generated, platform, format };
}

async function readVideo(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxUploadBytes) throw Object.assign(new Error("Ukuran video maksimum 64 MB."), { status: 413 });
    chunks.push(chunk);
  }
  if (!size) throw Object.assign(new Error("Pilih file video sebelum mengirim."), { status: 400 });
  if (!/^video\/mp4(?:\s*;|$)/i.test(request.headers["content-type"] || "")) {
    throw Object.assign(new Error("Unggahan saat ini menerima video MP4."), { status: 415 });
  }
  return Buffer.concat(chunks, size);
}

async function publishYouTube(connection, video, title, description, visibility) {
  const token = await refreshAccessToken("youtube", connection);
  const metadata = {
    snippet: { title, description, categoryId: "22" },
    status: { privacyStatus: visibility, selfDeclaredMadeForKids: false },
  };
  const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Length": String(video.length),
      "X-Upload-Content-Type": "video/mp4",
    },
    body: JSON.stringify(metadata),
    signal: AbortSignal.timeout(30000),
  });
  if (!init.ok) {
    const body = await init.text();
    throw new Error(`YouTube gagal menyiapkan unggahan: ${body.slice(0, 300)}`);
  }
  const uploadUrl = init.headers.get("location");
  if (!uploadUrl || new URL(uploadUrl).hostname !== "www.googleapis.com") {
    throw new Error("YouTube tidak memberikan alamat unggah yang valid.");
  }
  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "video/mp4", "Content-Length": String(video.length) },
    body: video,
    signal: AbortSignal.timeout(120000),
  });
  const result = await upload.json().catch(() => ({}));
  if (!upload.ok) throw new Error(result.error?.message || `Unggahan YouTube gagal (HTTP ${upload.status}).`);
  return { id: result.id, url: result.id ? `https://youtu.be/${result.id}` : null, status: result.status?.uploadStatus || "uploaded" };
}

async function publishTikTok(connection, video, title, visibility) {
  const token = await refreshAccessToken("tiktok", connection);
  const creatorResponse = await providerJson("https://open.tiktokapis.com/v2/post/publish/creator_info/query/", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
    body: "{}",
  });
  const allowed = creatorResponse.value.data?.privacy_level_options || [];
  if (!allowed.includes(visibility)) {
    throw new Error("Pengaturan privasi ini tidak tersedia pada akun TikTok.");
  }
  const chunkSize = video.length;
  const init = await providerJson("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({
      post_info: { title, privacy_level: visibility, disable_comment: false, disable_duet: false, disable_stitch: false },
      source_info: { source: "FILE_UPLOAD", video_size: video.length, chunk_size: chunkSize, total_chunk_count: 1 },
    }),
  });
  const uploadUrl = init.value.data?.upload_url;
  const publishId = init.value.data?.publish_id;
  if (!uploadUrl || !publishId) throw new Error("TikTok tidak memberikan tujuan unggah.");
  const url = new URL(uploadUrl);
  const trustedHost = url.hostname === "tiktok.com" || url.hostname.endsWith(".tiktok.com")
    || url.hostname === "tiktokapis.com" || url.hostname.endsWith(".tiktokapis.com");
  if (url.protocol !== "https:" || !trustedHost) {
    throw new Error("TikTok memberikan alamat unggah yang tidak valid.");
  }
  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(video.length),
      "Content-Range": `bytes 0-${video.length - 1}/${video.length}`,
    },
    body: video,
    signal: AbortSignal.timeout(120000),
  });
  if (!upload.ok) throw new Error(`Unggahan video TikTok gagal (HTTP ${upload.status}).`);
  return { id: publishId, url: null, status: "processing" };
}

async function handle(request, response) {
  const requestUrl = new URL(request.url, "http://localhost");
  let path = decodeURIComponent(requestUrl.pathname);
  const pagesPrefix = "/ai-empire-4d-web";
  if (path === pagesPrefix || path.startsWith(`${pagesPrefix}/`)) path = path.slice(pagesPrefix.length) || "/";

  if (path === "/api/login" && request.method === "POST") {
    const address = request.socket.remoteAddress || "unknown";
    const attempt = loginAttempts.get(address) || { count: 0, resetAt: Date.now() + 15 * 60_000 };
    if (attempt.resetAt < Date.now()) {
      attempt.count = 0;
      attempt.resetAt = Date.now() + 15 * 60_000;
    }
    if (attempt.count >= 8) return json(response, 429, { error: "Terlalu banyak percobaan masuk. Coba lagi nanti." });
    const body = await readJson(request);
    const expected = createHash("sha256").update(process.env.ADMIN_PASSWORD || "").digest();
    const actual = createHash("sha256").update(String(body.password || "")).digest();
    if (!timingSafeEqual(expected, actual)) {
      attempt.count += 1;
      loginAttempts.set(address, attempt);
      return json(response, 401, { error: "Kata sandi pemilik tidak cocok." });
    }
    loginAttempts.delete(address);
    const value = sign({ owner: true, expiresAt: Date.now() + 12 * 60 * 60_000 });
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return json(response, 200, { authenticated: true, redirect: safeRedirectPath() }, {
      "Set-Cookie": `${sessionCookie}=${value}; HttpOnly; SameSite=Lax; Path=/${secure}`,
    });
  }

  if (path === "/favicon.ico" && request.method === "GET") {
    response.writeHead(200, {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    });
    return response.end("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"14\" fill=\"#07110e\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" fill=\"#b6ff45\" font-size=\"29\" font-family=\"Arial\" font-weight=\"700\">4D</text></svg>");
  }

  if (path === "/login" && request.method === "GET" && verifySession(request)) {
    response.writeHead(302, { Location: safeRedirectPath(), "Cache-Control": "no-store" });
    return response.end();
  }

  if (!verifySession(request)) {
    if (request.method === "GET" && (path === "/" || path === "/index.html" || path === "/login")) {
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
      });
      return response.end(loginPage());
    }
    return json(response, 401, { error: "Masuk sebagai pemilik terlebih dahulu." });
  }

  if (path === "/api/status" && request.method === "GET") {
    const connected = readConnections();
    return json(response, 200, {
      authenticated: true,
      providers: configuredProviders(),
      contentGeneration: contentModelConfigured(),
      accounts: {
        youtube: connected.youtube
          ? { connected: true, name: connected.youtube.identity.name }
          : { connected: false },
        tiktok: connected.tiktok
          ? { connected: true, name: connected.tiktok.identity.name }
          : { connected: false },
      },
    });
  }

  if (path === "/api/content/generate" && request.method === "POST") {
    const address = request.socket.remoteAddress || "unknown";
    const attempt = contentAttempts.get(address) || { count: 0, resetAt: Date.now() + 60 * 60_000 };
    if (attempt.resetAt < Date.now()) {
      attempt.count = 0;
      attempt.resetAt = Date.now() + 60 * 60_000;
    }
    if (attempt.count >= 20) {
      return json(response, 429, { error: "Batas 20 pembuatan konten per jam tercapai. Coba lagi nanti." });
    }
    attempt.count += 1;
    contentAttempts.set(address, attempt);
    const body = await readJson(request);
    const { generated, platform, format } = await generateContent(body);
    const report = {
      id: randomBytes(12).toString("hex"),
      name: "Content Studio AI",
      role: "Produksi konten",
      summary: `Draf ${platform} (${format}) siap ditinjau pemilik.`,
      content: generated,
      submittedAt: new Date().toISOString(),
    };
    const reports = readReports();
    reports.push(report);
    saveReports(reports.slice(-1000));
    return json(response, 201, { content: generated, report });
  }

  if (path === "/api/reports" && request.method === "GET") {
    return json(response, 200, { reports: readReports().slice(-100).reverse() });
  }

  if (path === "/api/reports" && request.method === "POST") {
    const body = await readJson(request);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json(response, 400, { error: "Format laporan tidak valid." });
    }
    const name = cleanText(body.name, 60);
    const role = cleanText(body.role, 100);
    const summary = cleanText(body.summary, 1000);
    if (!name || !role || !summary) {
      return json(response, 400, { error: "Nama, peran, dan ringkasan laporan wajib diisi." });
    }
    const report = { id: randomBytes(12).toString("hex"), name, role, summary, submittedAt: new Date().toISOString() };
    const reports = readReports();
    reports.push(report);
    saveReports(reports.slice(-1000));
    return json(response, 201, { report });
  }

  if (path === "/api/logout" && request.method === "POST") {
    return json(response, 200, { authenticated: false }, {
      "Set-Cookie": `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
    });
  }

  const oauthStart = path.match(/^\/api\/oauth\/(youtube|tiktok)\/start$/);
  if (oauthStart && request.method === "GET") {
    if (!requireOwner(request, response)) return;
    const providerName = oauthStart[1];
    const provider = getProvider(providerName);
    if (!provider.clientId || !provider.clientSecret || !provider.redirectUri) {
      return json(response, 503, { error: `${provider.name}: konfigurasi aplikasi OAuth belum tersedia di server.` });
    }
    const state = randomBytes(32).toString("base64url");
    for (const [key, entry] of oauthStates) {
      if (entry.expiresAt < Date.now()) oauthStates.delete(key);
    }
    if (oauthStates.size >= 20) return json(response, 429, { error: "Terlalu banyak proses OAuth aktif. Coba lagi sebentar." });
    const verifier = randomBytes(32).toString("base64url");
    oauthStates.set(state, { providerName, verifier, expiresAt: Date.now() + 10 * 60_000 });
    const url = new URL(provider.authorizeUrl);
    url.searchParams.set(providerName === "tiktok" ? "client_key" : "client_id", provider.clientId);
    url.searchParams.set("redirect_uri", provider.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", provider.scopes.join(providerName === "tiktok" ? "," : " "));
    url.searchParams.set("state", state);
    url.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
    url.searchParams.set("code_challenge_method", "S256");
    if (providerName === "youtube") {
      url.searchParams.set("access_type", "offline");
      url.searchParams.set("prompt", "consent");
      url.searchParams.set("include_granted_scopes", "true");
    }
    response.writeHead(302, { Location: url.toString(), "Cache-Control": "no-store" });
    return response.end();
  }

  const oauthCallback = path.match(/^\/api\/oauth\/(youtube|tiktok)\/callback$/);
  if (oauthCallback && request.method === "GET") {
    const providerName = oauthCallback[1];
    const state = requestUrl.searchParams.get("state");
    const attempt = state && oauthStates.get(state);
    if (!attempt || attempt.providerName !== providerName || attempt.expiresAt < Date.now()) {
      return json(response, 400, { error: "OAuth state tidak valid atau kedaluwarsa. Mulai tautkan akun lagi." });
    }
    oauthStates.delete(state);
    const provider = getProvider(providerName);
    const code = requestUrl.searchParams.get("code");
    if (!code || requestUrl.searchParams.has("error")) {
      response.writeHead(302, { Location: `${safeRedirectPath()}?connection=cancelled` });
      return response.end();
    }
    try {
      const form = providerName === "youtube"
        ? {
            code,
            client_id: provider.clientId,
            client_secret: provider.clientSecret,
            redirect_uri: provider.redirectUri,
            grant_type: "authorization_code",
            code_verifier: attempt.verifier,
          }
        : {
            code,
            client_key: provider.clientId,
            client_secret: provider.clientSecret,
            redirect_uri: provider.redirectUri,
            grant_type: "authorization_code",
            code_verifier: attempt.verifier,
          };
      const token = await tokenRequest(provider, form);
      const identity = await connectedIdentity(providerName, token.access_token);
      const connections = readConnections();
      connections[providerName] = {
        accessToken: token.access_token,
        refreshToken: token.refresh_token || connections[providerName]?.refreshToken || null,
        expiresAt: Date.now() + (Number(token.expires_in) || 3600) * 1000,
        identity,
      };
      saveConnections(connections);
      response.writeHead(302, { Location: `${safeRedirectPath()}?connection=${providerName}-connected`, "Cache-Control": "no-store" });
      return response.end();
    } catch (error) {
      console.error(`OAuth ${providerName} failed:`, error.message);
      response.writeHead(302, { Location: `${safeRedirectPath()}?connection=failed`, "Cache-Control": "no-store" });
      return response.end();
    }
  }

  const publish = path.match(/^\/api\/publish\/(youtube|tiktok)$/);
  if (publish && request.method === "POST") {
    if (!requireOwner(request, response)) return;
    if (request.headers["x-ai-empire-owner-approved"] !== "true") {
      return json(response, 403, { error: "Terbitkan hanya setelah pemilik menyetujui konten." });
    }
    const providerName = publish[1];
    const connections = readConnections();
    const connection = connections[providerName];
    if (!connection) return json(response, 409, { error: "Akun belum ditautkan." });
    const title = cleanText(requestUrl.searchParams.get("title"), 100);
    const description = cleanText(requestUrl.searchParams.get("description"), 4000);
    const visibility = cleanText(requestUrl.searchParams.get("visibility"), 32);
    const validVisibility = providerName === "youtube"
      ? ["public", "unlisted", "private"].includes(visibility)
      : ["PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "SELF_ONLY"].includes(visibility);
    if (!title || !validVisibility) return json(response, 400, { error: "Judul dan pilihan privasi yang valid wajib diisi." });
    const video = await readVideo(request);
    const result = providerName === "youtube"
      ? await publishYouTube(connection, video, title, description, visibility)
      : await publishTikTok(connection, video, title, visibility);
    return json(response, 200, { provider: providerName, ...result });
  }

  if (path.startsWith("/api/")) return json(response, 404, { error: "API tidak ditemukan." });

  let relative = path;
  const basePath = safeRedirectPath();
  if (basePath !== "/" && relative.startsWith(basePath)) relative = relative.slice(basePath.length - 1);
  if (relative === "/" || relative === "") relative = "/index.html";
  if (relative.split("/").some((part) => part.startsWith("."))) {
    return json(response, 404, { error: "File tidak ditemukan." });
  }
  const file = resolve(root, `.${relative}`);
  if (file !== root && !file.startsWith(`${root}${sep}`)) return json(response, 403, { error: "Forbidden." });
  if (file === dataDir || file.startsWith(`${dataDir}${sep}`)) {
    return json(response, 404, { error: "File tidak ditemukan." });
  }
  if (!existsSync(file)) return json(response, 404, { error: "File tidak ditemukan." });
  const type = mimeTypes[extname(file)] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Cache-Control": "no-store, private",
  });
  createReadStream(file).pipe(response);
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 32_000) throw Object.assign(new Error("JSON request terlalu besar."), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw Object.assign(new Error("JSON request tidak valid."), { status: 400 });
  }
}

export function createApp() {
  return createServer((request, response) => {
    handle(request, response).catch((error) => {
      if (response.headersSent) return response.destroy();
      if (error.status) return json(response, error.status, { error: error.message });
      console.error("Request failed:", error.message);
      return json(response, 500, { error: "Terjadi kesalahan server. Coba lagi nanti." });
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  configuration();
  const server = createApp();
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || "127.0.0.1";
  server.listen(port, host, () => console.log(`AI Empire 4D listening on ${host}:${port}`));
}
