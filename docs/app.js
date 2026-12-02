import {
  SAMPLE_SUBSCRIPTIONS,
  analyzeLedger,
  generateExorcismGrimoire,
} from "./phantom-engine.mjs";

const STORAGE_KEY = "phantom_ledger_state_v1";

let state = loadState();
let currentFilter = "ALL";
let audioEnabled = true;
let audioCtx = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.subscriptions) && parsed.subscriptions.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback to sample
  }
  return {
    subscriptions: structuredClone(SAMPLE_SUBSCRIPTIONS),
    monthlyIncome: 3000,
    annualYieldPct: 4.5,
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function playRitualChord(type = "banish") {
  if (!audioEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    const now = audioCtx.currentTime;
    const freqs = type === "banish" ? [293.66, 440, 587.33, 880] : [220, 261.63, 329.63];
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type === "banish" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.045 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.6);
    });
  } catch {
    // audio blocked before gesture
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

// Ambient Seance Particle Canvas
const seanceCanvas = document.getElementById("seance-canvas");
const sCtx = seanceCanvas.getContext("2d");
let auraColor = [255, 59, 107];
const particles = Array.from({ length: 44 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  r: 1.2 + Math.random() * 2.6,
  vy: -(0.2 + Math.random() * 0.65),
  vx: (Math.random() - 0.5) * 0.35,
  alpha: 0.2 + Math.random() * 0.55,
}));

function resizeSeance() {
  seanceCanvas.width = window.innerWidth;
  seanceCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeSeance);
resizeSeance();

function animateSeance() {
  sCtx.clearRect(0, 0, seanceCanvas.width, seanceCanvas.height);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -10) {
      p.y = seanceCanvas.height + 10;
      p.x = Math.random() * seanceCanvas.width;
    }
    if (p.x < -10) p.x = seanceCanvas.width + 10;
    if (p.x > seanceCanvas.width + 10) p.x = -10;

    sCtx.beginPath();
    sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    sCtx.fillStyle = `rgba(${auraColor[0]}, ${auraColor[1]}, ${auraColor[2]}, ${p.alpha})`;
    sCtx.fill();
  }
  requestAnimationFrame(animateSeance);
}
animateSeance();

