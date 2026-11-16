# LAB-05 — Controlled acid/base titration

Stable ID: `exp-titration-005`, definition version `2.0.0`. A canonical definition replaces the old inconsistent quantities; the legacy export re-exports it instead of duplicating scientific data.

The prepared bench uses a 20.0 mL 0.100 M HCl aliquot, 0.100 M NaOH and two virtual indicator drops totaling 0.04 mL. The 50 mL burette starts at a 5.00 mL reading. The tip is already primed; pipetting, rinsing and standardization are not simulated.

The student records a downward-scale meniscus, swirls the flask, operates the stopcock and chooses 1, 0.1 or 0.02 mL additions from the real finite source. Delivery is blocked with a closed valve, without swirling or with the flask away from the tip. A small excess of base produces the pH-linked phenolphthalein endpoint. Equivalence at equal moles is distinct from that color change. The closed-valve endpoint must last 30 active model seconds before the final valid reading.

Results derive delivered volume from the two recorded estimates and calculate acid concentration using the 1:1 mole ratio. They do not substitute fixed expected readings. Overshooting requires Reset Experiment. Free mode cannot validate guided evidence; restored/suspended sessions close the valve and stop stirring without offline progress.

The engine and protocol tests cover balanced mass, corrected concentrations, equivalence versus endpoint, reading/hold guards, source exhaustion, overshoot, Free conflicts and session restoration. Full batch evidence and safety references are in `LAB04_06_IMPLEMENTATION.md` and `TEST_RESULTS.md`.

These are draft model instructions. Real indicator formulation/drop size, activity-specific PPE and waste procedures need teacher review. No hosted publication, new quiz, neutralization calorimetry, push or deployment is included.
