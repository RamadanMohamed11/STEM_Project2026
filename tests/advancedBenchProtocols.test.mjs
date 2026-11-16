import assert from 'node:assert/strict'
import test from 'node:test'
import { neutralizationBenchAdapter as heat } from '../src/features/simulations/data/neutralizationBenchAdapter.ts'
import { flameBenchAdapter as flame } from '../src/features/simulations/data/flameBenchAdapter.ts'
import { oxideBenchAdapter as oxide } from '../src/features/simulations/data/oxideBenchAdapter.ts'
import { displacementBenchAdapter as halogen } from '../src/features/simulations/data/displacementBenchAdapter.ts'
import { validateBenchAdapter, getBenchCore } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { useMeasurementLogStore as log } from '../src/features/simulations/state/useMeasurementLogStore.ts'
import {
  createInitialLabState,
  readMassG,
  readVolumeMl,
  readPh,
  pourLiquid,
  simulateTick,
} from '../src/features/simulations/engine/core/index.ts'
import { neutralizationLearningResult } from '../src/features/simulations/lib/benchLearningResults.ts'
import { formatReading } from '../src/features/simulations/lib/measurementLog.ts'

function setup(adapter) {
  const entries = new Map(),
    storage = {
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }
  const s = createBenchAdapterSession(adapter, () => storage)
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
function tick(s, n = 1) {
  for (let i = 0; i < n * 10; i++) {
    bench.getState().tick(100)
    bench.getState().react(100, {}, s.instrumentHeating())
    s.tickInstruments(100)
  }
}
function pour(s, from, to, volumeMl) {
  assert.equal(s.dispatch({ kind: 'transfer', from, to, volumeMl }), true)
  for (let i = 0; bench.getState().pour && i < 3000; i++) tick(s, 0.1)
  assert.equal(bench.getState().pour, null)
}
const mass = (s) =>
  Object.keys(bench.getState().lab.containers).reduce(
    (n, id) => n + readMassG(s.core.chemistry, bench.getState().lab, id),
    0,
  )
const temp = (s, id) =>
  s.recordReading({
    kind: 'temperature-reading',
    value: Number(bench.getState().lab.containers[id].temperatureC.toFixed(1)),
  })

test('four reviewed adapters validate with unique physical models and canonical logical IDs', () => {
  for (const a of [heat, flame, oxide, halogen]) {
    assert.deepEqual(validateBenchAdapter(a), [])
    assert.ok(a.core.chemistry.containers.every((c) => !c.id.includes('~')))
  }
  assert.equal(flame.core.chemistry.reactions.length, 0)
  assert.equal(
    flame.core.chemistry.substances.some((s) => s.state === 'gas'),
    false,
  )
  assert.equal(
    halogen.core.chemistry.substances.some((s) => s.id.includes('carbon-tetrachloride')),
    false,
  )
})

test('neutralization mixes cold additions thermally and releases heat per actual reacted mole, conserving mass', () => {
  const def = structuredClone(getBenchCore(heat).chemistry),
    c = def.containers.find((c) => c.id === 'calorimeter')
  c.thermal.coolingPerSecond = 0
  let lab = createInitialLabState(def)
  lab.containers.calorimeter = {
    temperatureC: 25,
    contents: { water: 100, 'hcl-aq': 0.05 * 36.461, 'naoh-aq': 0.05 * 39.997 },
  }
  const before = readMassG(def, lab, 'calorimeter')
  for (let i = 0; i < 20; i++) lab = simulateTick(def, lab, 0.1).state
  assert.ok(Math.abs(readMassG(def, lab, 'calorimeter') - before) < 1e-10)
  assert.ok(
    Math.abs((lab.containers.calorimeter.temperatureC - 25) * (before * 4.18 + 10) - 2865) < 1e-7,
  )
  assert.equal(lab.containers.calorimeter.contents['hcl-aq'], undefined)
  lab = createInitialLabState(def)
  lab.containers.calorimeter = { temperatureC: 50, contents: { water: 50 } }
  const targetC = 50 * 4.18 + 10,
    sourceC = readMassG(def, lab, 'beaker-100~2') * 4.18
  const mixed = pourLiquid(def, lab, 'beaker-100~2', 'calorimeter', 50).state
  assert.ok(
    Math.abs(
      mixed.containers.calorimeter.temperatureC -
        (targetC * 50 + sourceC * 25) / (targetC + sourceC),
    ) < 1e-10,
  )
})

test('protocol validation rejects broken instruments, phase pairs, doses and mixed capabilities', () => {
  const cases = [
    [heat, (a) => (a.neutralization.molarMass = 1)],
    [heat, (a) => (a.neutralization.baseId = a.neutralization.acidId)],
    [flame, (a) => (a.flame.samples[0].grams = -1)],
    [flame, (a) => (a.flame.loopId = 'missing-loop')],
    [halogen, (a) => (a.displacement.species[0].organicId = 'missing-species')],
    [halogen, (a) => (a.displacement.trials[0].reagentMl = 0)],
    [halogen, (a) => (a.transferAmountsMl['solvent-trial-1'] = NaN)],
    [oxide, (a) => (a.flame = flame.flame)],
  ]
  for (const [source, mutate] of cases) {
    const a = structuredClone(source)
    mutate(a)
    assert.ok(validateBenchAdapter(a).length > 0)
  }
})

test('real neutralization requires two baseline readings, actual mixing and a final reading; results use recorded temperatures', () => {
  const x = setup(heat),
    s = x.s
  try {
    const before = mass(s)
    assert.equal(
      s.dispatch({ kind: 'transfer', from: 'beaker-100~2', to: 'calorimeter', volumeMl: 50 }),
      false,
    )
    bench.getState().setLid('calorimeter', true)
    pour(s, 'beaker-100', 'calorimeter', 50)
    assert.equal(temp(s, 'calorimeter'), false)
    bench.getState().setLid('calorimeter', false)
    assert.equal(temp(s, 'calorimeter'), true)
    assert.equal(s.recordReading({ kind: 'temperature-reading', value: 28 }), false)
    assert.equal(temp(s, 'beaker-100~2'), true)
    bench.getState().setLid('calorimeter', true)
    pour(s, 'beaker-100~2', 'calorimeter', 50)
    assert.equal(s.status().stepIndex, 4)
    assert.ok(
      bench.getState().lab.containers.calorimeter.temperatureC > 30,
      'reaction runs during the pour without a mixing button',
    )
    bench.getState().setLid('calorimeter', false)
    assert.equal(temp(s, 'calorimeter'), true)
    assert.equal(s.status().completed, true)
    const r = neutralizationLearningResult(s)
    assert.ok(r.molarHeatKj < -50 && r.molarHeatKj > -58)
    assert.ok(Math.abs(r.moles - 0.05) < 1e-10)
    assert.ok(Math.abs(mass(s) - before) < 1e-9)
    s.save()
    assert.ok(decodeBenchAdapterSession([...x.entries.values()][0], heat))
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(log.getState().rows.length, 0)
  } finally {
    x.close()
  }
})

test('flame observations need actual traces, a lit aligned loop and exposure; hot tools are blocked and all material reaches waste', () => {
  const x = setup(flame),
    s = x.s,
    f = flame.flame
  try {
    const before = mass(s)
    for (const [i, sample] of f.samples.entries()) {
      assert.equal(s.transferFlameTrace(sample.stockId), true)
      assert.equal(s.recordReading({ kind: 'flame-reading', value: sample.colorCode }), false)
      bench.getState().setLit(f.burnerId, true)
      tick(s, 4)
      assert.equal(
        s.flameResult().emitting,
        false,
        'a lit burner alone does not expose a resting loop',
      )
      s.holdFlameLoop(true)
      tick(s, 3.2)
      assert.equal(s.flameResult().colorCode, sample.colorCode)
      assert.equal(
        s.recordReading({ kind: 'flame-reading', value: (sample.colorCode % 4) + 1 }),
        false,
      )
      assert.equal(s.recordReading({ kind: 'flame-reading', value: sample.colorCode }), true)
      assert.equal(s.transferFlameTrace(), false)
      assert.equal(bench.getState().checkHotTouch(f.loopId, {}), true)
      s.holdFlameLoop(false)
      bench.getState().setLit(f.burnerId, false)
      tick(s, 3)
      assert.equal(s.transferFlameTrace(), true)
      assert.equal(s.status().stepIndex, (i + 1) * 3)
    }
    assert.equal(s.status().completed, true)
    assert.ok(Math.abs(mass(s) - before) < 1e-12)
    assert.equal(log.getState().rows.length, 4)
    assert.equal(formatReading('flame-color', 2), 'Lilac')
    s.save()
    const saved = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(saved, flame))
    const bad = JSON.parse(saved)
    bad.auxiliary.flameExposureS = 1e9
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), flame), null)
    const wrong = JSON.parse(saved)
    wrong.measurements.rows[0].value = 4
    assert.equal(decodeBenchAdapterSession(JSON.stringify(wrong), flame), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    assert.deepEqual(bench.getState().lit, [])
  } finally {
    x.close()
  }
})

