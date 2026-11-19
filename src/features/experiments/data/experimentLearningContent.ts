import type { ExperimentLearningContent } from '@/types/experiment'

/** 1. Dissolving Salt in Water (Grade 1 Term 1) */
export const saltDissolutionLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Explore what happens when salt dissolves in water. A solution is a mixture that is evenly mixed. The salt is still present even when you cannot see solid grains.',
    'During the demonstration, you use virtual tools to measure water volume and salt mass. You then mix the salt with water and observe the amount of solid salt as you stir.',
    'This activity helps you connect measurements with observations. Dissolved salt is spread through the water as tiny particles. Undissolved salt remains as solid grains.',
  ],
  objectives: [
    { id: 'salt-tools', text: 'Identify the main laboratory tools.' },
    { id: 'salt-water-volume', text: 'Measure water volume using the virtual tools.' },
    { id: 'salt-mass', text: 'Measure the mass of salt using the virtual balance.' },
    { id: 'salt-dissolving', text: 'Observe how salt dissolves in water.' },
    {
      id: 'salt-observation',
      text: 'Explain the difference between dissolved and undissolved salt.',
    },
  ],
  modelNote:
    'The measurements come from a simplified computer model. They are not readings from real laboratory equipment. Real salt can dissolve without stirring. In this demonstration, stirring is needed to run the dissolution model; it changes the rate, not the final solubility.',
}

/** 2. Measuring Liquid Volume (Grade 1 Term 1) */
export const liquidVolumeLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Pour water into a virtual 100 mL graduated cylinder. Read the bottom of its curved surface, called the meniscus, at eye level.',
    'Use the enlarged scale to estimate a reading between its 2 mL divisions. Record your own reading before transferring the water into a receiving beaker.',
    'A beaker is useful for holding and mixing liquid. Its wide, approximate scale is less useful for careful volume readings. Accuracy depends on the actual instrument and how it is used.',
  ],
  objectives: [
    { id: 'volume-scale', text: 'Read the divisions on a graduated cylinder.' },
    { id: 'volume-meniscus', text: 'Read the bottom of a water meniscus at eye level.' },
    { id: 'volume-reading', text: 'Record an estimated volume and explain parallax.' },
    {
      id: 'volume-comparison',
      text: 'Choose a cylinder rather than a beaker for a careful volume reading.',
    },
  ],
  modelNote:
    'This cylinder has 2 mL divisions. Estimate to the nearest 1 mL. The activity accepts readings within 1 mL of its model volume; this is a teaching tolerance, not a certified glassware accuracy. The viewing line illustrates eye position without inventing a fixed parallax error.',
}

/** 3. Exploring pH Indicators — draft virtual sample set, not a real-lab recipe. */
export const phIndicatorsLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare three prepared virtual samples: 0.001 M hydrochloric acid, water, and 0.001 M sodium hydroxide. In this ideal model at about 25 °C, their pH values are about 3, 7, and 11.',
    'Transfer a small sample, test it with Universal pH Paper, and match the color to the chart. Record a whole-number estimate and decide whether the sample is acidic, neutral, or basic.',
    'Compare litmus, methyl orange, and phenolphthalein using a separate virtual trace test. Each indicator changes over a range. Methyl orange is yellow at neutral pH. Colorless phenolphthalein cannot distinguish acid from neutral water.',
  ],
  objectives: [
    { id: 'ph-groups', text: 'Classify the three samples as acidic, neutral, or basic.' },
    { id: 'ph-colors', text: 'Compare the different indicator colors and their limits.' },
    {
      id: 'ph-scale',
      text: 'Estimate pH from a paper color chart without claiming meter precision.',
    },
  ],
  modelNote:
    'These are prepared virtual samples, not instructions for making real reagents. The dilute strong-acid/base model ignores activity, dissolved carbon dioxide and solute volume. Paper colors are schematic whole-number estimates. Indicator traces do not change the modeled sample. Mixed samples are outside this guided activity. Teacher review is still required.',
}

