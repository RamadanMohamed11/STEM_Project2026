import test from 'node:test'
import assert from 'node:assert/strict'
import { carbonateTitrationBenchAdapter as adapter } from '../src/features/simulations/data/carbonateTitrationBenchAdapter.ts'
import { titrationBenchAdapter } from '../src/features/simulations/data/titrationBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createInitialLabState,
  pourLiquid,
  simulateTick,
  readPh,
  readMassG,
  evaluateCriteria,
  validateExperimentDefinition,
} from '../src/features/simulations/engine/core/index.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { titrationLearningResult } from '../src/features/simulations/lib/benchLearningResults.ts'
import { indicatorResult } from '../src/features/simulations/lib/indicators.ts'

test('carbonate buffer pH, two stages and finite CO2 release conserve mass at small time steps; the first endpoint cannot complete', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const d = getBenchCore(adapter).chemistry
  let lab = createInitialLabState(d)
  const mass = () =>
      d.containers.reduce((n, c) => n + readMassG(d, lab, c.id), 0) +
      Object.values(lab.releasedGasG).reduce((n, g) => n + g, 0),
    before = mass()
  lab = pourLiquid(d, lab, 'beaker-100', 'erlenmeyer-flask', 25).state
  assert.ok(readPh(d, lab, 'erlenmeyer-flask') > 11)
  const tick = () => {
    for (let n = 0; n < 100; n++)
      lab = simulateTick(d, lab, 0.01, { stirring: ['erlenmeyer-flask'] }).state
  }
  lab = pourLiquid(d, lab, 'burette', 'erlenmeyer-flask', 12.5).state
  tick()
  const first = readPh(d, lab, 'erlenmeyer-flask')
  assert.ok(first > 8.1 && first < 8.6)
  assert.equal(indicatorResult('methyl-orange', first).colorName, 'Yellow')
  assert.equal(evaluateCriteria(d, lab, getBenchCore(adapter).successCriteria), false)
  lab = pourLiquid(d, lab, 'burette', 'erlenmeyer-flask', 12.5).state
  tick()
  const second = readPh(d, lab, 'erlenmeyer-flask')
  assert.ok(second > 3.7 && second < 4.2)
  assert.equal(indicatorResult('methyl-orange', second).colorName, 'Orange')
  assert.equal(evaluateCriteria(d, lab, getBenchCore(adapter).successCriteria), true)
  assert.ok(lab.releasedGasG['carbon-dioxide-gas'] > 0)
  assert.ok(Math.abs(mass() - before) < 1e-8)
  lab = pourLiquid(d, lab, 'burette', 'erlenmeyer-flask', 1).state
  tick()
  assert.ok(readPh(d, lab, 'erlenmeyer-flask') < 3.1)
  assert.equal(evaluateCriteria(d, lab, getBenchCore(adapter).successCriteria), false)
})
test('single-trial result uses actual burette readings and 2:1 stoichiometry; early final reading, Free mode and corrupt session are rejected', () => {
  const entries = new Map(),
    storage = {
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    },
    s = createBenchAdapterSession(adapter, () => storage)
  s.activate()
  try {
    const c = adapter.titration
    assert.equal(s.dispense(c.buretteId, c.flaskId, 1), false)
    assert.equal(
      s.dispatch({ kind: 'transfer', from: 'beaker-100', to: c.flaskId, volumeMl: 25 }),
      true,
    )
    for (let n = 0; bench.getState().pour && n < 2500; n++) {
      bench.getState().tick(100)
      bench.getState().react(100)
    }
    assert.equal(s.dispense('dropper', c.flaskId, 0.04), true)
    const read = (value) =>
      s.recordReading({ kind: 'burette-reading', value, eyeLevel: true, bottom: true })
    assert.equal(read(5), true, s.status().message)
    bench.getState().setStirring(c.flaskId, true)
    assert.equal(s.setValve(true), true)
    for (let i = 0; i < 25; i++) {
      assert.equal(s.dispense('burette', c.flaskId, 1), true)
      for (let n = 0; n < 20; n++) bench.getState().react(10)
    }
    assert.equal(s.status().stepIndex, 4)
    assert.equal(s.setValve(false), true)
    assert.equal(read(30), false)
    for (let i = 0; i < 310; i++) bench.getState().react(100)
    s.save()
    assert.ok(decodeBenchAdapterSession([...entries.values()][0], adapter))
    s.deactivate()
    s.activate()
    assert.equal(s.status().stepIndex, 4)
    assert.equal(read(30), true, s.status().message)
    assert.equal(s.status().completed, true)
    const result = titrationLearningResult(s)
    assert.equal(result.deliveredMl, 25)
    assert.ok(Math.abs(result.estimatedAcidM - 0.1) < 1e-9)
    s.save()
    const bad = JSON.parse([...entries.values()][0])
    bad.experimentId = titrationBenchAdapter.core.experimentId
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(titrationLearningResult(s), null)
    safety.getState().setMode('free')
    assert.equal(read(5), false)
    assert.equal(s.status().stepIndex, 0)
  } finally {
    s.deactivate()
  }
})
test('carbonate configuration is validated and leaves the earlier phenolphthalein titration unchanged', () => {
  const bad = structuredClone(adapter.core)
  bad.chemistry.carbonateSystem.ka1 = -1
  assert.ok(validateExperimentDefinition(bad).some((i) => i.path === 'chemistry.carbonateSystem'))
  assert.deepEqual(validateBenchAdapter(titrationBenchAdapter), [])
  assert.equal(titrationBenchAdapter.core.chemistry.carbonateSystem, undefined)
  assert.equal(indicatorResult('methyl-orange', 7).colorName, 'Yellow')
})
