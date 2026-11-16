# Home content simplification — Task Home-1

Current refinement: [SEVEN_TASK_REFINEMENTS.md](SEVEN_TASK_REFINEMENTS.md) records the compact hero, container-responsive benefits, keyboard/image-loading improvements, wider journey actions and reduced initial renderer downloads. The six restored cards and their wording/destinations remain intact.

Date: 2026-11-15

Status: Home-1 approved by the owner; Home-2 implements the content and section order, with the six original Journey cards restored by owner clarification. Home-3 adds the actual-lab image preview and motion documented in [HOME_VISUALS.md](HOME_VISUALS.md). The original planning notes below are retained as history.

**Owner clarification after Home-2:** retain the original six Student Journey cards, including their descriptions, status badges and links. The current Home has the simplified hero and three product benefits followed by the original How the Website Works section. This overrides the three-step journey and whole-page 200-word target in the original plan below. The Home-2 verification table records the initial implementation, before this clarification.

## Purpose

A student should quickly understand what STEM Virtual Lab offers and how to try it. Home introduces the product rather than teaching general chemistry. Keep all student-facing copy in simple English.

## Existing content review

| Existing area / source                                  | Finding                                                                                                                                      | Proposed action for Home-2                                                                                                                                          |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero in `src/pages/HomePage.tsx`                        | Relevant introduction, but a welcome badge, three feature chips, two buttons and another audience statement compete for attention.           | Keep one title, one short description, one primary button and one secondary link. Include the audience in the description.                                          |
| `src/features/home/components/WebsiteIntroduction.tsx`  | Repeats the hero's purpose. Adds three benefit blocks, five highlights, a student tip and two more buttons.                                  | Merge its useful product information into three short feature items. Remove the separate introduction panel from Home.                                              |
| `src/features/home/components/EverydayChemistry.tsx`    | Four detailed examples about cooking, rust, soap and materials explain general chemistry rather than how to use the site.                    | Remove this section from Home. No new destination or content migration is needed in this task.                                                                      |
| `src/features/home/components/WhyExperimentsMatter.tsx` | Four benefit cards repeat the introduction and include broad educational claims.                                                             | Remove the separate section. Retain only concrete, supported benefits in the three feature items.                                                                   |
| `src/features/home/components/HowItWorks.tsx`           | Six cards each contain a description, status, action and number. Students must scan many competing links.                                    | Reduce to three short steps with one shared action. Keep account links in existing navigation.                                                                      |
| `src/features/home/components/ChemistryHeroBanner.tsx`  | A visual already exists, but extra badges and technical captions add text. The illustration is decorative rather than an actual lab preview. | Keep the existing artwork as an interim visual in Home-2, with a truthful accessible description and fewer captions. Home-3 will select product visuals and motion. |
| Prototype-status aside in `src/pages/HomePage.tsx`      | Availability and academic-review information matters, but its long explanation and repeated lab link add clutter.                            | Replace with the short content-status note below.                                                                                                                   |
| Shared navigation in `src/app/navigation.ts`            | Already provides Sign Up, Login, Safety, grades and experiments.                                                                             | Use those existing routes; avoid repeating the full navigation inside Home.                                                                                         |

The examples, benefits and journey alone currently contain 14 cards (4 + 4 + 6), before the introduction's additional blocks. This is a source review, not a measured usability study or a browser layout audit.

## Proposed section order and exact copy

### 1. Hero: what the site is and where to start

Brand: **STEM Virtual Lab**

H1: **Explore Chemistry in a 3D Lab**

Description:

> A virtual chemistry lab for secondary school students. Explore lab tools, follow guided steps, and see what happens as you experiment.

Primary button: **Try the 3D Lab** → `routePaths.laboratoryPreview` (`/experiments/preview/lab`).

Secondary link: **Explore Experiments** → `routePaths.experiments` (`/experiments`).

The public preview already resolves to the salt demonstration. Trying it does not require creating an account. Existing Sign Up and Login navigation remains available.

