# Known issues and prioritized audit findings

## LAB-23 model limits — 19 November 2026

- The esterification model uses one ideal mixed liquid and illustrative heating and reaction rates. It omits separation, evaporation and practical yield. The comparison uses model estimates and remains draft educational content. See [LAB_23_ESTERIFICATION.md](LAB_23_ESTERIFICATION.md).

## LAB-18–21 model limits — 19 November 2026

- LAB-18 uses an ideal dilute equilibrium constant at one reference temperature. It omits higher complexes, competing ions and activity effects. Colors and relaxation time are illustrative.
- LAB-19 uses an ideal voltmeter and illustrative load resistance. It omits junction potentials and electrode polarization. Refresh restores readings and materials, with electrical controls disconnected.
- LAB-20 models a selected chloride pathway with graphite and virtual extraction. Competing oxygen evolution, electrode wear, gas dissolution and redissolution upon reversal are outside the model. Chlorine is toxic. The simulation supplies no practical operating settings.
- LAB-21 models one dry sucrose sample, partial oxidation and two separate tests. It omits real apparatus pressure and contamination. The active heater stops on leave or refresh. Real-world activities and academic placement remain subject to review.
- Chrome checks at 375 px are simulated mobile viewports. Check [TEST_RESULTS.md](TEST_RESULTS.md) for actual browser coverage and salt regression results. Twenty-one labs are supported by the local registry. Hosted publication requires its own review.

## LAB-14–17 limits — 18–19 November 2026

- The local registry supports **17 available / 6 unavailable** laboratories. Hosted Planned/draft rows, simulation-ID constraints, curriculum mappings and publication remain unchanged; local integration does not release those remote records. Earlier counts below describe earlier checkpoints.
- LAB-14 is an isothermal illustrative peroxide/catalyst comparison. Gas volumes use finite collected mass at the modeled conditions; reaction constants are not experimental measurements, and catalyst recovery/composition analysis is not simulated.
- LAB-15 covers only the owner-approved chloride/negative comparison with prepared acidified solutions. It does not implement the broader anion guide or uniquely identify every unknown. Silver-containing waste requires approved collection.
- LAB-16 covers only four prepared cations with NaOH. Precipitates are actual finite solids and aluminium dissolves through a finite excess-base reaction; residual solubility, hydrolysis, oxidation/ageing and competing ligands are omitted. Enlarged solid visuals are qualitative, not a yield scale.
- LAB-17 is a single prepared carbonate/HCl trial. Its ideal 25 °C carbonate equilibrium and illustrative CO₂ release support the second methyl-orange endpoint. Calculated pH is a labeled teaching aid. Ionic activities, atmospheric exchange, standard preparation/drying/pipetting, boiling/degassing and concordant repeated trials are not implemented. The calculated concentration is an estimate, not validated analytical standardization.
- All four activities remain draft educational content requiring teacher review and an activity-specific practical risk assessment. Desktop Chrome's 375px emulation is not physical-phone or FPS verification. Existing dependency deprecation and large-bundle advisories are not suppressed. Fresh salt regression results are recorded in [TEST_RESULTS.md](TEST_RESULTS.md), including failures when present.
- Fresh original salt command: **221/223 assertions passed**, with rendered-stream failures at operations **2** and **12**, plus three time-budget exceptions; the scientific workflow and reset case did not finish verification. Actual elapsed time was **1499.501 s**, exit 1. A separately reported rerun of the unchanged helper with Chrome's default Intel/D3D11 renderer and `--workflow-only` passed **370/370 executed assertions**, including two complete 100 mL / 5 g workflows and all 16 reset checks, in **197.538 s**, exit 0. Selection was explicitly skipped in that rerun; the original run passed its 45 selection checks. Both source manifests were unchanged, with zero page errors and owned port 5175 released. The original failure remains a failure, not an all-pass result.

## LAB-00A / LAB-00B integration limits (16 November 2026)

