# LAB-17 — carbonate and methyl-orange titration

Stable ID: `exp-volumetric-titration-017`. This is one virtual trial using a prepared sodium carbonate standard and HCl, reusing LAB-05's burette, stopcock, manual meniscus readings, swirling, actual workflow and results. It does not substitute the phenolphthalein/NaOH experiment or claim official syllabus approval. Hosted publication remains unchanged.

## Scientific specification

A prepared **25.00 mL, 0.0500 M Na₂CO₃** aliquot contains 0.001250 mol carbonate. A primed 50 mL burette starts with **45 mL** HCl (model truth 0.100 M; the student estimates it from readings). Two virtual 0.02 mL drops of methyl orange are added. The first acid equivalent converts carbonate to hydrogencarbonate; the second produces dissolved carbon dioxide and water. Counterions and mass are retained:

- Na₂CO₃(aq) + HCl(aq) → NaHCO₃(aq) + NaCl(aq).
- NaHCO₃(aq) + HCl(aq) → NaCl(aq) + H₂O(l) + CO₂(aq).
- CO₂(aq) → CO₂(g), with finite released mass accounted for.

The second conversion waits for the first to finish, including short reaction time steps. No click, timer or indicator animation creates products. The first equivalence near **12.5 mL** acid is alkaline and methyl orange remains yellow; it cannot complete the trial. Near **25 mL**, the second equivalence is acidic, around calculated model pH 4.0, and orange. Methyl orange's approximate transition is pH 3.1–4.4; it is yellow at pH 7. The activity targets pH 3.7–4.2 plus actual finite conversion, followed by a closed stopcock and **30 active model seconds**. Overshooting requires a fresh trial.

An opt-in ideal carbonate charge-balance calculation uses actual carbonate, hydrogencarbonate, dissolved CO₂, residual acid and liquid volume, with representative 25 °C Ka₁ = 4.5×10⁻⁷, Ka₂ = 4.7×10⁻¹¹ and Kw = 10⁻¹⁴. It never changes material amounts. Existing non-carbonate pH calculations retain their previous path. A read-only calculated pH is explicitly a teaching aid, not a fabricated meter reading.

CO₂ leaves the swirled open flask with an **illustrative** first-order rate of 0.001 s⁻¹; this is not measured kinetics. The indicator trace is represented as an inert aqueous carrier. Activities, temperature dependence, atmospheric CO₂ exchange, boiling/degassing, accurate pipetting, drying/preparing the primary standard and concordant repeated trials are omitted. Retained CO₂, gas loss and reading uncertainty limit accuracy. This activity is a draft teaching model, not validated analytical standardization or a practical recipe.

The single-trial calculation uses the student's actual initial/final readings: delivered acid = final − initial; **C(HCl) = 2 × 0.0500 × 25.00 / delivered mL**. Results cannot appear before genuine workflow completion. Each experiment keeps its own versioned session; refresh, Back/Forward, reset and Free-mode pause reuse existing session behavior. There is one lab renderer and no new store, dependency or backend.

## Safety and references

Prepared dilute virtual reagents only. Avoid skin/eye contact, use teacher-assessed splash/PPE protection, keep the flask open and follow approved waste instructions. No heating/boiling or home preparation is taught. Teacher review remains required.

- [CCEA GCSE chemistry practical-skills paper](https://ccea.org.uk/downloads/docs/Past-Papers/cleared/GCSE/GCSE%20Chemistry%20%282017%29/2021-Summer/Standard/0/GCSE-Chemistry-468-Summer2021-Higher%20Tier%2C%20Unit%203%3A%20Practical%20Skills%20%28Booklet%20B%29-Paper.pdf): carbonate/HCl titration with methyl orange and the 2:1 ratio.
- [RSC Rainbow fizz](https://edu.rsc.org/exhibition-chemistry/rainbow-fizz/2000057.article): two carbonate neutralization stages and the second methyl-orange endpoint. Indexed content was accessible; direct article access was restricted.
- [İYTE analytical chemistry laboratory manual](https://chemistry.iyte.edu.tr/wp-content/uploads/sites/48/2019/09/CHEM-231-Analitik-Kimya-Lab-I-Kitap%C3%A7%C4%B1%C4%9F%C4%B1-2019.pdf): carbonate standardization and dissolved-CO₂/degassing considerations; those practical procedures are explicitly not implemented here.
- [Open Washington, selected acid dissociation constants at 25 °C](https://openwa.pressbooks.pub/introductorychemistryball/back-matter/appendix-selected-acid-dissociation-constants-at-25c/): representative carbonate dissociation constants. Indexed content was accessible; direct access was restricted.

Focused scientific/session regressions: **6/6 passed**, covering carbonate, the four cations and chloride. Carbonate tests use 10 ms reaction steps, conserved total mass including released CO₂, both equivalence regions, rejected overshoot, real manual readings, the 30-second hold, refresh, wrong identity, reset and Free-mode pause. The initial definition was correctly rejected for missing empty effect arrays; the corrected definition passes strict validation.

Chrome: **8/8 passed**, zero page errors, at 1440/375 px. Real keyboard controls deliver acid through the stopcock, reject the first equivalence and early final reading, restore the actual second endpoint after refresh, and calculate **0.100 mol/L** from **30.00 − 5.00 = 25.00 mL**. Results, Back/Forward, reset, one Canvas and no outer scrolling were checked. The reviewed mobile screenshot retains the compact header, scene and internally scrolling accessible tools; the desktop result shows the explicit 2:1 formula and model limits. Evidence: `artifacts/lab17-browser-first.log`, `output/playwright/lab17-{completed,results}-*.png`. Final project-wide and salt checks are recorded separately in `TEST_RESULTS.md`.
