# PPE visual directions — Safety-5

Date: 2026-11-16

Status: design options for owner selection. This deliverable does not replace the Safety page, implement a 3D viewer or add equipment interactions. Those are Tasks 6 and 7 in the owner's current seven-task breakdown.

![Three PPE guide concepts: a student model, a neutral display mannequin and individual equipment.](reference/ppe-design-options-20261116.png)

The board is an AI-generated visual study. It is not a working UI screenshot, a finished 3D asset or evidence that any illustrated controls already work. It demonstrates appearance and grouping only. It uses the site's existing navy, blue, white and pale-blue palette. The displayed glove-use scenario is illustrative; equipment must be selected for the activity and reviewed by a teacher.

## Existing implementation reviewed

| Module                                                | Current responsibility                                                                                            | Implication for the later replacement                                                                                     |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `src/features/safety/components/LabReadyActivity.tsx` | SVG student, selectable equipment, drag/drop and button alternatives, progress, feedback and completion callback. | Replace the visual/activity deliberately, without treating the new rendering as completion.                               |
| `src/features/safety/components/PPEGuide.tsx`         | Existing explanations of coat, goggles, gloves, shoes and hair/clothing preparation.                              | Reuse this educational content rather than creating a second source of safety rules.                                      |
| `src/features/safety/data/labReadiness.ts`            | Equipment IDs, the current activity scenario, required items and progress helpers.                                | Current dress-up scoring is distinct from a future pre-equipped display. Do not silently reuse its completion assumption. |
| `src/features/safety/data/safetyContent.ts`           | PPE descriptions, when/why to use items, common mistakes, sources and academic-review status.                     | Keep the activity/risk-assessment distinction and draft review status.                                                    |
| `src/features/safety/state/useLabReadinessStore.ts`   | Session-scoped goggles state used by laboratory safety logic.                                                     | A model wearing goggles is not evidence that the student acknowledged or enabled goggles in the lab.                      |
| `src/pages/SafetyPage.tsx`                            | Holds activity/quick-check completion and passes requirements to `SafetyChecklist`.                               | Any change to the activity's completion behavior needs an explicit decision during implementation.                        |

## Alternatives

Difficulty estimates below apply to a later production implementation, not to producing this concept board. They are provisional until asset availability, licensing and model quality are known.

| Option              | Visual direction                                                                                                                                          | Strength                                                                                             | Tradeoff                                                                                                                                                                                                  | Estimated difficulty |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| A — Student Model   | A standing student with believable proportions, wearing the selected activity's PPE from the start. Moderate realism, clean materials and a neutral pose. | Shows where equipment is worn and directly matches the owner's request for a more realistic student. | Needs a suitable licensed or original model with good face, hands, clothing, goggles and hair. A generated picture cannot substitute for that model.                                                      | 8/10                 |
| B — PPE Display     | A neutral, featureless mannequin wearing the same equipment; no facial likeness or character personality.                                                 | Keeps attention on the equipment and its position on the body.                                       | Less personal; a mannequin may feel less engaging to some students. It still needs a proper 3D model and materials.                                                                                       | 6/10                 |
| C — Equipment Guide | Separate 3D views of the coat, goggles, gloves, shoes and a hair tie, selected one item at a time.                                                        | Focused product views, simpler interaction and the clearest path to a smaller rendering budget.      | Does not show the complete outfit on a person. Hair and clothing preparation still need supporting text. Asset optimization is still required; lower device cost is a design goal, not a measured result. | 5/10                 |

Recommendation: **A**, because it most closely matches the owner's requested standing, already-equipped student. Choose **B** if avoiding facial realism and simplifying the model matters more. Choose **C** if performance and a shorter implementation are the main priorities. No option is selected on the owner's behalf.

## Shared implementation direction for Tasks 6–7

- English only, with simple labels. Use the existing page design instead of introducing a dashboard or unrelated redesign.
- For A/B, show the selected activity's equipment already worn; remove the need to dress the figure as the presentation mechanism. Do not make every item, especially gloves, universally required.
- Permit viewing the model from useful angles, with touch and keyboard alternatives to dragging. Keep controls outside the 3D scene usable with ordinary focus navigation.
- In Task 7, selecting an equipment hotspot can reveal the existing explanation, why/when it is used and common mistakes. The board's goggles popovers are static examples of that future behavior.
- Use a short highlight/transition rather than constant movement or automatic spinning. Respect reduced motion and offer a readable, static fallback.
- Keep the learning interface separate from the Full 3D laboratory's renderer, workflow and scientific state. Optimize and measure the eventual viewer on mobile before claiming performance.
- Preserve the existing teacher-review limitation. No certificate, practical competence claim or automatic safety-training completion follows from viewing a model.
- Explicitly define how any replacement activity interacts with `onComplete`, `SafetyChecklist` and `useLabReadinessStore`. Do not automatically call `onComplete(true)` or set goggles to true just because a fully equipped model is rendered.

## Asset and content decisions still needed

1. Owner chooses A, B or C before Task 6.
2. For A/B, confirm a usable original/licensed model and inspect it from front, back and sides. The concept image does not supply geometry, rigging, texture maps or an optimized GLB.
3. Teacher review confirms that the final equipment and explanations fit the displayed activity. The coat and goggles appearance, fit and garment/glove relationships need review on the actual model rather than approval from this image alone.
4. Define the replacement learning acknowledgement before changing the existing dress-up completion requirement. Displaying prepared clothing and recording student acknowledgement are separate operations.

## Delivery and verification

Created this document and `docs/reference/ppe-design-options-20261116.png`. The concept was visually inspected for three distinct options, full standing figures, readable English labels and a visible glove-use qualification. It is stored under documentation, not shipped as a production website asset.

No application, data, styles, dependency or deployment changes were made for Safety-5. Tests/build/browser checks were not repeated for this design-only deliverable. Document formatting, the referenced image's presence and Git whitespace checks were verified.

The existing uncommitted authentication changes from Task 4 were present before Safety-5 and are excluded from this task's commit.
