# LAB-07 — Heat of neutralization

17 November 2026. Local implementation of `exp-heat-neutralization-007` on the existing shared bench and routes.

- Actual prepared 50 mL nominal 1.0 M acid/base stocks; cup lid, two starting readings, real transfer/reaction and final thermometer reading.
- Opt-in reaction heat and thermal mixing preserve existing engine behavior for other vessels. Heat follows reacted moles, including full solution mass and cup heat capacity.
- Results use three recorded temperatures, actual solution mass and product moles. Rounding, heat exchange and carrier-volume/dilution assumptions are disclosed; no exact reference result is promised.
- Schema-4 per-tab evidence and quantities restore by matching ID/version. Free mode cannot advance the guide; conflicting material changes require explicit reset.
- Corrosive materials remain draft, with assessed protection and teacher review required. No preparation recipe, quiz expansion, backend publication or deployment.

Shared protocol capabilities also support the separately requested LAB-08–10 configurations; only explicit registration activates an activity. The existing salt path remains independent.

Verification uses `tests/advancedBenchProtocols.test.mjs` and `tests/browserAdvancedBenchProtocols.py`, plus the full project and salt regressions. Final batch results are recorded in `TEST_RESULTS.md`; they are not a claim of physical laboratory or phone performance.

Reference: [Davidson College heat-of-neutralization activity](https://www.chm.davidson.edu/vce/calorimetry/HeatofNeutralization.html). The virtual quantities and cup constants are explicit model choices.
