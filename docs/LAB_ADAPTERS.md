# LAB-00B — Shared laboratory adapter boundary

**LAB-02/03 extension:** volume and pH now have explicit production registrations. Their logical container IDs project through a cached immutable adapter onto existing rendered instances; canonical salt equipment remains separate. Required reading activities cannot be satisfied by the generic observation command. Volume estimates and pH-paper readings use the existing measurement log, with evidence linked to the recorded row. Snapshot schema **2** rejects older/malformed data and missing reading evidence. `AppShell` now uses the discriminated laboratory resolver so every supported lab fills the viewport. The original capability limits and test counts below are historical LAB-00B results; current scope/results are in the LAB-01–03 documents and [TEST_RESULTS.md](TEST_RESULTS.md).

16 November 2026. Builds on LAB-00A (`7c39336`). The original salt adapter stays registered and public. **No additional student experiment is enabled by this task.**

## Integration and state ownership

- `simulationRegistry.ts` exposes a discriminated `resolveLaboratorySimulation`: salt retains its legacy workflow/presentation contract; a bench registration supplies a validated `BenchAdapterDefinition`. Existing salt callers keep `resolveSimulation` unchanged. Published availability, catalog filters and UI all use the same supported-registration gate.
- `benchAdapter.ts` validates the selected definition against supported rendered vessels, real capacities, allowed equipment, guided actions and scientific criteria. A raw Demo flag, engine definition or development fixture never registers itself. The additional production registration list is deliberately empty.
- `useBenchLiquidsStore` remains the **only live generic chemical state**. Its optional `configuration` selects the experiment chemistry. `null` preserves the original salt/practice behavior. Existing pouring, cooling/heating, safety, rendering and history operations continue to use this store and the same core engine.
- `benchAdapterSession.ts` owns only navigation/workflow evidence, identity and session coordination. It reads actual core state and never calculates a second liquid/chemistry result. Dormant sessions hold plain checkpoints for switching/restoration; they are not independently ticking simulations. No second Zustand chemistry store or renderer was added.
- `BenchLaboratory` mounts the existing `LaboratoryCanvas`, scene and `BenchLiquidsController`. Salt-only effects/interaction coaching are excluded from this branch. `SaltLaboratoryBoundary` restores the salt lease before its original layout/controllers mount. Salt's default rendering and controls are unchanged.
- Details/journey actions, direct lab URLs and results select the appropriate adapter. The generic results/navigation accessor checks experiment ID, definition ID and version, and reads the same active bench runtime. No generic experiment can open the global salt simulation as a fallback.

## Current capability boundary

This first bridge supports **liquid-vessel transfers and explicit state-checked observations**. The initial rendered vessels must have matching core/equipment IDs and actual model capacities. The core validator is not relaxed to accept spatial instance suffixes; the proof uses the existing canonical 1000 mL and 100 mL beaker models.

Solid transfers, stirring tools, burette taps, instrument-driven reading lessons, gas apparatus, electrochemical circuits and other experiment-specific interactions still require their individual tasks. Unsupported guided actions fail adapter validation. The six L11 prototypes have not been made playable or scientifically approved.

The generic controls are a small shared integration shell, not the final measurement lesson. LAB-02 still needs its graduated instrument/meniscus activity, uncertainty wording, learning specification and full student release review. No quiz expansion, authentication, database or provider change is included.

## Completion and Free mode

1. Starting/opening a laboratory does not add evidence.
2. A transfer step validates only after an actual, settled bench pour with the matching source/target and an increase in the expected substance, with all step criteria satisfied. A visually similar wrong liquid does not count.
3. An observation validates only the current observation step, after prior physical evidence, with current state satisfying the criteria. Results-page visits do not dispatch actions. The final step also requires the definition's success criteria.
4. Free actions continue using the generic bench. Guided evidence stays paused. Switching back never auto-completes steps; a changed bench raises a reset message. This conflict survives refresh.
5. Interrupting a partly delivered guided transfer retains the delivered liquid, adds no workflow evidence and requests an explicit reset. Transient transfer/animation state is not restored.
6. Completion is derived from matching identity, validated step evidence and current success criteria. Results display engine values as model values, separately from quiz results or practical competence.

## Lifecycle and storage

| Event                            | Behavior                                                                                                                                                                                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First entry                      | Validate the selected adapter, then configure its existing bench and initial layout. Invalid adapters are rejected before touching the outgoing session.                                                                                                                  |
| Supporting page / Back / Forward | Stop transient pours/clocks on leave; preserve scientific values and workflow evidence. Opening results cannot complete anything.                                                                                                                                         |
| Switch to another adapter        | Save the outgoing plain checkpoint. Only the selected experiment owns the bench. Salt's existing persistence is detached before generic changes can reach its slot.                                                                                                       |
| Return to salt                   | Restore the original salt workflow, practice liquids, layout, measurements, mode and mistakes before mounting its original controllers. An in-memory checkpoint also protects this transition when browser storage is unavailable.                                        |
| Return to a bench adapter        | Restore its matching checkpoint; different IDs/definitions/versions cannot be used as another experiment's results.                                                                                                                                                       |
| Same-tab refresh                 | Read `stem-lab-session:<experimentId>` with `kind: bench-adapter`, schema version 1 and exact definition/version. Validate layout/relationships, contents/capacity/temperature, safety, log and evidence before applying anything. Invalid/corrupt/old data starts fresh. |
| Reset Experiment                 | Clear the selected slot, evidence, log/mistakes and bench, then return to its configured initial state. A future scheduled save may checkpoint the new clean state, never resurrect the old one.                                                                          |
| Storage denied/quota error       | Every storage access is guarded; current-app switching still uses memory checkpoints. Cross-refresh restoration is unavailable if storage cannot be written.                                                                                                              |
| Close tab                        | Browser sessionStorage lifetime applies; no localStorage/database persistence is added.                                                                                                                                                                                   |

