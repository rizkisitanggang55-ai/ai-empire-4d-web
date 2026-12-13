const levels = [
  { id: "roof", label: "Atap", name: "Neural Spine · Atap", description: "Ikon otak berputar dan lima jalur cahaya sebagai simbol penghubung seluruh AI kantor.", team: "Pusat koneksi visual · bukan perangkat keras AI" },
  { id: "7", label: "Lantai 7", name: "AI Content Core", description: "Ruang konsep orkestrasi tugas dan pemeriksaan mutu konten; model AI belum terhubung.", team: "Perencana Konten · Pemeriksa Kualitas" },
  { id: "6", label: "Lantai 6", name: "Riset Tren Konten", description: "Riset tren dan evaluasi performa materi konten.", team: "Peneliti Tren · Penyusun Kampanye" },
  { id: "5", label: "Lantai 5", name: "Studio Media", description: "Ruang produksi video, suntingan, dan materi kanal sosial.", team: "Produser · Editor Video · Editor Sosial" },
  { id: "4", label: "Lantai 4", name: "Suite Sekretaris", description: "Dua ruang Sekretaris yang terpisah; ruang kedua dilengkapi layar CCTV untuk memantau kantor.", team: "Sekretaris 1 · Sekretaris 2 · CCTV" },
  { id: "3", label: "Lantai 3", name: "Studio Kreatif", description: "Studio naskah, ilustrasi, animasi, dan desain.", team: "Penulis · Desainer · Animator" },
  { id: "2", label: "Lantai 2", name: "Suite Bos & Istirahat", description: "Ruang kerja Bos yang luas dan ruang istirahat pribadi terpisah di lantai dua.", team: "Ruang Bos · Lounge pribadi terpisah" },
  { id: "1", label: "Lantai 1", name: "Meja Kerja & Kafetaria", description: "Studio kerja konten dan kafetaria lounge yang berdiri di samping kantor.", team: "Kru Konten · Tiga AI layanan kafetaria" },
  { id: "0", label: "Dasar", name: "Lobby & Command", description: "Penerimaan tugas dan pusat kendali pemilik.", team: "Owner Center" },
];

const api = (path) => fetch(path, { credentials: "same-origin", headers: { Accept: "application/json" } });
let state = { available: false, authenticated: false, providers: {}, accounts: {}, contentGeneration: false };
let overlay;
let launchButton;
let selectedLevel = "4";
let lastGeneratedContent = null;

function svgEscape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}
function buildBuilding() {
  const layerMarkup = levels.map((level, index) => {
    const y = 38 + index * 28;
    const selected = level.id === selectedLevel ? " selected" : "";
    return `<g class="empire-level${selected}" data-level="${level.id}" role="button" tabindex="0" aria-label="Pilih ${level.label}">
      <polygon points="85,${y + 22} 229,${y + 22} 287,${y + 2} 143,${y + 2}"/>
      <path d="M106,${y + 16}h110m-103-6h109m-96-6h108" fill="none" stroke="#477753" stroke-width="1"/>
      <text x="287" y="${y + 15}">${svgEscape(level.label)}</text>
      <path d="M143,${y + 2}v-5l58-20h144v5l-58 20" fill="#10251a" stroke="#416c4d" stroke-width="1"/>
    </g>`;
  }).join("");
  const cableMarkup = Array.from({ length: 5 }, (_, index) => {
    const y = 67 + index * 43;
    const x = 151 + index * 21;
    return `<path class="empire-neural-cable cable-${index + 1}" d="M215 35C${235 - index * 7} 46 ${x + 25} ${y - 12} ${x} ${y}"/>`;
  }).join("");
  return `<svg class="empire-building" viewBox="0 0 430 330" role="img" aria-label="Gedung AI Empire, kafe samping, otak pusat, dan lima jalur koneksi">
    <defs><linearGradient id="empireCore" x1="0" x2="1"><stop stop-color="#75efc9" stop-opacity=".08"/><stop offset="1" stop-color="#a9ff1f" stop-opacity=".2"/></linearGradient></defs>
    <text class="empire-building-name" x="215" y="6" text-anchor="middle">AI EMPIRE · NEURAL OFFICE</text>
    <path d="M143 20h144v270H143z" fill="url(#empireCore)" stroke="#4d8060" stroke-dasharray="3 5"/>
    <path d="M152 20v270m126-270v270" stroke="#508063" stroke-opacity=".6"/>
    ${cableMarkup}
    <g class="empire-cafe-building" aria-label="Kafetaria di samping kantor">
      <path d="M8 246h53l22 10v27H8z" fill="#132c20" stroke="#70a65c" stroke-width="2"/>
      <path d="M8 246l22-9h54l-23 9z" fill="#20452c" stroke="#70a65c"/>
      <path d="M18 255h32v19H18zm39 0h17v19H57z" fill="#0c1a13" stroke="#62e5db"/>
      <text x="43" y="252" text-anchor="middle" fill="#d8ffad" font-size="7" font-weight="800">AI CAFE</text>
      <path d="M82 266h15" stroke="#62e5db" stroke-width="2" stroke-dasharray="2 2"/>
    </g>
    ${layerMarkup}
    <g class="empire-brain" aria-label="Simbol otak pusat berputar">
      <path d="M205 25c-8-7-17 1-13 8-5 7 1 14 8 12 4 5 10 2 11-2 2 4 9 5 12 0 8 2 13-6 8-12 3-8-5-14-12-9-5-6-12-3-14 3z"/>
      <path d="M215 23v20m-2-16c-6-4-10 1-7 5-5 3-2 9 4 8m7-12c6-4 10 1 7 5 5 3 2 9-4 8"/>
    </g>
    <path d="M85 300h202m-184 5h165" stroke="#5c8b54" stroke-width="2"/>
  </svg>`;
}

