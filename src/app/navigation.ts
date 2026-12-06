import {
  BookOpenText,
  FlaskConical,
  GraduationCap,
  House,
  LineChart,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react'
import { matchPath } from 'react-router'
import { routePaths } from './paths.ts'

export const primaryNavigation = [
  { id: 'home', label: 'Home', to: routePaths.home, icon: House },
  { id: 'safety', label: 'Safety Procedures', to: routePaths.safety, icon: ShieldCheck },
  { id: 'grades', label: 'Choose Grade & Term', to: routePaths.grades, icon: GraduationCap },
  { id: 'curriculum', label: 'Your Lessons', to: routePaths.curriculum, icon: BookOpenText },
  { id: 'experiments', label: 'Experiments', to: routePaths.experiments, icon: FlaskConical },
  { id: 'progress', label: 'My Progress', to: routePaths.progress, icon: LineChart },
] as const

export const accountNavigation = [
  { id: 'signup', label: 'Sign Up', to: routePaths.signUp, icon: UserPlus },
  { id: 'login', label: 'Login', to: routePaths.login, icon: LogIn },
] as const

export const navigationSections = [
  { label: 'Explore', items: primaryNavigation },
  { label: 'Account', items: accountNavigation },
] as const

export function getVisibleNavigationSections(authStatus: string) {
  if (authStatus === 'authenticated' || authStatus === 'loading') {
    return [{ label: 'Explore', items: primaryNavigation }] as const
  }
  return navigationSections
}

export function getActiveNavigationId(pathname: string) {
  const path = pathname === '/' ? pathname : pathname.replace(/\/+$/, '')
  if (matchPath(routePaths.forgotPassword, path) || matchPath(routePaths.resetPassword, path))
    return 'login'
  if (matchPath(routePaths.profile, path)) return 'profile'
  if (matchPath(routePaths.account, path)) return 'profile'
  if (
    [
      routePaths.admin,
      routePaths.adminCurriculum,
      routePaths.adminExperiments,
      routePaths.adminQuestions,
      routePaths.adminStudents,
      routePaths.adminReports,
    ].some((pattern) => matchPath(pattern, path))
  )
    return 'admin'
  if (matchPath(routePaths.authCallback, path)) return 'login'
  if (matchPath(routePaths.terms, path)) return 'grades'
  if (matchPath(routePaths.curriculumLesson, path)) return 'curriculum'
  if (matchPath(routePaths.laboratory, path)) return 'lab'
  if (
    [
      routePaths.favorites,
      routePaths.experimentDetails,
      routePaths.experimentResults,
      routePaths.experimentQuiz,
      routePaths.quizResults,
    ].some((pattern) => matchPath(pattern, path))
  )
    return 'experiments'
  const item = [...primaryNavigation, ...accountNavigation].find(
    (candidate) => candidate.to.toLowerCase() === path.toLowerCase(),
  )
  if (item) return item.id
  return null
}

export function getPageContext(pathname: string) {
  if (matchPath(routePaths.favorites, pathname)) return 'Favorite Experiments'
  if (matchPath(routePaths.experimentResults, pathname)) return 'Experiment Results'
  if (matchPath(routePaths.curriculumLesson, pathname)) return 'Lesson Experiments'
  if (matchPath(routePaths.account, pathname) || matchPath(routePaths.profile, pathname))
    return 'Your Profile'
  if (matchPath(routePaths.adminCurriculum, pathname)) return 'Curriculum'
  if (matchPath(routePaths.adminExperiments, pathname)) return 'Experiments'
  if (matchPath(routePaths.adminQuestions, pathname)) return 'Questions'
  if (matchPath(routePaths.adminStudents, pathname)) return 'Students'
  if (matchPath(routePaths.adminReports, pathname)) return 'Reports'
  if (matchPath(routePaths.admin, pathname)) return 'Admin'
  if (matchPath(routePaths.authCallback, pathname)) return 'Confirm Your Email'
  if (matchPath(routePaths.forgotPassword, pathname)) return 'Forgot Password'
  if (matchPath(routePaths.resetPassword, pathname)) return 'Reset Password'
  if (matchPath(routePaths.quizResults, pathname)) return 'Quiz Results'
  if (matchPath(routePaths.experimentQuiz, pathname)) return 'Experiment Quiz'
  if (matchPath(routePaths.experimentDetails, pathname)) return 'Experiment Details'
  if (matchPath(routePaths.laboratory, pathname)) return 'Virtual Lab'
  if (matchPath(routePaths.terms, pathname)) return 'Choose Your Term'
  if (import.meta.env?.DEV && pathname === '/dev/effects') return 'Effects demo (dev)'
  const current = getActiveNavigationId(pathname)
  return (
    [...primaryNavigation, ...accountNavigation].find((item) => item.id === current)?.label ??
    'Page not found'
  )
}
