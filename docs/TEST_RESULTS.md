# T35 actual verification results

Date: 7 November 2026. Existing application at revision `8778975addbc3c094526cd18d3b21bef989fa2ea`, with the T35 working-tree fixes. Evidence files are intentionally ignored under `artifacts/`; they are not bundled in production.

## Automated checks

| Check                      | Actual result                                                                                                                               | Evidence                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Baseline suite             | 325 passed, 0 failed; ~160 seconds                                                                                                          | `artifacts/t35-baseline-tests.log`                                                |
| Final full suite           | **330 passed, 0 failed, 0 cancelled/skipped**; 171.1 seconds                                                                                | `artifacts/t35-final-tests.log`                                                   |
| TypeScript                 | Passed (`tsc -b`)                                                                                                                           | Final command exit 0; initial final-check log `artifacts/t35-final-typecheck.log` |
| ESLint                     | Passed (`eslint .`)                                                                                                                         | Final command exit 0; `artifacts/t35-final-lint.log`                              |
| Production build           | Passed; existing large-chunk warning retained                                                                                               | `artifacts/t35-final-build.log`                                                   |
| Build safety/budget script | Passed: five built text files scanned, no matched secret/private-key/service-role JWT, no eager 3D preload, initial entry below 400 kB gzip | `node scripts/qa/inspect-release-build.mjs`                                       |
| Dependency audit           | Completed against npm registry: 10 moderate, 0 high, 0 critical                                                                             | `artifacts/t35-npm-audit.json`; all findings trace to minimatch tooling advisory  |
| Runtime-only audit         | **0 vulnerabilities** with `npm audit --omit=dev --json`                                                                                    | `artifacts/t35-npm-audit-production.json`                                         |
| Diff whitespace            | `git diff --check` passed                                                                                                                   | Repository check; no full-repository reformat applied                             |

New tests exercise database error, thrown network error, missing affected row, partial write, real empty data, immutable-snapshot duplicate versus other failure, preservation of prior local state, and shared button text contrast. Existing scientific tests still verify solid/liquid transfers, mass/volume conservation, ordering, saturation/dissolution, cancellation, equipment/camera helpers and all nine evidence-validated workflow steps.

An intermediate run had 327/329 passing because two older tests required the inaccurate “Term details coming soon” grade notice. Their content assertions now require the truthful demonstration/academic-review notice; navigation/accessibility assertions remain intact. The final run above is clean.

## Browser checks on the built app

Built app served at `http://127.0.0.1:4174`. The first sandboxed port was unreachable from the browser; the approved local preview server resolved that connection issue. Tests use the documented CUA browser API, not hidden store mutations or fabricated completion.

- Eight reproducible groups passed in `scripts/qa/release-browser.mjs`: home/deferred 3D; signup errors/focus/toggle; search/direct refresh/history; planned/unknown experiment safety; anonymous admin denial; unanswered quiz return; six-question submission/results/retake; responsive layout checks.
- Sixteen responsive combinations passed: 1440×900, 1366×768, 768×1024 and 390×844 × signup/details/quiz/lab. No horizontal document overflow or unlabelled native fields; laboratory height equals the viewport.
- Additional manual browser flow passed: safety incomplete feedback and six explicit checks → grade → term → unit expansion → lesson experiments. Planned cards opened details without offering a playable lab.
- 3D browser smoke passed: scene rendered, camera orbit/reset, inventory selection/placement, two-object selection, numeric 100 mL transfer, volume display/workflow step validation, details return preserving the measured cylinder, history and explicit restart. The full solids/stirring/completion sequence is covered by automated tests, not claimed as a complete T35 browser run.
- A real six-answer practice submission produced **4/6 (67%)**, including correct/incorrect explanations. Results navigation worked. Refresh correctly showed “No quiz results yet”; device-local score summaries remained available separately. Retake cleared selections. No server-side quiz/completion record was invented.
- Browser console error log was empty at the inspected local progress step. This is not a guarantee that all hardware/browsers produce no warnings.

Evidence: `artifacts/t35-browser-local.json`, `artifacts/t35-responsive.json`, `artifacts/t35-mobile-lab.png`.

## Live authentication and database authorization

- Seven grouped live SDK checks passed against the approved Supabase project using two separate disposable students, repeated with stricter PostgreSQL error-code assertions. Passwords/session tokens stayed in process memory.
- Actual signup, profile creation and grade values; metadata role escalation denied; cross-student reads and updates empty/denied; own name/grade persistence; invalid grade constraint; protected timestamps denied; published experiment mutation and role assignment denied; real login/logout; restored session verified by `getUser`; invalid password issued no session.
- Browser additionally passed real signup → Safety, own profile name/grade save, grade/session restoration after reload, real login, signed-in student denied admin questions, and logout. Safe evidence: `artifacts/t35-browser-auth.json`.
- Five database transaction suites passed: `student_profiles_rls_transaction.sql`, `user_roles_rls_transaction.sql`, `curriculum_management_rls_transaction.sql`, `experiment_management_rls_transaction.sql`, `question_bank_rls_transaction.sql`. They test separate anon/student/instructor/admin identities and roll back fixture data.
- Live audit confirmed RLS on **14 public tables**. No schema migration or lasting role grant was applied.
- Removed exactly five disposable live auth fixtures across the two SDK runs and one UI run. Final database count for T35 fixtures was **0**.

Provider email confirmation is auto-confirm under the owner's previous explicit choice. No verification email, real recovery-link delivery or password change was tested. No authorized administrator browser session was used. Database authorization evidence is distinct from these missing browser/email checks.

## Performance observations

Baseline initial compressed JS was approximately **1,438 kB** across the entry, runtime, Three.js and React Three chunks. The reviewed build loads approximately **317 kB** of entry JavaScript initially (about **78% less**); 3D loads at the existing lazy scene boundary. CSS is ~90.48 kB raw/~14.97 kB compressed. The lazy scene remains ~3.32 MB raw/~1.14 MB compressed; main route code remains ~1.21 MB raw. Compression readings vary slightly between Vite and Node zlib settings.

Only `public/favicon.svg` is a static public asset; the existing lab uses procedural geometry rather than large public model/texture downloads. No quantitative GPU FPS, memory, throttled mobile Web Vitals or React render-profiler benchmark was collected. Avoid claiming these metrics improved solely because transfer size fell.

Production deployment is READY. The same eight browser groups and sixteen layout checks also passed against the public production alias, and the published lab rendered. Five direct HTTP paths, entry JS content/type and callback/reset security headers passed. Evidence is in `artifacts/t35-browser-production.json` and `artifacts/t35-production-http.json`; the deployment and source identifiers are recorded in [RELEASE_READINESS.md](RELEASE_READINESS.md).

## L12 verification status — 9 November 2026

Implementation adds keyboard bench controls, shared validated placement/snap actions, instance-aware screen-reader descriptions, lab-scoped 44px targets, touch cancellation/two-finger camera mapping, and hidden-tab frame/physics suspension (including molecular view). Existing instancing and adaptive resolution remain. A development-only FPS/draw-call/DPR display is available; it measures rendered frames rather than inventing a performance result.

Browser acceptance and real mobile FPS: **NOT VERIFIED**. Computer Use could not initialize (`failed to write kernel assets`, OS error 3); reset and retry did not fix it. There are no L12 FPS samples, mobile screenshots or hardware-performance claims. See `LAB_MOBILE_ACCESSIBILITY.md` for the exact pending keyboard/touch/visibility/device matrix. Earlier T35/T37 browser results do not validate these new L12 controls.

L12 automated results: `npm test` passed **483/483**, with zero failures, skips or cancellations (186.6 seconds; `artifacts/l12-tests-final.log`). TypeScript, ESLint and production build passed; the existing large-chunk warning remains. Five new accessible-bench tests cover placement/undo, measurement constraints, descriptions, visibility subscriptions and the authoritative non-pointer salt workflow. These automated results do not replace the pending browser/device checks.

### L12 authorized release follow-up — 9 November 2026

The repeated full regression run passed **483/483**, zero failures/skips/cancellations, in 185.1 seconds (`artifacts/l12-release-tests.log`). After the final compact-panel layout and independent live-description changes, all **6 focused accessible-bench tests** passed, including native controls and independent description markup (2.9 seconds). The additional markup test was added after that file had run in the full suite; these counts are separate, not a claim of 484 full-suite tests.

