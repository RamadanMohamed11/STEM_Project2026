# LAB-13 — approved virtual gas apparatus and fountain

The owner approved the generator → CaO dryer → dry 250 mL collection flask → virtual hood path, followed by stopping heat, isolating the generator and connecting the water fountain. This implements that virtual teaching arrangement, not a certified real apparatus design or an official curriculum mapping.

## One shared scientific state

`ammoniaBenchAdapter.ts` describes the apparatus and six evidence steps. `gasApparatus.ts` is a pure opt-in process used by the existing chemistry tick. Matter, temperature and released gas remain in `useBenchLiquidsStore.lab`; there is no second simulation store or results calculator. Existing experiments do not opt into the gas apparatus or temperature-dependent rate extension.

Prepared virtual inputs: 1.00 g NH₄Cl, 1.00 g Ca(OH)₂, 1.20 g CaO, 250 mL reservoir water and 0.04 mL prepared indicator. These are finite model inputs, **not a safe student recipe**. Real preparation, seals, support, glass suitability, heating, exposure and waste need specialist teacher review. The app does not teach home generation, smelling/wafting or gas ignition.

- `2NH₄Cl(s) + Ca(OH)₂(s) → CaCl₂(s) + 2NH₃(g) + 2H₂O(g)` consumes actual reactants. Warming accelerates an explicitly illustrative Q10 rate; reaction can continue slowly without heating.
- `CaO(s) + H₂O(g) → Ca(OH)₂(s)` consumes finite dryer mass. Exhausted drying material permits water-vapour breakthrough. Dryer heat/condensation kinetics and gas hold-up in connecting tubes are omitted.
- Collection uses a well-mixed displacement approximation at ambient pressure and 25 °C. Initially the flask contains air. Incoming gas displaces a calculated mixture into the hood ledger. Air does not disappear by assertion. There is no claim of pure ammonia, evacuation or collection over water.
- After heating stops, the collection flask is isolated while the generator retains a hood outlet. Only then can the water jet connect. The one-use trigger transfers an actual 1 mL from the reservoir, including its trace indicator; it does not create water.
- Gas/aqueous ammonia partition is a disclosed linear teaching approximation (0.45 g/mL per atmosphere ammonia, limited dissolution rate). Total NH₃ stays finite. The initial dose dissolves only part of the gas during the first tick. Subsequent dissolution lowers gas pressure.
- Pressure comes from `P = nRT / headspace` using actual gas amounts and water volume. Water rises only if atmospheric pressure exceeds flask pressure plus the 0.35 m hydrostatic head. The illustrative flow coefficient is not calibrated. Reservoir supply, flask room and residual air limit filling. Water volume is conserved.
- `NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)`: the existing weak-base pH reader uses Kb = 1.8 × 10⁻⁵. No pure NH₄OH stock or white ammonia gas is invented. Phenolphthalein tint and paper estimate derive from the resulting solution.

## Controls, rendering and lifecycle

Extraction, goggles and the reviewed connected path are required before loading the supplied charge. Warming is limited to the vented collection phase. Isolation while heating and water injection before isolation are rejected. Moving connected apparatus stops heat, isolates the collector and requests reset. The generic burner action also rejects lighting outside the reviewed gas-collection phase.

The generator and inverted flask, connection paths, hood outlet, accumulated liquid and pressure-driven jet render inside the existing Canvas. Diagrams are enlarged teaching visuals, not dimensioned engineering plans. Reduced motion keeps the accumulated liquid evidence while suppressing the moving jet.

Schema 6 requires exact experiment/definition/version plus validated apparatus flags and gas ledger. Leaving, hiding or refreshing stops the burner. Same-tab restoration resumes finite material state and evidence without offline reaction time. The normal high-hazard acknowledgement must be repeated after a full page reload. Reset clears the session slot. Free mode never advances evidence; changed contents require explicit reset before Guided resumes. Direct results refresh retains the existing requirement to reopen the lab for restoration.

## References and review limits

- [RSC ammonia fountain demonstration](https://edu.rsc.org/experiments/ammonia-fountain-demonstration/979.article): vented preparation/drying, suitable supported glass, initial dissolution and pressure-driven inflow. Its practical amounts/apparatus are not claimed to validate this scaled virtual setup.
- [University of Washington ammonia fountain](https://chem.washington.edu/lecture-demos/ammonia-fountain): teacher demonstration and gas-solubility/pressure explanation.
- [CDC/NIOSH ammonia](https://www.cdc.gov/niosh/npg/npgd0028.html): exposure, corrosive/toxic and flammability concerns; no odor test.
- [OSHA ammonia properties](https://www.osha.gov/etools/ammonia-refrigeration/ammonia): high water solubility. The implemented linear partition/rate is deliberately approximate, not a fitted solubility curve.
- [Oklahoma State acid/base constants](https://intro.chem.okstate.edu/1515F01/Announcements/KaKb.pdf): ammonia weak-base constant.

The simulation omits pressure-vessel mechanics, leaks, real gas residence time, aqueous nonideality, dissolution heat and condensation. It must not guide building or running a real apparatus. Teacher review, real-device performance and hosted publication remain separate.

## Verification

Node tests cover mass including the vent ledger, dryer consumption, residual air, ideal pressure, safe controls, partial first-tick dissolution, finite pressure-driven inflow and water conservation, actual completion, version/corruption rejection, restore/reset, moved apparatus and Free mode. Chrome completed 6/6 real-control checks across 1440/375 px with no page errors in the preliminary run. Final full-suite, prior-lab and salt results are recorded in `TEST_RESULTS.md`.
