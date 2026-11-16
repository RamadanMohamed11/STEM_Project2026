# LAB-07–10 — Four reviewed virtual activities

17 November 2026. English-only local implementation. Scientific content remains draft teaching material, subject to academic and risk review. Existing curriculum associations are unchanged; this work does not verify Egyptian grade/term placement or authorize practical work.

## Shared integration

All four activities reuse the existing experiment IDs and `/experiments/:id`, `/lab` and `/results` routes. The same `BenchLaboratory`, Canvas, equipment renderer, `useBenchLiquidsStore`, core engine, measurement log and `benchAdapterSession` remain authoritative. There is no second chemistry store, renderer, backend or dependency.

`benchDefinitionHelpers` converts physical copy suffixes into valid logical IDs and maps criteria/actions consistently. Adapter validation checks instruments, distinct vessels, quantities, reading activities and protocol-specific capabilities. Unsupported IDs and Planned publication rows remain unavailable; raw Demo status alone is insufficient.

New engine behavior is opt-in: calorimeter reaction heat/thermal mixing; weak-acid equilibrium; and paired aqueous/organic partition. Strong-only pH and legacy vessel mixing retain their previous branches. Organic dissolved solutes use grams, independently of liquid carrier volume. Solid trace transfers use existing material transfer/history and hot-touch protection.

Main file groups:

- `features/simulations/data/{neutralization,flame,oxide,displacement}BenchAdapter.ts`: immutable activity definitions, samples, quantities, criteria, reading protocols and layout. `benchDefinitionHelpers.ts` handles shared boundary construction.
- `components/BenchProtocolActivities.tsx`, `BenchReadingActivity.tsx`, `BenchLaboratory.tsx` and `BenchLearningResults.tsx`: controls, required observations, existing viewport shell and derived educational results.
- `engine/core/{types,definition,state,tick,phases}.ts`, `lib/{benchAdapter,benchReading,benchLearningResults,protocolObservations,measurementLog,labSessionSnapshot}.ts`, and the existing bench/session stores: opt-in physics, validation, observations and plain session evidence.
- Existing `three/` equipment/liquid/burner components: actual trace, sample-linked flame color and volume-calibrated layers in the same renderer. No new scene or model catalog is introduced.
- Existing experiment learning content/materials/stages and Egyptian fallback metadata: only the four activities are reconciled. Simulation/admin registries and availability expectations match actual support.
- `tests/advancedBenchProtocols.test.mjs`, `browserAdvancedBenchProtocols.py`, `browserAdvancedLabReview.py`: model/protocol and actual UI verification. Existing content/registry tests are updated; the prior browser review uses another unsupported ID for its Planned guard and accepts an explicit local URL.

## LAB-07 — Heat of neutralization

`exp-heat-neutralization-007`, core `heat-neutralization-calorimetry` version 1.0.0, uses prepared nominal 50 mL 1.0 M HCl and 50 mL 1.0 M NaOH stocks. These are virtual inputs, not preparation instructions. The acid enters the cup first; students record both starting temperatures, mix the actual base stock and record the final cup temperature. Closed-lid readings and starting temperatures within 0.2 °C are required.

The balanced reaction is HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l), or H⁺(aq) + OH⁻(aq) → H₂O(l). Actual reaction extent releases heat during pouring, without waiting for a mixing button. Reacting base need not remain in the receiving cup for a transfer to be verified: the completed matching physical pour, actual source loss, product quantity and all step criteria are checked together.

The illustrative reaction reference is −57.3 kJ/mol. At 0.0500 mol the ideal model releases 2865 J. Incoming portions mix thermally; the solution's full mass, including solutes and reaction water, contributes to heat capacity. Solution specific heat is assumed 4.18 J/g·°C and cup heat capacity 10 J/°C. Carrier volumes approximate stock volumes; contraction and dilution heat are omitted. Heat exchange continues at 0.0007/s, increased with the lid open. These assumptions are not calibrated measurements.

Results derive from three evidence-linked student readings, capacity-weighted starting temperature, current solution mass and actual reacted moles. Rounded or late readings change the estimate. A fixed final temperature or exact reference enthalpy is not promised. Corrosive-stock precautions remain visible.

## LAB-08 — Flame emission

