import { useState } from 'react'
import { NavLink } from 'react-router'
import { LogOut, ShieldCheck, User } from 'lucide-react'
import { useAuth } from './authContext'
import { canAccessAdminPortal } from './permissions'
import { routePaths } from '@/app/paths'

export function AuthAccountControl({
  isCollapsed,
  onNavigate,
}: {
  isCollapsed?: boolean
  onNavigate?: () => void
}) {
  const { auth, state } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (state.status !== 'authenticated') return null
  const showAdminLink = canAccessAdminPortal(state)
  return (
    <div className="mt-6 border-t border-slate/40 pt-4 text-sm text-white">
      <p
        className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-teal-light/70 ${
          isCollapsed ? 'sr-only' : 'block'
        }`}
      >
        Account
      </p>
      <div className="space-y-1.5">
        {showAdminLink && (
          <NavLink
            to={routePaths.admin}
            onClick={onNavigate}
            title="Admin"
            aria-label="Admin"
            className={({ isActive }) =>
              `group relative flex min-h-12 items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-teal-light focus-visible:outline-offset-2 active:scale-[0.98] ${
                isCollapsed ? 'justify-center px-2' : 'justify-start px-3.5'
              } ${
                isActive
                  ? 'bg-teal font-semibold text-white shadow-sm ring-1 ring-line-strong/35'
                  : 'text-line hover:translate-x-0.5 hover:bg-teal/45 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute inset-y-2.5 start-0 w-[3px] rounded-e-full bg-teal-light shadow-[0_0_8px_rgba(168,197,224,0.8)]"
                    aria-hidden="true"
                  />
                )}
                <ShieldCheck
                  size={20}
                  strokeWidth={isActive ? 2.1 : 1.8}
                  className="shrink-0 text-teal-light transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span className={isCollapsed ? 'sr-only' : 'truncate'}>Admin</span>
              </>
            )}
          </NavLink>
        )}
        <NavLink
          to={routePaths.profile}
          onClick={onNavigate}
          title="Your Profile"
          aria-label="Your Profile"
          className={({ isActive }) =>
            `group relative flex min-h-12 items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-teal-light focus-visible:outline-offset-2 active:scale-[0.98] ${
              isCollapsed ? 'justify-center px-2' : 'justify-start px-3.5'
            } ${
              isActive
                ? 'bg-teal font-semibold text-white shadow-sm ring-1 ring-line-strong/35'
                : 'text-line hover:translate-x-0.5 hover:bg-teal/45 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  className="absolute inset-y-2.5 start-0 w-[3px] rounded-e-full bg-teal-light shadow-[0_0_8px_rgba(168,197,224,0.8)]"
                  aria-hidden="true"
                />
              )}
              <User
                size={20}
                strokeWidth={isActive ? 2.1 : 1.8}
                className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className={isCollapsed ? 'sr-only' : 'truncate'}>Your Profile</span>
            </>
          )}
        </NavLink>
        <button
          type="button"
          disabled={busy}
          title="Log Out"
          aria-label="Log Out"
          className={`group flex min-h-12 w-full items-center gap-3 rounded-xl text-sm font-medium text-line transition-all duration-200 hover:translate-x-0.5 hover:bg-teal/45 hover:text-white focus-visible:outline-2 focus-visible:outline-teal-light focus-visible:outline-offset-2 active:scale-[0.98] disabled:opacity-50 ${
            isCollapsed ? 'justify-center px-2' : 'justify-start px-3.5'
          }`}
          onClick={async () => {
            if (busy) return
            setBusy(true)
            setError('')
            try {
              await auth.signOut()
              onNavigate?.()
            } catch {
              setError('Please try logging out again.')
            } finally {
              setBusy(false)
            }
          }}
        >
          <LogOut
            size={20}
            strokeWidth={1.8}
            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
            aria-hidden="true"
          />
          <span className={isCollapsed ? 'sr-only' : 'truncate'}>
            {busy ? 'Logging Out…' : 'Log Out'}
          </span>
        </button>
      </div>
      {error && (
        <p role="alert" className="px-2 text-xs text-warning-soft">
          {error}
        </p>
      )}
    </div>
  )
}
