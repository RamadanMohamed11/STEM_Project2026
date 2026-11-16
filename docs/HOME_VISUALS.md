# Home visuals — Task Home-3

Current refinement: the gallery also supports Arrow Left/Right, Home and End, follows the focused control and provides image-loading feedback. The same six assets are used. Forced renderer preload groups have been removed from production; the current measurements and verification are in [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md).

Date: 2026-11-16

## What changed

The Home hero now contains an interactive image preview of the actual virtual lab. It replaces the decorative chemistry SVG in the existing `ChemistryHeroBanner` component. The three views are Lab, Tools and Measurements. Each view has a short caption and meaningful image description. The preview is labelled as images from the salt-dissolution demo; it does not represent a live simulation embedded in Home.

The simplified hero copy and product benefits remain. The six original Student Journey cards, descriptions, status badges and links requested by the owner remain unchanged.

## First-party image sources

The assets were captured from the project's existing salt lab at a 1600 × 1000 viewport, using Chrome with software WebGL. The browser actions acknowledged safety, put on goggles, added the water bottle and graduated cylinder, and performed the actual guided 100 mL water transfer. The inventory and expanded Live Measurements were then opened through their existing controls. No store values, workflow receipts or measurements were fabricated. The guided workflow advanced to the next water-transfer step.

The preview images are crops of these real screenshots, resized and encoded as WebP. No scene, scientific calculation, lighting or simulation interaction was changed to make the assets. Cropping and compression used the already installed Pillow tooling; no application dependency was added. No third-party stock imagery, generated apparatus or new 3D models were used.

| View         | Source screenshot crop (x, y, width, height) | What it shows                                                          |
| ------------ | -------------------------------------------- | ---------------------------------------------------------------------- |
| Lab          | 260, 140, 1100, 687.5                        | The bench with glassware, water and the balance.                       |
| Tools        | 0, 105, 1100, 687.5                          | The existing equipment inventory beside the bench.                     |
| Measurements | 500, 95, 1100, 687.5                         | Actual Live Measurements after the validated 100 mL cylinder transfer. |

Full source captures and the UI capture helper are local evidence in ignored `output/playwright/home-3-source-*.png` and `home-3-capture.py`. The deployable assets are committed in `public/images/home/`.

## Interaction and accessibility

- Three native buttons use `aria-pressed` to expose the selected view and `aria-controls` to identify its image panel. They form a labelled control group, not a tab widget. All buttons use the standard Tab order and support Enter and Space.
- Targets are at least 44 × 44 px, with visible focus outlines. Selected controls have a white surface and dark text; unselected controls have white text and a stronger border on the existing dark theme.
- A semantic figure contains the image and caption. The caption announces changes using a polite, atomic live region. No new heading interrupts the page's existing H1/H2 hierarchy.
- Switching views uses the existing 0.4-second section entrance animation. The existing reduced-motion rule disables it. There is no autoplay, continuous motion, new timer or video download.
- Failed images show a short unavailable message. The other views and the existing Start Lab link remain usable. The fallback does not invent a preview or claim the lab itself is unavailable.
- The screenshot dimensions and 8:5 frame reserve image space. Caption height is stable across the three views.

## Loading and asset budget

The preview uses local images and React component state only. It imports no simulation stores, renderer, scene or physics code and creates no Canvas/WebGL context. The existing main application bundle/chunk policy is unchanged.

Each image has 480 × 300 and 960 × 600 variants selected by `srcSet`/`sizes`. Only the selected image is rendered. The initial Lab image has high fetch priority, explicit dimensions and asynchronous decoding. Other views load when selected. Total committed image size is **96,310 bytes** for all six variants:

| View         | 480 px variant | 960 px variant |
| ------------ | -------------- | -------------- |
| Lab          | 7,750 B        | 18,480 B       |
| Tools        | 11,664 B       | 30,024 B       |
| Measurements | 8,304 B        | 20,088 B       |

At device scale factor 1, Chrome requested only the 7,750-byte Lab asset initially at 375 px and only the 18,480-byte Lab asset initially at 768/1440 px. Recorded transfer sizes include 300 bytes of HTTP overhead. This is an image-loading observation, not a claim about LCP or physical-device performance.

## Files

- `src/features/home/components/ChemistryHeroBanner.tsx`: existing component adapted to the image preview, selection, accessible controls, motion and image-error handling.
- `src/features/home/data/labPreviews.ts`: local presentation metadata with stable view IDs, labels, captions and alt text; no duplicate experiment definitions.
- `public/images/home/lab-preview-*.webp`: six first-party responsive assets.
- `tests/homeEducationalSections.test.mjs`: updated default-preview markup assertions and checks that every selectable asset exists, is WebP and the combined image budget stays under 150 kB. Existing section, curriculum-status, six-card and navigation assertions remain.
- This document, `HOME_CONTENT_PLAN.md` and the historical `HOME_HERO.md` notice document the current visual.

## Browser verification

Chrome checks passed at 375 × 812, 768 × 812 and 1440 × 900:

- All three images load, switch by keyboard and expose exactly one selected button; focus remains on the chosen button.
- All preview targets meet 44 × 44 px; their visible focus rings work.
- The frame height stays fixed while switching views; no horizontal overflow occurs.
- All six original journey cards remain present. The content focus order is the hero links, three preview controls, then the journey links.
- Reduced motion disables image entrance animation, including when changing views.
- The Home creates no Canvas; only one preview asset is requested before interaction.
- A deliberately blocked Tools image shows the fallback; switching back to Lab loads its image correctly.
- The normal image-switching runs produced no page errors, console errors or HTTP 400+ responses. Deliberately aborted requests were tested separately from these normal-flow error counts.

Full-page screenshots for all three views and widths, accessibility snapshots and `home-3-browser.json` are stored locally under ignored `output/playwright/`. Source-capture and browser logs are under `artifacts/home-3-*.log`.

## Project checks

| Check                                        | Actual result                                                                                                                                                   |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                          | Passed.                                                                                                                                                         |
| `npm run lint`                               | Passed.                                                                                                                                                         |
| `npm test`                                   | 541 passed; 0 failed, skipped or cancelled; 245.22 seconds. Includes the asset checks, existing six-card Home assertions and scientific simulation regressions. |
| `npm run build`                              | Passed; Vite 2.09 seconds. Existing large-chunk warning remains.                                                                                                |
| Changed-file Prettier and `git diff --check` | Passed.                                                                                                                                                         |

The test suite retains its previously documented Three CommonJS deprecation notice. Capturing the real lab retains the known upstream Clock and Rapier initialization warnings; the Home preview produced no page or console errors in the normal browser checks. No messages were suppressed.

## Maintenance and limits

The preview is a small product tour. It uses still images with a short transition rather than loading a second interactive lab or automatically animating chemical behavior. Recapture these images if the depicted bench, equipment inventory or measurement UI changes. The existing lab route is the place to operate tools, perform transfers and observe results.

The UI capture exercised safety acknowledgement and a real guided water transfer. It does not claim a fresh manual completion of the entire salt workflow. Production deployment is not part of this task.
