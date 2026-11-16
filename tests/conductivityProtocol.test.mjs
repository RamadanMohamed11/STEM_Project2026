import assert from 'node:assert/strict'
import test from 'node:test'
import { conductivityBenchAdapter as adapter } from '../src/features/simulations/data/conductivityBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import { solutionConductivity } from '../src/features/simulations/lib/conductivity.ts'
import {
  createInitialLabState,
  pourLiquid,
  readPh,
  readMassG,
  readVolumeMl,
} from '../src/features/simulations/engine/core/index.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'

const setup = () => {
  const entries = new Map(),
    s = createBenchAdapterSession(adapter, () => ({
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }))
  s.activate()
  return {
    s,
    entries,
    close() {
      s.deactivate()
      bench.getState().reset()
      scene.getState().resetEquipment()
    },
  }
}
function pour(s) {
  const a = s.core.guidedSteps[s.status().stepIndex].expectedAction
  assert.equal(s.dispatch({ kind: 'transfer', from: a.from, to: a.to, volumeMl: 50 }), true)
  for (let i = 0; bench.getState().pour && i < 2500; i++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}
function rinse(s) {
  assert.equal(s.operateCircuit('rinse'), true)
  for (let n = 0; bench.getState().pour && n < 500; n++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}
function measure(s, id) {
  assert.equal(
    s.operateCircuit('place', id),
    true,
    id + ' ' + s.status().message + ' ' + JSON.stringify(s.circuitState()),
  )
  assert.equal(s.operateCircuit('power'), true)
  const r = s.conductivityResult()
  assert.equal(r.ready, true)
  assert.equal(
    s.recordReading({ kind: 'conductivity-reading', value: Number(r.kappa.toFixed(3)) }),
    true,
  )
  assert.equal(s.operateCircuit('power'), true)
  s.operateCircuit('lift')
  rinse(s)
}
test('conductivity model separates pH, ionization, nonelectrolytes and concentration; dilution conserves mass', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const def = getBenchCore(adapter).chemistry
  let lab = createInitialLabState(def)
  const k = (id) => solutionConductivity(def, lab, id)
  assert.ok(k('erlenmeyer-flask') > 1.2 && k('erlenmeyer-flask') < 1.3)
  assert.ok(k('erlenmeyer-flask~2') > 0.15 && k('erlenmeyer-flask~2') < 0.18)
  assert.ok(k('erlenmeyer-flask~3') > 0 && k('erlenmeyer-flask~3') < 0.0001)
  assert.equal(readPh(def, lab, 'erlenmeyer-flask'), readPh(def, lab, 'erlenmeyer-flask~3'))
  lab = pourLiquid(def, lab, 'erlenmeyer-flask', 'beaker-100~2', 50).state
  const before = solutionConductivity(def, lab, 'beaker-100~2'),
    mass = readMassG(def, lab, 'beaker-100~2') + readMassG(def, lab, 'beaker-1000')
  lab = pourLiquid(def, lab, 'beaker-1000', 'beaker-100~2', 50).state
  assert.ok(Math.abs(solutionConductivity(def, lab, 'beaker-100~2') / before - 0.5) < 0.0001)
  assert.ok(
    Math.abs(mass - readMassG(def, lab, 'beaker-100~2') - readMassG(def, lab, 'beaker-1000')) <
      1e-9,
  )
})
test('actual circuit contacts, clean probes, power safety and five readings complete conductivity', () => {
  const x = setup(),
    s = x.s
  try {
    assert.equal(s.operateCircuit('power'), false)
    s.operateCircuit('connect')
    for (const id of adapter.conductivity.sampleIds) {
      pour(s)
      assert.equal(s.recordReading({ kind: 'conductivity-reading', value: 0 }), false)
      s.operateCircuit('place', id)
      s.operateCircuit('power')
      assert.equal(s.operateCircuit('lift'), false)
      s.operateCircuit('power')
      s.operateCircuit('lift')
      assert.equal(s.operateCircuit('place', id), false)
      rinse(s)
      measure(s, id)
    }
    pour(s)
    measure(s, 'beaker-100~2')
    assert.equal(s.status().completed, true)
    assert.equal(readVolumeMl(s.core.chemistry, bench.getState().lab, 'beaker-100~2'), 100)
    s.save()
    const json = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, adapter))
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    assert.equal(s.circuitState().powered, false)
    const bad = JSON.parse(json)
    bad.schemaVersion = 4
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.circuitState().connected, false)
  } finally {
    x.close()
  }
})
test('Free-mode actions cannot advance conductivity and moved electrodes break the actual circuit', () => {
  const x = setup(),
    s = x.s
  try {
    safety.getState().setMode('free')
    pour(s)
    assert.equal(s.status().stepIndex, 0)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
    s.reset()
    pour(s)
    s.operateCircuit('connect')
    s.operateCircuit('place', 'beaker-100')
    s.operateCircuit('power')
    assert.equal(s.conductivityResult().ready, true)
    scene.setState((z) => ({ positions: { ...z.positions, 'beaker-100': { x: 1, z: 1 } } }))
    assert.equal(s.conductivityResult().ready, false)
  } finally {
    x.close()
  }
})
