import assert from 'node:assert/strict'
import test from 'node:test'
import { volumeBenchAdapter as volume } from '../src/features/simulations/data/volumeBenchAdapter.ts'
import { phBenchAdapter as ph, phSamples } from '../src/features/simulations/data/phBenchAdapter.ts'
import { getBenchCore, validateBenchAdapter } from '../src/features/simulations/lib/benchAdapter.ts'
import {
  createBenchAdapterSession,
  decodeBenchAdapterSession,
} from '../src/features/simulations/state/benchAdapterSession.ts'
import { useBenchLiquidsStore as bench } from '../src/features/simulations/state/useBenchLiquidsStore.ts'
import { useMeasurementLogStore as log } from '../src/features/simulations/state/useMeasurementLogStore.ts'
import { useLabSafetyStore as safety } from '../src/features/simulations/state/useLabSafetyStore.ts'
import { useLabSceneStore as scene } from '../src/features/simulations/state/useLabSceneStore.ts'
import { indicatorResult, phGroup } from '../src/features/simulations/lib/indicators.ts'
import { readPh, readVolumeMl } from '../src/features/simulations/engine/core/index.ts'

const memory = () => {
  const rows = new Map()
  return {
    getItem: (k) => rows.get(k) ?? null,
    setItem: (k, v) => rows.set(k, v),
    removeItem: (k) => rows.delete(k),
    rows,
  }
}
function setup(adapter) {
  const storage = memory(),
    session = createBenchAdapterSession(adapter, () => storage)
  session.activate()
  return {
    session,
    storage,
    close() {
      session.deactivate()
      bench.getState().reset()
      scene.getState().resetEquipment()
    },
  }
}
function pour(session, from, to, volumeMl) {
  assert.equal(session.dispatch({ kind: 'transfer', from, to, volumeMl }), true)
  for (let n = 0; bench.getState().pour && n < 2000; n++) bench.getState().tick(100)
  assert.equal(bench.getState().pour, null)
}
const actual = (id) => readVolumeMl(bench.getState().definition, bench.getState().lab, id)

test('both production adapters validate; physical instance projection is cached and preserves logical source definitions', () => {
  for (const adapter of [volume, ph]) {
    assert.deepEqual(validateBenchAdapter(adapter), [])
    const core = getBenchCore(adapter)
    assert.equal(getBenchCore(adapter), core)
    assert.ok(
      core.chemistry.containers.every((c) => adapter.initialLayout.placedIds.includes(c.id)),
    )
    assert.notEqual(core.chemistry, adapter.core.chemistry)
  }
  assert.equal(volume.core.chemistry.containers[1].id, 'cylinder')
  assert.equal(getBenchCore(volume).guidedSteps[0].expectedAction.to, 'graduated-cylinder~2')
})

test('volume requires actual fill, eye level, bottom meniscus and a student estimate; no observation shortcut', () => {
  const x = setup(volume),
    s = x.session
  try {
    assert.equal(
      s.recordReading({ kind: 'volume-reading', value: 43, eyeLevel: true, bottom: true }),
      false,
    )
    pour(s, 'beaker~2', 'graduated-cylinder~2', 42.6)
    assert.equal(s.status().stepIndex, 1)
    assert.equal(s.dispatch({ kind: 'observe' }), false)
    for (const reading of [
      { value: 43, eyeLevel: false, bottom: true },
      { value: 43, eyeLevel: true, bottom: false },
      { value: 80, eyeLevel: true, bottom: true },
      { value: 42.6, eyeLevel: true, bottom: true },
      { value: NaN, eyeLevel: true, bottom: true },
    ])
      assert.equal(s.recordReading({ kind: 'volume-reading', ...reading }), false)
    assert.equal(log.getState().rows.length, 0)
    assert.equal(
      s.recordReading({ kind: 'volume-reading', value: 43, eyeLevel: true, bottom: true }),
      true,
    )
    assert.equal(log.getState().rows[0].value, 43)
    assert.equal(log.getState().rows[0].instrument, 'graduated-cylinder')
    assert.equal(s.status().completed, false)
    pour(s, 'graduated-cylinder~2', 'beaker-100', 42.6)
    assert.equal(s.status().completed, true)
    assert.ok(
      Math.abs(actual('beaker~2') + actual('graduated-cylinder~2') + actual('beaker-100') - 180) <
        1e-6,
    )
    s.save()
    const saved = [...x.storage.rows.values()][0]
    assert.ok(decodeBenchAdapterSession(saved, volume))
    const corrupt = JSON.parse(saved)
    corrupt.evidence[1].readingId = 'missing'
    assert.equal(decodeBenchAdapterSession(JSON.stringify(corrupt), volume), null)
  } finally {
    x.close()
  }
})

