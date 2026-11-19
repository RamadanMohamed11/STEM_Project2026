import type { ExperimentToolsAndMaterialsData } from '../types/toolsAndMaterials'
import { resolveToolItem } from './equipmentCatalog.ts'

/**
 * 1. Dissolving Salt in Water (Grade 1 Term 1)
 */
export const saltDissolutionToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-salt-water-001',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Quantities reflect educational simulation targets, not certified analytical measurements.',
  tools: [
    resolveToolItem('beaker', {
      name: 'Beaker',
      purpose: 'Holds the water solvent and provides space for adding and stirring the solid salt.',
      specification: '250 mL Borosilicate Glass',
      safetyNote:
        'Inspect for chips or cracks before use. Support by the body and base when handling.',
    }),
    resolveToolItem('graduated-cylinder', {
      name: 'Graduated Cylinder',
      purpose: 'Measures exactly 100 mL of water before transferring it into the reaction beaker.',
      specification: '100 mL Calibrated Glass',
      safetyNote:
        'Always read the bottom of the curved meniscus at eye level on a flat, level surface.',
    }),
    resolveToolItem('stirring-rod', {
      name: 'Glass Stirring Rod',
      purpose: 'Helps mix liquids and speeds up the dissolution of solid salt crystals in water.',
      specification: 'Solid Borosilicate Glass',
      safetyNote:
        'Stir gently in circular motions without striking the glass bottom or sides of the beaker.',
    }),
    resolveToolItem('digital-balance', {
      name: 'Digital Balance',
      purpose:
        'Measures the net mass of sodium chloride placed in the tared weighing boat (5.00 g).',
      specification: 'Two-decimal electronic balance (0.01 g precision)',
      safetyNote:
        'Tare the balance with the empty weighing boat before adding crystals; keep the pan dry.',
    }),
    resolveToolItem('spatula', {
      name: 'Laboratory Spatula',
      purpose:
        'Transfers small portions of solid sodium chloride cleanly from the reagent bottle into the weighing boat.',
      specification: 'Stainless Steel Scoop Spatula',
      safetyNote:
        'Use only clean, dry spatulas. Never return excess chemical powder to the stock jar.',
    }),
    resolveToolItem('weighing-boat', {
      name: 'Weighing Boat',
      purpose:
        'Contains the scooped salt crystals during weighing and flexes easily to pour them into the beaker.',
      specification: 'Polystyrene shallow weighing dish',
      safetyNote:
        'Ensure the dish is completely dry before adding powders to avoid sticking or chemical clumps.',
    }),
  ],
  materials: [
    {
      id: 'water',
      name: 'Water',
      formula: 'H₂O',
      visual: 'water',
      physicalAppearance: 'Clear, colorless liquid at room temperature',
      role: 'Solvent',
      purpose: 'Acts as the solvent that disperses and dissolves sodium and chloride ions.',
      stockQuantity: {
        amount: 400,
        unit: 'mL',
        label: 'Stock Supply',
        description: '400 mL supply container on the laboratory bench',
      },
      requiredQuantity: {
        amount: 100,
        unit: 'mL',
        label: 'Experiment Target',
        description: '100 mL measured in the graduated cylinder',
      },
      safetyNotes: [
        'Never drink or taste water from a laboratory container.',
        'Wipe up any water spills immediately to prevent slipping.',
      ],
      isModelEstimated: true,
    },
    {
      id: 'sodium-chloride',
      name: 'Sodium Chloride',
      formula: 'NaCl',
      visual: 'sodium-chloride',
      physicalAppearance: 'White crystalline solid (table salt crystals)',
      role: 'Solute',
      purpose:
        'Acts as the solid ionic solute that dissolves into separate sodium (Na⁺) and chloride (Cl⁻) ions.',
      stockQuantity: {
        amount: 100,
        unit: 'g',
        label: 'Stock Supply',
        description: '100 g solid reagent container on the laboratory bench',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'g',
        label: 'Experiment Target',
        description: '5 g weighed on the digital balance',
      },
      safetyNotes: [
        'Do not taste or ingest laboratory-grade chemical reagents.',
        'Keep the container tightly capped when not in use to avoid moisture absorption.',
      ],
      isModelEstimated: true,
    },
  ],
}

/**
 * 2. Measuring Liquid Volume (Grade 1 Term 1)
 */
export const liquidVolumeToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-volume-002',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'The virtual cylinder has 2 mL divisions. Estimate to the nearest 1 mL. The ±1 mL answer tolerance is not a certified instrument accuracy.',
  tools: [
    resolveToolItem('graduated-cylinder', {
      name: '100 mL Graduated Cylinder',
      purpose: 'Read the bottom of the water meniscus at eye level.',
      specification: '100 mL capacity; 2 mL divisions',
      safetyNote: 'Use on a stable, level surface. Handle glassware carefully.',
    }),
    resolveToolItem('beaker', {
      name: 'Stock and Receiving Beakers',
      purpose: 'Hold stock water and receive the measured liquid.',
      specification: '250 mL stock beaker and 100 mL receiving beaker',
      safetyNote: 'Volume marks are approximate. Report cracked glassware.',
    }),
  ],
  materials: [
    {
      id: 'distilled-water',
      name: 'Water',
      formula: 'H₂O',
      visual: 'water',
      physicalAppearance: 'Clear, colorless liquid',
      role: 'Solvent',
      purpose: 'Practice reading a concave meniscus.',
      stockQuantity: { amount: 180, unit: 'mL', label: 'Starting Water Stock' },
      requiredQuantity: {
        amount: 42.6,
        unit: 'mL',
        label: 'Suggested Pour',
        description: 'Choose between 35 and 45 mL, then read your actual level.',
      },
      safetyNotes: ['Clean up water spills and follow the teacher’s instructions.'],
    },
  ],
}

/** Draft virtual sample set. Real concentrations, PPE and indicator formulations require teacher review. */
export const phIndicatorsToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-ph-003',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Ideal dilute-solution model at about 25 °C. Universal pH paper gives a whole-number estimate. Colors are schematic; indicator traces do not change the sample model.',
  tools: [
    resolveToolItem('beaker', {
      name: 'Three Sample Beakers',
      purpose: 'Keep the 5 mL samples separate.',
      specification: '100 mL capacity each',
    }),
    resolveToolItem('erlenmeyer-flask', {
      name: 'Three Stock Flasks',
      purpose: 'Hold the prepared acid, water, and base stocks.',
      specification: '250 mL capacity; 60 mL starting stock each',
    }),
    resolveToolItem('universal-ph-paper', {
      name: 'Universal pH Paper',
      purpose: 'Estimate pH by comparing a tested strip with its color chart.',
    }),
  ],
  materials: [
    ...[
      {
        id: 'dilute-hcl',
        name: 'Prepared 0.001 M Hydrochloric Acid',
        formula: 'HCl(aq)',
        purpose: 'Acid sample; ideal model pH about 3.',
      },
      {
        id: 'distilled-water',
        name: 'Water',
        formula: 'H₂O(l)',
        purpose: 'Neutral comparison; ideal model pH about 7 at 25 °C.',
      },
      {
        id: 'dilute-naoh',
        name: 'Prepared 0.001 M Sodium Hydroxide',
        formula: 'NaOH(aq)',
        purpose: 'Base sample; ideal model pH about 11.',
      },
    ].map((s) => ({
      ...s,
      visual: 'water' as const,
      physicalAppearance: 'Clear, colorless virtual sample',
      role: 'Reagent' as const,
      stockQuantity: { amount: 60, unit: 'mL', label: 'Starting Stock' },
      requiredQuantity: { amount: 5, unit: 'mL', label: 'Sample' },
      safetyNotes: [
        'Do not taste, touch, or smell laboratory samples. Real work needs teacher-approved instructions and suitable eye protection and clothing. Gloves depend on the activity risk assessment.',
      ],
    })),
    ...[
      {
        id: 'litmus-solution',
        name: 'Litmus',
        purpose: 'Red in the acid sample, purple in water, and blue in the base sample.',
      },
      {
        id: 'methyl-orange',
        name: 'Methyl Orange',
        purpose: 'Red near pH 3; yellow in neutral water and the basic sample.',
      },
      {
        id: 'phenolphthalein',
        name: 'Phenolphthalein',
        purpose: 'Colorless in the acid and water samples; pink in the base sample.',
      },
    ].map((s) => ({
      ...s,
      visual: 'water' as const,
      physicalAppearance: 'Schematic indicator color in a separate trace-test swatch',
      role: 'Indicator' as const,
      stockQuantity: { amount: 0, unit: 'mL', label: 'Not Modeled' },
      requiredQuantity: {
        amount: 0,
        unit: 'mL',
        label: 'Virtual Trace Test',
        description: 'No real formulation or measured dye dose is supplied.',
      },
      safetyNotes: [
        'Real indicator solution hazards depend on the formulation, including any flammable solvent. A teacher must review the supplier instructions.',
      ],
      isModelEstimated: true,
    })),
  ],
}

