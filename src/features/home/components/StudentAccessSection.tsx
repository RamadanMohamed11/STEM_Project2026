import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react'
import { routePaths } from '@/app/paths'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { StatusPill } from '@/components/ui/StatusPill'
import { useAuth } from '@/features/auth/authContext'
import { useScrollReveal } from '@/hooks/useScrollReveal'

const signUpFields = [
  { label: 'Full Name', icon: User },
  { label: 'Email Address', icon: Mail },
  { label: 'Password', icon: KeyRound },
  { label: 'School Grade', icon: GraduationCap },
] as const

const loginBenefits = [
  'Resume your selected secondary grade and academic term',
  'Keep validated lab steps and practice quiz attempts synced to your account',
  'Ask the AI tutor questions as you review experiment stages',
] as const

export function StudentAccessSection() {
  const { state: auth } = useAuth()
  const cardsRef = useScrollReveal<HTMLDivElement>()

  if (auth.status === 'authenticated') {
    return (
      <section aria-labelledby="student-access-heading" className="animate-section-enter">
        <div className="overflow-hidden rounded-2xl border border-line-strong/45 bg-gradient-to-br from-white via-white to-teal-soft/65 p-6 shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">
                  Account Access
                </p>
                <StatusPill tone="ready" dot>
                  Signed In
                </StatusPill>
              </div>
              <h2
                id="student-access-heading"
                className="text-2xl font-bold tracking-tight text-navy sm:text-3xl"
              >
                Welcome Back to Your Science Lab
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink/80 sm:text-base">
                Your student session is active
                {auth.user?.email ? ` (${auth.user.email})` : ''}. Review laboratory safety rules or
                continue directly to your secondary grade and term experiments.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:shrink-0">
              <ButtonLink
                to={routePaths.safety}
                variant="primary"
                size="md"
                icon={<ShieldCheck size={17} aria-hidden="true" />}
              >
                Safety Procedures
              </ButtonLink>
              <ButtonLink
                to={routePaths.grades}
                variant="secondary"
                size="md"
                icon={<ArrowRight size={17} aria-hidden="true" />}
              >
                Choose Your Grade
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="student-access-heading">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-teal">
            Account Access
          </p>
          <h2
            id="student-access-heading"
            className="text-2xl font-bold tracking-tight text-navy sm:text-3xl"
          >
            Sign Up or Log In
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink/75">
          Create a new student account if you are visiting for the first time, or log in to continue
          with an existing account.
        </p>
      </div>

      <div ref={cardsRef} className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Option 1: Sign Up (First-time students) */}
        <article
          data-scroll-reveal
          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line-strong/50 bg-gradient-to-br from-white via-white to-teal-soft/60 p-6 shadow-card transition-all duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:border-teal/50 hover:shadow-lg sm:p-7"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-light via-teal to-navy" />

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <UserPlus size={21} aria-hidden="true" />
              </span>
              <StatusPill tone="ready" dot>
                First-Time Students
              </StatusPill>
            </div>

            <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">
              Create a New Account
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              New to STEM Virtual Lab? Register with your student details to set up your profile and
              begin your guided chemistry journey.
            </p>

            <div className="mt-5 rounded-xl border border-line bg-white/90 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-slate">
                Required Registration Details
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2.5">
                {signUpFields.map(({ label, icon: FieldIcon }) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 rounded-lg border border-line/80 bg-canvas/65 px-3 py-2 text-xs font-semibold text-navy"
                  >
                    <FieldIcon size={14} className="shrink-0 text-teal" aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate">
                <ShieldCheck size={14} className="shrink-0 text-teal" aria-hidden="true" />
                <span>
                  Continues automatically to Laboratory Safety Procedures after registration.
                </span>
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <ButtonLink
              to={routePaths.signUp}
              variant="primary"
              size="lg"
              className="w-full"
              icon={<UserPlus size={18} aria-hidden="true" />}
            >
              Sign Up
            </ButtonLink>
          </div>
        </article>

        {/* Option 2: Login (Returning students) */}
        <article
          data-scroll-reveal
          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg sm:p-7"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-surface-muted via-line-strong to-slate opacity-80 transition-opacity duration-200 group-hover:opacity-100" />

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line-strong/40 bg-surface-muted/75 text-navy shadow-xs transition-transform duration-200 group-hover:scale-105">
                <LogIn size={21} aria-hidden="true" />
              </span>
              <StatusPill tone="info">Returning Students</StatusPill>
            </div>

            <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">
              Log In to Your Account
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Already registered? Sign in with your email and password to access your saved grade,
              curriculum units, and practice progress.
            </p>

            <div className="mt-5 rounded-xl border border-line bg-canvas/55 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-slate">
                With Your Existing Account
              </p>
              <ul className="mt-3 space-y-2.5">
                {loginBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-ink/85"
                  >
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <ButtonLink
              to={routePaths.login}
              variant="secondary"
              size="lg"
              className="w-full"
              icon={<LogIn size={18} aria-hidden="true" />}
            >
              Log In
            </ButtonLink>
          </div>
        </article>
      </div>
    </section>
  )
}
