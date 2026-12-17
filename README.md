# IRC Section 530A ("Trump Account") & Form 8606 Reference Formulas

Open, zero-dependency JavaScript reference implementation and unit-tested benchmark fixtures modeling **IRC Section 530A ("Trump Accounts")** against **IRC Section 529 Plans** and **Custodial UTMAs** under 2026–2027 U.S. federal rules.

Interactive browser calculator using these exact formulas: **[530avs529.com](https://530avs529.com/)** ([open methodology & IRS citations](https://530avs529.com/methodology/)).

## Why This Repo Exists

Most simple compound-interest calculators treat a Section 530A account like a Roth IRA or ignore how basis mixes at age 18. This module explicitly encodes four statutory rules that change the after-tax winner:

1. **Mixed-Basis Pro-Rata Taxation (IRS Notice 2025-68):** Under Notice 2025-68 Q&A E-1/E-2, funds are generally locked during the childhood growth period through December 31 of the calendar year the child turns 17. On January 1 of the calendar year the child turns 18, general Traditional IRA distribution rules apply (per IRS Notice 2025-68 Q&A G-2, Trump Account status continues unless the governing agreement provides for transfer). After-tax parent contributions establish tax-free basis, whereas the **$1,000 Treasury pilot seed** (for eligible U.S. citizen children with valid SSNs born 2025–2028 via IRS Form 4547), the **$250 Michael & Susan Dell Foundation ZIP grant** (for 2016–2024 accounts in ZIP codes with median income <= $117,300 enrolled before the Oct 9, 2026 deposit cutoff), **employer TACP contributions**, and **all investment earnings** carry **$0 tax basis**. Distributions are taxed pro-rata under IRC § 72 / Notice 2025-68 (not aggregated with other Traditional/SEP/SIMPLE IRAs; note: 2026 IRS Form 8606 instructions currently exclude Trump Accounts pending dedicated post-growth-period reporting). Under **IRS Form 8615 / Topic 553 (Kiddie Tax)**, unearned income above $2,700 for children at **age 18** and **full-time students ages 19–23** whose earned income does not exceed half of their support may be taxed at the parents' marginal rate.
2. **Employer TACP Cap Interaction (IRC § 128):** Employer contributions up to **$2,500/yr per employee** are excluded from federal gross income (subject to applicable payroll/FICA tax rules per IRS IRB 2026-37) and count **inside** the combined **$5,000 annual Section 530A cap**. Federal pilot seeds, qualified general contributions from states or charities, qualifying philanthropic grants, and qualified rollovers sit outside the $5,000 cap.
3. **Goal-Dependent IRC § 72(t) Penalties & Simplified Tax Modeling:** Qualified higher-education distributions avoid the 10% early Traditional IRA penalty (ordinary federal income tax still applies to the taxable share); first-home withdrawals exempt the first **$10,000** from the 10% penalty; age-65 retirement withdrawals carry zero early penalty. The module applies `childTaxRate` as a **flat effective federal rate** (approximating staged withdrawals rather than a single-year lump-sum jump into the 37% bracket), and the UTMA baseline applies progressive 2026 single-filer federal LTCG brackets (0% / 15% / 20% per IRS Topic 409) without stacking external ordinary income or the 3.8% Net Investment Income Tax (NIIT) above $200,000 MAGI (IRS Pub 505 / NIIT).
4. **529 SECURE 2.0 Limit:** Qualified education distributions are 100% tax-free, while non-education retirement modeling applies a simplified **$35,000 lifetime beneficiary Roth IRA rollover cap** at age 65 (actual multi-year rollovers are subject to annual IRA contribution limits, earned income, a 15-year account age rule, and 5-year contribution seasoning per IRS Topic 313).

## Funding assumptions

The baseline uses zero for unconfirmed deposits, employer contributions and state benefits. Set `federalConfirmed: true` only to model a confirmed $1,000 federal seed in the 2025–2028 birth cohort. See the [IRS instructions for Form 4547](https://www.irs.gov/instructions/i4547) for the separate election and eligibility requirements. For older cohorts, the legacy option `dellZipEligible: true` models a confirmed deposit. A ZIP code alone does not establish receipt. The funded examples below explicitly assume the listed deposits. In the fixture CSV, compare `unconfirmed_low_contribution` with `confirmed_low_contribution` for a fixed $500 annual family contribution and a 4% assumed state benefit.

## Run Tests & Regenerate Benchmark CSV

Requires Node.js >= 20 (zero `npm install` needed):

```bash
npm test
npm run fixtures
```

## Sample 2026–2027 Benchmark Outputs (`7.5%` Annual Return)

Generated from [fixtures/scenarios-2026.csv](fixtures/scenarios-2026.csv):

| Scenario | Birth Yr | Goal (Age) | Parent / Emp TACP | State 529 / Tax | Seed | 530A Net | 529 Net | UTMA Net | Leader |
| :--- | :---: | :--- | :---: | :---: | :---: | ---: | ---: | ---: | :---: |
| Newborn + Employer Match | 2026 | College (18) | $3,000 / $1,000 | 4% / 12% | $1,000 | **$144,718** | $119,662 | $110,764 | 530A |
| Newborn, No Employer Match | 2026 | College (18) | $3,000 / $0 | 5% / 12% | $1,000 | $110,967 | **$120,813** | $110,764 | 529 |
| 2020 Child + Dell ZIP Grant | 2020 | College (18) | $2,500 / $0 | 4% / 12% | $250 | $47,696 | **$51,494** | $48,675 | 529 |
| First Home Down Payment | 2026 | Home (28) | $3,000 / $1,000 | 4% / 12% | $1,000 | **$265,416** | $204,724 | $207,306 | 530A |
| Max $5k Cap to Retirement | 2026 | Retire (65) | $2,500 / $2,500 | 4% / 12% | $1,000 | **$5,154,103** | $2,346,327 | $2,048,225 | 530A |
| 22% Bracket, No Match | 2026 | College (18) | $4,000 / $0 | 5% / 22% | $1,000 | $138,369 | **$161,083** | $137,796 | 529 |

## Simultaneous Three-Milestone Comparison (Same Family Inputs: Age 18, Age 28, Age 65)

Holding the same 2026 newborn inputs constant (`parentAnnual: 2500`, `annualReturn: 7.5`, `stateTaxRate: 0`, `childTaxRate: 0.12`, `federalConfirmed: true` for the $1,000 Form 4547 pilot seed) shows why no single account wins every withdrawal goal. Each row below models an independent full-balance exit produced directly by `compareAccounts()` in `src/section530a.js` (and displayed side-by-side on the interactive three-goal worksheet at [530avs529.com](https://530avs529.com/)):

| Independent Exit Milestone (`$2,500/yr` parent, `$0` employer) | 530A Trump Account | 529 Plan | UTMA Custodial | Leader |
| :--- | ---: | ---: | ---: | :---: |
| Age 18 — Qualified College | $93,012 | **$95,883** | $93,379 | 529 |
| Age 28 — First Home Down Payment | $170,951 | $164,042 | **$173,991** | UTMA |
| Age 65 — Retirement | **$2,628,169** | $2,256,375 | $2,048,225 | 530A |

Adding a **$1,000/yr employer TACP match** (`employerAnnual: 1000`, inside the $5,000 annual cap under IRC § 128) leaves the 529 and UTMA columns unchanged while lifting the 530A after-tax balance to **$126,763** at Age 18, **$232,608** at Age 28, and **$3,638,543** at Age 65. Note that 2026 IRS Form 8606 instructions exclude Trump Accounts; Form 5498-TA Box 5 tracks cumulative basis and Box 6 reports year-end fair market value.

## Disclaimer

Educational reference formulas only — not tax, legal, or investment advice. Verify personal tax treatment against primary IRS guidance ([IRC § 530A / OBBBA Provisions](https://www.irs.gov/newsroom/one-big-beautiful-bill-provisions), [IRS Form 8606](https://www.irs.gov/forms-pubs/about-form-8606), [IRS Topic 313](https://www.irs.gov/taxtopics/tc313)).
