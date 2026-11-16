import { createServer as createViteServer } from 'vite'
import { fileURLToPath } from 'node:url'

const ssrCacheDir = fileURLToPath(new URL('../../node_modules/.vite-ssr-tests', import.meta.url))

// SSR route tests don't need concurrent browser dependency scanning/prebundling.
export function createServer(options) {
  return createViteServer({
    ...options,
    // SSR's noDiscovery config has a different optimizer hash. Sharing the browser's
    // .vite directory invalidates lazy chunks in an already-open dev tab (504).
    cacheDir: options?.cacheDir ?? ssrCacheDir,
    optimizeDeps: { ...options?.optimizeDeps, noDiscovery: true, include: [] },
  })
}