Final `npm run typecheck`, `npm run lint` and `npm run build` passed. Build retained the existing large JavaScript chunk warning. `git diff --check` passed. The release preserves scientific state, uses existing validated actions and does not include backend/schema changes. Production release identifiers and public HTTP verification are recorded in `LAB_MOBILE_ACCESSIBILITY.md`. HTTP/compiled-source checks do not execute the browser UI, validate physical gestures or measure mobile FPS.

## I15 — Mobile lab header (9 November 2026)

- `npm test`: **484/484 passed**, zero failures/skips/cancellations, 240.5 seconds (`artifacts/i15-tests.log`). Includes the authoritative salt workflow and material-transfer regressions.
- `npm run typecheck`, `npm run lint`, `npm run build`: passed. Existing large-chunk warning remains (`artifacts/i15-build.log`).
- Actual local Chromium/Playwright CLI: 375px has exactly two primary header buttons; 768px and 1440px retain inline controls. All header buttons fit within the 60px header and page scroll width equals viewport width. Menu buttons are at least 44×44px. Screenshots visually inspected.
- Keyboard Tab/Enter/Space, focus entry, Escape/focus restoration without clearing bench selection, Tab exit, outside click, resize close and mode/goggles state across breakpoints passed. Data-log and selected-container particle-view actions use the real current state.
- Actual salt UI: confirmed safety, added cylinder and water through Inventory, selected them with native bench controls, transferred 100mL, observed source drop from 400 to 300mL and cylinder rise to 100mL; workflow advanced to Step 4 / 9. Restart also reset the practice state. A full nine-step browser completion is not claimed; existing automated workflow tests cover completion.
- Evidence: `output/playwright/i15-browser-report.json` and `i15-*-header.png` / `i15-mobile-options.png`. Computer Use could not initialize; the supported Playwright CLI skill provided real-browser verification. No physical-phone FPS or screen-reader audit is claimed for this header task.
- The same 13 browser assertions also passed on the public production alias after deployment `dpl_GDj9iN5S95KS3dHe8zM9mLHrqBeJ` reached READY. The production report confirms scroll widths of 375/768/1440px, 2 mobile primary buttons versus 10 inline controls, and a 44px minimum menu target height. No console errors; existing Three.js/Rapier deprecation warnings remain. The local report is preserved separately as `output/playwright/i15-browser-local-report.json`.

## I16 — Small-screen responsive pass on non-lab pages (9 November 2026)

- Automated test run: **484/484 passed**, zero failures/skips/cancellations (124.0s).
- TypeScript: passed (`tsc -b`).
- ESLint: passed (`eslint .`).
- Production build: passed (`tsc -b && vite build`).
- Real Chromium/Playwright verification at 375×812, 768×1024, and 1280×800 across all non-lab routes.
- Zero horizontal page overflow (`scrollWidth - clientWidth === 0`) across all 16 tested routes and 3 breakpoints.
- Interactive controls and touch targets meet the ≥ 44×44 px minimum on mobile devices.

### Responsive layout pass results

| Page                                                      | 375            | 768            | Desktop        | Fix applied                                                                                                                                                                                                                          |
| --------------------------------------------------------- | -------------- | -------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home (`/`)                                                | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Added `min-h-11` to `Brand` header logo; `min-h-11` on feature link; mobile `buttonSizeStyles.sm` min 44px.                                                                                                                          |
| Login (`/login`)                                          | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Password visibility toggle button enlarged to `min-h-11` (44px) at `top-2.5`.                                                                                                                                                        |
| Sign up (`/signup`)                                       | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Password toggle enlarged to `min-h-11`; `px-1.5` padding added to login text link for ≥44px target.                                                                                                                                  |
| Password recovery (`/forgot-password`, `/reset-password`) | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Shared `PasswordField` toggle button enlarged to `min-h-11` (44px).                                                                                                                                                                  |
| Safety page + "Get Lab Ready" (`/safety`)                 | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Filter chips enlarged to `min-h-11 px-3.5`; `ToolNotePopover` trigger enlarged to 44×44px (`min-h-11 min-w-11 size-11`); "Start again" activity button updated to `min-h-11`.                                                        |
| Choose Grade (`/grades`)                                  | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | "Browse all terms directly" link updated to `inline-flex min-h-11 items-center`.                                                                                                                                                     |
| Choose Term (`/terms`)                                    | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | "Change Grade" button updated from `min-h-10` to `min-h-11`; "Explore sample experiments" link updated to `inline-flex min-h-11 items-center`.                                                                                       |
| Experiments library (`/experiments`)                      | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | "Catalog View" switch button updated from `min-h-9` to `min-h-11 px-3.5`; curriculum cards adapt with `min-h-11` targets.                                                                                                            |
| Experiment Details (`/experiments/:id`)                   | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Tool note popover buttons enlarged to 44×44px; AI Tutor "Explain this" buttons updated to `min-h-11 px-3.5 py-2`.                                                                                                                    |
| Five learning stages viewer                               | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Stage pagination preserved with `min-h-11`; video player controls (Play, Pause, Retry) updated to `min-h-11 px-3.5/4 py-2`.                                                                                                          |
| Quiz (`/experiments/:id/quiz`)                            | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Progress bar question buttons updated to `min-h-11 min-w-11 sm:size-8`; "Clear" answer button updated to `min-h-11 px-2.5 py-1.5`.                                                                                                   |
| Quiz results (`/experiments/:id/quiz/results`)            | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | `QuizReviewScreen` "Change Answer" buttons updated to `min-h-11 px-3.5 py-2`; review list stacks vertically on small screens.                                                                                                        |
| Progress page (`/progress`)                               | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Action buttons (Browse Experiments, Start Lab, View Results) enlarged to `min-h-11` on mobile via `buttonSizeStyles.sm`.                                                                                                             |
| Lab results (`/experiments/:id/results`)                  | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | Wrapped `MeasurementTable` in `<div className="overflow-x-auto">` ensuring table contents scroll safely horizontally without clipping.                                                                                               |
| Admin pages (`/admin/*`)                                  | Pass (0px ovf) | Pass (0px ovf) | Pass (0px ovf) | `AdminLayout` header sign out button compacts to icon with `aria-label` below `sm`; inputs and action buttons in Curriculum, Experiments, Questions pages updated to `min-h-11`; existing `overflow-x-auto` table wrappers verified. |

### I16 commit review follow-up

Reviewed all 24 files changed by `4743760`, including the shared button styles, Brand, admin layout/editors, AI explanation button, all three quiz components, login/registration/shared password fields, video controls, tool-note popover, home/safety links and controls, measurement table, grade/term/catalog pages, ignore entries and this report. No event handlers, routes, validation, stores or scientific operations were removed or changed. The measurement table retains its contents, semantics and remove handlers inside the new scroll wrapper. Larger touch targets were left intact.

Two concrete regressions fixed separately:

- `QuizProgressBar`: `min-h-11 min-w-11` continued to override `sm:size-8`, making desktop navigation 44px instead of its intended 32px. Added matching `sm:min-h-8 sm:min-w-8`; mobile remains 44px.
- `AdminLayout`: the new fixed `aria-label` overrode the visible pending sign-out text. Its accessible name now follows `signingOut`, including on the icon-only mobile button. No sign-out handler or authentication logic changed.

Actual Chromium checks on the local quiz at 375/768/1280px confirmed 44/32/32px button dimensions, no horizontal overflow and working question selection. Screenshots were visually inspected (`output/playwright/i16-review-*.png`); dimensions are recorded in `output/playwright/i16-review.json`. An initial measurement immediately after resizing ran before responsive styles settled; the final assertions wait for the expected layout. An authenticated admin sign-out was not executed; that label change was verified by code review. This follow-up does not claim a fresh browser pass over every original I16 page.

Review-fix verification: TypeScript, ESLint, production build and `git diff --check` passed. Full suite: **484/484 passed**, zero failures/skips/cancellations, 204.2 seconds (`artifacts/i16-review-tests.log`). Existing bundle-size and Three.js deprecation warnings remain. No deployment or Git push was performed for this review.

## I17 — Shared non-lab accessibility changes (9 November 2026)