/**
 * 4. Distinguishing Solutions and Colloids (Grade 1 Term 1)
 */
export const colloidsToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-colloids-004',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Model volumes and qualitative beam contrast are not calibrated optical measurements. Use prepared samples; this activity does not include a filtration test.',
  tools: [
    resolveToolItem('beaker', {
      name: 'Three Sample Beakers',
      purpose: 'Hold 50 mL of each prepared sample.',
      specification: '100 mL beakers',
    }),
    resolveToolItem('erlenmeyer-flask', {
      name: 'Three Prepared Stock Flasks',
      purpose: 'Keep the water, salt solution, and starch dispersion separate.',
      specification: '100 mL starting water in each 250 mL flask',
    }),
    resolveToolItem('flashlight', {
      name: 'Light Source',
      purpose: 'Aim a visible light beam through a sample and observe from the side.',
      safetyNote:
        'Use a normal classroom light source, not a laser. Do not look into bright light or point it at anyone.',
    }),
  ],
  materials: [
    {
      id: 'water-blank',
      name: 'Prepared Water Blank',
      formula: 'H₂O(l)',
      purpose: 'Provide a clear comparison sample.',
    },
    {
      id: 'nacl-solution',
      name: 'Prepared Salt Solution',
      formula: 'NaCl(aq)',
      purpose: 'Compare a true solution with the starch dispersion.',
    },
    {
      id: 'starch-dispersion',
      name: 'Prepared Dilute Starch Dispersion',
      formula: '(C₆H₁₀O₅)n',
      purpose: 'Observe scattering from dispersed starch particles.',
    },
  ].map((s) => ({
    ...s,
    visual: 'water' as const,
    physicalAppearance:
      s.id === 'starch-dispersion'
        ? 'Slightly cloudy prepared dispersion'
        : 'Clear prepared liquid',
    role: 'Reagent' as const,
    stockQuantity: { amount: 100, unit: 'mL', label: 'Starting Water Volume in Prepared Stock' },
    requiredQuantity: { amount: 50, unit: 'mL', label: 'Sample' },
    safetyNotes: [
      'Never taste laboratory samples, including those made from food materials. Follow the teacher’s instructions and handle glassware carefully.',
    ],
  })),
}

/**
 * 5. Acid-Base Neutralization Titration (Grade 1 Term 1)
 */
export const titrationToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-titration-005',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Prepared virtual apparatus. The burette has 0.1 mL marks; readings are estimated to 0.05 mL. Virtual drop size is 0.02 mL, not a universal real drop size.',
  tools: [
    resolveToolItem('burette', {
      name: '50 mL Burette with Stopcock',
      purpose: 'Deliver 0.100 M NaOH in controlled additions.',
      specification: '0.1 mL scale, increasing downward; tip already primed',
    }),
    resolveToolItem('erlenmeyer-flask-100', {
      name: '100 mL Titration Flask',
      purpose: 'Hold the acid aliquot and indicator under the prepared burette.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Prepared Acid Aliquot Beaker',
      purpose:
        'Transfer an already measured 20 mL acid aliquot; no pipette measurement is simulated.',
    }),
    resolveToolItem('dropper', {
      name: 'Indicator Dropper',
      purpose: 'Deliver two virtual 0.02 mL indicator drops.',
    }),
  ],
  materials: [
    {
      id: 'std-hcl',
      hazards: ['irritant'],
      name: 'Prepared 0.100 M Hydrochloric Acid',
      formula: 'HCl(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared solution',
      role: 'Reagent',
      purpose: 'Acid aliquot whose concentration is estimated from the titration.',
      stockQuantity: { amount: 20, unit: 'mL', label: 'Prepared Aliquot' },
      requiredQuantity: { amount: 20, unit: 'mL', label: 'Acid Aliquot' },
      safetyNotes: [
        'Avoid skin and eye contact. Real work requires teacher-approved instructions and suitable eye protection, clothing and chemical gloves as required by the risk assessment.',
      ],
    },
    {
      id: 'std-naoh',
      hazards: ['irritant'],
      name: 'Prepared 0.100 M Sodium Hydroxide',
      formula: 'NaOH(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared solution',
      role: 'Reagent',
      purpose: 'Known-concentration titrant; slight excess produces the indicator endpoint.',
      stockQuantity: { amount: 45, unit: 'mL', label: 'Liquid Initially in Burette' },
      requiredQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Reference Equivalence Volume',
        description: 'Actual endpoint delivery and recorded estimates can differ slightly.',
      },
      safetyNotes: [
        'Avoid skin and eye contact. Do not taste any sample. Follow the teacher’s instructions.',
      ],
    },
    {
      id: 'phenolphthalein',
      name: 'Phenolphthalein Indicator Solution',
      hazards: ['flammable'],
      formula: 'C₂₀H₁₄O₄',
      visual: 'water',
      physicalAppearance:
        'Colorless model trace; formula refers to the indicator, not the whole solution',
      role: 'Indicator',
      purpose: 'Show a pale pink endpoint in the pH transition range, not exact equivalence.',
      stockQuantity: { amount: 0.5, unit: 'mL', label: 'Model Dropper Stock' },
      requiredQuantity: { amount: 0.04, unit: 'mL', label: 'Two Virtual Drops' },
      safetyNotes: [
        'Real indicator formulations may contain flammable solvents and other hazards. Keep away from flames and use the teacher-reviewed supplier instructions.',
      ],
      isModelEstimated: true,
    },
  ],
}

/**
 * 6. Heat of Solution Determination (Grade 1 Term 2)
 */
export const heatDissolutionToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-heat-dissolution-006',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Model sensor resolution is 0.1 °C. Heat estimates include 104 g final solution and 10 J/°C cup heat capacity. Heat exchange and reading time affect results; no temperature is guaranteed.',
  tools: [
    resolveToolItem('calorimeter', {
      name: 'Two Separate Insulated Cups',
      purpose: 'Compare two solutes without mixing them.',
      specification: '250 mL capacity each; vented removable lid and stirrer',
    }),
    resolveToolItem('thermometer', {
      name: 'Model Thermometer',
      purpose: 'Read initial and post-dissolution temperatures.',
      specification: '0.1 °C display; not certified accuracy',
    }),
    resolveToolItem('beaker', {
      name: 'Water Stock Beaker',
      purpose: 'Supply 100 mL to each trial.',
      specification: '220 mL starting stock',
    }),
    resolveToolItem('spatula', {
      name: 'Virtual Solid-Portion Control',
      purpose:
        'Add pre-weighed 1 g portions; this activity does not simulate a balance measurement.',
    }),
  ],
  materials: [
    {
      id: 'sodium-hydroxide-solid',
      name: 'Pre-weighed Sodium Hydroxide',
      formula: 'NaOH(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid model portion',
      role: 'Solute',
      purpose: 'Dissolve in the first water-filled cup to study an exothermic change.',
      stockQuantity: { amount: 4, unit: 'g', label: 'Prepared Virtual Portion' },
      requiredQuantity: { amount: 4, unit: 'g', label: 'Total Trial Solute' },
      hazards: ['corrosive'],
      safetyNotes: [
        'Corrosive; dissolution releases heat. In real work, only follow teacher-approved instructions; add solid slowly to water, never water onto solid. Avoid dust and contact. Never mix with ammonium salts.',
      ],
    },
    {
      id: 'ammonium-nitrate',
      name: 'Pre-weighed Ammonium Nitrate',
      formula: 'NH₄NO₃(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid model portion',
      role: 'Solute',
      purpose: 'Dissolve in a separate water-filled cup to study an endothermic change.',
      stockQuantity: { amount: 4, unit: 'g', label: 'Prepared Virtual Portion' },
      requiredQuantity: { amount: 4, unit: 'g', label: 'Total Trial Solute' },
      hazards: ['oxidizer', 'irritant'],
      safetyNotes: [
        'Oxidizer and irritant. Keep away from heat, combustible materials and contamination. Never mix with the sodium hydroxide trial. Real handling and waste require a teacher-reviewed risk assessment and supplier instructions.',
      ],
    },
    {
      id: 'water',
      name: 'Water',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Clear water model',
      role: 'Solvent',
      purpose: 'Receive the solute separately in each cup.',
      stockQuantity: { amount: 220, unit: 'mL', label: 'Starting Water Stock' },
      requiredQuantity: { amount: 100, unit: 'mL', label: 'Water per Trial' },
      safetyNotes: [
        'Use separate clean apparatus for the two trials. Do not treat a virtual quantity as permission for independent real laboratory work.',
      ],
    },
  ],
}