/** 4. Distinguishing Solutions and Colloids (Grade 1 Term 1) */
export const colloidsLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare a water blank, a prepared salt solution, and a prepared dilute starch dispersion. Shine a light through each sample and look from the side.',
    'The starch particles scatter enough light to make the path easier to see. The path in clear water and salt solution is much harder to see in this setup. Clear solutions can still scatter weakly.',
    'Beam visibility depends on the mixture, concentration, light, and viewing conditions. This comparison of known samples does not identify every unknown mixture or test filtration.',
  ],
  objectives: [
    {
      id: 'colloid-particles',
      text: 'Compare a true solution with a prepared colloidal dispersion.',
    },
    {
      id: 'colloid-tyndall',
      text: 'Aim the light through a sample and describe its path from the side.',
    },
    {
      id: 'colloid-concentration',
      text: 'Explain why visible scattering depends on more than particle size.',
    },
    {
      id: 'colloid-limits',
      text: 'Describe the limits of using a light beam to classify mixtures.',
    },
  ],
  modelNote:
    'This is a qualitative optical teaching model. Scattering coefficients are illustrative, not measured turbidity or particle sizes. Suspended starch travels with the water; settled solids do not. Prepared stocks are not a recipe. Content and curriculum mapping still need teacher review.',
}

/** 5. Acid-Base Neutralization Titration (Grade 1 Term 1) */
export const titrationLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Use a prepared 20 mL aliquot of 0.100 M hydrochloric acid. Add a trace of phenolphthalein, then use a burette to add 0.100 M sodium hydroxide while swirling.',
    'Read the burette before and after the titration. Its scale increases downward. Delivered volume is final reading minus initial reading; the initial reading is not zero in this activity.',
    'Equal acid and base moles define equivalence. Phenolphthalein changes over about pH 8.2–10, so its pale pink endpoint uses a small excess of base. Close the stopcock and check that the endpoint lasts 30 model seconds.',
  ],
  objectives: [
    {
      id: 'titration-apparatus',
      text: 'Use the burette stopcock and read a downward scale.',
    },
    {
      id: 'titration-endpoint',
      text: 'Use small additions and distinguish endpoint from equivalence.',
    },
    {
      id: 'titration-stoichiometry',
      text: 'Use recorded initial and final readings to estimate acid concentration.',
    },
    {
      id: 'titration-safety',
      text: 'Explain why real acid–base work needs teacher-approved safety instructions.',
    },
  ],
  modelNote:
    'Prepared virtual apparatus and a pre-measured aliquot are used. The 0.1 mL marks support estimates to 0.05 mL; this is not certified glassware accuracy. Virtual drops are 0.02 mL. Mixing is ideal while swirling; trace indicator volume is included but its weak-acid chemistry, solvent effects and heat of neutralization are not modeled. Teacher review is required.',
}

/** 6. Heat of Solution Determination (Grade 1 Term 2) */
export const heatDissolutionLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare two separate virtual heat-of-solution trials. Each uses 100 mL water and a pre-weighed 4 g portion: sodium hydroxide for one cup and ammonium nitrate for the other.',
    'Record the initial temperature, add the solid to water in small portions, close the lid, and stir. Observe the temperature rise for NaOH and fall for ammonium nitrate. Keep the materials separate.',
    'Record the temperature after dissolution. Estimate heat using the mass of the whole solution and the heat capacity of the cup. Heat exchange and the time of the reading affect your result.',
  ],
  objectives: [
    {
      id: 'heat-calorimeter',
      text: 'Use the virtual cup, lid, stirrer and thermometer.',
    },
    {
      id: 'heat-endo-exo',
      text: 'Classify temperature changes as exothermic or endothermic.',
    },
    {
      id: 'heat-calculation',
      text: 'Estimate heat and molar heat of solution from your recorded temperatures.',
    },
    {
      id: 'heat-limits',
      text: 'Explain the effects of heat loss, solution mass and model assumptions.',
    },
  ],
  modelNote:
    'This is a virtual comparison, not a real reagent-preparation recipe. Reference dissolution heats at infinite dilution near 25 °C are model inputs, not guaranteed measured results. The model uses water density 1 g/mL, solution specific heat 4.18 J/g·°C and cup heat capacity 10 J/°C, with heat exchange to the room. Teacher review is required.',
}

