import { routePaths } from '../../app/paths.ts'

const studentAccountPaths = new Set<string>([routePaths.account, routePaths.profile])

/** Only routes protected by RequireAuth can override the default post-login destination. */
export function getLoginDestination(state: unknown): string {
  const returnTo = (state as { returnTo?: unknown } | null)?.returnTo
  if (typeof returnTo !== 'string') return routePaths.safety

  const pathname = returnTo.split(/[?#]/, 1)[0]
  return studentAccountPaths.has(pathname) ? returnTo : routePaths.safety
}
