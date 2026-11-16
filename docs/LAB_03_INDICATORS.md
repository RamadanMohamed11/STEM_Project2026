# LAB-03 — Exploring pH Indicators

16 November 2026. Stable ID: `exp-ph-003`; definition `ph-indicators`, version `1.0.0`. Existing details/lab/results routes are reused. This is a draft virtual sample set, not an approved real-lab procedure or confirmed syllabus mapping.

## Finite model and student activity

Three prepared stocks each start with 60 mL: 0.001 M HCl, water, and 0.001 M NaOH at 25 °C. Transfer 5 mL to each separately labeled sample beaker, test Universal pH Paper, compare the color chart, and enter an estimated pH and group. Six steps alternate physical transfers and tested readings. No Next button, page visit, test swatch or unsupported observation can complete the experiment.

The existing strong-acid/base reader derives model pH near 3, 7 and 11 from real dissolved-species molar masses (HCl 36.46 and NaOH 39.997 g/mol) and actual water volume. Aqueous species are tracked in grams; solvent is in mL. This does not use the older generic practice acid's whole-solution surrogate molar mass. Tests check solute and water conservation through actual pours.

| Indicator | Acid sample, about pH 3 | Water, about pH 7 | Base sample, about pH 11 | Limitation |
| --- | --- | --- | --- | --- |
| Universal pH Paper | About 3 | About 7 | About 11 | Whole-number schematic estimate; not calibrated meter precision |
| Methyl Orange | Red | Yellow | Yellow | Transition about 3.1–4.4; yellow does not distinguish neutral from basic |
| Litmus | Red | Purple | Blue | Broad transition, about 5–8; no precise pH |
| Phenolphthalein | Colorless | Colorless | Pink | Transition about 8.2–10; colorless does not prove neutrality; above pH 12 is explicitly outside this model |

Optional liquid-indicator swatches are separate trace tests derived from current sample pH. They do not dye the stock or pretend that a real dye dose/formulation was supplied. Only a current Universal pH Paper test can support a recorded estimate. Changed contents invalidate its pending test. Switching indicators, resetting or refreshing never restores a fake successful test.

## Scientific and safety limits

The ideal dilute model ignores activity corrections, dissolved carbon dioxide and solute volume; neutrality at pH 7 assumes about 25 °C. Mixing samples, titration, heat of neutralization and high-pH indicator decomposition are outside this guided activity. Keep samples separate and reset if Free-mode changes conflict with the guided state.

The guide/materials now match the implemented stocks, 5 mL samples, three flasks and three beakers. Earlier pH 1/13 examples, orange-at-neutral methyl orange, fixed 2 mL indicator doses, and an invented single litmus formula were removed from this activity's content. No historical migration or the report-only science review was rewritten.

Never taste, touch or smell real lab samples. Real work needs teacher-approved instructions, supplier-specific indicator hazards and activity-specific PPE. Some indicator formulations contain flammable solvents; gloves depend on the risk assessment. Nothing here authorizes students to prepare or handle real reagents independently.

## Integration and publication checklist

- Reuses the bench adapter, current renderer, authoritative engine, measurement log, session schema 2, validated completion and results from LAB-02. No new backend, account, renderer or scientific state store.
- Local supported registrations now include salt, volume and pH. The progress overview uses the real readiness/version/step count rather than labelling volume/pH Coming Soon, but no new account milestone is invented.
- Before publishing hosted content, the owner must activate the **existing** two experiment IDs in the existing simulation allowlist/catalog and confirm their intended publication state. Set each simulation ID to its own experiment ID, never salt. Review hosted about/objectives/model notes/materials against these versioned sources; do not overwrite unrelated admin edits or change their curriculum associations.
- The initial experiment migration restricts `simulation_id` with a PostgreSQL CHECK listing only salt. No later versioned migration expands it. A separate reviewed release migration must expand that existing constraint to these two supported IDs before an admin can save them as Demo; frontend descriptors do not bypass it. Preserve RLS/publication/content-review policies and historical migrations.
- No hosted mutation, database migration, new service, push or deployment was performed. Hosted Planned/draft rows remain intentionally gated until that separate release step. Authentication and scientific approval are not inferred from frontend readiness.
- Results/session limits are the same as LAB-02: same-tab restoration, explicit reset, no fabricated certificate/quiz result, and reopening the lab after a direct results refresh.

## References and verification

- [University of Wisconsin — indicator table](https://www2.chem.wisc.edu/deptfiles/genchem/tables/IndicatorTable.htm): methyl-orange range and acid/basic colors.
- [OpenStax — Acid-Base Titrations](https://openstax.org/books/chemistry-atoms-first-2e/pages/14-7-acid-base-titrations): indicator ranges and interpretation, including phenolphthalein.
- [ACS — secondary-school chemistry safety](https://www.acs.org/education/policies/middle-and-high-school-chemistry/safety.html): risk assessment and activity-specific precautions. RGB colors are our teaching palette, not measured spectra from these sources.

Actual Node/browser/build results, including any salt visual regression failures, are recorded in [TEST_RESULTS.md](TEST_RESULTS.md). Physical-device performance and independent teacher approval remain outstanding.