Full suite: **485/485 passed**, zero failures/skips/cancellations, 206.3 seconds (`artifacts/i17-tests.log`). This preceded the final explicit native-drawer boundary helper; the student drawer subsequently passed 30 real keyboard Tab operations and Escape/focus return. The two contrast tests passed independently. Browser route trees, keyboard tests, findings/fixes and limits are recorded in ACCESSIBILITY.md. No dependency, authentication/data logic or 3D scene changes. Full WCAG AA conformance and all authenticated flows are not claimed.

Final rerun including drawer helpers and stable results selectors: **485/485 passed**, 205.8 seconds (`artifacts/i17-tests-final.log`). The final review-heading focus adjustment passed **21 focused tests** and the built-preview Space/Enter quiz-to-feedback flow. Final typecheck, lint, build and diff checks passed. The preview safety/PPE/questions/checklist → Grade → Term → filtered experiments flow also passed using keyboard controls. See ACCESSIBILITY.md for the full page/criterion/fix table and explicit remaining acceptance checks.

## I13 — Particle view shares the renderer (10 November 2026)

The baseline at `6e14212` still used a standalone particle Canvas. I13 implements option b: an isolated scene/camera rendered to a lab-owned target, copied asynchronously to a 2D canvas inside the existing DOM panel. See [PARTICLE_VIEW.md](PARTICLE_VIEW.md) for the evaluated options, colour conversion and ownership/cleanup details.

### Measured before and after

Real **headless Chrome + ANGLE SwiftShader** on this Windows host, Vite development mode, no CPU throttling. Desktop: 1440×900, device scale factor 1. Mobile emulation: 375×812, device scale factor 2, mobile/touch enabled. Same three-item bench (initial beaker/balance plus the actual water container), selected water, same particle description/legend and panel dimensions. Lab DPR adapts under load; it reached 0.75 during the open-panel samples. Particle DPR remains 1 desktop / 1.5 mobile, as before.

| View                     | Live WebGL contexts with panel open, before → after | Lab FPS with panel open, before → after | Lab FPS while closed, before → after | Open/close cycles after                |
| ------------------------ | --------------------------------------------------- | --------------------------------------- | ------------------------------------ | -------------------------------------- |
| Desktop 1440×900         | **2 → 1**                                           | **3.55 → 3.85**                         | 2.43 → 2.68                          | **10 passed**, 1 context total created |
| Mobile emulation 375×812 | **2 → 1**                                           | **10.28 → 10.84**                       | 7.32 → 7.38                          | **10 passed**, 1 context total created |

Each open sample lasts 20 seconds after a 3-second settling period; the closed sample lasts 12 seconds. FPS counts actual default-framebuffer WebGL colour clears on the lab renderer, rather than browser requestAnimationFrame callbacks. The existing `ScenePerformance` useFrame overlay corroborates the readings. WebGL getContext is instrumented to count unique live contexts and context losses; canvas DOM count alone would be misleading because the panel now uses 2D canvas.

The final ten-cycle run created **no additional WebGL contexts**. There were **no “Too many active WebGL contexts” warnings** and no page errors. Live framebuffer allocations returned to **52 → 52** on the shared renderer after all cycles at both widths. Pixel comparisons matched the old background/particle/edge colours. Panel bounds and computed `z-index:20; bottom:64px; right:12px` exactly matched the baseline at each width. Both widths had no horizontal page overflow. Screenshots were visually inspected.

These low software-rendered FPS numbers **do not establish 45/60 FPS on physical hardware** or a statistically significant speed improvement. Adaptive DPR/warmup explains why open-panel FPS exceeds the earlier closed sample; opening the panel is not itself claimed to improve performance. The verified improvement is removal of the second WebGL context, with bounded asynchronous readback and no measured framebuffer/context leak. Pixel-copy overhead and real low-end phone performance remain to be profiled.

Evidence (ignored local artifacts): `output/playwright/i13-before.json`, `i13-after.json`, `i13-before-{1440,375}-open.png`, `i13-after-{1440,375}-open.png`, plus the corresponding accessibility trees. The first after-run exposed a missing offscreen tone-mapping conversion; the final measurements and screenshots include its correction. Early browser helper attempts stopped on locating the mobile canvas, a capture camera, or the not-yet-ready lazy root; those are not counted as passing runs.

### Functional browser checks

`output/playwright/i13-functional.json` passed at **1440×900 and 375×812** using rendered keyboard controls for equipment selection, camera movement and the material transfer:

- Moving the actual active lab camera left did not change the particle camera's position/projection; the particle scene has no lab lights or environment. No live L6 explosion was injected; shake isolation follows the independent camera/scene ownership.
- The original output background colour, visible moving particles, legend and live description were present. Real reduced-motion matchMedia emulation retained the original slow animation.
- An explicit `document.hidden`/`visibilitychange` fixture verified that both rendering and bitmap updates stop and then resume. This is a test of the existing visibility hook in headless Chrome, not a claim about physical-device background-tab behavior.
- A real **100 mL guided water transfer** reached the cylinder with the particle panel open; safety acknowledgement plus preplaced-beaker validation and this transfer reached the first three guided steps. There were no scientific store setters in these interactions. Screenshots: `output/playwright/i13-functional-{1440,375}.png`.
- No page errors or horizontal overflow. The camera/lighting/effect ownership, original model, materials, text and panel stacking were also reviewed in source.

The existing **7 particle model tests** and **8 new renderer tests** pass. The new tests cover colour conversion, restoration of renderer/framebuffer/viewport state (including an explicit clear independent of post-processing flags), bounded readbacks, deferred disposal, hidden-page suppression, resize and both asynchronous/synchronous failures.

Final repository verification: **537/537 Node tests passed**, zero failures/skips/cancellations, **182.3s** (`artifacts/i13-tests.log`). `npm run typecheck`, `npm run lint` and `npm run build` passed (`artifacts/i13-typecheck.log`, `i13-lint.log`, `i13-build.log`); Vite built in 1.70s and retained the existing large-chunk warning. Changed-source Prettier checks and `git diff --check` passed. Existing Three.js/Rapier development deprecation warnings remain. No dependencies, particle model, chemistry/workflow calculations, backend or authentication code changed. No Git push or deployment.

The preceding I3 commit remains separate (`6e14212`). Its required 844.86s salt regression reached real completion/reset but exited 1 for the three known stream-render timing checks at transfers 2/4/12; that result is documented in GUIDED_FREE_SAFETY.md and is not reclassified as an I13 suite pass. I13's own final focused browser run verified real guided transfers with the shared particle renderer at both sizes.

## Task 7 — PPE item interaction & explanatory messages (16 November 2026)

- `npm test`: **549/549 passed**, zero failures/skips/cancellations, **174.0s**. New and extended assertions in `tests/safetyPpeViewer.test.mjs` verify all 5 `ppeHotspots`, `ppeGuide` lookups, GLB mesh-name mapping (`getPPEItemForMeshName`), wrap-around stepping (`getNextPPEItemId`), initial poster markers/keyboard strip, and `PPEExplanationCard` rendering (`Why it helps`, `When to use it`, `Avoid`, gloves practical qualification) with zero mutation to `useLabReadinessStore`.
- `npm run typecheck`, `npm run lint`, and `npm run build` (`1.91s`, retaining the existing large-chunk warning) passed after final source edits. `git diff --check` and changed-file Prettier formatting passed.
- Live browser checks (`http://127.0.0.1:5173/safety#lab-ready`) passed on both desktop (`1280×800`) and mobile (`375×812`) with `0px` horizontal overflow and **0** console/page errors: static poster marker/keyboard inspection + `Escape` close, `Equipment` poster markers, `Explore in 3D` highlight + one-shot rear framing for `Hair & Tie`, direct 3D mesh picking (`Laboratory Coat`), tab switching retaining active 3D highlight/lift, orbit/reset/close controls, and unchanged `0 of 5 required items selected` activity progress. Dynamic GLB 404 injection via `page.route` was blocked by sandbox restrictions; static fallback parity was confirmed directly via the non-3D poster view and source inspection.

## Seven-task student experience refinement — 16 November 2026

The owner's seven Home, registration and PPE tasks were refined together, retaining the six original journey cards and A + C equipment direction. See [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md) for changes, evidence, performance method and limits.

