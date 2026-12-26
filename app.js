// HaikalWiki Dual-Ratio Studio Agent — Interactive UI Logic
let SPEC = null;

async function loadSpec() {
  try {
    const res = await fetch("haikalwiki_spec.json");
    SPEC = await res.json();
    renderAgents();
    renderSeoRubric();
    renderPlatforms();
    renderTests();
    renderJsonTemplate();
  } catch (err) {
    console.warn("Membuka tanpa HTTP server (fallback data aktif):", err);
    document.getElementById("spec-status").textContent = "Offline Mode (Gunakan server lokal untuk fetch JSON)";
  }
}

function setupNavigation() {
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".section");

  links.forEach(link => {
    link.addEventListener("click", () => {
      const target = link.dataset.target;
      links.forEach(l => l.classList.remove("active"));
      sections.forEach(s => s.classList.remove("active"));
      link.classList.add("active");
      const sec = document.getElementById(target);
      if (sec) sec.classList.add("active");
    });
  });
}

function renderAgents() {
  const container = document.getElementById("agent-roster-grid");
  if (!container || !SPEC) return;
  container.innerHTML = SPEC.agents.map(a => `
    <div class="card">
      <h3>${a.name}</h3>
      <p><strong>Ruang:</strong> ${a.room} &nbsp;|&nbsp; <span class="badge ok">${a.status_label}</span></p>
      <p style="margin-top:0.5rem;">${a.role}</p>
      <div style="margin-top:0.6rem;">
        ${a.tags.map(t => `<span class="tag">${t}</span>`).join("")}
      </div>
    </div>
  `).join("");
}

function renderSeoRubric() {
  const container = document.getElementById("seo-rubric-inputs");
  if (!container || !SPEC) return;
  container.innerHTML = SPEC.seo_rubric.components.map((c, idx) => `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;gap:1rem;">
      <label for="seo-${idx}" style="font-size:0.88rem;color:var(--text-main);">${c.name} (maks ${c.weight})</label>
      <input type="number" id="seo-${idx}" min="0" max="${c.weight}" value="${c.weight}" style="width:80px;" onchange="calcSeoScore()">
    </div>
  `).join("");
  calcSeoScore();
}

function calcSeoScore() {
  if (!SPEC) return;
  let total = 0;
  SPEC.seo_rubric.components.forEach((c, idx) => {
    const el = document.getElementById(`seo-${idx}`);
    let val = parseInt(el ? el.value : 0, 10) || 0;
    if (val > c.weight) val = c.weight;
    if (val < 0) val = 0;
    total += val;
  });
  const scoreEl = document.getElementById("seo-total-score");
  const statusEl = document.getElementById("seo-total-status");
  const fillEl = document.getElementById("seo-score-fill");

  if (scoreEl) scoreEl.textContent = `${total}/100`;
  if (fillEl) {
    fillEl.style.width = `${total}%`;
    fillEl.style.backgroundColor = total >= 85 ? "var(--success)" : (total >= 75 ? "var(--warning)" : "var(--danger)");
  }
  if (statusEl) {
    let label = "Failed (<75)";
    if (total >= 95) label = "Excellent (PASS)";
    else if (total >= 90) label = "Strong (PASS)";
    else if (total >= 85) label = "Pass (PASS)";
    else if (total >= 75) label = "Needs Revision (BLOCKED)";
    statusEl.textContent = label;
  }
}

function renderPlatforms() {
  const tbody = document.getElementById("platform-table-body");
  if (!tbody || !SPEC) return;
  tbody.innerHTML = SPEC.platforms.map(p => `
    <tr>
      <td>${p.platform}</td>
      <td><span class="tag">${p.ratio}</span></td>
      <td><span class="badge warn">${p.confirmation_required ? "Wajib Approval" : "Opsional"}</span></td>
    </tr>
  `).join("");
}

function renderTests() {
  const tbody = document.getElementById("tests-table-body");
  if (!tbody || !SPEC) return;
  tbody.innerHTML = SPEC.acceptance_tests.map(t => `
    <tr>
      <td><span class="tag">${t.id}</span></td>
      <td>${t.test}</td>
      <td>${t.criteria}</td>
    </tr>
  `).join("");
}

function renderJsonTemplate() {
  const pre = document.getElementById("json-contract-preview");
  if (!pre || !SPEC) return;
  pre.textContent = JSON.stringify(SPEC.job_contract_template, null, 2);
}

function simulateRaka() {
  const input = document.getElementById("idea-input").value.trim();
  const out = document.getElementById("raka-output");
  if (!input) {
    out.innerHTML = `<p style="color:var(--warning);">Masukkan ide atau topik terlebih dahulu.</p>`;
    return;
  }
  out.innerHTML = `
    <div class="grid-3" style="margin-top:1rem;">
      <div class="card">
        <h3>Rekomendasi 1 — Tutorial Praktis</h3>
        <p><strong>Topik:</strong> Panduan step-by-step ${input}.</p>
        <p><strong>Rasio:</strong> 9:16 &amp; 16:9</p>
        <span class="tag">Search Intent: Tutorial</span>
      </div>
      <div class="card">
        <h3>Rekomendasi 2 — Ulasan &amp; Perbandingan</h3>
        <p><strong>Topik:</strong> Analisis teknis dan perbandingan ${input}.</p>
        <p><strong>Rasio:</strong> 16:9 (30m) + Cutdown 9:16</p>
        <span class="tag">Search Intent: Comparison</span>
      </div>
      <div class="card">
        <h3>Rekomendasi 3 — Kreatif / Simulasi</h3>
        <p><strong>Topik:</strong> Simulasi visual ${input} (wajib label <em>FIKSI / SIMULASI / KONTEN EDUKASI</em> jika sintetis).</p>
        <p><strong>Rasio:</strong> 9:16 (60s)</p>
        <span class="tag">Label Fiksi Wajib</span>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  loadSpec();
});