/** 7. Heat of Neutralization Measurement (Grade 1 Term 2) */
export const heatNeutralizationLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare the recorded temperatures of prepared acid and base stocks before and after mixing in an insulated cup. Each nominal 50 mL stock is 1.0 M.',
    'Neutralization begins during the actual pour. The temperature rise follows the amount of acid and base that react, not a preset animation.',
    'Use your recorded temperatures, model solution mass and cup heat capacity to estimate molar heat of neutralization. Heat loss and reading time affect the result.',
  ],
  objectives: [
    {
      id: 'heatNeutralization-1',
      text: 'Record both starting temperatures and the final cup temperature.',
    },
    {
      id: 'heatNeutralization-2',
      text: 'Explain why acid–base neutralization releases heat.',
    },
    {
      id: 'heatNeutralization-3',
      text: 'Estimate heat per mole of water formed from actual readings.',
    },
    {
      id: 'heatNeutralization-4',
      text: 'Explain why a measured estimate need not equal a reference value.',
    },
  ],
  modelNote:
    'Draft model: approximate solution specific heat 4.18 J/g·°C, cup heat capacity 10 J/°C and reference reaction heat −57.3 kJ/mol near room temperature. The engine conserves full solution mass and thermally mixes incoming portions. Carrier-volume approximations omit contraction and dilution heat. No exact final temperature or official curriculum approval is claimed.',
}

/** 8. Flame Test Identification of Alkali Metals (Grade 2 Term 1) */
export const flameTestsLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare prepared traces of sodium chloride, potassium chloride, calcium chloride and copper(II) chloride dihydrate using a flame-test loop.',
    'A hot flame can excite atoms and other emitting species from the sample. Light is emitted as excited states lose energy. This is not bulk decomposition of chloride salts into chlorine.',
    'Observe the known samples, record their flame colors, then cool and clear the loop between trials. Flame color alone cannot reliably identify every unknown mixture.',
  ],
  objectives: [
    {
      id: 'flameTests-1',
      text: 'Use the virtual loop by its insulated handle.',
    },
    {
      id: 'flameTests-2',
      text: 'Compare yellow, lilac, orange-red and blue-green flame observations.',
    },
    {
      id: 'flameTests-3',
      text: 'Explain emission as energy released as light, not bulk chlorine production.',
    },
    {
      id: 'flameTests-4',
      text: 'Avoid cross-contamination and collect used traces in the waste dish.',
    },
  ],
  modelNote:
    'Draft qualitative spectroscopy model. Supplied traces are 0.001 g from finite 0.010 g stocks. Colors, exposure time and loop temperatures are schematic, not calibrated flame spectra. Trace mass is retained for accounting; real vaporization, atomization, hydrate changes and detailed flame chemistry are omitted. Potassium has visible lines near 404.4 nm; the strong 766/770 nm pair is near infrared, not violet.',
}

/** 9. Periodic Trends in Oxide Behavior (Grade 2 Term 1) */
export const oxidesLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare three prepared virtual samples: water, a magnesium-oxide-derived suspension and water containing dissolved carbon dioxide.',
    'Magnesium oxide can hydrate to magnesium hydroxide. Most solid remains undissolved; a small dissolved amount makes the aqueous part basic.',
    'Dissolved CO₂ forms a weak acidic system in water. Compare pH paper estimates with the water blank. This activity does not burn magnesium or sulfur and does not generate SO₂.',
  ],
  objectives: [
    {
      id: 'oxides-1',
      text: 'Compare a basic oxide-derived sample with an acidic oxide in water.',
    },
    {
      id: 'oxides-2',
      text: 'Use pH paper to classify the prepared samples.',
    },
    {
      id: 'oxides-3',
      text: 'Explain why a basic suspension is not the same as a fully dissolved solution.',
    },
    {
      id: 'oxides-4',
      text: 'Recognize that two examples do not describe every oxide.',
    },
  ],
  modelNote:
    'Owner-approved MgO/CO₂ comparison; academic review remains pending. Stocks are prepared in advance. MgO hydration is not simulated live. Mg(OH)₂ uses limited solubility near 25 °C; solid remains. CO₂ uses an apparent first acid constant of 4.3×10⁻⁷ for the combined dissolved-CO₂/carbonic-acid system. Ideal activities, water density 1 g/mL and approximate paper readings are assumed; outgassing and further carbonate equilibria are omitted.',
}

