# LAB-11 — Electrical conductivity of prepared dilute solutions

17 November 2026. `exp-conductivity-011` uses the existing bench, circuit model, liquid transfers, measurement log, session boundary and public details/lab/results routes. No backend, authentication, dependency or official curriculum assignment is added.

## Activity and evidence

Four actual 50 mL transfers supply water, nominal 0.010 M NaCl, 0.010 M acetic acid and 0.010 M sucrose. Students connect a low-voltage AC circuit, place clean graphite electrodes in each liquid, switch on and record the current meter reading. The physical tester position and liquid surface must put its separated electrode tips in the selected beaker. Moving either item breaks contact.

Power must be off before circuit changes, electrode movement, rinsing or pouring. Each rinse transfers 5 mL of actual water to a waste vessel; a canceled/partial rinse does not clean the probe. Adhering electrode film and actual carryover chemistry are omitted, so the cleanliness state is an interaction check, not a chemical decontamination certificate.

After four readings, students add 50 mL water to the same salt sample and record again. Dissolved salt mass stays unchanged; concentration and specific conductivity fall. Five evidence-linked readings and the real quantities determine completion. Visiting results does not add evidence. Free-mode transfers cannot advance the guide and conflicting changes require explicit reset.

## Model and limitations

The meter calculates specific conductivity from actual dissolved moles per liquid volume, ion contributions and weak-acid ionization. It does not convert pH directly into conductivity or count sucrose as an ionic solute. H⁺/OH⁻ contributions include water autoionization. Acetic acid uses Ka = 1.8 × 10⁻⁵. Rounded 25 °C limiting contributions are Na⁺ + Cl⁻ 126.4, H⁺ 349.8, OH⁻ 198.0 and acetate 40.9 S·cm²/mol. The dilute limiting-ion approximation omits finite-concentration interactions.

An assumed cell constant of 1 cm⁻¹ and 1.0 V RMS AC relate conductivity to model conductance/current. The existing lamp uses that current; brightness is qualitative. Actual AC frequency, polarization, electrolysis, cell calibration and electrode contamination equilibria are not simulated. A steady DC supply is not described as automatically free of electrolysis. The activity supplies no concentrated-acid dilution, solid or molten tests.

Water and sucrose have a small nonzero model conductivity. They can display 0.000 mS/cm at the meter's 0.001 resolution; this is not a claim of absolute zero. Readings are model estimates, not certified instrument accuracy. Temperature is 25 °C in the supplied activity.

Schema-5 snapshots validate circuit flags and target IDs, restore actual quantities/readings and switch the supply off on leave/restore. Existing schema 2–4 activities retain their compatible paths. Reset clears the selected session; denied storage remains memory-only.

## References and review

- [University of Massachusetts: conductance and ion contributions](https://www.ecs.umass.edu/cee/reckhow/courses/572/572bk18/572BK18.html): conductivity, ion mobility and concentration dependence.
- [University of Massachusetts: acid ionization constants](https://owl.oit.umass.edu/departments/Chemistry/appendix/ion.html): acetic acid Ka at 25 °C.
- [IIT Kanpur Virtual Labs: conductance theory](https://bc1-iitk.vlabs.ac.in/exp/measurement-of-electrical-conductance/theory.html): distinction between specific and molar conductivity. No software or assets are copied.

Content is draft and still needs teacher review. Existing science-review findings C06/W16/W17 are addressed by reconciling the dilute samples, measurement definitions and AC teaching model. Historical reports and SQL seeds are unchanged. Actual batch checks and any salt rendering failures are recorded in TEST_RESULTS.md; no production publication, push or deployment is included.

Initial verification: three conductivity Node tests and eight prior protocol tests passed; the focused content/readiness suite passed 9/9. The real browser completed both 1440px and 375px flows with ten checks and no console/page errors, including actual rinses, dilution, refresh, results, Back/Forward and reset. Final shared-engine regression results are recorded with the LAB-11–13 batch.
