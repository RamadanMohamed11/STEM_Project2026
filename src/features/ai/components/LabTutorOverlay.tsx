import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { AiTutorPanel, type AiTutorPanelProps } from './AiTutorPanel'

export function LabTutorOverlay({
  open,
  onClose,
  ...panel
}: Omit<AiTutorPanelProps, 'variant' | 'defaultOpen'> & { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const trigger = document.activeElement
    closeRef.current?.focus()
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [open])

  return (
    <aside
      id="lab-ai-tutor"
      aria-label="AI tutor"
      hidden={!open}
      className="absolute inset-y-3 right-3 z-30 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-xl bg-white text-navy shadow-2xl sm:inset-y-4 sm:right-4"
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-line bg-white px-3 py-1">
          <span className="text-xs font-bold">AI tutor</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close AI tutor"
            className="grid size-11 place-items-center rounded-md hover:bg-canvas focus-visible:outline-teal"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AiTutorPanel variant="overlay" {...panel} />
        </div>
      </div>
    </aside>
  )
}