/**
 * 7. Heat of Neutralization Measurement (Grade 1 Term 2)
 */
export const heatNeutralizationToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-heat-neutralization-007',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft model: approximate solution specific heat 4.18 J/g·°C, cup heat capacity 10 J/°C and reference reaction heat −57.3 kJ/mol near room temperature. The engine conserves full solution mass and thermally mixes incoming portions. Carrier-volume approximations omit contraction and dilution heat. No exact final temperature or official curriculum approval is claimed.',
  tools: [
    resolveToolItem('calorimeter', {
      name: 'Insulated Neutralization Cup',
      purpose: 'Contain the actual mixing and record heat changes.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Two Prepared Stock Beakers',
      purpose:
        'Each supplies a nominal 50 mL measured stock; real stock preparation is not simulated.',
    }),
    resolveToolItem('thermometer', {
      name: 'Model Thermometer',
      purpose: 'Record temperatures to the nearest 0.1 °C, not certified instrument accuracy.',
    }),
  ],
  materials: [
    {
      id: 'prepared-hcl',
      name: 'Prepared 1.0 M Hydrochloric Acid',
      formula: 'HCl(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Supply 0.050 mol acid in the model.',
      stockQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['corrosive'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'prepared-naoh',
      name: 'Prepared 1.0 M Sodium Hydroxide',
      formula: 'NaOH(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Supply 0.050 mol base in the model.',
      stockQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['corrosive'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
  ],
}

/**
 * 8. Flame Test Identification of Alkali Metals (Grade 2 Term 1)
 */
export const flameTestsToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-flame-tests-008',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft qualitative spectroscopy model. Supplied traces are 0.001 g from finite 0.010 g stocks. Colors, exposure time and loop temperatures are schematic, not calibrated flame spectra. Trace mass is retained for accounting; real vaporization, atomization, hydrate changes and detailed flame chemistry are omitted. Potassium has visible lines near 404.4 nm; the strong 766/770 nm pair is near infrared, not violet.',
  tools: [
    resolveToolItem('bunsen-burner', {
      name: 'Bunsen Burner',
      purpose: 'Provide the existing lit flame; keep it away from flammable solvents.',
    }),
    resolveToolItem('platinum-wire', {
      name: 'Loop with Insulated Handle',
      purpose: 'Hold a prepared trace in the flame and return it to rest.',
    }),
    resolveToolItem('watch-glass', {
      name: 'Four Trace Stocks and One Waste Dish',
      purpose: 'Keep prepared traces separate and collect used material without erasing it.',
    }),
  ],
  materials: [
    {
      id: 'nacl-trace',
      name: 'Sodium Chloride Trace',
      formula: 'NaCl(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid trace',
      role: 'Reagent',
      purpose: 'Compare the yellow flame.',
      stockQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.001,
        unit: 'g',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'kcl-trace',
      name: 'Potassium Chloride Trace',
      formula: 'KCl(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid trace',
      role: 'Reagent',
      purpose: 'Compare the lilac flame.',
      stockQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.001,
        unit: 'g',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'cacl2-trace',
      name: 'Calcium Chloride Trace',
      formula: 'CaCl₂(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid trace',
      role: 'Reagent',
      purpose: 'Compare the orange-red flame.',
      stockQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.001,
        unit: 'g',
        label: 'Dose per Trial',
      },
      hazards: ['irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'cucl2-trace',
      name: 'Copper(II) Chloride Dihydrate Trace',
      formula: 'CuCl₂·2H₂O(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Blue-green hydrated solid trace',
      role: 'Reagent',
      purpose: 'Compare the blue-green flame.',
      stockQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.001,
        unit: 'g',
        label: 'Dose per Trial',
      },
      hazards: ['irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
  ],
}

/**
 * 9. Periodic Trends in Oxide Behavior (Grade 2 Term 1)
 */
export const oxidesToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-oxides-009',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Owner-approved MgO/CO₂ comparison; academic review remains pending. Stocks are prepared in advance. MgO hydration is not simulated live. Mg(OH)₂ uses limited solubility near 25 °C; solid remains. CO₂ uses an apparent first acid constant of 4.3×10⁻⁷ for the combined dissolved-CO₂/carbonic-acid system. Ideal activities, water density 1 g/mL and approximate paper readings are assumed; outgassing and further carbonate equilibria are omitted.',
  tools: [
    resolveToolItem('erlenmeyer-flask', {
      name: 'Three Prepared Stock Flasks',
      purpose: 'Keep the water, wet oxide-derived sample and dissolved CO₂ separate.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Three Sample Beakers',
      purpose: 'Hold the actual 5 mL samples.',
    }),
    resolveToolItem('universal-ph-paper', {
      name: 'Universal pH Paper',
      purpose: 'Estimate pH and classify each tested sample.',
    }),
  ],
  materials: [
    {
      id: 'water-blank',
      name: 'Water Blank',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Provide a neutral comparison.',
      stockQuantity: {
        amount: 60,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'mgo-prepared',
      name: 'Prepared MgO-derived Suspension',
      formula: 'MgO(s), Mg(OH)₂(s) and dissolved ions',
      visual: 'water',
      physicalAppearance: 'White wet suspension, prepared before this activity',
      role: 'Reagent',
      purpose: 'Compare a basic aqueous portion while solid remains.',
      stockQuantity: {
        amount: 60,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'co2-prepared',
      name: 'Prepared Dissolved CO₂',
      formula: 'CO₂(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared aqueous sample',
      role: 'Reagent',
      purpose: 'Study weak acidity of a nominal 0.001 M dissolved CO₂ stock.',
      stockQuantity: {
        amount: 60,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
  ],
}

/**
 * 10. Halogen Displacement in Aqueous Halides (Grade 2 Term 1)
 */
export const halogenDisplacementToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-halogen-displacement-010',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft finite model: 5 mL of 0.00016 M halide, 0.40 mL of 0.001 M halogen water and 1 mL cyclohexane per trial. Pure iodine stock remains below its approximate water solubility. Cyclohexane is the less dense upper phase. The distribution ratio 10 and transfer rate are illustrative; colors are not calibrated concentration measurements. Hydrolysis, triiodide complexes, vapor loss and photochemistry are omitted. CCl₄ is not used.',
  tools: [
    resolveToolItem('test-tube', {
      name: 'Six Labeled Test Tubes',
      purpose: 'Keep all six comparisons separate.',
    }),
    resolveToolItem('dropper', {
      name: 'Three Prepared Halogen Dose Controls',
      purpose: 'Deliver 0.40 mL from finite 1 mL stocks; real pipetting is not simulated.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Three Halide Stocks',
      purpose: 'Supply the actual 5 mL samples.',
    }),
    resolveToolItem('erlenmeyer-flask', {
      name: 'Cyclohexane Stock',
      purpose: 'Supply 1 mL to each of the six virtual trials.',
    }),
  ],
  materials: [
    {
      id: 'chlorine-water',
      name: 'Prepared 0.001 M Chlorine Water',
      formula: 'Cl₂(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Test displacement by chlorine.',
      stockQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.4,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['toxic-gas', 'irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'bromine-water',
      name: 'Prepared 0.001 M Bromine Water',
      formula: 'Br₂(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Compare bromine with chloride and iodide.',
      stockQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.4,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['toxic-gas', 'irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'iodine-water',
      name: 'Prepared 0.001 M Iodine Water',
      formula: 'I₂(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Compare no-displacement cases without an iodide-stabilized stock.',
      stockQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 0.4,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'kcl',
      name: 'Prepared Potassium Chloride',
      formula: 'KCl(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Supply 0.00016 M chloride for control comparisons.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'kbr',
      name: 'Prepared Potassium Bromide',
      formula: 'KBr(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Supply 0.00016 M bromide.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'ki',
      name: 'Prepared Potassium Iodide',
      formula: 'KI(aq)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Reagent',
      purpose: 'Supply 0.00016 M iodide.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: [],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
    {
      id: 'cyclohexane',
      name: 'Cyclohexane',
      formula: 'C₆H₁₂(l)',
      visual: 'water',
      physicalAppearance: 'Prepared virtual sample',
      role: 'Solvent',
      purpose: 'Provide the upper organic extraction phase.',
      stockQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Starting Stock',
      },
      requiredQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Dose per Trial',
      },
      hazards: ['flammable', 'irritant'],
      safetyNotes: [
        'Virtual materials are supplied. Real handling, PPE, ventilation and waste need teacher risk assessment and supplier instructions. Do not taste or directly smell laboratory samples.',
      ],
    },
  ],
}

/**
 * 11. Electrical Conductivity of Electrolytes (Grade 2 Term 2)
 */
export const conductivityToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-conductivity-011',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft dilute-solution model at 25 °C. The meter uses limiting ionic contributions, water autoionization and partial ionization of acetic acid (Ka 1.8 × 10⁻⁵). Cell constant 1 cm⁻¹ and 1.0 V RMS AC are assumed. Real ion interactions, frequency response and electrode film are omitted. Values are model estimates, not instrument calibration. Solid, molten and concentrated-acid tests are not included.',
  tools: [
    resolveToolItem('conductivity-apparatus', {
      name: 'Low-Voltage AC Conductivity Tester',
      purpose:
        'Measure solution conductance with a model AC source and separated graphite electrodes.',
      specification: '1.0 V RMS AC; assumed cell constant 1 cm⁻¹',
      safetyNote: 'Switch off before moving, touching or rinsing electrodes. Keep the supply dry.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Four Sample Beakers',
      purpose: 'Hold separate 50 mL samples; dilute the salt sample to 100 mL.',
    }),
    resolveToolItem('beaker', {
      name: 'Rinse Waste Beaker',
      purpose: 'Collect actual rinse water without returning it to stock.',
    }),
  ],
  materials: [
    {
      id: 'water',
      name: 'Prepared Water Blank',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Clear, colorless prepared virtual solution',
      role: 'Solvent',
      purpose: 'Provide a blank, dilution water and electrode rinses.',
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Sample Volume',
      },
      stockQuantity: {
        amount: 150,
        unit: 'mL',
        label: 'Starting Stock',
      },
      safetyNotes: [
        'Do not taste any laboratory sample. Follow teacher-approved handling and waste instructions.',
      ],
    },
    {
      id: 'nacl-solution',
      name: 'Prepared 0.010 M Sodium Chloride',
      formula: 'NaCl(aq)',
      visual: 'water',
      physicalAppearance: 'Clear, colorless prepared virtual solution',
      role: 'Reagent',
      purpose: 'Compare a dilute strong electrolyte.',
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Sample Volume',
      },
      stockQuantity: {
        amount: 100,
        unit: 'mL',
        label: 'Starting Stock',
      },
      safetyNotes: [
        'Do not taste any laboratory sample. Follow teacher-approved handling and waste instructions.',
      ],
    },
    {
      id: 'acetic-acid-dilute',
      name: 'Prepared 0.010 M Acetic Acid',
      formula: 'CH₃COOH(aq)',
      visual: 'water',
      physicalAppearance: 'Clear, colorless prepared virtual solution',
      role: 'Reagent',
      purpose: 'Compare a weak electrolyte without concentrated-acid preparation.',
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Sample Volume',
      },
      stockQuantity: {
        amount: 100,
        unit: 'mL',
        label: 'Starting Stock',
      },
      safetyNotes: [
        'Do not taste any laboratory sample. Follow teacher-approved handling and waste instructions.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'sucrose-solution',
      name: 'Prepared 0.010 M Sugar Solution',
      formula: 'C₁₂H₂₂O₁₁(aq)',
      visual: 'water',
      physicalAppearance: 'Clear, colorless prepared virtual solution',
      role: 'Reagent',
      purpose: 'Compare dissolved molecules with ionic samples.',
      requiredQuantity: {
        amount: 50,
        unit: 'mL',
        label: 'Sample Volume',
      },
      stockQuantity: {
        amount: 100,
        unit: 'mL',
        label: 'Starting Stock',
      },
      safetyNotes: [
        'Do not taste any laboratory sample. Follow teacher-approved handling and waste instructions.',
      ],
    },
  ],
}

/**
 * 12. Reaction of Sodium with Water (Grade 2 Term 2)
 */
export const sodiumWaterToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-sodium-water-012',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft virtual teacher demonstration. Supplied 0.050 g metal and 500 mL water are model quantities, not a safe practical recipe. Real sodium preparation, oil removal, storage and waste are excluded. Reaction rate and surface motion are illustrative; melting and ignition are not predicted. Heat uses an approximate dilute-aqueous reference of −183.3 kJ/mol Na with water-like heat capacity. No official syllabus approval is claimed.',
  tools: [
    resolveToolItem('beaker-1000', {
      name: 'Shielded Reaction Beaker',
      purpose: 'Hold the prepared virtual water sample.',
    }),
    resolveToolItem('safety-shield', { purpose: 'Separate the demonstration from viewers.' }),
    resolveToolItem('tongs', {
      name: 'Dry Tongs',
      purpose: 'Move the prepared virtual metal portion without direct contact.',
    }),
    resolveToolItem('thermometer', { purpose: 'Compare model temperatures.' }),
    resolveToolItem('ph-paper', { purpose: 'Test only after the metal is consumed.' }),
  ],
  materials: [
    {
      id: 'water',
      name: 'Prepared Water',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Clear prepared virtual liquid',
      role: 'Solvent',
      purpose: 'Use only in the approved virtual teacher demonstration.',
      requiredQuantity: {
        amount: 500,
        unit: 'mL',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 500,
        unit: 'mL',
        label: 'Prepared Model Stock',
      },
      safetyNotes: [
        'Teacher-only real handling and reactive-metal waste. Never use water to quench sodium or contaminated paper. No gas ignition test.',
      ],
      hazards: [],
    },
    {
      id: 'sodium-metal',
      name: 'Prepared Virtual Sodium Portion',
      formula: 'Na(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Silvery virtual metal',
      role: 'Reagent',
      purpose: 'Use only in the approved virtual teacher demonstration.',
      requiredQuantity: {
        amount: 0.05,
        unit: 'g',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 0.05,
        unit: 'g',
        label: 'Prepared Model Stock',
      },
      safetyNotes: [
        'Teacher-only real handling and reactive-metal waste. Never use water to quench sodium or contaminated paper. No gas ignition test.',
      ],
      hazards: ['flammable', 'corrosive'],
    },
    {
      id: 'phenolphthalein-indicator',
      name: 'Prepared Indicator',
      formula: 'Indicator solution',
      visual: 'water',
      physicalAppearance: 'Clear prepared virtual liquid',
      role: 'Indicator',
      purpose: 'Use only in the approved virtual teacher demonstration.',
      requiredQuantity: {
        amount: 0.04,
        unit: 'mL',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 0.04,
        unit: 'mL',
        label: 'Prepared Model Stock',
      },
      safetyNotes: [
        'Teacher-only real handling and reactive-metal waste. Never use water to quench sodium or contaminated paper. No gas ignition test.',
      ],
      hazards: ['flammable'],
    },
  ],
}

/**
 * 13. Laboratory Preparation and Fountain Test of Ammonia (Grade 2 Term 2)
 */
export const ammoniaPrepToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-ammonia-prep-013',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft virtual teacher demonstration using the owner-approved vented generator → CaO dryer → dry 250 mL flask → virtual hood arrangement. Supplied model charges are 1.00 g NH₄Cl, 1.00 g Ca(OH)₂ and 1.20 g CaO; they are not a student preparation recipe. Warming, mixed displacement, linear gas/water partition and pressure-driven flow are illustrative, not calibrated kinetics. Residual air remains. Real apparatus, ventilation, glass strength, heating and waste require teacher review. No official syllabus approval is claimed.',
  tools: [
    resolveToolItem('hard-glass-tube', {
      name: 'Secured Generator and CaO Drying Tube',
      purpose: 'Use the supplied virtual charges with a vented gas path.',
    }),
    resolveToolItem('round-bottom-flask', {
      name: 'Secured Dry 250 mL Flask',
      purpose: 'Collect ammonia while displaced air leaves through the virtual hood outlet.',
      safetyNote:
        'A real fountain needs reviewed thick-wall glass and secure supports; pressure differences can break unsuitable glass.',
    }),
    resolveToolItem('gas-delivery-tube', {
      purpose: 'Connect the reviewed virtual gas and water paths.',
    }),
    resolveToolItem('clamp-stand', { purpose: 'Secure the apparatus.' }),
    resolveToolItem('bunsen-burner', {
      purpose: 'Provide controlled virtual warming only during vented collection.',
      safetyNote: 'Stop heating before isolating the flask. Never heat a sealed system.',
    }),
    resolveToolItem('ph-paper', { purpose: 'Classify the final virtual solution.' }),
  ],
  materials: [
    {
      id: 'ammonium-chloride',
      name: 'Prepared Ammonium Chloride Charge',
      formula: 'NH₄Cl(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White prepared virtual solid',
      role: 'Reagent',
      purpose: 'Use the supplied virtual setup only.',
      requiredQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Prepared Model Charge',
      },
      safetyNotes: [
        'Never deliberately inhale or waft ammonia. Use approved extraction and teacher-selected protection. Real charges, heated glass and alkaline waste require specialist review.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'calcium-hydroxide',
      name: 'Prepared Calcium Hydroxide Charge',
      formula: 'Ca(OH)₂(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White prepared virtual solid',
      role: 'Reagent',
      purpose: 'Use the supplied virtual setup only.',
      requiredQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Prepared Model Charge',
      },
      safetyNotes: [
        'Never deliberately inhale or waft ammonia. Use approved extraction and teacher-selected protection. Real charges, heated glass and alkaline waste require specialist review.',
      ],
      hazards: ['corrosive'],
    },
    {
      id: 'calcium-oxide',
      name: 'Prepared Calcium Oxide Dryer',
      formula: 'CaO(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White prepared virtual solid',
      role: 'Reagent',
      purpose: 'Use the supplied virtual setup only.',
      requiredQuantity: {
        amount: 1.2,
        unit: 'g',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 1.2,
        unit: 'g',
        label: 'Prepared Model Charge',
      },
      safetyNotes: [
        'Never deliberately inhale or waft ammonia. Use approved extraction and teacher-selected protection. Real charges, heated glass and alkaline waste require specialist review.',
      ],
      hazards: ['corrosive'],
    },
    {
      id: 'water',
      name: 'Prepared Water Reservoir',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Clear virtual liquid',
      role: 'Solvent',
      purpose: 'Use the supplied virtual setup only.',
      requiredQuantity: {
        amount: 250,
        unit: 'mL',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 250,
        unit: 'mL',
        label: 'Prepared Model Charge',
      },
      safetyNotes: [
        'Never deliberately inhale or waft ammonia. Use approved extraction and teacher-selected protection. Real charges, heated glass and alkaline waste require specialist review.',
      ],
      hazards: [],
    },
    {
      id: 'phenolphthalein-indicator',
      name: 'Prepared Indicator Dose',
      formula: 'Indicator solution',
      visual: 'water',
      physicalAppearance: 'Clear prepared virtual liquid',
      role: 'Indicator',
      purpose: 'Use the supplied virtual setup only.',
      requiredQuantity: {
        amount: 0.04,
        unit: 'mL',
        label: 'Virtual Model Amount',
      },
      stockQuantity: {
        amount: 0.04,
        unit: 'mL',
        label: 'Prepared Model Charge',
      },
      safetyNotes: [
        'Never deliberately inhale or waft ammonia. Use approved extraction and teacher-selected protection. Real charges, heated glass and alkaline waste require specialist review.',
      ],
      hazards: ['flammable'],
    },
  ],
}

