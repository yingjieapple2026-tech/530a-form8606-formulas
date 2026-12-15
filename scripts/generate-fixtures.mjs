import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compareAccounts } from "../src/section530a.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const SCENARIOS = [
  { id: "unconfirmed_low_contribution", birthYear: 2026, federalConfirmed: false, parentAnnual: 500, employerAnnual: 0, annualReturn: 7.5, goal: "college", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: false },
  { id: "confirmed_low_contribution", birthYear: 2026, federalConfirmed: true, parentAnnual: 500, employerAnnual: 0, annualReturn: 7.5, goal: "college", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: false },
  { id: "newborn_2026_college_with_tacp", birthYear: 2026, federalConfirmed: true, parentAnnual: 3000, employerAnnual: 1000, annualReturn: 7.5, goal: "college", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: false },
  { id: "newborn_2026_college_no_tacp", birthYear: 2026, federalConfirmed: true, parentAnnual: 3000, employerAnnual: 0, annualReturn: 7.5, goal: "college", stateTaxRate: 5, childTaxRate: 0.12, dellZipEligible: false },
  { id: "dell_2020_college_no_tacp", birthYear: 2020, parentAnnual: 2500, employerAnnual: 0, annualReturn: 7.5, goal: "college", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: true },
  { id: "newborn_2026_first_home_age28", birthYear: 2026, federalConfirmed: true, parentAnnual: 3000, employerAnnual: 1000, annualReturn: 7.5, goal: "home", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: false },
  { id: "newborn_2026_retirement_age65_max_tacp", birthYear: 2026, federalConfirmed: true, parentAnnual: 2500, employerAnnual: 2500, annualReturn: 7.5, goal: "retirement", stateTaxRate: 4, childTaxRate: 0.12, dellZipEligible: false },
  { id: "high_bracket_22pct_college", birthYear: 2026, federalConfirmed: true, parentAnnual: 4000, employerAnnual: 0, annualReturn: 7.5, goal: "college", stateTaxRate: 5, childTaxRate: 0.22, dellZipEligible: false },
];

const header = [
  "scenario_id",
  "birth_year",
  "goal",
  "target_age",
  "parent_annual",
  "employer_tacp",
  "seed_grant",
  "530a_gross",
  "530a_basis",
  "530a_taxable_pct",
  "530a_net",
  "529_net",
  "utma_net",
  "winner",
].join(",");

const lines = [header];
for (const sc of SCENARIOS) {
  const r = compareAccounts(sc);
  const ranked = [
    { name: "530A", v: r.section530A.netSpendable },
    { name: "529", v: r.plan529.netSpendable },
    { name: "UTMA", v: r.utma.netSpendable },
  ].sort((a, b) => b.v - a.v);

  lines.push(
    [
      sc.id,
      sc.birthYear,
      sc.goal,
      r.inputs.targetAge,
      r.inputs.parC,
      r.inputs.empC,
      r.inputs.grant.amount,
      Math.round(r.section530A.grossBalance),
      Math.round(r.section530A.taxFreeBasis),
      (r.section530A.taxableRatio * 100).toFixed(1),
      Math.round(r.section530A.netSpendable),
      Math.round(r.plan529.netSpendable),
      Math.round(r.utma.netSpendable),
      ranked[0].name,
    ].join(",")
  );
}

const outPath = join(ROOT, "fixtures", "scenarios-2026.csv");
writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${SCENARIOS.length} benchmark scenarios -> ${outPath}`);
