import assert from 'node:assert/strict'
import test from 'node:test'
import { vesselScaleMarks } from '../src/features/simulations/lib/vesselScaleMarks.ts'

test('50 mL burette has all 501 downward 0.1 mL marks and every numbered ten including the endpoints', () => {
  const marks = vesselScaleMarks(50, 0.1, 10, true)
  assert.equal(marks.length, 501)
  assert.deepEqual(
    marks.filter((m) => m.labelled).map((m) => m.volume),
    [0, 10, 20, 30, 40, 50],
  )
  assert.equal(marks[0].fraction, 0)
  assert.equal(marks.at(-1).fraction, 1)
  assert.equal(marks[250].volume, 25)
  assert.ok(marks.every((m, i) => i === 0 || m.fraction > marks[i - 1].fraction))
})

test('ordinary vessel scale keeps its original upward integer marks; invalid or excessive scales are rejected', () => {
  const marks = vesselScaleMarks(100, 10, 20)
  assert.deepEqual(
    marks.map((m) => m.volume),
    [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
  )
  assert.deepEqual(
    marks.filter((m) => m.labelled).map((m) => m.volume),
    [20, 40, 60, 80, 100],
  )
  assert.equal(marks[0].fraction, 0.9)
  assert.equal(marks.at(-1).fraction, 0)
  for (const args of [
    [0, 1, 1],
    [50, 0, 1],
    [50, 1, NaN],
    [50, 0.00001, 10],
  ])
    assert.deepEqual(vesselScaleMarks(...args), [])
})
