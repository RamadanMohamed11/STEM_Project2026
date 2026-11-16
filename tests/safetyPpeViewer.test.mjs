import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import React from 'react'
import { renderToResolvedMarkup } from './helpers/renderResolved.mjs'
import { createServer } from './helpers/routeTestServer.mjs'
import {
  getNextPPEItemId,
  getPPEGuideItem,
  getPPEItemForMeshName,
  ppeHotspots,
  ppeViews,
} from '../src/features/safety/data/ppeViewer.ts'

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
    assert.match(markup, /Inspect protective equipment/)
    assert.ok((markup.match(/aria-pressed="false"/g) ?? []).length >= 5)
    assert.equal(useLabReadinessStore.getState().goggles, before)
  } finally {
    await vite.close()
  }
})

test('PPE hotspot config maps all five equipment items, GLB meshes and keyboard stepping', () => {
  assert.equal(ppeHotspots.length, 5)
  for (const hotspot of ppeHotspots) {
    const guide = getPPEGuideItem(hotspot.id)
    assert.ok(guide.title.length > 0)
    assert.ok(guide.why.length > 0)
    assert.ok(guide.when.length > 0)
    assert.ok(guide.avoid.length > 0)
    assert.ok(hotspot.studentAnchor.length === 3 && hotspot.studentAnchor.every(Number.isFinite))
    assert.ok(
      hotspot.equipmentAnchor.length === 3 && hotspot.equipmentAnchor.every(Number.isFinite),
    )
    for (const pose of [hotspot.studentCamera, hotspot.equipmentCamera]) {
      assert.ok(Object.values(pose).every(Number.isFinite))
      assert.ok(pose.distance >= 1 && pose.distance <= 4.35)
      assert.ok(pose.targetY >= 0 && pose.targetY < 2)
    }
  }

  assert.equal(getPPEItemForMeshName('ppe_coat_button.002'), 'lab-coat')
  assert.equal(getPPEItemForMeshName('ppe_goggles_shield'), 'goggles')
  assert.equal(getPPEItemForMeshName('ppe_gloves_left'), 'gloves')
  assert.equal(getPPEItemForMeshName('ppe_shoes_display'), 'shoes')
  assert.equal(getPPEItemForMeshName('Student | tied hair bun'), 'hair-clothing')
  assert.equal(getPPEItemForMeshName('ppe_hair_tie_display'), 'hair-clothing')
  assert.equal(getPPEItemForMeshName('Student | trousers'), null)

  let forward = null
  const seenForward = []
  for (let i = 0; i < ppeHotspots.length; i += 1) {
    forward = getNextPPEItemId(forward, 1)
    seenForward.push(forward)
  }
  assert.deepEqual(
    seenForward,
    ppeHotspots.map((hotspot) => hotspot.id),
  )
  assert.equal(getNextPPEItemId(forward, 1), ppeHotspots[0].id)
  assert.equal(getNextPPEItemId(ppeHotspots[0].id, -1), ppeHotspots[ppeHotspots.length - 1].id)
})

test('PPE explanation card renders guide benefit, when-to-use and navigation without changing readiness', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { PPEExplanationCard } = await vite.ssrLoadModule(
      '/src/features/safety/components/PPEExplanationCard.tsx',
    )
    const { useLabReadinessStore } = await vite.ssrLoadModule(
      '/src/features/safety/state/useLabReadinessStore.ts',
    )
    const before = useLabReadinessStore.getState().goggles
    const glovesGuide = getPPEGuideItem('gloves')
    const markup = await renderToResolvedMarkup(
      React.createElement(PPEExplanationCard, {
        id: 'ppe-test-card',
        itemId: 'gloves',
        onPrevious: () => {},
        onNext: () => {},
        onClose: () => {},
      }),
    )
    assert.match(markup, /Equipment \d+ of 5/)
    assert.ok(markup.includes(glovesGuide.title))
    assert.match(markup, /Why it helps/)
    assert.match(markup, /When to use it/)
    assert.match(markup, /Avoid/)
    assert.match(markup, /not needed for every practical/i)
    assert.match(markup, /Previous/)
    assert.match(markup, /Next/)
    assert.match(markup, /Close/)
    assert.equal(useLabReadinessStore.getState().goggles, before)
  } finally {
    await vite.close()
  }
})