`exp-flame-tests-008`, canonical core `core-flame-tests-008` version 2.0.0, replaces the incorrect bulk chloride decomposition model. The old export aliases this one definition. No chlorine gas, metallic products or stoichiometric light-producing chemicals are invented.

Four supplied 0.010 g stocks provide 0.001 g traces: NaCl (yellow), KCl (lilac), CaCl₂ (orange-red), and CuCl₂·2H₂O (blue-green). Hydrate identity, solid appearance and molar mass are consistent. Potassium's near-infrared doublet is not described as violet light; the visible observation is qualitative.

Each sample requires a real trace transfer, lit burner, spatially aligned loop held by its insulated handle, three active model seconds of exposure and a correct student color observation. The loop must move to rest, the burner must be put out and the loop must cool below 50 °C before transfer to the waste dish. Loading a contaminated/hot loop or clearing it early is rejected. Direct hot handling and history retain the existing warning mechanism.

The existing burner shader/light takes the actual loaded sample color. Watch-glass traces and the loop reuse existing models. Traces remain accounted for as solid material until disposal; real vaporization, atomization, hydrate loss and spectral intensities are not modeled. The 650 °C loop cap, heating/cooling coefficients, colors and exposure duration are schematic. Concentrated-acid cleaning is not simulated or recommended as a student action.

## LAB-09 — Approved oxide comparison

The owner explicitly approved prepared MgO-derived suspension versus dissolved CO₂, with a water blank. `exp-oxides-009` now resolves to `oxide-water-comparison` version 2.0.0. The unrelated carbonate + acid prototype remains unchanged and unregistered. No magnesium burning, SO₂ generation or new curriculum assignment is introduced.

Students make three separate actual 5 mL transfers, test each with Universal pH Paper and record a whole-number estimate plus acidic/neutral/basic classification. Water is about pH 7. The prepared MgO-derived suspension contains residual MgO, undissolved Mg(OH)₂ and a limited dissolved portion; it is not represented as freely soluble MgO. Mg(OH)₂ solubility is approximated as 0.00064 g/100 mL near room temperature, giving an aqueous pH around 10.3 (paper estimate 10).

The supplied CO₂ sample is nominally 0.001 M. An apparent first acid dissociation constant 4.3 × 10⁻⁷ and water autoionization give pH about 4.69 (paper estimate 5). This effective constant describes dissolved CO₂/carbonic-acid behavior, not pure H₂CO₃'s intrinsic constant. Gas exchange, hydration kinetics, activity corrections and full carbonate equilibria are omitted. Hydration of MgO happened before the modeled activity; no live reaction rate or heat is claimed.

## LAB-10 — Halogen displacement and extraction

`exp-halogen-displacement-010`, core `halogen-displacement-extraction` version 1.0.0, supports six separate trials:

| Incoming halogen | Halide | Displacement | Organic-layer observation |
| --- | --- | --- | --- |
| Chlorine | Bromide | Yes; bromine forms | Orange |
| Chlorine | Iodide | Yes; iodine forms | Violet |
| Bromine | Iodide | Yes; iodine forms | Violet |
| Bromine | Chloride | No | Orange, original bromine |
| Iodine | Bromide | No | Violet, original iodine |
| Iodine | Chloride | No | Violet, original iodine |

Balanced model equations: Cl₂ + 2KBr → 2KCl + Br₂; Cl₂ + 2KI → 2KCl + I₂; Br₂ + 2KI → 2KBr + I₂, all aqueous before extraction. Actual species amounts determine reaction and no-reaction cases.

Each trial requires 5 mL prepared 0.00016 M halide, a controlled 0.40 mL dose from a finite 0.001 M halogen-water stock, and 1 mL cyclohexane. Stocks are finite: 20 mL each halide, 1 mL each halogen and 10 mL solvent. Each halogen is used twice. Pure iodine water at 0.001 M is below its approximate room-temperature solubility; no impossible 0.05 M pure aqueous iodine or hidden iodide stabilizer is specified.

Cyclohexane (density 0.779 g/mL) forms the upper phase. Starting mixing transfers the actual halogen between paired aqueous/organic species while conserving mass and carrier volume. Students stop mixing and record the settled upper color plus whether displacement occurred. The source-color reference explains brown aqueous iodine versus violet organic iodine, and why color/extraction alone does not establish redox. Six tubes finish with 6.4 mL each.

