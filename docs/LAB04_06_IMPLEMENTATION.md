# LAB-04, LAB-05 and LAB-06 — implementation review

Local implementation, 16 November 2026. These remain draft educational demonstrations, not teacher-approved practical instructions or confirmed Ministry syllabus mappings. Existing grade/term relationships are unchanged.

## Shared integration

The stable existing details/lab/results URLs and the same React Three Fiber Canvas are reused. `resolveStudentExperiment` resolves local fallback entries from the existing curriculum only when sample/local mode is explicitly enabled. A hosted catalog remains authoritative: Planned rows stay unavailable, and absent hosted records never acquire a playable local fallback.

The shared bench store owns quantities and temperature; the adapter service owns ordered action evidence and links to the existing measurement log. No second chemical store, renderer, backend, account requirement or new dependency was added. Opening a page does not complete any step. Free mode never validates guided steps; a conflicting changed bench requires Reset Experiment. Time alone does not count as a conflicting change.

Each adapter has an experiment ID, definition ID and version. Session schema 3 persists plain lab state and protocol controls in guarded, throttled sessionStorage. Schema 2 still migrates for the earlier volume/pH activities; new protocols reject it. Partial animated pours retain the existing reset-required behavior. Navigation/hidden pages stop transient pouring and stirring; the titration valve closes. There is no offline elapsed-time advancement. Same-tab restoration is supported; results refreshed directly require reopening the lab to restore its session. Closing the tab normally clears storage; browser session recovery/duplicate-tab behavior is browser-controlled. Reset clears evidence, logs, stocks and protocol controls for that experiment only.

## LAB-04 — solutions and colloids

`exp-colloids-004` uses three prepared stocks: water, 1 g NaCl per 100 mL water, and 0.5 g dispersed starch per 100 mL water. These are model inputs, not preparation instructions. Three actual 50 mL pours and three student optical observations are required. A light must be present, on, aimed at the correct sample and aligned through its liquid. Wrong or unlit observations cannot validate a step.

The beam is drawn in the existing Canvas. Its inside-sample contrast follows the actual concentration and liquid path length. A faint aiming guide is distinguished from scattered light. Clear water/solution have nonzero weak scattering. Coefficients are illustrative, not calibrated turbidity or particle-size data. Explicitly suspended starch is transported with the liquid; settled solids retain existing behavior. No filtration action or universal unknown-mixture identification is claimed.

## LAB-05 — acid/base titration

`exp-titration-005`, core version 2.0.0, replaces the incorrect old quantities with a prepared 20.0 mL 0.100 M HCl aliquot and 0.100 M NaOH. The original definition export aliases the canonical definition, avoiding duplicated chemistry. The burette starts with 45 mL, giving a 5.00 mL initial reading; its tip is already primed. Pipetting, rinsing and stock standardization are not simulated.

The actual 50 mL burette has downward 0.1 mL scale markings and an enlarged meniscus. Readings are student estimates to 0.05 mL; the answer window is a teaching tolerance, not certified glassware accuracy. Two virtual indicator drops total 0.04 mL (real formulations/drop sizes vary). Indicator solvent and weak-acid effects are omitted.

Stopcock actions add 1, 0.1 or 0.02 mL of the actual source mixture; they require a flask below the tip and active swirling. The same core engine runs the balanced 1:1 HCl/NaOH reaction. Bulk phenolphthalein color follows pH only when indicator is present. Ideal equivalence is about 20 mL delivered at pH 7; it does not complete the pink-endpoint step. A small excess of base enters the pH 8.2–10 endpoint range. The valve must close and the endpoint remain stable for 30 active model seconds before a valid final reading. An overshoot requires a fresh trial; there is no automatic repair or completion.

Results use final minus initial recorded readings and the known aliquot/titrant concentration. They are estimates; rounding and indicator excess matter. No repeat-trial statistics, neutralization calorimetry, automatic certified endpoint, or new quiz is included.

## LAB-06 — heat of solution

