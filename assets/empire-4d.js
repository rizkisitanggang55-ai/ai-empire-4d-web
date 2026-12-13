const levels = [
  { id: "roof", label: "Atap", name: "Roof & Energi", description: "Panel surya, antena sistem, dan pusat konektivitas.", team: "Infrastruktur AI" },
  { id: "7", label: "Lantai 7", name: "AI Brain Center", description: "Orkestrasi model, memori perusahaan, dan kontrol kualitas.", team: "Otomatisasi · Pemeriksa Kualitas" },
  { id: "6", label: "Lantai 6", name: "Analitik & Riset", description: "Riset pasar, analisis bisnis, dan pembacaan performa.", team: "Peneliti Pasar · Analis Bisnis" },
  { id: "5", label: "Lantai 5", name: "Media & Publikasi", description: "Ruang produksi konten, video, dan kanal sosial.", team: "YouTube · TikTok · Video" },
  { id: "4", label: "Lantai 4", name: "Manajemen", description: "Ruang pemilik, sekretaris, dan bendahara untuk mencatat hasil kerja.", team: "BOS · Sekretaris · Bendahara" },
  { id: "3", label: "Lantai 3", name: "Studio Kreatif", description: "Studio naskah, ilustrasi, animasi, dan desain.", team: "Penulis · Desainer · Animator" },
  { id: "2", label: "Lantai 2", name: "Produk & Digital", description: "Pengembangan website, ebook, dan aset bisnis digital.", team: "Website · Produk Digital" },
  { id: "1", label: "Lantai 1", name: "Operasional", description: "Meja kerja karyawan, riset produk, afiliasi, dan layanan pelanggan.", team: "Operasional · Customer Service" },
  { id: "0", label: "Dasar", name: "Lobby & Command", description: "Penerimaan tugas dan pusat kendali pemilik.", team: "Owner Center" },
];

const api = (path) => fetch(path, { credentials: "same-origin", headers: { Accept: "application/json" } });
let state = { available: false, authenticated: false, providers: {}, accounts: {} };
let overlay;
let launchButton;
let selectedLevel = "4";

function svgEscape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function buildBuilding() {
  const layerMarkup = levels.map((level, index) => {
    const y = 33 + index * 30;
    const selected = level.id === selectedLevel ? " selected" : "";
    return `<g class="empire-level${selected}" data-level="${level.id}" role="button" tabindex="0" aria-label="Pilih ${level.label}">
      <polygon points="85,${y + 22} 229,${y + 22} 287,${y + 2} 143,${y + 2}"/>
      <path d="M106,${y + 16}h110m-103-6h109m-96-6h108" fill="none" stroke="#477753" stroke-width="1"/>
      <text x="287" y="${y + 15}">${svgEscape(level.label)}</text>
      <path d="M143,${y + 2}v-5l58-20h144v5l-58 20" fill="#10251a" stroke="#416c4d" stroke-width="1"/>
    </g>`;
  }).join("");
  return `<svg class="empire-building" viewBox="0 0 390 315" role="img" aria-label="Bangunan AI Empire dengan tujuh lantai, dasar, dan atap">
    <defs><linearGradient id="empireCore" x1="0" x2="1"><stop stop-color="#75efc9" stop-opacity=".08"/><stop offset="1" stop-color="#a9ff1f" stop-opacity=".2"/></linearGradient></defs>
    <path d="M143 14h144v270H143z" fill="url(#empireCore)" stroke="#4d8060" stroke-dasharray="3 5"/>
    <path d="M152 14v270m126-270v270" stroke="#508063" stroke-opacity=".6"/>
    ${layerMarkup}
    <path d="M85 292h202m-184 5h165" stroke="#5c8b54" stroke-width="2"/>
    <circle cx="221" cy="8" r="3" fill="#b6ff45"/><path d="M221 8V0" stroke="#b6ff45"/>
  </svg>`;
}