/**
 * 14. Catalytic Decomposition of Hydrogen Peroxide (Grade 3 Term 1)
 */
export const catalysisToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-catalysis-014',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft isothermal teaching model at 25 °C and 101.325 kPa. Two prepared 20 mL samples are each 0.5% w/v peroxide; the supplied MnO₂ portion is 0.050 g. Illustrative first-order paths use k = 0.0001 s⁻¹ in both flasks plus 0.0200 s⁻¹ in the catalyst flask. These are not measured rate constants. Stock aging, reaction heat, dissolved oxygen, leaks, powder surface area, filtering and catalyst recovery/composition measurements are not included. Gas syringes vent overflow rather than build pressure. A catalyst changes rate, not theoretical final oxygen yield.',
  tools: [
    resolveToolItem('erlenmeyer-flask', {
      name: 'Two Comparison Flasks',
      purpose: 'Hold equal prepared samples.',
    }),
    resolveToolItem('gas-syringe', {
      name: 'Two 100 mL Gas Syringes',
      purpose: 'Collect actual generated oxygen through the supplied connected paths.',
      specification: '100 mL model capacity; 0.1 mL display resolution',
    }),
    resolveToolItem('gas-delivery-tube', {
      purpose: 'Keep each flask connected to its own freely moving syringe.',
    }),
    resolveToolItem('watch-glass', { purpose: 'Hold the supplied virtual catalyst portion.' }),
  ],
  materials: [
    {
      id: 'hydrogen-peroxide',
      name: 'Prepared 0.5% w/v Hydrogen Peroxide',
      formula: 'H₂O₂(aq)',
      visual: 'water',
      physicalAppearance: 'Clear, colorless prepared solution',
      role: 'Reagent',
      purpose: 'Provide equal finite reactant amounts in both flasks.',
      stockQuantity: {
        amount: 100,
        unit: 'mL',
        label: 'Prepared Stock',
      },
      requiredQuantity: {
        amount: 40,
        unit: 'mL',
        label: 'Two 20 mL Samples',
      },
      safetyNotes: [
        'Do not prepare concentrated peroxide. Follow teacher-reviewed handling and waste instructions.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'manganese-dioxide',
      name: 'Prepared Manganese(IV) Oxide Portion',
      formula: 'MnO₂(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Black solid',
      role: 'Catalyst',
      purpose: 'Accelerate decomposition while remaining in the model flask.',
      stockQuantity: {
        amount: 0.05,
        unit: 'g',
        label: 'Prepared Portion',
      },
      requiredQuantity: {
        amount: 0.05,
        unit: 'g',
        label: 'Catalyst Dose',
      },
      safetyNotes: [
        'Avoid dust exposure. Keep oxygen away from flames and combustible materials. Real handling requires teacher review.',
      ],
      hazards: ['irritant'],
    },
  ],
}