- LAB-04–06 now extend the supported local registry to six laboratories: salt, volume, pH, colloids, titration and heat-of-solution calorimetry. Seventeen remain unavailable (three engine-only, one identity-conflicted and thirteen without definitions). Hosted Planned/draft rows and the hosted simulation-ID constraint remain separately gated; local implementation does not publish or change hosted data.
- The bench adapter supports only its explicitly reviewed transfer/reading/optical/titration/calorimetry protocols. Gas apparatus and other experiment-specific operations still belong to the individual LAB tasks. The development-only transfer proof stays excluded from production.
- Generic sessions restore within the same tab when sessionStorage is available. Direct generic results refresh requires reopening its lab to hydrate the correct session first. Storage failures keep current-app memory switching functional but cannot preserve state across a refresh.
- LAB-01's fresh isolated full salt regression exits 1: **246/251 assertions pass**, with five rendered-stream timing failures (motion sampling at operation **2**, stream visible outside flow at **4, 6, 9, 12**). Actual mouse stirring, 100 mL / 5 g workflow completion, conservation, all 45 selection checks and all 16 reset/stale-tick checks pass. The second full workflow was skipped for budget. The harness also exceeded its diagnostic time budget collecting the final state after those checks; total runtime 1001.04s. Sources stayed unchanged, no console/page errors occurred, and the owned port was released. This is not an all-pass browser regression. See [TEST_RESULTS.md](TEST_RESULTS.md).
- Scientific/teacher-review blockers are unchanged. See [LAB_ADAPTERS.md](LAB_ADAPTERS.md), [LAB_READINESS.md](LAB_READINESS.md) and [SCIENCE_REVIEW.md](SCIENCE_REVIEW.md).
- New activities save actual session results in the current tab. The older salt milestone/account-progress writer does not automatically record generic activity completion. The overview now correctly labels the new labs executable and rejects old incompatible progress versions; it does not invent historical completion. Indicator mixing/neutralization heat and very-high-pH dye behavior are outside LAB-03's guided model. See [LAB_02_VOLUME.md](LAB_02_VOLUME.md) and [LAB_03_INDICATORS.md](LAB_03_INDICATORS.md).
- Existing upstream dependency diagnostics remain: the SSR suite reports Three.js CommonJS deprecation; dev rendering reports `THREE.Clock` deprecation and Rapier initialization-argument deprecation. They are not suppressed. LAB-01–03 added no dependencies or warning filters; the final production build also retains Vite's large-chunk advisory. Browser page/console errors are counted separately from these warnings.

## Safety-6 viewer limitations (16 November 2026)

- The new student/equipment GLBs are illustrative adaptations of a licensed adult base, not certified PPE designs or approved institutional guidance. Teacher review of fit, glove/cuff coverage and activity suitability is still needed. The source, modifications and budgets are in [SAFETY_3D_VIEWER.md](SAFETY_3D_VIEWER.md).
- The viewer provides static-image/error fallbacks and full poster/keyboard equipment explanations when 3D is not active or unavailable. Physical low-end phone/GPU testing remains separate from desktop Chrome mobile emulation. A failed cached GLTF request may need a page reload to retry that asset.
- **Resolved in the seven-task refinement:** Safety equipment-guide category/tool-note rows now wrap when a desktop-expanded sidebar is retained after resizing to 768 px. The prior 9px overflow was reproduced before the fix and is absent in the final browser checks. See [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md).

T35, 7 November 2026. Priority reflects actual impact; advisory counts are not proof of an exploitable production vulnerability.

Current loading update (16 November): removing forced renderer chunk groups reduced initial entry + module-preload JavaScript to **941,203 raw / 271,978 gzip bytes**. The older T35 bundle figures below are historical. Large lazy renderer/lab chunks and physical-device profiling remain follow-up work; see [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md).

## Fixed in T35