/** 10. Halogen Displacement in Aqueous Halides (Grade 2 Term 1) */
export const halogenDisplacementLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare six prepared virtual halogen–halide mixtures. Chlorine displaces bromide and iodide; bromine displaces iodide. The reverse comparisons do not produce those displacement reactions.',
    'Use finite stocks, then add cyclohexane, mix and let the two layers separate. Halogen transfer between layers follows the actual amounts in the model.',
    'Compare upper-layer color with the original halogen and record whether displacement occurred. Orange or violet may also be the starting halogen in a no-reaction case.',
  ],
  objectives: [
    {
      id: 'halogenDisplacement-1',
      text: 'Compare reaction and no-reaction cases for Cl₂, Br₂ and I₂.',
    },
    {
      id: 'halogenDisplacement-2',
      text: 'Use the relative oxidizing order chlorine > bromine > iodine for these cases.',
    },
    {
      id: 'halogenDisplacement-3',
      text: 'Distinguish chemical displacement from physical extraction into another liquid.',
    },
    {
      id: 'halogenDisplacement-4',
      text: 'Record layer colors and reaction outcomes from the actual samples.',
    },
  ],
  modelNote:
    'Draft finite model: 5 mL of 0.00016 M halide, 0.40 mL of 0.001 M halogen water and 1 mL cyclohexane per trial. Pure iodine stock remains below its approximate water solubility. Cyclohexane is the less dense upper phase. The distribution ratio 10 and transfer rate are illustrative; colors are not calibrated concentration measurements. Hydrolysis, triiodide complexes, vapor loss and photochemistry are omitted. CCl₄ is not used.',
}

/** 11. Electrical Conductivity of Electrolytes (Grade 2 Term 2) */
export const conductivityLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare prepared water, 0.010 M salt, 0.010 M acetic acid and 0.010 M sugar samples using a low-voltage AC circuit.',
    'Mobile ions carry charge through the solution. Salt supplies ions; acetic acid partly ionizes. Dissolved sugar molecules do not supply comparable mobile ions.',
    'Record actual meter readings, rinse between samples and measure the same salt sample again after adding water. Conductivity depends on ion identity and concentration; it is not the same as pH.',
  ],
  objectives: [
    {
      id: 'conductivity-1',
      text: 'Connect a low-voltage circuit and place clean electrodes in liquid.',
    },
    {
      id: 'conductivity-2',
      text: 'Compare the conductivity of four prepared samples.',
    },
    {
      id: 'conductivity-3',
      text: 'Explain why equal pH does not mean equal conductivity.',
    },
    {
      id: 'conductivity-4',
      text: 'Observe the effect of dilution while keeping dissolved salt amount unchanged.',
    },
  ],
  modelNote:
    'Draft dilute-solution model at 25 °C. The meter uses limiting ionic contributions, water autoionization and partial ionization of acetic acid (Ka 1.8 × 10⁻⁵). Cell constant 1 cm⁻¹ and 1.0 V RMS AC are assumed. Real ion interactions, frequency response and electrode film are omitted. Values are model estimates, not instrument calibration. Solid, molten and concentrated-acid tests are not included.',
}

/** 12. Reaction of Sodium with Water (Grade 2 Term 2) */
export const sodiumWaterLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'A supplied virtual portion of sodium reacts on water behind a safety shield. Dry tongs place the metal; students do not cut or prepare real sodium.',
    'The metal is consumed while hydrogen escapes and dissolved sodium hydroxide forms. Phenolphthalein turns pink in the alkaline solution.',
    'Compare the starting and final model temperatures and test the finished solution with virtual pH paper. A flame is not guaranteed and is not included.',
  ],
  objectives: [
    {
      id: 'sodium-1',
      text: 'Identify neutral sodium metal and distinguish it from sodium ions in solution.',
    },
    {
      id: 'sodium-2',
      text: 'Use a virtual shield, goggles and dry tongs before placing the supplied portion.',
    },
    {
      id: 'sodium-3',
      text: 'Observe finite metal consumption, gas release and a small bulk temperature rise.',
    },
    {
      id: 'sodium-4',
      text: 'Use indicator evidence to identify an alkaline product and explain the balanced reaction.',
    },
  ],
  modelNote:
    'Draft virtual teacher demonstration. Supplied 0.050 g metal and 500 mL water are model quantities, not a safe practical recipe. Real sodium preparation, oil removal, storage and waste are excluded. Reaction rate and surface motion are illustrative; melting and ignition are not predicted. Heat uses an approximate dilute-aqueous reference of −183.3 kJ/mol Na with water-like heat capacity. No official syllabus approval is claimed.',
}