function drawOuijaChart(analysis) {
  const canvas = document.getElementById("ouija-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const pad = { top: 26, right: 32, bottom: 42, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const data = analysis.forecast;
  const maxVal = Math.max(
    100,
    ...data.map((d) => Math.max(d.hauntedCumulative, d.exorcisedCumulative, d.compoundedSavings))
  );

  const xAt = (idx) => pad.left + (idx / (data.length - 1)) * plotW;
  const yAt = (val) => pad.top + plotH - (val / maxVal) * plotH;

  // Grid lines
  ctx.strokeStyle = "rgba(167, 123, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.font = "12px Inter, sans-serif";
  ctx.fillStyle = "#a99bc4";
  for (let i = 0; i <= 4; i++) {
    const val = (maxVal / 4) * i;
    const y = yAt(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(val).toLocaleString()}`, 12, y + 4);
  }

  // Month labels
  data.forEach((d, idx) => {
    const x = xAt(idx);
    ctx.fillStyle = "#a99bc4";
    ctx.fillText(`M${d.month}`, x - 10, H - 14);
  });

  function drawLine(key, color, dashed = false) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    if (dashed) ctx.setLineDash([7, 6]);
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    data.forEach((d, idx) => {
      const x = xAt(idx);
      const y = yAt(d[key]);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // End point marker
    const last = data[data.length - 1];
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(xAt(data.length - 1), yAt(last[key]), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawLine("hauntedCumulative", "#ff3b6b", true);
  drawLine("exorcisedCumulative", "#38f2a2", false);
  drawLine("compoundedSavings", "#ffb84d", false);
}

function render() {
  const analysis = analyzeLedger(state.subscriptions, state.monthlyIncome, state.annualYieldPct);

  // Update Aura Color & Badge
  const badge = document.getElementById("haunt-badge");
  badge.textContent = analysis.hauntLevel;
  badge.className = `haunt-badge level-${analysis.hauntLevel.toLowerCase()}`;

  const ringFg = document.getElementById("ring-progress");
  const circumference = 2 * Math.PI * 56;
  const offset = circumference - (analysis.hauntScore / 100) * circumference;
  ringFg.style.strokeDashoffset = String(offset);

  const auraDesc = document.getElementById("aura-description");
  if (analysis.hauntLevel === "POSSESSED") {
    auraColor = [255, 59, 107];
    ringFg.style.stroke = "#ff3b6b";
    auraDesc.textContent = "Elder vampires are draining your monthly cashflow. Perform an exorcism ritual below.";
  } else if (analysis.hauntLevel === "CURSED") {
    auraColor = [255, 184, 77];
    ringFg.style.stroke = "#ffb84d";
    auraDesc.textContent = "Dormant poltergeists still linger in your billing cycle. Banish idle charges to reclaim yield.";
  } else if (analysis.hauntLevel === "RESTLESS") {
    auraColor = [167, 123, 255];
    ringFg.style.stroke = "#a77bff";
    auraDesc.textContent = "Only faint wraiths remain. Review lightly used subscriptions before their next renewal.";
  } else {
    auraColor = [56, 242, 162];
    ringFg.style.stroke = "#38f2a2";
    auraDesc.textContent = "Ledger sanctified! Your recurring cashflow is cleansed of vampire charges.";
  }

  document.getElementById("haunt-score").textContent = String(analysis.hauntScore);
  document.getElementById("pill-vampires").textContent = `🩸 ${analysis.vampireCount} Vampires`;
  document.getElementById("pill-bleed").textContent = `⚡ ${analysis.bleedRatio}% Income Bleed`;

  document.getElementById("kpi-active-monthly").textContent = `$${analysis.activeMonthly.toFixed(2)}`;
  document.getElementById("kpi-active-annual").textContent = `$${analysis.activeAnnual.toFixed(2)} / year`;
  document.getElementById("kpi-ghost-monthly").textContent = `$${analysis.ghostMonthly.toFixed(2)}`;
  document.getElementById("kpi-ghost-annual").textContent = `$${analysis.ghostAnnual.toFixed(2)} / yr idle`;
  document.getElementById("kpi-saved-annual").textContent = `$${analysis.exorcisedAnnual.toFixed(2)}`;
  document.getElementById("kpi-saved-count").textContent = `${analysis.exorcisedCount} spirit${analysis.exorcisedCount === 1 ? "" : "s"} banished`;
  const yrEndComp = analysis.forecast[11]?.compoundedSavings || 0;
  document.getElementById("kpi-compounded").textContent = `$${yrEndComp.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById("kpi-yield-sub").textContent = `@ ${state.annualYieldPct}% APY if exorcised`;

  document.getElementById("lbl-income").textContent = `$${Number(state.monthlyIncome).toLocaleString()}`;
  document.getElementById("in-income").value = String(state.monthlyIncome);
  document.getElementById("lbl-apy").textContent = `${state.annualYieldPct}%`;
  document.getElementById("in-apy").value = String(state.annualYieldPct);

  // Render Spirit Cards
  const listEl = document.getElementById("spirit-list");
  const filtered = analysis.items.filter((item) => {
    if (currentFilter === "ALL") return !item.exorcised;
    if (currentFilter === "BANISHED") return item.exorcised;
    return !item.exorcised && item.spirit.tier === currentFilter;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="panel" style="text-align:center;color:var(--text-dim);">✨ No spirits matching this filter. Your crypt is quiet!</div>`;
  } else {
    listEl.innerHTML = filtered
      .map(
        (item) => `
      <article class="spirit-card tier-${item.spirit.tier}">
        <div class="spirit-glyph">${item.spirit.glyph}</div>
        <div>
          <div class="spirit-title-row">
            <span class="spirit-name">${item.name}</span>
            <span class="tier-tag ${item.spirit.tier}">${item.spirit.label}</span>
            <span class="tier-tag" style="background:rgba(255,255,255,0.06);color:#c4b5fd;">${item.category}</span>
          </div>
          <p class="spirit-reason">${item.spirit.reason}</p>
        </div>
        <div class="spirit-right">
          <div class="spirit-cost">$${item.monthlyCost.toFixed(2)}<small>/mo</small></div>
          ${
            item.exorcised
              ? `<button class="btn-resurrect" data-toggle-id="${item.id}">↺ Resurrect</button>`
              : `<button class="btn-exorcise" data-toggle-id="${item.id}">⚡ Exorcise</button>`
          }
        </div>
      </article>`
      )
      .join("");
  }

  // Bind Exorcise/Resurrect clicks
  listEl.querySelectorAll("[data-toggle-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-toggle-id");
      const target = state.subscriptions.find((s) => s.id === id);
      if (!target) return;
      target.exorcised = !target.exorcised;
      saveState();
      playRitualChord(target.exorcised ? "banish" : "summon");
      showToast(
        target.exorcised
          ? `🕯️ Exorcised "${target.name}" — reclaimed $${(target.amount * (target.cycle === "annual" ? 1 : 12)).toFixed(0)}/yr!`
          : `👻 Resurrected "${target.name}" back into active ledger.`
      );
      render();
    });
  });

  // Render Ouija Chart & Grimoire
  drawOuijaChart(analysis);
  document.getElementById("grimoire-output").textContent = generateExorcismGrimoire(analysis);
}

// Tab switching
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    render();
  });
});

// Filter buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Summon form
document.getElementById("summon-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("in-name").value.trim();
  const amount = Number(document.getElementById("in-amount").value);
  const cycle = document.getElementById("in-cycle").value;
  const category = document.getElementById("in-category").value;
  const daysUnused = Number(document.getElementById("in-days").value);
  if (!name || amount <= 0) return;

  state.subscriptions.unshift({
    id: `sub-${Date.now()}`,
    name,
    amount,
    cycle,
    category,
    daysUnused,
    exorcised: false,
  });
  saveState();
  playRitualChord("summon");
  showToast(`🔮 Bound "${name}" to the Crypt Ledger.`);
  document.getElementById("in-name").value = "";
  render();
});

// Sliders & utility buttons
document.getElementById("in-income").addEventListener("input", (e) => {
  state.monthlyIncome = Number(e.target.value);
  saveState();
  render();
});

document.getElementById("in-apy").addEventListener("input", (e) => {
  state.annualYieldPct = Number(e.target.value);
  saveState();
  render();
});

document.getElementById("btn-audio-toggle").addEventListener("click", (e) => {
  audioEnabled = !audioEnabled;
  e.target.textContent = audioEnabled ? "🔊 Ritual Audio: ON" : "🔇 Ritual Audio: OFF";
});

document.getElementById("btn-reset-demo").addEventListener("click", () => {
  state = {
    subscriptions: structuredClone(SAMPLE_SUBSCRIPTIONS),
    monthlyIncome: 3000,
    annualYieldPct: 4.5,
  };
  saveState();
  showToast("↻ Haunted demo ledger restored.");
  render();
});

document.getElementById("btn-copy-grimoire").addEventListener("click", async () => {
  const text = document.getElementById("grimoire-output").textContent;
  try {
    await navigator.clipboard.writeText(text);
    showToast("📜 Exorcism Grimoire copied to clipboard!");
  } catch {
    showToast("📜 Ready to copy from Grimoire box.");
  }
});

render();