function floorPlanMarkup(level) {
  if (level.id === "4") {
    return `<svg class="empire-floor-plan empire-suite-plan" viewBox="0 0 360 150" role="img" aria-label="Dua ruang Sekretaris yang terpisah dengan ruang CCTV">
      <rect x="3" y="3" width="354" height="144" rx="8" fill="#0c1a13" stroke="#486c4e" stroke-width="2"/>
      <rect x="11" y="12" width="158" height="126" rx="7" fill="#14281c" stroke="#62e5db"/>
      <rect x="181" y="12" width="168" height="126" rx="7" fill="#14281c" stroke="#b6ff45"/>
      <text x="90" y="27" text-anchor="middle" fill="#dff6df" font-size="9" font-weight="800">SEKRETARIS 1 · RUANG LAPORAN</text>
      <rect x="26" y="43" width="125" height="42" rx="4" fill="#203c2a" stroke="#739a62"/>
      <rect x="40" y="49" width="38" height="25" rx="3" fill="#62e5db" fill-opacity=".2" stroke="#62e5db"/>
      <path d="M87 52h53m-53 8h43m-43 8h49" stroke="#accda7" stroke-width="2"/>
      <circle cx="46" cy="102" r="8" fill="#d6b18c"/><path d="M38 115h17v12H38z" fill="#627f57"/>
      <path d="M145 113v22m-5-22h10" stroke="#b6ff45" stroke-width="2"/>
      <text x="265" y="27" text-anchor="middle" fill="#dff6df" font-size="9" font-weight="800">SEKRETARIS 2 · CCTV</text>
      <rect x="197" y="40" width="136" height="70" rx="5" fill="#07110d" stroke="#62e5db" stroke-width="2"/>
      <path d="M265 41v68m-67-35h134" stroke="#416c4d"/>
      <g fill="#203c2a" stroke="#7ea875">
        <rect x="203" y="46" width="55" height="28"/><rect x="272" y="46" width="55" height="28"/>
        <rect x="203" y="78" width="55" height="26"/><rect x="272" y="78" width="55" height="26"/>
      </g>
      <g fill="#62e5db"><circle cx="211" cy="53" r="2"/><circle cx="280" cy="53" r="2"/><circle cx="211" cy="84" r="2"/><circle cx="280" cy="84" r="2"/></g>
      <text x="265" y="124" text-anchor="middle" fill="#b6ff45" font-size="7">MONITOR KANTOR · 4 VIEW</text>
      <path d="M164 112h9v23h-9m170-23h9v23h-9" fill="#345a3b" stroke="#b6ff45"/>
    </svg>`;
  }
  if (level.id === "2") {
    return `<svg class="empire-floor-plan empire-suite-plan" viewBox="0 0 360 150" role="img" aria-label="Ruang Bos luas dan lounge istirahat pribadi yang terpisah">
      <rect x="3" y="3" width="354" height="144" rx="8" fill="#0c1a13" stroke="#486c4e" stroke-width="2"/>
      <rect x="11" y="12" width="204" height="126" rx="7" fill="#14281c" stroke="#b6ff45"/>
      <rect x="225" y="12" width="124" height="126" rx="7" fill="#14281c" stroke="#62e5db"/>
      <text x="113" y="28" text-anchor="middle" fill="#dff6df" font-size="9" font-weight="800">RUANG KERJA BOS · LUAS</text>
      <rect x="28" y="48" width="110" height="37" rx="4" fill="#203c2a" stroke="#739a62"/>
      <rect x="37" y="54" width="52" height="22" rx="3" fill="#62e5db" fill-opacity=".2" stroke="#62e5db"/>
      <path d="M146 54h48m-48 8h38m-38 8h43" stroke="#accda7" stroke-width="2"/>
      <circle cx="81" cy="109" r="8" fill="#d6b18c"/><path d="M73 122h17v10H73z" fill="#b6ff45"/>
      <text x="287" y="28" text-anchor="middle" fill="#dff6df" font-size="8" font-weight="800">LOUNGE PRIBADI</text>
      <rect x="243" y="50" width="86" height="40" rx="12" fill="#335244" stroke="#62e5db"/>
      <path d="M250 90v10m72-10v10M249 55h74" stroke="#92bb8a" stroke-width="3"/>
      <rect x="255" y="112" width="54" height="12" rx="5" fill="#745d49"/>
      <path d="M206 112h6v23h-6m132-23h7v23h-7" fill="#345a3b" stroke="#b6ff45"/>
    </svg>`;
  }
  return `<svg class="empire-floor-plan" viewBox="0 0 180 92" role="img" aria-label="Denah ${svgEscape(level.name)}">
    <rect x="4" y="4" width="172" height="84" rx="4" fill="#0c1a13" stroke="#486c4e" stroke-width="2"/>
    <path d="M4 37h55V4m0 33v51m0-31h48V37m0 0h69M107 37v51m0-30h69M30 37v51M4 62h26m102-25v51" fill="none" stroke="#6b9b69" stroke-width="1.5"/>
    <path d="M12 12h35v17H12zm54 0h31v17H66zm50 0h50v17h-50zm-44 42h26v25H66zm49 0h49v25h-49z" fill="#163325" stroke="#34583a"/>
    <circle cx="52" cy="48" r="4" fill="#b6ff45"/><circle cx="52" cy="61" r="4" fill="#62e5db"/>
    <text x="12" y="25" fill="#cfe4c8" font-size="6">RUANG KERJA</text><text x="118" y="24" fill="#cfe4c8" font-size="6">STUDIO</text>
  </svg>`;
}