/** 13. Laboratory Preparation and Fountain Test of Ammonia (Grade 2 Term 2) */
export const ammoniaPrepLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'A prepared ammonium salt and alkali release colorless ammonia through a calcium oxide drying tube into a dry flask. Displaced gas goes to a virtual hood. Never deliberately smell ammonia.',
    'Stop heating and isolate the generator to its hood outlet before connecting the water reservoir. An initial water injection dissolves some ammonia and lowers pressure.',
    'Outside air pressure pushes more water into the flask. More ammonia dissolves as water enters; residual air limits filling. Dissolved ammonia forms a weakly alkaline solution.',
  ],
  objectives: [
    {
      id: 'ammonia-1',
      text: 'Identify the generator, dryer, collection flask and safe vent path.',
    },
    {
      id: 'ammonia-2',
      text: 'Explain why calcium oxide removes water vapour and why ammonia is not collected over water.',
    },
    {
      id: 'ammonia-3',
      text: 'Connect gas dissolution, lower pressure and water entering the flask.',
    },
    {
      id: 'ammonia-4',
      text: 'Use indicator evidence to identify a weakly alkaline ammonia solution.',
    },
  ],
  modelNote:
    'Draft virtual teacher demonstration using the owner-approved vented generator → CaO dryer → dry 250 mL flask → virtual hood arrangement. Supplied model charges are 1.00 g NH₄Cl, 1.00 g Ca(OH)₂ and 1.20 g CaO; they are not a student preparation recipe. Warming, mixed displacement, linear gas/water partition and pressure-driven flow are illustrative, not calibrated kinetics. Residual air remains. Real apparatus, ventilation, glass strength, heating and waste require teacher review. No official syllabus approval is claimed.',
}

/** 14. Catalytic Decomposition of Hydrogen Peroxide (Grade 3 Term 1) */
export const catalysisLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare collected oxygen from equal prepared peroxide samples, with and without a supplied MnO₂ catalyst.',
    'Capture both starting readings at the same active model time. Add the catalyst, then capture both readings again after at least 30 active model seconds.',
    'Use your recorded volume changes and actual time interval to estimate average collected gas rates. The model retains catalyst mass; it does not perform a recovery experiment.',
  ],
  objectives: [
    {
      id: 'catalysis-1',
      text: 'Use a freely moving gas syringe and keep gas outlets clear.',
    },
    {
      id: 'catalysis-2',
      text: 'Compare actual oxygen collection with and without a catalyst.',
    },
    {
      id: 'catalysis-3',
      text: 'Calculate an average collected gas rate from volume and time readings.',
    },
    {
      id: 'catalysis-4',
      text: 'Explain why a catalyst changes speed without increasing theoretical final gas yield.',
    },
  ],
  modelNote:
    'Draft isothermal teaching model at 25 °C and 101.325 kPa. Two prepared 20 mL samples are each 0.5% w/v peroxide; the supplied MnO₂ portion is 0.050 g. Illustrative first-order paths use k = 0.0001 s⁻¹ in both flasks plus 0.0200 s⁻¹ in the catalyst flask. These are not measured rate constants. Stock aging, reaction heat, dissolved oxygen, leaks, powder surface area, filtering and catalyst recovery/composition measurements are not included. Gas syringes vent overflow rather than build pressure. A catalyst changes rate, not theoretical final oxygen yield.',
}

/** 15. Qualitative Analysis and Confirmatory Tests of Acidic Anions (Grade 3 Term 1) */
export const anionsLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare a prepared sodium chloride sample with a prepared sodium nitrate sample. Both are already acidified with dilute nitric acid.',
    'Add the same amount of silver nitrate to each. Silver ions react with chloride ions to make solid silver chloride. The nitrate comparison stays clear.',
    'Record what you see in both tubes. This limited test shows how a negative comparison supports an observation; it does not identify every anion.',
  ],
  objectives: [
    {
      id: 'chloride-0',
      text: 'Compare a chloride test with a negative comparison.',
    },
    {
      id: 'chloride-1',
      text: 'Recognize a white precipitate as a solid formed from dissolved ions.',
    },
    {
      id: 'chloride-2',
      text: 'Explain Ag⁺(aq) + Cl⁻(aq) → AgCl(s).',
    },
    {
      id: 'chloride-3',
      text: 'Explain why hydrochloric acid would introduce chloride and spoil this test.',
    },
    {
      id: 'chloride-4',
      text: 'Keep silver-containing mixtures for approved chemical waste collection.',
    },
  ],
  modelNote:
    'Draft, owner-approved limited scope: chloride and a nitrate comparison only. Two prepared 5 mL, 0.010 M samples are already acidified with 0.010 M nitric acid. Add 0.50 mL of prepared 0.100 M silver nitrate to each. Finite stoichiometric precipitation approximates complete conversion; residual solubility, light darkening, other halides, ammonia confirmation and gas tests are not modeled. A white solid alone is not a unique identification of an unknown ion. Teacher review is required before real laboratory use.',
}

