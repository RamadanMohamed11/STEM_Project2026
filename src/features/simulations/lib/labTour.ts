export const LAB_CAMERA_ADJUSTED = 'lab-camera-adjusted'

const storageKey = 'stem-virtual-lab:tour:v1'
let dismissedThisVisit = false

export function hasDismissedLabTour() {
  if (dismissedThisVisit) return true
  try {
    return window.localStorage.getItem(storageKey) === 'dismissed'
  } catch {
    return false
  }
}

export function dismissLabTour() {
  dismissedThisVisit = true
  try {
    window.localStorage.setItem(storageKey, 'dismissed')
  } catch {
    // The choice still applies for this visit when storage is unavailable.
  }
}
