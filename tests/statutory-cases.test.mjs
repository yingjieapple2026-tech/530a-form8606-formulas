import test from "node:test";
import assert from "node:assert/strict";
import { compareAccounts, computeForm8606AfterTax, resolveSeedGrant } from "../src/section530a.js";

test("2025-2028 births receive $1,000 federal pilot seed regardless of Dell ZIP toggle", () => {
  assert.deepEqual(resolveSeedGrant(2025, false), { amount: 1000, source: "federal_pilot_4547" });
  assert.deepEqual(resolveSeedGrant(2028, true), { amount: 1000, source: "federal_pilot_4547" });
});

test("2016-2024 births receive $250 Dell grant only when ZIP qualifies", () => {
  assert.deepEqual(resolveSeedGrant(2020, true), { amount: 250, source: "dell_zip_grant" });
  assert.deepEqual(resolveSeedGrant(2020, false), { amount: 0, source: "none" });
});

test("pre-2016 births receive no seed grant", () => {
  assert.deepEqual(resolveSeedGrant(2015, true), { amount: 0, source: "none" });
});

test("employer TACP counts inside the $5,000 annual Section 530A cap", () => {
  const res = compareAccounts({ birthYear: 2026, parentAnnual: 4000, employerAnnual: 2500 });
  assert.equal(res.inputs.empC, 2500);
  assert.equal(res.inputs.parC, 2500);
  assert.equal(res.inputs.empC + res.inputs.parC, 5000);
});

test("federal $1,000 pilot seed does not reduce the $5,000 annual cap and carries $0 tax basis", () => {
  const res = compareAccounts({ birthYear: 2026, parentAnnual: 2500, employerAnnual: 2500, goal: "college" });
  assert.equal(res.section530A.taxFreeBasis, 18 * 2500);
  assert.equal(res.section530A.zeroBasisInflows, 18 * 2500 + 1000);
});

test("Form 8606 mixed-basis pro-rata math computes exact tax-free basis vs taxable earnings", () => {
  const r = computeForm8606AfterTax({
    grossBalance: 100000,
    parentAfterTaxBasis: 40000,
    childTaxRate: 0.12,
    goal: "college",
  });
  assert.equal(r.taxFreeBasis, 40000);
  assert.equal(r.taxablePortion, 60000);
  assert.equal(r.taxableRatio, 0.6);
  assert.equal(r.ordinaryIncomeTax, 7200);
  assert.equal(r.earlyWithdrawalPenalty, 0);
  assert.equal(r.netSpendable, 92800);
});

test("529 Plan beats unmatched Section 530A for pure college funding", () => {
  const res = compareAccounts({
    birthYear: 2020,
    parentAnnual: 3000,
    employerAnnual: 0,
    stateTaxRate: 5,
    childTaxRate: 0.12,
    goal: "college",
    dellZipEligible: false,
  });
  assert.equal(res.plan529.taxAndPenalty, 0);
  assert(res.plan529.netSpendable > res.section530A.netSpendable);
});

test("Section 530A with employer TACP match beats 529 for college at age 18", () => {
  const res = compareAccounts({
    birthYear: 2026,
    parentAnnual: 3000,
    employerAnnual: 1000,
    stateTaxRate: 4,
    childTaxRate: 0.12,
    goal: "college",
  });
  assert.equal(Math.round(res.section530A.netSpendable), 144718);
  assert.equal(Math.round(res.plan529.netSpendable), 119662);
  assert.equal(Math.round(res.utma.netSpendable), 112055);
});

test("First-home withdrawal at age 28 applies the $10,000 Traditional IRA penalty exemption", () => {
  const r = computeForm8606AfterTax({
    grossBalance: 100000,
    parentAfterTaxBasis: 40000,
    childTaxRate: 0.12,
    goal: "home",
  });
  // Taxable = $60,000 -> ordinary tax $7,200 + 10% penalty on ($60,000 - $10,000) = $5,000
  assert.equal(r.ordinaryIncomeTax, 7200);
  assert.equal(r.earlyWithdrawalPenalty, 5000);
  assert.equal(r.netSpendable, 87800);
});

test("Section 530A beats 529 for age-65 retirement due to SECURE 2.0 $35,000 Roth rollover cap", () => {
  const res = compareAccounts({
    birthYear: 2026,
    parentAnnual: 3000,
    employerAnnual: 1000,
    goal: "retirement",
    childTaxRate: 0.12,
  });
  assert.equal(res.section530A.earlyWithdrawalPenalty, 0);
  assert(res.section530A.netSpendable > res.plan529.netSpendable);
});
