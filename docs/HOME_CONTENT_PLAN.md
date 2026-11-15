# Home content simplification — Task Home-1

Date: 2026-11-15

Status: proposed content and section order for owner review. This task audits the existing Home and prepares its replacement copy. Implementing the page is Task Home-2; new images and animations are Task Home-3.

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

H2: **How to Get Started**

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

## Review and verification

Reviewed the Home page, all five Home components, existing Home markup test, shared path/navigation definitions, local experiment catalog and simulation registry. The proposed action destinations exist in `src/app/paths.ts`; the preview alias maps to the salt experiment in `simulationRegistry.ts`.

Only this document changed. No application, data, route, style, test or deployment changes were made. Browser, typecheck, lint, application tests and build were not run for this documentation-only deliverable; they remain required for the Home-2 implementation. Document formatting and Git whitespace checks are recorded with delivery.

Owner review: approve or revise the proposed section order and exact English copy before Home-2. The recommendation is to make the public lab preview the primary action, with account creation available in existing navigation.
