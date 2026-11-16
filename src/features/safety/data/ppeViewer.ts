import { ppeGuide, type PPEItem } from './safetyContent.ts'

export type PPEView = 'student' | 'equipment'
export type PPEViewCommand = { action: 'left' | 'right' | 'reset'; revision: number }
export type PPEItemId = 'lab-coat' | 'goggles' | 'gloves' | 'shoes' | 'hair-clothing'

interface PPECameraPose {
  readonly azimuth: number
  readonly targetX: number
  readonly targetY: number
  readonly distance: number
}

export interface PPEHotspotConfig {
  id: PPEItemId
  number: number
  shortLabel: string
  studentAnchor: readonly [number, number, number]
  equipmentAnchor: readonly [number, number, number]
  posterStudentPos: { readonly leftPct: number; readonly topPct: number }
  posterEquipmentPos: { readonly leftPct: number; readonly topPct: number }
  studentCamera: PPECameraPose
  equipmentCamera: PPECameraPose
}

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

export const ppeHotspots: readonly PPEHotspotConfig[] = [
  {
    id: 'goggles',
    number: 1,
    shortLabel: 'Goggles',
    studentAnchor: [-0.08, 1.64, 0.21],
    equipmentAnchor: [0.43, 1.49, 0.21],
    posterStudentPos: { leftPct: 43.1, topPct: 19.8 },
    posterEquipmentPos: { leftPct: 70.9, topPct: 27 },
    studentCamera: { azimuth: 0.16, targetX: 0, targetY: 1.52, distance: 1.85 },
    equipmentCamera: { azimuth: 0.2, targetX: 0.43, targetY: 1.49, distance: 1.8 },
  },
  {
    id: 'lab-coat',
    number: 2,
    shortLabel: 'Lab Coat',
    studentAnchor: [-0.14, 1.13, 0.21],
    equipmentAnchor: [-0.37, 1.13, 0.14],
    posterStudentPos: { leftPct: 39.3, topPct: 41.9 },
    posterEquipmentPos: { leftPct: 29.4, topPct: 41 },
    studentCamera: { azimuth: -0.22, targetX: 0, targetY: 1.1, distance: 2.4 },
    equipmentCamera: { azimuth: -0.18, targetX: -0.37, targetY: 1.13, distance: 2.6 },
  },
  {
    id: 'gloves',
    number: 3,
    shortLabel: 'Gloves',
    studentAnchor: [0.21, 1.4, 0.36],
    equipmentAnchor: [0.42, 0.91, 0.12],
    posterStudentPos: { leftPct: 56.7, topPct: 31.8 },
    posterEquipmentPos: { leftPct: 72, topPct: 51.8 },
    studentCamera: { azimuth: 0.36, targetX: 0.12, targetY: 1.3, distance: 1.85 },
    equipmentCamera: { azimuth: 0.22, targetX: 0.42, targetY: 0.91, distance: 1.4 },
  },
  {
    id: 'shoes',
    number: 4,
    shortLabel: 'Shoes',
    studentAnchor: [0.1, 0.06, 0.17],
    equipmentAnchor: [-0.35, 0.36, 0.15],
    posterStudentPos: { leftPct: 53, topPct: 89.7 },
    posterEquipmentPos: { leftPct: 29.8, topPct: 75.2 },
    studentCamera: { azimuth: -0.18, targetX: 0, targetY: 0.22, distance: 1.7 },
    equipmentCamera: { azimuth: -0.16, targetX: -0.35, targetY: 0.36, distance: 1.45 },
  },
  {
    id: 'hair-clothing',
    number: 5,
    shortLabel: 'Hair & Tie',
    studentAnchor: [0.05, 1.78, -0.05],
    equipmentAnchor: [0.42, 0.42, 0.06],
    posterStudentPos: { leftPct: 53.3, topPct: 12.4 },
    posterEquipmentPos: { leftPct: 72.4, topPct: 73.2 },
    // Turn cleanly toward the back so the tied-back bun and hair tie are clearly visible.
    studentCamera: { azimuth: 2.55, targetX: 0, targetY: 1.66, distance: 1.55 },
    equipmentCamera: { azimuth: 0.16, targetX: 0.42, targetY: 0.42, distance: 1.1 },
  },
]

const ppeGuideById = new Map<string, PPEItem>(ppeGuide.map((item) => [item.id, item]))
const ppeHotspotById = new Map<PPEItemId, PPEHotspotConfig>(
  ppeHotspots.map((hotspot) => [hotspot.id, hotspot]),
)

export function getPPEHotspot(id: PPEItemId): PPEHotspotConfig {
  const hotspot = ppeHotspotById.get(id)
  if (!hotspot) throw new Error(`Unknown PPE hotspot: ${id}`)
  return hotspot
}

export function getPPEGuideItem(id: PPEItemId): PPEItem {
  const item = ppeGuideById.get(id)
  if (!item) throw new Error(`Missing PPE guide content for: ${id}`)
  return item
}

export function getNextPPEItemId(current: PPEItemId | null, direction: 1 | -1): PPEItemId {
  if (!current) return direction === 1 ? ppeHotspots[0].id : ppeHotspots[ppeHotspots.length - 1].id
  const index = ppeHotspots.findIndex((item) => item.id === current)
  const nextIndex = (index + direction + ppeHotspots.length) % ppeHotspots.length
  return ppeHotspots[nextIndex].id
}

export function getPPEItemForMeshName(meshName: string): PPEItemId | null {
  if (!meshName) return null
  if (meshName.startsWith('ppe_coat')) return 'lab-coat'
  if (meshName.startsWith('ppe_goggles')) return 'goggles'
  if (meshName.startsWith('ppe_gloves')) return 'gloves'
  if (meshName.startsWith('ppe_shoes')) return 'shoes'
  if (
    meshName.startsWith('ppe_hair_tie') ||
    meshName.includes('tied hair bun') ||
    meshName.includes('tied_hair_bun') ||
    meshName.includes('prepared hair') ||
    meshName.includes('prepared_hair')
  ) {
    return 'hair-clothing'
  }
  return null
}
