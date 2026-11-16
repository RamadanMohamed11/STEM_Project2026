# Refinement of the seven student experience tasks

16 November 2026. Scope: the owner's seven-task Home, registration and PPE improvement plan. English UI, the selected **A + C** direction and the original six Student Journey cards are retained.

## What changed

| Original task                  | Refinement                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Home content plan          | Keep the short product introduction, three benefits and six restored journey cards. The homepage still explains how to use this product; general chemistry articles stay off Home.                                                                                                                                                                                    |
| 2 — Home layout                | A more compact mobile hero, benefits that respond to their container's width, wider journey-link targets and matching hover/keyboard focus treatment. All six card titles, descriptions, statuses and destinations are preserved.                                                                                                                                     |
| 3 — Product visuals and motion | The existing real-lab images now have loading feedback and Arrow Left/Right, Home and End navigation. Selection follows the focused control. Error fallback and reduced motion remain. The six existing WebP assets are unchanged. Production starts without eagerly downloading the renderer.                                                                        |
| 4 — Registration and passwords | Clear account-form heading and required-field help, explicit focus rings, immediate correction of previously invalid fields, non-secret password-length feedback and a Caps Lock hint. Passwords are cleared and hidden after a request. Shared minimum/maximum and paste validation also cover password recovery. Grade values still come from the curriculum model. |
| 5 — PPE visual direction       | Preserve A (prepared student) + C (separate equipment). A visible Image preview / Drag to rotate hint distinguishes the static poster from real 3D. Numbered pins stay uncluttered; explanations carry the full names. The same licensed models, provenance and teacher-review status remain.                                                                         |
| 6 — Real 3D viewer             | Put Open/Rotate/Reset/Close controls directly under the viewport, ahead of explanations. Each item has a typed close-up camera target and distance; the hair view turns behind the student. Switching models preserves one Canvas. Offscreen/non-selected pins leave both pointer and keyboard navigation.                                                            |
| 7 — Equipment explanations     | Full, untruncated titles; stable Previous/Next/Close controls; Escape/Close returns focus to the originating inspector control. Only explanatory content remounts for its short animation. Closing/unselecting cancels pending framing so later mode changes do not refocus a stale item.                                                                             |

The equipment-guide header rows also wrap at narrow content widths. This fixes the old 9px overflow after keeping the desktop sidebar expanded at 768px. Safety's existing activity choices are labelled separately from inspection. Inspecting a prepared model never selects safety acknowledgements or puts goggles on in the simulation.

## Production loading

The previous explicit Three/Fiber chunk groups in `vite.config.ts` pulled the full renderer dependency graph into Home's preload list. Removing those forced groups lets the existing lazy routes and lazy PPE Canvas own the renderer imports. No new chunking library, dependency, route or rendering engine is introduced.

Initial JavaScript is measured from the entry script plus its HTML module-preload files, excluding CSS, images and later requested chunks. Gzip estimates use the same compressor for both builds.

| Initial JavaScript |    Before |   Final |
| ------------------ | --------: | ------: |
| Raw bytes          | 4,267,335 | 941,203 |
| Gzip bytes         | 1,398,406 | 271,978 |

The final build measures **941,203 raw / 271,978 gzip bytes**, about **80.6% less initial compressed JavaScript**. Fresh Chrome production navigation corroborated 941,203 decoded JS bytes and no initial Canvas or GLB requests on Home or Safety. This is a payload reduction, not a measured LCP/FPS improvement. Large lazy lab chunks still exist.

## Form and authentication boundaries

`PasswordFeedback` receives booleans only. It does not keep the password or label it "strong". The existing shared policy requires at least eight Unicode code points and rejects more than 72 UTF-8 bytes; oversized pastes are rejected as a whole. No browser storage, custom token or fake account is added. Existing authentication service/session/profile behavior stays intact.