| Priority | Finding                                                                                                                                                          | Resolution                                                                                                                                                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | Question-bank saves ignored errors and could report success after denied/network/partial writes. Admin load failures could masquerade as successful sample data. | Check every mutation, confirm the affected row, report generic failure, retain prior local state until confirmed. Only duplicate immutable snapshot errors are ignored. Database load failures now fail explicitly; a truly empty database stays empty. |
| P1       | Home copy suggested salt dissolving proved a chemical change and claimed curriculum alignment/account progress beyond the implementation.                        | Corrected the physical-change explanation; labelled sample/draft content and described browser-local practice progress.                                                                                                                                 |
| P2       | Manual chunk groups caused the public entry to eagerly load the 3D libraries.                                                                                    | Remove the problematic grouping; preserve the existing lazy scene boundary and default build splitting.                                                                                                                                                 |
| P2       | “Return to Questions” dismissed confirmation but kept students on quiz review.                                                                                   | Cancel confirmation and leave review; browser regression verifies radio answers become available.                                                                                                                                                       |
| P2       | Shared small primary/outline button text missed normal-text contrast on its surface.                                                                             | Use the existing darker teal text/background; primary contrast improves from 4.15:1 to 6.00:1 against white.                                                                                                                                            |
| P3       | Progress inherited the previous page's document title; grade/home status copy described already working pages as future pages.                                   | Set the progress title and correct the draft/sample journey labels.                                                                                                                                                                                     |

## Remaining limitations / follow-up

| Priority | Issue                                                                                                                          | Practical implication / next action                                                                                                                                                                                                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2       | Multi-request admin writes are not database transactions.                                                                      | The UI now reports a partial failure honestly, but earlier successful requests cannot be rolled back by the client. Reload before retrying; consider narrow transactional RPCs and concurrency/version checks in a future admin data-integrity task.                                                                                |
| P2       | Authorized admin UI CRUD/table responsive checks remain manual.                                                                | RLS/RBAC transaction tests and denied student/anonymous browser access pass. An owner-authorized admin should run the curriculum, experiments and question-bank edit/publish/reload checklist without granting QA permanent roles.                                                                                                  |
| P2       | No end-to-end recovery email delivery, email verification or password change test in T35.                                      | Production has confirmation OFF by prior explicit owner approval; signup does not prove mailbox ownership. Validate SMTP, exact redirect allowlist and real mailbox flows before institutional rollout.                                                                                                                             |
| P2       | Supabase leaked-password protection disabled.                                                                                  | Provider security advisor warning remains; owner should review plan support and enable protection deliberately. No auth settings changed here.                                                                                                                                                                                      |
| P2       | Academic approval incomplete.                                                                                                  | Curriculum examples, safety guidance, objectives, quizzes and learning stages remain demonstration/draft content; no official curriculum or safety certification claim is supported.                                                                                                                                                |
| P2       | Detailed quiz-result refresh persistence is absent by design.                                                                  | Detailed quiz review is in memory. I3 restores the supported lab session in the same tab. Device-local progress summaries survive reload but are not account records.                                                                                                                                                               |
| P2       | Accessibility/device audit incomplete.                                                                                         | Canvas manipulation is pointer-oriented; keyboard-only equipment placement and screen-reader descriptions require further work. Shared button contrast is fixed, but muted/hardcoded colors, all modal focus behavior and every text combination were not certified.                                                                |
| P3       | 10 moderate npm findings, 0 high/critical.                                                                                     | All trace to development-tool minimatch amplification advisory GHSA-g3hv-75wg-m249; no runtime dependency finding. Avoid untrusted glob patterns in tooling. Review a compatible toolchain update; do not blindly apply npm's suggested major downgrades.                                                                           |
| P3       | Main route bundle still large (~1.21 MB raw); lazy 3D bundle ~3.32 MB raw.                                                     | Initial compressed JS is much lower, but admin/student routes are still eagerly imported. Profile real classroom devices, then introduce measured route splitting. No FPS/memory benchmark was collected.                                                                                                                           |
| P3       | Preview/development Vercel env targets not configured.                                                                         | Production variables are present. Configure exact non-production URLs/variables only if the owner wants preview testing; no second project/database was created.                                                                                                                                                                    |
| P3       | Database performance advisor: 13 unindexed FKs and two multiple-permissive SELECT-policy notices.                              | Current catalog is small. Measure query plans/volume before adding indexes or changing correct RLS.                                                                                                                                                                                                                                 |
| P3       | T43 safety activities (Get lab ready, quick check) are session-only.                                                           | Reloading /safety resets them, like the checklist; there is no account-level "safety completed" record. Emergency scenarios are general practice, not first-aid training.                                                                                                                                                           |
| P2       | T45 AI tutor not yet deployed or tested against the real NVIDIA API.                                                           | Owner must apply `202611080002_ai_tutor_usage.sql`, set `NVIDIA_API_KEY`/`NVIDIA_MODEL` secrets and deploy `ai-tutor` (see docs/AI_TUTOR.md). Logic is covered by Node tests and a PGlite RLS run only.                                                                                                                             |
| P3       | AI tutor context lacks procedure steps and expected results.                                                                   | `public.experiments` stores summary, objectives, tools, materials and safety only; procedure/results live in frontend data files. The tutor relies on the `labState`/`stage` sent by the client for those. Move them to the database (or a shared module) in a later task.                                                          |
| P2       | T48 account progress sync not yet applied or tested against the real Supabase project.                                         | Owner applies `202611080003_student_progress_sync.sql`, then signs in to confirm progress and quiz attempts appear on another device. Progress rows are self-reported practice data (students can edit their own rows); logged-out progress made after the first migration stays on the device. See docs/STUDENT_PROGRESS.md (T48). |
| P3       | Flaky 3D pour-stream timing checks in `tests/browserSmartTransfers.py` ("no stream outside transfer flow", "animated stream"). | Pre-existing (fail on the pre-L1 commit too, 4–5 non-fatal render checks per run); science assertions pass. Revisit when L5 replaces live pouring.                                                                                                                                                                                  |
| P3       | L3 extra equipment copies (e.g. Beaker 2) have no chemistry; snap holders (tripod, clamp stand, burner) have no 3D models yet. | Copies are empty practice equipment until the lab moves fully onto the L1 engine (L5); snap rules activate when L4 adds the holder models.                                                                                                                                                                                          |
| P3       | Lab frame rate on integrated GPUs with a full bench.                                                                           | 15 items on Intel UHD: 49–50 fps by rendering at 0.875 resolution (adaptive); 42 fps without it. Weaker devices may drop to 0.75 resolution (slightly softer image). Phone performance is measured in L12.                                                                                                                          |
| Scope    | Admin Students/Reports and demonstration videos remain placeholders.                                                           | Excluded from implemented/release-complete claims. Public practice answer keys are intentionally client-visible; this is not a secure high-stakes examination platform.                                                                                                                                                             |

