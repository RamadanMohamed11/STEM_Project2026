import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from './helpers/routeTestServer.mjs'

test('SSR test imports leave the running browser dependency cache untouched', async () => {
  const { readFile } = await import('node:fs/promises')
  const browserMetadata = new URL('../node_modules/.vite/deps/_metadata.json', import.meta.url)
  const before = await readFile(browserMetadata).catch(() => null)
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    assert.notEqual(
      server.config.cacheDir.replaceAll('\\', '/'),
      fileURLToPath(new URL('../node_modules/.vite', import.meta.url))
        .replace(/[\\/]$/, '')
        .replaceAll('\\', '/'),
    )
    await server.ssrLoadModule('/src/features/safety/components/SafetyPPEViewer.tsx')
    const after = await readFile(browserMetadata).catch(() => null)
    assert.deepEqual(after, before, 'SSR optimization must not replace live browser metadata')
  } finally {
    await server.close()
  }
})