Visual brief for Home-2: reuse the existing hero artwork without its extra marketing captions. Do not describe it as a screenshot, live preview or scientifically calibrated apparatus. New assets and animation are selected in Home-3.

### 2. Product benefits: what students can do

H2: **What You Can Do**

| H3                    | Supporting copy                                                |
| --------------------- | -------------------------------------------------------------- |
| Explore Lab Tools     | Get to know the tools on a virtual lab bench.                  |
| Follow Guided Steps   | Measure, pour, and observe in the salt-dissolution demo.       |
| Review What You Learn | Read experiment explanations and try draft practice questions. |

Use three compact items with suitable existing icons. Do not add individual buttons, status badges, long explanations or nested highlight panels here.

### 3. Getting started: a short learning path

Eyebrow: **Student Journey**

H2: **How the Website Works**

The owner requested restoring these two original labels after reviewing Home-2. The three shortened steps below are retained.

The label follow-up passed the existing Home test, typecheck, changed-file lint/format checks and production build. Chrome checks at 375 and 1440 px confirmed both labels, three steps and no horizontal overflow. The complete suite was not repeated for this text-only follow-up; its Home-2 result below is unchanged.

1. **Review Lab Safety** — Learn the basic rules before you begin.
2. **Choose an Experiment** — Read what it shows and what you will learn.
3. **Enter the 3D Lab** — Try an available simulation and review your results.

One button after the steps: **Start with Safety** → `routePaths.safety` (`/safety`).

Only supported simulations can be opened from experiment details. These steps describe the learning path; they do not make every catalog entry playable or introduce a mandatory safety gate.

### Content-status note below the three sections

> Try the salt-dissolution demo now. Curriculum content and practice questions are drafts awaiting teacher review. Planned experiments are marked Coming Soon.

Keep this as a readable note, without a second heading, large warning panel or additional action.

## Copy and hierarchy limits

- Target fewer than 200 words for the main Home content above, excluding shared navigation/footer and accessibility-only descriptions.
- One H1, two H2 headings and short item titles beneath them.
- At most two actions in the hero; one shared action below the learning path.
- Do not add a separate About section, everyday-chemistry examples, testimonials, statistics or a repeated sign-up panel.
- Avoid promises of official curriculum alignment, exam readiness, real-world laboratory competence, guaranteed learning outcomes or cloud-saved progress.
- Keep the distinction between the working salt demo, draft content and planned experiments. The current simulation registry supports the salt workflow; generic engine definitions alone do not make other experiments playable.
- Avoid calling salt dissolution a chemical reaction. Do not describe simulated tools as scientifically calibrated physical equipment.

## Handoff to Home-2 and Home-3

Home-2 should adapt `HomePage`, `WebsiteIntroduction` and `HowItWorks` using the existing design tokens and components. Stop rendering the two general educational sections on Home; do not move them to invented routes. Keep shared navigation and route behavior intact. Replace obsolete assertions in `tests/homeEducationalSections.test.mjs` with checks for the new content, valid actions, draft status and heading structure when implementation happens.

Home-3 owns new product images and animation. Prefer visuals of the actual working lab. Keep initial loading lightweight, preserve readable text and keyboard access, and respect reduced-motion preferences. Home-1 does not select or generate new assets.

## Home-1 review and verification

Reviewed the Home page, all five Home components, existing Home markup test, shared path/navigation definitions, local experiment catalog and simulation registry. The proposed action destinations exist in `src/app/paths.ts`; the preview alias maps to the salt experiment in `simulationRegistry.ts`.

Only this document changed. No application, data, route, style, test or deployment changes were made. Browser, typecheck, lint, application tests and build were not run for this documentation-only deliverable; they remain required for the Home-2 implementation. Document formatting and Git whitespace checks are recorded with delivery.

The owner approved this plan and requested Home-2. The public lab preview is the primary action, with account creation available in existing navigation.

## Home-2 implementation

