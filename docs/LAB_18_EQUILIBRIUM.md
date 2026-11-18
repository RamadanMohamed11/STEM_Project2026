# LAB-18 — Reversible iron–thiocyanate equilibrium

`exp-equilibrium-018` uses Fe³⁺(aq) + SCN⁻(aq) ⇌ [FeSCN]²⁺(aq). The model retains potassium and chloride spectators. Students add a thiocyanate portion to the prepared iron sample, record the settled concentration, add more iron(III), then dilute the same mixture and record again.

The core solves the ideal 1:1 mass-action equilibrium at the actual liquid volume. A finite exponential relaxation moves the signed reaction extent toward that solution. It conserves both elements and allows dissociation after dilution. `K = 113 L/mol` represents the reference conditions at 20 °C. Relaxation time and color are illustrative. This model omits higher complexes, ionic activities, hydrolysis and temperature changes. The reading displays a calculated concentration. Practical work requires teacher review.

The existing bench, transfer controls, renderer, measurement log and versioned per-experiment session are reused. All three records require the appropriate transfer and a settled mixture. Results show the actual recorded concentrations.

TypeScript passed. The focused engine/adapter suite passed **30/30**. Real Chrome passed **4 checks** at 1440/375 px, with zero page errors. The test ran all three readings, refresh, results, Back/Forward and reset through the student controls.

[Harvard Natural Sciences Lecture Demonstrations — Equilibrium of Iron(III) Thiocyanate](https://sciencedemonstrations.fas.harvard.edu/presentations/equilibrium-iron-iii-thiocyanate)