test('approved oxide comparison retains a hydroxide suspension and uses weak CO2 acidity rather than treating CO2 as strong acid', () => {
  const x = setup(oxide),
    s = x.s
  try {
    for (const [i, [from, to, value, group]] of [
      ['erlenmeyer-flask', 'beaker-100', 7, 'neutral'],
      ['erlenmeyer-flask~2', 'beaker-100~2', 10, 'basic'],
      ['erlenmeyer-flask~3', 'beaker-100~3', 5, 'acidic'],
    ].entries()) {
      pour(s, from, to, 5)
      assert.equal(s.status().stepIndex, i * 2 + 1)
      assert.equal(s.recordReading({ kind: 'indicator-reading', value, group }), false)
      s.testIndicator(to, 'universal-paper')
      assert.equal(s.recordReading({ kind: 'indicator-reading', value, group }), true)
    }
    assert.equal(s.status().completed, true)
    assert.ok(s.substanceAmount('beaker-100~2', 'mgoh2-solid') > 0)
    assert.ok(
      Math.abs(readPh(s.core.chemistry, bench.getState().lab, 'beaker-100~3') - 4.69) < 0.04,
    )
    assert.ok(readPh(s.core.chemistry, bench.getState().lab, 'beaker-100~2') > 10.2)
  } finally {
    x.close()
  }
})