The Home page now renders the three approved sections and the short content-status note. `WebsiteIntroduction` presents three compact feature items; `HowItWorks` presents three ordered steps and one shared Safety link. `HomePage` provides the public lab action and secondary catalog link. The existing hero SVG is retained with a smaller mobile height, a truthful illustration label, and its marketing captions and floating measurement badge removed. No assets or animation dependencies were added.

`EverydayChemistry` and `WhyExperimentsMatter` are no longer imported by Home. Their source files remain available; they have not been moved to new pages. Shared navigation, route definitions, authentication and all simulation code remain untouched.

The existing Home test now checks the short heading hierarchy, three sections, three action destinations, ordered steps, under-200-word copy and honest draft/availability wording. The shell test and release-browser helper use the new Home wording; the release helper opens the existing Sign Up route directly instead of relying on the removed Get Started action.

### Home-2 verification

| Check                          | Actual result                                                                                                                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`            | Passed.                                                                                                                                                                                                                               |
| `npm run lint`                 | Passed.                                                                                                                                                                                                                               |
| `npm test`                     | 541 passed, 0 failed/skipped/cancelled; 227.35 seconds. Includes the validated salt workflow and existing simulation tests.                                                                                                           |
| `npm run build`                | Passed; Vite build 2.14 seconds. Existing large-chunk advisory remains.                                                                                                                                                               |
| Chrome at 375, 768 and 1440 px | Three sections and three content actions; 148 visible main-content words. No horizontal overflow. Screenshots visually inspected. Desktop sidebar expanded/collapsed layouts also inspected.                                          |
| Keyboard and accessibility     | Skip link, all three content actions, visible focus outlines and targets at least 44 px passed. Heading/list/image names checked through Playwright accessibility snapshots. Reduced-motion CSS disables ongoing illustration motion. |
| Navigation                     | Catalog and Safety links, browser Back/Forward and Home return passed at all three widths. The primary link opened the salt lab with a visible WebGL canvas and matching experiment title at 375 and 1440 px.                         |
| Browser errors                 | No page errors, console errors or HTTP 400+ responses in the final run. Lab entry retains the two previously documented upstream Clock/Rapier initialization deprecation warnings.                                                    |

Evidence is saved locally under `output/playwright/home-2-*`: full-page screenshots at all three widths, a collapsed-desktop screenshot, accessibility snapshots and `home-2-browser.json`. The test and build logs are under ignored `artifacts/home-2-*.log`.

An initial browser attempt was blocked by the local socket sandbox. A subsequent concurrent attempt hit Vite's outdated dependency cache while SSR tests were rebuilding it. The final checks ran successfully with local browser/server access after the complete test run finished. These were verification-environment issues; no runtime workaround was added.

This is a Home UI task: browser checks cover entering and returning from the lab; they do not claim a new manual full chemistry run. Existing scientific tests pass and no laboratory code changed. New product visuals and motion remain Home-3. No production deployment is part of Home-2.

### Restored Student Journey cards

The owner clarified that the original cards themselves should return, rather than just their headings. `HowItWorks.tsx` was restored from the pre-Home-2 version (`15c3399`), preserving its six cards, descriptions, badges, responsive grid, accessible links and existing reduced-motion support. Their order is Create an Account, Learn Laboratory Safety, Choose Grade and Term, Explore Chemistry Experiments, Use the Virtual Laboratory, Test Your Knowledge. The simplified hero and product-benefit section remain in place. The standalone Start with Safety action is replaced by the original per-card actions.

The Home test now checks all six ordered cards, their descriptions, draft/sample status and all eight content links (two hero actions plus six card links). No account, route or simulation behavior changed.

Follow-up verification: the Home and shared-shell tests passed (2/2), along with `npm run typecheck`, `npm run lint` and `npm run build` (Vite 1.83 seconds; existing chunk-size advisory). Chrome at 375, 768 and 1440 px confirmed six cards and links, keyboard focus in card order, 44 px link heights and no horizontal overflow. Screenshots are in ignored `output/playwright/home-2-cards-*.png`. The full suite was not repeated for this presentation-only restoration; the earlier 541-test result applies to the initial Home-2 implementation.
