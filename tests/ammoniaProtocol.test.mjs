import assert from 'node:assert/strict'
import test from 'node:test'
import { ammoniaBenchAdapter as adapter } from '../src/features/simulations/data/ammoniaBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createInitialLabState,
  simulateTick,
  readMassG,
  readPh,
  readVolumeMl,
  transferMaterial,
} from '../src/features/simulations/engine/core/index.ts'
import { gasPressureKpa, ATM_KPA } from '../src/features/simulations/engine/core/gasApparatus.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'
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
      readiness.setState({ goggles: false })
    },
  }
}
const tick = (s, seconds) => {
  for (let i = 0; i < seconds * 10; i++) bench.getState().react(100, {}, s.instrumentHeating())
}
function prepare(s) {
  s.dispatch({ kind: 'transfer', from: 'beaker-1000~2', to: 'beaker-1000', volumeMl: 250 })
  for (let n = 0; bench.getState().pour && n < 1000; n++) bench.getState().tick(100)
  s.operateAmmonia('extract')
  s.operateAmmonia('indicator')
  readiness.setState({ goggles: true })
  s.operateAmmonia('connect')
  assert.equal(s.operateAmmonia('load'), true)
}
test('ammonia apparatus consumes finite reactants and dryer, conserves all mass including hood gas and retains air', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const bad = structuredClone(adapter)
  bad.core.chemistry.substances.find((s) => s.id === 'ammonia-gas').molarMassGPerMol = 0
  assert.ok(validateBenchAdapter(bad).length > 0)
  const d = getBenchCore(adapter).chemistry
  let lab = createInitialLabState(d)
  lab = { ...lab, gasApparatus: { phase: 'collecting', triggered: false, extracting: true } }
  const total = (s) =>
      Object.keys(s.containers).reduce((n, id) => n + readMassG(d, s, id), 0) +
      Object.values(s.releasedGasG).reduce((a, b) => a + b, 0),
    before = total(lab)
  lab = transferMaterial(d, lab, {
    from: 'watch-glass',
    to: 'hard-glass-tube',
    substanceId: 'ammonium-chloride',
    amount: 1,
  }).state
  for (let i = 0; i < 1100; i++) lab = simulateTick(d, lab, 0.1).state
  assert.ok(Math.abs(total(lab) - before) < 1e-7)
  assert.ok((lab.containers['round-bottom-flask'].contents['ammonia-gas'] ?? 0) > 0.135)
  assert.ok(lab.containers['round-bottom-flask'].contents.air > 0.03)
  assert.equal(lab.containers['round-bottom-flask'].contents['water-vapour'], undefined)
  assert.ok(lab.containers['hard-glass-tube~2'].contents['calcium-oxide'] < 0.2)
  assert.ok(Math.abs(gasPressureKpa(d, lab, 'round-bottom-flask') - ATM_KPA) < 1e-7)
})
test('actual ammonia controls require safe collection/isolation and pressure-driven water; only evidence completes', () => {
  const x = setup(),
    s = x.s
  try {
    assert.equal(s.operateAmmonia('heat'), false)
    assert.equal(s.operateAmmonia('load'), false)
    assert.equal(s.dispatch({ kind: 'observe' }), false)
    prepare(s)
    assert.equal(s.status().stepIndex, 3)
    s.operateAmmonia('heat')
    tick(s, 35)
    assert.equal(s.operateAmmonia('isolate'), false, 'heating cannot remain on while isolating')
    assert.equal(s.dispatch({ kind: 'observe' }), true, s.status().message)
    s.operateAmmonia('heat')
    assert.equal(s.operateAmmonia('isolate'), true)
    s.operateAmmonia('jet')
    tick(s, 2)
    assert.equal(readVolumeMl(s.core.chemistry, bench.getState().lab, 'round-bottom-flask'), 0)
    const before = readVolumeMl(s.core.chemistry, bench.getState().lab, 'beaker-1000')
    s.operateAmmonia('inject')
    tick(s, 0.1)
    assert.ok(s.ammoniaPressure() < ATM_KPA)
    assert.ok(
      s.substanceAmount('round-bottom-flask', 'ammonia-gas') > 0,
      'one trigger does not instantly dissolve all ammonia',
    )
    tick(s, 25)
    const water = readVolumeMl(s.core.chemistry, bench.getState().lab, 'round-bottom-flask')
    assert.ok(water > 150 && water < 240, JSON.stringify({ water, lab: bench.getState().lab }))
    assert.ok(
      Math.abs(
        water + readVolumeMl(s.core.chemistry, bench.getState().lab, 'beaker-1000') - before,
      ) < 1e-7,
    )
    assert.equal(s.dispatch({ kind: 'observe' }), true)
    s.testIndicator('round-bottom-flask', 'universal-paper')
    assert.equal(
      s.recordReading({
        kind: 'indicator-reading',
        value: Math.round(readPh(s.core.chemistry, bench.getState().lab, 'round-bottom-flask')),
        group: 'basic',
      }),
      true,
    )
    assert.equal(s.status().completed, true)
    s.save()
    const json = [...x.entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, adapter))
    const bad = JSON.parse(json)
    bad.bench.lab.gasApparatus.phase = 'sealed-heating'
    assert.equal(decodeBenchAdapterSession(JSON.stringify(bad), adapter), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    assert.deepEqual(bench.getState().lit, [])
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.ammoniaState().phase, 'disconnected')
  } finally {
    x.close()
  }
})
test('apparatus movement isolates and stops heat; Free mode preserves evidence and requires explicit reset', () => {
  const x = setup(),
    s = x.s
  try {
    prepare(s)
    s.operateAmmonia('heat')
    scene.setState((z) => ({ positions: { ...z.positions, 'hard-glass-tube': { x: 2, z: 2 } } }))
    assert.equal(s.ammoniaState().phase, 'isolated')
    assert.deepEqual(bench.getState().lit, [])
    assert.equal(s.status().resumeIssue, true)
    s.reset()
    safety.getState().setMode('free')
    prepare(s)
    tick(s, 10)
    assert.equal(s.status().stepIndex, 0)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
  } finally {
    x.close()
  }
})
