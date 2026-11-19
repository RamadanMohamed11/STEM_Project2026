import test from 'node:test'
import assert from 'node:assert/strict'
import { daniellBenchAdapter as adapter } from '../src/features/simulations/data/daniellBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { createBenchAdapterSession } from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

test('Daniell cell needs both paths, reverses meter polarity and conserves mass under load', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const data = new Map()
  const session = createBenchAdapterSession(adapter, () => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  }))
  session.activate()
  const record = (value) => session.recordReading({ kind: 'cell-reading', value })
  const { zincId, copperId, bridgeId } = session.core.chemistry.electrochemicalCell
  const mass = () =>
    session.core.chemistry.containers.reduce(
      (sum, c) => sum + readMassG(session.core.chemistry, bench.getState().lab, c.id),
      0,
    )
  const before = mass()
  const react = () => bench.getState().react(100, {}, {}, [], session.electricalDrive())
  try {
    readiness.getState().setGoggles(true)
    const action = session.core.guidedSteps[0].expectedAction
    assert.equal(
      session.dispatch({ kind: 'transfer', from: action.from, to: action.to, volumeMl: 20 }),
      true,
    )
    for (let i = 0; i < 300 && bench.getState().pour; i++) {
      bench.getState().tick(100)
      react()
    }
    assert.equal(session.status().stepIndex, 1)
    assert.equal(record(1.1), false)
    assert.equal(session.operateCell('electrodes'), true)
    assert.equal(session.operateCell('leads'), true)
    assert.equal(session.cellState().voltage, null)
    assert.equal(session.operateCell('bridge'), true)
    const voltage = session.cellState().voltage
    assert.ok(Math.abs(voltage - 1.1) < 0.001)
    assert.equal(session.operateCell('power'), false)
    react()
    assert.equal(session.cellState().depositMg, 0)
    assert.equal(record(1.1), true)
    assert.equal(session.operateCell('swap'), true)
    assert.equal(session.cellState().voltage, -voltage)
    assert.equal(record(1.1), false)
    assert.equal(record(-1.1), true)
    assert.equal(session.operateCell('bridge'), true)
    assert.equal(session.operateCell('power'), false)
    assert.equal(record(0), true)
    assert.equal(session.operateCell('bridge'), true)
    assert.equal(session.operateCell('power'), true)
    assert.equal(session.operateCell('swap'), false)
    for (let i = 0; i < 100; i++) react()
    assert.ok(session.cellState().depositMg >= 0.15)
    assert.ok(session.substanceAmount(zincId, 'zinc-metal') < 1)
    assert.ok(session.substanceAmount(copperId, 'potassium-ion') > 0)
    assert.ok(session.substanceAmount(bridgeId, 'nitrate-ion') < 0.062004)
    assert.ok(Math.abs(mass() - before) < 1e-8)
    session.save()
    session.deactivate()
    session.activate()
    assert.equal(session.cellState().running, false)
    assert.equal(session.cellState().voltage, null)
    assert.equal(record(Number(session.cellState().depositMg.toFixed(2))), true)
    assert.equal(session.status().completed, true)
    session.reset()
    assert.equal(session.cellState().depositMg, 0)
  } finally {
    session.deactivate()
    readiness.getState().setGoggles(false)
  }
})