- Final full Node suite: **551/551 passed**, zero failures/skips/cancellations, **184.3s** (`artifacts/seven-tests-release.log`). Final TypeScript, ESLint and production build passed; Vite built in **1.75s**, retaining its large lazy-chunk warning.
- Final dev Chrome: **79 checks passed** at 1440px, 768px and 375px, including an expanded desktop sidebar at 768px; no horizontal overflow or normal-flow console/page errors. Covers gallery keyboard selection, six journey cards, form correction, Unicode password boundaries, pending/repeated submission protection, password clearing, PPE focus/close-ups/mode switching and reduced motion.
- Final production preview: **10 checks passed** for lazy loading, Back/Forward, both PPE modes, salt lab title, viewport fill and inventory. **15 PPE recovery browser checks** also passed, including injected 504/reload and 375px touch rotation. Final screenshots were captured at desktop/mobile widths for visual inspection.
- The signup request was intercepted before transmission, held for the loading/repeated-submit test and answered with a deliberate 503. No real account was created; that expected resource error is separated from zero normal-flow errors.
- Initial entry + HTML module-preload JavaScript: **4,267,335 → 941,203 raw bytes**, **1,398,406 → 271,978 gzip bytes** (about **80.6% less compressed JS**). Fresh production Chrome corroborated 941,203 decoded JS bytes. No initial Canvas/GLB request on Home or Safety. This does not establish LCP/FPS improvement.
- No laboratory simulation source, science data, package dependencies, database or hosted Auth settings changed. The long salt transfer browser suite, live email/account flows, real screen-reader/physical-phone performance and academic approval were not verified in this iteration. No push or deployment.

## LAB-00A — Experiment readiness audit (16 November 2026)

Local commit `7c39336`. TypeScript, ESLint and build passed (Vite 1.81s; large-chunk warning). Final full Node suite: **554/554 passed**, zero failures/skips/cancellations, **163.9s**. Real Chrome: **6 checks passed**, 1440/375px, no page errors/overflow. All 23 local IDs are audited: 1 integrated adapter, 4 definition-only, 2 identity conflicts, 16 planned. Counts, filters, cards, curriculum links and details agree on actual laboratory availability. See [LAB_READINESS.md](LAB_READINESS.md). No chemistry/data/database changes or deployment.

## LAB-00B — Shared bench adapter integration (16 November 2026)

Final full Node suite: **568/568 passed**, zero failures/skips/cancellations, **238.2s** (`artifacts/lab00b-tests-complete.log`). Includes 14 new adapter tests: actual transfers/conservation, wrong substances/quantities, observation/completion guards, Free mode, interruption, versioned/corrupt snapshots, dissolved-mass units, storage throttling/denial, reset, salt isolation and result identity. TypeScript, ESLint, changed-file Prettier and diff checks passed. Final production build passed (Vite **1.41s**; existing large-chunk warning).

Final dev Chrome: **23 checks passed**, 1440/375px. Production preview: **7 checks passed**. Both report zero normal-flow console/page errors. Real engine transfers, results, refresh, supporting-page/Back navigation, switching to salt and back, reset and Free conflicts work. The final mobile header reuses Lab options after screenshot review exposed a cramped title. The development fixture is absent from production routes/assets; the public playable count stays **1**, with **22** unsupported entries showing Coming Soon. No new student experiment is released. Initial entry/module-preload JS: **954,583 raw / 277,648 gzip bytes**; no FPS/LCP claim.

The first full `browserSmartTransfers.py` attempt passed **45 selection/cancellation checks** but did not complete the workflow under concurrent verification load, then hit its time budget. It was stopped during cleanup; the old summary file was not reused as fresh evidence. The subsequent isolated **`--workflow-only`** run finished in **701.99s**, **exit 1**, with **202/206 checks passing**. Real stirring, full 100 mL / 5 g workflow completion and **16 reset/stale-tick checks** passed. Four stream-render timing checks failed at transfers **1, 2, 4, 12**; selection and repeat-completion-after-reset were explicitly skipped in that rerun. Source hashes stayed unchanged, no page errors occurred, and its owned port was released. These browser failures are not reclassified as a suite pass. Evidence: `artifacts/lab00b-salt-isolated-summary.json` and `lab00b-salt-isolated.log`.

Architecture, lifecycle, capability limits and reproducible commands: [LAB_ADAPTERS.md](LAB_ADAPTERS.md). No changes to existing scientific engine/definitions, dependencies or backend/provider settings; no push or deployment.


## LAB-01–03 — Salt review, volume reading and pH indicators (16 November 2026)

Local implementation only; no push, deployment, provider mutation or migration application.

| Check | Actual final result |
| --- | --- |
| `npm run typecheck` | Passed, exit 0 |
| `npm run lint` | Passed, exit 0 |
| `npm test` | **574/574 passed**, no failures/skips/cancellations; **223.75s** |
| `npm run build` | Passed, exit 0; Vite **1.60s**, existing large-chunk advisory |
| `python tests/browserVolumeIndicators.py` | **34 checks passed** in real Chrome at 1440×900 and 375×900; no console/page errors |
| `python tests/browserSaltMobileReview.py` | **3 checks passed** at 375×900; no page errors |
| `python tests/browserSmartTransfers.py` | **246/251 assertions passed; exit 1; 1001.04s** — detailed limits below |

### New laboratory proof

The browser used actual rendered controls, keyboard Enter/Space, real bench pours and student-entered readings; it did not seed scientific stores. Both activities reached engine/evidence-validated completion and displayed their recorded measurements. Volume rejected wrong eye position and readings, recorded the student's 43 mL estimate against the 42.6 mL model pour, then required a final physical transfer. pH checked methyl-orange and phenolphthalein colors on all three actual samples, rejected wrong paper estimates and required all three tested readings (about 3, 7, 11). Results did not claim calibrated meter precision.

Both widths exercised details/lab/results navigation, browser Back/Forward, same-tab restoration, explicit reset, cross-experiment isolation and paused Free-mode actions. No horizontal overflow or outer page scrolling remained. The browser exposed and verified the real integration fix: `AppShell` now recognizes bench adapters as immersive laboratories. Final mobile vessel labels stay hidden until selected/hovered to avoid overlapping names; desktop keeps the readable inline vessel labels.

Screenshots under ignored `output/playwright/`: `lab02-meniscus-{1440,375}.png` shows the enlarged scale and reading controls; `lab03-neutral-{1440,375}.png` shows the model-linked indicator/chart interaction; `lab-final-exp-{volume-002,ph-003}-{1440,375}.png` shows final viewport/header layouts. Desktop uses the full bench with readable stock/sample labels and a compact lower control area. At 375px, Lab options collapses header controls and the lower activity area scrolls within the viewport. `lab01-salt-375.png` shows the existing salt laboratory after measurement/mode restoration.

Six new Node tests cover logical-to-rendered identity projection, real volume/pH transfers, conservation, meniscus validation, required measurement evidence, indicator transition colors, wrong/missing tests, session/version/corrupt-data handling, reset and Free-mode pausing. Existing hot-item/liquid undo-redo, salt workflow, session and scientific engine regressions remain in the full suite. Generic activity completion is not fabricated in the older account/milestone history.

### Salt regression — scientific success and remaining rendered-test failures

Fresh full run began **13:48:40 UTC** and finished **14:05:21 UTC** on 16 November. All **45** selection/click/grab/cancellation checks and **16** reset/stale-tick checks passed. The 185-assertion decimal workflow reached actual 100 mL water / 5 g salt completion; continuous mouse circles progressively dissolved all salt, and global quantity conservation passed. It retained five failed visual checks:

| Operation | Failed check |
| --- | --- |
| `material-transfer-2` | Source moved/tilted/returned, but stream-motion sampling saw only one visible sample |
| `material-transfer-4` | Stream sampled outside the transfer flow phase |
| `material-transfer-6` | Stream sampled outside the transfer flow phase |
| `material-transfer-9` | Stream sampled outside the transfer flow phase |
| `material-transfer-12` | Stream sampled outside the transfer flow phase |

