import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import {
  Box,
  Footprints,
  Glasses,
  Hand,
  RotateCcw,
  RotateCw,
  Shirt,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { isPPEModuleLoadError } from '../lib/ppeViewErrors'
import {
  getNextPPEItemId,
  getPPEGuideItem,
  ppeHotspots,
  ppeViews,
  type PPEHotspotConfig,
  type PPEItemId,
  type PPEView,
  type PPEViewCommand,
} from '../data/ppeViewer'
import { PPEExplanationCard } from './PPEExplanationCard'

const PPECanvas = lazy(() => import('../three/PPECanvas'))

const itemIcons = {
  goggles: Glasses,
  'lab-coat': Shirt,
  gloves: Hand,
  shoes: Footprints,
  'hair-clothing': UserRound,
} as const

class PPEBoundary extends Component<
  {
    children: ReactNode
    fallback: ReactNode
    view: PPEView
    onUnavailable: (error?: unknown) => void
  },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error) {
    this.props.onUnavailable(error)
  }
  componentDidUpdate(previous: { view: PPEView }) {
    if (previous.view !== this.props.view && this.state.failed) this.setState({ failed: false })
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function HotspotPin({
  hotspot,
  selected,
  hovered,
  calloutId,
  initialLeft,
  initialTop,
  pinRef,
  onSelect,
  onHover,
}: {
  hotspot: PPEHotspotConfig
  selected: boolean
  hovered: boolean
  calloutId: string
  initialLeft: string
  initialTop: string
  pinRef?: (el: HTMLButtonElement | null) => void
  onSelect: (trigger: HTMLButtonElement) => void
  onHover: (hovering: boolean) => void
}) {
  const guide = getPPEGuideItem(hotspot.id)

  return (
    <button
      ref={pinRef}
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      aria-pressed={selected}
      aria-controls={selected ? calloutId : undefined}
      aria-label={`${hotspot.number}. Inspect ${guide.title}`}
      title={`${guide.title} — click to read safety details`}
      style={{ left: initialLeft, top: initialTop }}
      className="group absolute z-10 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-0"
    >
      <span
        className={`flex size-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-md transition-transform duration-200 ${
          selected
            ? 'animate-ppe-pin-highlight bg-teal text-white ring-4 ring-teal-light'
            : hovered
              ? 'scale-110 bg-teal text-white'
              : 'bg-navy/90 text-white group-hover:scale-110 group-hover:bg-teal'
        }`}
      >
        {hotspot.number}
      </span>
    </button>
  )
}

/** Presentation-only viewer: never marks PPE selected, sets goggles or completes an activity. */
export function SafetyPPEViewer() {
  const [view, setView] = useState<PPEView>('student')
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [readyView, setReadyView] = useState<PPEView | null>(null)
  const [unavailableView, setUnavailableView] = useState<PPEView | null>(null)
  const [moduleLoadFailed, setModuleLoadFailed] = useState(false)
  const [command, setCommand] = useState<PPEViewCommand>({ action: 'reset', revision: 0 })
  const [selectedItemId, setSelectedItemId] = useState<PPEItemId | null>(null)
  const [hoveredItemId, setHoveredItemId] = useState<PPEItemId | null>(null)
  const [focusRequest, setFocusRequest] = useState<{ id: PPEItemId; revision: number } | null>(null)

  const root = useRef<HTMLElement>(null)
  const actions = useRef<HTMLDivElement>(null)
  const inspectGroupRef = useRef<HTMLDivElement>(null)
  const hotspotElementsRef = useRef<Partial<Record<PPEItemId, HTMLButtonElement | null>>>({})
  const inspectorTrigger = useRef<HTMLButtonElement | null>(null)
  const previousItem = useRef<PPEItemId | null>(null)
  const wasOpen = useRef(false)
  const calloutId = useId()
  const selected = ppeViews[view]
  const is3DReady = open && readyView === view && unavailableView !== view

  const onReady = useCallback(() => setReadyView(view), [view])
  const onUnavailable = useCallback(
    (error?: unknown) => {
      setReadyView(view)
      setUnavailableView(view)
      setModuleLoadFailed(isPPEModuleLoadError(error))
    },
    [view],
  )

  useEffect(() => {
    if (wasOpen.current && !open) actions.current?.querySelector('button')?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => {
    if (previousItem.current && !selectedItemId) {
      const trigger = inspectorTrigger.current
      if (trigger?.isConnected) trigger.focus()
      else
        inspectGroupRef.current
          ?.querySelector<HTMLButtonElement>(`[data-ppe-item="${previousItem.current}"]`)
          ?.focus()
    }
    previousItem.current = selectedItemId
  }, [selectedItemId])

  useEffect(() => {
    if (!open || !root.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [open])

  const run = (action: PPEViewCommand['action']) =>
    setCommand((value) => ({ action, revision: value.revision + 1 }))

  const selectItem = useCallback(
    (id: PPEItemId, toggle = true, trigger?: HTMLButtonElement) => {
      if (toggle)
        inspectorTrigger.current =
          trigger ??
          inspectGroupRef.current?.querySelector<HTMLButtonElement>(`[data-ppe-item="${id}"]`) ??
          null
      const next = toggle && selectedItemId === id ? null : id
      setSelectedItemId(next)
      if (!next) setFocusRequest(null)
      if (next && open && unavailableView !== view) {
        setFocusRequest((prev) => ({ id: next, revision: (prev?.revision ?? 0) + 1 }))
      }
    },
    [selectedItemId, open, unavailableView, view],
  )

  function closeExplanation() {
    setSelectedItemId(null)
    setHoveredItemId(null)
    setFocusRequest(null)
  }

  const stepItem = (direction: 1 | -1) => {
    const next = getNextPPEItemId(selectedItemId, direction)
    selectItem(next, false)
  }

  const handleInspectStripKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp'
    ) {
      return
    }
    const buttons = Array.from(inspectGroupRef.current?.querySelectorAll('button') ?? [])
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (index === -1 || buttons.length === 0) return
    event.preventDefault()
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1
    const nextIndex = (index + delta + buttons.length) % buttons.length
    buttons[nextIndex]?.focus()
  }

  const posterPosOf = (hotspot: PPEHotspotConfig) =>
    view === 'student' ? hotspot.posterStudentPos : hotspot.posterEquipmentPos

  const renderPosterWithHotspots = (withPins: boolean) => (
    <div className="flex size-full items-center justify-center">
      <div className="relative aspect-[4/5] w-full max-h-full max-w-[336px] sm:max-w-[384px]">
        <img
          src={selected.poster}
          alt={selected.description}
          width={720}
          height={900}
          loading="lazy"
          decoding="async"
          className="size-full object-contain"
        />
        {withPins && (
          <div role="group" aria-label="Protective equipment image markers">
            {ppeHotspots.map((hotspot) => {
              const pos = posterPosOf(hotspot)
              return (
                <HotspotPin
                  key={hotspot.id}
                  hotspot={hotspot}
                  selected={selectedItemId === hotspot.id}
                  hovered={hoveredItemId === hotspot.id}
                  calloutId={calloutId}
                  initialLeft={`${pos.leftPct}%`}
                  initialTop={`${pos.topPct}%`}
                  onSelect={(trigger) => selectItem(hotspot.id, true, trigger)}
                  onHover={(hovering) => setHoveredItemId(hovering ? hotspot.id : null)}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )

  const fallback = (
    <div className="absolute inset-0 flex flex-col bg-canvas">
      <div className="min-h-0 flex-1">{renderPosterWithHotspots(true)}</div>
      <p role="status" className="border-t border-line bg-white px-3 py-2 text-sm text-slate">
        {moduleLoadFailed
          ? 'The 3D view could not load. Reload this page to try again.'
          : '3D view is unavailable. Select any numbered marker or item button below to read its name, benefit, and when to use it.'}
      </p>
    </div>
  )

  const activeGuide = selectedItemId ? getPPEGuideItem(selectedItemId) : null

  return (
    <figure
      ref={root}
      aria-label="Protective equipment viewer"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selectedItemId) {
          event.stopPropagation()
          closeExplanation()
        }
      }}
      className="min-w-0 overflow-hidden rounded-xl border border-line bg-canvas"
    >
      <div
        role="group"
        aria-label="PPE view"
        className="grid grid-cols-2 gap-2 border-b border-line bg-white p-2"
      >
        {(Object.keys(ppeViews) as PPEView[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => {
              if (id !== view) {
                setReadyView(null)
                setUnavailableView(null)
                setModuleLoadFailed(false)
                setView(id)
                setHoveredItemId(null)
                run('reset')
                if (selectedItemId && open) {
                  setFocusRequest((prev) => ({
                    id: selectedItemId,
                    revision: (prev?.revision ?? 0) + 1,
                  }))
                }
              }
            }}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2 ${view === id ? 'border-teal bg-teal text-white' : 'border-line-strong text-navy hover:bg-teal-soft'}`}
          >
            {ppeViews[id].label}
          </button>
        ))}
      </div>

      <div className="relative h-[420px] sm:h-[480px]">
        {(!open || is3DReady || unavailableView === view) && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-line bg-white/95 px-2.5 py-1 text-xs font-medium text-navy shadow-sm"
          >
            {is3DReady ? 'Drag to rotate' : 'Image preview'}
          </span>
        )}
        {open ? (
          <PPEBoundary view={view} fallback={fallback} onUnavailable={onUnavailable}>
            <Suspense
              fallback={
                <div className="absolute inset-0">
                  {renderPosterWithHotspots(false)}
                  <p
                    role="status"
                    className="absolute inset-x-0 bottom-0 bg-white/95 p-3 text-center text-sm text-navy"
                  >
                    Loading 3D view…
                  </p>
                </div>
              }
            >
              <PPECanvas
                view={view}
                ready={is3DReady}
                command={command}
                focusRequest={focusRequest}
                active={visible}
                selectedItemId={selectedItemId}
                hoveredItemId={hoveredItemId}
                hotspotElementsRef={hotspotElementsRef}
                fallback={fallback}
                onReady={onReady}
                onUnavailable={onUnavailable}
                onSelectItem={(id) => selectItem(id)}
                onHoverItem={setHoveredItemId}
              />
              {unavailableView !== view && (
                <div
                  role="group"
                  aria-label="3D equipment markers"
                  className={`pointer-events-none absolute inset-0 overflow-hidden ${is3DReady ? 'opacity-100' : 'opacity-0'}`}
                >
                  {ppeHotspots.map((hotspot) => {
                    const pos = posterPosOf(hotspot)
                    return (
                      <HotspotPin
                        key={hotspot.id}
                        hotspot={hotspot}
                        selected={selectedItemId === hotspot.id}
                        hovered={hoveredItemId === hotspot.id}
                        calloutId={calloutId}
                        initialLeft={`${pos.leftPct}%`}
                        initialTop={`${pos.topPct}%`}
                        pinRef={(el) => {
                          hotspotElementsRef.current[hotspot.id] = el
                        }}
                        onSelect={(trigger) => selectItem(hotspot.id, true, trigger)}
                        onHover={(hovering) => setHoveredItemId(hovering ? hotspot.id : null)}
                      />
                    )
                  })}
                </div>
              )}
              {readyView !== view && (
                <div className="pointer-events-none absolute inset-0 z-20 bg-canvas">
                  {renderPosterWithHotspots(false)}
                  <p
                    role="status"
                    className="absolute inset-x-0 bottom-0 bg-white/95 p-3 text-center text-sm text-navy"
                  >
                    Loading 3D view…
                  </p>
                </div>
              )}
            </Suspense>
          </PPEBoundary>
        ) : (
          renderPosterWithHotspots(true)
        )}
      </div>

      <div ref={actions} className="border-t border-line bg-white p-3">
        {open ? (
          <>
            {moduleLoadFailed && (
              <div className="mb-3 space-y-2">
                <p className="text-sm text-slate">Reloading clears choices on this page.</p>
                <Button fullWidth onClick={() => window.location.reload()}>
                  Reload Page
                </Button>
              </div>
            )}
            {unavailableView !== view && (
              <div role="group" aria-label="Rotate PPE model" className="grid grid-cols-3 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="min-h-11 sm:min-h-11"
                  disabled={readyView !== view}
                  onClick={() => run('left')}
                  aria-label="Rotate model left"
                  icon={<RotateCcw size={16} aria-hidden="true" />}
                >
                  Left
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="min-h-11 sm:min-h-11"
                  disabled={readyView !== view}
                  onClick={() => run('reset')}
                >
                  Reset View
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="min-h-11 sm:min-h-11"
                  disabled={readyView !== view}
                  onClick={() => run('right')}
                  aria-label="Rotate model right"
                  icon={<RotateCw size={16} aria-hidden="true" />}
                >
                  Right
                </Button>
              </div>
            )}
            <p className="mt-3 text-center text-xs leading-relaxed text-slate">
              {unavailableView === view
                ? 'Use the image markers, item buttons and safety guide.'
                : 'Drag to turn the model, click any equipment piece, or use the buttons.'}
            </p>
            <Button
              size="sm"
              variant="ghost"
              fullWidth
              className="mt-2 min-h-11 sm:min-h-11"
              onClick={() => {
                setOpen(false)
                setReadyView(null)
                setUnavailableView(null)
                setModuleLoadFailed(false)
                setFocusRequest(null)
              }}
              icon={<X size={15} aria-hidden="true" />}
            >
              Close 3D View
            </Button>
          </>
        ) : (
          <Button
            fullWidth
            onClick={() => {
              setOpen(true)
              if (selectedItemId)
                setFocusRequest((previous) => ({
                  id: selectedItemId,
                  revision: (previous?.revision ?? 0) + 1,
                }))
            }}
            icon={<Box size={18} aria-hidden="true" />}
          >
            Explore in 3D
          </Button>
        )}
      </div>

      {/* Keyboard & Touch Equipment Inspector Strip — works with or without 3D */}
      <div className="border-t border-line bg-white px-3 py-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="font-semibold text-navy">Inspect protective equipment</span>
          <span className="text-slate">Press a marker or choose an item</span>
        </div>
        <div
          ref={inspectGroupRef}
          role="group"
          aria-label="Inspect protective equipment items"
          onKeyDown={handleInspectStripKeyDown}
          className="flex flex-wrap gap-1.5"
        >
          {ppeHotspots.map((hotspot) => {
            const Icon = itemIcons[hotspot.id]
            const guide = getPPEGuideItem(hotspot.id)
            const isSelected = selectedItemId === hotspot.id
            return (
              <button
                key={hotspot.id}
                type="button"
                data-ppe-item={hotspot.id}
                aria-pressed={isSelected}
                aria-controls={isSelected ? calloutId : undefined}
                aria-label={`${hotspot.number}. ${guide.title}`}
                onClick={(event) => selectItem(hotspot.id, true, event.currentTarget)}
                onMouseEnter={() => setHoveredItemId(hotspot.id)}
                onMouseLeave={() => setHoveredItemId(null)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'border-teal bg-teal text-white shadow-sm'
                    : 'border-line-strong/50 bg-teal-soft/40 text-navy hover:border-teal hover:bg-teal-soft'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-5 items-center justify-center rounded-full text-[11px] font-bold ${
                    isSelected ? 'bg-white text-teal' : 'bg-navy text-white'
                  }`}
                >
                  {hotspot.number}
                </span>
                <Icon size={15} aria-hidden="true" />
                <span>{hotspot.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedItemId && (
        <PPEExplanationCard
          id={calloutId}
          itemId={selectedItemId}
          onPrevious={() => stepItem(-1)}
          onNext={() => stepItem(1)}
          onClose={closeExplanation}
        />
      )}

      <figcaption className="border-t border-line p-3 text-sm leading-relaxed text-slate">
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          {selected.description}
        </p>
        <p className="mt-2">
          This example uses the PPE chosen for today’s activity. Gloves are not needed for every
          activity.
        </p>
      </figcaption>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {activeGuide
          ? `${activeGuide.title} selected. Benefit: ${activeGuide.why} When to use: ${activeGuide.when}`
          : ''}
      </div>
    </figure>
  )
}