function floorPlanMarkup(level) {
  return `<svg class="empire-floor-plan" viewBox="0 0 180 92" role="img" aria-label="Denah ${svgEscape(level.name)}">
    <rect x="4" y="4" width="172" height="84" rx="4" fill="#0c1a13" stroke="#486c4e" stroke-width="2"/>
    <path d="M4 37h55V4m0 33v51m0-31h48V37m0 0h69M107 37v51m0-30h69M30 37v51M4 62h26m102-25v51" fill="none" stroke="#6b9b69" stroke-width="1.5"/>
    <path d="M12 12h35v17H12zm54 0h31v17H66zm50 0h50v17h-50zm-44 42h26v25H66zm49 0h49v25h-49z" fill="#163325" stroke="#34583a"/>
    <circle cx="52" cy="48" r="4" fill="#b6ff45"/><circle cx="52" cy="61" r="4" fill="#62e5db"/>
    <text x="12" y="25" fill="#cfe4c8" font-size="6">RUANG KERJA</text><text x="118" y="24" fill="#cfe4c8" font-size="6">STUDIO</text>
  </svg>`;
}

function selectedFloor() {
  return levels.find((level) => level.id === selectedLevel) || levels[4];
}

function setNotice(text, type = "") {
  const node = overlay?.querySelector("[data-notice]");
  if (!node) return;
  node.textContent = text;
  node.className = `empire-status${type ? ` ${type}` : ""}`;
  node.hidden = !text;
}

function renderFloor() {
  const floor = selectedFloor();
  const building = overlay.querySelector("[data-building]");
  const detail = overlay.querySelector("[data-floor-detail]");
  building.innerHTML = buildBuilding();
  detail.innerHTML = `<span class="empire-badge">${svgEscape(floor.label)}</span>
    <h3>${svgEscape(floor.name)}</h3>
    <p>${svgEscape(floor.description)}</p>
    <div class="empire-note">${svgEscape(floor.team)}</div>
    ${floorPlanMarkup(floor)}`;
  building.querySelectorAll("[data-level]").forEach((layer) => {
    const select = () => {
      selectedLevel = layer.dataset.level;
      renderFloor();
    };
    layer.addEventListener("click", select);
    layer.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    });
  });
}

function renderAccounts() {
  const health = overlay.querySelector("[data-health]");
  health.textContent = state.available ? "SERVER ONLINE" : "BACKEND BELUM AKTIF";
  health.classList.toggle("offline", !state.available);
  for (const provider of ["youtube", "tiktok"]) {
    const item = overlay.querySelector(`[data-provider="${provider}"]`);
    const account = state.accounts?.[provider];
    const available = state.providers?.[provider];
    item.querySelector(".empire-provider-status").textContent = account?.connected
      ? account.name
        ? `Terhubung sebagai ${account.name}`
        : "Akun tertaut · masuk untuk melihat detail"
      : available
        ? "Belum ditautkan"
        : "OAuth belum dikonfigurasi di backend";
    const button = item.querySelector("[data-connect]");
    button.textContent = account?.connected ? "Tautkan ulang" : "Hubungkan";
    button.disabled = !state.authenticated || !available;
  }
  overlay.querySelector("[data-login]").hidden = state.authenticated;
  overlay.querySelector("[data-logout]").hidden = !state.authenticated;
  overlay.querySelector("[data-upload-form]").hidden = !state.authenticated;
  overlay.querySelector("[data-login-status]").textContent = state.authenticated
    ? "Pemilik masuk · kredensial OAuth disimpan terenkripsi di server."
    : state.available
      ? "Masuk sebagai pemilik untuk menautkan akun dan menerbitkan konten."
      : "Backend belum terpasang. Hubungkan server OAuth sebelum menautkan akun.";
  overlay.querySelector("[data-login-status]").classList.toggle("warn", !state.available);
}

async function refreshStatus() {
  try {
    const response = await api("/api/status");
    if (!response.ok) throw new Error("Status backend tidak tersedia.");
    state = { ...await response.json(), available: true };
    renderAccounts();
  } catch {
    state = { available: false, authenticated: false, providers: {}, accounts: {} };
    if (overlay) renderAccounts();
  }
}

