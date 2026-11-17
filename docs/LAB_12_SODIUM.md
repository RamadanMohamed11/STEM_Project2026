# LAB-12 — reviewed virtual sodium demonstration

This activity reuses the shared bench, renderer, chemistry engine, measurement log and versioned session. The old definition export now resolves the same reviewed definition (version 2), rather than a second simulation. No production publication or syllabus approval is implied.

## Scientific and interaction choices

- A supplied **0.050 g virtual Na portion**, 500 mL water and 0.04 mL prepared indicator replace the old 10 g stock/0.46 g transfer. These are model quantities, never a practical safe-size recommendation. Real storage, cutting, oil removal and waste are excluded.
- Actual dry tongs, goggles and shield placement are checked before moving the portion. The two solid transfers move finite material. Water/indicator preparation and manual baseline/final temperature and pH readings supply workflow evidence.
- `2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)`. Dissolved hydroxide drives pH and indicator color. Metal particles represent neutral Na atoms, not hydrated Na⁺.
- The optional engine gas ledger accounts for actual hydrogen leaving the open beaker. Mass is conserved including escaped gas. An ideal-gas volume estimate is labelled as inferred, not measured gas collection. Undo cannot reverse a transfer after its contents have chemically changed, using the existing history guard.
- The approximate dilute-aqueous reference heat is −183.3 kJ/mol Na, water-like specific heat 4.18 J/g/K and cup capacity 10 J/K. The small bulk temperature rise is not local metal temperature. Heat loss and reading time matter. Motion/rate are illustrative. There is no guaranteed melting, flame or explosion, and no hydrogen collection or ignition test.
- Same-tab refresh restores finite contents, temperatures, gas ledger and evidence. Invalid/old versions fall back fresh. Leaving pauses rendering; no offline reaction is simulated. Reset clears this experiment's slot. Free mode never advances guided evidence and changed contents require explicit reset on returning.

## Safety corrections and references

Removed the sodium guide's gas collection/ignition and wet disposal instructions. Corrected shared filter paper/scalpel notes: reactive-metal waste must never be quenched with water and is handled by a trained teacher under approved specialist instructions. Real demonstrations require institution-specific risk review; this is not practical certification.

- [RSC technician notes for alkali-metal demonstrations](https://edu.rsc.org/download?ac=512061): teacher controls, screens and tools.
- [Harvard sodium/water demonstration](https://sciencedemonstrations.fas.harvard.edu/presentations/reaction-sodium-and-water): reaction and hazardous demonstration context.
- [Savannah River National Laboratory thermochemical reference](https://sti.srs.gov/fulltext/SRNL-STI-2016-00104.pdf): approximate aqueous NaOH/liquid-water formation enthalpies, used to estimate dilute reaction heat; not a rate or safe-quantity source.
- [ICSC sodium](https://www.inchem.org/documents/icsc/icsc/eics0717.htm): water reactivity and hazards.

## Verification

Two focused Node tests cover mass/gas/heat, metal species, tool/PPE guards, actual completion, refresh/reset, corrupt ledger rejection and Free-mode conflict. Details content checks pass. Desktop/mobile UI and final batch-wide build/lint/Node/salt evidence are recorded in `TEST_RESULTS.md` after the three-lab run; preliminary checks are not a claim of production readiness.

Preliminary run: typecheck, lint and production build passed. Chrome completed 6/6 checks at 1440/375 px with zero page errors, including restore and results. The first full Node run reported four stale registry/expected-ID fixture failures; these were corrected and the focused readiness/protocol rerun passed 5/5. A clean full rerun is required and reported with LAB-13's final batch checks.

Final batch: 603/603 Node tests and 96 named Chrome checks passed; typecheck, source/config lint, formatting and production build passed. Visual review caught a litres-to-mL display conversion and a fresh-session gas-ledger initialization gap; both were corrected and tested. The sodium UI now verifies the actual full-reaction estimate as 26.6 mL. The separate salt suites retain their failures and are described precisely in TEST_RESULTS.md.
