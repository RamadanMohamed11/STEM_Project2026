import test from 'node:test'
import assert from 'node:assert/strict'
import { organicAssayBenchAdapter as adapter } from '../src/features/simulations/data/organicAssayBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { createBenchAdapterSession } from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

test('organic assay passes finite vapour and CO₂ through separate tests and requires safe shutdown', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const stored = new Map()
  const session = createBenchAdapterSession(adapter, () => ({
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: (key) => stored.delete(key),
  }))
  const config = adapter.organicAssay
  session.activate()
  const react = () =>
    bench.getState().react(10, {}, session.instrumentHeating(), session.instrumentGasOutlets())
  const mass = () =>
    session.core.chemistry.containers.reduce(
      (n, c) => n + readMassG(session.core.chemistry, bench.getState().lab, c.id),
      0,
    ) + Object.values(bench.getState().lab.releasedGasG).reduce((n, g) => n + g, 0)
  const massBefore = mass()
  const observe = (value) => session.recordReading({ kind: 'assay-reading', value })
  try {
    assert.equal(session.operateAssay('path'), false)
    assert.equal(
      session.dispatch({
        kind: 'transfer',
        from: config.stockId,
        to: config.receiverId,
        volumeMl: 10,
      }),
      true,
    )
    for (let i = 0; i < 400 && bench.getState().pour; i++) bench.getState().tick(100)
    assert.equal(session.status().stepIndex, 1)
    assert.equal(session.operateAssay('heater'), false)
    assert.equal(session.operateAssay('path'), true)
    assert.equal(session.operateAssay('heater'), false)
    readiness.getState().setGoggles(true)
    assert.equal(session.operateAssay('heater'), true)
    for (let i = 0; i < 420; i++) react()
    const observed = session.assayState()
    assert.ok(observed.moistureG > 0.003 && observed.carbonateG > 0.008)
    assert.equal(observe(1), false)
    assert.equal(session.operateAssay('path'), false)
    assert.equal(session.operateAssay('heater'), true)
    assert.equal(session.operateAssay('path'), false)
    session.save()
    session.deactivate()
    session.activate()
    assert.equal(session.assayState().heating, false)
    assert.equal(session.assayState().connected, true)
    for (let i = 0; i < 450; i++) react()
    assert.equal(session.assayState().hot, false)
    assert.equal(session.operateAssay('path'), true)
    assert.equal(observe(2), false)
    assert.equal(observe(1), true)
    assert.equal(observe(2), true)
    assert.equal(session.status().completed, true)
    assert.ok(Math.abs(mass() - massBefore) < 1e-8)
    assert.ok(session.substanceAmount(config.generatorId, 'sucrose-solid') > 0)
    assert.equal(session.substanceAmount(config.receiverId, 'assay-water-vapour'), 0)
    assert.ok(session.substanceAmount(config.generatorId, 'reduced-copper-solid') > 0)
    session.reset()
    assert.equal(session.assayState().moistureG, 0)
    assert.equal(session.assayState().carbonateG, 0)
  } finally {
    session.deactivate()
    readiness.getState().setGoggles(false)
  }
})
