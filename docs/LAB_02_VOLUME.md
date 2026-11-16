# LAB-02 — Measuring Liquid Volume

16 November 2026. Stable ID: `exp-volume-002`; definition `volume-reading`, version `1.0.0`. Public paths remain `/experiments/exp-volume-002`, `/lab` and `/results` beneath it.

## Student activity

1. Pour 35–45 mL from the 180 mL water stock into the existing 100 mL cylinder. The suggested pour is 42.6 mL; other amounts within the range also work.
2. Read the enlarged, model-driven concave meniscus. Choose Eye Level and Bottom; enter an estimate to the nearest 1 mL. Wrong position, edge or reading receives feedback and adds no record/evidence.
3. Transfer all the cylinder water into the receiving beaker. Only the settled physical transfer completes the final step.

The existing cylinder model and enlarged scale both use 2 mL divisions and 10 mL numbered marks. The answer window of ±1 mL is an activity acceptance tolerance, **not** Class B certification, manufacturer tolerance or experimentally measured uncertainty. The viewing line illustrates eye position without inventing fixed parallax offsets. Beaker graduations are approximate; the guide no longer claims universal ±5%, ±0.5 mL or exact pipette tolerances.

## Architecture

- `volumeBenchAdapter.ts` owns immutable definition/layout/activity configuration. Logical science IDs project once onto the existing rendered instance IDs, including `graduated-cylinder~2`; the core ID validator is not relaxed.
- `useBenchLiquidsStore` owns actual liquid state. The existing engine/controller performs pours and conserves water; no second scientific state/calculator/Canvas is created.
- `BenchReadingActivity` renders a scale from the live cylinder volume. `benchReading.ts` validates input. `benchAdapterSession` requires the activity's measurement-row ID before accepting its observation step. The generic Record Observation command cannot bypass a required reading.
- Measurements use the existing log with `graduated-cylinder`/`volume`/`mL`. Results distinguish the student's recorded estimate from current model values.
- Adapter snapshot schema 2 stores evidence and measurement links with experiment/definition/version identity. Old schema, bad JSON, invalid layout/quantities, wrong identities and missing reading evidence start fresh. Transient forms, popovers, tests and renderer objects are excluded. Writes remain throttled to once per second; explicit exit flushes.
- Guided/Free pause, explicit reset, supporting-page navigation and per-experiment isolation reuse the generic session service. The shell now recognizes every supported lab adapter as an immersive viewport.

## Publication and limits

The versioned local catalogs and admin simulation descriptors register this supported adapter. Hosted publication/status/registry rows remain separately controlled; no provider mutation, migration application, push or deployment is part of this delivery. A hosted row still marked Planned remains Planned. See [LAB_03_INDICATORS.md](LAB_03_INDICATORS.md) for the shared release checklist.

The lab is usable without an account/backend. Its measurements/results live in the current tab's session. Generic activity history is not automatically copied into the older salt-only milestone/account-progress recorder; no such completion is fabricated. A direct results refresh asks the student to reopen the lab to hydrate the matching session first.

## References and verification

Draft content remains subject to teacher review. [OpenStax — Measurement Uncertainty, Accuracy, and Precision](https://openstax.org/books/chemistry-2e/pages/1-5-measurement-uncertainty-accuracy-and-precision) supports reading the bottom of a concave meniscus and distinguishing resolution from accuracy. [UCSC teaching glassware guide](https://www.webassign.net/question_assets/ucscgencheml1/glassware/manual.html) explains eye-level reading and parallax.

Node tests and real desktop/375px student flows are documented with actual outcomes in [TEST_RESULTS.md](TEST_RESULTS.md). Reproduce the browser flow with `python tests/browserVolumeIndicators.py --url http://127.0.0.1:5176` against an isolated frontend-only Vite server; it uses rendered controls and no scientific store mutations.
