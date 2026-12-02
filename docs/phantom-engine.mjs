/**
 * PhantomLedger — Deterministic Subscription Exorcism & Cashflow Seance Engine.
 * Zero external dependencies; runs identically in Node.js tests and browser UI.
 */

export const SAMPLE_SUBSCRIPTIONS = [
  {
    id: "sub-1",
    name: "Cloud GPU Orphan Cluster",
    category: "Infrastructure",
    amount: 84.0,
    cycle: "monthly",
    daysUnused: 47,
    exorcised: false,
  },
  {
    id: "sub-2",
    name: "Forgotten Stock Video Vault",
    category: "Media",
    amount: 39.0,
    cycle: "monthly",
    daysUnused: 92,
    exorcised: false,
  },
  {
    id: "sub-3",
    name: "Legacy Design Seat (Ghost User)",
    category: "SaaS",
    amount: 180.0,
    cycle: "annual",
    daysUnused: 140,
    exorcised: false,
  },
  {
    id: "sub-4",
    name: "Streaming Bundle + Add-ons",
    category: "Entertainment",
    amount: 29.99,
    cycle: "monthly",
    daysUnused: 21,
    exorcised: false,
  },
  {
    id: "sub-5",
    name: "AI Note Taker Pro",
    category: "Productivity",
    amount: 19.0,
    cycle: "monthly",
    daysUnused: 3,
    exorcised: false,
  },
  {
    id: "sub-6",
    name: "Domain Registrar Auto-Renew",
    category: "Infrastructure",
    amount: 72.0,
    cycle: "annual",
    daysUnused: 180,
    exorcised: false,
  },
  {
    id: "sub-7",
    name: "Gym Membership (Unused)",
    category: "Lifestyle",
    amount: 49.0,
    cycle: "monthly",
    daysUnused: 64,
    exorcised: true,
  },
];

export function normalizeMonthlyCost(amount, cycle = "monthly") {
  const num = Math.max(0, Number(amount) || 0);
  switch (String(cycle).toLowerCase()) {
    case "weekly":
      return +(num * (52 / 12)).toFixed(2);
    case "quarterly":
      return +(num / 3).toFixed(2);
    case "annual":
    case "yearly":
      return +(num / 12).toFixed(2);
    case "monthly":
    default:
      return +num.toFixed(2);
  }
}

/**
 * Classifies a subscription's spectral threat tier based on monthly drain & dormancy.
 */
export function classifySpirit(sub) {
  const monthly = normalizeMonthlyCost(sub.amount, sub.cycle);
  const dormant = Math.max(0, Number(sub.daysUnused) || 0);

  if (sub.exorcised) {
    return {
      tier: "BANISHED",
      label: "Banished Spirit",
      glyph: "🕯️",
      severity: 0,
      reason: "Successfully exorcised from recurring billing.",
    };
  }
  if (monthly >= 35 && dormant >= 30) {
    return {
      tier: "VAMPIRE",
      label: "Elder Vampire",
      glyph: "🩸",
      severity: 3,
      reason: `Draining $${monthly.toFixed(2)}/mo while untouched for ${dormant} days.`,
    };
  }
  if (dormant >= 45 || (monthly >= 25 && dormant >= 14)) {
    return {
      tier: "POLTERGEIST",
      label: "Poltergeist",
      glyph: "👻",
      severity: 2,
      reason: `Dormant ${dormant} days — high chance of forgotten auto-renewal.`,
    };
  }
  if (dormant >= 14) {
    return {
      tier: "WRAITH",
      label: "Restless Wraith",
      glyph: "🌫️",
      severity: 1,
      reason: `Lightly used (${dormant}d idle) — worth auditing before next cycle.`,
    };
  }
  return {
    tier: "FAMILIAR",
    label: "Loyal Familiar",
    glyph: "🐈‍⬛",
    severity: 0,
    reason: "Actively used and earning its keep.",
  };
}

/**
 * Computes complete ledger health, haunting threat level, and 12-month savings forecast.
 */