/**
 * 15. Qualitative Analysis and Confirmatory Tests of Acidic Anions (Grade 3 Term 1)
 */
export const anionsToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-anions-015',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft, owner-approved limited scope: chloride and a nitrate comparison only. Two prepared 5 mL, 0.010 M samples are already acidified with 0.010 M nitric acid. Add 0.50 mL of prepared 0.100 M silver nitrate to each. Finite stoichiometric precipitation approximates complete conversion; residual solubility, light darkening, other halides, ammonia confirmation and gas tests are not modeled. A white solid alone is not a unique identification of an unknown ion. Teacher review is required before real laboratory use.',
  tools: [
    resolveToolItem('test-tube', {
      name: 'Two Separate Test Tubes',
      purpose: 'Keep the samples separate.',
    }),
    resolveToolItem('beaker-100', { purpose: 'Hold prepared acidified samples.' }),
    resolveToolItem('dropper', {
      purpose: 'Deliver equal, finite reagent doses without touching the samples.',
    }),
  ],
  materials: [
    {
      id: 'chloride-sample',
      name: 'Prepared 0.010 M Sodium Chloride',
      formula: 'NaCl(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared solution',
      role: 'Reagent',
      purpose: 'Supply chloride ions.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Used in This Activity',
      },
      safetyNotes: [
        'Wear teacher-selected splash protection. Avoid skin contact and eye exposure. Silver nitrate stains; collect silver waste rather than pouring it into a drain.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'nitrate-comparison',
      name: 'Prepared 0.010 M Sodium Nitrate',
      formula: 'NaNO₃(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared solution',
      role: 'Reagent',
      purpose: 'Provide a negative comparison.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Used in This Activity',
      },
      safetyNotes: [
        'Wear teacher-selected splash protection. Avoid skin contact and eye exposure. Silver nitrate stains; collect silver waste rather than pouring it into a drain.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'silver-nitrate',
      name: 'Prepared 0.100 M Silver Nitrate',
      formula: 'AgNO₃(aq)',
      visual: 'water',
      physicalAppearance: 'Clear prepared solution',
      role: 'Reagent',
      purpose: 'Supply silver ions.',
      stockQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Used in This Activity',
      },
      safetyNotes: [
        'Wear teacher-selected splash protection. Avoid skin contact and eye exposure. Silver nitrate stains; collect silver waste rather than pouring it into a drain.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'nitric-acid',
      name: 'Dilute Nitric Acid in Prepared Samples',
      formula: 'HNO₃(aq)',
      visual: 'water',
      physicalAppearance: 'Already mixed into both samples',
      role: 'Reagent',
      purpose: 'Acidify without adding chloride.',
      stockQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Used in This Activity',
      },
      safetyNotes: [
        'Wear teacher-selected splash protection. Avoid skin contact and eye exposure. Silver nitrate stains; collect silver waste rather than pouring it into a drain.',
      ],
      hazards: ['irritant'],
    },
  ],
}