The distribution ratio 10 and transfer rate 3/s are illustrative. Colors are schematic rather than calibrated intensity/concentration; hydrolysis, triiodide complexes, volatility, photochemistry and real phase-transfer kinetics are omitted. No flames, gas generation, CCl₄, hexane alternative, drainage or real preparation recipe is supplied. Halogen respiratory hazards, cyclohexane flammability and controlled waste collection are disclosed. Decanting layered mixtures is unsupported and rejected, rather than implying a phase-selective pour.

## Lifecycle, completion and results

- Opening an activity or its results never creates evidence. Correct actions, model quantities and required observations determine completion.
- Free mode pauses guided evidence/exposure. Material changes set a persistent resume conflict; switching back cannot auto-complete steps. Reset is explicit.
- Per-tab snapshots are schema **4**, with exact experiment/definition/version and validated readings/auxiliary state. Original schema 2/3 adapters remain compatible where appropriate; the four new protocols reject pre-4 snapshots. Corrupt/foreign snapshots start fresh.
- Leave, hide and restore stop transient pours/mixing; the flame burner is extinguished. Contents, temperature, observations and completed exposure remain plain session data. There is no offline heating/reaction credit. Interrupted guided pours require reset without erasing actual transferred material.
- Reset clears only the selected session; other experiment checkpoints remain isolated. Storage access remains guarded. Direct results refresh still asks students to reopen the lab to restore it.
- There are ten local supported labs and thirteen unavailable catalog entries. Hosted publication records and simulation-ID constraints are unchanged. No push or deployment is included.

## References consulted

- [Davidson College: heat of neutralization](https://www.chm.davidson.edu/vce/calorimetry/HeatofNeutralization.html): limiting moles, solution/cup energy balance and reaction during mixing. Our quantities and cup constants are model choices.
- [RSC: flame tests using metal salts](https://edu.rsc.org/resources/flame-tests-using-metal-salts/1875.article): qualitative known-sample flame observations and assessed handling.
- [NIST: potassium strong lines](https://physics.nist.gov/PhysRefData/Handbook/Tables/potassiumtable2.htm): visible versus near-infrared lines.
- [RSC: testing the pH of oxides](https://edu.rsc.org/experiments/testing-the-ph-of-oxides/405.article): oxide/water comparison; not approval of this finite virtual specification.
- [University of Massachusetts Boston: Group 14 oxides](https://alpha.chem.umb.edu/chemistry/ch370/CH370_Lectures/Lecture%20Documents/Ch08_4_Descriptive_Group_4.pdf): apparent dissolved-CO₂ acidity and distinction from intrinsic carbonic-acid dissociation. Search-index text was available; direct PDF fetch returned 502.
- [University of Wisconsin: polyprotic acids](https://www2.chem.wisc.edu/deptfiles/genchem/sstutorial/Text12/Tx125/tx125.html): dissolved-CO₂ apparent first equilibrium constant.
- [NTUA targeted-salts profile: magnesium hydroxide](https://obp.uest.gr/portal/index.php/targeted-salts-profiles/item/34-mg-oh-2-magnesium-hydroxide): 0.00064 g/100 g water at 25 °C; the model uses approximately 100 mL water for that basis.
- [RSC: halogen displacement](https://edu.rsc.org/experiments/halogens-in-aqueous-solution-and-their-displacement-reactions/733.article): displacement matrix, source colors, extraction/dilution distinction and respiratory precautions.
- [RSC: iodine distribution](https://edu.rsc.org/experiments/distribution-of-iodine-between-two-immiscible-solvents/1723.article): physical transfer and iodine's organic color. RSC search-index content was available; direct fetches returned 405.
- [NIOSH: cyclohexane](https://www.cdc.gov/niosh/npg/npgd0163.html), [ICSC 0242](https://www.inchem.org/documents/icsc/icsc/eics0242.htm): physical properties and flammability/health/environmental precautions.
- [IPCS: iodine](https://www.inchem.org/documents/pims/pharm/iodine.htm): low water solubility; not a recipe or approval of the chosen stocks.

Actual verification and rendering evidence are recorded in `TEST_RESULTS.md`. These sources support scientific concepts, not institutional approval or physical-device performance claims.
