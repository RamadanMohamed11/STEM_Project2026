# LAB-16 — four cations with limited and excess NaOH

The owner approved Cu²⁺, Fe²⁺, Fe³⁺ and Al³⁺ with NaOH only. Stable ID: `exp-cations-016`; no ammonia test, unknown-mixture analysis or official curriculum approval is implied. Hosted publication is unchanged.

## Quantities, reactions and limits

Four separate prepared 5 mL samples contain 0.010 M metal ions: CuSO₄, FeSO₄, FeCl₃ and 0.005 M Al₂(SO₄)₃. A prepared 1 mL, 1.0 M NaOH dropper supplies 0.10/0.10/0.15/0.15 mL limited doses, followed by 0.10 mL excess per sample. Total reagent use is 0.90 mL. These are virtual model inputs, not reagent preparation instructions.

The finite balanced molecular reactions retain all counterions. Net equations are M²⁺ + 2OH⁻ → M(OH)₂ and M³⁺ + 3OH⁻ → M(OH)₃, with aqueous ions and solid hydroxides. Actual modeled precipitates are blue Cu(OH)₂, initial green Fe(OH)₂, brown Fe(OH)₃ and white Al(OH)₃. Only the supplied aluminium solid has a permitted excess-base reaction:

Al(OH)₃(s) + OH⁻(aq) → [Al(OH)₄]⁻(aq).

The engine converts finite solid and NaOH into dissolved sodium tetrahydroxyaluminate, retaining the sodium counterion. It does not use a color lookup to erase the solid. One trial produces 0.0059 g of that modeled dissolved formula-unit material. The other three hydroxides remain after excess reagent.

Stoichiometric conversion approximates precipitation/complex formation. Residual solubility, hydrolysis, Fe(II) air oxidation, ageing and competing ligands are omitted. A visible color pattern in known prepared samples is not unique proof of an unknown ion. Teacher review and risk-assessed splash/PPE protection remain necessary; avoid NaOH burns and metal-salt exposure, and collect all mixtures for approved chemical waste.

## Integration and evidence

`cationsBenchAdapter.ts` reuses LAB-15's validated precipitation protocol, finite engine transfers, renderer, observation component, instrument log, results and versioned per-experiment session. Twenty ordered actions require each sample transfer, limited dose, initial observation, excess dose and final observation. Historical observations remain evidence even after later permitted dissolution. No new store, backend or publication rule is added.

## References and verification

- [RSC microscale positive-ion reactions with NaOH](https://edu.rsc.org/experiments/microscale-reactions-of-positive-ions-with-sodium-hydroxide/757.article): expected hydroxides and aluminium dissolution in excess. Indexed content was accessible; direct article access was restricted.
- [Open University: aqueous chemistry of aluminium](https://www.open.edu/openlearn/mod/oucontent/view.php?id=20880&section=4.1): aluminium hydroxide precipitation and tetrahydroxyaluminate in excess hydroxide.

Focused initial checks: **23/23**, including actual four-ion completion, mass conservation, aluminium product, historical readings, refresh, reset, Free-mode pause and existing chloride/content/readiness regressions. A real-browser run exposed competition between partial aluminium precipitation and dissolution at short animation time steps. The excess-base reaction now waits until the prepared aluminium salt has precipitated; it cannot consume the limited dose prematurely. Observation controls wait for the actual chemical criterion. **18/18** final focused core/cation/chloride checks pass, including **10 ms** reaction steps that exercise this ordering.

Chrome: **6/6 checks passed**, at 1440 and 375 px, with zero page errors. All twenty actions, restoration, real results, Back/Forward, reset, one renderer and viewport bounds were checked through student controls. The mobile screenshot shows the three retained colored precipitates and the clear aluminium tube, without outer scrolling. Evidence: `artifacts/lab16-browser-corrected.log`, `output/playwright/lab16-{completed,results}-*.png`. Final full-suite evidence is recorded in `TEST_RESULTS.md` after verification.

Final LAB-16 checkpoint: TypeScript, full ESLint and production build passed; **609/609 Node tests passed**, no failures/skips/cancellations, **1774.21 s** (`artifacts/lab16-full-tests-pass.log`). This unusually slow full run includes the final short-time-step ordering correction; it supersedes the earlier 609-test run before that correction. Existing dependency deprecation and large-bundle advisories remain.