export function analyzeLedger(subscriptions, monthlyIncome = 3000, annualYieldPct = 4.5) {
  const list = Array.isArray(subscriptions) ? subscriptions : [];
  const income = Math.max(1, Number(monthlyIncome) || 3000);
  const monthlyRate = Math.max(0, Number(annualYieldPct) || 0) / 100 / 12;

  let activeMonthly = 0;
  let exorcisedMonthly = 0;
  let ghostMonthly = 0;
  let threatPoints = 0;

  const enriched = list.map((sub) => {
    const monthlyCost = normalizeMonthlyCost(sub.amount, sub.cycle);
    const annualCost = +(monthlyCost * 12).toFixed(2);
    const spirit = classifySpirit(sub);
    if (sub.exorcised) {
      exorcisedMonthly += monthlyCost;
    } else {
      activeMonthly += monthlyCost;
      if (spirit.severity >= 2) {
        ghostMonthly += monthlyCost;
      }
      threatPoints += spirit.severity * 14 + (spirit.severity > 0 ? Math.min(18, monthlyCost / 5) : 0);
    }
    return { ...sub, monthlyCost, annualCost, spirit };
  });

  activeMonthly = +activeMonthly.toFixed(2);
  exorcisedMonthly = +exorcisedMonthly.toFixed(2);
  ghostMonthly = +ghostMonthly.toFixed(2);

  const bleedRatio = +((activeMonthly / income) * 100).toFixed(1);
  const hauntScore = Math.min(100, Math.round(threatPoints));

  let hauntLevel = "SANCTIFIED";
  if (hauntScore >= 70) hauntLevel = "POSSESSED";
  else if (hauntScore >= 42) hauntLevel = "CURSED";
  else if (hauntScore >= 18) hauntLevel = "RESTLESS";

  // 12-month cumulative projection comparing Haunted Path vs Exorcised Path
  const forecast = [];
  let hauntedCum = 0;
  let exorcisedCum = 0;
  let investedSavings = 0;
  const potentialMonthlySave = +(exorcisedMonthly + ghostMonthly).toFixed(2);

  for (let m = 1; m <= 12; m++) {
    hauntedCum = +(hauntedCum + activeMonthly + exorcisedMonthly).toFixed(2);
    exorcisedCum = +(exorcisedCum + Math.max(0, activeMonthly - ghostMonthly)).toFixed(2);
    investedSavings = +((investedSavings + potentialMonthlySave) * (1 + monthlyRate)).toFixed(2);
    forecast.push({
      month: m,
      hauntedCumulative: hauntedCum,
      exorcisedCumulative: exorcisedCum,
      compoundedSavings: investedSavings,
    });
  }

  return {
    items: enriched,
    activeCount: enriched.filter((i) => !i.exorcised).length,
    exorcisedCount: enriched.filter((i) => i.exorcised).length,
    vampireCount: enriched.filter((i) => !i.exorcised && i.spirit.tier === "VAMPIRE").length,
    activeMonthly,
    activeAnnual: +(activeMonthly * 12).toFixed(2),
    exorcisedMonthly,
    exorcisedAnnual: +(exorcisedMonthly * 12).toFixed(2),
    ghostMonthly,
    ghostAnnual: +(ghostMonthly * 12).toFixed(2),
    bleedRatio,
    hauntScore,
    hauntLevel,
    forecast,
  };
}

export function generateExorcismGrimoire(analysis) {
  const targets = analysis.items.filter((i) => !i.exorcised && i.spirit.severity >= 1);
  const banished = analysis.items.filter((i) => i.exorcised);
  const lines = [
    `# PhantomLedger Exorcism Grimoire`,
    `- **Haunting Status**: ${analysis.hauntLevel} (Score: ${analysis.hauntScore}/100)`,
    `- **Active Monthly Drain**: $${analysis.activeMonthly.toFixed(2)}/mo ($${analysis.activeAnnual.toFixed(2)}/yr)`,
    `- **Recoverable Ghost Spend**: $${analysis.ghostMonthly.toFixed(2)}/mo ($${analysis.ghostAnnual.toFixed(2)}/yr)`,
    `- **Already Banished Savings**: $${analysis.exorcisedAnnual.toFixed(2)}/yr`,
    ``,
    `## Priority Exorcism Checklist`,
    ...(targets.length
      ? targets.map(
          (t) =>
            `- [ ] **${t.name}** (${t.spirit.label}) — $${t.monthlyCost.toFixed(2)}/mo ($${t.annualCost.toFixed(2)}/yr) · ${t.spirit.reason}`
        )
      : [`- All high-threat spirits have been banished!`]),
    ``,
    `## Banished Crypt (${banished.length})`,
    ...(banished.length
      ? banished.map((b) => `- [x] ~~${b.name}~~ — Saved $${b.annualCost.toFixed(2)}/yr`)
      : [`- None banished yet.`]),
  ];
  return lines.join("\n");
}
