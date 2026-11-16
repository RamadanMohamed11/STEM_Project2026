# LAB-01 — Existing salt laboratory review

16 November 2026. Scope: `exp-salt-water-001`; no replacement experiment, chemistry change, workflow rewrite, or hosted-data change.

## Science and content

- The guided demonstration uses 100 mL water and 5 g sodium chloride. These are the existing engine targets, not certified instrument readings or a measured dissolution rate.
- Reviewed the definition, tools/materials, learning text, workflow/session guards, measurements, results and assessment against that scope. The learning note now states that real salt can dissolve without stirring. This simulation waits for stirring as its teaching interaction; stirring changes dissolution rate, not equilibrium solubility.
- No approved Egyptian Ministry grade/term alignment or practical-lab certification is claimed. The existing scientific-review report remains historical; teacher review is still needed.
- References: [ACS — Why Does Water Dissolve Salt?](https://www.acs.org/middleschoolchemistry/lessonplans/chapter5/lesson3.html), [OpenStax — The Dissolution Process](https://openstax.org/books/chemistry/pages/11-1-the-dissolution-process), and [Journal of Chemical Education — Heating and Stirring](https://pubs.acs.org/doi/10.1021/acs.jchemed.0c00216).

## Regression boundaries

Existing salt controllers, step definitions, chemistry, camera/equipment gestures, hot-touch handling and liquid history remain authoritative. The two new laboratories use the other adapter branch. Returning to salt restores its own lease before mounting its original controllers; neither new adapter can advance salt steps.

Node checks cover salt workflow completion, Guided/Free pause and conflict handling, transfer conservation, hot-item undo/redo, measurement logging, versioned refresh snapshots, restart and session isolation. Real browser evidence and any visual timing failures are recorded separately in the LAB-01–03 section of [TEST_RESULTS.md](TEST_RESULTS.md). Passing Node tests is not relabelled as a fully passing rendered-stream regression.

The final 375px keyboard review passed three checks: mode/menu operation and two actual stopwatch records; refresh restoring both records and Free mode; and returning to Guided with no viewport overflow. It reported no page errors. `tests/browserSaltMobileReview.py` reproduces this review against a running local Vite server on `127.0.0.1:5176`; it does not inject scientific state. The complete decimal-transfer/mouse workflow is tested separately with the existing self-hosting `python tests/browserSmartTransfers.py`.

Fresh full salt run: **246/251 assertions passed; exit 1; 1001.04s**. All 45 selection and 16 reset checks passed. Continuous mouse stirring dissolved all 5 g, the actual 100 mL / 5 g workflow completed, and quantity conservation passed. Five visual timing checks failed: stream-motion sampling at operation 2; stream present outside flow at 4, 6, 9 and 12. A second full workflow was explicitly skipped for budget, and the final diagnostic state collection exceeded the harness budget. No console/page errors or source changes occurred; owned server/port cleanup succeeded. Evidence: `artifacts/lab01-salt-browser.log`, `lab01-salt-summary.json` and `lab01-salt-mobile.json`. Neither the salt source nor the acceptance helper was changed to hide these failures.

## Remaining limits

Desktop Chrome mobile emulation is not a physical-phone performance test. Same-tab storage is a convenience, not a permanent student record. Existing flaky rendered-stream sampling must be assessed from the fresh regression output; it must not be silently ignored or fixed by changing scientific assertions.
