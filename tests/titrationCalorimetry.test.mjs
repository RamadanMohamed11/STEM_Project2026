import assert from 'node:assert/strict'
import test from 'node:test'
import { titrationBenchAdapter as titration } from '../src/features/simulations/data/titrationBenchAdapter.ts'
import { calorimetryBenchAdapter as calorimetry } from '../src/features/simulations/data/calorimetryBenchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { useMeasurementLogStore as log } from '../src/features/simulations/state/useMeasurementLogStore.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  titrationLearningResult,
  calorimetryLearningResults,
} from '../src/features/simulations/lib/benchLearningResults.ts'
import {
  createInitialLabState,
  readPh,
  readMassG,
  simulateTick,
  validateExperimentDefinition,
} from '../src/features/simulations/engine/core/index.ts'
import { getCoreExperiment } from '../src/features/simulations/lib/simulationRegistry.ts'

function setup(adapter) {
  const entries = new Map(),
    storage = {
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }
  const session = createBenchAdapterSession(adapter, () => storage)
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
function pour(s, from, to, volumeMl) {
  assert.equal(s.dispatch({ kind: 'transfer', from, to, volumeMl }), true)
  for (let i = 0; bench.getState().pour && i < 3000; i++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}
function seconds(n) {
  for (let i = 0; i < n * 10; i++) bench.getState().react(100)
}
const burette = (s, value) =>
  s.recordReading({ kind: 'burette-reading', value, eyeLevel: true, bottom: true })
function prepareTitration(s) {
  pour(s, 'beaker-100', 'erlenmeyer-flask-100', 20)
  assert.equal(s.dispense('dropper', 'erlenmeyer-flask-100', 0.04), true)
  assert.equal(burette(s, 5), true)
  bench.getState().setStirring('erlenmeyer-flask-100', true)
  assert.equal(s.setValve(true), true)
}
function addBase(s, ml) {
  assert.equal(s.dispense('burette', 'erlenmeyer-flask-100', ml), true)
  seconds(0.1)
}
function waterBaseline(s, t) {
  assert.equal(s.addSolid(t.stockId, t.cupId, 1), false)
  assert.equal(
    s.dispatch({ kind: 'transfer', from: 'beaker~2', to: t.cupId, volumeMl: 100 }),
    false,
  )
  bench.getState().setLid(t.cupId, true)
  pour(s, 'beaker~2', t.cupId, 100)
  assert.equal(s.recordReading({ kind: 'temperature-reading', value: 25 }), false)
  bench.getState().setLid(t.cupId, false)
  assert.equal(s.recordReading({ kind: 'temperature-reading', value: 25 }), true)
}
function finishCup(s, t) {
  bench.getState().setLid(t.cupId, true)
  for (let i = 0; i < 4; i++) assert.equal(s.addSolid(t.stockId, t.cupId, 1), true)
  assert.equal(s.recordReading({ kind: 'temperature-reading', value: 25 }), false)
  assert.equal(bench.getState().setStirring(t.cupId, true), false)
  bench.getState().setLid(t.cupId, false)
  bench.getState().setStirring(t.cupId, true)
  seconds(8.2)
  const value = Number(bench.getState().lab.containers[t.cupId].temperatureC.toFixed(1))
  assert.equal(s.recordReading({ kind: 'temperature-reading', value: value + 1 }), false)
  assert.equal(s.recordReading({ kind: 'temperature-reading', value }), true)
}

test('reviewed configurations validate; canonical heat ID resolves to calorimetry and never the old copper prototype', () => {
  for (const adapter of [titration, calorimetry]) {
    assert.deepEqual(validateExperimentDefinition(adapter.core), [])
    assert.deepEqual(validateBenchAdapter(adapter), [])
  }
  assert.equal(getCoreExperiment('exp-heat-dissolution-006'), calorimetry.core)
  for (const [adapter, mutate] of [
    [titration, (a) => (a.titration.titrantM = 0)],
    [calorimetry, (a) => (a.calorimetry.trials[1].cupId = a.calorimetry.trials[0].cupId)],
    [calorimetry, (a) => (a.calorimetry.trials[0].molarMass = 1)],
  ]) {
    const bad = structuredClone(adapter)
    mutate(bad)
    assert.ok(validateBenchAdapter(bad).length)
  }
})

test('titration requires physical additions, swirling, alignment, two valid readings and a stable endpoint', () => {
  const x = setup(titration),
    s = x.session
  try {
    assert.equal(titrationLearningResult(s), null)
    assert.equal(s.dispatch({ kind: 'observe' }), false)
    prepareTitration(s)
    bench.getState().setStirring('erlenmeyer-flask-100', false)
    assert.equal(s.dispense('burette', 'erlenmeyer-flask-100', 1), false)
    bench.getState().setStirring('erlenmeyer-flask-100', true)
    const positions = scene.getState().positions
    scene.setState({ positions: { ...positions, 'erlenmeyer-flask-100': { x: -1, z: -1 } } })
    assert.equal(s.dispense('burette', 'erlenmeyer-flask-100', 1), false)
    scene.setState({ positions })
    const totalMass = () =>
      Object.keys(bench.getState().lab.containers).reduce(
        (n, id) => n + readMassG(s.core.chemistry, bench.getState().lab, id),
        0,
      )
    const before = totalMass()
    for (let i = 0; i < 20; i++) addBase(s, 1)
    assert.ok(
      Math.abs(readPh(s.core.chemistry, bench.getState().lab, 'erlenmeyer-flask-100') - 7) < 0.001,
    )
    assert.equal(s.status().stepIndex, 3, 'equivalence is not the pink endpoint')
    addBase(s, 0.02)
    assert.equal(s.status().stepIndex, 4)
    assert.equal(burette(s, 25), false, 'an open valve cannot finish')
    s.setValve(false)
    assert.equal(burette(s, 25), false, 'hold time is real model time')
    seconds(31)
    assert.equal(
      s.recordReading({ kind: 'burette-reading', value: 25, eyeLevel: false, bottom: true }),
      false,
    )
    assert.equal(burette(s, 40), false)
    assert.equal(burette(s, 25.05), true)
    assert.equal(s.status().completed, true)
    const result = titrationLearningResult(s)
    assert.ok(
      Math.abs(result.deliveredMl - 20.05) < 1e-8,
      'uses recorded estimates, not fixed 20 mL',
    )
    assert.ok(Math.abs(result.estimatedAcidM - 0.10025) < 1e-8)
    assert.ok(Math.abs(totalMass() - before) < 1e-8)
    s.save()
    assert.ok(decodeBenchAdapterSession([...x.entries.values()][0], titration))
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    assert.equal(s.titrationState().valveOpen, false)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(log.getState().rows.length, 0)
    assert.equal(s.readings().find((r) => r.id === 'burette').volumeMl, 45)
  } finally {
    x.close()
  }
})

test('overshooting, unobserved actions and Free mode never create titration completion', () => {
  const x = setup(titration),
    s = x.session
  try {
    prepareTitration(s)
    for (let i = 0; i < 21; i++) addBase(s, 1)
    assert.equal(s.status().stepIndex, 3)
    assert.equal(s.status().completed, false)
    for (let i = 0; i < 24; i++) addBase(s, 1)
    assert.equal(s.readings().find((r) => r.id === 'burette').volumeMl, 0)
    assert.equal(s.dispense('burette', 'erlenmeyer-flask-100', 0.02), false)
    assert.equal(s.status().completed, false, 'empty stock cannot fabricate an endpoint')
    s.reset()
    prepareTitration(s)
    safety.getState().setMode('free')
    seconds(1)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, false, 'time alone is not a conflicting Free action')
    safety.getState().setMode('free')
    addBase(s, 1)
    assert.equal(s.status().stepIndex, 3)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
    assert.equal(s.dispatch({ kind: 'observe' }), false)
  } finally {
    x.close()
  }
})

test('calorimetry computes energy with actual solution mass and cup heat capacity; lid heat loss changes readings', () => {
  const def = structuredClone(getBenchCore(calorimetry).chemistry)
  def.coolingPerSecond = 0
  for (const c of def.containers) if (c.thermal) c.thermal.coolingPerSecond = 0
  for (const [i, t] of calorimetry.calorimetry.trials.entries()) {
    let lab = createInitialLabState(def)
    lab.containers[t.cupId].contents = { water: 100, [t.soluteId]: 4 }
    const mass = readMassG(def, lab, t.cupId)
    assert.equal(mass, 104)
    for (let n = 0; n < 80; n++) lab = simulateTick(def, lab, 0.1, { stirring: [t.cupId] }).state
    const q = (lab.containers[t.cupId].temperatureC - 25) * (104 * 4.18 + 10)
    const expected = -(4 / t.molarMass) * (i === 0 ? -44.51 : 25.69) * 1000
    assert.ok(Math.abs(q - expected) < 1e-7)
    assert.ok(Math.abs(readMassG(def, lab, t.cupId) - 104) < 1e-8)
  }
  const def2 = getBenchCore(calorimetry).chemistry,
    lab = createInitialLabState(def2)
  lab.containers.calorimeter.temperatureC = 40
  lab.containers.calorimeter.contents = { water: 100 }
  const closed = simulateTick(def2, lab, 1).state,
    open = simulateTick(def2, lab, 1, { openLids: ['calorimeter'] }).state
  assert.ok(open.containers.calorimeter.temperatureC < closed.containers.calorimeter.temperatureC)
})

test('two separate complete calorimetry trials yield evidence-derived exothermic/endothermic results and persist safely', () => {
  const x = setup(calorimetry),
    s = x.session
  try {
    assert.deepEqual(calorimetryLearningResults(s), [])
    for (const t of calorimetry.calorimetry.trials) {
      waterBaseline(s, t)
      finishCup(s, t)
    }
    assert.equal(s.status().completed, true)
    const results = calorimetryLearningResults(s)
    assert.equal(results.length, 2)
    assert.ok(results[0].molarHeatKj < 0)
    assert.ok(results[1].molarHeatKj > 0)
    for (const r of results) {
      assert.ok(Math.abs(r.solutionMassG - 104) < 1e-8)
      assert.equal(r.deltaT, r.finalC - r.initialC)
    }
    const original = calorimetry.calorimetry.trials[0]
    assert.equal(
      s.dispatch({ kind: 'transfer', from: 'beaker~2', to: original.cupId, volumeMl: 1 }),
      false,
    )
    s.save()
    const json = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, calorimetry))
    for (const mutate of [
      (s) => (s.schemaVersion = 2),
      (s) => (s.auxiliary.lidOpenIds = ['unknown']),
      (s) => (s.bench.lab.containers['naoh-solid-portion'].contents['naoh-solid'] = 5),
      (s) => (s.definitionVersion = 'old'),
      (s) => (s.evidence[1].readingId = 'missing'),
    ]) {
      const bad = JSON.parse(json)
      mutate(bad)
      assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), calorimetry), null)
    }
    assert.equal(decodeBenchAdapterSession('{', calorimetry), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    assert.deepEqual(bench.getState().stirring, [])
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.substanceAmount('naoh-solid-portion', 'naoh-solid'), 4)
  } finally {
    x.close()
  }
})

test('calorimetry rejects cross-mixing, water onto solute and invalid restored titration controls', () => {
  const x = setup(calorimetry),
    s = x.session,
    t = calorimetry.calorimetry.trials[0]
  try {
    waterBaseline(s, t)
    bench.getState().setLid(t.cupId, true)
    assert.equal(s.addSolid('ammonium-nitrate-portion', t.cupId, 1), false)
    assert.equal(s.addSolid(t.stockId, t.cupId, 1), true)
    assert.equal(
      s.dispatch({ kind: 'transfer', from: 'beaker~2', to: t.cupId, volumeMl: 1 }),
      false,
    )
    assert.equal(
      bench.getState().transferSolid('ammonium-nitrate-portion', t.cupId, 'nh4no3-solid', 1),
      false,
    )
    safety.getState().setMode('free')
    seconds(1)
    assert.equal(s.status().stepIndex, 2)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
  } finally {
    x.close()
  }
  const y = setup(titration)
  try {
    y.session.save()
    const saved = JSON.parse([...y.entries.values()][0])
    for (const value of ['open', null]) {
      saved.auxiliary.valveOpen = value
      assert.equal(decodeBenchAdapterSession(JSON.stringify(saved), titration), null)
    }
  } finally {
    y.close()
  }
})
