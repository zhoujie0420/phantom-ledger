import test from "node:test";
import assert from "node:assert/strict";
import {
  SAMPLE_SUBSCRIPTIONS,
  normalizeMonthlyCost,
  classifySpirit,
  analyzeLedger,
  generateExorcismGrimoire,
} from "../src/phantom-engine.mjs";

test("normalizeMonthlyCost converts weekly, monthly, quarterly, and annual cycles accurately", () => {
  assert.equal(normalizeMonthlyCost(120, "annual"), 10);
  assert.equal(normalizeMonthlyCost(90, "quarterly"), 30);
  assert.equal(normalizeMonthlyCost(29.99, "monthly"), 29.99);
  assert.equal(normalizeMonthlyCost(12, "weekly"), 52);
});

test("classifySpirit identifies Elder Vampire, Poltergeist, Loyal Familiar, and Banished tiers", () => {
  assert.equal(
    classifySpirit({ amount: 84, cycle: "monthly", daysUnused: 47, exorcised: false }).tier,
    "VAMPIRE"
  );
  assert.equal(
    classifySpirit({ amount: 180, cycle: "annual", daysUnused: 140, exorcised: false }).tier,
    "POLTERGEIST"
  );
  assert.equal(
    classifySpirit({ amount: 19, cycle: "monthly", daysUnused: 2, exorcised: false }).tier,
    "FAMILIAR"
  );
  assert.equal(
    classifySpirit({ amount: 49, cycle: "monthly", daysUnused: 64, exorcised: true }).tier,
    "BANISHED"
  );
});

test("analyzeLedger computes hauntScore, bleedRatio, and 12-month compounding savings forecast", () => {
  const analysis = analyzeLedger(SAMPLE_SUBSCRIPTIONS, 4000, 5.0);
  assert.equal(analysis.activeCount, 6);
  assert.equal(analysis.exorcisedCount, 1);
  assert.equal(analysis.vampireCount, 2);
  assert.equal(analysis.hauntLevel, "POSSESSED");
  assert.equal(analysis.forecast.length, 12);
  assert.ok(analysis.forecast[11].compoundedSavings > analysis.exorcisedAnnual);
});

test("exorcising all vampires drops hauntLevel to SANCTIFIED and updates grimoire markdown", () => {
  const sanctified = SAMPLE_SUBSCRIPTIONS.map((s) =>
    s.daysUnused >= 14 ? { ...s, exorcised: true } : s
  );
  const analysis = analyzeLedger(sanctified, 4000, 4.5);
  assert.equal(analysis.hauntScore, 0);
  assert.equal(analysis.hauntLevel, "SANCTIFIED");
  const md = generateExorcismGrimoire(analysis);
  assert.match(md, /SANCTIFIED/);
  assert.match(md, /All high-threat spirits have been banished/);
});
