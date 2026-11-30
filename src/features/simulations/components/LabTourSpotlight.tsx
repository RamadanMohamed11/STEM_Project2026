import { useEffect, useRef, useState, type ReactNode } from 'react'
import './LabTourSpotlight.css'

interface Box {
  left: number
  top: number
  width: number
  height: number
}

const EDGE = 10
const GAP = 13

function placeCard(workspace: DOMRect, card: DOMRect, target: Box | null, inside: boolean) {
  const maxX = Math.max(EDGE, workspace.width - card.width - EDGE)
  const maxY = Math.max(EDGE, workspace.height - card.height - EDGE)
  const clampX = (x: number) => Math.max(EDGE, Math.min(maxX, x))
  const clampY = (y: number) => Math.max(EDGE, Math.min(maxY, y))
  if (!target) return { left: clampX((workspace.width - card.width) / 2), top: EDGE }

  const right = target.left + target.width
  const bottom = target.top + target.height
  const center = clampX(target.left + (target.width - card.width) / 2)
  if (inside) {
    if (workspace.width >= 640)
      return { left: clampX(right - card.width - GAP), top: clampY(target.top + GAP) }
    return { left: center, top: clampY(target.top + GAP) }
  }
  const beside = clampY(target.top + (target.height - card.height) / 2)
  if (right + GAP <= maxX) return { left: right + GAP, top: beside }
  if (target.left - GAP - card.width >= EDGE)
    return { left: target.left - GAP - card.width, top: beside }
  if (bottom + GAP <= maxY) return { left: center, top: bottom + GAP }
  return { left: center, top: clampY(target.top - card.height - GAP) }
}

export function LabTourSpotlight({
  target,
  fallback,
  inside = false,
  focusOnEntry,
  titleId,
  hintId,
  children,
}: {
  target?: string
  fallback?: string
  inside?: boolean
  focusOnEntry: boolean
  titleId: string
  hintId: string
  children: ReactNode
}) {
  const layer = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLElement>(null)
  const [placement, setPlacement] = useState<{
    cutout: Box | null
    position: { left: number; top: number }
    control: HTMLButtonElement | null
  }>()
  const focused = useRef(false)

  useEffect(() => {
    const overlay = layer.current
    const panel = card.current
    const workspace = overlay?.closest<HTMLElement>('[data-lab-workspace]')
    if (!overlay || !panel || !workspace) return
    let frame = 0
    let observed: HTMLElement | null = null
    const getTarget = (selector: string | undefined) => {
      const node = selector ? workspace.querySelector<HTMLElement>(selector) : null
      return node?.getClientRects().length ? node : null
    }
    const read = () => {
      const preferred = getTarget(target)
      if (preferred !== observed) {
        if (observed) sizes.unobserve(observed)
        if (preferred) {
          sizes.observe(preferred)
          if (preferred.matches('[data-lab-tour="add-tool"]'))
            preferred.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
        }
        observed = preferred
      }
      const preferredRect = preferred?.getBoundingClientRect()
      const listRect = preferred
        ?.closest('[data-lab-tour="inventory-list"]')
        ?.getBoundingClientRect()
      const clipped =
        listRect &&
        preferredRect &&
        (preferredRect.top < listRect.top || preferredRect.bottom > listRect.bottom)
      const node = preferred && !clipped ? preferred : getTarget(fallback)
      const bounds = overlay.getBoundingClientRect()
      const rect = node?.getBoundingClientRect()
      const padding = inside ? 0 : 5
      const left = Math.max(1, (rect?.left ?? 0) - bounds.left - padding)
      const top = Math.max(1, (rect?.top ?? 0) - bounds.top - padding)
      const right = Math.min(bounds.width - 1, (rect?.right ?? 0) - bounds.left + padding)
      const bottom = Math.min(bounds.height - 1, (rect?.bottom ?? 0) - bounds.top + padding)
      const cutout =
        rect && right > left && bottom > top
          ? { left, top, width: right - left, height: bottom - top }
          : null
      setPlacement({
        cutout,
        position: placeCard(bounds, panel.getBoundingClientRect(), cutout, inside),
        control: cutout && node instanceof HTMLButtonElement ? node : null,
      })
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(read)
    }
    const sizes = new ResizeObserver(schedule)
    sizes.observe(overlay)
    sizes.observe(panel)
    const changes = new MutationObserver(schedule)
    changes.observe(workspace, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['hidden', 'disabled'],
    })
    workspace.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      changes.disconnect()
      workspace.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [target, fallback, inside])

  const control = placement?.control
  useEffect(() => {
    if (!control) return
    const original = control.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
    control.setAttribute('aria-describedby', [...original, hintId].join(' '))
    return () => {
      const remaining = control
        .getAttribute('aria-describedby')
        ?.split(/\s+/)
        .filter((id) => id && id !== hintId)
      if (remaining?.length) control.setAttribute('aria-describedby', remaining.join(' '))
      else control.removeAttribute('aria-describedby')
    }
  }, [control, hintId])

  const ready = Boolean(placement)
  useEffect(() => {
    if (!ready || !focusOnEntry || focused.current) return
    focused.current = true
    const next =
      control ??
      card.current?.querySelector<HTMLElement>('[data-lab-tour-primary]') ??
      card.current?.querySelector<HTMLElement>('h2')
    next?.focus({ preventScroll: true })
  }, [ready, control, focusOnEntry])

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 z-[31] overflow-hidden">
      {placement && (
        <div
          aria-hidden="true"
          data-lab-tour-spotlight
          className={
            placement.cutout ? 'lab-tour-cutout absolute' : 'absolute inset-0 bg-[#0d1b2a]/72'
          }
          style={placement.cutout ?? undefined}
        />
      )}
      <section
        ref={card}
        aria-labelledby={titleId}
        className="pointer-events-auto absolute max-h-[calc(100%-20px)] w-[min(320px,calc(100%-20px))] overflow-y-auto rounded-xl border border-[#a8c5e0]/55 bg-[#0d1b2a] p-3.5 text-white shadow-2xl"
        style={{ ...placement?.position, visibility: ready ? 'visible' : 'hidden' }}
      >
        {children}
      </section>
    </div>
  )
}
