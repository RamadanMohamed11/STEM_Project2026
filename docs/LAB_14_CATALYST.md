# LAB-14 — peroxide catalyst comparison

The existing bench, renderer, effects, session and results own this activity. Stable ID: `exp-catalysis-014`. No backend, publication change or official curriculum approval is implied.

## Scientific model and instruments

- Two prepared **20 mL, 0.5% w/v** H₂O₂ samples; a supplied **0.050 g** MnO₂ portion is added only to the comparison flask. These are model inputs, not practical preparation instructions. They replace conflicting 6%/25 mL/0.5 g guide values.
- `2H₂O₂(aq) → 2H₂O(l) + O₂(g)`. Peroxide, product water and oxygen masses balance. The model keeps MnO₂ as an unconsumed catalyst, not a reactant or an invented decomposition product. No filtering/recovery/composition test is claimed.
- Opt-in first-order paths use illustrative k = 0.0001 s⁻¹ without catalyst plus 0.0200 s⁻¹ with catalyst. They are **not measured rate constants**. The isothermal approximation omits reaction heat, stock aging, dissolved oxygen and surface-area effects. The stock is outside the modeled test-vessel reaction scope.
- Each supplied vented path carries actual generated oxygen into its own **100 mL gas syringe**, inside the existing Canvas. Piston position derives from gas amount. Gas volume uses 25 °C / 101.325 kPa and a 0.1 mL display resolution. Overflow/disconnection releases actual gas to the existing mass ledger; no sealed overpressure or fake collection is modeled.
- Students capture both starting readings at one active model time, record them, add catalyst, and capture both final readings after at least 30 active model seconds. A hold captures measurement evidence while chemistry continues. Average collected rates use recorded volume differences and the actual captured interval. Later readings affect the estimate. A catalyst changes speed, not theoretical final oxygen yield.

## Integration and lifecycle

`catalysisBenchAdapter.ts` is the single definition. The generic engine gains optional test-vessel reaction scopes, first-order rates, gas meters and connected gas outlets; default chemistry behavior is unchanged. `gasCollection.ts` transfers finite gas mass within the existing `LabState`, not another store. `CatalysisActivity.tsx` supplies accessible controls and paired reading forms. Results reuse the existing measurement log and shared results page.

Schema **7** validates paired reading IDs/model timestamps, catalyst-addition time and connection state. Previous compatible schemas remain accepted, including ammonia schema 6. Refresh preserves actual gas, liquids, catalyst, readings and evidence; unsubmitted instrument holds are cleared. No offline reaction time is added. Moving/disconnecting a measured gas path requests explicit reset. Free mode never advances guided evidence. Reset clears the experiment's stored slot.

Use teacher-selected PPE, avoid catalyst dust, keep oxygen away from ignition/combustibles and never obstruct gas paths or force a syringe piston. This draft virtual activity is not practical safety certification. The comparison does not include a glowing-splint test or catalyst recovery experiment.

## References and verification

- [RSC generating, collecting and testing gases](https://edu.rsc.org/experiments/generating-collecting-and-testing-gases/693.article): peroxide/MnO₂ oxygen generation and gas-handling context. Search-index text was available; direct article access required browser verification. Its practical amounts do not validate this scaled virtual setup.
- [MiraCosta College oxygen experiment](https://home.miracosta.edu/dlr/110exp12.htm): peroxide decomposition and unconsumed MnO₂ catalyst. No rate constants were copied from this source.

Three Node protocol tests cover conserved mass, finite reaction/collection, unchanged catalyst, disconnected outlets, paired captured evidence, timed completion, invalid input, snapshot corruption, refresh/reset and Free-mode conflicts. Preliminary focused checks: **23/23 passed**, including existing ammonia/conductivity/readiness/content/model-library tests. Chrome: **6/6 checks** at 1440/375 px, zero page errors, genuine transfers/readings, refresh, results, Back/Forward, reset and one Canvas. Full batch lint/build/Node/salt results are recorded in `TEST_RESULTS.md` once LAB-14–17 verification finishes.

LAB-14 checkpoint: typecheck, full lint and production build passed; full Node suite 606/606 passed (212.85 s). The Vite large-chunk warning and existing Three CJS SSR deprecation remain; browser salt regression follows the completed shared batch.
