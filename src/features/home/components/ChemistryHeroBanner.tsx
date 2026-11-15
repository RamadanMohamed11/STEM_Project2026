import { useId, useState } from 'react'
import { FlaskConical, Gauge, Layers3 } from 'lucide-react'
import { labPreviews, type LabPreviewId } from '@/features/home/data/labPreviews'

const previewIcons = { lab: FlaskConical, tools: Layers3, measurements: Gauge }

export function ChemistryHeroBanner() {
  const [selectedId, setSelectedId] = useState<LabPreviewId>('lab')
  const [failedImages, setFailedImages] = useState<readonly LabPreviewId[]>([])
  const preview = labPreviews.find((item) => item.id === selectedId)!
  const panelId = useId()
  const unavailable = failedImages.includes(selectedId)

  return (
    <figure
      aria-label="3D lab preview"
      className="flex h-full flex-col justify-center gap-4 bg-gradient-to-br from-navy to-teal p-4 text-white sm:p-6 lg:p-5 xl:p-6"
    >
      <div className="flex items-center justify-between gap-3 text-xs">
        <p className="font-semibold tracking-wide">Inside the Virtual Lab</p>
        <span className="rounded-full border border-white/25 px-2.5 py-1 text-white/85">
          Preview
        </span>
      </div>

      <div
        id={panelId}
        className="overflow-hidden rounded-xl border border-white/25 bg-navy/60 shadow-elevated"
      >
        <div className="relative aspect-[8/5]">
          {unavailable ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center text-sm text-white/85">
              <FlaskConical size={32} aria-hidden="true" />
              <p>Preview unavailable. You can still open the 3D lab.</p>
            </div>
          ) : (
            <img
              key={preview.id}
              src={`/images/home/lab-preview-${preview.id}-960.webp`}
              srcSet={`/images/home/lab-preview-${preview.id}-480.webp 480w, /images/home/lab-preview-${preview.id}-960.webp 960w`}
              sizes="(min-width: 1024px) 45vw, 100vw"
              width={960}
              height={600}
              alt={preview.alt}
              decoding="async"
              fetchPriority={preview.id === 'lab' ? 'high' : 'auto'}
              className="h-full w-full object-cover animate-section-enter"
              onError={() =>
                setFailedImages((ids) => (ids.includes(preview.id) ? ids : [...ids, preview.id]))
              }
            />
          )}
        </div>
      </div>

      <div role="group" aria-label="Choose a lab preview" className="grid grid-cols-3 gap-2">
        {labPreviews.map((item) => {
          const Icon = previewIcons[item.id]
          const selected = selectedId === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              aria-controls={panelId}
              onClick={() => setSelectedId(item.id)}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 text-xs font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-teal-light focus-visible:outline-offset-2 ${selected ? 'border-white bg-white text-navy' : 'border-white/50 bg-white/5 text-white hover:bg-white/15'}`}
            >
              <Icon size={17} aria-hidden="true" />
              {item.label}
            </button>
          )
        })}
      </div>

      <figcaption className="text-xs leading-relaxed text-white/85">
        <span aria-live="polite" aria-atomic="true" className="block min-h-5">
          {unavailable ? 'This preview image could not be loaded.' : preview.caption}
        </span>
        <span className="mt-1 block text-white/70">Images from the salt-dissolution demo.</span>
      </figcaption>
    </figure>
  )
}
