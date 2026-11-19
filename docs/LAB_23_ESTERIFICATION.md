# LAB-23 Ethyl Acetate

`exp-esterification-023` opens a prepared virtual water bath with a reaction tube, an ethanol portion and a water portion. Students warm the mixed sample, switch the bath off, let the tube cool and record the estimated amount of ester. They then add water and repeat the comparison. The results show the two validated readings from the measurement log.

The shared engine moves toward equilibrium in either direction for CH₃COOH(l) + C₂H₅OH(l) ⇌ CH₃COOC₂H₅(l) + H₂O(l). All four amounts change with the same signed stoichiometric extent. The model balances mass using molar masses and liquid densities. It uses a single uniform liquid, additive liquid volumes, an illustrative equilibrium constant of 4 and a teaching timescale. Catalysis is represented by the model rate. Liquid activities, separation, volatility and practical yield are outside this model. The displayed ester amount describes the mixture. No part of the activity uses smell as evidence.

The heater requires goggles and alignment with the prepared bath. Removing goggles, moving the tube away or leaving the lab switches it off. The tab session keeps the mixture, temperature and validated readings. Refresh starts with the heater off. Reset restores the prepared portions. The existing curriculum association and hosted catalog are independent of this local adapter.

The draft activity uses the [Royal Society of Chemistry esterification overview](https://edu.rsc.org/experiments/making-esters-from-alcohols-and-acids/1743.article) for the reaction and water-bath context and the [University of Calgary ester synthesis notes](https://chem.ucalgary.ca/courses/351/Carey5th/Ch15/ch15-4-5.html) for reversibility and the effect of water. The simulation uses its own virtual setup and remains subject to teacher review.

## Reproduce the checks

- Run `node --experimental-strip-types --test tests/esterificationProtocol.test.mjs` for mass conservation, reverse reaction, heater interlocks, progress restoration and reset.
- With a local Vite server running, use `python tests/browserLab22To23.py --lab 23 --url http://127.0.0.1:5173`. The Chrome check follows real controls from details through results, refresh and reset at 1440 and 375 px. It verifies one Canvas and no document overflow.
