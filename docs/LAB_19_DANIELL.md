# LAB-19 — Daniell galvanic cell

`exp-daniell-cell-019` has separate prepared zinc and copper half-cells, a finite potassium nitrate bridge, a meter and a switchable model load. The student fills the copper half-cell, lowers both electrodes, seats the bridge and connects the leads. A disconnected bridge leaves no stable reading. Swapping the meter leads reverses the displayed sign without changing the chemical reaction direction.

The unloaded meter uses the 25 °C Nernst equation with concentrations in place of activities. The ideal meter draws zero current. When the load is connected, the finite model relates charge to zinc oxidation and copper deposition. Nitrate moves toward the zinc half-cell and potassium toward the copper half-cell. The store retains actual electrode and ion quantities. The resistance and visible deposit scale are illustrative. Junction potential, concentration polarization and detailed electrode kinetics are omitted.

The cell uses the existing 3D scene, reading log and result flow. Material quantities and completed observations restore by experiment ID. Refresh and leaving the page disconnect the controls and stop the load. No offline reaction occurs. The content remains a draft for teacher review.

TypeScript passed. The focused chemistry and regression tests passed **17/17**, including meter polarity, bridge isolation, mass conservation, guarded load and restoration. Chrome passed **4 checks** at 1440 and 375 px with zero page errors.

[OpenStax Chemistry 2e — Potential, Free Energy, and Equilibrium](https://openstax.org/books/chemistry-2e/pages/17-4-potential-free-energy-and-equilibrium)
