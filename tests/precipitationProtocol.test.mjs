import test from 'node:test'
import assert from 'node:assert/strict'
import { anionsBenchAdapter as adapter } from '../src/features/simulations/data/anionsBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

function setup() {
  const entries = new Map(),
    s = createBenchAdapterSession(adapter, () => ({
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }))
  s.activate()
  return { s, entries }
}
function pour(s) {
  const a = s.core.guidedSteps[s.status().stepIndex].expectedAction
  assert.equal(s.dispatch({ kind: 'transfer', from: a.from, to: a.to, volumeMl: 5 }), true)
  for (let n = 0; bench.getState().pour && n < 2000; n++) {
    bench.getState().tick(100)
    bench.getState().react(100)
  }
  assert.equal(bench.getState().pour, null)
}
test('chloride and negative comparison require finite reagent transfers and actual observations; mass is conserved', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const { s } = setup()
  try {
    const mass = () =>
        s.core.chemistry.containers.reduce(
          (n, c) => n + readMassG(s.core.chemistry, bench.getState().lab, c.id),
          0,
        ),
      before = mass()
    assert.equal(s.addTestReagent(), false)
    for (const color of [1, 0]) {
      pour(s)
      assert.equal(s.addTestReagent(), true)
      for (let n = 0; n < 30; n++) bench.getState().react(100)
      assert.equal(s.recordReading({ kind: 'precipitate-reading', value: 4 }), false)
      assert.equal(
        s.recordReading({ kind: 'precipitate-reading', value: color }),
        true,
        s.status().message,
      )
    }
    assert.equal(s.status().completed, true)
    assert.ok(Math.abs(mass() - before) < 1e-8)
    assert.ok(Math.abs(s.substanceAmount('test-tube', 'silver-chloride') - 0.00716605) < 1e-8)
    assert.equal(s.precipitateResult('test-tube~2').grams, 0)
  } finally {
    s.deactivate()
  }
})
test('chloride evidence survives refresh, rejects corrupt versions/logs, resets and never advances in Free mode', () => {
  const { s, entries } = setup()
  try {
    pour(s)
    s.save()
    assert.ok(decodeBenchAdapterSession([...entries.values()][0], adapter))
    s.deactivate()
    s.activate()
    assert.equal(s.status().stepIndex, 1)
    assert.equal(s.addTestReagent(), true)
    for (let n = 0; n < 20; n++) bench.getState().react(100)
    assert.equal(s.recordReading({ kind: 'precipitate-reading', value: 1 }), true)
    s.save()
    const good = [...entries.values()][0],
      bad = JSON.parse(good)
    bad.measurements.rows = []
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    bad.definitionVersion = '0'
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().stepIndex, 3)
    safety.getState().setMode('free')
    assert.equal(s.addTestReagent(), false)
    safety.getState().setMode('guided')
    assert.equal(s.status().stepIndex, 3)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.precipitateResult('test-tube').grams, 0)
  } finally {
    s.deactivate()
  }
})