/**
 * 16. Systematic Separation and Confirmation of Basic Radicals (Grade 3 Term 1)
 */
export const cationsToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-cations-016',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft owner-approved matrix: Cu²⁺, Fe²⁺, Fe³⁺ and Al³⁺ with NaOH only. Each prepared 5 mL sample has 0.010 M metal ions (0.005 M Al₂(SO₄)₃ for aluminium). The supplied 1.0 M NaOH dropper contains 1 mL. Limited doses are 0.10 mL for Cu²⁺/Fe²⁺ and 0.15 mL for Fe³⁺/Al³⁺, followed by 0.10 mL excess for each. Finite stoichiometric conversions approximate precipitation and aluminium complex formation. Solubility equilibria, metal-ion hydrolysis, iron(II) air oxidation, ageing, competing ligands and ammonia tests are not included. Colors alone do not uniquely identify unknown ions. All practical content requires teacher review.',
  tools: [
    resolveToolItem('test-tube', {
      name: 'Four Separate Test Tubes',
      purpose: 'Keep each metal sample separate.',
    }),
    resolveToolItem('beaker-100', {
      name: 'Four Prepared Sample Stocks',
      purpose: 'Hold the supplied samples.',
    }),
    resolveToolItem('dropper', { purpose: 'Deliver the limited and excess NaOH doses.' }),
  ],
  materials: [
    {
      id: 'copper-sample',
      name: 'Prepared Copper(II) Sulfate',
      formula: 'CuSO₄(aq)',
      visual: 'water',
      physicalAppearance: 'Blue solution',
      role: 'Reagent',
      purpose: 'Supply the named metal ions.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Activity Amount',
      },
      safetyNotes: [
        'Avoid skin and eye exposure. NaOH can cause burns. Use teacher-selected splash protection and suitable gloves when required. Collect all metal-containing mixtures for approved chemical waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'iron-ii-sample',
      name: 'Prepared Iron(II) Sulfate',
      formula: 'FeSO₄(aq)',
      visual: 'water',
      physicalAppearance: 'Pale green solution',
      role: 'Reagent',
      purpose: 'Supply the named metal ions.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Activity Amount',
      },
      safetyNotes: [
        'Avoid skin and eye exposure. NaOH can cause burns. Use teacher-selected splash protection and suitable gloves when required. Collect all metal-containing mixtures for approved chemical waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'iron-iii-sample',
      name: 'Prepared Iron(III) Chloride',
      formula: 'FeCl₃(aq)',
      visual: 'water',
      physicalAppearance: 'Yellow solution',
      role: 'Reagent',
      purpose: 'Supply the named metal ions.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Activity Amount',
      },
      safetyNotes: [
        'Avoid skin and eye exposure. NaOH can cause burns. Use teacher-selected splash protection and suitable gloves when required. Collect all metal-containing mixtures for approved chemical waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'aluminium-sample',
      name: 'Prepared Aluminium Sulfate',
      formula: 'Al₂(SO₄)₃(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless solution',
      role: 'Reagent',
      purpose: 'Supply the named metal ions.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Activity Amount',
      },
      safetyNotes: [
        'Avoid skin and eye exposure. NaOH can cause burns. Use teacher-selected splash protection and suitable gloves when required. Collect all metal-containing mixtures for approved chemical waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'naoh',
      name: 'Prepared 1.0 M Sodium Hydroxide',
      formula: 'NaOH(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless solution',
      role: 'Reagent',
      purpose: 'Supply hydroxide ions.',
      stockQuantity: {
        amount: 1,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 0.9,
        unit: 'mL',
        label: 'Activity Amount',
      },
      safetyNotes: [
        'Avoid skin and eye exposure. NaOH can cause burns. Use teacher-selected splash protection and suitable gloves when required. Collect all metal-containing mixtures for approved chemical waste disposal.',
      ],
      hazards: ['corrosive'],
    },
  ],
}

/**
 * 17. Quantitative Neutralization Titration (Grade 3 Term 1)
 */
export const volumetricTitrationToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-volumetric-titration-017',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'Draft single-trial teaching activity: prepared 25.00 mL, 0.0500 M Na₂CO₃, an initially 45 mL primed HCl burette, and 0.04 mL aqueous methyl-orange model trace. The hidden acid input is 0.100 M; the student estimate uses actual recorded delivered volume and the 2:1 ratio. Ideal dilute carbonate speciation at 25 °C uses Ka₁ = 4.5×10⁻⁷, Ka₂ = 4.7×10⁻¹¹ and Kw = 10⁻¹⁴, with actual total inorganic carbon and alkalinity. Dissolved CO₂ leaves the swirled open flask at an illustrative first-order 0.001 s⁻¹; it is counted in the released-gas ledger. Ionic activities, atmospheric CO₂ uptake, temperature effects, standard preparation, drying, pipetting, boiling to remove CO₂ and concordant repeat trials are not simulated. The pH display is a calculated teaching aid, not a meter measurement. The orange endpoint near model pH 4.0 is not exact equivalence or certified standardization. Teacher review is required.',
  tools: [
    resolveToolItem('beaker-100', { purpose: 'Hold the already measured carbonate aliquot.' }),
    resolveToolItem('erlenmeyer-flask', { purpose: 'Swirl and react carbonate with acid.' }),
    resolveToolItem('burette', {
      purpose: 'Deliver HCl through the primed stopcock and read the meniscus.',
      specification: '50 mL model; 0.1 mL marks, estimates to 0.05 mL',
    }),
    resolveToolItem('dropper', { purpose: 'Add the supplied aqueous methyl orange trace.' }),
  ],
  materials: [
    {
      id: 'carbonate',
      name: 'Prepared 0.0500 M Sodium Carbonate',
      formula: 'Na₂CO₃(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless solution',
      role: 'Reagent',
      purpose: 'Supply a known carbonate amount.',
      stockQuantity: {
        amount: 25,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 25,
        unit: 'mL',
        label: 'Nominal Activity Amount',
        description: 'Prepared virtual input.',
      },
      safetyNotes: [
        'Use prepared dilute virtual solutions. Avoid skin and eye contact, use teacher-selected splash protection and follow approved chemical waste instructions.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'hcl',
      name: 'Prepared Hydrochloric Acid',
      formula: 'HCl(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless solution',
      role: 'Reagent',
      purpose: 'Titrate the carbonate; determine an estimate from recorded volume.',
      stockQuantity: {
        amount: 45,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 25,
        unit: 'mL',
        label: 'Nominal Activity Amount',
        description: 'Actual delivered acid volume comes from your readings.',
      },
      safetyNotes: [
        'Use prepared dilute virtual solutions. Avoid skin and eye contact, use teacher-selected splash protection and follow approved chemical waste instructions.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'methyl-orange',
      name: 'Aqueous Methyl Orange Model Trace',
      formula: 'C₁₄H₁₄N₃NaO₃S',
      visual: 'water',
      physicalAppearance: 'Prepared indicator solution',
      role: 'Indicator',
      purpose: 'Show yellow above pH 4.4, orange in the transition, and red below pH 3.1.',
      stockQuantity: {
        amount: 0.5,
        unit: 'mL',
        label: 'Prepared Amount',
      },
      requiredQuantity: {
        amount: 0.04,
        unit: 'mL',
        label: 'Nominal Activity Amount',
        description: 'Prepared virtual input.',
      },
      safetyNotes: [
        'Use prepared dilute virtual solutions. Avoid skin and eye contact, use teacher-selected splash protection and follow approved chemical waste instructions.',
      ],
      hazards: ['irritant'],
    },
  ],
}

/**
 * 18. Effect of Concentration on Reversible Chemical Equilibrium (Grade 3 Term 1)
 */
export const equilibriumToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-equilibrium-018',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'This ideal 1:1 model uses K = 113 L/mol at 20 °C as an illustrative value. It omits higher complexes, competing ions, hydrolysis and activity effects. The color is qualitative and the displayed concentration is calculated. Teacher review is required for any practical work.',
  tools: [
    resolveToolItem('beaker-100', {
      purpose: 'Keep the prepared portions separate and compare color in the sample beaker.',
    }),
    resolveToolItem('graduated-cylinder', {
      purpose: 'Hold the prepared water portion for diluting the sample.',
    }),
  ],
  materials: [
    {
      id: 'iron-three',
      name: 'Prepared Iron(III) Solution',
      formula: 'FeCl₃(aq)',
      visual: 'water',
      physicalAppearance: 'Pale yellow',
      role: 'Reagent',
      purpose: 'Supply Fe³⁺ ions in the starting sample and the later addition.',
      stockQuantity: {
        amount: 15,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 15,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual portions. Avoid exposure and follow teacher-approved waste instructions for real materials.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'thiocyanate',
      name: 'Prepared Thiocyanate Solution',
      formula: 'KSCN(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless',
      role: 'Reagent',
      purpose: 'Supply SCN⁻ ions for the red complex.',
      stockQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual portions. Avoid exposure and follow teacher-approved waste instructions for real materials.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'dilution-water',
      name: 'Water',
      formula: 'H₂O(l)',
      visual: 'water',
      physicalAppearance: 'Colorless',
      role: 'Reagent',
      purpose: 'Dilute the same mixture in the model.',
      stockQuantity: {
        amount: 25,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 25,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual portions. Avoid exposure and follow teacher-approved waste instructions for real materials.',
      ],
      hazards: ['irritant'],
    },
  ],
}

/**
 * 19. Construction and Voltage Measurement of Daniell Galvanic Cell (Grade 3 Term 2)
 */
export const daniellCellToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-daniell-cell-019',
  reviewStatus: 'draft',
  measurementDisclaimer:
    "The model uses the Nernst equation at 25 °C with concentrations as approximate activities. The resistance and visible deposit size are illustrative. The ideal meter draws no current. Loaded transfer uses Faraday's relation and finite zinc, copper ions and bridge ions. Junction potential and detailed electrode kinetics are omitted.",
  tools: [
    resolveToolItem('beaker-100', {
      purpose: 'Hold the separate half-cell solutions.',
    }),
    resolveToolItem('voltmeter', {
      purpose: 'Compare the signed model voltage.',
    }),
    resolveToolItem('test-tube', {
      purpose: 'Hold the virtual salt bridge inventory.',
    }),
    resolveToolItem('connecting-wires', {
      purpose: 'Connect the two electrodes to the meter or model load.',
    }),
  ],
  materials: [
    {
      id: 'zinc-sulfate',
      name: 'Prepared Zinc Sulfate',
      formula: 'ZnSO₄(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless',
      role: 'Reagent',
      purpose: 'Supply ions to the zinc half-cell.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual supplies. In real work avoid splash exposure and collect copper and zinc solutions for approved waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'copper-sulfate',
      name: 'Prepared Copper Sulfate',
      formula: 'CuSO₄(aq)',
      visual: 'water',
      physicalAppearance: 'Blue solution',
      role: 'Reagent',
      purpose: 'Supply copper ions to the copper half-cell.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual supplies. In real work avoid splash exposure and collect copper and zinc solutions for approved waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'salt-bridge',
      name: 'Prepared Potassium Nitrate Bridge',
      formula: 'KNO₃(aq)',
      visual: 'water',
      physicalAppearance: 'Colorless',
      role: 'Reagent',
      purpose: 'Carry charge between the half-cells.',
      stockQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 5,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual supplies. In real work avoid splash exposure and collect copper and zinc solutions for approved waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'zinc',
      name: 'Zinc Electrode',
      formula: 'Zn(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Silver gray',
      role: 'Reagent',
      purpose: 'Supply zinc that can oxidize under load.',
      stockQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual supplies. In real work avoid splash exposure and collect copper and zinc solutions for approved waste disposal.',
      ],
      hazards: ['irritant'],
    },
    {
      id: 'copper',
      name: 'Copper Electrode',
      formula: 'Cu(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Red brown',
      role: 'Reagent',
      purpose: 'Provide a surface for copper deposition.',
      stockQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 1,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual supplies. In real work avoid splash exposure and collect copper and zinc solutions for approved waste disposal.',
      ],
      hazards: ['irritant'],
    },
  ],
}