function cafeMarkup() {
  const serviceTeam = [
    ["Tari", "Kafe & minuman", "female"],
    ["Rafi", "Makanan & layanan", "male"],
    ["Hani", "Kebersihan lounge", "female"],
  ];
  return `<section class="empire-lounge" data-rest-suite>
    <div class="empire-lounge-heading"><div><h3>Kafetaria & ruang istirahat</h3><p>Bangunan samping · ruang rehat terpisah dari area kerja</p></div><span class="empire-badge">3 AI LAYANAN</span></div>
    <div class="empire-service-team">${serviceTeam.map(([name, role, gender]) => `<div class="empire-service-ai ${gender}"><span class="empire-service-avatar" aria-hidden="true"></span><span><b>${name}</b><small>${role}</small></span><i>Siaga</i></div>`).join("")}</div>
  </section>`;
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
  const contentButton = overlay.querySelector("[data-generate-content]");
  contentButton.disabled = !state.authenticated || !state.contentGeneration;
  const contentStatus = overlay.querySelector("[data-content-status]");
  contentStatus.textContent = state.contentGeneration
    ? "Mesin konten siap · hasil menunggu pemeriksaan Anda."
    : "Mesin konten belum dikonfigurasi pada server.";
  contentStatus.classList.toggle("warn", !state.contentGeneration);
}