The owner delegated the identity decision. `exp-heat-dissolution-006` now resolves to heat-of-solution calorimetry, version 2.0.0. The old copper sulfate crystallization prototype remains unchanged in its source file and explicit legacy core tests, but is excluded from the canonical public core registry and has no student adapter.

Two separate cups each receive 100 mL water and one pre-weighed 4 g virtual solute portion: NaOH, then NH4NO3. Water comes first; a closed-lid baseline must be recorded before solid addition. Four 1 g additions, actual dissolution and a closed-lid final thermometer reading are required for each cup. Lids and stirring are real model controls. The app rejects cross-trial additions, incompatible mixing and water onto existing solute. Stock weighing and real preparation are not simulated.

Opt-in core thermal parameters compute dissolution heat from the amount actually dissolved. Reference inputs are −44.51 kJ/mol NaOH and +25.69 kJ/mol NH4NO3 at 25 °C/infinite dilution; they are approximations at the finite modeled concentrations. Molar masses are 39.997 and 80.043 g/mol. Room-temperature solubility inputs are 109 and 200 g/100 mL water, not a temperature-dependent saturation study. A trial remains far below either limit.

The calculation includes about 104 g solution, an assumed specific heat 4.18 J/g·°C and cup heat capacity 10 J/°C. The cup cooling coefficient is 0.0007/s; opening its lid multiplies exchange by five. Dissolution rate is illustrative: 0.5 g/s stirred and 0.05 g/s unstirred. These coefficients are not experimentally calibrated. The model omits concentration-dependent enthalpy/heat capacity, sensor lag and detailed transport. Readings are rounded to 0.1 °C; late readings approach ambient temperature, so measured estimates can differ from reference inputs. Results use evidence-linked baseline/final readings, actual solution/solute mass and the shared engine, not a fixed output.

NaOH is corrosive; ammonium nitrate is an oxidizer and is incompatible with strong bases (ammonia risk). No heating, real reagent recipe, independent sodium/ammonium reaction, or claim of practical safety competence is supplied. Teacher review remains required.

## References consulted

- [Oklahoma State ChemSource: Tyndall effect](https://intro.chem.okstate.edu/ChemSource/Solutions/demo2.html): known-sample qualitative comparison; it does not calibrate our starch coefficients.
- [ACS: Titration](https://inchemistry.acs.org/college-life/titration.html): meniscus readings and a persistent endpoint.
- [Cerritos titration laboratory](https://www.cerritos.edu/academics/divisions/sem/chemistry/_includes/docs/chem_110/Experiments/Chem_110_Exp_12_Titration.pdf): indicator drops and 30-second endpoint practice; not approval of this virtual activity.
- [Purdue hosted CRC/NBS enthalpy-of-solution reference](https://www.purdue.edu/science/archive/docs/science-express/labs/Enthalpy%20of%20Solution_Reference.pdf): 25 °C/infinite-dilution enthalpies, citing Parker, NBS NSRDS 2 (1965).
- [OpenStax: Calorimetry](https://openstax.org/books/chemistry/pages/5-2-calorimetry): energy balance and calorimeter heat capacity.
- [ICSC 0360: Sodium hydroxide](https://inchem.org/documents/icsc/icsc/eics0360.htm): corrosivity, water addition, solubility and ammonium-salt incompatibility.
- [ICSC 0216: Ammonium nitrate](https://inchem.org/documents/icsc/icsc/eics0216.htm): oxidizer/contamination hazards and solubility.
- [ACS school laboratory safety](https://www.acs.org/education/policies/middle-and-high-school-chemistry/safety.html): teacher risk assessment and activity-appropriate protection.

## Publication limits

Only local registration/data are changed. Existing hosted publication rows and the hosted simulation-ID constraint remain untouched. Those require a separately reviewed catalog/constraint release before these labs can be offered through the production database catalog. No push or deployment is part of this implementation.

Actual verification results are recorded in `TEST_RESULTS.md`; scientific and rendering limitations remain in `KNOWN_ISSUES.md`.