Continuous model changes are coalesced into at most one scheduled write per second. Explicit switches, page-hide checkpoints and resets flush/clear outside that continuous timer. Pending effects, particles, selections, dialogs, camera gestures, pours, running stopwatch state and open panels are not serialized. No Three.js/physics/GPU objects are stored.

A direct generic results refresh does not hydrate an experiment over a different active bench: it asks the student to open the lab to restore that session first. Bump the core definition version when changing the adapter's content/configuration contract; mismatched saved versions are discarded atomically.

## Real integration proof

In development only, open **`/dev/lab-adapter`**. It uses the existing `exp-volume-002` identifier in an explicitly labelled technical fixture, not a new catalog record or a published LAB-02 implementation. Transfer 40 mL from an 80 mL water stock, record an observation, inspect results, refresh, leave/return, switch to salt and return, and reset. A separate Free-mode pass checks paused evidence and explicit conflict handling.

The route is outside the normal page shell to keep the viewport immersive. Its lazy import is guarded by `import.meta.env.DEV`. Production must return the normal not-found page, and the fixture must not appear in production JavaScript. The student volume route stays Coming Soon.

## Verification and limits

- **Final full Node suite: 568/568 passed**, zero failures/skips/cancellations, **238.2s** (`artifacts/lab00b-tests-complete.log`). Includes **14 adapter tests**, the 23-ID readiness inventory and existing salt/science/session/route tests. A prior 566-test pass preceded the final identity/unit-validation tests; an intermediate rerun was stopped to avoid contention and is not counted as a pass.
- TypeScript and ESLint passed independently. Final production build passed, Vite **1.41s**, with the existing large-chunk warning. Changed-file formatting and `git diff --check` passed. No dependencies, existing scientific definitions, chemical calculations or database/provider settings changed.
- **Final development Chrome: 23 checks passed**, 1440px and 375px, no console/page errors or page overflow. Covers real engine pours, verified results, refresh, supporting pages/Back, salt/bench switching, explicit reset and Free-mode conflicts. Visual review found a cramped mobile heading; the final header reuses the existing Lab options menu and the final browser run/screenshots include that fix. The initial 30-second software-renderer pour budget was too short; assertions were retained with a longer 3D timing allowance.
- **Production preview: 7 checks passed**, no console/page errors: no development route, only salt offers Start, planned/unknown lab guards, the salt Canvas and keyboard inventory. Production JavaScript contains neither the fixture ID nor its title. Initial entry/module-preload JS remains **954,583 raw / 277,648 gzip bytes**; this is a payload measurement, not an FPS/LCP claim.
- The first full salt browser attempt passed **45 selection/cancellation checks**, then failed stirring under concurrent heavy verification and exhausted the audit budget. It was stopped during cleanup; no fresh summary from that attempt is claimed. Its raw output is `artifacts/lab00b-salt-browser.log`.
- **Isolated salt workflow rerun:** `python tests/browserSmartTransfers.py --workflow-only` finished in **701.99s**, **exit 1**, **202/206 assertions passed**. Actual mouse stirring dissolved all 5 g; the real 100 mL / 5 g workflow completed; all **16 reset/stale-tick checks passed**. Four nonblocking rendered-stream timing checks failed: stream visibility outside flow at operations **1, 4, 12**, and stream-motion sampling at operation **2**. These remain failures in the pre-existing stream-render timing category. Selection was explicitly skipped in this rerun; a second complete workflow after Reset was skipped for its measured time budget. This is not an all-pass browser regression.
- The isolated run recorded **no source changes**, **no page errors**, and released its owned server port. Its current dated summary is copied to `artifacts/lab00b-salt-isolated-summary.json`; the raw log is `artifacts/lab00b-salt-isolated.log`. Existing chemistry/gesture code and the browser regression helper were not modified to obtain this result.
- Reproducible new-adapter driver: `python tests/browserBenchAdapters.py --url http://localhost:5173`. Ignored evidence is under `artifacts/lab00b-*` and `output/playwright/lab00b-*`.

No independent scientific approval, Ministry syllabus certification, live account/backend changes or physical-phone FPS/accessibility certification is claimed. Remaining experiment work is itemized in [LAB_EXPERIMENT_TASKS.md](LAB_EXPERIMENT_TASKS.md); scientific blockers remain in [SCIENCE_REVIEW.md](SCIENCE_REVIEW.md). No push or deployment.

## LAB-04–06 protocol extensions

Reviewed capabilities now include an opt-in suspended-particle pour and qualitative light observations, a prepared burette/stopcock and swirling protocol, and two separate insulated-cup solid/dissolution/temperature trials. Unsupported prototypes still fail adapter validation. Only explicit registrations become available; raw Demo flags do not provide a playable UI. The model and renderer remain shared. Session schema 3 stores guarded light, lid and closed-valve/endpoint state; schema 2 remains compatible with earlier volume/pH sessions. Free actions retain the same paused-evidence rule. Protocol activity readings link to existing log rows and all results are derived from those readings plus the authoritative engine. Detailed science, safety and scope limits: [LAB04_06_IMPLEMENTATION.md](LAB04_06_IMPLEMENTATION.md).
