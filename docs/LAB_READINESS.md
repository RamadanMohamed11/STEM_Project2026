# LAB-00A — Experiment readiness audit

**Public catalog release, 19 November 2026.** The existing Supabase production project now publishes 22 playable virtual labs. Migration `202611190001` expands the database's simulation-ID allowlist and publishes the 21 additional registered labs. LAB-22 remains outside the public catalog. The existing salt record and hosted curriculum records stay in place. The academic and safety review status of the published content remains draft.

The release snapshot uses the learning objectives, materials, and safety information from the deployed lab definitions. Five model notes were shortened to fit the existing 500-character field while retaining the relevant limitations. Grade and term filters use the application's existing curriculum links. No new Vercel build was needed for the catalog update.

Production verification used an anonymous Chrome session. All 22 catalog entries opened their matching start links, all six grade and term filters returned the expected experiments, and four laboratories rendered their 3D scenes at 1440 or 375 px with zero page errors. LAB-22 offered no start action. All 13 targeted readiness, curriculum, and catalog management tests passed, and the migration passed a transaction rollback trial before release.

**LAB-23 follow-up, 19 November 2026.** The local registry supports **22 available / 1 unavailable** experiments. The ethyl acetate lab supports heating, cooling and two validated model readings. LAB-22 remains planned pending specification approval. See [LAB_23_ESTERIFICATION.md](LAB_23_ESTERIFICATION.md).

**LAB-18–21 follow-up, 19 November 2026:** the validated local registry supports **21 available / 2 unavailable** experiments. Entries 022 and 023 are planned. Entries 018–021 have matching definitions, student controls and results. Hosted catalog publication is still managed separately.

| Added lab | Supported evidence |
| --- | --- |
| [LAB-18](LAB_18_EQUILIBRIUM.md) | Three concentration readings on the same reversible iron–thiocyanate sample |
| [LAB-19](LAB_19_DANIELL.md) | Signed voltmeter readings, broken bridge, and model deposit under load |
| [LAB-20](LAB_20_CHLORIDE_ELECTROLYSIS.md) | Copper deposition on both cathodes and virtual extraction accounting |
| [LAB-21](LAB_21_ORGANIC_ASSAY.md) | Dry water test and cloudy limewater after controlled heating and cooling |

**LAB-14–17 follow-up, 18–19 November 2026:** the validated local registry now contains **17 available / 6 unavailable** experiments. All seventeen raw Demo entries have matching canonical simulations; none is definition-only or identity-conflicted. The remaining IDs 018–023 are planned. This capability gate is independent of hosted publication, which is unchanged. Earlier inventories below remain historical.

| Added ID | Implemented scope | Scientific evidence |
| --- | --- | --- |
| `exp-catalysis-014` | Matched peroxide/control samples, finite MnO₂ portion, two connected gas syringes | Actual paired readings and active model time; illustrative kinetics, not measured constants |
| `exp-anions-015` | Owner-approved chloride test and negative comparison only | Finite AgNO₃ additions, actual AgCl solid and student observations |
| `exp-cations-016` | Owner-approved Cu²⁺, Fe²⁺, Fe³⁺, Al³⁺ with limited/excess NaOH | Actual hydroxide masses; aluminium solid converts into dissolved aluminate in excess |
| `exp-volumetric-titration-017` | Prepared Na₂CO₃/HCl trial with methyl orange | Two neutralization stages, carbonate pH, stable second endpoint and actual burette readings |

These are draft virtual activities requiring teacher review, not practical qualification or confirmed Ministry syllabus alignment. Details, approximations and references are in [LAB_14_CATALYST.md](LAB_14_CATALYST.md), [LAB_15_CHLORIDE.md](LAB_15_CHLORIDE.md), [LAB_16_CATIONS.md](LAB_16_CATIONS.md) and [LAB_17_CARBONATE.md](LAB_17_CARBONATE.md). Actual final checks are in [TEST_RESULTS.md](TEST_RESULTS.md).

**LAB-11–13 follow-up, 17 November 2026:** the local validated registry now contains **13 available / 10 unavailable** experiments. Dilute AC conductivity, the corrected finite sodium/water teacher demonstration and the owner-approved ammonia apparatus have real controls, model-driven completion and versioned sessions. Silver-chloride precipitation alone remains definition-only; nine have no integrated simulation. Fourteen raw Demo flags do not override these capability checks. Hosted publication/constraints and curriculum associations were not changed. See [LAB_11_CONDUCTIVITY.md](LAB_11_CONDUCTIVITY.md), [LAB_12_SODIUM.md](LAB_12_SODIUM.md), [LAB_13_AMMONIA.md](LAB_13_AMMONIA.md) and current [TEST_RESULTS.md](TEST_RESULTS.md). Earlier counts below are historical.

**LAB-07–10 follow-up, 17 November 2026:** the local registered inventory is now **10 available / 13 unavailable**. Heat of neutralization, corrected flame emission, approved prepared MgO/CO₂ comparison and finite halogen displacement/extraction have actual bench actions, required observations, identity-scoped sessions and results. The original carbonate/acid prototype is unregistered; only sodium/water and silver-chloride precipitation remain definition-only. There are no remaining identity-conflict rows in the canonical local registry. This supersedes the historical table/counts below. Hosted publication rows and constraints are unchanged. See [LAB07_10_IMPLEMENTATION.md](LAB07_10_IMPLEMENTATION.md) and [TEST_RESULTS.md](TEST_RESULTS.md).

