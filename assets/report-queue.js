const employees = [
  ["Nara", "Perencana Konten AI", "Saya menyusun ide dan kalender konten.", "female"],
  ["Dimas", "Peneliti Tren AI", "Saya merangkum tren untuk bahan konten.", "male"],
  ["Aira", "Penulis Naskah AI", "Saya menulis naskah dan artikel.", "female"],
  ["Bima", "Desainer Visual AI", "Saya membuat konsep visual konten.", "male"],
  ["Luna", "Produser Video AI", "Saya menyiapkan produksi video.", "female"],
  ["Jaka", "Editor Video AI", "Saya menyunting video dan audio.", "male"],
  ["Citra", "Penulis Cerita AI", "Saya menyusun cerita dan dialog.", "female"],
  ["Arif", "Editor Kanal AI", "Saya menyiapkan format YouTube.", "male"],
  ["Kei", "Editor Sosial AI", "Saya menyiapkan format TikTok.", "female"],
  ["Reza", "Penyusun Kampanye AI", "Saya merancang ide kampanye konten.", "male"],
  ["Saskia", "Desainer Sampul AI", "Saya membuat sampul dan materi digital.", "female"],
  ["Farel", "Pemeriksa Kualitas AI", "Saya memeriksa kualitas hasil konten.", "male"],
  ["Rani", "Petugas Kebersihan AI", "Saya membersihkan studio dan area kerja.", "female"],
  ["Tio", "Petugas Kebersihan AI", "Saya merapikan ruang rapat dan lorong.", "male"],
  ["Mira", "Petugas Kebersihan AI", "Saya menjaga kebersihan kantor.", "female"],
  ["Tari", "AI Layanan Kafe", "Saya melayani minuman untuk AI yang beristirahat.", "female"],
  ["Rafi", "AI Layanan Kafe", "Saya menyiapkan makanan dan menjaga layanan lounge.", "male"],
  ["Hani", "AI Layanan Lounge", "Saya merapikan ruang istirahat bersama.", "female"],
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
  .report-queue{position:absolute;z-index:12;top:76px;right:12px;width:min(360px,calc(100% - 24px));max-height:calc(100% - 155px);overflow:auto;border:1px solid #294434;border-radius:16px;background:rgba(8,19,14,.97);box-shadow:0 12px 32px #0008;color:#e7f2e9;font:12px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  .report-queue *{box-sizing:border-box}.rq-head{position:sticky;top:0;z-index:1;padding:13px 14px 10px;background:#0b1712;border-bottom:1px solid #20372a}
  .rq-title{font-size:13px;font-weight:800}.rq-subtitle{margin-top:2px;color:#9bac9e;font-size:10px}
  .rq-suite{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:8px 10px 0}
  .rq-room{overflow:hidden;border:1px solid #294434;border-radius:8px;padding:7px 5px;background:#0c1a14;color:#cce2cb;text-align:center;font-size:9px;font-weight:800}
  .rq-room:after{display:block;width:10px;height:5px;margin:5px auto 0;border:1px solid #7dca39;border-bottom:0;border-radius:8px 8px 0 0;content:"";transform-origin:bottom;transition:transform .35s}
  .rq-room.open:after{transform:rotate(-60deg)}
  .rq-scene{display:block;width:100%;height:auto;background:linear-gradient(#10241a,#0b1712);border-block:1px solid #20372a;margin-top:8px}
  .rq-bubble{fill:#0c1a14;stroke:#b6ff45;stroke-width:1.5}.rq-bubble-text{fill:#e7f2e9;font:10px system-ui,sans-serif}.rq-bubble-group{opacity:0;transition:opacity .2s}.rq-bubble-group.speaking{opacity:1}
  .rq-step{fill:#1e3929;stroke:#426449}.rq-floor{stroke:#426449;stroke-width:4}.rq-office{fill:#12251a;stroke:#76aa5b}
  .rq-holo{fill:#62e5db;fill-opacity:.13;stroke:#62e5db;stroke-width:1.5}.rq-holo-line{stroke:#62e5db;stroke-width:1;stroke-dasharray:3 3}
  .rq-door{fill:#345a3b;stroke:#b6ff45;transform-box:view-box;transform-origin:414px 56px;transition:transform .35s}.rq-door.open{transform:rotate(-62deg)}
  .rq-avatar{transition:transform .42s ease}.rq-avatar circle{fill:#f1c5a1;stroke:#735a46;stroke-width:1}.rq-avatar .hair{transform-box:fill-box;transform-origin:center}.rq-avatar.female .hair{transform:scale(1.15)}.rq-avatar .body{fill:#4c7544;stroke:#34563a;stroke-width:1}.rq-avatar.female .body{fill:#725b8e}.rq-avatar .leg{stroke:#bac8bb;stroke-width:3;stroke-linecap:round;transform-box:fill-box;transform-origin:top}.rq-avatar.walking .leg-a{animation:rq-walk .25s ease-in-out infinite alternate}.rq-avatar.walking .leg-b{animation:rq-walk .25s ease-in-out infinite alternate-reverse}.rq-avatar .bag{fill:#b5d981}
  @keyframes rq-walk{to{transform:rotate(22deg)}}
  .rq-status{padding:9px 13px 4px;color:#b5c5b8;font-size:11px}.rq-actions{display:flex;gap:7px;padding:7px 12px 11px}.rq-button{flex:1;border:0;border-radius:9px;padding:8px 10px;background:#b6ff45;color:#12200e;font:700 11px system-ui,sans-serif;cursor:pointer}.rq-button.secondary{border:1px solid #294434;background:#0c1a14;color:#d4e5d6}.rq-button:disabled{opacity:.55;cursor:default}
  .rq-seat-title{padding:0 13px 6px;color:#9bac9e;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.rq-seats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:0 10px 12px}
  .rq-worker{display:flex;align-items:center;gap:6px;min-width:0;padding:5px 6px;border:1px solid #20372a;border-radius:8px;background:#0b1712}
  .rq-worker.active{border-color:#9ac475;background:#17251a}.rq-worker.done{opacity:.67}.rq-chair{position:relative;width:17px;height:20px;flex:none}
  .rq-chair:before{position:absolute;top:0;left:6px;width:6px;height:6px;border-radius:50%;background:#c78d68;content:""}
  .rq-chair:after{position:absolute;top:7px;left:4px;width:10px;height:7px;border-radius:4px 4px 2px 2px;background:#4c7544;box-shadow:4px 6px 0 -2px #9bac9e,-2px 7px 0 -2px #9bac9e;content:""}
  .rq-worker[data-gender="female"] .rq-chair:after{background:#725b8e}
  .rq-worker-name{overflow:hidden;color:#c2d2c4;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.rq-worker-status{margin-left:auto;flex:none;color:#9bac9e;font-size:9px}
  .rq-log-title{padding:9px 10px 4px;color:#b6ff45;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .rq-log{display:grid;gap:4px;padding:0 10px 11px}.rq-log-item{border-left:2px solid #62e5db;padding:4px 7px;background:#0c1a14;color:#c2d2c4;font-size:9px}
  @media(max-width:600px){.report-queue{top:auto;right:8px;bottom:8px;width:min(330px,calc(100% - 16px));max-height:60%}.rq-scene{max-height:155px}.rq-head{padding-top:10px}}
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
      <div class="rq-subtitle">Simulasi visual · konten AI · ruang pimpinan terpisah · laporan bergilir.</div>
    </header>
    <div class="rq-suite" aria-label="Ruang khusus">
      <div class="rq-room">RUANG BOS</div>
      <div class="rq-room">SEKRETARIS 1</div>
      <div class="rq-room">SEKRETARIS 2 · CCTV</div>
      <div class="rq-room">MANAJER</div>
    </div>
    <svg class="rq-scene" viewBox="0 0 500 230" role="img" aria-label="AI berjalan menaiki tangga menuju meja Sekretaris">
      <path class="rq-floor" d="M12 202H184M370 77H485"/>
      <path class="rq-step" d="M176 202h30v-16h30v-16h30v-16h30v-16h30v-16h30v-16h30v-16h20v16h-30v16h-30v16h-30v16h-30v16h-30v16h-30v16h-30z"/>
      <path d="M183 198 394 77" fill="none" stroke="#a9b5aa" stroke-dasharray="4 5" stroke-width="2"/>
      <rect class="rq-office" x="405" y="32" width="81" height="46" rx="7"/>
      <text x="445" y="47" text-anchor="middle" fill="#cfe4c8" font-size="8" font-weight="700">SEKRETARIS</text>
      <path d="M420 65h35m-30-5v5" stroke="#81917e" stroke-width="3"/>
      <rect class="rq-holo" x="18" y="34" width="92" height="42" rx="5"/>
      <path class="rq-holo-line" d="M30 66 44 51l10 8 15-17 19 24m-56-1h65"/>
      <text x="64" y="45" text-anchor="middle" fill="#62e5db" font-size="7" font-weight="700">HOLOGRAM KONTEN</text>
      <rect class="rq-office" x="119" y="45" width="43" height="31" rx="4"/>
      <path d="M125 54h31M125 60h23" stroke="#b6ff45" stroke-width="1"/>
      <text x="140" y="72" text-anchor="middle" fill="#cfe4c8" font-size="6">STUDIO</text>
      <g class="rq-avatar" data-avatar transform="translate(42 198)">
        <g class="rq-bubble-group" data-bubble>
          <path class="rq-bubble" d="M-104-81h202a7 7 0 0 1 7 7v38a7 7 0 0 1-7 7h-64l-12 10v-10h-126a7 7 0 0 1-7-7v-38a7 7 0 0 1 7-7z"/>
          <text class="rq-bubble-text" data-line="0" x="0" y="-62" text-anchor="middle"></text>
          <text class="rq-bubble-text" data-line="1" x="0" y="-47" text-anchor="middle"></text>
        </g>
        <path class="hair" d="M-6-9q6-8 12 0l-1 5H-5z" fill="#34291f"/>
        <circle cx="0" cy="-2" r="7"/>
        <path class="body" d="M-7 7h14l4 14h-22z"/>
        <path d="M-7 9-12 17m19-8 5 8" stroke="#c3d6c6" stroke-width="2.5" stroke-linecap="round"/>
        <path class="leg leg-a" d="M-4 20v8"/>
        <path class="leg leg-b" d="M4 20v8"/>
        <path class="bag" d="M8 9h6v9H8z"/>
      </g>
      <path data-door class="rq-door" d="M414 56h15v20h-15z"/>
    </svg>
    <div class="rq-status" data-status role="status" aria-live="polite">Semua AI menunggu di tempat masing-masing.</div>
    <div class="rq-actions">
      <button class="rq-button" data-start>Mulai setoran</button>
      <button class="rq-button secondary" data-reset>Ulangi</button>
    </div>
    <div class="rq-seat-title">Meja kerja · duduk menunggu giliran</div>
    <div class="rq-seats" data-seats></div>
    <div class="rq-log-title">Catatan Sekretaris · tersimpan terenkripsi</div>
    <div class="rq-log" data-log aria-live="polite"><div class="rq-log-item">Belum ada laporan yang dicatat.</div></div>
  `;
  canvasShell.append(panel);

  const status = panel.querySelector("[data-status]");
  const avatar = panel.querySelector("[data-avatar]");
  const bubble = panel.querySelector("[data-bubble]");
  const door = panel.querySelector("[data-door]");
  const secretaryRoom = panel.querySelector(".rq-suite .rq-room:nth-child(2)");
  const lines = [...panel.querySelectorAll("[data-line]")];
  const seats = panel.querySelector("[data-seats]");
  const log = panel.querySelector("[data-log]");
  const startButton = panel.querySelector("[data-start]");
  const resetButton = panel.querySelector("[data-reset]");
  let running = false;
  let finished = new Set();
  let current = null;

  function addRecord(report) {
    const item = document.createElement("div");
    item.className = "rq-log-item";
    const date = new Date(report.submittedAt).toLocaleString("id-ID");
    item.textContent = `${date} · ${report.name} (${report.role}): ${report.summary}`;
    if (log.children.length === 1 && log.firstElementChild.textContent.startsWith("Belum ada laporan")) {
      log.replaceChildren();
    }
    log.prepend(item);
    while (log.children.length > 8) log.lastElementChild.remove();
  }

  fetch("/api/reports", { credentials: "same-origin", headers: { Accept: "application/json" } })
    .then(async (response) => {
      if (!response.ok) throw new Error("Catatan Sekretaris tidak dapat dimuat.");
      const { reports } = await response.json();
      log.replaceChildren();
      for (const report of reports.reverse()) addRecord(report);
      if (!reports.length) {
        const empty = document.createElement("div");
        empty.className = "rq-log-item";
        empty.textContent = "Belum ada laporan yang dicatat.";
        log.append(empty);
      }
    })
    .catch((error) => {
      log.textContent = error.message;
    });

  function renderSeats() {
    seats.replaceChildren();
    for (const [name, role, , gender] of employees) {
      const item = document.createElement("div");
      item.className = `rq-worker${name === current ? " active" : ""}${finished.has(name) ? " done" : ""}`;
      item.dataset.gender = gender;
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
    bubble.classList.toggle("speaking", Boolean(first || second));
  }

  function moveTo(points, index, token, done) {
    if (token !== runId || !panel.isConnected) return;
    if (index >= points.length) {
      done();
      return;
    }
    const [x, y] = points[index];
    avatar.setAttribute("transform", `translate(${x} ${y})`);
    avatar.classList.add("walking");
    bubble.setAttribute("transform", `translate(${Math.max(111 - x, Math.min(395 - x, 0))} 0)`);
    window.setTimeout(() => moveTo(points, index + 1, token, done), 180);
  }

  function reportNext(index, token) {
    if (token !== runId || !panel.isConnected) return;
    if (index >= employees.length) {
      running = false;
      current = null;
      avatar.classList.remove("walking");
      setSpeech("", "");
      status.textContent = "Semua laporan sudah diserahkan dan dicatat Sekretaris.";
      startButton.disabled = false;
      startButton.textContent = "Mulai lagi";
      renderSeats();
      return;
    }

    const [name, role, responsibility, gender] = employees[index];
    current = name;
    avatar.setAttribute("class", `rq-avatar ${gender}`);
    renderSeats();
    status.textContent = `${name} (${role}) berjalan menaiki tangga. AI lain tetap duduk menunggu.`;
    setSpeech("Saya menuju Sekretaris", "untuk menyerahkan hasil kerja.");
    moveTo(route, 0, token, () => {
      avatar.classList.remove("walking");
      door.classList.add("open");
      secretaryRoom.classList.add("open");
      status.textContent = `${name} sedang menyampaikan laporan kepada Sekretaris.`;
      setSpeech(`${name}: ${responsibility}`, "Sekretaris mencatat laporan.");
      window.setTimeout(async () => {
        if (token !== runId || !panel.isConnected) return;
        try {
          const response = await fetch("/api/reports", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, role, summary: responsibility }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Laporan tidak dapat disimpan.");
          addRecord(result.report);
        } catch (error) {
          door.classList.remove("open");
          secretaryRoom.classList.remove("open");
          setSpeech("Catatan gagal disimpan.", "Saya kembali ke meja.");
          status.textContent = `Laporan ${name} gagal dicatat: ${error.message}`;
          moveTo([...route].reverse(), 0, token, () => {
            avatar.classList.remove("walking");
            setSpeech("", "");
            current = null;
            running = false;
            startButton.disabled = false;
            startButton.textContent = "Coba lagi";
            renderSeats();
          });
          return;
        }
        finished.add(name);
        door.classList.remove("open");
        secretaryRoom.classList.remove("open");
        status.textContent = `Laporan ${name} sudah dicatat. Ia kembali ke tempatnya sebelum AI berikutnya berjalan.`;
        setSpeech("Laporan sudah dicatat.", "Saya kembali ke tempat kerja.");
        moveTo([...route].reverse(), 0, token, () => {
          avatar.classList.remove("walking");
          setSpeech("", "");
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
    avatar.classList.remove("walking");
    avatar.setAttribute("class", "rq-avatar");
    door.classList.remove("open");
    secretaryRoom.classList.remove("open");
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