/** 16. Systematic Separation and Confirmation of Basic Radicals (Grade 3 Term 1) */
export const cationsLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Compare hydroxide formation in four prepared metal-ion samples. Keep each sample separate.',
    'Record the blue copper(II), green iron(II), brown iron(III) and white aluminium precipitates after limited NaOH additions.',
    'Then add excess NaOH. The aluminium solid dissolves to form dissolved [Al(OH)₄]⁻; the other three solids remain in this activity.',
  ],
  objectives: [
    {
      id: 'cations-0',
      text: 'Record observations before and after adding excess reagent.',
    },
    {
      id: 'cations-1',
      text: 'Connect precipitate colors with the four prepared samples.',
    },
    {
      id: 'cations-2',
      text: 'Explain that precipitation converts dissolved ions into solid hydroxides.',
    },
    {
      id: 'cations-3',
      text: 'Explain aluminium hydroxide dissolving in excess hydroxide to form [Al(OH)₄]⁻.',
    },
    {
      id: 'cations-4',
      text: 'Use the full pattern of observations rather than one color to discuss evidence.',
    },
  ],
  modelNote:
    'Draft owner-approved matrix: Cu²⁺, Fe²⁺, Fe³⁺ and Al³⁺ with NaOH only. Each prepared 5 mL sample has 0.010 M metal ions (0.005 M Al₂(SO₄)₃ for aluminium). The supplied 1.0 M NaOH dropper contains 1 mL. Limited doses are 0.10 mL for Cu²⁺/Fe²⁺ and 0.15 mL for Fe³⁺/Al³⁺, followed by 0.10 mL excess for each. Finite stoichiometric conversions approximate precipitation and aluminium complex formation. Solubility equilibria, metal-ion hydrolysis, iron(II) air oxidation, ageing, competing ligands and ammonia tests are not included. Colors alone do not uniquely identify unknown ions. All practical content requires teacher review.',
}

/** 17. Quantitative Neutralization Titration (Grade 3 Term 1) */
export const volumetricTitrationLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Estimate hydrochloric acid concentration by titrating a prepared sodium carbonate aliquot with methyl orange.',
    'Carbonate reacts with acid in two stages. The first forms hydrogencarbonate. More acid forms dissolved carbon dioxide, some of which leaves the swirled flask.',
    'Read the actual initial and final burette levels. Use two moles of HCl per mole of carbonate to calculate a single-trial estimate.',
  ],
  objectives: [
    {
      id: 'carbonate-titration-0',
      text: 'Read a downward burette scale at eye level.',
    },
    {
      id: 'carbonate-titration-1',
      text: 'Add titrant with a stopcock and use small drops near the endpoint.',
    },
    {
      id: 'carbonate-titration-2',
      text: 'Distinguish the first carbonate neutralization from the methyl-orange endpoint.',
    },
    {
      id: 'carbonate-titration-3',
      text: 'Use the 2:1 acid/carbonate mole ratio with actual recorded volumes.',
    },
    {
      id: 'carbonate-titration-4',
      text: 'Explain why dissolved CO₂ and reading uncertainty limit a single-trial estimate.',
    },
  ],
  modelNote:
    'Draft single-trial teaching activity: prepared 25.00 mL, 0.0500 M Na₂CO₃, an initially 45 mL primed HCl burette, and 0.04 mL aqueous methyl-orange model trace. The hidden acid input is 0.100 M; the student estimate uses actual recorded delivered volume and the 2:1 ratio. Ideal dilute carbonate speciation at 25 °C uses Ka₁ = 4.5×10⁻⁷, Ka₂ = 4.7×10⁻¹¹ and Kw = 10⁻¹⁴, with actual total inorganic carbon and alkalinity. Dissolved CO₂ leaves the swirled open flask at an illustrative first-order 0.001 s⁻¹; it is counted in the released-gas ledger. Ionic activities, atmospheric CO₂ uptake, temperature effects, standard preparation, drying, pipetting, boiling to remove CO₂ and concordant repeat trials are not simulated. The pH display is a calculated teaching aid, not a meter measurement. The orange endpoint near model pH 4.0 is not exact equivalence or certified standardization. Teacher review is required.',
}