The harness skipped a second complete workflow after Reset because only 24.4s of its audit budget remained. Final diagnostic collection subsequently exceeded the 840s audit / 900s task budget; the fresh report includes this harness failure as well. It is **not** a passing browser suite. No source files changed during execution, no console/page errors occurred, and the owned server port was released. Existing `THREE.Clock` and Rapier initializer warnings remain explained in KNOWN_ISSUES; no console filtering or StrictMode suppression was added.

Evidence (ignored): `artifacts/lab01-03-tests-final.log`, `lab01-03-typecheck-final.log`, `lab01-03-lint-final.log`, `lab01-03-build-final.log`, `lab01-03-browser.json`, `lab01-salt-mobile.json`, `lab01-salt-browser.log` and preserved fresh `lab01-salt-summary.json`. Earlier runs retained outdated Planned/one-lab fixture expectations; the final 574-test run corrected those expectations without weakening unsupported-ID, planned-card or scientific assertions. Source files were frozen for the final salt run; its helper was unchanged.

### Scope and release limits

No physical-phone/FPS certification or independent teacher approval is claimed. New activities work against the versioned frontend-only catalog. Hosted Planned/draft rows and the existing database simulation-ID constraint were not changed; production activation requires its separate reviewed release step. See LAB_01_SALT_REVIEW.md, LAB_02_VOLUME.md and LAB_03_INDICATORS.md for architecture, safety/model limits and publication requirements.

## LAB-04–06 — Optics, titration and heat of solution (16 November 2026)

Local implementation only. Canonical IDs, existing details/lab/results routes and the single lab renderer are reused. The local inventory is now **6 available / 17 unavailable**. Existing hosted publication rows, the hosted simulation-ID constraint, authentication and curriculum associations are unchanged.

| Check | Actual result |
| --- | --- |
| `npm run typecheck` | Passed, exit 0 |
| `npm run lint` | Passed, exit 0 |
| `npm test` | **587/587 passed**, zero failures/skips/cancellations; **216.44s** |
| `npm run build` | Passed, exit 0; Vite **1.79s**, existing large-chunk advisory |
| `python tests/browserColloidsTitrationCalorimetry.py` | **26 checks passed**, 1440×900 and 375×900; zero console/page errors |
| `python tests/browserLabReleaseReview.py` | **20 final checks passed**, both widths; zero console/page errors |
| `python tests/browserVolumeIndicators.py` | **34 regression checks passed**, both widths; zero console/page errors |
| `python tests/browserSaltMobileReview.py` | **3 regression checks passed**, 375px; zero page errors |
| `python tests/browserSmartTransfers.py` | **248/251 assertions passed; exit 1; 842.38s**, three existing rendered-stream failures |

The full suite includes five optics tests, six titration/calorimetry protocol/energy/session tests, and two graduation tests. Existing salt, liquid/hot-item undo-redo, persistence, chemistry, route, curriculum, quiz and account tests remain included. The corrected legacy titration core test now checks true equivalence versus the indicator endpoint and mass conservation instead of preserving incorrect old quantities. The legacy copper prototype test still passes, but that prototype is excluded from the canonical LAB-06 registry.

The complete new browser flows use visible student controls and real engine actions, never seeded scientific stores. They require actual sample pours and correctly lit observations; controlled burette additions, swirling, a 30-model-second endpoint hold and two student readings; and two separate calorimeter water/baseline/solid/dissolution/final-reading trials. Results are derived from evidence-linked readings and real model quantities. Refresh, reset, supporting-page/Back/Forward navigation and per-experiment isolation are exercised. Late/rounded readings remain estimates.

The final release review followed the printed-scale correction and the non-salt Free-mode selector correction. It verified direct lab URLs for all three activities, unknown/planned guards, one Canvas, no page overflow, reduced-motion keyboard mode controls, Escape/focus return on the mobile menu, the actual burette scale texture and real Free pours during a solid-addition step. The renderer was **Intel UHD / ANGLE Direct3D11**, not a physical phone or an FPS benchmark. Fine 0.1 mL ticks now use integer indices and proportional line weight: all six numbered tens (0–50) render without floating-point omissions or merged strokes.

Screenshots in ignored `output/playwright/`: `lab04-colloid-{1440,375}.png` shows the light comparison and observation controls; `lab05-endpoint-{1440,375}.png` shows the pale-pink model endpoint and enlarged reading scale; `lab06-thermometer-{1440,375}.png` and `lab06-results-{1440,375}.png` show the separate trials and actual signed heat calculations. `lab-final-exp-{colloids-004,titration-005,heat-dissolution-006}-{1440,375}.png` is the final direct-route/viewport review. `lab05-real-scale-{1440,375}.png` is the exported live texture. Desktop preserves the full bench and inline header controls. At 375px, the title wraps within the compact header and the lower activity panel scrolls inside the viewport; no horizontal overflow was detected.

Earlier attempts are not counted as final passes: an initial full Node run had two outdated catalog/model expectations (fixed, then independently verified); development reloads interrupted partial software-rendered browser pours; another browser helper expected Continue Experiment after completion (the real action is View Laboratory), and its console output needed UTF-8 for chemical subscripts. The complete corrected browser run reports the 26 checks above. A subsequent visual review caught the fine-scale tick/number issue; its correction has two Node tests and the separate final 20-check live review. The focused Free-mode helper uses the actual combobox role/name; its initial raw wrapping-label lookup was corrected. No console suppression, StrictMode removal or relaxed scientific assertions were used.

The first salt attempt in this batch was stopped after its 45 selection checks to correct that printed-scale issue. Its owned process tree was stopped and its partial log retained as `artifacts/lab04-06-salt-interrupted.log`; it is not a completed regression result. The final salt rerun uses frozen source with HMR/watch disabled and no other heavy browser/Node test running.

The completed salt run started **18:22:50 UTC** and ended **18:36:52 UTC**. All **45 selection/cancellation** and **16 reset/stale-tick** assertions passed. The real 100 mL / 5 g workflow reached validated completion with mouse stirring and conserved quantities. Three nonblocking visual assertions failed: stream-motion sampling at `material-transfer-2`, and a stream sampled outside flow at `material-transfer-4` and `material-transfer-12`. These remain failures, so the browser suite is **not all-pass**. A second complete post-reset workflow was explicitly skipped: only 111.1s remained against a measured 665.9s reserve. There was no final diagnostic-budget failure, no source change during execution, no page error and no cleanup error; port 5175 was released. Fresh evidence is preserved in `artifacts/lab04-06-salt-summary.json`.

After this run, a selector-default correction confined to the non-salt `ActiveBenchLaboratory` keeps Free-mode liquid selectors on real liquid vessels when the current guided action uses a gram-based solid stock. Its focused browser check performs a real Free pour, verifies paused evidence/conflicting resume and resets. The salt workflow/controller and validated transfer implementation remain unchanged.

Evidence: `artifacts/lab04-06-node-final.log`, `lab04-06-typecheck.log`, `lab04-06-lint.log`, `lab04-06-build.log`, `lab04-06-browser.json`, `lab04-06-release-review.json`, `lab04-06-volume-ph-regression.log`, `lab04-06-salt-mobile.log` and `lab04-06-salt-browser.log`. Existing Three.Clock/Rapier/SSR Three warnings remain documented. No teacher approval, official syllabus certification, hosted publication, push or deployment is claimed. Science/safety references and model limits are in [LAB04_06_IMPLEMENTATION.md](LAB04_06_IMPLEMENTATION.md).

## LAB-07–10 — Neutralization, flame emission, oxide comparison and halogens (17 November 2026)

Only the four requested activities are added. Local registry: **10 available / 13 unavailable**, twelve canonical core definitions, with sodium/water and anion precipitation still definition-only. The owner approved prepared MgO-derived suspension versus dissolved CO₂ for LAB-09. Existing curriculum associations, hosted publication/constraints, authentication, SQL and the salt workflow/controller are unchanged.

| Check | Actual result |
| --- | --- |
| `npm run typecheck` | Passed, exit 0 |
| `npm run lint` | Passed, exit 0 |
| `npm test` | **595/595 passed**, zero failures/skips/cancellations; **290.62s** |
| `npm run build` | Passed, exit 0; Vite **3.73s**, existing large-chunk advisory |
| `python tests/browserAdvancedBenchProtocols.py --url http://127.0.0.1:5177` | **32 checks passed**, 1440×900 and 375×900; zero console/page errors |
| `python tests/browserAdvancedLabReview.py --url http://127.0.0.1:5177` | **22 checks passed**, both widths; zero console/page errors |
| `python tests/browserColloidsTitrationCalorimetry.py --url http://127.0.0.1:5177 --renderer default` | **26 prior-lab regression checks passed**, both widths; zero console/page errors |
| `python tests/browserSmartTransfers.py` | **247/251 assertions passed**, exit **1**, **814.47s**; four rendered-stream timing failures |

