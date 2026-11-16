# Safety-6 — Student and equipment views

Current implementation: [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md) documents the combined A + C viewer, Task 7 explanations, close-up camera targets, viewport-adjacent controls and focus restoration. The original Safety-6 record below is historical; its Task 7 deferrals are now implemented.

Date: 2026-11-16. Owner selected **A + C** from [the design comparison](PPE_DESIGN_OPTIONS.md).

## Experience

`/safety#lab-ready` now shows an already-equipped, proportionally modelled student and a separate equipment arrangement. **On a Student** and **Equipment** switch between them. This is a real GLB viewer, not rotation simulated with pictures. The concept board remains a visual study; the final licensed/adapted geometry is different.

The initial view is a small WebP render of the actual model. **Explore in 3D** loads the rendering module and selected GLB on demand. Students can drag with a mouse or touch, or use **Left**, **Reset View** and **Right** with Tab, Enter or Space. Rotation is in 30-degree steps with the buttons. There is no automatic spin, animation, zoom or pan. Closing returns focus to Explore in 3D.

Both models illustrate the current activity's PPE. The glove qualification remains visible: gloves are not needed for every activity. The existing PPE guide remains the source of explanations. Task 7 adds per-item hotspots, direct 3D equipment selection, one-shot highlight and camera framing, an animated explanation card, keyboard inspector controls and full poster/fallback parity without changing lab-readiness state.

## Learning state stays explicit

`LabReadyActivity` keeps the existing five correct choices, three distractors, feedback, progress helper, completion callback and Start again action. The model stays dressed regardless of selections. The help text explains that viewing does not select equipment.

Only an explicit correct-item selection updates `onComplete` and the existing `useLabReadinessStore` goggles value. Unselecting goggles or Start again reverses that value. Viewing, rotating, switching models, loading an asset or recovering from a rendering failure never acknowledges an item. Selection progress is labelled "required items selected", rather than equipment put onto the model.

The required Get lab ready activity, 3/3 quick check and six checklist acknowledgements still govern Continue to Grade Selection. Choices remain page-local; the existing virtual-lab goggles session flag is unchanged in purpose. There is no account training record or safety certification. The former SVG and drag-to-dress presentation have been replaced; the meaningful item-choice activity remains.

## Modules and renderer lifecycle

| File                                                  | Responsibility                                                                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/features/safety/data/ppeViewer.ts`               | Typed view IDs, local asset paths and accessible descriptions.                                              |
| `src/features/safety/components/SafetyPPEViewer.tsx`  | Mode buttons, poster, lazy boundary, loading/failure feedback, DOM rotation controls and focus restoration. |
| `src/features/safety/three/PPECanvas.tsx`             | One R3F Canvas shared by both views; cloned static GLTF scenes, simple lights and OrbitControls.            |
| `src/features/safety/components/LabReadyActivity.tsx` | Existing explicit equipment-choice learning state and readiness callback.                                   |
| `scripts/assets/build-safety-ppe.py`                  | Repeatable Blender adaptation, optimization, export and preview renders.                                    |
| `public/models/safety/NOTICE.md`                      | Source, license, checksum and modifications.                                                                |

- No Canvas or GLB request before Explore in 3D. Switching modes retains the same Canvas/context. Closing unmounts it and releases its GPU context; the two bounded GLTF assets may remain in the loader's CPU cache for reopening.
- Demand rendering, DPR capped at 1.5, no damping or continuous animation. Rendering stops when idle, offscreen or the document is hidden (`usePageVisibility`). Reduced motion needs no alternative animation: none runs automatically.
- DOM controls have at least 44 × 44 px targets. The figure, rendered image, mode group and rotation group have accessible names; mode choices expose `aria-pressed`. Loading/fallback feedback and the changing description use live regions.
- Missing assets, unavailable WebGL and context loss offer the actual-model poster and readable guide. Unusable rotation controls disappear. Close/reopen recreates the renderer after context loss. A failed network load can require a reload to retry that asset; the other view can still be used.
- The Canvas fallback contains no effects: Fiber mounts fallback children inside the HTML canvas even when rendering succeeds. Renderer failures are handled by the outer error boundary. Context-loss feedback uses the current view, not the view at renderer creation.
- No simulation scene, engine, workflow, science state, safety-rule logic or laboratory renderer is imported or changed. The generic page-visibility hook is reused. No dependencies, routes, backend or authentication changes are part of Safety-6.

## Asset provenance and budget

The base is [Innerscene's Laboratory researcher](https://www.innerscene.com/tools/library/3d-parts/laboratory-researcher-3d-person-healthcare-7a3ceb81), published as CC0 and described as adapted from MakeHuman assets. Checked against [publisher terms](https://www.innerscene.com/tools/library/terms), [MakeHuman's asset license](https://www.makehumancommunity.org/about/license.html) and [CC0](https://creativecommons.org/publicdomain/zero/1.0/legalcode). It was an adult researcher base, not an age-certified secondary student. Our display is an illustrative student, not a real person's portrait.

Source download: `https://files.innerscene.com/library/laboratory-researcher-3d-person-healthcare-7a3ceb81/91ad770e07d2be3604e3/professional-lab-researcher.glb`.

