import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Box, RotateCcw, RotateCw, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { isPPEModuleLoadError } from '../lib/ppeViewErrors'
import { ppeViews, type PPEView, type PPEViewCommand } from '../data/ppeViewer'

const PPECanvas = lazy(() => import('../three/PPECanvas'))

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

/** Presentation-only viewer: never marks PPE selected, sets goggles or completes an activity. */
export function SafetyPPEViewer() {
  const [view, setView] = useState<PPEView>('student')
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [readyView, setReadyView] = useState<PPEView | null>(null)
  const [unavailableView, setUnavailableView] = useState<PPEView | null>(null)
  const [moduleLoadFailed, setModuleLoadFailed] = useState(false)
  const [command, setCommand] = useState<PPEViewCommand>({ action: 'reset', revision: 0 })
  const root = useRef<HTMLElement>(null)
  const actions = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  const selected = ppeViews[view]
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
    if (!open || !root.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [open])
  const run = (action: PPEViewCommand['action']) =>
    setCommand((value) => ({ action, revision: value.revision + 1 }))
  const poster = (
    <img
      src={selected.poster}
      alt={selected.description}
      width={720}
      height={900}
      loading="lazy"
      decoding="async"
      className="size-full object-contain"
    />
  )
  const fallback = (
    <div className="absolute inset-0 flex flex-col">
      <div className="min-h-0 flex-1">{poster}</div>
      <p role="status" className="bg-white px-3 py-2 text-sm text-slate">
        {moduleLoadFailed
          ? 'The 3D view could not load. Reload this page to try again.'
          : '3D view is unavailable. You can still use the image and safety guide.'}
      </p>
    </div>
  )

  return (
    <figure
      ref={root}
      aria-label="Protective equipment viewer"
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
                run('reset')
              }
            }}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2 ${view === id ? 'border-teal bg-teal text-white' : 'border-line-strong text-navy hover:bg-teal-soft'}`}
          >
            {ppeViews[id].label}
          </button>
        ))}
      </div>
      <div className="relative h-[420px] sm:h-[480px]">
        {open ? (
          <PPEBoundary view={view} fallback={fallback} onUnavailable={onUnavailable}>
            <Suspense
              fallback={
                <div className="absolute inset-0">
                  {poster}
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
                command={command}
                active={visible}
                fallback={fallback}
                onReady={onReady}
                onUnavailable={onUnavailable}
              />
              {readyView !== view && (
                <div className="pointer-events-none absolute inset-0">
                  {poster}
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
          poster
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
                ? 'Use the image and safety guide.'
                : 'Drag to turn the model, or use the buttons.'}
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
              }}
              icon={<X size={15} aria-hidden="true" />}
            >
              Close 3D View
            </Button>
          </>
        ) : (
          <Button
            fullWidth
            onClick={() => setOpen(true)}
            icon={<Box size={18} aria-hidden="true" />}
          >
            Explore in 3D
          </Button>
        )}
      </div>
      <figcaption className="border-t border-line p-3 text-sm leading-relaxed text-slate">
        <p aria-live="polite" aria-atomic="true">
          {selected.description}
        </p>
        <p className="mt-2">
          This example uses the PPE chosen for today’s activity. Gloves are not needed for every
          activity.
        </p>
      </figcaption>
    </figure>
  )
}