Eight new Node cases cover adapter rejection, energy/mass balance, full evidence-driven flows, trace hot handling/waste, weak CO₂ acidity/limited hydroxide solubility, all six redox/no-redox cases, conservative phase partition, readings, schema/version rejection, corrupt data, Free-mode pause/conflict, restoration, reset and identity isolation. Existing salt, safety, history, routes, models, content, auth, curriculum and assessment suites remain included.

The final browser runs used real Chrome's native WebGL and the existing student controls. No scientific state was seeded or modified by browser instrumentation. Every activity reached actual workflow completion at both widths. The neutralization flow restored two baselines before reaction; flame observations required exposure and cooled trace disposal; oxide samples produced paper estimates 7/10/5; halogen trials required actual finite doses, two-phase transfer, stopped mixing, correct color and displacement/no-displacement observations. Results, same-tab refresh, supporting-page navigation and Back/Forward retained evidence. The existing high-hazard gate is explicitly acknowledged through its checkbox again after refresh; it is not bypassed.

The separate 22-check review exercises real Free-mode material changes without guided progress, persistent resume conflicts, explicit reset, unknown/Planned direct-route guards, mobile menu Escape/focus return and a fresh tab in the **same browser context** after closing the old tab. No global route or auth restrictions were introduced.

Screenshots inspected: `output/playwright/lab07-{cup,results}-{1440,375}.png`, `lab08-lilac-{1440,375}.png`, `lab09-samples-{1440,375}.png`, and `lab10-{layers,results}-{1440,375}.png`. Desktop keeps the full bench and inline mode/goggle controls. At 375px the title wraps, options remain compact and the activity panel scrolls inside the viewport; no horizontal or outer vertical overflow was detected. The flame and phase colors are visible in the existing scene, with larger reading controls below. This is desktop touch emulation, not physical-phone/FPS certification.

Early attempts are not reported as final passes: outdated registry counts/hazard expectations and missing stage takeaways were corrected; wrapped-label and pH-format test locators were aligned with the actual UI. The exposure display rounds to 0.1 s, so the browser waits past that rounding window before recording the required full three seconds. Development reloads interrupted some initial runs. Final browser evidence uses an isolated **live-source** Vite server with HMR/watch disabled and its own dependency cache; no source changes or concurrent heavy Node checks occur during these runs. No console filtering, StrictMode removal, fixed completion records or relaxed scientific criteria were used.

The existing colloid, titration and two-trial heat-of-solution browser flows passed again, including their physical transfers, required observations, endpoint hold, actual heat signs/mass, restoration, results and reset/isolation. Their fresh 26-check report is preserved as `artifacts/lab07-10-previous-labs.json`.

The full salt regression started **22:58:21 UTC, 16 November**, and finished on **17 November Cairo time**. All **45 selection/cancellation** and **16 reset/stale-tick** assertions passed. The real 100 mL / 5 g workflow reached validated completion with actual mouse stirring and conserved quantities. Its 185-assertion case contains four nonblocking visual failures:

| Operation | Failed assertion |
| --- | --- |
| `material-transfer-2` | Moving/tilting source and return were observed, but only one visible stream sample was captured, so stream motion was not established |
| `material-transfer-4` | A rendered stream was sampled outside the transfer flow phase |
| `material-transfer-6` | A rendered stream was sampled outside the transfer flow phase |
| `material-transfer-12` | A rendered stream was sampled outside the transfer flow phase |

These are failures, so the browser suite is **not all-pass**. Related stream timing failures were documented in earlier batches; operation 6 reappeared in this run. The second complete workflow after Reset was explicitly skipped: 130.0s remained against a measured 641.3s reserve. No final diagnostic-budget failure occurred. Source remained unchanged during the run, there were no page errors or cleanup errors, and owned port 5175 was released. Fresh evidence is preserved in `artifacts/lab07-10-salt-summary.json` and `lab07-10-salt-browser.log`.

Additional evidence: `artifacts/lab07-10-final-tests.log`, `lab07-10-typecheck.log`, `lab07-10-lint.log`, `lab07-10-build.log`, `lab07-10-browser-final.log`, `lab07-10-release-review.log`, `lab07-10-previous-labs.json` and `output/playwright/lab07-10-{report-all,release-review}.json`. Existing Three.Clock/Rapier/SSR Three deprecation warnings and large bundles remain documented limitations. The isolated server used only temporary local environment overrides; no environment file, backend, hosted publication, push or deployment was changed. Academic approval, official syllabus confirmation and physical-phone/FPS testing are not claimed. Implementation/model references are in [LAB07_10_IMPLEMENTATION.md](LAB07_10_IMPLEMENTATION.md).

## LAB-11–13 — 17 November 2026

The local registry now validates **13 available / 10 unavailable** laboratories: conductivity, the corrected sodium demonstration and the owner-approved ammonia apparatus join the existing ten. One remaining experiment is definition-only and nine are planned; the 14 raw Demo flags do not override this gate. No hosted rows, constraints, provider settings, dependencies, official curriculum associations, push or deployment were changed.

| Check | Actual result | Evidence |
| --- | --- | --- |
| Full Node suite (`npm test`) | **603/603 passed**, zero failures/skips/cancellations, **370.23 s** | `artifacts/lab11-13-tests-final.log` |
| Final focused protocol/core checks | **23/23 passed**, including the final gas-volume unit conversion and corrupt apparatus checks | `artifacts/lab11-13-protocols-last.log` |
| TypeScript | Passed; also checked by the final production build | `artifacts/lab11-13-typecheck-last.log` |
| ESLint | Exit 0; project source/tests/config clean. Generated `artifacts/` and `output/` were excluded from the npm lint invocation; a direct source/test/config lint also returned 0 | `artifacts/lab11-13-lint-source.log`, `lab11-13-eslint-exit.txt` |
| Production build | Exit 0, Vite **7.33 s**; existing large-chunk advisory remains | `artifacts/lab11-13-build-complete.log`, `lab11-13-build-exit.txt` |
| Changed-file formatting and whitespace | Passed; no folder-wide formatting | `artifacts/lab11-13-format-check.log`, `lab11-13-format-exit.txt`; `git diff --check` |
| Conductivity real-browser flow | **10 checks passed**, 1440/375 px, zero console/page errors | `artifacts/lab11-13-final-conductivity.log` |
| Sodium real-browser flow | **6 checks passed**, 1440/375 px, zero page errors; hydrogen estimate verified as **26.6 mL** | `artifacts/lab11-13-final-sodium.log` |
| Ammonia real-browser flow | **6 checks passed**, 1440/375 px, zero page errors; reduced motion exercised at 375 px | `artifacts/lab11-13-final-ammonia.log` |

New tests use student controls, not scientific store writes. Conductivity covers actual contact, clean probes, power-off handling, consumed rinse water, distinct samples and the same sample after dilution. Sodium covers water/indicator, dry tongs, goggles/shield, finite reaction, manual temperature/pH, refresh, real results and reset. Ammonia covers vented collection and finite drying, blocked hot isolation, heater-off restoration, one-use finite-water triggering, pressure-driven partial filling, pH evidence, results, browser Back/Forward and reset. All retain one Canvas and fit the desktop/mobile viewport.

Screenshots reviewed at 1440/375 px: `output/playwright/lab11-{salt-meter,results}-*.png`, `lab12-{completed,results}-*.png`, and `lab13-{collection,fountain,results}-*.png`. The mobile lab retains an immersive scene, a compact header and internally scrolling controls. The ammonia flask fills partly and turns pink from actual alkaline solution; residual air remains. No physical-phone FPS or institutional/practical safety certification is claimed.

