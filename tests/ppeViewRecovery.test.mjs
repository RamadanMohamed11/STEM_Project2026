import assert from 'node:assert/strict'
import test from 'node:test'
import { isPPEModuleLoadError } from '../src/features/safety/lib/ppeViewErrors.ts'

test('PPE module loading failures offer reload, without misclassifying renderer or model errors', () => {
  for (const message of [
    'Failed to fetch dynamically imported module: http://localhost:5173/src/features/safety/three/PPECanvas.tsx',
    'error loading dynamically imported module',
    'Importing a module script failed.',
    'Loading chunk 12 failed.',
    'ChunkLoadError: Loading chunk PPECanvas failed.',
  ]) {
    assert.equal(isPPEModuleLoadError(new TypeError(message)), true, message)
  }
  for (const error of [
    new Error('THREE.WebGLRenderer: Error creating WebGL context.'),
    new Error('Could not load /models/safety/ppe-student.glb: Failed to fetch'),
    new Error('Unexpected model error'),
    null,
    undefined,
  ]) {
    assert.equal(isPPEModuleLoadError(error), false)
  }
})