function openOverlay() {
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "empire-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "empire-dialog-title");
    overlay.innerHTML = `
      <div class="empire-shell">
        <header class="empire-top">
          <div class="empire-brand">
            <div class="empire-mark">4D</div>
            <div><div class="empire-kicker">AI EMPIRE · OPERATIONS CENTER</div><h1 class="empire-title" id="empire-dialog-title">Kendali 4D & Publikasi</h1></div>
          </div>
          <div class="empire-top-actions"><div class="empire-health"><span class="empire-dot"></span><span data-health>PEMERIKSAAN BACKEND</span></div><button class="empire-close" data-close aria-label="Tutup pusat kendali">Tutup</button></div>
        </header>
        <div class="empire-grid">
          <section class="empire-card" aria-label="Peta gedung AI Empire">
            <div class="empire-card-head"><div><h2>Gedung Operasional 4D</h2><p>Eksplorasi vertikal · pilih lantai untuk melihat denah tim</p></div><span class="empire-badge">7 LANTAI + ATAP</span></div>
            <div class="empire-building-wrap"><div data-building></div><div class="empire-floor-detail" data-floor-detail></div></div>
          </section>
          <div class="empire-side">
            <section class="empire-card">
              <div class="empire-card-head"><div><h2>Akun Publikasi</h2><p>OAuth resmi · tanpa membagikan kata sandi platform</p></div><span class="empire-badge">AMAN</span></div>
              <div class="empire-card-body">
                <p class="empire-status warn" data-login-status></p>
                <form class="empire-form" data-login>
                  <label>Kata sandi pemilik server<input type="password" name="password" autocomplete="current-password" minlength="16" required placeholder="Diatur pada konfigurasi server"></label>
                  <button class="empire-button primary" type="submit">Masuk sebagai pemilik</button>
                </form>
                <div data-accounts>
                  <div class="empire-provider" data-provider="youtube"><div><div class="empire-provider-name">YouTube</div><div class="empire-provider-status"></div></div><button class="empire-button" data-connect type="button">Hubungkan</button></div>
                  <div class="empire-provider" data-provider="tiktok"><div><div class="empire-provider-name">TikTok</div><div class="empire-provider-status"></div></div><button class="empire-button" data-connect type="button">Hubungkan</button></div>
                </div>
                <button class="empire-button danger" data-logout type="button" hidden>Keluar dari sesi pemilik</button>
                <p class="empire-foot">Akses meminta izin publikasi resmi. Token akun disimpan terenkripsi di backend; jangan kirim PIN atau OTP kepada AI.</p>
              </div>
            </section>
            <section class="empire-card">
              <div class="empire-card-head"><div><h2>Publikasikan Konten</h2><p>Unggah video dari perangkat Android atau komputer</p></div></div>
              <div class="empire-card-body">
                <div class="empire-status" data-notice hidden role="status" aria-live="polite"></div>
                <form class="empire-form" data-upload-form hidden>
                  <label>Judul<input name="title" maxlength="100" required placeholder="Judul konten"></label>
                  <label>Deskripsi<textarea name="description" maxlength="4000" placeholder="Keterangan untuk platform"></textarea></label>
                  <label>File video · MP4, maksimum 64 MB<input name="video" type="file" accept="video/mp4" required></label>
                  <label>Privasi publikasi
                    <select name="visibility"><option value="private">YouTube · Privat</option><option value="unlisted">YouTube · Tidak publik</option><option value="public">YouTube · Publik</option></select>
                    <select name="tiktokVisibility" aria-label="Privasi TikTok"><option value="SELF_ONLY">TikTok · Hanya saya</option><option value="MUTUAL_FOLLOW_FRIENDS">TikTok · Teman</option><option value="PUBLIC_TO_EVERYONE">TikTok · Publik</option></select>
                  </label>
                  <div class="empire-platforms">
                    <label class="empire-check"><input type="checkbox" name="youtube" checked> YouTube</label>
                    <label class="empire-check"><input type="checkbox" name="tiktok"> TikTok</label>
                  </div>
                  <label class="empire-check"><input type="checkbox" name="approval" required> Saya menyetujui publikasi konten ini ke akun yang dipilih.</label>
                  <button class="empire-button primary" type="submit">Unggah & terbitkan</button>
                </form>
                <p class="empire-foot">Tindakan publik baru berjalan setelah Anda menekan tombol terbitkan. TikTok/YouTube dapat membatasi akun berdasarkan izin aplikasi dan kebijakan platform.</p>
              </div>
            </section>
          </div>
        </div>
      </div>`;
    document.body.append(overlay);
    renderFloor();
    bindOverlay();
  }
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
  launchButton?.setAttribute("aria-expanded", "true");
  overlay.querySelector("[data-close]").focus();
  refreshStatus();
}