The preliminary LAB-12 full run was **596/600**, with four stale registry/duplicated expected-ID fixture failures. Those expectations were corrected; the final 603-test run passes without weakening scientific assertions. Final browser repetitions exposed cold results-route rendering beyond older five-second assertions. Browser drivers now allow 30 seconds for ordinary UI assertions while retaining every action, state and numerical assertion; earlier failures remain in the ignored logs. Existing Three.Clock/Rapier initialization warnings and SSR Three deprecation messages were not silenced.

Prior-lab Chrome regressions also passed: **32** actual neutralization/flame/oxide/halogen checks, **22** lifecycle/Free-mode/route/isolation checks and **20** earlier-lab route/viewport/interaction checks. All ran at 1440/375 px and reported zero errors. Together with the new labs, **96 named browser checks passed**. Evidence: `artifacts/lab11-13-final-prior-{protocols,lifecycle,routes}.log` and `lab11-13-browsers-final.json`.

### Fresh salt regressions — failures retained

1. **Original full command:** `python tests/browserSmartTransfers.py`, using its normal SwiftShader launch. **232/237 checks passed**, exit **1**, **1088.758 s** including reporting/cleanup. All **45 selection/cancellation checks passed**. Four visual assertions failed (stream outside flow at operations 1, 2 and 4; insufficient moving-stream samples at operation 2). The stirring check ended at **4.8658/5 g dissolved**, with 100 mL water, so this run did **not** establish scientific completion. Its audit budget then expired before Reset; the repeat case was blocked. These are actual failures, not an all-pass run. Evidence: `artifacts/lab11-13-salt-summary.json`, `lab11-13-salt-browser.log`.
2. **Separate default-renderer workflow verification:** the unchanged helper was imported with launch arguments `['--enable-webgl']` and explicit `--workflow-only`. Actual renderer: **ANGLE / Intel UHD Graphics / D3D11**. **369/370 checks passed**, exit **1**, **201.602 s**. The full mouse workflow completed with **100 mL water and 5 g fully dissolved salt**; all **16 mid-operation Reset/stale-tick checks passed**. The entire experiment completed again after Reset. One visual assertion remained: a stream sampled outside its flow phase at **material-transfer-19** during the repeated workflow. That nonblocking assertion still marks the repeat case and whole suite failed; it is not reclassified as a pass. Selection was explicitly skipped in this second run. Evidence: `artifacts/lab11-13-salt-default-renderer-summary.json`, `lab11-13-salt-default-renderer.log`.

Both salt runs kept source unchanged, reported zero page errors and released their owned port 5175. The original regression helper and scientific assertions were not edited. The second run changes only the browser launch backend; its summary explicitly records that override because the helper's normal static limitations text mentions SwiftShader. These results confirm actual scientific completion and reset on the default renderer while preserving the unresolved visual-timing/software-renderer regression evidence. They do not claim every salt browser assertion passes.

## LAB-14–17 — 18–19 November 2026

The validated local registry now supports **17 available / 6 unavailable** laboratories. The four additions retain their existing IDs: `exp-catalysis-014`, `exp-anions-015`, `exp-cations-016` and `exp-volumetric-titration-017`. All seventeen Demo entries resolve matching canonical simulations. IDs 018–023 remain planned. Hosted publication, simulation-ID constraints, curriculum assignments, provider settings, dependencies, push and deployment were not changed.

| Check | Actual final result | Evidence |
| --- | --- | --- |
| Complete Node suite (`npm test`) | **612/612 passed**, zero failures/skips/cancellations, **851.80 s** | `artifacts/lab14-17-tests-final.log` |
| TypeScript (`npm run typecheck`) | Exit 0; also checked by the production build | `artifacts/lab14-17-typecheck-final.log` |
| Project ESLint | Exit 0; full project source/tests/config, generated `artifacts/` and `output/` excluded explicitly | `artifacts/lab14-17-lint-source-final.log` |
| Production build | Exit 0, Vite **2.99 s**; existing large-chunk advisory remains | `artifacts/lab14-17-build-final.log` |
| Changed-file formatting / whitespace | Passed; no folder-wide formatting | `artifacts/lab14-17-format-check.log`; `git diff --check` |
| LAB-14 catalyst comparison | **6/6 browser checks passed**, 1440/375 px, zero page errors | `output/playwright/lab14-browser.json` |
| LAB-15 chloride and negative comparison | **6/6 browser checks passed**, 1440/375 px, zero page errors | `output/playwright/lab15-browser.json` |
| LAB-16 four-cation/NaOH matrix | **6/6 browser checks passed**, 1440/375 px, zero page errors | `artifacts/lab16-browser-corrected.log`, `output/playwright/lab16-browser.json` |
| LAB-17 carbonate/methyl-orange titration | **8/8 browser checks passed**, 1440/375 px, zero page errors | `artifacts/lab17-browser-first.log`, `output/playwright/lab17-browser.json` |
| Earlier colloids/titration/calorimetry scientific flows | **26 browser checks passed**, 1440/375 px, zero errors | `artifacts/lab14-17-prior-04-06.log` |
| Earlier direct routes/keyboard/reduced-motion/invalid guards | **20 browser checks passed**, 1440/375 px, zero errors | `artifacts/lab14-17-prior-routes.log` |
| Earlier LAB-07–10 Free/reset/refresh/tab/session isolation | **22 browser checks passed**, 1440/375 px, zero errors | `artifacts/lab14-17-prior-lifecycle.log` |

**94 named browser checks passed**, excluding the separate salt harness below. The combined inventory is `artifacts/lab14-17-browser-summary.json`. Student actions used the UI; scientific stores were not seeded or mutated by the browser drivers. The lifecycle suite explicitly verifies a fresh session after closing/reopening a tab. Existing public and intentionally unavailable routes retain their guards.

The lint command was `npm run lint -- --ignore-pattern 'artifacts/**' --ignore-pattern 'output/**'`. An earlier unrestricted generated-output scan was stopped and is not claimed as a pass. All project source, tests and configuration remained included. Earlier per-task full-suite checkpoints also passed: LAB-14 **606/606, 212.85 s** (`lab14-full-tests-final.log`); LAB-15 **608/608, 288.87 s** (`lab15-full-tests-pass.log`); final corrected LAB-16 **609/609, 1774.21 s** (`lab16-full-tests-pass.log`). Initial definition/schema/fixture or browser failures are retained in ignored logs; they are not reclassified as passes.

### Scientific and interface coverage

- LAB-14 uses two finite matched peroxide samples, one finite MnO₂ portion, real connected gas meters and paired readings at the same captured active model time. Collected volumes and average rates derive from actual finite gas mass and the student's recorded readings. The catalyst is not consumed. Kinetic constants and isothermal conditions are explicitly illustrative.
- LAB-15 implements only the owner-approved chloride/negative comparison. Actual finite AgNO₃ doses form AgCl in the chloride sample, with no invented precipitate in the nitrate comparison. The former over-concentrated prototype is an alias of this canonical definition. No broader anion/gas/odor analysis is claimed.
- LAB-16 implements the owner-approved Cu²⁺/Fe²⁺/Fe³⁺/Al³⁺ matrix with limited/excess NaOH. All four finite solids form; only the aluminium solid converts into dissolved aluminate in the approved model. The real browser exposed competition between partial precipitation and dissolution at short time steps. A validated reaction-order condition fixes it; 10 ms reaction tests and the final browser run verify the correction. Historical white/clear aluminium observations remain separate evidence.
- LAB-17 reuses the existing burette, stopcock, swirling, manual meniscus validation and stable-endpoint timer. It uses two actual carbonate neutralizations, an opt-in ideal carbonate pH calculation and accounted dissolved/released CO₂. The alkaline first equivalence cannot complete the activity. At the second endpoint the actual 30.00 − 5.00 = 25.00 mL reading pair gives a **0.100 mol/L** estimate through the 2:1 HCl/carbonate ratio. Early final reading, overshoot, wrong identity, refresh, reset and Free mode are tested. LAB-05's phenolphthalein/NaOH/1:1 calculation still passes its actual browser flow.

All new labs retain one Canvas, real workflow completion, versioned per-experiment sessions, actual instrument evidence, working results and Back/Forward behavior. No new scientific store, independent result calculator or backend was created. Screenshots reviewed at 1440/375 px: `lab14-{syringes,results}-*.png`, `lab15-{completed,results}-*.png`, `lab16-{completed,results}-*.png` and `lab17-{completed,results}-*.png` under `output/playwright/`. Mobile headers stay compact and tools scroll inside the lab; the page has no horizontal overflow or outer vertical scrolling. These are Chrome viewport checks, not physical-phone/FPS measurements.

