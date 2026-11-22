import type { CoreExperimentDefinition } from '../engine/core/index.ts'

// Neutral bridge: scene actions do not import the persistence coordinator/stores again.
const listeners = new Set<() => void>()
export function notifyLabSessionReset() {
  for (const listener of listeners) listener()
}
export function subscribeLabSessionReset(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

let saltHydrationDepth = 0
const saltHydratedListeners = new Set<() => void>()

export function hydrateSaltSession(action: () => void) {
  saltHydrationDepth++
  try {
    action()
  } finally {
    if (--saltHydrationDepth === 0)
      for (const listener of saltHydratedListeners) listener()
  }
}

export const isHydratingSaltSession = () => saltHydrationDepth > 0
export function subscribeSaltSessionHydrated(listener: () => void) {
  saltHydratedListeners.add(listener)
  return () => saltHydratedListeners.delete(listener)
}

interface BenchMilestone {
  core: CoreExperimentDefinition
  steps: number
  completed: boolean
  kind: 'validated' | 'reset'
}

const benchMilestoneListeners = new Set<(milestone: BenchMilestone) => void>()

export function publishBenchMilestone(milestone: BenchMilestone) {
  for (const listener of benchMilestoneListeners) listener(milestone)
}

export function subscribeBenchMilestone(listener: (milestone: BenchMilestone) => void) {
  benchMilestoneListeners.add(listener)
  return () => benchMilestoneListeners.delete(listener)
}
