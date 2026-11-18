import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cationsBenchAdapter as adapter,
  cationSamples,
} from '../src/features/simulations/data/cationsBenchAdapter.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { readMassG } from '../src/features/simulations/engine/core/index.ts'

const tick = () => {
  for (let n = 0; n < 300; n++) bench.getState().react(10)
}
test('four finite hydroxide tests conserve mass; only aluminium dissolves in excess, with both observations required', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const entries = new Map(),
    s = createBenchAdapterSession(adapter, () => ({
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }))
  s.activate()
  try {
    const mass = () =>
        s.core.chemistry.containers.reduce(
          (n, c) => n + readMassG(s.core.chemistry, bench.getState().lab, c.id),
          0,
        ),
      before = mass()
    for (const [i, sample] of cationSamples.entries()) {
      const a = s.core.guidedSteps[s.status().stepIndex].expectedAction
      assert.equal(s.dispatch({ kind: 'transfer', from: a.from, to: a.to, volumeMl: 5 }), true)
      for (let n = 0; bench.getState().pour && n < 2500; n++) {
        bench.getState().tick(100)
        bench.getState().react(100)
      }
      assert.equal(s.addTestReagent(), true)
      tick()
      assert.ok(
        Math.abs(s.precipitateResult(sample.sampleId).grams - sample.solidMass * 0.00005) < 1e-8,
      )
      assert.equal(s.recordReading({ kind: 'precipitate-reading', value: 0 }), false)
      assert.equal(
        s.recordReading({ kind: 'precipitate-reading', value: sample.colorCode }),
        true,
        s.status().message,
      )
      assert.equal(s.addTestReagent(), true)
      tick()
      const color = i === 3 ? 0 : sample.colorCode
      assert.equal(s.precipitateResult(sample.sampleId).colorCode, color)
      assert.equal(
        s.recordReading({ kind: 'precipitate-reading', value: color }),
        true,
        s.status().message,
      )
      s.save()
      assert.ok(decodeBenchAdapterSession([...entries.values()][0], adapter))
      if (i === 1) {
        s.deactivate()
        s.activate()
        assert.equal(s.status().stepIndex, 10)
      }
    }
    assert.equal(s.status().completed, true)
    assert.ok(Math.abs(mass() - before) < 1e-8)
    assert.ok(
      Math.abs(s.substanceAmount('test-tube~4', 'sodium-tetrahydroxyaluminate-aq') - 0.0059) < 1e-8,
    )
    assert.equal(s.substanceAmount('test-tube~4', 'aluminium-hydroxide'), 0)
    s.save()
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.precipitateResult('test-tube~4').grams, 0)
    safety.getState().setMode('free')
    assert.equal(s.recordReading({ kind: 'precipitate-reading', value: 1 }), false)
    assert.equal(s.status().stepIndex, 0)
  } finally {
    s.deactivate()
  }
})