**LAB-01–03 follow-up, 16 November 2026:** the versioned local registry now supports salt, volume and pH (**3 available / 20 unavailable**). `exp-volume-002` and `exp-ph-003` have real bench adapters, required student readings, completion evidence and results. This supersedes their original Planned rows and the 1/22 totals below, which describe the LAB-00A baseline. Hosted publication records were not changed. See [LAB_01_SALT_REVIEW.md](LAB_01_SALT_REVIEW.md), [LAB_02_VOLUME.md](LAB_02_VOLUME.md), [LAB_03_INDICATORS.md](LAB_03_INDICATORS.md) and the current verification section in [TEST_RESULTS.md](TEST_RESULTS.md).

16 November 2026. Student-facing availability now comes from a valid registered laboratory, not a raw catalog `demo` flag. No scientific definition, curriculum association, database record or provider setting was changed.

## Changes

`experimentReadiness.ts` provides a single readiness inventory and effective availability. Catalog counts, combined availability/search filters, lesson-only empty states, curriculum links, cards and details use the same gate. The existing public lab route continues to refuse unsupported definitions; unknown IDs never fall back to salt. Planned details remain readable through the catalog's View Experiment link, and no unsupported Start action is added.

Two historical raw-demo fallbacks now consistently say Coming Soon. Their tests were updated intentionally; this is not a relaxation of the simulation guard.

## All 23 IDs

| Experiment ID                  | Raw status | Integrated 3D | Readiness / next task               |
| ------------------------------ | ---------- | ------------- | ----------------------------------- |
| `exp-salt-water-001`           | demo       | Yes           | Ready adapter; review in LAB-01     |
| `exp-volume-002`               | planned    | No            | No integrated definition; LAB-02    |
| `exp-ph-003`                   | planned    | No            | No integrated definition; LAB-03    |
| `exp-colloids-004`             | planned    | No            | No integrated definition; LAB-04    |
| `exp-titration-005`            | demo       | No            | Engine definition only; LAB-05      |
| `exp-heat-dissolution-006`     | demo       | No            | Identity conflict; review in LAB-06 |
| `exp-heat-neutralization-007`  | planned    | No            | No integrated definition; LAB-07    |
| `exp-flame-tests-008`          | demo       | No            | Engine definition only; LAB-08      |
| `exp-oxides-009`               | demo       | No            | Identity conflict; review in LAB-09 |
| `exp-halogen-displacement-010` | planned    | No            | No integrated definition; LAB-10    |
| `exp-conductivity-011`         | planned    | No            | No integrated definition; LAB-11    |
| `exp-sodium-water-012`         | demo       | No            | Engine definition only; LAB-12      |
| `exp-ammonia-prep-013`         | planned    | No            | No integrated definition; LAB-13    |
| `exp-catalysis-014`            | planned    | No            | No integrated definition; LAB-14    |
| `exp-anions-015`               | demo       | No            | Engine definition only; LAB-15      |
| `exp-cations-016`              | planned    | No            | No integrated definition; LAB-16    |
| `exp-volumetric-titration-017` | planned    | No            | No integrated definition; LAB-17    |
| `exp-equilibrium-018`          | planned    | No            | No integrated definition; LAB-18    |
| `exp-daniell-cell-019`         | planned    | No            | No integrated definition; LAB-19    |
| `exp-electrolysis-020`         | planned    | No            | No integrated definition; LAB-20    |
| `exp-organic-detection-021`    | planned    | No            | No integrated definition; LAB-21    |
| `exp-ethylene-prep-022`        | planned    | No            | No integrated definition; LAB-22    |
| `exp-esterification-023`       | planned    | No            | No integrated definition; LAB-23    |

The raw-data inventory contains 7 demo flags; the validated playable count is **1**. The other **22** are Coming Soon for laboratory access. Four have engine-only definitions; two more have definitions whose activity conflicts with their catalog identity. `toPublicExperiment` already normalizes published metadata against the registry; the UI now applies the same rule even when given raw curriculum/demo fixtures.

## Verification

- New readiness tests enumerate every ID, partition 1 available / 22 planned, combine search with availability, and render all 23 cards/details to check actions and labels.
- TypeScript, ESLint and production build passed (Vite 1.81s; existing large-chunk warning).
- Real Chrome: **6 checks passed** at 1440px and 375px, no page errors or horizontal overflow. Catalog offers exactly one Start Experiment link (salt); curriculum does not label the unintegrated titration as ready; the planned volume lab URL creates no Canvas or salt fallback. Evidence: `artifacts/lab00a-browser.json`, `output/playwright/lab00a-*`.
- **Final full suite: 554/554 passed**, zero failures/skips/cancellations, **163.9s** (`artifacts/lab00a-tests-final.log`). Initial run: 553/554 passed; the sole failure expected the former Lab Unavailable wording. The updated lesson test passed independently. No scientific assertions were weakened.

This is implementation readiness, not teacher approval or verified Ministry syllabus alignment. Live hosted rows may have separate edits; no remote catalog mutation or deployment was performed.

## LAB-04–06 follow-up — 16 November 2026

The current local registry supports **6 available / 17 unavailable** laboratories: salt, volume, pH, solutions/colloids, acid/base titration and heat-of-solution calorimetry. Three remaining definitions are engine-only (flame tests, sodium/water, chloride precipitation); oxide comparison retains its independent identity conflict; thirteen have no implemented definition. Historical counts above describe earlier checkpoints. LAB-06 now uses the owner-selected two-solute calorimetry activity; the old copper prototype remains unregistered. Hosted Planned/draft rows and the hosted simulation-ID constraint are not changed. See [LAB04_06_IMPLEMENTATION.md](LAB04_06_IMPLEMENTATION.md).
