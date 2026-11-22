import { useSyncExternalStore } from 'react'

const storageKey = 'stem_virtual_lab_experiment_favorites_v1'
const emptyFavorites: readonly string[] = []
const listeners = new Set<() => void>()

function parseFavorites(value: string | null): readonly string[] {
  try {
    const saved: unknown = value === null ? null : JSON.parse(value)
    if (Array.isArray(saved)) {
      return [
        ...new Set(saved.filter((id): id is string => typeof id === 'string' && id.length > 0)),
      ]
    }
  } catch {
    // A damaged entry should open as an empty list.
  }
  return emptyFavorites
}

let favorites = emptyFavorites
if (typeof window !== 'undefined') {
  try {
    favorites = parseFavorites(window.localStorage.getItem(storageKey))
  } catch {
    // Keep favorites in memory if browser storage is unavailable.
  }
  window.addEventListener('storage', syncFavorites)
}

function publishFavorites(next: readonly string[]) {
  favorites = next
  listeners.forEach((listener) => listener())
}

function syncFavorites(event: StorageEvent) {
  if (event.key === storageKey) publishFavorites(parseFavorites(event.newValue))
  if (event.key === null) publishFavorites(emptyFavorites)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function toggleExperimentFavorite(id: string) {
  const next = favorites.includes(id)
    ? favorites.filter((favoriteId) => favoriteId !== id)
    : [...favorites, id]
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    // The list can still be used until the page is closed.
  }
  publishFavorites(next)
}

export function useExperimentFavorites() {
  return useSyncExternalStore(
    subscribe,
    () => favorites,
    () => emptyFavorites,
  )
}

export function useIsExperimentFavorite(id: string) {
  return useSyncExternalStore(
    subscribe,
    () => favorites.includes(id),
    () => false,
  )
}
