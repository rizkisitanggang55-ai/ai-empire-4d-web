const employees = [
  ["Raka", "BOS/CEO AI", "Strategi dan supervisi"],
  ["Dimas", "Bendahara AI", "Transaksi dan saldo"],
  ["Satria", "Peneliti Produk AI", "Riset kebutuhan produk"],
  ["Maya", "Spesialis Affiliate AI", "Program afiliasi"],
  ["Aira", "Penulis Konten AI", "Konten dan artikel"],
  ["Bima", "Desainer Grafis AI", "Desain visual"],
  ["Luna", "Pembuat Video AI", "Produksi video"],
  ["Jaka", "Animator AI", "Animasi"],
  ["Citra", "Penulis Cerita AI", "Naskah cerita"],
  ["Arif", "Spesialis YouTube AI", "Konten YouTube"],
  ["Kei", "Spesialis TikTok AI", "Konten TikTok"],
  ["Reza", "Pemasaran Digital AI", "Pemasaran digital"],
  ["Saskia", "Pembuat Website AI", "Website dan web app"],
  ["Farel", "Pengembang Produk Digital AI", "Ebook dan template"],
  ["Talita", "Customer Service AI", "Layanan pelanggan"],
  ["Bagas", "Peneliti Pasar AI", "Riset pasar"],
  ["Vania", "Analis Bisnis AI", "Analisis bisnis"],
  ["Rio", "Spesialis Otomatisasi AI", "Automasi dan AI"],
  ["Eka", "Pemeriksa Kualitas AI", "Pemeriksaan kualitas"],
];

const route = [
  [42, 198],
  [100, 198],
  [157, 198],
  [188, 184],
  [218, 168],
  [248, 152],
  [278, 136],
  [308, 120],
  [338, 104],
  [368, 88],
  [399, 72],
  [440, 72],
];

const styles = `
  .report-queue{position:absolute;z-index:12;top:76px;right:12px;width:min(340px,calc(100% - 24px));max-height:calc(100% - 155px);overflow:auto;border:1px solid #dce5dd;border-radius:16px;background:rgba(255,255,255,.97);box-shadow:0 12px 32px #17211d24;color:#243128;font:12px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  .report-queue *{box-sizing:border-box}.rq-head{position:sticky;top:0;z-index:1;padding:13px 14px 10px;background:#fff;border-bottom:1px solid #edf1ed}
  .rq-title{font-size:13px;font-weight:800}.rq-subtitle{margin-top:2px;color:#77827a;font-size:10px}
  .rq-scene{display:block;width:100%;height:auto;background:linear-gradient(#f6faf6,#eef3ef);border-bottom:1px solid #edf1ed}
  .rq-bubble{fill:#fff;stroke:#9db28e;stroke-width:1.5}.rq-bubble-text{fill:#31402f;font:10px system-ui,sans-serif}.rq-step{fill:#cfd8d0;stroke:#aab5ac}.rq-floor{stroke:#98a69a;stroke-width:4}.rq-seat{fill:#718276}.rq-office{fill:#dce7d7;stroke:#94a98a}
  .rq-avatar{transition:transform .42s ease}.rq-avatar circle{fill:#f1c5a1;stroke:#735a46;stroke-width:1}.rq-avatar .body{fill:#4c7544;stroke:#34563a;stroke-width:1}.rq-avatar .leg{stroke:#36433a;stroke-width:3;stroke-linecap:round}.rq-avatar .bag{fill:#b5d981}
  .rq-status{padding:9px 13px 4px;color:#58665c;font-size:11px}.rq-actions{display:flex;gap:7px;padding:7px 12px 11px}.rq-button{flex:1;border:0;border-radius:9px;padding:8px 10px;background:#17211d;color:#fff;font:700 11px system-ui,sans-serif;cursor:pointer}.rq-button.secondary{border:1px solid #dce4dc;background:#fff;color:#445148}.rq-button:disabled{opacity:.55;cursor:default}
  .rq-seat-title{padding:0 13px 6px;color:#8a958c;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.rq-seats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:0 10px 12px}
  .rq-worker{display:flex;align-items:center;gap:6px;min-width:0;padding:5px 6px;border:1px solid #edf0ed;border-radius:8px;background:#fbfcfb}
  .rq-worker.active{border-color:#9ac475;background:#f3f9ec}.rq-worker.done{opacity:.67}.rq-chair{position:relative;width:17px;height:20px;flex:none}
  .rq-chair:before{position:absolute;top:0;left:6px;width:6px;height:6px;border-radius:50%;background:#c78d68;content:""}
  .rq-chair:after{position:absolute;top:7px;left:4px;width:10px;height:7px;border-radius:4px 4px 2px 2px;background:#728c65;box-shadow:4px 6px 0 -2px #718078,-2px 7px 0 -2px #718078;content:""}
  .rq-worker-name{overflow:hidden;color:#526056;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.rq-worker-status{margin-left:auto;flex:none;color:#95a097;font-size:9px}
  @media(max-width:600px){.report-queue{top:auto;right:8px;bottom:8px;width:min(310px,calc(100% - 16px));max-height:55%}.rq-scene{max-height:155px}.rq-head{padding-top:10px}}
`;