### Fresh salt regression — original failure and separate verified rerun

1. **Original requested full command:** `python tests/browserSmartTransfers.py`. Its normal launch forces SwiftShader. **221/223 assertions passed**, **exit 1**, **1499.501 s**. All **45 selection/click/grab/cancellation checks passed**. Two visual assertions failed: insufficient rendered-stream motion samples at **material-transfer-2**, and a stream seen outside transfer flow at **material-transfer-12**. Three time-budget exceptions were recorded (workflow case, reset case and final harness state capture). The workflow reached the pre-stirring stage after the transfers, but completion and reset were **not verified by this run**; the second workflow was blocked. Those failures remain failures. Evidence: `artifacts/lab14-17-salt-full-summary.json` and `lab14-17-salt-full.log`.
2. **Separate default-renderer workflow verification:** `python artifacts/run_salt_default_lab14_17.py --workflow-only`. This ignored wrapper imports the unchanged helper, changing only browser launch arguments to `['--enable-webgl']` and the copied report filename. All scientific/mouse/keyboard assertions, timings and budgets remain unchanged. Actual renderer: **ANGLE Intel UHD / Direct3D11**. **370/370 executed assertions passed**, **exit 0**, **197.538 s**. The real 100 mL / 5 g workflow completed twice; all **16 reset/stale-tick checks passed**. Selection is explicitly **skipped in this rerun**, not counted as passing; the original run already verified its 45 checks. The helper status is honestly `passed_with_skips`. Evidence: `artifacts/lab14-17-salt-default-renderer-summary.json` and `lab14-17-salt-default.log`.

Both salt runs were isolated from other browser/heavy checks. Source manifests report **no changes during either run**, zero page errors, successful owned-server cleanup and port **5175 released**. Only process-local public Supabase variables were blanked to keep the checks independent of a backend; no environment file changed. The original software-renderer failure is not erased by the successful separate run.

Scientific approximations, limited test coverage, practical safety and teacher-review requirements are documented in [LAB_14_CATALYST.md](LAB_14_CATALYST.md), [LAB_15_CHLORIDE.md](LAB_15_CHLORIDE.md), [LAB_16_CATIONS.md](LAB_16_CATIONS.md), [LAB_17_CARBONATE.md](LAB_17_CARBONATE.md) and [KNOWN_ISSUES.md](KNOWN_ISSUES.md). Existing SSR Three CommonJS, runtime Three.Clock/Rapier initialization deprecations and Vite large-bundle advisories were not suppressed. No academic approval, verified Ministry curriculum placement, practical certification, new experiment beyond LAB-17 or production release is claimed.

## LAB-23 — 19 November 2026

- Chrome passed all four grouped checks at 1440 and 375 px with zero page errors. Each run covered launch from details, transfers and heating, a refresh with the bath off, validated completion, results, Back/Forward and reset. The lab had one Canvas and fit the viewport. Screenshots are in `output/playwright/lab23-{completed,results}-{1440,375}.png`.
- The mobile results displayed 20.2 mmol before adding water and 14.0 mmol after. The focused Node test passed mass conservation, movement toward equilibrium in both directions, the goggles and cooldown interlocks, restored readings and reset.
- The first Chrome run exposed a volume-input step mismatch. Prepared volumes now use the same precision as the existing control. An intermediate browser assertion expected a progress count after completion. The final test checks the existing `Experiment completed` status.
- The final `npm test` passed 617 of 617 tests. The initial project run passed 616 of 617 because a Vite SSR transport timeout interrupted the curriculum library empty-state test. That test passed in isolation and in the final full run.
- The first completed salt audit passed 414 of 415 checks in 290.378 seconds with zero page errors. Selection, both complete salt workflows, measured transfers, and all reset assertions ran. Operation `material-transfer-10` failed the rendered-stream timing check once. The report is `artifacts/lab23-salt-first-full-summary.json`. Earlier startup attempts failed before the workflow. The helper now reserves a larger Chrome resource timing buffer so it can still locate the loaded R3F module on larger app pages. The same audit assertions ran with native Chrome and an isolated Vite cache.
- The final full salt audit passed **415 of 415** checks in 244.249 seconds, including both complete salt workflows and reset. Native Chrome used Intel/D3D11 with zero page errors. Application sources stayed unchanged during the run and the test server released its port. Report: `artifacts/lab23-salt-isolated-summary.json`.
- TypeScript, ESLint with generated `artifacts` and `output` excluded, production build and `git diff --check` passed. Vite retained its large-chunk advisory.

## LAB-18–21 — 19 November 2026

The validated local registry supports **21 of 23** experiments. The new IDs are `exp-equilibrium-018`, `exp-daniell-cell-019`, `exp-electrolysis-020` and `exp-organic-detection-021`. LAB-22 and LAB-23 remain planned. This work is local and the experiment content remains draft.

| Check | Final result | Evidence |
| --- | --- | --- |
| TypeScript | Passed | `artifacts/lab18-21-release-typecheck.log` |
| ESLint | Passed with only generated `artifacts/` and `output/` excluded | `artifacts/lab18-21-release-lint.log` |
| Production build | Passed, Vite **1.76 s**. Existing large-chunk advisory | `artifacts/lab18-21-release-build.log` |
| Full Node suite | **616/616 passed**, zero failures, skips or cancellations, **299.39 s** | `artifacts/lab18-21-release-tests.log` |
| Real Chrome, LAB-18–21 | **16 checks passed**, 1440 and 375 px, zero page errors | `artifacts/lab18-browser-cylinder-final.log`, `artifacts/lab19-browser-final.log`, `artifacts/lab20-browser-final.log`, `artifacts/lab21-browser-final.log` |
| Shared gas routing regression, LAB-14 | **6 checks passed**, both viewport widths, zero page errors | `artifacts/lab18-21-catalyst-regression.log` |

The initial full Node run passed 615/616. It caught one tools/content contract failure in the new equilibrium guide. The follow-up uses an actual graduated cylinder for dilution, expands the recorded conclusions and gives the copper solution a complete appearance description. The final full run includes those changes. Typecheck, formatting and lint were rerun on the changed source. Existing Three.js/Rapier deprecation and Vite bundle advisories remain.

The browser suite uses the student controls and waits for a projected 3D label after loading. LAB-18 records the initial, iron-addition and dilution concentrations. LAB-19 records both meter signs, a lifted bridge and the deposit under load. LAB-20 checks the extraction interlock, locked leads during power and distinct cathode deposits. LAB-21 verifies connected heating, an interlock while hot, cooling after restoration, isolation and both observations. Each lab covers details entry, one Canvas, no document overflow, actual results, refresh, Back/Forward and reset. Screenshots are under `output/playwright/lab{18,19,20,21}-{completed,results}-{1440,375}.png`.

The local changes reuse the bench and stable IDs. See [LAB_18_EQUILIBRIUM.md](LAB_18_EQUILIBRIUM.md), [LAB_19_DANIELL.md](LAB_19_DANIELL.md), [LAB_20_CHLORIDE_ELECTROLYSIS.md](LAB_20_CHLORIDE_ELECTROLYSIS.md), [LAB_21_ORGANIC_ASSAY.md](LAB_21_ORGANIC_ASSAY.md) and [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for the model choices and limitations. Cropped mobile checks use Chrome emulation.

### Salt browser regression

The unmodified `tests/browserSmartTransfers.py` helper ran all cases through `artifacts/run_salt_native_lab18_21.py`. The wrapper only changes the Chrome launch arguments to use its default WebGL renderer and saves a separate report. The actual renderer was ANGLE Intel UHD / Direct3D11.

**415/415 passed**, no cases skipped, exit 0, **210.888 s**. The run passed all 45 selection/click/grab/cancellation checks, completed the 100 mL / 5 g experiment twice, and passed all 16 reset/stale-tick checks. There were zero page errors, no source changes during the run and port 5175 was released. The previous SwiftShader failures remain in the earlier report and SwiftShader was not rerun for this batch.

Evidence: `artifacts/lab18-21-salt-native.log` and `artifacts/lab18-21-salt-native-summary.json`.
