import { CheckCircle2 } from 'lucide-react'
import { passwordHelp } from '@/features/auth/passwordPolicy'

/** Length feedback only; it does not claim that a password is strong or save its value. */
export function PasswordFeedback({ ready, capsLock }: { ready: boolean; capsLock: boolean }) {
  return (
    <div id="password-help" className="mt-2 text-xs leading-relaxed text-slate">
      <p>{passwordHelp} Avoid passwords you use elsewhere.</p>
      <p
        role="status"
        className={`mt-1 flex min-h-5 items-center gap-1.5 ${capsLock ? 'text-warning-dark' : 'text-success'}`}
      >
        {capsLock ? (
          'Caps Lock is on.'
        ) : ready ? (
          <>
            <CheckCircle2 size={13} aria-hidden="true" /> Password length is valid.
          </>
        ) : null}
      </p>
    </div>
  )
}