const style = document.createElement("style");
style.textContent = styles;
document.head.append(style);

let runId = 0;

function mountQueue(canvasShell) {
  if (canvasShell.querySelector(".report-queue")) return;

  const panel = document.createElement("section");
  panel.className = "report-queue";
  panel.setAttribute("aria-label", "Antrean setoran hasil kerja");
  panel.innerHTML = `
    <header class="rq-head">
      <div class="rq-title">Antrean setoran hasil kerja</div>
      <div class="rq-subtitle">Simulasi visual lokal: AI duduk menunggu, lalu menyerahkan laporan bergiliran kepada Sekretaris.</div>
    </header>
    <svg class="rq-scene" viewBox="0 0 500 230" role="img" aria-label="AI berjalan menaiki tangga menuju meja Sekretaris">
      <path class="rq-floor" d="M12 202H184M370 77H485"/>
      <path class="rq-step" d="M176 202h30v-16h30v-16h30v-16h30v-16h30v-16h30v-16h30v-16h20v16h-30v16h-30v16h-30v16h-30v16h-30v16h-30v16h-30z"/>
      <path d="M183 198 394 77" fill="none" stroke="#a9b5aa" stroke-dasharray="4 5" stroke-width="2"/>
      <rect class="rq-office" x="414" y="34" width="70" height="43" rx="7"/>
      <text x="449" y="52" text-anchor="middle" fill="#43533f" font-size="9" font-weight="700">SEKRETARIS</text>
      <path d="M425 60h48" stroke="#81917e" stroke-width="3"/>
      <g class="rq-avatar" data-avatar transform="translate(42 198)">
        <g data-bubble>
          <path class="rq-bubble" d="M-104-81h202a7 7 0 0 1 7 7v38a7 7 0 0 1-7 7h-64l-12 10v-10h-126a7 7 0 0 1-7-7v-38a7 7 0 0 1 7-7z"/>
          <text class="rq-bubble-text" data-line="0" x="0" y="-62" text-anchor="middle"></text>
          <text class="rq-bubble-text" data-line="1" x="0" y="-47" text-anchor="middle"></text>
        </g>
        <circle cx="0" cy="-2" r="7"/>
        <path class="body" d="M-7 7h14l4 14h-22z"/>
        <path class="leg" d="M-4 20v8m8-8v8"/>
        <path class="bag" d="M8 9h6v9H8z"/>
      </g>
    </svg>
    <div class="rq-status" data-status role="status" aria-live="polite">Semua AI menunggu di tempat masing-masing.</div>
    <div class="rq-actions">
      <button class="rq-button" data-start>Mulai setoran</button>
      <button class="rq-button secondary" data-reset>Ulangi</button>
    </div>
    <div class="rq-seat-title">Pos kerja · AI duduk menunggu</div>
    <div class="rq-seats" data-seats></div>
  `;
  canvasShell.append(panel);

  const status = panel.querySelector("[data-status]");
  const avatar = panel.querySelector("[data-avatar]");
  const bubble = panel.querySelector("[data-bubble]");
  const lines = [...panel.querySelectorAll("[data-line]")];
  const seats = panel.querySelector("[data-seats]");
  const startButton = panel.querySelector("[data-start]");
  const resetButton = panel.querySelector("[data-reset]");
  let running = false;
  let finished = new Set();
  let current = null;

  function renderSeats() {
    seats.replaceChildren();
    for (const [name, role] of employees) {
      const item = document.createElement("div");
      item.className = `rq-worker${name === current ? " active" : ""}${finished.has(name) ? " done" : ""}`;
      const chair = document.createElement("span");
      chair.className = "rq-chair";
      chair.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "rq-worker-name";
      label.textContent = `${name} · ${role}`;
      const state = document.createElement("span");
      state.className = "rq-worker-status";
      state.textContent = name === current ? "berjalan" : finished.has(name) ? "tercatat" : "duduk";
      item.append(chair, label, state);
      seats.append(item);
    }
  }

  function setSpeech(first, second) {
    lines[0].textContent = first;
    lines[1].textContent = second;
  }

  function moveTo(points, index, token, done) {
    if (token !== runId || !panel.isConnected) return;
    if (index >= points.length) {
      done();
      return;
    }
    const [x, y] = points[index];
    avatar.setAttribute("transform", `translate(${x} ${y})`);
    bubble.setAttribute("transform", `translate(${Math.max(111 - x, Math.min(395 - x, 0))} 0)`);
    window.setTimeout(() => moveTo(points, index + 1, token, done), 440);
  }

  function reportNext(index, token) {
    if (token !== runId || !panel.isConnected) return;
    if (index >= employees.length) {
      running = false;
      current = null;
      status.textContent = "Semua laporan sudah diserahkan dan dicatat Sekretaris.";
      startButton.disabled = false;
      startButton.textContent = "Mulai lagi";
      renderSeats();
      return;
    }

    const [name, role, responsibility] = employees[index];
    current = name;
    renderSeats();
    status.textContent = `${name} (${role}) berjalan menaiki tangga. AI lain tetap duduk menunggu.`;
    setSpeech("Saya menuju Sekretaris", "untuk menyerahkan hasil kerja.");
    moveTo(route, 0, token, () => {
      status.textContent = `${name} sedang menyampaikan laporan kepada Sekretaris.`;
      setSpeech(`Saya ${name}: ${responsibility}.`, "Mohon hasil kerja ini dicatat.");
      window.setTimeout(() => {
        if (token !== runId || !panel.isConnected) return;
        finished.add(name);
        status.textContent = `Laporan ${name} sudah dicatat. Ia kembali ke tempatnya sebelum AI berikutnya berjalan.`;
        setSpeech("Laporan sudah dicatat.", "Saya kembali ke tempat kerja.");
        moveTo([...route].reverse(), 0, token, () => {
          current = null;
          renderSeats();
          reportNext(index + 1, token);
        });
      }, 1800);
    });
  }

  startButton.addEventListener("click", () => {
    if (running) return;
    runId += 1;
    finished = new Set();
    running = true;
    startButton.disabled = true;
    startButton.textContent = "Setoran berjalan…";
    reportNext(0, runId);
  });

  resetButton.addEventListener("click", () => {
    runId += 1;
    running = false;
    current = null;
    finished = new Set();
    avatar.setAttribute("transform", `translate(${route[0][0]} ${route[0][1]})`);
    setSpeech("", "");
    status.textContent = "Semua AI menunggu di tempat masing-masing.";
    startButton.disabled = false;
    startButton.textContent = "Mulai setoran";
    renderSeats();
  });

  renderSeats();
}

const observer = new MutationObserver(() => {
  document.querySelectorAll(".canvas-shell").forEach(mountQueue);
});
observer.observe(document.body, { childList: true, subtree: true });
document.querySelectorAll(".canvas-shell").forEach(mountQueue);
