export type PPEView = 'student' | 'equipment'
export type PPEViewCommand = { action: 'left' | 'right' | 'reset'; revision: number }

export const ppeViews = {
  student: {
    label: 'On a Student',
    model: '/models/safety/ppe-student.glb',
    poster: '/models/safety/ppe-student.webp',
    description:
      'Illustrative student wearing a lab coat, splash goggles, protective gloves and closed shoes, with hair kept clear.',
  },
  equipment: {
    label: 'Equipment',
    model: '/models/safety/ppe-equipment.glb',
    poster: '/models/safety/ppe-equipment.webp',
    description:
      'Lab coat, splash goggles, protective gloves, closed shoes and a hair tie shown separately.',
  },
} as const
