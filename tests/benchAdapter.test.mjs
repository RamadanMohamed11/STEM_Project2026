import assert from 'node:assert/strict'
import test from 'node:test'
import { benchAdapterFixture as fixture } from '../src/features/simulations/dev/benchAdapterFixture.ts'
import { validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
  activateBenchAdapter,
  restoreSaltLaboratory,
  getActiveBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import {
  useBenchLiquidsStore as bench,
  benchVolumeMl,
} from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { useSaltSimulationStore as salt } from '../src/features/simulations/state/useSaltSimulationStore.ts'
import { captureLabSession } from '../src/features/simulations/state/labSessionPersistence.ts'
import {
  isBenchAdapterForExperiment,
  getRegisteredExperimentIds,
  allCoreExperiments,
} from '../src/features/simulations/lib/simulationRegistry.ts'
import { egyptianExperiments } from '../src/features/curriculum/data/egyptianCurriculum.ts'
import { BENCH_SUBSTANCES } from '../src/features/simulations/lib/benchLiquids.ts'

test('configured snapshot validation uses engine volume, never treating dissolved grams as millilitres', () => {
  const adapter = structuredClone(fixture)
  adapter.core.chemistry.substances.push({
    id: 'model-solute',
    name: 'Model solute',
    formula: '',
    state: 'aqueous',
    color: '#ffffff',
  })
  adapter.core.allowedSubstances.push('model-solute')
  const m = memory()
  const s = createBenchAdapterSession(adapter, () => m)
  try {
    s.activate()
    const b = bench.getState()
    bench.setState({
      lab: {
        ...b.lab,
        containers: {
          ...b.lab.containers,
          [to]: { temperatureC: 22, contents: { water: 40, 'model-solute': 80 } },
        },
      },
    })
    s.save()
    const saved = decodeBenchAdapterSession([...m.entries.values()][0], adapter)
    assert.ok(saved)
    assert.equal(saved.bench.lab.containers[to].contents['model-solute'], 80)
  } finally {
    s.deactivate()
    bench.getState().reset()
    scene.getState().resetEquipment()
  }
})

test('a visually similar wrong liquid cannot validate a water-transfer step', () => {
  const adapter = structuredClone(fixture)
  adapter.core.chemistry.substances = BENCH_SUBSTANCES
  adapter.core.allowedSubstances = BENCH_SUBSTANCES.map((s) => s.id)
  adapter.core.chemistry.containers[0].initialContents = [
    { substanceId: 'hydrochloric-acid', amount: 80 },
  ]
  const s = createBenchAdapterSession(adapter, () => memory())
  try {
    s.activate()
    run(s)
    assert.equal(s.status().stepIndex, 0)
    assert.equal(s.status().completed, false)
  } finally {
    s.deactivate()
    bench.getState().reset()
    scene.getState().resetEquipment()
  }
})

test('an interrupted physical transfer retains its quantities, pauses validation and requests explicit reset', () => {
  const x = setup()
  try {
    x.session.dispatch({ kind: 'transfer', from, to, volumeMl: 40 })
    for (let n = 0; n < 8; n++) bench.getState().tick(100)
    const actual = benchVolumeMl(bench.getState(), to)
    assert.ok(actual > 0 && actual < 40)
    x.session.suspend()
    assert.equal(x.session.status().stepIndex, 0)
    assert.equal(x.session.status().resumeIssue, true)
    assert.equal(benchVolumeMl(bench.getState(), to), actual)
    assert.equal(x.session.dispatch({ kind: 'observe' }), false)
  } finally {
    x.cleanup()
  }
})

test('continuous engine changes coalesce to at most one scheduled storage write each second', async () => {
  const writes = []
  const m = memory()
  const s = createBenchAdapterSession(fixture, () => ({
    ...m,
    setItem: (key, value) => {
      writes.push(Date.now())
      m.setItem(key, value)
    },
  }))
  const update = () => {
    const b = bench.getState()
    bench.setState({ lab: { ...b.lab, timeS: b.lab.timeS + 0.1 } })
  }
  try {
    s.activate()
    for (let n = 0; n < 100; n++) update()
    await new Promise((resolve) => setTimeout(resolve, 30))
    assert.equal(writes.length, 1)
    for (let n = 0; n < 100; n++) update()
    await new Promise((resolve) => setTimeout(resolve, 100))
    assert.equal(writes.length, 1)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    assert.equal(writes.length, 2)
    assert.ok(writes[1] - writes[0] >= 990)
  } finally {
    s.deactivate()
    bench.getState().reset()
    scene.getState().resetEquipment()
  }
})

test('rejecting an unsupported adapter leaves the outgoing session untouched', () => {
  const before = captureLabSession()
  const invalid = { ...fixture, core: { ...fixture.core, guidedSteps: [] } }
  assert.throws(() => activateBenchAdapter(invalid), /Unsupported laboratory adapter/)
  assert.deepEqual(captureLabSession(), before)
})

const from = 'beaker-1000',
  to = 'beaker-100'
function memory() {
  const entries = new Map()
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
    entries,
  }
}
function finishPour() {
  for (let n = 0; bench.getState().pour && n < 2000; n++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}
function run(session, volumeMl = 40) {
  assert.equal(session.dispatch({ kind: 'transfer', from, to, volumeMl }), true)
  finishPour()
}
function setup() {
  const storage = memory()
  const session = createBenchAdapterSession(fixture, () => storage)
  session.activate()
  return {
    session,
    storage,
    cleanup() {
      session.deactivate()
      bench.getState().reset()
      scene.getState().resetEquipment()
    },
  }
}

test('adapter validation checks model mapping, supported actions and matching identity; production registers the fourteen reviewed laboratories', () => {
  assert.deepEqual(validateBenchAdapter(fixture), [])
  assert.deepEqual(getRegisteredExperimentIds(), [
    'exp-salt-water-001',
    'exp-volume-002',
    'exp-ph-003',
    'exp-colloids-004',
    'exp-titration-005',
    'exp-heat-dissolution-006',
    'exp-heat-neutralization-007',
    'exp-flame-tests-008',
    'exp-oxides-009',
    'exp-halogen-displacement-010',
    'exp-conductivity-011',
    'exp-sodium-water-012',
    'exp-ammonia-prep-013',
    'exp-catalysis-014',
    'exp-anions-015',
    'exp-cations-016',
    'exp-volumetric-titration-017',
    'exp-equilibrium-018',
    'exp-daniell-cell-019',
    'exp-electrolysis-020',
    'exp-organic-detection-021',
    'exp-esterification-023',
  ])
  assert.equal(allCoreExperiments.length, 22)
  const volume = egyptianExperiments.find((e) => e.id === fixture.core.experimentId)
  assert.equal(
    isBenchAdapterForExperiment(volume, fixture),
    true,
    'planned is never activated by a definition',
  )
  assert.equal(isBenchAdapterForExperiment({ ...volume, status: 'demo' }, fixture), true)
  assert.equal(
    isBenchAdapterForExperiment({ ...volume, id: 'wrong', status: 'demo' }, fixture),
    false,
  )
  assert.ok(
    validateBenchAdapter({
      ...fixture,
      core: {
        ...fixture.core,
        guidedSteps: [
          { ...fixture.core.guidedSteps[0], expectedAction: { kind: 'heat', containerId: to } },
        ],
      },
    }).some((s) => s.includes('Unsupported action')),
  )
  assert.ok(
    validateBenchAdapter({
      ...fixture,
      core: {
        ...fixture.core,
        chemistry: {
          ...fixture.core.chemistry,
          containers: fixture.core.chemistry.containers.map((c) => ({
            ...c,
            capacity: { value: 999, unit: 'mL' },
          })),
        },
      },
    }).length,
  )
})

test('real bench pouring conserves water; only matching physical action and valid observation complete the workflow', () => {
  const x = setup()
  try {
    const { session } = x
    assert.equal(session.status().completed, false)
    assert.equal(session.dispatch({ kind: 'observe' }), false)
    assert.equal(session.dispatch({ kind: 'transfer', from: 'water', to, volumeMl: 40 }), false)
    assert.equal(session.dispatch({ kind: 'transfer', from, to, volumeMl: NaN }), false)
    run(session)
    assert.equal(session.status().stepIndex, 1)
    assert.equal(session.status().completed, false)
    assert.ok(Math.abs(session.readings().reduce((n, r) => n + r.volumeMl, 0) - 80) < 0.0001)
    assert.equal(session.dispatch({ kind: 'observe' }), true)
    assert.equal(session.status().completed, true)
    assert.equal(session.status().stepIndex, 2)
    assert.equal(session.dispatch({ kind: 'observe' }), false)
  } finally {
    x.cleanup()
  }
})

test('wrong quantities and Free actions never silently advance guided evidence', () => {
  const x = setup()
  try {
    run(x.session, 10)
    assert.equal(x.session.status().stepIndex, 0)
    safety.getState().setMode('free')
    run(x.session, 30)
    assert.equal(x.session.status().stepIndex, 0)
    safety.getState().setMode('guided')
    assert.equal(x.session.status().stepIndex, 0)
    assert.equal(x.session.status().resumeIssue, true)
    assert.equal(x.session.dispatch({ kind: 'observe' }), false)
    x.session.reset()
    assert.equal(x.session.status().resumeIssue, false)
    assert.equal(x.session.status().stepIndex, 0)
    assert.equal(benchVolumeMl(bench.getState(), from), 80)
  } finally {
    x.cleanup()
  }
})

test('Free round trip without a bench change preserves guided progress and can resume', () => {
  const x = setup()
  try {
    run(x.session)
    safety.getState().setMode('free')
    safety.getState().setMode('guided')
    assert.equal(x.session.status().stepIndex, 1)
    assert.equal(x.session.status().resumeIssue, false)
    assert.equal(x.session.dispatch({ kind: 'observe' }), true)
  } finally {
    x.cleanup()
  }
})

test('same-tab round trip restores core quantities, layout, mode and evidence without serializing transient UI', () => {
  const x = setup()
  try {
    run(x.session)
    scene.getState().rotate(from, 1)
    x.session.save()
    const json = [...x.storage.entries.values()][0]
    const saved = decodeBenchAdapterSession(json, fixture)
    assert.equal(saved.evidence.length, 1)
    assert.equal('pour' in saved.bench, false)
    assert.equal('open' in saved.measurements, false)
    x.session.deactivate()
    const other = createBenchAdapterSession(fixture, () => x.storage)
    try {
      other.activate()
      assert.equal(other.status().restored, true)
      assert.equal(other.status().stepIndex, 1)
      assert.equal(other.status().completed, false)
      assert.ok(Math.abs(other.readings()[1].volumeMl - 40) < 0.01)
      assert.equal(scene.getState().rotations[from], saved.scene.rotations[from])
    } finally {
      other.deactivate()
    }
  } finally {
    x.cleanup()
  }
})

test('invalid JSON, schema, identity, version, layout, liquid quantities and forged completion are discarded atomically', () => {
  const x = setup()
  try {
    x.session.save()
    const json = [...x.storage.entries.values()][0]
    assert.equal(decodeBenchAdapterSession('{bad', fixture), null)
    for (const mutate of [
      (s) => (s.schemaVersion = 99),
      (s) => (s.experimentId = 'other'),
      (s) => (s.definitionVersion = 'old'),
      (s) => (s.scene.positions[from].x = Infinity),
      (s) => (s.bench.lab.containers[to].contents.water = -1),
      (s) =>
        (s.evidence = [
          { stepId: 'transfer-water', kind: 'transfer' },
          { stepId: 'observe-water', kind: 'observe' },
        ]),
    ]) {
      const s = JSON.parse(json)
      mutate(s)
      assert.equal(decodeBenchAdapterSession(JSON.stringify(s), fixture), null)
    }
  } finally {
    x.cleanup()
  }
})

test('reset clears the stored slot, and denied browser storage still preserves a switched memory session', () => {
  const x = setup()
  try {
    run(x.session)
    x.session.save()
    assert.equal(x.storage.entries.size, 1)
    x.session.reset()
    assert.equal(x.storage.entries.size, 0)
    assert.equal(x.session.status().stepIndex, 0)
  } finally {
    x.cleanup()
  }
  const denied = () => {
    throw new Error('Private mode')
  }
  const s = createBenchAdapterSession(fixture, denied)
  try {
    s.activate()
    run(s)
    s.deactivate()
    s.activate()
    assert.equal(s.status().stepIndex, 1)
    assert.ok(Math.abs(s.readings()[1].volumeMl - 40) < 0.01)
  } finally {
    s.deactivate()
    bench.getState().reset()
    scene.getState().resetEquipment()
  }
})

test('switching salt → bench → salt retains the authoritative salt workflow and its practice bench in memory', () => {
  salt.getState().reset()
  scene.getState().resetEquipment()
  salt.getState().emit({ type: 'SAFETY_ACKNOWLEDGED' })
  const original = captureLabSession()
  const s = activateBenchAdapter(fixture)
  run(s)
  assert.equal(s.status().stepIndex, 1)
  assert.equal(salt.getState().workflow.stepIndex, original.salt.workflow.stepIndex)
  restoreSaltLaboratory()
  const restored = captureLabSession()
  assert.deepEqual(restored.salt, original.salt)
  assert.deepEqual(restored.scene, original.scene)
  assert.deepEqual(restored.bench, original.bench)
  const resumed = activateBenchAdapter(fixture)
  assert.equal(resumed.status().stepIndex, 1)
  restoreSaltLaboratory()
})

test('results and navigation cannot read a different experiment or definition version', () => {
  const s = activateBenchAdapter(fixture)
  try {
    assert.equal(getActiveBenchAdapterSession(fixture.core.experimentId, fixture.core), s)
    assert.equal(getActiveBenchAdapterSession('other', fixture.core), null)
    assert.equal(
      getActiveBenchAdapterSession(fixture.core.experimentId, { ...fixture.core, version: 'old' }),
      null,
    )
    assert.equal(
      getActiveBenchAdapterSession(fixture.core.experimentId, {
        ...fixture.core,
        id: 'other-definition',
      }),
      null,
    )
  } finally {
    restoreSaltLaboratory()
  }
})