/**
 * 20. Electrolytic Decomposition of Aqueous Copper Sulfate (Grade 3 Term 2)
 */
export const electrolysisToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-electrolysis-020',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'A fixed virtual charge rate drives one selected chloride model. Actual products depend on electrode material, solution conditions and competing reactions. The model omits oxygen evolution, redissolution and electrode wear. It provides no real operating settings or gas collection. Teacher review is required.',
  tools: [
    resolveToolItem('beaker-100', {
      purpose: 'Hold the prepared virtual electrolyte in the model cell.',
    }),
    resolveToolItem('carbon-electrodes', {
      purpose: 'Provide two graphite electrode surfaces in the model.',
    }),
    resolveToolItem('dc-power-supply', {
      purpose: "Control the model's direction and power state.",
    }),
    resolveToolItem('connecting-wires', {
      purpose: 'Show which side is positive and which is negative.',
    }),
  ],
  materials: [
    {
      id: 'virtual-copper-chloride',
      name: 'Prepared Virtual Copper(II) Chloride',
      formula: 'CuCl₂(aq)',
      visual: 'water',
      physicalAppearance: 'Blue-green model solution',
      role: 'Reagent',
      purpose: 'Supply the ions already prepared in the virtual cell.',
      stockQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 20,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Virtual demonstration only. Chlorine is toxic to breathe. This model requires virtual extraction and goggles, and keeps every gas amount in the extraction record.',
      ],
      hazards: ['toxic-gas', 'irritant'],
    },
  ],
}

/**
 * 21. Qualitative Detection of Carbon and Hydrogen in Organic Compounds (Grade 3 Term 2)
 */
export const organicDetectionToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-organic-detection-021',
  reviewStatus: 'draft',
  measurementDisclaimer:
    'This qualitative virtual model uses dry sucrose as a known carbon and hydrogen source. It represents partial oxidation with finite CuO, a separate dry water test and a wet carbon dioxide test. Heater time, temperature and color changes are illustrative. It assumes no outside moisture or carbon dioxide. It does not establish the identity of unknown matter or prove all organic compounds contain hydrogen.',
  tools: [
    resolveToolItem('hard-glass-tube', {
      purpose: 'Hold the known sample in the protected virtual heater.',
    }),
    resolveToolItem('clamp-stand', {
      purpose: 'Support the prepared model assembly.',
    }),
    resolveToolItem('test-tube', {
      purpose: 'Hold separate dry and limewater tests.',
    }),
    resolveToolItem('gas-delivery-tube', {
      purpose: 'Show the virtual path from the sample through the dry test to limewater.',
    }),
    resolveToolItem('beaker-100', {
      purpose: 'Hold the prepared virtual limewater.',
    }),
  ],
  materials: [
    {
      id: 'known-sample',
      name: 'Prepared Sucrose Portion',
      formula: 'C₁₂H₂₂O₁₁(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid',
      role: 'Reagent',
      purpose: 'Supply the chosen carbon and hydrogen in the model.',
      stockQuantity: {
        amount: 0.00685,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 0.00685,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual apparatus. Hot glass and copper-containing reagents require teacher-reviewed handling and waste collection in real work.',
      ],
      hazards: ['hot-surface', 'irritant'],
    },
    {
      id: 'oxidizer',
      name: 'Copper(II) Oxide',
      formula: 'CuO(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'Black solid',
      role: 'Reagent',
      purpose: 'Supply oxygen for partial conversion in the virtual model.',
      stockQuantity: {
        amount: 0.01909,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 0.01909,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual apparatus. Hot glass and copper-containing reagents require teacher-reviewed handling and waste collection in real work.',
      ],
      hazards: ['hot-surface', 'irritant'],
    },
    {
      id: 'dry-water-test',
      name: 'Dry Copper(II) Sulfate',
      formula: 'CuSO₄(s)',
      visual: 'sodium-chloride',
      physicalAppearance: 'White solid',
      role: 'Reagent',
      purpose: 'Show blue hydrated copper sulfate when water reaches it.',
      stockQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 0.01,
        unit: 'g',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual apparatus. Hot glass and copper-containing reagents require teacher-reviewed handling and waste collection in real work.',
      ],
      hazards: ['hot-surface', 'irritant'],
    },
    {
      id: 'limewater',
      name: 'Prepared Virtual Limewater',
      formula: 'Ca(OH)₂(aq)',
      visual: 'water',
      physicalAppearance: 'Clear solution',
      role: 'Reagent',
      purpose: 'Show a white calcium carbonate cloud when carbon dioxide reacts.',
      stockQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      requiredQuantity: {
        amount: 10,
        unit: 'mL',
        label: 'Virtual Model Input',
      },
      safetyNotes: [
        'Use the prepared virtual apparatus. Hot glass and copper-containing reagents require teacher-reviewed handling and waste collection in real work.',
      ],
      hazards: ['hot-surface', 'irritant'],
    },
  ],
}

