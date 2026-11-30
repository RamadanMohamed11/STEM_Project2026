import { Compass, RotateCcw } from 'lucide-react'
import { useEffect, useId, useState, type MouseEvent } from 'react'
import { dismissLabTour, hasDismissedLabTour, LAB_CAMERA_ADJUSTED } from '../lib/labTour'
import { useLabSafetyStore } from '../state/useLabSafetyStore'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { resolveEquipment } from '../three/sceneConfig'
import { LabTourSpotlight } from './LabTourSpotlight'

type TourStage = 'welcome' | 'tools' | 'camera' | 'done' | 'closed'

const control =
  'min-h-11 rounded-lg px-2.5 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-light'
const primary = control + ' border border-[#a8c5e0]/50 bg-[#1b3a6b] hover:bg-[#3d5a80]'

export function LabTour({
  available,
  suspended,
  replay,
  hasInventory = false,
  inventoryOpen = false,
  onCloseInventory,
}: {
  available: boolean
  suspended?: boolean
  replay: boolean
  hasInventory?: boolean
  inventoryOpen?: boolean
  onCloseInventory?: () => void
}) {
  const [stage, setStage] = useState<TourStage>(() =>
    replay || !hasDismissedLabTour() ? 'welcome' : 'closed',
  )
  const placed = useLabSceneStore((state) => state.placedIds)
  const selected = useLabSceneStore((state) => state.selectedId)
  const safetyAlert = useLabSafetyStore((state) => state.alert !== null)
  const titleId = useId()
  const hintId = useId()
  const visible = available && !suspended && !safetyAlert && stage !== 'closed'
  const openInventory = stage === 'tools' && hasInventory && !inventoryOpen
  const placeTool = stage === 'tools' && inventoryOpen
  const closeInventory = stage === 'camera' && inventoryOpen
  const showBench = (stage === 'tools' && !hasInventory) || (stage === 'camera' && !inventoryOpen)

  useEffect(() => {
    if (!visible || stage !== 'tools') return
    return useLabSceneStore.subscribe((state, previous) => {
      const added =
        state.placedIds !== previous.placedIds &&
        state.placedIds.some((id) => !previous.placedIds.includes(id))
      const picked =
        state.selectedId !== previous.selectedId &&
        state.selectedId !== null &&
        state.placedIds.includes(state.selectedId)
      if (added || picked) setStage('camera')
    })
  }, [stage, visible])

  useEffect(() => {
    if (!visible || stage !== 'camera' || inventoryOpen) return
    const move = () => setStage('done')
    window.addEventListener(LAB_CAMERA_ADJUSTED, move, { once: true })
    return () => window.removeEventListener(LAB_CAMERA_ADJUSTED, move)
  }, [stage, visible, inventoryOpen])

  if (!visible) return null

  const finish = (event: MouseEvent<HTMLButtonElement>) => {
    dismissLabTour()
    if (inventoryOpen) onCloseInventory?.()
    event.currentTarget.closest<HTMLElement>('[data-lab-workspace]')?.focus()
    setStage('closed')
  }

  let heading = 'New to the 3D lab?'
  let hint = 'Try the lab controls in a quick tour.'
  let target: string | undefined
  let fallback: string | undefined
  let step = 0
  if (openInventory) {
    heading = 'Open Inventory'
    hint = 'Select the highlighted button to see the tools for this experiment.'
    target = '[data-lab-tour="inventory"]'
    step = 1
  } else if (placeTool) {
    heading = 'Place a tool'
    hint = 'Use Add to bench to place a tool. You can also select one already on the workbench.'
    target = '[data-lab-tour="add-tool"]:not(:disabled)'
    fallback = '[data-lab-tour="inventory-panel"]:not([hidden])'
    step = 2
  } else if (stage === 'tools') {
    heading = 'Select a tool'
    hint = 'Tap any tool in the highlighted workbench, or choose one below.'
    target = '[data-lab-tour="bench"] canvas'
    step = 1
  } else if (closeInventory) {
    heading = 'Close Inventory'
    hint = 'Close the tool list to make room to turn the camera.'
    step = 3
  } else if (stage === 'camera') {
    heading = 'Turn the camera'
    hint = 'Drag or swipe an empty part of the workbench, or use the turn buttons.'
    target = '[data-lab-tour="bench"] canvas'
    step = hasInventory ? 3 : 2
  } else if (stage === 'done') {
    heading = 'Ready for the experiment'
    hint = 'Keep using these controls as you follow the experiment steps.'
  }

  return (
    <LabTourSpotlight
      key={heading}
      target={target}
      fallback={fallback}
      inside={showBench}
      focusOnEntry={replay || stage !== 'welcome'}
      titleId={titleId}
      hintId={hintId}
    >
      <div aria-live="polite" aria-atomic="true">
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-[#a8c5e0]">
          <Compass size={16} aria-hidden="true" />
          <span>Lab tour{step > 0 && ` · ${step} of ${hasInventory ? 3 : 2}`}</span>
        </div>
        <h2 id={titleId} tabIndex={-1} className="text-base font-bold leading-snug">
          <span className="sr-only">{heading}</span>
          <span aria-hidden="true" className="lab-tour-typed inline-block">
            {heading}
          </span>
        </h2>
        <p id={hintId} className="mt-1 text-sm leading-snug text-white/85">
          {hint}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {stage === 'welcome' && (
          <button type="button" className={primary} onClick={() => setStage('tools')}>
            Show me around
          </button>
        )}
        {stage === 'tools' && !hasInventory && placed.length > 0 && (
          <select
            aria-label="Select a tool for the tour"
            className={`${control} basis-full border border-white/50 bg-[#1b3a6b]`}
            value=""
            onChange={(event) => useLabSceneStore.getState().select(event.currentTarget.value)}
          >
            <option value="">Select a bench tool</option>
            {placed.map((id) => (
              <option key={id} value={id} disabled={selected === id}>
                {resolveEquipment(id)?.label ?? id}
              </option>
            ))}
          </select>
        )}
        {closeInventory && (
          <button
            type="button"
            data-lab-tour-primary
            className={primary}
            onClick={onCloseInventory}
          >
            Close Inventory
          </button>
        )}
        {stage === 'camera' &&
          !inventoryOpen &&
          ['left', 'right'].map((direction) => (
            <button
              key={direction}
              type="button"
              className={primary}
              onClick={() =>
                window.dispatchEvent(new CustomEvent('lab-camera-command', { detail: direction }))
              }
            >
              Turn view {direction}
            </button>
          ))}
        {stage === 'done' ? (
          <>
            <button type="button" className={primary} onClick={finish}>
              Done
            </button>
            <button
              type="button"
              className={`${control} inline-flex items-center gap-1.5`}
              onClick={() => useLabSceneStore.getState().resetCamera()}
            >
              <RotateCcw size={14} aria-hidden="true" /> Reset camera
            </button>
          </>
        ) : (
          <button type="button" className={`${control} ml-auto`} onClick={finish}>
            Skip tour
          </button>
        )}
      </div>
    </LabTourSpotlight>
  )
}