Source SHA-256: `2c94ed6012cb8f1a4feae60dcc31dcb035314e7094bdb4ef7ce350f3fd42018c` (22,687,896 bytes). The original download is not shipped or committed.

Adaptations remove the badge, ordinary glasses, hidden body and teeth. Added enclosing splash-goggle geometry and strap, complete glove-covered hands, tied-hair detail and coat fasteners; changed clothing/shoe materials, decimated meshes and reduced embedded textures to at most 512 px. The equipment arrangement reuses the adapted parts. No remote textures or buffers are fetched.

| Shipped asset        |     Bytes | Triangles | Meshes |
| -------------------- | --------: | --------: | -----: |
| `ppe-student.glb`    | 2,043,756 |    53,389 |     20 |
| `ppe-equipment.glb`  |   628,408 |    25,757 |      8 |
| `ppe-student.webp`   |    15,652 |         — |      — |
| `ppe-equipment.webp` |    18,600 |         — |      — |

To rebuild with Blender 5.2 and no add-ons:

1. Download the source to ignored `artifacts/ppe-source-researcher.glb`. The script checks its SHA-256 before processing.
2. Run `blender --background --factory-startup --python-exit-code 1 --python scripts/assets/build-safety-ppe.py`.
3. The script exports the two GLBs, saves ignored `artifacts/safety-ppe-prepared.blend`, records `artifacts/ppe-build-report.json` and renders front/back PNGs into `output/playwright/`.
4. With the already available Pillow, convert the two front renders to WebP: `Image.open(source).save(target, 'WEBP', quality=84, method=6)` using `ppe-student-front.png` / `ppe-equipment-front.png` as sources and the public poster paths above as targets. Preserve alpha.
5. Reinspect both real GLBs from front/back/sides in the browser, not only the Blender renders. Re-run `tests/safetyPpeViewer.test.mjs` and update measured sizes if assets change.

The models are teaching illustrations, **not certified PPE product designs**. Goggles fit, glove/cuff coverage, garment closure and the appropriateness of the activity's equipment remain subject to teacher review. Licensing does not imply academic approval.

## Verification

Focused Node checks cover valid embedded GLBs, nonempty glove geometry, required equipment, finite bounds, geometry/file budgets, real WebP posters and accessible SSR output with no initial Canvas or readiness mutation. Existing activity-data/scoring checks remain.

Real Chrome was tested with software WebGL (SwiftShader) on the local dev server and production preview. The changed area was inspected at 1440 px, 768 px and 375 px; touch tests used a 375 × 812 viewport with reduced motion. Separate taller captures show the complete mobile figure without a sticky header covering it.

| Check                                     | Actual result                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Student front/back and separate equipment | Actual GLBs visually inspected, including both gloved hands, goggles/strap, coat, shoes and tied-hair detail.                                                                                                                                                                                                                                                          |
| Keyboard / mouse / touch                  | Tab, Enter, Space, rotation buttons, Reset View and drag rotation work. Close restores focus. All viewer buttons measure at least 44 × 44 px.                                                                                                                                                                                                                          |
| Accessibility tree                        | Named figure, image, mode group with pressed state, rotation group and controls; no false unavailable message in the live tree.                                                                                                                                                                                                                                        |
| Lazy start / view switching               | No initial Canvas or GLB request. Switching views retains the same Canvas and one active WebGL context.                                                                                                                                                                                                                                                                |
| Repeated open / close                     | 10 cycles: exactly one active context while open, zero after each close; no too-many-context warning.                                                                                                                                                                                                                                                                  |
| Rendering cost                            | 0 new draw/clear calls in a 1.5-second settled idle window; offscreen commands do not render. Emulated mobile DPR measured ~1.498 (cap 1.5). These are lifecycle checks, not physical-device FPS benchmarks.                                                                                                                                                           |
| Failure handling                          | Missing GLB and unsupported WebGL show poster/guide feedback without endless loading or unusable rotation. Switching from a failed Student load to Equipment works. Forced context loss on Equipment shows the current view's fallback; Close/reopen recovers.                                                                                                         |
| Explicit acknowledgement                  | Viewing/rotating stays at 0/5. Distractors do not advance. Five correct selections complete the activity, unselecting goggles reverses readiness, and Start again clears it.                                                                                                                                                                                           |
| Existing learning flow                    | Checklist still blocks unfinished activities; five choices + 3/3 quick check + six confirmations reach `/grades`. Browser Back reaches Safety; reload starts fresh activity choices.                                                                                                                                                                                   |
| Responsive layout                         | New viewer/activity stays within bounds at all tested widths. Direct 375/768 access has no horizontal page overflow. A broader resize assertion found **9 px overflow in unchanged equipment-guide rows with the expanded desktop sidebar at 768 px**, reproduced with the new activity removed. Recorded in KNOWN_ISSUES rather than changing unrelated guide layout. |
| Production preview                        | Both local GLBs load; existing `/experiments/exp-salt-water-001/lab` renders with the correct salt title, viewport-filling Canvas and working inventory toggle. No console errors.                                                                                                                                                                                     |

