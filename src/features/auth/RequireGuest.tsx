import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './authContext'
import { AuthFeedback } from './components/AuthFeedback'
import { getLoginDestination } from './loginDestination'

/**
 * Route guard for guest-only auth screens (/login, /signup).
 * Redirects already-authenticated users away from login and registration pages.
 */
export function RequireGuest() {
  const { state } = useAuth()
  const location = useLocation()

  if (state.status === 'loading') {
    return <AuthFeedback kind="loading">Checking your account…</AuthFeedback>
  }

  if (state.status === 'authenticated') {
    return <Navigate to={getLoginDestination(location.state)} replace />
  }

  return <Outlet />
}
