import { useState } from 'react'
import { Info, ShieldAlert, Sparkles, Wrench, X } from 'lucide-react'
import {
  getEquipmentCatalogItem,
  getToolVisualKey,
} from '@/features/experiments/data/equipmentCatalog'
import { ToolAndMaterialVisual } from '@/features/experiments/components/ToolAndMaterialVisual'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { instanceTypeId, resolveEquipment } from '../three/sceneConfig'

export interface SelectedBenchToolNoteProps {
  selectedIdOverride?: string | null
}

/**
 * Floating interactive Tool Note inspector shown whenever a student clicks/selects
 * a piece of laboratory apparatus on the 3D bench.
 */
export function SelectedBenchToolNote({ selectedIdOverride }: SelectedBenchToolNoteProps = {}) {
  const storeSelectedId = useLabSceneStore((state) =>
    state.selectedIds.length === 1 ? state.selectedIds[0] : null,
  )
  const selectedId = selectedIdOverride !== undefined ? selectedIdOverride : storeSelectedId
  const [expandedForId, setExpandedForId] = useState<string | null>(null)

  if (!selectedId) return null

  const baseId = instanceTypeId(selectedId)
  const catalogTool = getEquipmentCatalogItem(baseId)
  if (!catalogTool) return null

  const benchEntry = resolveEquipment(selectedId)
  const displayTitle = benchEntry?.label ?? catalogTool.name
  const isExpanded = expandedForId === selectedId
  const visualKey = getToolVisualKey(catalogTool.id)

  return (
    <div
      aria-label="Selected tool note"
      className="pointer-events-auto absolute bottom-16 left-1/2 z-25 w-[min(22rem,calc(100vw-1.5rem))] -translate-x-1/2 sm:bottom-16"
    >
      {!isExpanded ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#a8c5e0]/35 bg-[#0d1b2a]/92 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1b3a6b] text-[#cde1f2]">
              <Info size={14} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-white">{displayTitle}</p>
              {catalogTool.specification && (
                <p className="truncate text-[10px] text-[#a8c5e0]">{catalogTool.specification}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExpandedForId(selectedId)}
            aria-expanded={false}
            className="shrink-0 rounded-lg bg-[#3d5a80] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1b3a6b] focus-visible:outline-2 focus-visible:outline-[#a8c5e0]"
          >
            Tool Note
          </button>
        </div>
      ) : (
        <div
          role="region"
          aria-label={`${catalogTool.name} usage and safety note`}
          className="rounded-2xl border border-[#cde1f2] bg-white p-4 text-xs text-[#0d1b2a] shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2.5 border-b border-[#cde1f2] pb-2.5">
            <div className="flex items-center gap-2.5">
              <ToolAndMaterialVisual
                visual={visualKey}
                altText={`${catalogTool.name} illustration`}
                className="size-11 shrink-0 rounded-lg border border-[#cde1f2] bg-[#e8f1fa] p-1"
              />
              <div>
                <span className="inline-block rounded bg-[#e8f1fa] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1b3a6b]">
                  {catalogTool.category.replace('-', ' ')}
                </span>
                <p className="mt-0.5 text-sm font-bold text-[#0d1b2a]">{catalogTool.name}</p>
                {catalogTool.specification && (
                  <p className="text-[11px] text-[#3d5a80]">{catalogTool.specification}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpandedForId(null)}
              aria-label="Close selected tool note"
              className="rounded-lg p-1 text-[#3d5a80] hover:bg-[#e8f1fa] hover:text-[#0d1b2a] focus-visible:outline-2 focus-visible:outline-[#1b3a6b]"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-2 leading-relaxed">
            <div className="rounded-xl bg-[#e8f1fa]/70 p-2.5">
              <p className="flex items-center gap-1.5 font-semibold text-[#0d1b2a]">
                <Sparkles size={13} className="text-[#1b3a6b]" aria-hidden="true" />
                <span>Primary Use</span>
              </p>
              <p className="mt-0.5 text-[#3d5a80]">{catalogTool.use}</p>
            </div>

            <div className="rounded-xl bg-[#e8f1fa]/70 p-2.5">
              <p className="flex items-center gap-1.5 font-semibold text-[#0d1b2a]">
                <Wrench size={13} className="text-[#1b3a6b]" aria-hidden="true" />
                <span>Safe Handling</span>
              </p>
              <p className="mt-0.5 text-[#3d5a80]">{catalogTool.handling}</p>
            </div>

            {catalogTool.safetyNote && (
              <div className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning-soft p-2.5 text-warning-dark">
                <ShieldAlert size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p>
                  <strong className="font-semibold">Safety Note: </strong>
                  {catalogTool.safetyNote}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