/** 18. Effect of Concentration on Reversible Chemical Equilibrium (Grade 3 Term 1) */
export const equilibriumLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Mix prepared virtual iron(III) and thiocyanate solutions to make a red complex.',
    'Add more iron(III), then dilute the same sample. Compare its color and record the calculated concentration after each change.',
    'The complex forms and breaks apart. Its amount changes until the forward and reverse rates balance again.',
  ],
  objectives: [
    {
      id: 'equilibrium-1',
      text: 'Recognize a reversible reaction and explain dynamic equilibrium.',
    },
    {
      id: 'equilibrium-2',
      text: 'Compare the red color after adding iron(III) and after dilution.',
    },
    {
      id: 'equilibrium-3',
      text: 'Use three model readings to explain how the equilibrium responds to concentration changes.',
    },
  ],
  modelNote:
    'This ideal 1:1 model uses K = 113 L/mol at 20 °C as an illustrative value. It omits higher complexes, competing ions, hydrolysis and activity effects. The color is qualitative and the displayed concentration is calculated. Teacher review is required for any practical work.',
}

/** 19. Construction and Voltage Measurement of Daniell Galvanic Cell (Grade 3 Term 2) */
export const daniellCellLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'A Daniell cell converts chemical energy into electrical energy. Its zinc and copper half-cells share an external circuit and a salt bridge.',
    'Connect the model voltmeter, reverse the leads and lift the bridge to compare the readings.',
    'Connect a load to see zinc dissolve and copper deposit as current flows.',
  ],
  objectives: [
    {
      id: 'daniell-cell-1',
      text: 'Connect the two half-cells, leads and salt bridge.',
    },
    {
      id: 'daniell-cell-2',
      text: 'Explain the voltage sign and the result of lifting the bridge.',
    },
    {
      id: 'daniell-cell-3',
      text: 'Distinguish open-circuit voltage from the chemistry under a load.',
    },
  ],
  modelNote:
    "The model uses the Nernst equation at 25 °C with concentrations as approximate activities. The resistance and visible deposit size are illustrative. The ideal meter draws no current. Loaded transfer uses Faraday's relation and finite zinc, copper ions and bridge ions. Junction potential and detailed electrode kinetics are omitted.",
}

/** 20. Electrolytic Decomposition of Aqueous Copper Sulfate (Grade 3 Term 2) */
export const electrolysisLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Explore a prepared virtual copper(II) chloride cell with two graphite electrodes.',
    'Copper deposits on the negative electrode. The model sends chlorine formed at the positive electrode straight to virtual extraction.',
    'Switch off and swap the leads. Record the deposit on each side and compare the results.',
  ],
  objectives: [
    {
      id: 'electrolysis-1',
      text: 'Identify the positive anode and negative cathode in this DC cell.',
    },
    {
      id: 'electrolysis-2',
      text: 'Explain why the copper deposit changes sides when the leads are swapped.',
    },
    {
      id: 'electrolysis-3',
      text: 'Use the half-equations to connect copper deposition and chlorine formation to the transfer of electrons.',
    },
  ],
  modelNote:
    'A fixed virtual charge rate drives one selected chloride model. Actual products depend on electrode material, solution conditions and competing reactions. The model omits oxygen evolution, redissolution and electrode wear. It provides no real operating settings or gas collection. Teacher review is required.',
}

/** 21. Qualitative Detection of Carbon and Hydrogen in Organic Compounds (Grade 3 Term 2) */
export const organicDetectionLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Warm a known sucrose sample in a protected virtual model. The model includes copper(II) oxide as the oxidizer.',
    'Water from the sample changes dry copper sulfate from white toward blue. Carbon dioxide then passes into limewater and forms a white cloud.',
    'Record each test after stopping the heater, allowing the tube to cool and isolating the path.',
  ],
  objectives: [
    {
      id: 'organic-detection-1',
      text: 'Explain why the water test comes before the wet limewater test.',
    },
    {
      id: 'organic-detection-2',
      text: 'Match the changes to the products that caused them.',
    },
    {
      id: 'organic-detection-3',
      text: 'Use both observations to explain what the tests support about the chosen sample.',
    },
  ],
  modelNote:
    'This qualitative virtual model uses dry sucrose as a known carbon and hydrogen source. It represents partial oxidation with finite CuO, a separate dry water test and a wet carbon dioxide test. Heater time, temperature and color changes are illustrative. It assumes no outside moisture or carbon dioxide. It does not establish the identity of unknown matter or prove all organic compounds contain hydrogen.',
}

