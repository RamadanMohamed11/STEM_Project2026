import assert from 'node:assert/strict'
import test from 'node:test'
import {
  guardPasswordPaste,
  passwordTooLong,
  validateNewPassword,
} from '../src/features/auth/passwordPolicy.ts'

test('new passwords count Unicode characters for the minimum and UTF-8 bytes for the maximum', () => {
  assert.equal(validateNewPassword('', 'Required.'), 'Required.')
  for (const password of ['x', '1234567', '😀'.repeat(4)])
    assert.match(validateNewPassword(password, 'Required.'), /at least 8/)
  assert.match(validateNewPassword(' '.repeat(8), 'Required.'), /more than spaces/)
  for (const password of ['x'.repeat(73), 'é'.repeat(37), '😀'.repeat(19)])
    assert.equal(validateNewPassword(password, 'Required.'), passwordTooLong)
  for (const password of [
    '12345678',
    'x'.repeat(72),
    'é'.repeat(36),
    '😀'.repeat(18),
    ' a passphrase ',
  ])
    assert.equal(validateNewPassword(password, 'Required.'), undefined)
})

function paste(value, pasted, start = value.length, end = start) {
  const input = Object.freeze({ value, selectionStart: start, selectionEnd: end })
  let prevented = false
  let error
  guardPasswordPaste(
    {
      currentTarget: input,
      clipboardData: { getData: () => pasted },
      preventDefault() {
        prevented = true
      },
    },
    (message) => {
      error = message
    },
  )
  assert.equal(input.value, value, 'Paste handling must never alter the existing password')
  return { prevented, error }
}

test('oversized pastes are rejected as a whole without truncating or replacing the current password', () => {
  for (const value of ['x'.repeat(73), 'é'.repeat(37), '😀'.repeat(19)])
    assert.deepEqual(paste('', value), { prevented: true, error: passwordTooLong })
  assert.deepEqual(paste('x'.repeat(72), 'a'), { prevented: true, error: passwordTooLong })
})

test('paste checks account for selection replacement and allow exact-byte boundaries', () => {
  assert.deepEqual(paste('x'.repeat(72), 'shorter password', 0, 72), {
    prevented: false,
    error: undefined,
  })
  assert.deepEqual(paste('x'.repeat(72), 'a', 0, 1), { prevented: false, error: undefined })
  assert.deepEqual(paste('', '😀'.repeat(18)), { prevented: false, error: undefined })
  assert.deepEqual(paste(' a passphrase ', ''), { prevented: false, error: undefined })
})