The three authenticated SECURITY DEFINER helper advisories were reviewed: role lookup is scoped to `auth.uid()`, permission checks use authoritative role assignments, role mutation checks `admin:assign_roles`, and functions have fixed empty search paths. Revoking these helpers would break legitimate authorization. Their advisory presence is documented, not hidden.

References: [minimatch maintainer advisory](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249), [Supabase password security](https://supabase.com/docs/guides/auth/password-security), [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security), [ACS dissolving and recovery of salt](https://www.acs.org/education/resources/k-8/inquiryinaction/fifth-grade/chapter-1-investigating-matter-at-the-particle-level/lesson-1-3--dissolving-and-back-again.html), [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## T37 follow-up (8 November 2026)

**16 November update:** the forced Three/Fiber preload groups described in this historical note have now been removed. Initial compressed JavaScript dropped from about 1.40 MB to 272 KB while both 3D routes still render. Current measurements and limits are in [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md).

Route pages are now lazy and the main entry is smaller, but the T36 baseline has manual Three.js chunk groups in vite.config.ts again. These existing groups still preload heavy 3D libraries on Home. They were not changed in T37; the measured total initial gzip reduction is 9.3%, versus 87.3% for the main entry alone. See ROUTE_CODE_SPLITTING.md for reproducible before/after figures and browser verification limits.

## T38 follow-up (8 November 2026)

The real Egyptian Ministry of Education secondary chemistry curriculum (Grades 1, 2, and 3 Secondary; 2 terms each; 11 units; 22 lessons with practical experiments; 23 total experiments) is defined in `src/features/curriculum/data/egyptianCurriculum.ts` and seeded via `supabase/migrations/202611080001_curriculum_seed.sql`. All 22 new experiments are marked `draft` (publication status) and `planned` (simulation status); only the salt dissolution experiment (`exp-salt-water-001`) is playable (`demo`). The migration was not applied to production (owner will apply it). Scientific accuracy review checklist is documented in `docs/CURRICULUM_SOURCES.md`.

## T39 follow-up (8 November 2026)

The Experiments Library page (`src/features/curriculum/components/CurriculumExperimentsLibrary.tsx`) renders the curriculum hierarchically matching the reference layout: Grade title (h1) → Term pill badge → Unit headings → one rounded card per unit containing lessons with thin dividers → bulleted list of experiments with playable ones linked to Experiment Details and draft ones labeled "Coming soon". When visiting `/experiments` without grade/term parameters, it defaults to the flat searchable catalog (`ExperimentCatalog`). All 22 new experiments from T38 display "Coming soon" badges and remain unclickable until their details and simulations are implemented in subsequent tasks.

## T41 limitations (8 November 2026)

The reusable hazard catalog is draft guidance requiring academic review. No hazardous experiment was invented or published for demonstration: the acknowledgement interaction used an isolated ignored QA fixture, while the existing planned halogen experiment was visually reviewed with its actual T40 material data. Future real hazardous content needs explicit reviewed associations and end-to-end validation with its supported simulation and catalog loading/fallback behavior. The acknowledgement is in-memory frontend learning UX, not verified training, account persistence, scientific completion or server authorization. Fume hoods are engineering controls; PPE and glove selection remain activity-specific. See HAZARD_WARNINGS.md.

## L4 limitations (8 November 2026)

- The 52 library models are practice equipment: they render, collide, snap, copy and undo, but hold no chemistry until the 3D lab moves onto the L1 engine (L5).
- The experiment's own chemistry-linked items (salt beaker, cylinder…) do not snap onto holders yet.
- Snapping happens only when the item is dragged onto the holder, not when the holder is dragged under the item.
- Rotating a holder does not swing its snapped items around it.
- LAB-05 adds the downward 0–50 mL burette scale and reviewed stopcock protocol. This does not implement separating-funnel taps or other unregistered experiment protocols.
- Standing items without a stand (test tube, hard-glass tube) stand upright on the bench for clarity.
- See 3D_MODELS.md.

## L5 limitations (8 November 2026)

- Practice pouring covers library vessels and practice copies only; the guided salt experiment keeps its own validated pour.
- Practice history is in memory for the current lab visit. A pour entry is blocked if evaporation occurred during the pour or later unrecorded evaporation/chemistry changed its amounts; undo cannot recreate lost material. Restart clears that history. Fresh placement uses stock defaults; use Undo to recover a removed vessel's contents. See LIQUIDS_POURING.md (I2).
- LAB-05 implements only the reviewed titration burette/stopcock protocol; separating-funnel taps remain outside that adapter.
- The catalogue liquids are colourless, so mixtures look clear; pH is the visible result for now.
- Tilting uses a tilt control and buttons in the panel, not a 3D grab-and-tip gesture.
- See LIQUIDS_POURING.md.

## L6 limitations (8 November 2026)

- The effects pipeline is live in the lab, but the bench's practice liquids (water, dilute HCl) have no reactions yet, so no effect appears there until L11 adds reacting chemicals. All eight effects can be seen on the dev-only page `/dev/effects`.
- The engine blends colour by amount × opacity, not by concentration. A clear solvent needs a low `opacity` in the substance data, or it swamps a strongly coloured product (see the demo's water).
- Heat shimmer is a translucent overlay, not true screen-space refraction.
- Precipitate grains settle visually and then slowly fade. The solid stays in the engine's contents but has no permanent mesh of its own.
- The explosion is a teaching "pop" (a flash, sparks and a short shake), not a destructive simulation. Reduced motion disables the shake and cuts the particles.
- With the Claude browser pane hidden, frames are throttled. Effects then advance slowly, so check them with the pane visible.
- I14 replaced application drei Html roots with a shared DOM label overlay. The effects demo has eight projected labels again and retains its accessible DOM readouts. See CONSOLE_AUDIT.md for the cause, fixes and actual checks.
- See REACTION_EFFECTS.md.

## I14 remaining dependency warnings (10 November 2026)

- Fiber 9.8.2 still creates Three.Clock internally, which Three 0.187 marks deprecated. No application code constructs it. Its replacement needs a compatible upstream frame-clock change; the warning is not suppressed.
- React Three Rapier's compatibility initializer still triggers the generated WASM-loader deprecated-argument warning on lab startup. Physics initialization was not rewritten or patched. Both remaining warning texts and source causes are recorded in CONSOLE_AUDIT.md.

## L7 limitations (8 November 2026)

- Heating works only through a tripod (burner under it, vessel on it). There is no heating over a flame with tongs or in a clamp, and no water bath.
- Heating and boiling run at teaching speed. Water boils away at 0.25 mL/s, and there is no tongs tool yet for moving hot glassware.
- At 375px, the existing Bench controls overlay can cover part of a hot-surface alert; simultaneous goggles and hot-surface alerts can also overlap. I2 reuses the same hot-touch warning; alert layout was not redesigned.
- Thermometer readings are shown on vessel tags and in panels; the thermometer as an instrument comes with L8.
- The guided salt experiment is unchanged and has no heating.
- See HEATING.md.

## L8 limitations (8 November 2026)

- The balance works only for the practice copy (`digital-balance~2`). The salt experiment's balance keeps its own net-mass display.
- Empty glassware mass is an estimate from capacity, not a catalogue value.
- There is no pH meter; pH paper reads whole numbers only.
- The thermometer and pH paper are used by selecting them with a vessel; they are not placed into the vessel in 3D.
- "Copy as CSV" needs clipboard permission in the browser.
- See MEASUREMENTS.md.

## L9 limitations (9 November 2026)

- The current catalogue has no concentrated acid, bleach or sealed container, so "water into concentrated acid", "incompatible chemicals" and "heating a closed container" fire only for experiments whose data defines them (L11). They are covered by the unit tests.
- Returning from Free mode with changed salt quantities or missing previously placed equipment needed by the saved step requires an explicit experiment reset before Guided mode can continue. Saved guided evidence is never inferred from practice actions; see GUIDED_FREE_SAFETY.md (I1).
- I1 verification: the required browser transfer run completed the guided salt workflow but retained two known stream-render timing failures and exceeded its audit time budget during the reset case. The final browser suite is not a pass; no fresh final JSON export was produced. The separate 375px/1440px Free-mode/reset UI checks and all 497 Node tests passed. See GUIDED_FREE_SAFETY.md for exact evidence and limits.
- Goggles are a session flag (Safety page activity or the lab toggle), not a 3D avatar.
- The completion summary inside `ExperimentResults` was not seen at full completion in the browser; it was checked in the in-progress results section and by type checks.
- See GUIDED_FREE_SAFETY.md.

## I3 refresh recovery limits (10 November 2026)

- The last second of changes may be lost because lab saves are limited to 1 Hz. If sessionStorage is blocked or full, the lab still works in memory but refresh recovery is unavailable.
- Refresh during a guided transfer stops the transient operation and requires an explicit reset of that guided run; delivered chemistry and the saved step are retained without creating completion evidence. Alerts, effects, undo history, selection, camera/drag state, open panels and automatic measurement recording are not restored. Heating does not advance while the page is closed; a saved stopwatch returns paused.
- Browser “reopen closed tab”, session recovery and tab duplication may restore/copy sessionStorage. An ordinary newly opened tab is fresh. Recovery is currently implemented for the existing salt UI adapter, not unbuilt L11 adapters.

## L10 limitations (9 November 2026)

- The particle view is a teaching picture, not a simulation: counts are scaled, and motion is random kicks, not molecular dynamics. Ions are not drawn with surrounding water shells.
- Dilute HCl is shown as H₃O⁺ and Cl⁻ (complete ionisation). Other substances without particle data show one generic particle per substance.
- I13 shares the lab's WebGL renderer via an isolated render target and a 2D panel bitmap. The asynchronous pixel copy adds work and can update below the lab frame rate on slow devices. Desktop/mobile-emulation context counts and FPS are in TEST_RESULTS.md; no physical-device performance claim is made.
- It shows one container at a time.
- See PARTICLE_VIEW.md.

## L11 limitations (9 November 2026)

- The initial batch of 6 declarative experiments is added as pure data definitions (`src/features/simulations/data/experiments/`) and verified via the core chemistry engine (`tests/simulationExperimentsL11.test.mjs`).
- Guided steps are declarative data checked by `completeWhen` predicates in the core engine; full interactive 3D UI adapters for non-salt experiments remain tied to the generic free-workbench mode.
- See EXPERIMENT_DATA_L11.md.

## L12 pending acceptance — 9 November 2026

The new keyboard/mobile/rendering changes require real browser and touch-device verification. Computer Use is blocked by a kernel-assets path startup error, so keyboard focus, two-finger gesture handover, 375px layout, hidden-tab GPU behavior and physical-mobile FPS have not been confirmed. The development FPS display is instrumentation, not evidence of a performance target. L12 is not complete until these checks pass; see LAB_MOBILE_ACCESSIBILITY.md. No new instancing/LOD redesign was attempted without measurements.

## I17 accessibility audit limitation — 9 November 2026

Shared accessibility fixes and evidence are documented in ACCESSIBILITY.md. The owner confirmed there is no admin account yet. Authorized admin CRUD/dialog keyboard flows, real screen-reader verification, successful auth/recovery service flows, complete populated scientific results states and exhaustive gradient/state contrast remain unverified. Signed-out admin guards are not evidence of admin-page completion. Do not claim site-wide WCAG AA conformance from the automated/token checks alone.

## LAB-04–06 model and release limits — 16 November 2026

- Optical contrast coefficients, drop size, stirring rates and cup heat-loss coefficients are illustrative model inputs, not calibrated apparatus. Clear solutions have weak nonzero scattering. No universal unknown identification or filtration test is claimed.
- Titration uses prepared 20 mL 0.100 M HCl and 0.100 M NaOH, a primed tip and trace indicator. Pipetting, standardization, real solvent/indicator equilibria, heat and replicate statistics are omitted. Endpoint and equivalence are distinct. Readings/30-second hold use the active model clock.
- Calorimetry compares separate 4 g NaOH/NH4NO3 trials in 100 mL water. Specific heat, concentration-independent enthalpy and lid loss are approximations. Rounded/late thermometer readings change the estimate; no exact reference-value result is promised. No real preparation instructions or practical safety approval are supplied. Old CuSO4 crystallization remains unchanged but is not the public LAB-06 activity.
- Direct results refresh still asks students to reopen the laboratory to restore its versioned session. There is no offline progress, durable database record or practical competence certificate.
- Hosted catalog/constraint changes and teacher approval remain required before production publication. Desktop viewport emulation does not certify physical-phone performance. Actual final tests are in TEST_RESULTS.md.
- Latest full salt regression: **248/251 passed, exit 1** (842.38s). Scientific workflow completion, all 45 selection checks and all 16 reset checks passed. Remaining rendered-stream failures are operations **2, 4 and 12**. Repeat full completion after reset was skipped for time budget. Source was unchanged during the run, with no page/cleanup errors and the owned port released. This is not an all-pass browser suite.

## LAB-07–10 model and release limits — 17 November 2026

- Ten local laboratories are integrated. Hosted Planned/draft publication records and the simulation-ID constraint remain unchanged; these new activities are not claimed to be published on production. Existing curriculum associations are not newly certified.
- Neutralization assumes approximate solution heat capacity/reference enthalpy and carrier volumes, omitting dilution heat and contraction. Full solution mass and actual reaction extent are used. Model water formation can make the displayed final carrier volume about 100.9 mL for nominal 50 + 50 mL stocks; this is not a prediction of real volumetric expansion. Heat loss and rounded/late readings change results.
- Flame emission uses supplied clean traces and an insulated handle. Color, heating and three-second exposure are qualitative. Real atomization, vaporization, hydrate changes, spectra and waste chemistry are not simulated; trace mass is retained in the model waste. No chloride decomposition/chlorine generation is claimed.
- Oxide comparison covers prepared MgO-derived suspension, CO₂ water and a blank only. It omits real preparation/hydration kinetics, gas exchange and a full carbonate equilibrium model. Paper readings are estimates; no general periodic-table claim or practical recipe is supplied.
- Halogen extraction uses an illustrative partition ratio/rate and schematic colors. Hydrolysis, triiodide complexes, vapor loss and photochemistry are omitted. Color/extraction alone does not prove displacement. Layered decanting is rejected; no phase-selective pouring capability is claimed. No CCl₄ or flame is present.
- New protocol snapshots require schema 4 and exact ID/version. Leaving/hiding stops mixing/transient operations and extinguishes the flame burner. Direct results refresh still requires reopening the lab. Physical-device performance and academic/practical risk approval remain separate.
- Actual fresh automated/browser/salt results are recorded in TEST_RESULTS.md. Earlier salt visual failures above remain historical evidence, not an all-pass claim for this batch.
- Fresh full salt regression: **247/251 passed**, exit 1, 814.47s. Four visual timing failures occurred at transfers **2, 4, 6 and 12**; scientific completion, all selection checks and all reset checks passed. Repeat full completion after reset was skipped for the measured time budget. Source stayed unchanged, there were no page/cleanup errors, and the owned port was released. This supersedes the preceding batch's latest-result count without hiding the remaining rendering failures.

## LAB-11–13 model and publication limits — 17 November 2026

- Thirteen laboratories are integrated locally. Hosted publication rows and the hosted simulation-ID constraint are unchanged; these tasks do not claim a production deployment or teacher/Ministry approval.
- Conductivity uses a dilute limiting-ion approximation at 25 °C and assumed AC cell geometry. Electrode frequency/film effects and concentrated/solid/molten tests are omitted.
- Sodium uses a supplied virtual 0.050 g portion, not a safe practical-size recommendation. Motion/rate and water-like heat capacity are approximate. No melting/ignition prediction, gas collection or real reactive-metal preparation/disposal procedure is included.
- Ammonia uses the owner-approved vented virtual setup, finite charges/dryer, ideal gas headspace, mixed displacement and approximate gas/water partition/flow. It omits tube gas hold-up, condensation/dissolution heat, leaks, real kinetics and pressure-vessel mechanics. Do not use the diagram as an apparatus construction plan. Residual air limits filling.
- Same-tab sessions retain actual quantities and evidence without offline reaction time. Leaving/hiding stops gas heating. Full-page refresh still requires the existing hazard acknowledgement, and direct results refresh requires reopening the lab. Storage denied/quota errors fall back to memory.
- Chrome desktop/mobile viewport emulation is not a physical-phone performance certificate. Existing THREE.Clock/Rapier initialization warnings and the build's large-chunk advisory remain; no messages were silenced. Final browser/Node/salt evidence is recorded in TEST_RESULTS.md.
- Fresh full salt regression on forced SwiftShader: **232/237 checks passed**, exit 1; four visual assertions and the final stirring state failed, then its audit budget expired before Reset. A separate unchanged-harness/default-Chrome `--workflow-only` run completed the real experiment twice and passed all 16 Reset checks, but **369/370** assertions passed (exit 1) because a stream was sampled outside flow at `material-transfer-19` during the repeat. Selection passed 45 checks in the full run and was explicitly skipped in the second. Neither suite is all-pass. Both had unchanged source, zero page errors and released the owned port. Exact renderer, limits and preserved reports are in TEST_RESULTS.md.
