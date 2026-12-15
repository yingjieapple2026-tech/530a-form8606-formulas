/**
 * Open reference formulas for IRC Section 530A ("Trump Account") vs. IRC Section 529 Plan vs. UTMA.
 * Verified against 2026-2027 federal statutory provisions (OBBBA / IRC § 530A, § 128, § 72(t), § 529, Form 8606).
 * Educational modeling code only — not tax, legal, or investment advice.
 */

export const STATUTORY_CONSTANTS_2026 = Object.freeze({
  currentYear: 2026,
  section530ACombinedCap: 5000,       // Annual non-exempt private + employer contribution limit
  employerTacpCapPerEmployee: 2500,   // IRC § 128 pre-tax employer match (counts INSIDE $5,000 cap)
  federalPilotSeed: 1000,             // One-time Treasury pilot seed (2025-2028 births, Form 4547, outside cap, $0 basis)
  dellFoundationZipGrant: 250,        // Private philanthropic grant (2016-2024 births, ZIP median <= $117,300, outside cap, $0 basis)
  secure2RothRolloverLifetimeCap: 35000,
  iraFirstHomePenaltyExemption: 10000,
  iraEarlyWithdrawalPenaltyRate: 0.10,
  utmaAnnualDividendDrag: 0.0025,
  ltcgZeroThreshold2026: 49450,
  ltcgFifteenThreshold2026: 545500,
});

// Simplified progressive 2026 single-filer federal LTCG brackets (IRS Topic 409).
// Does not stack external ordinary income or the 3.8% NIIT above $200,000 MAGI (IRS Pub 505 / NIIT).
export function computeProgressiveLtcgTax(gain, childTaxRate) {
  if (gain <= 0) return 0;
  const zeroRoom = childTaxRate >= 0.22 ? 0 : STATUTORY_CONSTANTS_2026.ltcgZeroThreshold2026;
  const inZero = Math.min(gain, zeroRoom);
  const afterZero = Math.max(0, gain - inZero);
  const fifteenRoom = Math.max(0, STATUTORY_CONSTANTS_2026.ltcgFifteenThreshold2026 - Math.max(zeroRoom, inZero));
  const inFifteen = Math.min(afterZero, fifteenRoom);
  const inTwenty = Math.max(0, afterZero - inFifteen);
  return inFifteen * 0.15 + inTwenty * 0.20;
}

export function getTargetAge(goal) {
  if (goal === "home") return 28;
  if (goal === "retirement") return 65;
  return 18;
}

// Note: Federal $1,000 pilot seed requires U.S. citizenship, valid SSN, and IRS Form 4547 election
// (2025-2028 births). Dell $250 grant initial deposit window closed Oct 9, 2026 for enrolled 2016-2024
// accounts in ZIPs <= $117,300 median income (modeled conditionally when dellZipEligible is true).
export function resolveSeedGrant(birthYear, dellZipEligible = false, federalConfirmed = false) {
  if (birthYear >= 2025 && birthYear <= 2028 && federalConfirmed === true) {
    return { amount: STATUTORY_CONSTANTS_2026.federalPilotSeed, source: "federal_pilot_4547" };
  }
  if (birthYear >= 2016 && birthYear <= 2024 && dellZipEligible === true) {
    return { amount: STATUTORY_CONSTANTS_2026.dellFoundationZipGrant, source: "dell_zip_grant" };
  }
  return { amount: 0, source: "none" };
}

/**
 * Computes IRC § 72 / Notice 2025-68 mixed-basis pro-rata tax and IRC § 72(t) penalty for a Section 530A account
 * after the childhood growth period ends on Jan 1 of the calendar year the beneficiary turns 18
 * (per Notice 2025-68 Q&A G-2, Trump Account status continues unless transferred; 2026 Form 8606 instructions
 * currently exclude Trump Accounts pending dedicated reporting). Applies childTaxRate as a flat effective rate.
 */