async function refreshStatus() {
  try {
    const response = await api("/api/status");
    if (!response.ok) throw new Error("Status backend tidak tersedia.");
    state = { ...await response.json(), available: true };
    renderAccounts();
  } catch {
    state = { available: false, authenticated: false, providers: {}, accounts: {}, contentGeneration: false };
    if (overlay) renderAccounts();
  }
}

async function logoutOwner() {
  try {
    const response = await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
    if (!response.ok) throw new Error("Sesi tidak dapat ditutup. Coba lagi.");
    window.location.assign("/login");
  } catch (error) {
    setNotice(error.message, "error");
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
          <div class="empire-top-actions">
            <div class="empire-health"><span class="empire-dot"></span><span data-health>PEMERIKSAAN BACKEND</span></div>
            <div class="empire-settings" data-settings>
              <button class="empire-menu-toggle" data-settings-toggle type="button" aria-label="Pengaturan kantor" aria-expanded="false" aria-haspopup="menu">•••</button>
              <div class="empire-settings-panel" data-settings-panel role="menu" aria-label="Pengaturan kantor" hidden>
                <button type="button" role="menuitem" data-setting-motion aria-pressed="false">Kurangi animasi</button>
                <button type="button" role="menuitem" data-setting-speech aria-pressed="true">Bisukan suara AI</button>
                <button type="button" role="menuitem" data-setting-rest>Lihat kafetaria</button>
                <button type="button" role="menuitem" data-setting-logout>Keluar aman</button>
              </div>
            </div>
            <button class="empire-close" data-close aria-label="Tutup pusat kendali">Tutup</button>
          </div>
        </header>
        <div class="empire-grid">
          <section class="empire-card" aria-label="Peta gedung AI Empire">
            <div class="empire-card-head"><div><h2>Gedung Operasional 4D</h2><p>Eksplorasi vertikal · pilih lantai untuk melihat denah tim</p></div><span class="empire-badge">7 LANTAI + ATAP</span></div>
            <div class="empire-building-wrap"><div data-building></div><div class="empire-floor-detail" data-floor-detail></div></div>
            ${cafeMarkup()}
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
              <div class="empire-card-head"><div><h2>Studio Produksi Konten AI</h2><p>Buat konsep dan naskah · tidak menerbitkan otomatis</p></div><span class="empire-badge">DRAF</span></div>
              <div class="empire-card-body">
                <p class="empire-status warn" data-content-status>Memeriksa konfigurasi mesin konten…</p>
                <form class="empire-form" data-content-form>
                  <label>Topik<textarea name="topic" maxlength="1000" required placeholder="Contoh: ide video singkat tentang merawat tanaman di rumah"></textarea></label>
                  <label>Platform
                    <select name="platform"><option value="tiktok">TikTok</option><option value="youtube">YouTube</option><option value="instagram">Instagram</option><option value="blog">Blog</option></select>
                  </label>
                  <label>Format
                    <select name="format"><option value="short-video">Video pendek</option><option value="long-video">Video panjang</option><option value="carousel">Carousel</option><option value="article">Artikel</option></select>
                  </label>
                  <label>Gaya bahasa<input name="tone" maxlength="80" required value="Ramah, jelas, dan natural"></label>
                  <button class="empire-button primary" data-generate-content type="submit" disabled>Buat draf konten</button>
                </form>
                <pre class="empire-content-output" data-content-output hidden></pre>
                <button class="empire-button" data-content-use type="button" hidden>Gunakan judul & caption untuk publikasi</button>
                <p class="empire-foot">Draf tercatat oleh Sekretaris secara terenkripsi. Periksa fakta, hak cipta, keamanan, dan kualitas sebelum digunakan atau diterbitkan.</p>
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
    if (!event.target.closest("[data-settings]")) {
      overlay.querySelector("[data-settings-panel]").hidden = true;
      overlay.querySelector("[data-settings-toggle]").setAttribute("aria-expanded", "false");
    }
  });
  const settingsToggle = overlay.querySelector("[data-settings-toggle]");
  const settingsPanel = overlay.querySelector("[data-settings-panel]");
  settingsToggle.addEventListener("click", () => {
    settingsPanel.hidden = !settingsPanel.hidden;
    settingsToggle.setAttribute("aria-expanded", String(!settingsPanel.hidden));
  });
  overlay.querySelector("[data-setting-motion]").addEventListener("click", (event) => {
    const active = document.documentElement.classList.toggle("empire-reduced-motion");
    event.currentTarget.setAttribute("aria-pressed", String(active));
    event.currentTarget.textContent = active ? "Aktifkan animasi" : "Kurangi animasi";
  });
  const speechSetting = overlay.querySelector("[data-setting-speech]");
  const speechMuted = sessionStorage.getItem("ai-empire-speech-muted") === "true";
  document.documentElement.dataset.aiVoiceMuted = String(speechMuted);
  speechSetting.setAttribute("aria-pressed", String(!speechMuted));
  speechSetting.textContent = speechMuted ? "Aktifkan suara AI" : "Bisukan suara AI";
  speechSetting.addEventListener("click", (event) => {
    const muted = document.documentElement.dataset.aiVoiceMuted !== "true";
    document.documentElement.dataset.aiVoiceMuted = String(muted);
    sessionStorage.setItem("ai-empire-speech-muted", String(muted));
    event.currentTarget.setAttribute("aria-pressed", String(!muted));
    event.currentTarget.textContent = muted ? "Aktifkan suara AI" : "Bisukan suara AI";
    if (muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
  });
  overlay.querySelector("[data-setting-rest]").addEventListener("click", () => {
    settingsPanel.hidden = true;
    settingsToggle.setAttribute("aria-expanded", "false");
    overlay.querySelector("[data-rest-suite]")?.scrollIntoView({
      behavior: document.documentElement.classList.contains("empire-reduced-motion") ? "auto" : "smooth",
      block: "center",
    });
  });
  overlay.querySelector("[data-setting-logout]").addEventListener("click", logoutOwner);
  overlay.querySelector("[data-content-form]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const button = form.querySelector("[data-generate-content]");
    button.disabled = true;
    button.textContent = "Sedang menyusun draf…";
    setNotice("");
    try {
      const response = await fetch("/api/content/generate", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          topic: values.get("topic"),
          platform: values.get("platform"),
          format: values.get("format"),
          tone: values.get("tone"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Draf konten gagal dibuat.");
      lastGeneratedContent = result.content;
      const output = overlay.querySelector("[data-content-output]");
      output.textContent = [
        `Judul: ${result.content.title}`,
        `Caption: ${result.content.caption}`,
        `Naskah:\n${result.content.script}`,
        `Arahan visual: ${result.content.visualBrief}`,
        `Tagar: ${result.content.hashtags.join(" ")}`,
      ].join("\n\n");
      output.hidden = false;
      overlay.querySelector("[data-content-use]").hidden = false;
      setNotice("Draf dibuat dan dicatat oleh Sekretaris. Tinjau sebelum digunakan.", "warn");
    } catch (error) {
      setNotice(error.message, "error");
    } finally {
      button.textContent = "Buat draf konten";
      button.disabled = !state.contentGeneration;
    }
  });
  overlay.querySelector("[data-content-use]").addEventListener("click", () => {
    if (!lastGeneratedContent) return;
    const uploadForm = overlay.querySelector("[data-upload-form]");
    uploadForm.querySelector('[name="title"]').value = lastGeneratedContent.title.slice(0, 100);
    uploadForm.querySelector('[name="description"]').value = [
      lastGeneratedContent.caption,
      ...lastGeneratedContent.hashtags,
    ].filter(Boolean).join("\n\n");
    uploadForm.scrollIntoView({ behavior: "smooth", block: "start" });
    setNotice("Judul dan caption disalin ke formulir publikasi. Unggah file dan setujui sebelum menerbitkan.");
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
  overlay.querySelector("[data-logout]").addEventListener("click", logoutOwner);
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
