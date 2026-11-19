import test from 'node:test'
import assert from 'node:assert/strict'
import { chlorideElectrolysisBenchAdapter as adapter } from '../src/features/simulations/data/chlorideElectrolysisBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { createBenchAdapterSession } from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

test('chloride electrolysis needs extraction and DC, follows polarity, conserves mass and stops on refresh', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const storage = new Map()
  const session = createBenchAdapterSession(adapter, () => ({
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  }))
  session.activate()
  const react = () => bench.getState().react(100, {}, {}, [], session.electricalDrive())
  const record = (value) => session.recordReading({ kind: 'cell-reading', value })
  const mass = () =>
    session.core.chemistry.containers.reduce(
      (sum, c) => sum + readMassG(session.core.chemistry, bench.getState().lab, c.id),
      0,
    ) +
    session.cellState().extractedMg / 1000
  const before = mass()
  try {
    const action = session.core.guidedSteps[0].expectedAction
    assert.equal(
      session.dispatch({ kind: 'transfer', from: action.from, to: action.to, volumeMl: 20 }),
      true,
    )
    for (let i = 0; i < 300 && bench.getState().pour; i++) bench.getState().tick(100)
    assert.equal(session.status().stepIndex, 1)
    session.operateCell('electrodes')
    session.operateCell('leads')
    assert.equal(session.operateCell('power'), false)
    session.operateCell('bridge')
    assert.equal(session.operateCell('power'), false)
    readiness.getState().setGoggles(true)
    assert.equal(session.operateCell('swap'), true)
    assert.equal(session.operateCell('power'), false)
    assert.equal(session.operateCell('swap'), true)
    assert.equal(session.operateCell('power'), true)
    assert.equal(session.operateCell('swap'), false)
    for (let i = 0; i < 40; i++) react()
    assert.ok(session.cellState().rightMg > 0.1)
    assert.equal(session.cellState().leftMg, 0)
    assert.equal(record(Number(session.cellState().rightMg.toFixed(2))), false)
    assert.equal(session.operateCell('power'), true)
    const first = session.cellState().rightMg
    assert.equal(record(Number(first.toFixed(2))), true)
    session.operateCell('swap')
    session.operateCell('power')
    for (let i = 0; i < 40; i++) react()
    assert.equal(session.cellState().rightMg, first)
    assert.ok(session.cellState().leftMg > 0.1)
    const totalCu = session.cellState().leftMg + session.cellState().rightMg
    assert.ok(Math.abs(session.cellState().extractedMg / totalCu - 70.9 / 63.546) < 1e-9)
    assert.ok(Math.abs(mass() - before) < 1e-8)
    readiness.getState().setGoggles(false)
    assert.equal(session.electricalDrive(), undefined)
    assert.equal(session.cellState().running, false)
    session.save()
    session.deactivate()
    session.activate()
    assert.equal(session.status().stepIndex, 2)
    assert.equal(session.electricalDrive(), undefined)
    assert.equal(record(Number(session.cellState().leftMg.toFixed(2))), true)
    assert.equal(session.status().completed, true)
    session.reset()
    assert.equal(session.cellState().extractedMg, 0)
  } finally {
    session.deactivate()
    readiness.getState().setGoggles(false)
  }
})