export function computeForm8606AfterTax({ grossBalance, parentAfterTaxBasis, childTaxRate, goal }) {
  const taxFreeBasis = Math.min(parentAfterTaxBasis, grossBalance);
  const taxablePortion = Math.max(0, grossBalance - taxFreeBasis);
  const taxableRatio = grossBalance > 0 ? taxablePortion / grossBalance : 0;
  const ordinaryIncomeTax = taxablePortion * childTaxRate;

  let earlyWithdrawalPenalty = 0;
  if (goal === "home") {
    // Traditional IRA allows up to $10,000 lifetime penalty-free distribution for qualified first-time home purchase
    earlyWithdrawalPenalty =
      Math.max(0, taxablePortion - STATUTORY_CONSTANTS_2026.iraFirstHomePenaltyExemption) *
      STATUTORY_CONSTANTS_2026.iraEarlyWithdrawalPenaltyRate;
  }
  // Note: goal === "college" qualifies for the higher-education § 72(t) penalty exception (ordinary tax still applies).
  // goal === "retirement" (age 65 >= 59.5) has 0 early withdrawal penalty.

  const totalTaxAndPenalty = ordinaryIncomeTax + earlyWithdrawalPenalty;
  return {
    grossBalance,
    taxFreeBasis,
    taxablePortion,
    taxableRatio,
    ordinaryIncomeTax,
    earlyWithdrawalPenalty,
    totalTaxAndPenalty,
    netSpendable: grossBalance - totalTaxAndPenalty,
  };
}

/**
 * Simulates apples-to-apples parent out-of-pocket contributions across Section 530A, 529 Plan, and UTMA.
 */
export function compareAccounts({
  birthYear = 2026,
  parentAnnual = 3000,
  employerAnnual = 0,
  annualReturn = 7.5,
  goal = "college",
  stateTaxRate = 0,
  childTaxRate = 0.12,
  dellZipEligible = false,
  federalConfirmed = false,
  targetAge,
} = {}) {
  const resolvedAge = targetAge ?? getTargetAge(goal);
  const startAge = Math.max(0, STATUTORY_CONSTANTS_2026.currentYear - birthYear);
  const r = annualReturn / 100;
  const rUtma = Math.max(0, r - STATUTORY_CONSTANTS_2026.utmaAnnualDividendDrag);
  const stateDed = stateTaxRate / 100;
  const ltcgRate = childTaxRate >= 0.22 ? 0.15 : 0.0;

  const grant = resolveSeedGrant(birthYear, dellZipEligible, federalConfirmed);
  const empC = Math.min(STATUTORY_CONSTANTS_2026.employerTacpCapPerEmployee, Math.max(0, employerAnnual));
  const parC = Math.min(
    Math.max(0, parentAnnual),
    Math.max(0, STATUTORY_CONSTANTS_2026.section530ACombinedCap - empC)
  );

  let b530a = grant.amount;
  let basis530a = 0;
  let zeroBasisInflows = grant.amount;

  let b529 = 0;
  let contrib529 = 0;
  let stateBonus529 = 0;

  let bUtma = 0;
  let contribUtma = 0;

  for (let age = startAge + 1; age <= resolvedAge; age++) {
    if (age <= 18) {
      b530a = (b530a + parC + empC) * (1 + r);
      basis530a += parC;
      zeroBasisInflows += empC;

      const stateBoost = parC * stateDed;
      b529 = (b529 + parC + stateBoost) * (1 + r);
      contrib529 += parC + stateBoost;
      stateBonus529 += stateBoost;

      bUtma = (bUtma + parC) * (1 + rUtma);
      contribUtma += parC;
    } else {
      b530a *= 1 + r;
      b529 *= 1 + r;
      bUtma *= 1 + rUtma;
    }
  }

  const s530a = computeForm8606AfterTax({
    grossBalance: b530a,
    parentAfterTaxBasis: basis530a,
    childTaxRate,
    goal,
  });

  const earn529 = Math.max(0, b529 - contrib529);
  let tax529 = 0;
  if (goal === "home") {
    tax529 = earn529 * (childTaxRate + STATUTORY_CONSTANTS_2026.iraEarlyWithdrawalPenaltyRate);
  } else if (goal === "retirement") {
    const rolloverFree = Math.min(STATUTORY_CONSTANTS_2026.secure2RothRolloverLifetimeCap, b529);
    const excessRatio = b529 > 0 ? Math.max(0, b529 - rolloverFree) / b529 : 0;
    tax529 = earn529 * excessRatio * (childTaxRate + STATUTORY_CONSTANTS_2026.iraEarlyWithdrawalPenaltyRate);
  }

  const earnUtma = Math.max(0, bUtma - contribUtma);
  const taxUtma = computeProgressiveLtcgTax(earnUtma, childTaxRate);

  return {
    inputs: { birthYear, startAge, targetAge: resolvedAge, goal, parC, empC, annualReturn, stateTaxRate, childTaxRate, grant },
    section530A: { ...s530a, zeroBasisInflows },
    plan529: { grossBalance: b529, stateBonusReinvested: stateBonus529, taxAndPenalty: tax529, netSpendable: b529 - tax529 },
    utma: { grossBalance: bUtma, ltcgRate, taxAndPenalty: taxUtma, netSpendable: bUtma - taxUtma },
  };
}
