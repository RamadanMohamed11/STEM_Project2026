# LAB-20 — Virtual copper(II) chloride electrolysis

`exp-electrolysis-020` keeps the existing catalog identity and uses two graphite electrodes. The older sulfate and oxygen descriptions have been replaced in the local learning content, guide and materials. Students compare the deposits on both sides by reversing the leads with power off.

In the chosen model, Cu²⁺(aq) + 2e⁻ → Cu(s) at the cathode and 2Cl⁻(aq) → Cl₂(g) + 2e⁻ at the anode. Both electrode deposits and the virtual extraction mass derive from finite material amounts. Copper is placed only at the current cathode; the model sends generated chlorine to an accounting ledger through virtual extraction. Anode bubbles are qualitative and disappear when there is no active circuit. Goggles, extraction, immersed electrodes and connected leads are required for a virtual run. Moving the apparatus or removing goggles stops power. Material state survives refresh, with power off.

The model uses a fixed illustrative charge rate. It omits competing oxygen evolution, gas dissolution, electrode wear and redissolution on reversal. Actual electrolysis products depend on materials and conditions. Chlorine is toxic. The virtual activity provides no practical operating settings or collection steps.

TypeScript passed. Focused chemistry and regression tests passed **18/18**, including stoichiometry, mass conservation, interlocks and restoration. Chrome passed **4 checks** at 1440 and 375 px with zero page errors. The browser check waits for a projected 3D label after refresh before capturing the rendered scene.

[Royal Society of Chemistry — The electrolysis of solutions](https://edu.rsc.org/experiments/the-electrolysis-of-solutions/466.article)
