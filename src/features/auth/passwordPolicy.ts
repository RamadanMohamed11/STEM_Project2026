import type { ClipboardEvent } from 'react'

// Supabase checks Unicode code points for the minimum and UTF-8 bytes for bcrypt's maximum.
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72
export const passwordHelp = `Use ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_BYTES} characters. Some letters and emoji use more space.`
export const passwordTooLong = `Use no more than ${PASSWORD_MAX_BYTES} characters. Some letters and emoji use more space.`

export function validateNewPassword(password: string, requiredMessage: string): string | undefined {
  if (!password) return requiredMessage
  if (!password.trim()) return 'Choose a password with more than spaces.'
  if (Array.from(password).length < PASSWORD_MIN_LENGTH)
    return `Use at least ${PASSWORD_MIN_LENGTH} characters for your password.`
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return passwordTooLong
}

/** Reject an oversized paste as a whole instead of letting maxLength silently cut it. */
export function guardPasswordPaste(
  event: ClipboardEvent<HTMLInputElement>,
  onReject: (message: string) => void,
) {
  const input = event.currentTarget
  const pasted = event.clipboardData.getData('text')
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  const candidate = input.value.slice(0, start) + pasted + input.value.slice(end)
  if (new TextEncoder().encode(candidate).length > PASSWORD_MAX_BYTES) {
    event.preventDefault()
    onReject(passwordTooLong)
  }
}
