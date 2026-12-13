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
  ["Imran", "Penyunting Subtitle AI", "Saya menyiapkan subtitle dan transkrip konten.", "male"],
  ["Tika", "Pemeriksa Fakta AI", "Saya memeriksa klaim dan sumber sebelum konten ditinjau.", "female"],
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
  .rq-avatar{transition:transform .42s ease}.rq-avatar .skin{fill:#d7aa8a;stroke:#765a47;stroke-width:.7}.rq-avatar .hair{fill:#34291f}.rq-avatar.female .hair-long{display:inline}.rq-avatar:not(.female) .hair-long{display:none}.rq-avatar .eye{fill:#302822}.rq-avatar .mouth{fill:none;stroke:#8b5147;stroke-width:.8;stroke-linecap:round}.rq-avatar .body{fill:#4c7544;stroke:#34563a;stroke-width:1}.rq-avatar.female .body{fill:#725b8e}.rq-avatar .shirt{fill:#d9e8d8}.rq-avatar .arm{fill:none;stroke:#c3d6c6;stroke-width:3;stroke-linecap:round}.rq-avatar .hand{fill:#d7aa8a}.rq-avatar .leg{stroke:#394b56;stroke-width:3.4;stroke-linecap:round;transform-box:fill-box;transform-origin:top}.rq-avatar .shoe{fill:#d7e3da}.rq-avatar.walking .leg-a{animation:rq-walk .25s ease-in-out infinite alternate}.rq-avatar.walking .leg-b{animation:rq-walk .25s ease-in-out infinite alternate-reverse}.rq-avatar .bag{fill:#b5d981}
  @keyframes rq-walk{to{transform:rotate(22deg)}}
  .rq-status{padding:9px 13px 4px;color:#b5c5b8;font-size:11px}.rq-actions{display:flex;gap:7px;padding:7px 12px 11px}.rq-button{flex:1;border:0;border-radius:9px;padding:8px 10px;background:#b6ff45;color:#12200e;font:700 11px system-ui,sans-serif;cursor:pointer}.rq-button.secondary{border:1px solid #294434;background:#0c1a14;color:#d4e5d6}.rq-button:disabled{opacity:.55;cursor:default}
  .rq-seat-title{padding:0 13px 6px;color:#9bac9e;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.rq-seats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:0 10px 12px}
  .rq-worker{display:flex;align-items:center;gap:6px;min-width:0;padding:5px 6px;border:1px solid #20372a;border-radius:8px;background:#0b1712}
  .rq-worker.active{border-color:#9ac475;background:#17251a}.rq-worker.done{opacity:.67}.rq-chair{position:relative;width:17px;height:20px;flex:none}
  .rq-person{position:relative;width:25px;height:30px;flex:none}
  .rq-person:before{position:absolute;top:1px;left:8px;width:9px;height:10px;border:1px solid #765a47;border-radius:50%;background:#d7aa8a;content:""}
  .rq-person:after{position:absolute;top:12px;left:4px;width:17px;height:11px;border:1px solid #34563a;border-radius:6px 6px 2px 2px;background:#4c7544;box-shadow:3px 11px 0 -4px #a9b5aa,-3px 11px 0 -4px #a9b5aa;content:""}
  .rq-worker[data-gender="female"] .rq-person:after{background:#725b8e}
  .rq-worker[data-gender="female"] .rq-person i{position:absolute;z-index:1;top:0;left:6px;width:12px;height:9px;border-radius:8px 8px 3px 3px;background:#49392f}
  .rq-worker:not([data-gender="female"]) .rq-person i{position:absolute;z-index:1;top:0;left:8px;width:10px;height:4px;border-radius:8px 8px 2px 2px;background:#49392f}
  .rq-worker.active .rq-person:after{animation:rq-work .45s ease-in-out infinite alternate}
  @keyframes rq-work{to{transform:translateY(-1px) scale(.96)}}
  .rq-worker-name{overflow:hidden;color:#c2d2c4;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.rq-worker-status{margin-left:auto;flex:none;color:#9bac9e;font-size:9px}
  .rq-log-title{padding:9px 10px 4px;color:#b6ff45;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
  .rq-log{display:grid;gap:4px;padding:0 10px 11px}.rq-log-item{border-left:2px solid #62e5db;padding:4px 7px;background:#0c1a14;color:#c2d2c4;font-size:9px}.rq-log-item details{margin-top:5px}.rq-log-item summary{color:#62e5db;cursor:pointer}.rq-log-item p{margin:4px 0;white-space:pre-wrap}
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
        <path class="hair hair-long" d="M-7-7q0-9 7-9t7 9l2 12H5l-1-11H-4l-1 11h-4z"/>
        <path class="hair" d="M-6-8q1-8 7-7 5 1 5 8L3-5l-1-5-7 1-1 4z"/>
        <path class="skin" d="M-7-3a7 7 0 0 1 14 0v3a7 7 0 0 1-14 0z"/>
        <path class="eye" d="M-4-1h1.5m5 0H4"/>
        <path class="mouth" d="M-2 3q2 1 4 0"/>
        <path class="skin" d="M-2 5h4v4h-4z"/>
        <path class="body" d="M-7 8-11 11l-2 7 3 1 3-5v12h14V14l3 5 3-1-2-7-4-3z"/>
        <path class="shirt" d="M-2 8 0 11l2-3 3 2-2 5h-6l-2-5z"/>
        <path class="arm" d="M-9 12-12 20m18-8 3 8"/>
        <circle class="hand" cx="-12" cy="20" r="1.7"/><circle class="hand" cx="9" cy="20" r="1.7"/>
        <path class="leg leg-a" d="M-4 20v8"/>
        <path class="leg leg-b" d="M4 20v8"/>
        <path class="shoe" d="M-6 28h4q1 2-1 2h-4zm8 0h4l2 2H2z"/>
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
  let speechSequence = 0;

  function addRecord(report) {
    const item = document.createElement("div");
    item.className = "rq-log-item";
    const date = new Date(report.submittedAt).toLocaleString("id-ID");
    const heading = document.createElement("div");
    heading.textContent = `${date} · ${report.name} (${report.role}): ${report.summary}`;
    item.append(heading);
    if (report.content) {
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = `Draf: ${report.content.title}`;
      details.append(summary);
      for (const [label, value] of [
        ["Caption", report.content.caption],
        ["Naskah", report.content.script],
        ["Arahan visual", report.content.visualBrief],
        ["Tagar", report.content.hashtags.join(" ")],
      ]) {
        const paragraph = document.createElement("p");
        paragraph.textContent = `${label}: ${value}`;
        details.append(paragraph);
      }
      item.append(details);
    }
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
      const person = document.createElement("span");
      person.className = "rq-person";
      person.setAttribute("aria-hidden", "true");
      const hair = document.createElement("i");
      hair.setAttribute("aria-hidden", "true");
      person.append(hair);
      const label = document.createElement("span");
      label.className = "rq-worker-name";
      label.textContent = `${name} · ${role}`;
      const state = document.createElement("span");
      state.className = "rq-worker-status";
      state.textContent = name === current ? "berjalan" : finished.has(name) ? "bekerja" : "duduk";
      item.append(person, label, state);
      seats.append(item);
    }
  }

  function setSpeech(first, second) {
    const sequence = ++speechSequence;
    lines[0].textContent = first;
    lines[1].textContent = second;
    const speaking = Boolean(first || second) && document.documentElement.dataset.aiVoiceMuted !== "true";
    bubble.classList.toggle("speaking", speaking);
    if (speaking) {
      if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
        window.speechSynthesis.cancel();
        const voice = new SpeechSynthesisUtterance([first, second].filter(Boolean).join(". "));
        voice.lang = "id-ID";
        voice.rate = 0.96;
        voice.pitch = avatar.classList.contains("female") ? 1.08 : 0.92;
        voice.onend = () => {
          if (sequence === speechSequence) bubble.classList.remove("speaking");
        };
        window.speechSynthesis.speak(voice);
      }
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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
      status.textContent = "Semua laporan sudah dicatat. Seluruh AI kembali mengerjakan konten.";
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
          status.textContent = `${name} kembali mengerjakan konten. AI berikutnya mulai melapor.`;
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

function updateOfficeNotice() {
  const notice = document.querySelector('#root main [class*="absolute bottom-3 left-3"]');
  if (!notice || notice.children.length < 3) return;
  const [heading, status, detail] = notice.children;
  const copy = [
    "Demo 3D low-poly · 20 karyawan + 5 AI kantin",
    "Gerakan dan laporan adalah simulasi visual; pekerja pada peta 3D tidak menjalankan tugas mandiri.",
    "Draf konten memerlukan model AI di backend. CCTV, hologram, dan gedung adalah ilustrasi, bukan kamera atau sistem fisik.",
  ];
  [heading, status, detail].forEach((node, index) => {
    if (node.textContent !== copy[index]) node.textContent = copy[index];
  });
}

function updateEmployeeDirectory() {
  const root = document.querySelector("#root");
  if (!root) return;
  const copy = new Map([
    ["BOS/CEO AI", "Bos · Pengarah Konten"],
    ["Sekretaris AI", "Sekretaris AI 1"],
    ["Bendahara AI", "Manajer AI"],
    ["Peneliti Produk AI", "Peneliti Audiens Konten AI"],
    ["Spesialis Affiliate AI", "Peneliti Referensi Konten AI"],
    ["Penulis Konten AI", "Penulis Konten AI"],
    ["Desainer Grafis AI", "Desainer Konten AI"],
    ["Pembuat Video AI", "Produser Video Konten AI"],
    ["Animator AI", "Animator Konten AI"],
    ["Penulis Cerita AI", "Penulis Naskah AI"],
    ["Spesialis YouTube AI", "Editor Konten YouTube AI"],
    ["Spesialis TikTok AI", "Editor Konten TikTok AI"],
    ["Pemasaran Digital AI", "Perencana Kampanye Konten AI"],
    ["Pembuat Website AI", "Desainer Materi Konten AI"],
    ["Pengembang Produk Digital AI", "Pengembang Aset Konten AI"],
    ["Customer Service AI", "Penulis Konten FAQ AI"],
    ["Peneliti Pasar AI", "Peneliti Tren Konten AI"],
    ["Analis Bisnis AI", "Analis Performa Konten AI"],
    ["Spesialis Otomatisasi AI", "Penyusun Alur Konten AI"],
    ["Pemeriksa Kualitas AI", "Pemeriksa Kualitas Konten AI"],
    ["Strategi perusahaan", "Strategi konten"],
    ["Prioritas dan supervisi", "Meninjau progres produksi konten"],
    ["Laporan dan jadwal", "Catatan laporan dan jadwal konten"],
    ["Antrean serta dokumen", "Antrean laporan dan arsip konten"],
    ["Transaksi dan saldo", "Memantau progres seluruh AI"],
    ["Pemeriksaan penarikan", "Menyusun ringkasan perkembangan kantor"],
    ["Riset kebutuhan", "Riset kebutuhan audiens"],
    ["Validasi konsep", "Validasi ide konten"],
    ["Program afiliasi", "Riset tren konten"],
    ["Optimasi konversi", "Riset referensi konten"],
    ["Artikel dan copy", "Artikel dan copy konten"],
    ["Eksekusi brief", "Menyusun konten sesuai brief"],
    ["Desain visual", "Desain visual konten"],
    ["Revisi aset", "Revisi aset konten"],
    ["Produksi video", "Produksi video konten"],
    ["Editing master", "Suntingan video konten"],
    ["Animasi visual", "Animasi konten"],
    ["Konsistensi gerak", "Konsistensi visual konten"],
    ["Naskah cerita", "Naskah dan cerita konten"],
    ["Alur dan karakter", "Alur cerita konten"],
    ["Konten YouTube", "Naskah konten YouTube"],
    ["Analitik kanal", "Evaluasi format konten"],
    ["Video vertikal", "Naskah video vertikal"],
    ["Penjadwalan unggahan", "Kalender ide konten"],
    ["Sistem kampanye", "Konsep kampanye konten"],
    ["Analisis performa", "Evaluasi performa konten"],
    ["Implementasi website", "Desain materi konten digital"],
    ["Responsivitas", "Layout aset konten"],
    ["Produk digital", "Paket aset konten"],
    ["Paket dan deliverable", "Paket materi konten"],
    ["Layanan pelanggan", "Konten FAQ dan edukasi"],
    ["Antrean pesanan", "Antrean ide FAQ"],
    ["Riset pasar", "Riset tren audiens"],
    ["Analisis kompetitor", "Pola konten publik"],
    ["Analisis unit bisnis", "Analisis kebutuhan konten"],
    ["Laporan keputusan", "Ringkasan evaluasi konten"],
    ["Workflow backend", "Workflow produksi konten"],
    ["Pemulihan gagal job", "Pemeriksaan draft gagal"],
    ["Quality assurance", "Pemeriksaan mutu konten"],
    ["Verifikasi hak dan hasil", "Pemeriksaan fakta dan hak cipta"],
    ["Ruang CEO", "Suite Bos"],
    ["Ruang Bendahara", "Ruang Manajer"],
    ["Ruang Sekretaris", "Suite Sekretaris 1"],
    ["Claude / Router", "Model AI belum dikonfigurasi"],
    ["Claude / ChatGPT", "Model AI belum dikonfigurasi"],
    ["Gemini / Video", "Model AI belum dikonfigurasi"],
    ["Claude", "Model AI belum dikonfigurasi"],
    ["ChatGPT", "Model AI belum dikonfigurasi"],
    ["Gemini", "Model AI belum dikonfigurasi"],
  ]);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.nodeValue.trim();
    const replacement = copy.get(value);
    if (replacement) node.nodeValue = node.nodeValue.replace(value, replacement);
  }
}

const observer = new MutationObserver(() => {
  document.querySelectorAll(".canvas-shell").forEach(mountQueue);
  updateOfficeNotice();
  updateEmployeeDirectory();
});
observer.observe(document.body, { childList: true, subtree: true });
document.querySelectorAll(".canvas-shell").forEach(mountQueue);
updateOfficeNotice();
updateEmployeeDirectory();