function closeOverlay() {
  if (!overlay) return;
  overlay.hidden = true;
  document.body.style.overflow = "";
  launchButton?.setAttribute("aria-expanded", "false");
  launchButton?.focus();
}

async function bindOverlay() {
  overlay.querySelector("[data-close]").addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeOverlay();
  });
  overlay.querySelector("[data-login]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const password = new FormData(form).get("password");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal masuk.");
      form.reset();
      setNotice("");
      await refreshStatus();
    } catch (error) {
      setNotice(error.message, "error");
    }
  });
  overlay.querySelectorAll("[data-connect]").forEach((button) => {
    button.addEventListener("click", () => {
      const provider = button.closest("[data-provider]").dataset.provider;
      window.location.assign(`/api/oauth/${provider}/start`);
    });
  });
  overlay.querySelector("[data-logout]").addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
    await refreshStatus();
  });
  overlay.querySelector("[data-upload-form]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const file = values.get("video");
    const providers = ["youtube", "tiktok"].filter((provider) => values.get(provider));
    if (!file?.size || !providers.length) return setNotice("Pilih video dan setidaknya satu platform.", "error");
    if (file.size > 64 * 1024 * 1024) return setNotice("Ukuran file maksimum 64 MB.", "error");
    for (const provider of providers) {
      if (!state.accounts?.[provider]?.connected) return setNotice(`Tautkan akun ${provider} sebelum menerbitkan.`, "error");
    }
    if (!values.get("approval")) return setNotice("Persetujuan pemilik diperlukan sebelum publikasi.", "error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    setNotice("Mengunggah video. Jangan tutup halaman sampai proses selesai.");
    const results = [];
    try {
      const failures = [];
      for (const provider of providers) {
        try {
          const visibility = provider === "youtube" ? values.get("visibility") : values.get("tiktokVisibility");
          const query = new URLSearchParams({
            title: values.get("title"),
            description: values.get("description"),
            visibility,
          });
          const response = await fetch(`/api/publish/${provider}?${query}`, {
            method: "POST",
            credentials: "same-origin",
            headers: {
              "Content-Type": file.type || "video/mp4",
              "X-AI-Empire-Owner-Approved": "true",
            },
            body: file,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "gagal menerbitkan");
          results.push(`${provider}: ${result.url || `ID ${result.id}`} (${result.status})`);
        } catch (error) {
          failures.push(`${provider}: ${error.message}`);
        }
      }
      if (failures.length && results.length) {
        setNotice(`Terbit sebagian: ${results.join(" · ")}. Gagal: ${failures.join(" · ")}`, "warn");
      } else if (failures.length) {
        setNotice(`Gagal: ${failures.join(" · ")}`, "error");
      } else {
        setNotice(`Berhasil: ${results.join(" · ")}`);
        form.reset();
      }
    } catch (error) {
      setNotice(error.message, "error");
    } finally {
      button.disabled = false;
    }
  });
}

function addLauncher() {
  if (!document.body || launchButton?.isConnected) return;
  const header = document.querySelector("#root header");
  if (!header) return;
  launchButton = document.createElement("button");
  launchButton.type = "button";
  launchButton.className = "empire-open";
  launchButton.innerHTML = `<span aria-hidden="true">◈</span><span>4D Control</span>`;
  launchButton.setAttribute("aria-label", "Buka AI Empire 4D Control Center");
  launchButton.setAttribute("aria-haspopup", "dialog");
  launchButton.setAttribute("aria-expanded", "false");
  launchButton.addEventListener("click", openOverlay);
  header.querySelector(":scope > div:last-child")?.append(launchButton);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && overlay && !overlay.hidden) closeOverlay();
});

const observer = new MutationObserver(addLauncher);
observer.observe(document.body, { childList: true, subtree: true });
addLauncher();

if (new URLSearchParams(location.search).has("connection")) {
  const result = new URLSearchParams(location.search).get("connection");
  if (result === "youtube-connected" || result === "tiktok-connected") {
    window.history.replaceState({}, "", location.pathname);
    window.setTimeout(openOverlay, 300);
  }
}

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}