test('indicator transition matrix is consistent, including neutral methyl orange and inconclusive colorless phenolphthalein', () => {
  assert.equal(indicatorResult('methyl-orange', 3).colorName, 'Red')
  assert.equal(indicatorResult('methyl-orange', 3.7).colorName, 'Orange')
  for (const value of [7, 11])
    assert.equal(indicatorResult('methyl-orange', value).colorName, 'Yellow')
  assert.match(indicatorResult('methyl-orange', 7).explanation, /neutral or basic/)
  for (const value of [3, 7])
    assert.equal(indicatorResult('phenolphthalein', value).colorName, 'Colorless')
  assert.equal(indicatorResult('phenolphthalein', 11).colorName, 'Pink')
  assert.equal(indicatorResult('phenolphthalein', 13).colorName, 'Outside this model’s range')
  assert.deepEqual(
    [3, 7, 11].map((p) => indicatorResult('litmus', p).colorName),
    ['Red', 'Purple', 'Blue'],
  )
  assert.deepEqual([6.9, 7, 7.1].map(phGroup), ['acidic', 'neutral', 'basic'])
  for (const value of [NaN, -1, 15]) assert.equal(indicatorResult('universal-paper', value), null)
})

test('pH samples use true dissolved molar masses; actual pours conserve water and solute and require tested paper readings', () => {
  const x = setup(ph),
    s = x.session
  try {
    for (const [i, sample] of phSamples.entries()) {
      assert.ok(
        Math.abs(readPh(s.core.chemistry, bench.getState().lab, sample.stock) - [3, 7, 11][i]) <
          1e-6,
      )
      pour(s, sample.stock, sample.vessel, 5)
      const reading = { kind: 'indicator-reading', value: [3, 7, 11][i], group: sample.group }
      assert.equal(s.recordReading(reading), false)
      assert.equal(s.dispatch({ kind: 'observe' }), false)
      assert.ok(s.testIndicator(sample.vessel, 'methyl-orange'))
      assert.equal(s.recordReading(reading), false)
      assert.ok(s.testIndicator(sample.vessel, 'universal-paper'))
      assert.equal(s.recordReading({ ...reading, value: reading.value + 1 }), false)
      assert.equal(
        s.recordReading({ ...reading, group: sample.group === 'basic' ? 'acidic' : 'basic' }),
        false,
      )
      assert.equal(s.recordReading(reading), true)
      assert.equal(s.status().stepIndex, (i + 1) * 2)
      assert.ok(Math.abs(actual(sample.stock) + actual(sample.vessel) - 60) < 1e-6)
      if (sample.solute) {
        const b = bench.getState().lab
        assert.ok(
          Math.abs(
            b.containers[sample.stock].contents[sample.solute] +
              b.containers[sample.vessel].contents[sample.solute] -
              0.001 * 0.06 * sample.molarMass,
          ) < 1e-9,
        )
      }
    }
    assert.equal(s.status().completed, true)
    assert.equal(log.getState().rows.length, 3)
    assert.deepEqual(
      log.getState().rows.map((r) => r.value),
      [3, 7, 11],
    )
    s.save()
    assert.ok(decodeBenchAdapterSession([...x.storage.rows.values()][0], ph))
  } finally {
    x.close()
  }
})

test('each new adapter restores a same-tab session, rejects corrupt/version-mismatched data, and resets its own slot', () => {
  for (const adapter of [volume, ph]) {
    const x = setup(adapter),
      s = x.session
    try {
      const first = s.core.guidedSteps[0].expectedAction
      pour(s, first.from, first.to, adapter.initialPourMl)
      s.save()
      const saved = [...x.storage.rows.values()][0]
      s.deactivate()
      s.activate()
      assert.equal(s.status().stepIndex, 1)
      assert.equal(s.status().restored, true)
      assert.equal(s.status().completed, false)
      assert.equal(decodeBenchAdapterSession('{broken', adapter), null)
      const old = JSON.parse(saved)
      old.schemaVersion = 1
      assert.equal(decodeBenchAdapterSession(JSON.stringify(old), adapter), null)
      old.schemaVersion = 2
      old.definitionVersion = '0.0.1'
      assert.equal(decodeBenchAdapterSession(JSON.stringify(old), adapter), null)
      assert.equal(decodeBenchAdapterSession(saved, adapter === volume ? ph : volume), null)
      s.reset()
      assert.equal(s.status().stepIndex, 0)
      assert.equal(s.status().completed, false)
      assert.equal(log.getState().rows.length, 0)
    } finally {
      x.close()
    }
  }
})

test('Free-mode physical actions cannot advance either new workflow and conflicting resume requests reset', () => {
  for (const adapter of [volume, ph]) {
    const x = setup(adapter),
      s = x.session
    try {
      safety.getState().setMode('free')
      const first = s.core.guidedSteps[0].expectedAction
      pour(s, first.from, first.to, adapter.initialPourMl)
      assert.equal(s.status().stepIndex, 0)
      safety.getState().setMode('guided')
      assert.equal(s.status().stepIndex, 0)
      assert.equal(s.status().resumeIssue, true)
    } finally {
      x.close()
    }
  }
})
