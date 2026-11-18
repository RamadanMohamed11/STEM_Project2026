import assert from 'node:assert/strict'
import test from 'node:test'
import { catalysisBenchAdapter as adapter } from '../src/features/simulations/data/catalysisBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createInitialLabState,
  simulateTick,
  readMassG,
  pourLiquid,
  transferMaterial,
} from '../src/features/simulations/engine/core/index.ts'
import { readGasVolumeMl } from '../src/features/simulations/engine/core/gasCollection.ts'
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
  const action = s.core.guidedSteps[s.status().stepIndex].expectedAction
  assert.equal(
    s.dispatch({ kind: 'transfer', from: action.from, to: action.to, volumeMl: 20 }),
    true,
  )
  for (let n = 0; bench.getState().pour && n < 1500; n++) {
    bench.getState().tick(100)
    bench.getState().react(100, {}, s.instrumentHeating(), s.instrumentGasOutlets())
  }
  assert.equal(bench.getState().pour, null)
}
function read(s) {
  assert.equal(s.captureGasReadings(), true, s.status().message)
  const h = s.gasCapture()
  assert.equal(
    s.recordReading({
      kind: 'gas-pair-reading',
      value: Number(h.first.toFixed(1)),
      secondValue: Number(h.second.toFixed(1)),
    }),
    true,
    s.status().message,
  )
}
test('catalyst speeds finite first-order decomposition, retains its mass and conserves all material including collected/vented oxygen', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const d = getBenchCore(adapter).chemistry
  let lab = createInitialLabState(d)
  const mass = (s) =>
      Object.keys(s.containers).reduce((m, id) => m + readMassG(d, s, id), 0) +
      Object.values(s.releasedGasG).reduce((a, b) => a + b, 0),
    before = mass(lab)
  for (const id of ['erlenmeyer-flask', 'erlenmeyer-flask~2'])
    lab = pourLiquid(d, lab, 'beaker-1000', id, 20).state
  lab = transferMaterial(d, lab, {
    from: 'watch-glass',
    to: 'erlenmeyer-flask~2',
    substanceId: 'manganese-dioxide',
    amount: 0.05,
  }).state
  const connectedGasOutlets = d.gasOutlets.map((o) => o.id)
  for (let n = 0; n < 300; n++) lab = simulateTick(d, lab, 0.1, { connectedGasOutlets }).state
  assert.ok(readGasVolumeMl(d, lab, 'gas-syringe~2') > 15)
  assert.ok(readGasVolumeMl(d, lab, 'gas-syringe') < 0.2)
  assert.equal(lab.containers['erlenmeyer-flask~2'].contents['manganese-dioxide'], 0.05)
  assert.ok(Math.abs(mass(lab) - before) < 1e-7)
  const captured = readGasVolumeMl(d, lab, 'gas-syringe~2')
  lab = simulateTick(d, lab, 10).state
  assert.equal(readGasVolumeMl(d, lab, 'gas-syringe~2'), captured)
  assert.ok(lab.releasedGasG['oxygen-gas'] > 0)
  assert.ok(Math.abs(mass(lab) - before) < 1e-7)
})
test('paired captured readings use model timestamps and actual outcomes; refresh/reset and corrupt data are handled', () => {
  const x = setup(),
    s = x.s
  try {
    assert.equal(s.addCatalyst(), false)
    pour(s)
    pour(s)
    assert.equal(s.status().stepIndex, 2)
    read(s)
    assert.equal(s.addCatalyst(), true)
    assert.equal(s.captureGasReadings(), false)
    for (let n = 0; n < 310; n++)
      bench.getState().react(100, {}, s.instrumentHeating(), s.instrumentGasOutlets())
    assert.equal(s.captureGasReadings(), true)
    assert.equal(s.recordReading({ kind: 'gas-pair-reading', value: 99, secondValue: 99 }), false)
    read(s)
    assert.equal(s.status().completed, true)
    assert.ok(s.kineticsResult().catalysedRate > s.kineticsResult().controlRate)
    s.save()
    const json = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, adapter))
    const bad = JSON.parse(json)
    bad.bench.lab.containers['gas-syringe'].contents['oxygen-gas'] = 100
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.gasCapture(), null)
  } finally {
    x.close()
  }
})
test('Free-mode pours and changed collection paths cannot advance or fabricate guided evidence', () => {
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
    pour(s)
    scene.setState((p) => ({ positions: { ...p.positions, 'gas-syringe': { x: 2, z: 1 } } }))
    assert.equal(s.instrumentGasOutlets().length, 0)
    assert.equal(s.status().resumeIssue, true)
    assert.equal(s.captureGasReadings(), false)
  } finally {
    x.close()
  }
})
