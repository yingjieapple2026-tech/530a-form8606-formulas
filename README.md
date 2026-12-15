# IRC Section 530A ("Trump Account") & Form 8606 Reference Formulas

Open, zero-dependency JavaScript reference implementation and unit-tested benchmark fixtures modeling **IRC Section 530A ("Trump Accounts")** against **IRC Section 529 Plans** and **Custodial UTMAs** under 2026–2027 U.S. federal rules.

Interactive browser calculator using these exact formulas: **[530avs529.com](https://530avs529.com/)** ([open methodology & IRS citations](https://530avs529.com/methodology/)).

## Why This Repo Exists

Most simple compound-interest calculators treat a Section 530A account like a Roth IRA or ignore how basis mixes at age 18. This module explicitly encodes four statutory rules that change the after-tax winner:

1. **Form 8606 Mixed-Basis Pro-Rata Taxation:** On January 1 of the calendar year the child turns 18, a Section 530A account converts into a standard Traditional IRA. After-tax parent contributions establish tax-free basis, whereas the **$1,000 Treasury pilot seed** (2025–2028 births via IRS Form 4547), the **$250 Michael & Susan Dell Foundation ZIP grant** (2016–2024 births in ZIP codes with median income <= $117,300), **pre-tax employer TACP contributions**, and **all investment earnings** carry **$0 tax basis**. Withdrawals are taxed pro-rata under IRS Form 8606.
2. **Employer TACP Cap Interaction (IRC § 128):** Employer contributions up to **$2,500/yr per employee** are tax-free to the employee but count **inside** the combined **$5,000 annual Section 530A cap**. Seed grants sit outside the $5,000 cap.
3. **Goal-Dependent IRC § 72(t) Penalties:** Qualified higher-education distributions avoid the 10% early Traditional IRA penalty (ordinary federal income tax still applies to the taxable share); first-home withdrawals exempt the first **$10,000** from the 10% penalty; age-65 retirement withdrawals carry zero early penalty.
4. **529 SECURE 2.0 Limit:** Qualified education distributions are 100% tax-free, while non-education retirement modeling applies the **$35,000 lifetime beneficiary Roth IRA rollover cap**.

## Run Tests & Regenerate Benchmark CSV

Requires Node.js >= 20 (zero `npm install` needed):

```bash
npm test
npm run fixtures
```

## Sample 2026–2027 Benchmark Outputs (`7.5%` Annual Return)

Generated from [fixtures/scenarios-2026.csv](fixtures/scenarios-2026.csv):

| Scenario | Birth Yr | Goal (Age) | Parent / Emp TACP | Seed | 530A Net | 529 Net | UTMA Net | Leader |
| :--- | :---: | :--- | :---: | :---: | ---: | ---: | ---: | :---: |
| Newborn + Employer Match | 2026 | College (18) | $3,000 / $1,000 | $1,000 | **$144,718** | $119,662 | $112,055 | 530A |
| Newborn, No Employer Match | 2026 | College (18) | $3,000 / $0 | $1,000 | $110,967 | **$120,813** | $112,055 | 529 |
| 2020 Child + Dell ZIP Grant | 2020 | College (18) | $2,500 / $0 | $250 | $47,696 | **$51,494** | $48,675 | 529 |
| First Home Down Payment | 2026 | Home (28) | $3,000 / $1,000 | $1,000 | **$265,416** | $204,724 | $225,634 | 530A |
| Max $5k Cap to Retirement | 2026 | Retire (65) | $2,500 / $2,500 | $1,000 | **$5,154,103** | $2,346,327 | $2,505,665 | 530A |
| 22% Bracket, No Match | 2026 | College (18) | $4,000 / $0 | $1,000 | $138,369 | **$161,083** | $137,796 | 529 |

## Disclaimer

Educational reference formulas only — not tax, legal, or investment advice. Verify personal tax treatment against primary IRS guidance ([IRC § 530A / OBBBA Provisions](https://www.irs.gov/newsroom/one-big-beautiful-bill-provisions), [IRS Form 8606](https://www.irs.gov/forms-pubs/about-form-8606), [IRS Topic 313](https://www.irs.gov/taxtopics/tc313)).