The current [Supabase password guidance](https://supabase.com/docs/guides/auth/password-security) recommends a minimum of at least eight characters. The [current changelog](https://supabase.com/changelog.md) was checked; this refinement introduces no new provider API. Hosted Auth settings, email confirmation, leaked-password protection, RLS and migrations were **not changed or reverified**. The UI's length indicator is not proof that a password is hard to guess, or that a hosted policy has been configured.

The pending frontend password-policy/recovery work and Task 7 PPE work were reviewed and included in this combined refinement at the owner's request to improve all seven tasks. They are no longer left as unexplained working-tree dependencies.

## Safety and scientific boundaries

- Existing `ppeGuide`, scenario, quick-check and checklist content remain the educational source of truth. Glove use stays activity-dependent, and teacher review is still required.
- Camera poses are presentation metadata; they do not create chemical data or curriculum relationships. Model files and scientific definitions are unchanged.
- Only explicit activity choices update the readiness callback/goggles flag. Five required items, the 3/3 quick check and six acknowledgements still govern the existing Continue action.
- The Full 3D laboratory scene, scientific engines, stores, transfers, heating, measurements, progress and session lifecycle have no source changes.
- Reduced motion snaps item framing rather than animating it. Rendering remains demand-driven and pauses through the existing visibility hook.

## Actual verification

Final Chrome dev checks passed **79 assertions** at 1440px, 768px and 375px, including stale-framing cancellation after closing an explanation and switching models. They covered six original cards, full-width 44px actions, image loading and keyboard navigation, field correction, Unicode boundaries, password visibility, grade options, explanation focus, item close-ups, view switching, acknowledgement independence, reduced motion and the expanded-sidebar overflow fix.

Registration's pending/repeated/failure states used a held and then rejected **503** signup request. It was intercepted before transmission; no real signup or session was created. The password cleared afterwards and was absent from browser storage. That deliberate resource error is recorded separately from normal-flow errors (zero).

Production preview checks passed **10 assertions** for initial JS downloads, lazy Home/Safety rendering, Back/Forward, both PPE views and close-ups, and the existing salt lab title, viewport layout and inventory. The existing **15-check** PPE recovery browser regression also passed, including an injected 504 lazy-module failure, explicit reload recovery and 375px touch rotation.

Final repository verification:

| Check                | Actual result                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript           | `npm run typecheck` passed; the final production build also ran `tsc -b`.                                                                                                                                                       |
| ESLint               | `npm run lint` passed after the final source edit.                                                                                                                                                                              |
| Node tests           | **551/551 passed**, 0 failures/skips/cancellations, **184.3s** (`artifacts/seven-tests-release.log`). Includes registration/recovery/password boundaries, PPE data/rendering and existing scientific/store/session regressions. |
| Production build     | `npm run build` passed, **1.75s** Vite build. Existing large lazy-chunk warning remains.                                                                                                                                        |
| Dev browser          | **79 checks passed**, 1440/768/375px. No normal-flow console or page errors.                                                                                                                                                    |
| Production browser   | **10 checks passed**, including both PPE modes, navigation and the existing salt lab. No console or page errors.                                                                                                                |
| PPE recovery browser | **15 checks passed**, including injected module failure/reload and mobile touch rotation.                                                                                                                                       |

The final camera comparison initially captured part of the sticky page header over the Canvas after focus scrolled the page. Saved image differences were confined to that header strip. Capturing both views at the same centered scroll position resolved the harness issue; the final comparison passes without changing the camera assertion. Two route-render test expectations were updated to match the honest unavailable-service copy instead of the old prototype wording. Initial check failures are not counted as passing runs.

Ignored evidence is under `artifacts/seven-*` and `output/playwright/seven-*`.

## Remaining limits

Physical-phone GPU/FPS testing, real assistive-technology testing, live account creation/email flows, hosted password policy verification and academic approval are separate work. The long salt browser-transfer suite was not rerun for these student-page changes; existing scientific Node regressions and the production lab smoke check provide the stated coverage. No deployment or push is included.