/**
 * 22. Laboratory Preparation and Properties of Ethene Gas (Grade 3 Term 2)
 */
export const ethylenePrepToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-ethylene-prep-022',
  reviewStatus: 'draft',
  tools: [
    resolveToolItem('round-bottom-flask', {
      name: 'Distillation Generating Flask with Thermometer',
      purpose: 'Contains ethanol and concentrated H₂SO₄ heated precisely at 180°C.',
      specification: '250 mL Two-Neck Flask with 0–250°C Thermometer',
      safetyNote:
        'Maintain temperature strictly between 170°C and 180°C to avoid ether formation at 140°C.',
    }),
    resolveToolItem('wash-bottle', {
      name: 'Gas Washing Bottle',
      purpose: 'Absorbs acidic sulfur dioxide and carbon dioxide impurities from ethene stream.',
      specification: '250 mL Glass Wash Bottle',
    }),
    resolveToolItem('gas-delivery-tube', {
      name: 'Pneumatic Trough & Gas Collection Jars',
      purpose: 'Collects ethene gas over water by downward displacement.',
      specification: 'Beehive Shelf with 250 mL Gas Jars',
    }),
  ],
  materials: [
    {
      id: 'ethanol-prep',
      name: 'Absolute Ethanol',
      formula: 'C₂H₅OH',
      visual: 'water',
      physicalAppearance: 'Clear, colorless, volatile liquid with characteristic alcohol odor',
      role: 'Reagent',
      purpose: 'Dehydrated by concentrated acid to generate ethene gas.',
      stockQuantity: { amount: 250, unit: 'mL', label: 'Absolute Alcohol' },
      requiredQuantity: { amount: 30, unit: 'mL', label: 'Flask Charge' },
      safetyNotes: ['Highly flammable liquid. Keep away from ignition sources.'],
    },
    {
      id: 'conc-h2so4-prep',
      name: 'Concentrated Sulfuric Acid',
      formula: 'H₂SO₄',
      visual: 'water',
      physicalAppearance: 'Dense, oily, colorless liquid (98% w/w)',
      role: 'Catalyst',
      purpose: 'Dehydrating agent that removes elements of water from ethanol at 180°C.',
      stockQuantity: { amount: 250, unit: 'mL', label: 'Concentrated Acid' },
      requiredQuantity: { amount: 60, unit: 'mL', label: 'Flask Charge' },
      safetyNotes: [
        'Extremely corrosive; causes severe skin burns and eye damage. Add acid slowly to alcohol with cooling.',
      ],
    },
    {
      id: 'bromine-water',
      name: 'Bromine Water in Carbon Tetrachloride',
      formula: 'Br₂',
      visual: 'water',
      physicalAppearance: 'Reddish-brown non-polar solution',
      role: 'Reagent',
      purpose: 'Decolorizes completely as bromine adds across the unsaturated C=C double bond.',
      stockQuantity: { amount: 50, unit: 'mL', label: 'Bromine Solution' },
      requiredQuantity: { amount: 5, unit: 'mL', label: 'Test Jar' },
      safetyNotes: ['Toxic and corrosive vapors; perform test strictly in a fume hood.'],
    },
  ],
}

/**
 * 23. Synthesis and Odor Detection of an Ester (Grade 3 Term 2)
 */
export const esterificationToolsAndMaterials: ExperimentToolsAndMaterialsData = {
  experimentId: 'exp-esterification-023',
  reviewStatus: 'draft',
  tools: [
    resolveToolItem('water-bath', {
      name: 'Indirect Electric Water Bath',
      purpose: 'Safely heats flammable alcohol and acid mixture without an open burner flame.',
      specification: 'Constant-Temperature Laboratory Water Bath',
      safetyNote: 'Never use an open flame to heat alcohol mixtures.',
    }),
    resolveToolItem('test-tube', {
      name: 'Reaction Test Tube with Beaker',
      purpose:
        'Hosts esterification condensation, then decants into sodium carbonate for odor inspection.',
      specification: '25 × 150 mm Hard Glass Tube and 250 mL Beaker',
    }),
    resolveToolItem('dropper', {
      name: 'Pasteur Pipette Droppers',
      purpose: 'Adds concentrated sulfuric acid catalyst dropwise.',
      specification: 'Glass Droppers',
    }),
  ],
  materials: [
    {
      id: 'glacial-acetic-acid',
      name: 'Glacial Acetic Acid',
      formula: 'CH₃COOH',
      visual: 'water',
      physicalAppearance: 'Clear, colorless liquid with pungent, penetrating vinegar odor',
      role: 'Reagent',
      purpose: 'Carboxylic acid reactant that condenses with ethanol to form ethyl acetate.',
      stockQuantity: { amount: 100, unit: 'mL', label: 'Glacial Acid' },
      requiredQuantity: { amount: 3, unit: 'mL', label: 'Reaction Tube' },
      safetyNotes: ['Corrosive and combustible liquid; produces strongly irritating vapors.'],
    },
    {
      id: 'ethanol-ester',
      name: 'Absolute Ethanol',
      formula: 'C₂H₅OH',
      visual: 'water',
      physicalAppearance: 'Clear, colorless, volatile liquid',
      role: 'Reagent',
      purpose: 'Alcohol reactant providing the ethyl group of the ester product.',
      stockQuantity: { amount: 100, unit: 'mL', label: 'Absolute Ethanol' },
      requiredQuantity: { amount: 3, unit: 'mL', label: 'Reaction Tube' },
      safetyNotes: ['Highly flammable liquid and vapor.'],
    },
    {
      id: 'conc-h2so4-ester',
      name: 'Concentrated Sulfuric Acid',
      formula: 'H₂SO₄',
      visual: 'water',
      physicalAppearance: 'Dense, oily liquid',
      role: 'Catalyst',
      purpose:
        'Catalyzes esterification and absorbs water of condensation to shift equilibrium forward.',
      stockQuantity: { amount: 50, unit: 'mL', label: 'Catalyst Bottle' },
      requiredQuantity: { amount: 1, unit: 'mL', label: 'Catalytic Drops' },
      safetyNotes: ['Causes severe chemical burns. Handle with extreme care.'],
    },
    {
      id: 'na2co3-quench',
      name: 'Sodium Carbonate Solution',
      formula: 'Na₂CO₃',
      visual: 'water',
      physicalAppearance: 'Clear aqueous quenching solution (1.0 M)',
      role: 'Reagent',
      purpose:
        'Neutralizes excess unreacted acetic and sulfuric acids so the fruity ester smell is pure.',
      stockQuantity: { amount: 250, unit: 'mL', label: 'Quench Solution' },
      requiredQuantity: { amount: 25, unit: 'mL', label: 'Quench Beaker' },
      safetyNotes: ['Releases harmless carbon dioxide effervescence upon acid addition.'],
    },
  ],
}

/** Complete catalog of tools and materials for all 23 Egyptian curriculum experiments. */
export const experimentToolsAndMaterialsCatalog: readonly ExperimentToolsAndMaterialsData[] = [
  saltDissolutionToolsAndMaterials,
  liquidVolumeToolsAndMaterials,
  phIndicatorsToolsAndMaterials,
  colloidsToolsAndMaterials,
  titrationToolsAndMaterials,
  heatDissolutionToolsAndMaterials,
  heatNeutralizationToolsAndMaterials,
  flameTestsToolsAndMaterials,
  oxidesToolsAndMaterials,
  halogenDisplacementToolsAndMaterials,
  conductivityToolsAndMaterials,
  sodiumWaterToolsAndMaterials,
  ammoniaPrepToolsAndMaterials,
  catalysisToolsAndMaterials,
  anionsToolsAndMaterials,
  cationsToolsAndMaterials,
  volumetricTitrationToolsAndMaterials,
  equilibriumToolsAndMaterials,
  daniellCellToolsAndMaterials,
  electrolysisToolsAndMaterials,
  organicDetectionToolsAndMaterials,
  ethylenePrepToolsAndMaterials,
  esterificationToolsAndMaterials,
]

/**
 * Returns structured tools and materials data for an experiment if available.
 */
export function getExperimentToolsAndMaterials(
  experimentId: string,
): ExperimentToolsAndMaterialsData | undefined {
  return experimentToolsAndMaterialsCatalog.find((item) => item.experimentId === experimentId)
}
