import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import React from 'react'
import { renderToResolvedMarkup } from './helpers/renderResolved.mjs'
import { createServer } from './helpers/routeTestServer.mjs'
import { ppeViews } from '../src/features/safety/data/ppeViewer.ts'

function parseGlb(buffer) {
  assert.equal(buffer.readUInt32LE(0), 0x46546c67)
  assert.equal(buffer.readUInt32LE(4), 2)
  assert.equal(buffer.readUInt32LE(8), buffer.length)
  assert.equal(buffer.readUInt32LE(16), 0x4e4f534a)
  const size = buffer.readUInt32LE(12)
  return JSON.parse(buffer.toString('utf8', 20, 20 + size))
}

test('both local PPE models contain complete equipment, bounded geometry and embedded assets', async () => {
  for (const [view, metadata] of Object.entries(ppeViews)) {
    const buffer = await readFile(new URL(`../public${metadata.model}`, import.meta.url))
    assert.ok(buffer.length < 3_000_000, `${view}: mobile model budget`)
    const gltf = parseGlb(buffer)
    assert.match(gltf.asset.copyright, /CC0 Innerscene/)
    let triangles = 0
    for (const mesh of gltf.meshes) {
      for (const primitive of mesh.primitives) {
        const positions = gltf.accessors[primitive.attributes.POSITION]
        assert.ok(positions.count > 0, `${view}: no empty equipment parts`)
        assert.ok([...positions.min, ...positions.max].every(Number.isFinite))
        triangles += gltf.accessors[primitive.indices].count / 3
      }
    }
    assert.ok(triangles < (view === 'student' ? 60_000 : 30_000))
    const names = gltf.nodes.map((node) => node.name).join(' ')
    for (const part of ['ppe_coat', 'ppe_goggles', 'ppe_gloves', 'ppe_shoes', 'ppe_hair_tie'])
      assert.ok(names.includes(part), `${view}: missing ${part}`)
    for (const node of gltf.nodes.filter((node) => node.name?.startsWith('ppe_gloves')))
      assert.ok(
        gltf.meshes[node.mesh].primitives.every(
          (primitive) => gltf.accessors[primitive.attributes.POSITION].count > 50,
        ),
      )
    for (const resource of [...(gltf.buffers ?? []), ...(gltf.images ?? [])])
      assert.equal(resource.uri, undefined, 'Do not hotlink models, textures or external buffers')
    const poster = await readFile(new URL(`../public${metadata.poster}`, import.meta.url))
    assert.equal(poster.toString('ascii', 8, 12), 'WEBP')
    assert.ok(poster.length < 100_000)
  }
})

test('the viewer starts with a readable image and cannot silently complete PPE readiness', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { SafetyPPEViewer } = await vite.ssrLoadModule(
      '/src/features/safety/components/SafetyPPEViewer.tsx',
    )
    const { useLabReadinessStore } = await vite.ssrLoadModule(
      '/src/features/safety/state/useLabReadinessStore.ts',
    )
    const before = useLabReadinessStore.getState().goggles
    const markup = await renderToResolvedMarkup(React.createElement(SafetyPPEViewer))
    assert.match(markup, /On a Student/)
    assert.match(markup, />Equipment</)
    assert.match(markup, /Explore in 3D/)
    assert.match(markup, /ppe-student\.webp/)
    assert.match(markup, /Gloves are not needed for every activity/)
    assert.doesNotMatch(markup, /<canvas\b|Rotate model left|Loading 3D/)
    assert.equal(useLabReadinessStore.getState().goggles, before)
  } finally {
    await vite.close()
  }
})
