# PPE viewer: recover from stale development modules

16 November 2026.

## Observed failure

The owner's Comet tab at `http://localhost:5173/safety` displayed a static image and "3D view is unavailable". Its actual DevTools errors were **504 (Outdated Optimize Dep)** followed by **TypeError: Failed to fetch dynamically imported module** for `PPECanvas.tsx`. This was a failed JavaScript module import, not a failed orbit gesture or evidence that the GLB was only a picture.

SSR route tests use a Vite optimizer configuration different from the browser dev server (`noDiscovery: true`, empty includes). They previously used the same `node_modules/.vite` cache directory. Starting those test servers could replace the browser's dependency metadata and invalidate URLs in an already-open tab. React.lazy also retains a rejected module promise, so closing and reopening the viewer alone cannot recover that failure.

## Fix

- `tests/helpers/routeTestServer.mjs` defaults to a separate `node_modules/.vite-ssr-tests` directory. Tests can run without replacing the live browser's dependency cache. Explicit caller cache directories remain supported.
- The assessment-grading and pair-interaction tests previously imported Vite directly and bypassed the shared factory. They now use the same isolated factory; their assertions and domain operations are unchanged.
- `src/features/safety/lib/ppeViewErrors.ts` identifies browser JavaScript-module loading failures separately from model/renderer errors.
- `SafetyPPEViewer` forwards the caught error from its boundary. A module-loading failure shows "The 3D view could not load" and a keyboard-accessible **Reload Page** button. The adjacent warning says that reloading clears choices on this page.
- Reload happens only when the student requests it. There is no automatic reload, reload loop, completion mutation, renderer replacement or changed orbit/scientific logic. Genuine WebGL/model failures retain the existing readable image/guide fallback.

For a tab already stuck on the old code, refresh once (`Ctrl+Shift+R` if necessary), then choose **Explore in 3D**. Rotation uses dragging or the Left/Right buttons. No account, server authentication setting, dependency or laboratory engine changes are involved.

## Regression coverage

- `tests/ppeViewRecovery.test.mjs`: Chrome/Firefox/Safari module-import messages and chunk-load failures are recognized; WebGL creation, GLB-loading and unknown errors are not misclassified.
- `tests/routeTestServer.test.mjs`: SSR importing the real viewer uses a separate cache and leaves existing browser metadata byte-for-byte unchanged, including on Windows.
- `tests/browserPpeRecovery.py`: keeps a real Chrome tab open during the SSR cache test, then loads 3D. Injects an actual 504 response for the lazy module, checks clear recovery feedback and the reload warning, presses Reload Page with Enter, then confirms the real Canvas loads. Also verifies rotation to the student's back, equipment view, repeated close/reopen and 375px touch rotation with reduced motion, no automatic acknowledgement and no horizontal overflow.

To run the browser regression using the repository's existing Python Playwright setup:

```powershell
npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
# In another terminal:
python tests/browserPpeRecovery.py
```

The test accepts `--url` for another running dev server. It uses fresh browser contexts, not the owner's account/profile. Screenshots are in ignored `output/playwright/ppe-recovery-*`; the report is `artifacts/ppe-recovery-browser.json`. Expected errors from the injected 504 are recorded separately from normal console errors. Chrome used software WebGL, not a physical-phone performance benchmark.

The original Comet failure was read directly. That browser window was subsequently closed, so post-fix automated interaction was verified in fresh real Chrome contexts rather than claimed as a completed action in that closed window.

## Final verification

| Check                                          | Result                                                                                                                                                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                            | Passed.                                                                                                                                                                                                                           |
| `npm run lint`                                 | Passed. The restricted-shell Node process exited abnormally twice; an unrestricted rerun and the final lint run exited successfully without lint findings.                                                                        |
| `npm test` after all callers were isolated     | **551/551 passed**, 0 failed/skipped; **195.07 seconds**.                                                                                                                                                                         |
| Live browser cache across the entire suite     | SHA-256 of `node_modules/.vite/deps/_metadata.json` unchanged before/after; test exit 0. Evidence: `artifacts/ppe-recovery-cache-final.json`.                                                                                     |
| `npm run build`                                | Passed; Vite **2.56 seconds**. Existing large 3D chunk warning remains.                                                                                                                                                           |
| Chrome browser regression                      | **15/15 checks passed** on both the test server at `127.0.0.1:5177` and the owner's original address `localhost:5173`. No normal-flow console/page errors; only the intentionally injected 504/import error in the fault context. |
| Formatting / Python syntax / staged whitespace | Passed for changed files.                                                                                                                                                                                                         |

The final browser run includes both previously direct Vite callers (assessment-grading and pair-interaction tests) alongside the cache regression test before opening 3D. Its front/back screenshots show actual rotation; touch rotation was verified at 375 × 812 with reduced motion. A first whole-suite check exposed the two bypassing callers; those imports were then migrated, and the final full-suite cache comparison above passed. A preliminary attempt against port 5173 stopped because those old callers had removed the cache metadata; it is not counted as a passing browser run.

Pre-existing password-policy and Task 7 PPE changes remain separate working-tree edits; this fix does not claim those tasks or a production deployment complete. The commit stages only the recovery changes in the shared viewer and preserves those other edits.
