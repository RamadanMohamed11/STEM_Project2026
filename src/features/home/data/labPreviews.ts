/** Screenshots from the working salt demo, captured through its UI. See docs/HOME_VISUALS.md. */
export const labPreviews = [
  {
    id: 'lab',
    label: 'Lab',
    alt: 'The virtual lab bench with a beaker, graduated cylinder, water bottle and digital balance.',
    caption: 'Explore the bench in the 3D lab.',
  },
  {
    id: 'tools',
    label: 'Tools',
    alt: 'The lab inventory beside the bench, with glassware and measuring tools to choose from.',
    caption: 'Choose tools from the lab inventory.',
  },
  {
    id: 'measurements',
    label: 'Measurements',
    alt: 'Live measurements in the salt demo showing 100 mL of water in the graduated cylinder.',
    caption: 'Check your measurements as you work.',
  },
] as const

export type LabPreviewId = (typeof labPreviews)[number]['id']
