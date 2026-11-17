import { idealGasVolumeMl } from '../src/features/simulations/engine/core/gasApparatus.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { sodiumBenchAdapter as adapter } from '../src/features/simulations/data/sodiumBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createInitialLabState,
  simulateTick,
  transferMaterial,
  readMassG,
  readPh,
  pourLiquid,
} from '../src/features/simulations/engine/core/index.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { useLabReadinessStore as readiness } from '../src/features/safety/state/useLabReadinessStore.ts'

test('sodium finite stoichiometry conserves mass including released gas and uses neutral metal particles', () => {
  assert.deepEqual(validateBenchAdapter(adapter), [])
  const d = getBenchCore(adapter).chemistry
  let lab = createInitialLabState(d)
  const mass = (s) =>
    Object.keys(s.containers).reduce((n, id) => n + readMassG(d, s, id), 0) +
    Object.values(s.releasedGasG ?? {}).reduce((a, b) => a + b, 0)
  const before = mass(lab)
  lab = pourLiquid(d, lab, 'beaker-1000~2', 'beaker-1000', 500).state
  lab = transferMaterial(d, lab, {
    from: 'watch-glass',
    to: 'beaker-1000',
    substanceId: 'sodium-metal',
    amount: 0.05,
  }).state
  for (let i = 0; i < 150; i++) lab = simulateTick(d, lab, 0.1).state
  assert.ok(Math.abs(mass(lab) - before) < 1e-7)
  assert.ok(lab.releasedGasG['hydrogen-gas'] > 0.0021)
  assert.ok(
    idealGasVolumeMl(lab.releasedGasG['hydrogen-gas'], 2.016) > 26 &&
      idealGasVolumeMl(lab.releasedGasG['hydrogen-gas'], 2.016) < 27,
  )
  assert.equal(lab.containers['beaker-1000'].contents['sodium-metal'], undefined)
  assert.ok(readPh(d, lab, 'beaker-1000') > 11)
  assert.ok(
    lab.containers['beaker-1000'].temperatureC > 25.15 &&
      lab.containers['beaker-1000'].temperatureC < 25.3,
  )
  assert.equal(d.substances.find((s) => s.id === 'sodium-metal').particles[0].species.formula, 'Na')
  assert.equal(d.reactions[0].effects.includes('flame'), false)
})
test('tool and PPE guards, true completion, restore/reset and Free mode remain authoritative', () => {
  const entries = new Map(),
    s = createBenchAdapterSession(adapter, () => ({
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    }))
  try {
    s.activate()
    s.save()
    assert.ok(
      decodeBenchAdapterSession([...entries.values()][0], adapter),
      'fresh gas ledger can restore before reaction',
    )
    readiness.setState({ goggles: false })
    assert.equal(s.operateSodium('place'), false)
    assert.equal(
      s.dispatch({ kind: 'transfer', from: 'beaker-1000~2', to: 'beaker-1000', volumeMl: 500 }),
      true,
    )
    for (let n = 0; bench.getState().pour && n < 1000; n++) bench.getState().tick(100)
    assert.equal(s.status().stepIndex, 1)
    assert.equal(s.operateSodium('indicator'), true)
    assert.equal(s.recordReading({ kind: 'temperature-reading', value: 25 }), true)
    assert.equal(s.operateSodium('take'), false)
    s.operateSodium('shield')
    readiness.setState({ goggles: true })
    assert.equal(s.operateSodium('take'), true)
    assert.equal(s.operateSodium('place'), true)
    assert.equal(s.recordReading({ kind: 'temperature-reading', value: 25 }), false)
    for (let i = 0; i < 150; i++) bench.getState().react(100)
    assert.equal(
      s.recordReading({
        kind: 'temperature-reading',
        value: Number(bench.getState().lab.containers['beaker-1000'].temperatureC.toFixed(1)),
      }),
      true,
    )
    s.testIndicator('beaker-1000', 'universal-paper')
    assert.equal(
      s.recordReading({
        kind: 'indicator-reading',
        value: Math.round(readPh(s.core.chemistry, bench.getState().lab, 'beaker-1000')),
        group: 'basic',
      }),
      true,
    )
    assert.equal(s.status().completed, true)
    s.save()
    const json = [...entries.values()][0]
    assert.ok(decodeBenchAdapterSession(json, adapter))
    const corrupt = JSON.parse(json)
    corrupt.bench.lab.releasedGasG['hydrogen-gas'] = -1
    assert.equal(decodeBenchAdapterSession(JSON.stringify(corrupt), adapter), null)
    s.deactivate()
    s.activate()
    assert.equal(s.status().completed, true)
    s.reset()
    assert.equal(s.status().stepIndex, 0)
    safety.getState().setMode('free')
    s.dispatch({ kind: 'transfer', from: 'beaker-1000~2', to: 'beaker-1000', volumeMl: 500 })
    for (let n = 0; bench.getState().pour && n < 1000; n++) bench.getState().tick(100)
    assert.equal(s.status().stepIndex, 0)
    safety.getState().setMode('guided')
    assert.equal(s.status().resumeIssue, true)
  } finally {
    s.deactivate()
    bench.getState().reset()
    scene.getState().resetEquipment()
    readiness.setState({ goggles: false })
  }
})
