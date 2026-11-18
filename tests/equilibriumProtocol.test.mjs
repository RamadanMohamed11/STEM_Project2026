import test from 'node:test'
import assert from 'node:assert/strict'
import { equilibriumBenchAdapter as adapter } from '../src/features/simulations/data/equilibriumBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { createBenchAdapterSession } from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

test('iron and thiocyanate bind reversibly after actual transfer, additions and dilution', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const saved = new Map()
  const session = createBenchAdapterSession(adapter, () => ({
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  }))
  session.activate()
  const mass = () =>
    session.core.chemistry.containers.reduce(
      (sum, c) => sum + readMassG(session.core.chemistry, bench.getState().lab, c.id),
      0,
    )
  const initialMass = mass()
  const values = []
  const amounts = []
  try {
    for (const [index, ml] of [10, 5, 25].entries()) {
      const action = session.core.guidedSteps[index * 2].expectedAction
      assert.equal(
        session.dispatch({ kind: 'transfer', from: action.from, to: action.to, volumeMl: ml }),
        true,
      )
      for (let n = 0; bench.getState().pour && n < 2500; n++) {
        bench.getState().tick(100)
        bench.getState().react(100)
      }
      assert.equal(session.status().stepIndex, index * 2 + 1)
      assert.equal(session.recordReading({ kind: 'complex-reading', value: 0 }), false)
      for (let n = 0; n < 60; n++) bench.getState().react(100)
      const observed = session.equilibriumResult()
      values.push(Number(observed.concentrationMm.toFixed(3)))
      amounts.push(observed.complex)
      assert.equal(session.recordReading({ kind: 'complex-reading', value: values.at(-1) }), true)
      if (index === 0) {
        session.save()
        session.deactivate()
        session.activate()
        assert.equal(session.status().stepIndex, 2)
        assert.equal(session.stepReading('read-initial').value, values[0])
      }
    }
    assert.ok(values[1] > values[0] && amounts[1] > amounts[0])
    assert.ok(values[2] < values[1] && amounts[2] < amounts[1])
    assert.ok(Math.abs(mass() - initialMass) < 1e-8)
    assert.equal(session.status().completed, true)
    session.reset()
    safety.getState().setMode('free')
    assert.equal(session.dispatch({ kind: 'observe' }), false)
    assert.equal(session.status().stepIndex, 0)
  } finally {
    session.deactivate()
  }
})
