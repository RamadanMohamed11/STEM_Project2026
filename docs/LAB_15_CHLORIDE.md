# LAB-15 — limited chloride test and comparison

Owner-approved scope: **chloride and a negative nitrate comparison only**. No carbonate/thiosulfate, sulfur dioxide, smell, ammonia-confirmation or complete unknown-anion scheme is advertised. The stable ID remains `exp-anions-015`. Local activation does not publish hosted records or certify curriculum alignment.

## Science and model

Each prepared 5 mL sample contains 0.010 M salt and 0.010 M nitric acid. A single 1 mL dropper supplies two 0.50 mL doses of 0.100 M AgNO₃. Nitric acid is included in the prepared sample; no practical acid preparation or hydrochloric-acid substitution is offered.

AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq). The finite chloride trial produces **0.00716605 g** modeled AgCl; the nitrate comparison produces none. These quantities replace the prototype's inconsistent concentration/gram inputs. Mass is conserved, including dissolved spectator material. The old definition export now aliases the canonical reviewed adapter rather than maintaining a second experiment.

The irreversible stoichiometric teaching approximation omits residual solubility, other halides/interferences, photodarkening and confirmatory tests. A white precipitate alone is not unique proof of chloride in an unknown sample. Scientific/safety content remains draft and requires teacher review. Avoid contact with silver nitrate and acidified solutions, use risk-assessed splash/PPE protection, and collect all silver mixtures as approved chemical waste; never imply drain disposal.

## Shared integration and evidence

`anionsBenchAdapter.ts` contains the experiment, amounts, ordered transfers and criteria. The existing finite engine forms actual solid. `PrecipitationActivity.tsx` provides keyboard/touch controls and a student-selected observation. A model-linked solid mesh uses the existing renderer; enlarged size is qualitative, not a measured yield. The observation is accepted only when the actual material and step criteria match. Results reuse the existing log and verified completion, not a second calculator.

The shared adapter gains an optional, validated precipitation protocol and a typed observation instrument. No separate store or persistence system is added. Existing per-experiment schema/version/quantity/log validation, Guided/Free pause, refresh, return and explicit reset remain authoritative. Earlier aluminium observations can later remain valid evidence after a permitted excess-reagent change; they are historical observations, not claims about current solid.

## Sources and verification

- [RSC negative ion tests](https://edu.rsc.org/experiments/testing-for-negative-ions/758.article): nitric acid before silver nitrate, white chloride precipitate, stains, and the wider confirmation context. Search-index content was accessible; the virtual activity deliberately omits the broader scheme.
- [Canadian Conservation Institute chloride test](https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/test-chloride-ions-iron-treatment-silver-nitrate.html): acidified silver test and interference context. This does not validate institutional waste procedures or certify the chosen virtual scale.

Focused protocol/content checks: **5/5**; Chrome at 1440/375px: **6/6**, no page errors. Actual pours, finite reagent doses, observations, refresh, results, Back/Forward, reset, one Canvas and no outer scroll were checked. Early implementation checks found and corrected missing material fields, an unsupported material role, a control naming issue and stale readiness expectations; those failed runs are not claimed as passes. Final full-suite/build and shared salt evidence follow in `TEST_RESULTS.md`.

Final LAB-15 checkpoint: typecheck, full lint and production build passed; full Node suite **608/608** passed (288.87 s), no skips/failures. Existing Vite large-chunk and Three/Rapier dependency deprecations remain separate. The final batch salt browser regression is still pending.