test('all six halogen cases use balanced reaction/no-reaction outcomes, finite sources and actual conserved partition', () => {
  const x = setup(halogen),
    s = x.s,
    d = halogen.displacement
  try {
    const before = mass(s),
      volume = () =>
        Object.keys(bench.getState().lab.containers).reduce(
          (n, id) => n + readVolumeMl(s.core.chemistry, bench.getState().lab, id),
          0,
        ),
      beforeV = volume()
    assert.equal(s.addHalogen(), false)
    for (const [i, t] of d.trials.entries()) {
      pour(s, t.halideStockId, t.sampleId, t.halideMl)
      assert.equal(s.addHalogen(), true)
      tick(s, 0.2)
      pour(s, d.solventId, t.sampleId, 1)
      const code = [2, 3, 3, 2, 3, 3][i]
      assert.equal(
        s.recordReading({ kind: 'phase-reading', value: code, reactionOccurred: i < 3 }),
        false,
      )
      bench.getState().setStirring(t.sampleId, true)
      tick(s, 4)
      assert.equal(
        s.recordReading({ kind: 'phase-reading', value: code, reactionOccurred: i < 3 }),
        false,
      )
      bench.getState().setStirring(t.sampleId, false)
      const observed = s.phaseResult(t.sampleId)
      assert.equal(observed.ready, true)
      assert.equal(observed.colorCode, code)
      assert.equal(observed.reactionOccurred, i < 3)
      assert.equal(
        s.recordReading({ kind: 'phase-reading', value: code, reactionOccurred: i >= 3 }),
        false,
      )
      assert.equal(
        s.recordReading({ kind: 'phase-reading', value: code, reactionOccurred: i < 3 }),
        true,
      )
    }
    assert.equal(s.status().completed, true)
    assert.ok(Math.abs(mass(s) - before) < 1e-9)
    assert.ok(Math.abs(volume() - beforeV) < 1e-8)
    assert.equal(log.getState().rows.length, 6)
    assert.equal(formatReading('layer-color', 2), 'Orange upper layer · No displacement')
    s.save()
    const json = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, halogen))
    const bad = JSON.parse(json)
    bad.measurements.rows[0].value = 2
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), halogen), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
  } finally {
    x.close()
  }
})

test('new protocol sessions pause in Free, preserve conflicting resume, reject old/corrupt data and isolate experiment identity', () => {
  for (const adapter of [heat, flame, oxide, halogen]) {
    const x = setup(adapter),
      s = x.s
    try {
      safety.getState().setMode('free')
      if (adapter.flame) s.transferFlameTrace(adapter.flame.samples[0].stockId)
      else {
        const action = s.core.guidedSteps[0].expectedAction
        if (adapter.neutralization) bench.getState().setLid('calorimeter', true)
        pour(s, action.from, action.to, adapter.initialPourMl)
      }
      assert.equal(s.status().stepIndex, 0)
      safety.getState().setMode('guided')
      assert.equal(s.status().resumeIssue, true)
      s.save()
      const json = [...x.entries.values()][0]
      assert.ok(decodeBenchAdapterSession(json, adapter))
      for (const mutate of [
        (v) => (v.schemaVersion = 3),
        (v) => (v.experimentId = 'other'),
        (v) => (v.definitionVersion = 'old'),
      ]) {
        const bad = JSON.parse(json)
        mutate(bad)
        assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
      }
      assert.equal(decodeBenchAdapterSession('{', adapter), null)
      s.deactivate()
      s.activate()
      assert.equal(s.status().resumeIssue, true)
      s.reset()
      assert.equal(s.status().stepIndex, 0)
      assert.equal(s.status().resumeIssue, false)
    } finally {
      x.close()
    }
  }
})