/** 22. Laboratory Preparation and Properties of Ethene Gas (Grade 3 Term 2) */
export const ethylenePrepLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Synthesize ethene (ethylene), the simplest alkene, by catalytic dehydration of absolute ethanol with concentrated sulfuric acid at 180°C.',
    'The product gas is washed through sodium hydroxide solution to remove acidic sulfur dioxide contaminants and collected over water.',
    'Students test the unsaturated carbon-carbon double bond by observing rapid decolorization of reddish bromine water in carbon tetrachloride and alkaline potassium permanganate (Baeyer’s test).',
  ],
  objectives: [
    {
      id: 'eth-prep',
      text: 'Assemble distillation glassware with thermometer and caustic wash bottle for gas generation.',
    },
    {
      id: 'eth-dehydration',
      text: 'Explain the role of concentrated sulfuric acid as a dehydrating agent at 180°C.',
    },
    {
      id: 'eth-bromine-test',
      text: 'Perform the bromine water addition test to detect alkene unsaturation.',
    },
    {
      id: 'eth-baeyer-test',
      text: 'Conduct Baeyer’s test and explain oxidation to ethylene glycol.',
    },
  ],
}

/** 23. Synthesis and Odor Detection of an Ester (Grade 3 Term 2) */
export const esterificationLearning: ExperimentLearningContent = {
  reviewStatus: 'draft',
  about: [
    'Ethanol and ethanoic acid can form ethyl acetate and water. The reaction can also go in reverse.',
    'Use the model water bath to help the mixture reach equilibrium. Switch it off and let the sample cool before recording the estimated amount of ester.',
    'Add the prepared water portion and compare the cooled reading after the mixture settles again.',
  ],
  objectives: [
    {
      id: 'esterification-1',
      text: 'Identify the reactants and products of this esterification reaction.',
    },
    {
      id: 'esterification-2',
      text: 'Explain why the virtual setup uses a water bath.',
    },
    {
      id: 'esterification-3',
      text: 'Compare the estimated amount of ester before and after adding water.',
    },
    {
      id: 'esterification-4',
      text: 'Explain what the comparison shows about a reversible reaction.',
    },
  ],
  modelNote:
    'This virtual model treats the mixture as one uniform liquid. It uses an illustrative equilibrium constant and reaction speed. Catalysis is represented by the model rate. It does not model separation, purity, odor or a measured yield.',
}

/** Complete catalog lookup for all 23 Egyptian curriculum experiments. */
export const experimentLearningContentCatalog: Record<string, ExperimentLearningContent> = {
  'exp-salt-water-001': saltDissolutionLearning,
  'exp-volume-002': liquidVolumeLearning,
  'exp-ph-003': phIndicatorsLearning,
  'exp-colloids-004': colloidsLearning,
  'exp-titration-005': titrationLearning,
  'exp-heat-dissolution-006': heatDissolutionLearning,
  'exp-heat-neutralization-007': heatNeutralizationLearning,
  'exp-flame-tests-008': flameTestsLearning,
  'exp-oxides-009': oxidesLearning,
  'exp-halogen-displacement-010': halogenDisplacementLearning,
  'exp-conductivity-011': conductivityLearning,
  'exp-sodium-water-012': sodiumWaterLearning,
  'exp-ammonia-prep-013': ammoniaPrepLearning,
  'exp-catalysis-014': catalysisLearning,
  'exp-anions-015': anionsLearning,
  'exp-cations-016': cationsLearning,
  'exp-volumetric-titration-017': volumetricTitrationLearning,
  'exp-equilibrium-018': equilibriumLearning,
  'exp-daniell-cell-019': daniellCellLearning,
  'exp-electrolysis-020': electrolysisLearning,
  'exp-organic-detection-021': organicDetectionLearning,
  'exp-ethylene-prep-022': ethylenePrepLearning,
  'exp-esterification-023': esterificationLearning,
}

export function getExperimentLearningContent(
  experimentId: string,
): ExperimentLearningContent | undefined {
  return experimentLearningContentCatalog[experimentId]
}
