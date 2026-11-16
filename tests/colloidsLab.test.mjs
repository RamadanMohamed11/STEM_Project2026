import assert from 'node:assert/strict'
import test from 'node:test'
import { colloidsBenchAdapter as adapter } from '../src/features/simulations/data/colloidsBenchAdapter.ts'
import { volumeBenchAdapter } from '../src/features/simulations/data/volumeBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useMeasurementLogStore as log } from '../src/features/simulations/state/useMeasurementLogStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { opticalObservation } from '../src/features/simulations/lib/opticalObservation.ts'
import { formatReading } from '../src/features/simulations/lib/measurementLog.ts'
import { resolveStudentExperiment } from '../src/features/experiments/lib/resolveStudentExperiment.ts'
import { pourLiquid, createInitialLabState } from '../src/features/simulations/engine/core/index.ts'

function setup(config = adapter) {
  const entries = new Map()
  const storage = {
    getItem: (k) => entries.get(k) ?? null,
    setItem: (k, v) => entries.set(k, v),
    removeItem: (k) => entries.delete(k),
  }
  const session = createBenchAdapterSession(config, () => storage)
  session.activate()
  return {
    session,
    entries,
    close() {
      session.deactivate()
      bench.getState().reset()
      scene.getState().resetEquipment()
    },
  }
}
function pour(session, from, to, volumeMl = 50) {
  assert.equal(session.dispatch({ kind: 'transfer', from, to, volumeMl }), true)
  for (let i = 0; bench.getState().pour && i < 2000; i++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}

test('colloids adapter validates, and published metadata never falls back to a local playable record', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const catalog = { experiments: [] }
  assert.equal(resolveStudentExperiment(catalog, 'exp-colloids-004'), undefined)
  assert.equal(resolveStudentExperiment(catalog, 'exp-colloids-004', true)?.id, 'exp-colloids-004')
  const planned = { id: 'exp-colloids-004', status: 'planned' }
  assert.equal(resolveStudentExperiment({ experiments: [planned] }, planned.id, true), planned)
})

test('only explicitly suspended solid particles travel with water; settled solids remain and mass is conserved', () => {
  const def = structuredClone(adapter.core.chemistry)
  let state = createInitialLabState(def)
  const moved = pourLiquid(def, state, 'colloid-stock', 'colloid-sample', 50)
  assert.equal(moved.state.containers['colloid-stock'].contents['starch-particles'], 0.25)
  assert.equal(moved.state.containers['colloid-sample'].contents['starch-particles'], 0.25)
  def.substances.find((s) => s.id === 'starch-particles').suspended = false
  state = createInitialLabState(def)
  const settled = pourLiquid(def, state, 'colloid-stock', 'colloid-sample', 50)
  assert.equal(settled.state.containers['colloid-stock'].contents['starch-particles'], 0.5)
  assert.equal(settled.state.containers['colloid-sample'].contents['starch-particles'], undefined)
})

test('optical contrast depends on actual concentration, path and aimed light; clear solutions are not assigned zero scattering', () => {
  const def = adapter.core.chemistry,
    state = createInitialLabState(def),
    coeff = adapter.optics.scatteringPerGPerMl
  const result = (id) =>
    opticalObservation(def, state, id, { on: true, targetId: id, alignment: 'through' }, coeff)
  assert.ok(result('water-stock').contrast > 0)
  assert.equal(result('solution-stock').readilyVisible, false)
  assert.equal(result('colloid-stock').readilyVisible, true)
  const diluted = structuredClone(state)
  diluted.containers['colloid-stock'].contents.water = 10000
  assert.equal(
    opticalObservation(
      def,
      diluted,
      'colloid-stock',
      { on: true, targetId: 'colloid-stock', alignment: 'through' },
      coeff,
    ).readilyVisible,
    false,
  )
  for (const light of [
    { on: false, targetId: 'colloid-stock', alignment: 'through' },
    { on: true, targetId: 'water-stock', alignment: 'through' },
    { on: true, targetId: 'colloid-stock', alignment: 'above' },
  ])
    assert.equal(opticalObservation(def, state, 'colloid-stock', light, coeff).illuminated, false)
})

test('real pours, correctly aimed light and matching student observations are all needed for colloid completion', () => {
  const x = setup(),
    s = x.session
  try {
    for (const [i, [from, to, value]] of [
      ['erlenmeyer-flask', 'beaker-100', 0],
      ['erlenmeyer-flask~2', 'beaker-100~2', 0],
      ['erlenmeyer-flask~3', 'beaker-100~3', 1],
    ].entries()) {
      pour(s, from, to)
      assert.equal(s.status().stepIndex, i * 2 + 1)
      assert.equal(s.dispatch({ kind: 'observe' }), false)
      assert.equal(s.recordReading({ kind: 'optical-reading', value }), false)
      s.setLight({ on: true, targetId: to, alignment: 'through' })
      assert.equal(s.recordReading({ kind: 'optical-reading', value: 1 - value }), false)
      assert.equal(s.recordReading({ kind: 'optical-reading', value }), true)
    }
    assert.equal(s.status().completed, true)
    assert.equal(log.getState().rows.length, 3)
    assert.equal(formatReading('visibility', log.getState().rows[2].value), 'Beam readily visible')
    s.save()
    const saved = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(saved, adapter))
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.lightState().on, false)
  } finally {
    x.close()
  }
})

test('light state is guarded on restore, legacy volume sessions migrate without lost readings, and Free mode cannot complete optics', () => {
  const x = setup(),
    s = x.session
  try {
    s.save()
    const saved = JSON.parse([...x.entries.values()][0])
    saved.auxiliary.light.on = 'yes'
    assert.equal(decodeBenchAdapterSession(JSON.stringify(saved), adapter), null)
    saved.schemaVersion = 2
    assert.equal(decodeBenchAdapterSession(JSON.stringify(saved), adapter), null)
    safety.getState().setMode('free')
    pour(s, 'erlenmeyer-flask', 'beaker-100')
    assert.equal(s.status().stepIndex, 0)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
  } finally {
    x.close()
  }
  const v = setup(volumeBenchAdapter)
  try {
    v.session.save()
    const old = JSON.parse([...v.entries.values()][0])
    old.schemaVersion = 2
    delete old.auxiliary
    assert.ok(decodeBenchAdapterSession(JSON.stringify(old), volumeBenchAdapter))
  } finally {
    v.close()
  }
})