The main dev-browser run passed 54 targeted checks before its broader, unrelated equipment-guide overflow assertion. Seven follow-up responsive/layout/accessibility checks passed and isolated that issue; seven production-preview checks passed. Expected error logs from deliberately aborted asset requests and disabled WebGL are kept separate from normal-flow errors. Normal Safety use had no console errors, only the already documented upstream `THREE.Clock` deprecation. Deliberately losing the software WebGL context can also warn that the lose-context extension is unavailable during cleanup. The lab smoke check has its pre-existing Rapier initializer warning. No warnings were suppressed.

Ignored evidence: `artifacts/safety6-browser-report.json`, `artifacts/safety6-final-browser-report.json`, `artifacts/safety6-preview-report.json` and `output/playwright/safety-6-*`. Representative captures: `safety-6-desktop-student.png`, `safety-6-desktop-equipment.png`, `safety-6-375-student.png` and `safety-6-375-equipment.png`.

| Automated check                                           | Result                                                                                                                                                                                                            |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                                       | Passed.                                                                                                                                                                                                           |
| `npm run lint`                                            | Passed.                                                                                                                                                                                                           |
| `npm test`                                                | **547/547 passed**, 0 failed, 0 skipped; 208.17 seconds. Includes the existing scientific/workflow tests.                                                                                                         |
| `npm run build`                                           | Passed; Vite build 2.67 seconds. Existing large Three/Fiber chunk warning remains. Viewer code is a separate `PPECanvas` chunk (2.05 kB raw / 1.07 kB gzip, excluding the existing shared 3D libraries and GLBs). |
| `python -m py_compile scripts/assets/build-safety-ppe.py` | Passed. Asset generation was also run successfully with Blender 5.2.2 LTS.                                                                                                                                        |
| Git whitespace check                                      | Passed.                                                                                                                                                                                                           |

The long `browserSmartTransfers.py` chemistry regression was not rerun for this isolated Safety presentation task; scientific/scene files and dependencies have no diff. The preview lab check is a rendering/inventory smoke check, not a claim of a new full browser chemistry regression. Physical phone/GPU testing and academic approval remain outstanding.

The full automated checks ran against the current workspace, which also contains unfinished Task 4 authentication/password-policy changes. Those pre-existing changes are excluded from the Safety-6 commit and are not declared complete by this task. This deliverable is committed locally only; no push or production deployment was performed.

## Task 7 PPE inspection and explanations (16 November 2026)

- **Interaction model**: Five numbered markers (`1` Goggles, `2` Lab Coat, `3` Gloves, `4` Shoes, `5` Hair & Tie), direct 3D mesh raycast picking (`getPPEItemForMeshName`), and a five-button `"Inspect protective equipment"` keyboard strip (`Tab`, `Enter`/`Space`, `Arrow` keys, `Escape` to close) drive `PPEExplanationCard` directly from `ppeGuide` without mutating `useLabReadinessStore`.
- **Highlight & motion**: Clicking an item triggers a one-shot 420 ms emissive highlight pulse (plus subtle equipment lift/scale on the laid-out view) and shortest-arc camera framing (including rotating behind the student to show the hair tie), canceling on pointer orbit or view commands and respecting `prefers-reduced-motion: reduce`.
- **Poster / unavailable-3D parity**: Markers, keyboard inspector buttons, and `PPEExplanationCard` operate identically on the static WebP poster and unavailable-3D fallback view before or without WebGL.
- **Verification**: `npm run typecheck`, `npm run lint`, `npm test` (**549/549 passed**, `174.0s`), `npm run build` (`vite` built in `1.91s`), changed-file Prettier formatting and `git diff --check` passed. Real browser checks on `/safety#lab-ready` passed at desktop (`1280×800`) and mobile (`375×812`) with `0px` horizontal overflow and **0** console/page errors after the final `PPECanvas.tsx` update; sandbox `page.route` interception was unavailable, so 404 GLB fallback was verified via the pre-3D static poster view and source inspection.
