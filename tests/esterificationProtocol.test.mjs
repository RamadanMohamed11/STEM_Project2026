import test from 'node:test'
import assert from 'node:assert/strict'
import { esterificationBenchAdapter as adapter } from '../src/features/simulations/data/esterificationBenchAdapter.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { createBenchAdapterSession } from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'

test('water bath forms ester reversibly and completion requires two validated cooled readings', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const entries = new Map()
  const session = createBenchAdapterSession(adapter, () => ({
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  }))
  session.activate()
  const chemistry = session.core.chemistry
  const mass = () =>
    chemistry.containers.reduce(
      (sum, c) => sum + readMassG(chemistry, bench.getState().lab, c.id),
      0,
    )
  const initialMass = mass()
  const read = (value) => session.recordReading({ kind: 'ester-reading', value })
  const react = (frames) => {
    for (let i = 0; i < frames; i++) bench.getState().react(100, {}, session.instrumentHeating())
  }
  const pour = () => {
    const step = session.core.guidedSteps[session.status().stepIndex]
    assert.equal(
      session.dispatch({
        kind: 'transfer',
        from: step.expectedAction.from,
        to: step.expectedAction.to,
        volumeMl: adapter.transferAmountsMl[step.id],
      }),
      true,
    )
    for (let i = 0; i < 400 && bench.getState().pour; i++) bench.getState().tick(100)
  }
  try {
    assert.equal(session.toggleWaterBath(), false)
    pour()
    assert.equal(session.status().stepIndex, 1)
    react(200)
    assert.equal(session.esterificationState().productMmol, 0)
    assert.equal(session.toggleWaterBath(), false)
    readiness.getState().setGoggles(true)
    assert.equal(session.toggleWaterBath(), true)
    react(100)
    assert.equal(session.esterificationState().settled, true)
    assert.equal(read(20), false)
    readiness.getState().setGoggles(false)
    assert.deepEqual(session.instrumentHeating(), {})
    readiness.getState().setGoggles(true)
    react(100)
    const before = session.esterificationState().productMmol
    assert.ok(before > 19 && before < 21)
    const firstReading = Number(before.toFixed(1))
    assert.equal(read(19), false)
    assert.equal(read(firstReading), true)
    session.save()
    session.deactivate()
    session.activate()
    assert.equal(session.status().stepIndex, 2)
    assert.equal(session.esterificationState().heating, false)
    assert.equal(session.stepReading('read-mix').value, firstReading)
    pour()
    assert.equal(session.status().stepIndex, 3)
    assert.equal(read(firstReading), false)
    assert.ok(session.esterificationState().extent < 0)
    assert.equal(session.toggleWaterBath(), true)
    react(100)
    assert.equal(session.toggleWaterBath(), true)
    react(100)
    const after = session.esterificationState().productMmol
    assert.ok(after > 0 && after < before)
    assert.ok(session.substanceAmount(adapter.esterification.vesselId, 'ethanol') > 0)
    assert.equal(read(Number(after.toFixed(1))), true)
    assert.equal(session.status().completed, true)
    assert.ok(Math.abs(mass() - initialMass) < 1e-7)
    session.reset()
    assert.equal(session.esterificationState().productMmol, 0)
    assert.equal(session.status().completed, false)
  } finally {
    session.deactivate()
    readiness.getState().setGoggles(false)
  }
})
