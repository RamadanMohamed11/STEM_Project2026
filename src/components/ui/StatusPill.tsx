import type { ReactNode } from 'react'

export type StatusTone = 'neutral' | 'ready' | 'warning' | 'info' | 'success'

const toneStyles: Record<StatusTone, string> = {
  neutral: 'bg-surface-muted text-navy border border-line-strong',
  ready: 'bg-teal-soft text-teal-dark border border-line-strong/50',
  success: 'bg-teal-soft text-teal-dark border border-line-strong/50',
  warning: 'bg-warning-soft text-warning-dark border border-warning/30',
  info: 'bg-surface-muted/65 text-info border border-line-strong/45',
}

const dotStyles: Record<StatusTone, string> = {
  neutral: 'bg-slate',
  ready: 'bg-teal',
  success: 'bg-teal',
  warning: 'bg-warning',
  info: 'bg-info',
}

interface StatusPillProps {
  children: ReactNode
  tone?: StatusTone
  dot?: boolean
  className?: string
}

export function StatusPill({
  children,
  tone = 'neutral',
  dot = false,
  className = '',
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide select-none transition-all duration-200 hover:scale-[1.02] ${toneStyles[tone]} ${className}`}
    >
      {dot && (
        <span
          className="relative flex size-1.5 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <span
            className={`absolute inline-flex size-full rounded-full opacity-75 motion-safe:animate-ping ${dotStyles[tone]}`}
          />
          <span className={`relative inline-flex size-1.5 rounded-full ${dotStyles[tone]}`} />
        </span>
      )}
      {children}
    </span>
  )
}
